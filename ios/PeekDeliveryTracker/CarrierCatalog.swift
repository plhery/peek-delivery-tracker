import Combine
import CryptoKit
import Foundation

struct CarrierRequirement: Codable, Hashable, Sendable {
    enum Field: String, Codable, Sendable {
        case trackingURL = "trackingUrl"
        case dpdPostcode
        /// The last 4 digits of the recipient's or sender's phone, which J&T Express Mexico and China show a parcel with.
        case phoneDigits
        /// The house number of the delivery address, which trans-o-flex shows a parcel with beside the postcode.
        case houseNumber
    }

    let field: Field
    let validator: String?
    let whenTrackingNumber: String?
    var optional: Bool?
    /// An optional input the carrier shows more of the parcel with, worth asking for when the parcel has none.
    let showsMore: Bool?
    /// The carrier's lookup reads the country the postcode is from, so the field names it; others read the postcode alone.
    let readsCountry: Bool?
    /// The carrier's own link that stands for this input, kept by its link rule's `capabilityParams`: Mondial Relay's
    /// with the shop's brand, for the postcode.
    var replacedByUrl: String? = nil
    let label: String
    let type: String
    var placeholder: String?
    let help: String?
    var pattern: String?
    var maxLength: Int?
    var inputMode: String?
    let autoComplete: String?

    /// Any country's postcode, as the service checks one from another country than the carrier's own.
    static let anyPostcode = "^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ -][A-Za-z0-9]+)*$"

    func normalizedValue(_ rawValue: String) -> String {
        var value = rawValue.trimmingCharacters(in: .whitespacesAndNewlines)
        if inputMode == "numeric" {
            value = value.filter(\.isNumber)
        } else if validator == "paackPostcode" {
            value = value.uppercased().filter { !$0.isWhitespace }
        } else if takesAnyPostcode {
            // As the country writes it: capitals, one space between groups.
            value = value.uppercased().split(whereSeparator: \.isWhitespace).joined(separator: " ")
        } else if field == .houseNumber {
            // "12  a" is "12 a"; its letters stay as typed.
            value = value.split(whereSeparator: \.isWhitespace).joined(separator: " ")
        }
        if let maxLength, field != .houseNumber {
            value = String(value.prefix(maxLength))
        }
        return value
    }

    /// The carrier delivers abroad too and takes any country's postcode.
    var takesAnyPostcode: Bool { validator == "internationalPostcode" }

    /// The value a field keeps while it is typed: `normalizedValue`, with the
    /// space a postcode in two groups ("SW1A 1AA") needs before its second group.
    func typedValue(_ rawValue: String) -> String {
        let value = normalizedValue(rawValue)
        guard takesAnyPostcode, rawValue.last?.isWhitespace == true,
              !value.isEmpty, value.count < maxLength ?? .max else { return value }
        return value + " "
    }

    /// Number keys first where the example is all digits; letters stay one tap away.
    func startsWithNumberKeys(example: String?) -> Bool {
        takesAnyPostcode && example?.contains(where: \.isLetter) != true
    }

    /// The parcel can be saved without it; a value that is typed is still checked.
    var isOptional: Bool { optional == true }

    func accepts(_ rawValue: String) -> Bool {
        var value = rawValue.trimmingCharacters(in: .whitespacesAndNewlines)
        if inputMode == "numeric" {
            value = value.filter(\.isNumber)
        } else if field == .houseNumber {
            value = normalizedValue(value)
        }
        guard !value.isEmpty else { return false }
        if let maxLength, value.count > maxLength { return false }
        guard let pattern, !pattern.isEmpty else { return true }
        return value.range(of: pattern, options: .regularExpression) != nil
    }

    func isSatisfied(by rawValue: String) -> Bool {
        if isOptional, rawValue.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { return true }
        return accepts(rawValue)
    }

    /// The postcode this field suggests for `carrier`, from the postcodes given before in the
    /// order they come: the first given to that carrier that fits, otherwise the first given to
    /// any carrier that fits, since most parcels go to the same address. Returned as the field
    /// takes it.
    func suggestedPostcode(for carrier: CarrierID, among given: [GivenPostcode]) -> String? {
        let fitting = given.compactMap { entry in fitted(entry.postcode).map { (carrier: entry.carrier, postcode: $0) } }
        return (fitting.first { $0.carrier == carrier } ?? fitting.first)?.postcode
    }

    /// A postcode as this field takes it, or nil when it does not fit as written: "1012 AB" is
    /// not "1012" in a four-digit field. Like the web, the pattern is tried on the postcode in
    /// capitals with single spaces.
    private func fitted(_ postcode: String) -> String? {
        let value = postcode.uppercased().split(whereSeparator: \.isWhitespace).joined(separator: " ")
        guard !value.isEmpty else { return nil }
        if let pattern = pattern?.nonEmpty, value.range(of: pattern, options: .regularExpression) == nil { return nil }
        return normalizedValue(value)
    }
}

/// A postcode given to a carrier for an earlier parcel.
struct GivenPostcode: Codable, Hashable, Sendable {
    var carrier: CarrierID
    var postcode: String
    var country: String? = nil

    /// What the add sheet suggests from: the postcodes of the account's parcels, newest parcel
    /// first, then the ones this iPhone remembers, in their order. A parcel's postcode stored without its country is
    /// from its carrier's home where its lookup reads the country, as only another country is stored.
    static func candidates(parcels: [Parcel], remembered: [GivenPostcode], catalog: CarrierCatalog = .shared) -> [GivenPostcode] {
        parcels.sorted { $0.createdAt > $1.createdAt }
            .compactMap { parcel in parcel.dpdPostcode.map { postcode in
                let stored = parcel.carrierData?.postcodeCountry
                let home = catalog.readsPostcodeCountry(parcel.carrier) ? catalog.homeCountry(of: parcel.carrier) : nil
                return GivenPostcode(carrier: parcel.carrier, postcode: postcode, country: stored?.postcode == postcode ? stored?.country : home)
            } }
            + remembered
    }
}

/// A tracking provider's request for the delivery postcode (17TRACK's, say), as the change-carrier editor takes
/// it while the parcel keeps its carrier.
struct ProviderPostcodeRequest: Equatable {
    /// The provider asking.
    let provider: String
    /// The carrier's own postcode field answers it when the carrier has one (PostNL's for a 3S parcel): every
    /// provider receives that postcode. Otherwise the request has a field of its own.
    let inCarrierField: Bool
    /// The parcel's postcode, in the carrier's field, that the provider was sent and asked for one with all the same:
    /// the owner is asked to check it.
    let refusedPostcode: String?

    /// The request while the parcel stays with `carrier`, whose fields are `requirements`; nil when none is made.
    init?(parcel: Parcel, carrier: CarrierID, requirements: [CarrierRequirement]) {
        guard carrier == parcel.carrier, let needed = parcel.carrierData?.routing?.providerInputNeeded else { return nil }
        provider = needed.provider
        inCarrierField = requirements.contains { $0.field == .dpdPostcode }
        refusedPostcode = inCarrierField ? parcel.providerRefusedPostcode : nil
    }

    /// The carrier's fields, the postcode the provider asks for required, and a house number beside it left to the reader.
    func requiring(_ requirements: [CarrierRequirement]) -> [CarrierRequirement] {
        guard inCarrierField else { return requirements }
        return requirements.map { requirement in
            var required = requirement
            switch requirement.field {
            case .dpdPostcode: required.optional = false
            case .houseNumber: required.optional = true
            case .trackingURL, .phoneDigits: break
            }
            return required
        }
    }

    /// The postcode sent to the provider alone, once it reads as a postcode: the request's own field's, or the carrier's
    /// when its postcode goes into a link (`besideAddress`, `CarrierAddressForm`). None while the carrier's field answers
    /// the provider, whose postcode goes with the parcel.
    func providerPostcode(_ typed: String, besideAddress: Bool = false) -> String? {
        guard !inCarrierField || besideAddress else { return nil }
        let value = typed.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        return value.range(of: CarrierRequirement.anyPostcode, options: .regularExpression) != nil ? value : nil
    }
}

/// What a form holds of a delivery address: what the reader typed, nil for a field they left alone.
struct TypedAddress: Equatable, Sendable {
    var postcode: String?
    var houseNumber: String?
}

/// The delivery postcode and house number, for a carrier that shows a parcel only with both (trans-o-flex). Peek keeps no
/// house number of its own: the service writes the two into the carrier's tracking link, as its shippers send it, which
/// the parcel keeps for that carrier's lookup alone and never shows on a shared link. Mirrors `addressForm` in
/// `src/lib/carriers.ts`.
struct CarrierAddressForm: Equatable, Sendable {
    /// Both fields, or the house number alone for a number that carries its postcode: optional, until one is filled.
    let requirements: [CarrierRequirement]
    /// What the fields show: what was typed, otherwise the link's.
    let postcode: String
    let houseNumber: String
    /// Whether the parcel's link already carries the address, so an add need not ask for it.
    let given: Bool
    private let link: String?
    private let linkHouseNumber: String?
    private let changed: Bool

    /// `fields` are the carrier's for the number (`CarrierDefinition.Tracking.addressRequirements`).
    init?(fields: [CarrierRequirement], trackingNumber: String, link: String?, typed: TypedAddress) {
        guard let houseField = fields.first(where: { $0.field == .houseNumber }) else { return nil }
        let postcodeField = fields.first { $0.field == .dpdPostcode }
        let carried = link.flatMap { Self.carried($0, trackingNumber: trackingNumber) }
        let linkPostcode = carried?.postcode.flatMap { postcodeField?.accepts($0) == true ? $0 : nil }
        let linkHouse = carried?.houseNumber.flatMap { houseField.accepts($0) ? $0 : nil }
        let shownPostcode = typed.postcode ?? linkPostcode ?? ""
        let shownHouse = typed.houseNumber ?? linkHouse ?? ""
        let bare = { (value: String?) in (value ?? "").trimmingCharacters(in: .whitespacesAndNewlines) }
        // A field emptied again, or put back as the link has it, changes nothing.
        let changed = (postcodeField != nil && bare(shownPostcode) != bare(linkPostcode)) || bare(shownHouse) != bare(linkHouse)
        let started = changed && ((postcodeField != nil && !bare(shownPostcode).isEmpty) || !bare(shownHouse).isEmpty)
        requirements = fields.map { field in
            var field = field
            field.optional = !started
            return field
        }
        postcode = shownPostcode
        houseNumber = shownHouse
        given = linkHouse != nil && (linkPostcode != nil || postcodeField == nil)
        self.link = link
        linkHouseNumber = linkHouse
        self.changed = changed
    }

    /// The postcode and the house number are asked for together: the carrier finds nothing with one of the two.
    var together: Bool { requirements.count > 1 }

    /// The typed address, once it is complete: what goes with the parcel in place of a link.
    var deliveryAddress: DeliveryAddress? {
        guard changed, requirements.allSatisfy({ $0.accepts($0.field == .houseNumber ? houseNumber : postcode) }) else { return nil }
        let value = { (field: CarrierRequirement.Field, typed: String) in
            requirements.first { $0.field == field }?.normalizedValue(typed)
        }
        return DeliveryAddress(postcode: value(.dpdPostcode, postcode), houseNumber: value(.houseNumber, houseNumber) ?? "")
    }

    /// The link that goes with the parcel: the one it has while the address stays, none once its house number was taken
    /// out, or an address goes in its place.
    var trackingURL: String? { deliveryAddress != nil || (changed && linkHouseNumber != nil) ? nil : link }

    /// The address in a link to the carrier's tracker for this number (`zip`, `streetno`), as shippers send it.
    private static func carried(_ link: String, trackingNumber: String) -> (postcode: String?, houseNumber: String?)? {
        // A form writes a space as "+", which `URLComponents` leaves as it is.
        guard let items = URLComponents(string: link.replacingOccurrences(of: "+", with: "%20"))?.queryItems else { return nil }
        let one = { (name: String) -> String? in
            let values = items.filter { $0.name == name }
            return values.count == 1 ? values[0].value?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty : nil
        }
        guard let number = one("ref"), CarrierCatalog.normalize(number) == CarrierCatalog.normalize(trackingNumber) else { return nil }
        return (one("zip"), one("streetno"))
    }
}

struct CarrierDefinition: Codable, Sendable {
    struct Tracking: Codable, Sendable {
        let mode: String
        let adapter: String?
        let requirements: [CarrierRequirement]?
        /// The delivery postcode and house number of a carrier whose link the service builds from them (`CarrierAddressForm`).
        var addressRequirements: [CarrierRequirement]? = nil
        /// What makes the carrier name the place where a parcel waits (`CarrierCatalog.pickupPostcodeField`).
        var pickupInput: CarrierRequirement? = nil
        /// Present when the carrier can recognize a number; no two carriers share a rank.
        var recognitionRank: Int? = nil
        /// The numbers that recognition can answer; the carrier's rules only suggest it for others.
        var recognitionPattern: String? = nil
        /// Recognition asks the carrier about a bare run of digits only for a country hint among its countries.
        var recognitionServedCountriesOnly: Bool? = nil
        var browserRecognitionRank: Int? = nil
        /// The numbers browser recognition asks about; the carrier's rules only suggest it for others.
        var browserRecognitionPattern: String? = nil
    }

    struct LinkRule: Codable, Sendable {
        let domains: [String]
        let params: [String]?
        /// Captures the number from the whole query, for portals without named parameters.
        var query: String? = nil
        let path: String?
        let pathPattern: String?
        let fragment: String?
        let detectFromNumber: Bool?
        /// Names the carrier only for a number its own rules offer; another number is detected on its own.
        var ownNumbersOnly: Bool? = nil
        let keepsCapabilityURL: Bool?
        /// Query parameters that make a link worth keeping, as one of them stands for an input (`replacedByUrl`).
        var capabilityParams: [String]? = nil
        /// Query parameters that hold the delivery postcode beside the number, as the carrier's own page writes them.
        var postcodeParams: [String]? = nil
        /// Captures the delivery postcode from the path.
        var postcodePath: String? = nil

        enum CodingKeys: String, CodingKey {
            case domains, params, query, path, pathPattern, fragment, detectFromNumber, ownNumbersOnly
            case postcodeParams, postcodePath, capabilityParams
            case keepsCapabilityURL = "keepsCapabilityUrl"
        }
    }

    /// How the carrier's page takes the numbers of one layout that `trackingURLTemplate` does not open as they are kept.
    struct TrackingURLForm: Codable, Sendable {
        /// The whole normalized number.
        let pattern: String
        /// The number as the page takes it, with the pattern's groups at `$1` to `$9`. Nil: as it is kept.
        let number: String?
        /// The page takes the number in lower case only.
        let lowercase: Bool?
        /// The page that knows these numbers, in place of both templates. Without `{trackingNumber}` it opens on its form.
        let url: String?
    }

    struct DetectionRule: Codable, Sendable {
        let pattern: String
        let rawPattern: String?
        let confidence: String
        let checksum: String?
        /// Low-confidence number evidence: the carrier is listed first among suggestions.
        let preferred: Bool?
        /// A low-confidence shape that names its carrier only for a number given on its own, never one read out of a text.
        let standalone: Bool?
        /// A low-confidence shape too weak to ask its carrier beside the others: it is asked once they have all missed it.
        let lastResort: Bool?
        /// A shape whose carrier is asked only for a lookup from its countries, or when a provider names it.
        let servedCountryLookupsOnly: Bool?
    }

    var displayName: String
    let displayNames: [String: String]?
    /// Its names in its readers' own writing (中通快递 for ZTO Express), which the server gives apart (`servedCarriers`).
    var localNames: [String: String]? = nil
    /// Its Latin name, where `displayName` is one of those (`info(for:language:)`). Never in the catalog itself.
    var latinName: String? = nil
    /// Other names the carrier is known by, searched by the carrier picker.
    var aliases: [String]? = nil
    /// Where it delivers under its own name, home country first.
    var countries: [String]? = nil
    let trackingSiteName: String?
    let color: String
    let selectable: Bool
    let timezone: String
    let tracking: Tracking
    let trackingURLTemplate: String?
    /// `trackingURLTemplate` with the delivery postcode filled in as well, at `{postcode}`, where the page reads it.
    var postcodeTrackingURLTemplate: String? = nil
    /// Which numbers a page takes in another form, or another page opens; the first form that fits is used.
    var trackingURLForms: [TrackingURLForm]? = nil
    /// The carrier's page for typing a number in, linked when a parcel link hides the number.
    var trackingSearchURL: String? = nil
    /// The carrier's own help and contact page for someone receiving a parcel, linked once it stops moving.
    var helpURL: String? = nil
    /// The parts of the carrier's links that name the page's language, by language, for a site that has it in several.
    var pageLanguages: [[String: String]]? = nil
    /// The numbers whose journey in the destination country the carrier's tracking leaves out.
    var hidesDestinationLeg: String? = nil
    let linkRules: [LinkRule]
    let detectionRules: [DetectionRule]
    /// Short codes valid only where a text names the carrier beside them: detection never reads them.
    var namedOnlyRules: [DetectionRule]? = nil

    enum CodingKeys: String, CodingKey {
        case displayName, displayNames, localNames, aliases, countries, trackingSiteName, color, selectable, timezone, tracking
        case linkRules, detectionRules, namedOnlyRules, hidesDestinationLeg, pageLanguages
        case trackingURLTemplate = "trackingUrlTemplate"
        case postcodeTrackingURLTemplate = "postcodeTrackingUrlTemplate"
        case trackingURLForms = "trackingUrlForms"
        case trackingSearchURL = "trackingSearchUrl"
        case helpURL = "helpUrl"
    }
}

struct CarrierMatch: Equatable, Sendable {
    enum Confidence: String, Sendable {
        case high, low, none
    }

    let carrier: CarrierID
    let confidence: Confidence
    let candidates: [CarrierID]
    /// Candidates a `preferred` rule backs with number evidence, listed first.
    var preferred: [CarrierID] = []
}

struct TrackingInputMatch: Equatable, Sendable {
    enum Source: String, Sendable {
        case number, link, text, none
    }

    let trackingNumber: String
    let carrier: CarrierID
    let confidence: CarrierMatch.Confidence
    let candidates: [CarrierID]
    let trackingURL: String?
    var source: Source
    /// An ID of letters alone that no carrier's rule claims, which Add takes as typed (`readTrackingInput`).
    var unrecognized = false
    /// The delivery postcode the carrier's own link holds beside the number, in capitals: private, as the number is.
    var postcode: String? = nil

    /// The same parcel under the number its text prints.
    func naming(_ number: String) -> TrackingInputMatch {
        TrackingInputMatch(trackingNumber: number, carrier: carrier, confidence: confidence, candidates: candidates,
                           trackingURL: trackingURL, source: source, unrecognized: unrecognized, postcode: postcode)
    }

    /// The same number with what its carrier's own link holds.
    func holding(link: String?, postcode: String?) -> TrackingInputMatch {
        TrackingInputMatch(trackingNumber: trackingNumber, carrier: carrier, confidence: confidence, candidates: candidates,
                           trackingURL: link, source: source, unrecognized: unrecognized, postcode: postcode)
    }

    /// The delivery postcode a pasted link of `carrier`'s own holds, where the carrier's field (`requirement`) takes it
    /// (`linkedPostcode` in src/lib/postcodeMemory.ts).
    func linkedPostcode(for carrier: CarrierID, requirement: CarrierRequirement?) -> String? {
        guard let postcode, carrier == self.carrier, requirement?.accepts(postcode) == true else { return nil }
        return postcode
    }
}

/// A shop whose order numbers Add tells from tracking numbers, as the front door does (`shared/reading.json`).
enum OrderShop: String, Decodable, Sendable {
    case amazon, mercadolibre, shein, shopee, temu
}

/// What a looked-up number no carrier answered for looks like instead of a tracking number: a shop's
/// order number, Shein's package number, an order reference no shop is named for, a shipping container's, one
/// carrier's with a character missing or one too many, a post's with a digit, or one shorter than tracking numbers
/// are (`nonTrackingShape` and `unansweredShape` in src/peek/lookup/reading.ts).
enum NonTrackingShape: Equatable, Sendable {
    /// A character missing from a number, or one too many.
    enum Change: String, Sendable {
        case missing, extra
    }

    /// The shop by its id in `shared/reading.json`, such as amazon.
    case order(shop: String)
    /// Shein's package number: the carrier's tracking number is on the order in Shein's app.
    case sheinPackage
    /// An order reference no shop is named for: the tracking number is in the shipping email or on the order page.
    case orderReference
    case container
    /// The number starts like the carrier's numbers and is one character short of their length, or one over it;
    /// or, `postal`, it is a digit off the international postal shape the post's numbers have. One over, the
    /// `suggestion` is the carrier's number a digit typed twice would have been.
    case mistyped(carrier: CarrierID, change: Change, postal: Bool = false, suggestion: String? = nil)
    case short

    /// What the parcel says of a mistyped number, naming its carrier (`nonTrackingNote` in src/peek/lookup/reading.ts).
    static func mistypedKey(_ change: Change, postal: Bool) -> String {
        switch (change, postal) {
        case (.missing, false): "link.notTracking.missing"
        case (.extra, false): "link.notTracking.extra"
        case (.missing, true): "link.notTracking.digitMissing"
        case (.extra, true): "link.notTracking.digitExtra"
        }
    }

    /// The shop by the name the app writes.
    static let shopNames = [
        "amazon": "Amazon", "aliexpress": "AliExpress", "mercadolibre": "Mercado Libre", "shein": "Shein", "shopee": "Shopee",
        "temu": "Temu", "tiktok": "TikTok Shop", "douglas": "Douglas", "pinduoduo": "Pinduoduo", "ikea": "IKEA",
        "zara": "Zara", "mediamarkt": "MediaMarkt", "elcorteingles": "El Corte Inglés", "cdiscount": "Cdiscount",
        "leroymerlin": "Leroy Merlin", "lidl": "Lidl", "apple": "Apple",
    ]

    /// The names a shop goes by in one language: Mercado Libre is Mercado Livre in Brazil, MediaMarkt MediaWorld in Italy.
    static let localShopNames: [AppLanguage: [String: String]] = [
        .ptBR: ["mercadolibre": "Mercado Livre"], .it: ["mediamarkt": "MediaWorld"],
    ]

    /// A shop by the name the app writes in this language (`shopName` in src/peek/lookup/reading.ts).
    static func shopName(_ shop: String, language: AppLanguage) -> String {
        localShopNames[language]?[shop] ?? shopNames[shop] ?? shop
    }

    /// Where the tracking number of a shop's order is: Mercado Libre's buyers find it in the purchase's shipping
    /// section, and TikTok Shop's in the order in the TikTok app (`nonTrackingNote` in src/peek/lookup/reading.ts).
    @MainActor static func orderNote(_ shop: String, localizer: Localizer) -> String {
        switch shop {
        case OrderShop.mercadolibre.rawValue: localizer.text("link.notTracking.mercadolibre")
        case "tiktok": localizer.text("link.notTracking.tiktok")
        default: localizer.text("link.notTracking.order", ["shop": shopName(shop, language: localizer.language)])
        }
    }
}

/// One tracking number a text names, with what its shape says about the carrier.
struct NumberInText: Equatable, Sendable {
    /// The number without spaces, dots or dashes: what makes two spellings the same number.
    let normalized: String
    let match: TrackingInputMatch
    /// Set on a number printed in two halves and on each half, where the text can mean one parcel or two
    /// (`wholeOfHalves(in:_:)`).
    var either: Either?

    struct Either: Equatable, Sendable {
        /// The numbers it can't be added with: the halves of the whole one, or the whole of a half.
        let not: [String]
        /// Whether check digits make it the likelier reading.
        let likely: Bool
    }
}

/// A postal number whose check digit doesn't add up, which Add asks about as the front door does.
struct CheckDigitTrouble: Equatable, Sendable {
    /// The number with a lookalike letter read as its digit, or back, when that one adds up.
    let suggestion: String?
}

extension CarrierDetectionRequest {
    /// The number as typed, when it spells `trackingNumber` differently: its dashes and spaces tell some carriers'
    /// numbers apart, and detection reads them. The server ignores one that does not normalize to the number, or
    /// longer than 80 characters. Mirrors `typedNumber` in `src/lib/carrierDetection.ts`.
    static func typedNumber(_ typed: String?, for trackingNumber: String) -> String? {
        guard let trimmed = typed?.trimmingCharacters(in: .whitespacesAndNewlines), trimmed != trackingNumber,
              trimmed.utf16.count <= 80, CarrierCatalog.normalize(trimmed) == trackingNumber else { return nil }
        return trimmed
    }
}

/// Carrier recognition in the Add sheet: a shape several carriers share is
/// checked with them once the number is settled (the field loses focus, a
/// paste, a scan, a shared number), never on each keystroke. It never holds
/// the Add button: tracking services check the number again after saving.
/// Mirrors `carrierCheck` in `src/lib/carrierPicker.ts`.
struct CarrierRecognition: Equatable, Sendable {
    enum Status: Equatable, Sendable {
        /// Nothing to report: the number is not settled, or needs no check.
        case idle
        /// No carrier can be asked about this shape; routing looks it up after saving.
        case unasked
        /// Services are checking; which carriers were asked is known only in their answer.
        case asking([CarrierID])
        /// One carrier knows the number.
        case recognized(CarrierID)
        /// Unrelated carriers all know it: the user chooses.
        case several([CarrierID])
        /// Every carrier answered and none knows it yet, which is normal for a new label.
        /// `services` when tracking services gave this answer rather than the carriers asked.
        case notFound([CarrierID], services: Bool = false)
        /// No carrier could answer, or no tracking service with `services`; the first sync asks again.
        case failed([CarrierID], services: Bool = false)
    }

    /// The normalized number as it stood when it was last settled.
    var settledNumber: String?
    /// The server's answer for a settled number.
    var answer: CarrierDetectionResponse?
    /// A check that failed before a server answer; it has no known carrier attempts.
    var failedNumber: String?
    /// The number as typed that the answer, or the failure, was asked with (`CarrierDetectionRequest.typedNumber`):
    /// detection reads its dashes and spaces, so the same number typed otherwise is asked about again.
    var askedSpelling: String?
    /// The country the answer, or the failure, was asked for (`lookupCountryHint`): it decides which carriers are asked,
    /// so the same number asked for another country is asked about again.
    var askedCountry: String?

    /// Only a number no direct carrier claims with confidence is worth asking about. The
    /// check keeps running when a carrier is picked by hand meanwhile: its answer
    /// then only says when another carrier has the parcel.
    static func applies(to input: TrackingInputMatch, amazon: Bool, demo: Bool) -> Bool {
        // Nobody is asked about a placeholder.
        !demo && !amazon && !CarrierCatalog.isPlaceholderNumber(CarrierCatalog.normalize(input.trackingNumber))
            && ((input.confidence == .low && input.carrier == .unknown) || input.carrier == .internationalPost)
    }

    /// The number to ask about: the settled one, while it is still the number in
    /// the field and has no answer yet for the way it is typed (`spelling`) and the country it is asked for (`country`).
    func request(for number: String, spelling: String? = nil, country: String? = nil, applies: Bool) -> String? {
        guard applies, !number.isEmpty, settledNumber == number,
              askedSpelling != spelling || askedCountry != country
                || (answer?.trackingNumber != number && failedNumber != number) else { return nil }
        return number
    }

    /// Carrier attempt lists come from the server's answer, for the number as it is typed now (`spelling`) and asked for
    /// `country`.
    func status(for number: String, spelling: String? = nil, country: String? = nil, applies: Bool) -> Status {
        guard applies, !number.isEmpty else { return .idle }
        guard askedSpelling == spelling, askedCountry == country else { return settledNumber == number ? .asking([]) : .idle }
        if failedNumber == number { return .failed([]) }
        guard let answer, answer.trackingNumber == number else {
            guard settledNumber == number else { return .idle }
            return .asking([])
        }
        if answer.carrier != .unknown && answer.carrier != .internationalPost { return .recognized(answer.carrier) }
        if let choices = answer.recognized, choices.count > 1 { return .several(choices) }
        let answered = answer.asked ?? []
        if let providers = answer.providers, !providers.isEmpty {
            return answer.trackingFound == true || providers.contains(where: { $0.outcome == .inputRequired || $0.outcome == .noHistory })
                ? .notFound(answered, services: true) : .failed(answered, services: true)
        }
        if answered.isEmpty { return .unasked }
        if (answer.unanswered?.count ?? 0) >= answered.count { return .failed(answered) }
        return .notFound(answered)
    }

    /// The country the Add sheet names with the check's words, as the carriers asked, and so a number found nowhere,
    /// depend on it: while asking, once nobody knew the number, or when the check failed, unless tracking history or a
    /// provider's question speaks instead (`preflight`). The answer's country when one is in for the number as asked
    /// (the server's, from the IP when no country was sent), else `country`, the one sent; none when neither is known.
    /// Mirrors `askedFor` in `src/components/AddParcelSheet.tsx`.
    func countryAsked(for number: String, spelling: String? = nil, country: String?, applies: Bool,
                      preflight: Bool = false) -> String? {
        switch status(for: number, spelling: spelling, country: country, applies: applies) {
        case .asking, .notFound, .failed: break
        case .idle, .unasked, .recognized, .several: return nil
        }
        guard !preflight else { return nil }
        if let answer, answer.trackingNumber == number, askedSpelling == spelling, askedCountry == country { return answer.lookupCountry }
        return country
    }
}

/// Whether a carrier picked by hand refuses a number as one it does not issue, so the
/// pickers can say so before tracking starts. A carrier's refusal of a number does not
/// change: each pair is asked once while the app runs. Nothing is refused until the
/// server answers, or when it cannot.
@MainActor
enum NumberRefusals {
    private static var answers: [NumberRefusalRequest: Bool] = [:]

    /// The pair worth asking about: a carrier and a number the server accepts, outside the demo.
    static func question(carrier: CarrierID?, trackingNumber: String, demo: Bool) -> NumberRefusalRequest? {
        guard !demo, let carrier, carrier != .unknown,
              trackingNumber.range(of: "^[A-Z0-9]{4,40}$", options: .regularExpression) != nil else { return nil }
        return NumberRefusalRequest(trackingNumber: trackingNumber, carrier: carrier)
    }

    static func refuses(
        _ question: NumberRefusalRequest,
        ask: (NumberRefusalRequest) async throws -> Bool = { try await DeliveryAPIClient.numberRefusal($0) }
    ) async -> Bool {
        if let known = answers[question] { return known }
        guard let answer = try? await ask(question) else { return false }
        answers[question] = answer
        return answer
    }
}

struct ParcelTrackingLink: Identifiable, Sendable {
    enum Role: Sendable { case active, waiting, history }
    let carrier: CarrierID
    let name: String
    let url: URL
    let role: Role
    var id: String { "\(role):\(url.absoluteString)" }

    /// Each carrier's page under its own tracking number: the one the parcel is followed on under the first number, an
    /// earlier carrier's under its own. `loose` are the pages with no number of their own, such as a carrier not ready yet.
    static func byNumber(_ links: [ParcelTrackingLink], numbers: [ParcelNumber])
        -> (own: [[ParcelTrackingLink]], loose: [ParcelTrackingLink]) {
        var own = numbers.map { _ in [ParcelTrackingLink]() }
        var loose: [ParcelTrackingLink] = []
        for link in links {
            let row = link.role == .active ? numbers.indices.first
                : numbers.indices.dropFirst().first { !numbers[$0].tracksAs && !numbers[$0].merged && numbers[$0].carrier == link.carrier }
            if let row { own[row].append(link) } else { loose.append(link) }
        }
        return (own, loose)
    }
}

enum CarrierCatalogRefreshResult: Equatable, Sendable {
    case updated
    case notModified
    case skipped
    case failed
}

/// A carrier's page on the site, as the catalog's `carrierPages` names it.
struct CarrierSitePage: Codable, Equatable, Sendable {
    /// The page's id, which the site leads on to its address in each language.
    let page: String
    /// The carrier's own page for a claim or complaint about a parcel, which its page cites.
    var claim: String? = nil
}

final class CarrierCatalog: ObservableObject, @unchecked Sendable {
    typealias Loader = @Sendable (URLRequest) async throws -> (Data, URLResponse)

    private struct Contract: Codable {
        var carriers: [String: CarrierDefinition]
        /// Whether the server serves its guides and carrier pages. An older server doesn't say, and links none.
        var guidePages = false
        /// The carriers' pages the server serves, by the carrier's id; none from an older server.
        var carrierPages: [String: CarrierSitePage] = [:]
        /// Carriers this build cannot read, such as one asking for an input it does not know.
        var unreadable: Set<String> = []
        enum CodingKeys: String, CodingKey { case carriers = "x-carriers", guidePages, carrierPages }

        init(from decoder: Decoder) throws {
            let container = try decoder.container(keyedBy: CodingKeys.self)
            let entries = try container.decode([String: Entry].self, forKey: .carriers)
            carriers = entries.compactMapValues(\.definition)
            unreadable = Set(entries.filter { $0.value.definition == nil }.keys)
            guidePages = (try? container.decode(Bool.self, forKey: .guidePages)) ?? false
            carrierPages = ((try? container.decode([String: Lossy<CarrierSitePage>].self, forKey: .carrierPages)) ?? [:])
                .compactMapValues(\.value)
        }

        /// A value a newer server may write in a way this build cannot read, read as none.
        private struct Lossy<Value: Decodable>: Decodable {
            let value: Value?
            init(from decoder: Decoder) throws { value = try? Value(from: decoder) }
        }

        /// One carrier, which a newer catalog may write in a way this build cannot read.
        private struct Entry: Decodable {
            let definition: CarrierDefinition?
            init(from decoder: Decoder) throws { definition = try? CarrierDefinition(from: decoder) }
        }
    }

    private struct CacheRecord: Codable {
        let etag: String?
        let contract: Contract
    }

    private enum CatalogError: Error {
        case invalidContract
    }

    static let shared = CarrierCatalog(cacheURL: CarrierCatalog.defaultCacheURL(suffix: AppConfiguration.current.storageSuffix))
    @Published private(set) var definitions: [CarrierID: CarrierDefinition] {
        didSet {
            detections.removeAllObjects()
            parsedInputs.removeAllObjects()
            readings.removeAllObjects()
            orders.removeAllObjects()
            numbersRead.removeAllObjects()
            severalRead.removeAllObjects()
            carriersByNameMemo.removeAllObjects()
        }
    }

    /// Whether the site the catalog came from serves its guides and carrier pages, which the app links only then
    /// (`guideURL`). Kept with the cached catalog; the bundled one doesn't say, so a new install links none until
    /// its first refresh.
    @Published private(set) var guidePages: Bool
    /// The carriers' pages the site serves (`CarrierSitePage`), kept with the cached catalog like `guidePages`.
    @Published private(set) var carrierPages: [String: CarrierSitePage]

    /// Views ask for the same input's result many times per render and keystroke.
    private final class Memo<Value>: @unchecked Sendable {
        let value: Value
        init(_ value: Value) { self.value = value }
    }
    private let detections = NSCache<NSString, Memo<CarrierMatch>>()
    private let parsedInputs = NSCache<NSString, Memo<TrackingInputMatch>>()
    private let readings = NSCache<NSString, Memo<TrackingInputMatch>>()
    private let orders = NSCache<NSString, Memo<OrderShop?>>()
    private let numbersRead = NSCache<NSString, Memo<[NumberInText]>>()
    private let severalRead = NSCache<NSString, Memo<[NumberInText]>>()
    private let carriersByNameMemo = NSCache<NSString, Memo<[String: Set<CarrierID>]>>()
    private static let expressions = NSCache<NSString, NSRegularExpression>()

    private static let refreshInterval: TimeInterval = 15 * 60
    /// Far above the catalog, which grows with each scraper release: a larger answer is
    /// refused and the app keeps the catalog it has. Builds before this one refuse more than
    /// 4 MiB, which the server keeps the catalog under while they are in use.
    static let maximumResponseBytes = 16 * 1_024 * 1_024
    private static let defaultLoader: Loader = { request in
        try await URLSession.shared.data(for: request)
    }

    private var cacheURL: URL?
    private let loader: Loader
    private var cachedETag: String?
    private var lastRefreshAttempt: Date?

    init(
        bundle: Bundle = .main,
        cacheURL: URL? = CarrierCatalog.defaultCacheURL(),
        loader: @escaping Loader = CarrierCatalog.defaultLoader
    ) {
        self.cacheURL = cacheURL
        self.loader = loader

        if let cacheURL,
           let cached = Self.cachedContract(at: cacheURL) {
            definitions = cached.definitions
            guidePages = cached.guidePages
            carrierPages = cached.carrierPages
            cachedETag = cached.etag
        } else {
            definitions = Self.bundledDefinitions(in: bundle)
            guidePages = false
            carrierPages = [:]
            cachedETag = nil
        }
    }

    init(
        data: Data,
        cacheURL: URL? = nil,
        loader: @escaping Loader = CarrierCatalog.defaultLoader
    ) throws {
        let contract = try JSONDecoder().decode(Contract.self, from: data)
        definitions = try Self.validatedDefinitions(contract)
        guidePages = contract.guidePages
        carrierPages = contract.carrierPages
        self.cacheURL = cacheURL
        self.loader = loader
        cachedETag = nil
    }

    @MainActor
    func refresh(
        from apiBaseURL: URL,
        force: Bool = false,
        now: Date = Date()
    ) async -> CarrierCatalogRefreshResult {
        if !force,
           let lastRefreshAttempt,
           now.timeIntervalSince(lastRefreshAttempt) < Self.refreshInterval {
            return .skipped
        }
        lastRefreshAttempt = now
        let target = cacheURL

        var request = URLRequest(url: apiBaseURL.appending(path: "api/carriers"))
        request.cachePolicy = .reloadIgnoringLocalCacheData
        request.timeoutInterval = 15
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        if let cachedETag {
            request.setValue(cachedETag, forHTTPHeaderField: "If-None-Match")
        }

        do {
            let (data, response) = try await loader(request)
            // The app switched servers meanwhile: this answer is the last one's.
            guard target == cacheURL else { return .skipped }
            guard let response = response as? HTTPURLResponse else { return .failed }
            if response.statusCode == 304 { return .notModified }
            guard response.statusCode == 200,
                  data.count <= Self.maximumResponseBytes else { return .failed }

            let etag = response.value(forHTTPHeaderField: "ETag")
            let answer = try await Self.answer(data, etag: etag, over: definitions)
            // Or while the answer was read.
            guard target == cacheURL else { return .skipped }
            definitions = answer.definitions
            guidePages = answer.guidePages
            carrierPages = answer.carrierPages
            cachedETag = etag
            if let target, let record = answer.record { await Self.save(record, at: target) }
            return .updated
        } catch {
            return .failed
        }
    }

    /// The app switched servers: the catalog is the one kept for the new server, or the bundled one, until that server
    /// is asked (`refresh`).
    @MainActor
    func use(cacheURL: URL?, bundle: Bundle = .main) {
        self.cacheURL = cacheURL
        lastRefreshAttempt = nil
        if let cacheURL, let cached = Self.cachedContract(at: cacheURL) {
            definitions = cached.definitions
            guidePages = cached.guidePages
            carrierPages = cached.carrierPages
            cachedETag = cached.etag
        } else {
            definitions = Self.bundledDefinitions(in: bundle)
            guidePages = false
            carrierPages = [:]
            cachedETag = nil
        }
    }

    func info(for carrier: CarrierID, language: AppLanguage? = nil) -> CarrierDefinition {
        var definition = definitions[carrier] ?? definitions[.unknown] ?? Self.fallbackDefinitions[.unknown]!
        // In the reader's own language where the catalog has it, as the unknown carrier's name.
        let names = definition.displayNames ?? definition.localNames
        if let language, let name = names?[language.rawValue] ?? names?[language.catalogLanguage.rawValue], name != definition.displayName {
            // A name Peek translates is given in English too. Any other is the carrier's own in that language, and the
            // reader may also know the Latin one.
            if names?["en"] == nil { definition.latinName = definition.displayName }
            definition.displayName = name
        }
        return definition
    }

    /// Whether the catalog gives the carrier a page to send a reader to: its tracking page, its page for typing a number
    /// in, or its help page (`carrierHasWebsite`). Without one, no message tells the reader to check the carrier's website.
    func hasWebsite(_ carrier: CarrierID) -> Bool {
        let definition = info(for: carrier)
        return definition.trackingURLTemplate != nil || definition.trackingSearchURL != nil || definition.helpURL != nil
    }

    var selectableCarriers: [CarrierID] {
        definitions.compactMap { $0.value.selectable ? $0.key : nil }
            .sorted { info(for: $0).displayName.localizedCaseInsensitiveCompare(
                info(for: $1).displayName
            ) == .orderedAscending }
    }

    func tracksAutomatically(_ carrier: CarrierID) -> Bool {
        info(for: carrier).tracking.mode == "automatic"
    }

    /// What an optional postcode gives, by the adapter that asks for it; DPD's line when it only shows more.
    /// GLS's own tracker and Asendia's show no scans without it, the others no parcel at all, or PostNL none
    /// sent within the Netherlands; DHL needs it only for a number several shipments share, Canpar for some
    /// shorter numbers. As the web's `requirementHelpKey`.
    private static let optionalPostcodeHelp: [String: String] = [
        "gls-de": "add.requirement.glsPostcodeOptionalHelp",
        "asendia": "add.requirement.glsPostcodeOptionalHelp",
        "arrow-xl": "add.requirement.postcodeOnlyOptionalHelp",
        "paack": "add.requirement.postcodeOnlyOptionalHelp",
        "xdp": "add.requirement.postcodeOnlyOptionalHelp",
        "dx": "add.requirement.postcodeOnlyOptionalHelp",
        "relaytech": "add.requirement.postcodeOnlyOptionalHelp",
        "trunkrs": "add.requirement.postcodeOnlyOptionalHelp",
        "gebrueder-weiss": "add.requirement.postcodeOnlyOptionalHelp",
        "a-tu-hora-express": "add.requirement.postcodeOnlyOptionalHelp",
        "spring-gds": "add.requirement.postnlPostcodeOptionalHelp",
        "dhl": "add.requirement.dhlPostcodeOptionalHelp",
        "canpar": "add.requirement.canparPostcodeOptionalHelp",
    ]

    /// The line under an optional postcode (`optionalPostcodeHelp`).
    func optionalPostcodeHelpKey(_ carrier: CarrierID) -> String {
        info(for: carrier).tracking.adapter.flatMap { Self.optionalPostcodeHelp[$0] } ?? "add.requirement.dpdPostcodeOptionalHelp"
    }

    /// Carriers the detect route asks at once.
    static let maximumRecognitions = 5
    /// Brands with several catalog networks ("DPD" is `dpd` and `dpd-fr`), as in
    /// Universal Parcel Scraper's catalog networks.
    private static let networkBrands = ["dhl", "dpd", "gls", "hermes", "evri", "gofo", "jumppoint"]
    /// The brands whose networks one lookup answers for (`GROUP_LOOKUP_BRANDS`).
    private static let groupLookupBrands: Set<String> = ["dpd"]

    static func networkBrand(_ carrier: CarrierID) -> String? {
        networkBrands.first { carrier.rawValue == $0 || carrier.rawValue.hasPrefix("\($0)-") }
    }

    /// The carriers the detect route asks about an ambiguous number, best first:
    /// number evidence, then a passing check digit, then the catalog's recognition
    /// rank. A carrier whose recognition names the numbers it answers is asked only
    /// about those, and one asked only for its own countries is not asked about a bare
    /// run of digits: this build gives no country hint. Mirrors `recognitionAskedCarriers`;
    /// the detection golden file keeps them in step.
    func recognitionCandidates(for raw: String, browser: Bool = false) -> [CarrierID] {
        let match = detect(raw)
        let unknownPostalCarrier = match.carrier == .internationalPost
        // A carrier only universal providers track, or that shows its parcels only on
        // its own site, names its own numbers, but a carrier carrying some of them under
        // that number can still know one: DHLink, on four of Juxi Express's lines, and
        // GOFO France, of Hipobuy's parcels.
        let untrackedIssuer = match.confidence == .high && !unknownPostalCarrier
            && definitions[match.carrier].map { ($0.tracking.adapter ?? "universal") == "universal" } == true
        guard match.confidence == .low || unknownPostalCarrier || untrackedIssuer else { return [] }
        var candidates = match.candidates
        var preferred = match.preferred
        let number = Self.normalize(raw)
        let printed = PlainText.number(raw).trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        if unknownPostalCarrier || untrackedIssuer {
            // The generic postal match already checked S10. Recover low rules
            // it hid; each carrier still has to confirm the whole identity. A rule
            // gated by another check, known to this build or not, stays out, as in
            // the shared engine: S10 does not vouch for it. Beside an untracked
            // issuer, only a preferred rule that names the layout without a check
            // digit does.
            let postalMatches = definitions.compactMap { carrier, definition -> (CarrierID, Bool)? in
                guard carrier != match.carrier else { return nil }
                guard let rule = definition.detectionRules.first(where: { rule in
                    rule.confidence == "low"
                        && (unknownPostalCarrier ? rule.checksum == nil || rule.checksum == "s10"
                            : rule.preferred == true && rule.checksum == nil)
                        && Self.matches(number, pattern: rule.pattern)
                        && (rule.rawPattern.map { Self.matches(printed, pattern: $0) } ?? true)
                }) else { return nil }
                return (carrier, rule.preferred == true)
            }
            candidates = postalMatches.map { $0.0 }
            preferred = postalMatches.filter { $0.1 }.map { $0.0 }
        }
        func rank(_ carrier: CarrierID) -> Int? {
            browser ? definitions[carrier]?.tracking.browserRecognitionRank : definitions[carrier]?.tracking.recognitionRank
        }
        // A preferred carrier that cannot be asked about the number keeps its brand's
        // other networks out when they share one lookup: DPD's guest API also answers
        // for DPD France's own parcels, which only DPD France's trace page reads. So
        // does one asked about a layout it issues itself (the numbers its browser lookup
        // is worth), which reads that lookup for its brand: DPD France reads which unit
        // sent the parcel.
        func groupLookup(_ carrier: CarrierID) -> Bool {
            Self.networkBrand(carrier).map(Self.groupLookupBrands.contains) == true
        }
        let leading = Set(preferred.filter { carrier in
            let tracking = definitions[carrier]?.tracking
            let phasePattern = browser ? tracking?.browserRecognitionPattern : tracking?.recognitionPattern
            return groupLookup(carrier) && rank(carrier) != nil
                && phasePattern.map { Self.matches(number, pattern: $0) } != false
                && tracking?.browserRecognitionPattern.map { Self.matches(number, pattern: $0) } == true
        })
        let shadowed = Set(preferred.filter { carrier in
            rank(carrier) == nil || leading.contains(carrier) || (groupLookup(carrier) && !browser
                && definitions[carrier]?.tracking.recognitionPattern.map { !Self.matches(number, pattern: $0) } == true)
        }.compactMap(Self.networkBrand))
        // Coordinadora's eleven digits are GLS's abroad; Paquetexpress's guías, letters and digits, are its own.
        let bareRun = !number.isEmpty && number.allSatisfy { $0.isASCII && $0.isNumber }
        // A carrier only rules too weak to ask it beside the others offer the number is asked once they have all
        // missed it: TNT France's sixteen digits from 17 or 18 sit among Vinted Go's. One only rules kept to lookups
        // from its countries offer is not asked without a country: myDPD knows other depots' parcels sent to Austria.
        func offeredOnlyBy(_ definition: CarrierDefinition, _ flag: (CarrierDefinition.DetectionRule) -> Bool?) -> Bool {
            let fitting = definition.detectionRules.filter { rule in
                Self.matches(number, pattern: rule.pattern)
                    && (rule.rawPattern.map { Self.matches(printed, pattern: $0) } ?? true)
            }
            return !fitting.isEmpty && fitting.allSatisfy { flag($0) == true }
        }
        let eligible = candidates.filter { carrier in
            guard let definition = definitions[carrier], rank(carrier) != nil,
                  definition.tracking.mode == "automatic", definition.tracking.adapter != "universal" else { return false }
            if !browser, let pattern = definition.tracking.recognitionPattern, !Self.matches(number, pattern: pattern) { return false }
            if !browser, bareRun, definition.tracking.recognitionServedCountriesOnly == true { return false }
            if offeredOnlyBy(definition, { $0.lastResort }) { return false }
            if offeredOnlyBy(definition, { $0.servedCountryLookupsOnly }) { return false }
            if browser && requirements(for: carrier, trackingNumber: raw).contains(where: { $0.optional != true }) { return false }
            return leading.contains(carrier) || (Self.networkBrand(carrier).map { !shadowed.contains($0) } ?? true)
        }
        let checked = Set(eligible.filter { passesCheckDigit($0, number: number, printed: printed) })
        // Ranks are unique, so the order does not depend on the catalog's key order.
        let ordered = eligible.sorted { left, right in
            let leftPreferred = preferred.contains(left)
            if leftPreferred != preferred.contains(right) { return leftPreferred }
            let leftChecked = checked.contains(left)
            if leftChecked != checked.contains(right) { return leftChecked }
            return (rank(left) ?? 0) > (rank(right) ?? 0)
        }
        return Array(ordered.prefix(browser ? 2 : Self.maximumRecognitions))
    }

    /// Whether the rule that offered a carrier for this number, its first rule that fits as in
    /// `detect`, passed a check digit. A check this build cannot run passes nothing.
    private func passesCheckDigit(_ carrier: CarrierID, number: String, printed: String) -> Bool {
        let rule = definitions[carrier]?.detectionRules.first { rule in
            Self.matches(number, pattern: rule.pattern)
                && (rule.rawPattern.map { Self.matches(printed, pattern: $0) } ?? true)
                && (rule.checksum.map { Self.checksumPasses($0, number) != false } ?? true)
        }
        return rule?.checksum.flatMap { Self.checksumPasses($0, number) } == true
    }

    func discoveryCandidates(for raw: String) -> [CarrierID] {
        let http = recognitionCandidates(for: raw)
        return http + recognitionCandidates(for: raw, browser: true).filter { !http.contains($0) }
    }

    func isAmazonTrackingNumber(_ raw: String) -> Bool {
        guard let pattern = definitions[.amazonLogistics]?.detectionRules.first?.pattern else { return false }
        return Self.matches(Self.normalize(raw), pattern: pattern)
    }

    func requiresAmazonAccount(_ carrier: CarrierID, trackingNumber: String = "") -> Bool {
        carrier != .amazonShipping && (carrier == .amazonLogistics || isAmazonTrackingNumber(trackingNumber))
    }

    // Amazon sends visitors from a European country without a store of its own to amazon.de
    // (Iceland's to amazon.co.uk), so its parcels' orders are there.
    private static let amazonStores = ["FR": "fr", "DE": "de", "AT": "de", "BE": "com.be", "UK": "co.uk", "GB": "co.uk",
        "IT": "it", "ES": "es", "PT": "es", "NL": "nl", "IE": "ie", "PL": "pl", "SE": "se", "TR": "com.tr",
        "CH": "de", "LI": "de", "LU": "de", "DK": "de", "NO": "de", "FI": "de", "CZ": "de", "HU": "de", "RO": "de",
        "HR": "de", "SI": "de", "EE": "de", "LV": "de", "LT": "de", "GR": "de", "IS": "co.uk"]

    /// The store whose order history holds the parcel. TBR is Amazon Brazil's prefix and TBAU Amazon Australia's.
    /// TBA names no country and amazon.ca orders ship under it too, so the delivery country decides there, and
    /// when there is no number.
    static func amazonMarketplace(_ number: String, country: String? = nil) -> String {
        let normalized = normalize(number)
        let destination = (country ?? "").trimmingCharacters(in: .whitespaces).uppercased()
        if normalized.hasPrefix("TBC") { return "ca" }
        if normalized.hasPrefix("TBM") { return "com.mx" }
        if normalized.hasPrefix("TBR") { return "com.br" }
        if normalized.hasPrefix("TBAU") { return "com.au" }
        if normalized.hasPrefix("TBA") { return destination == "CA" ? "ca" : "com" }
        if normalized.isEmpty {
            return ["CA": "ca", "MX": "com.mx", "AU": "com.au", "BR": "com.br"][destination]
                ?? amazonStores[destination] ?? "com"
        }
        return amazonStores[String(normalized.prefix(2))] ?? "com"
    }

    static func amazonOrdersURL(_ number: String, country: String? = nil) -> URL {
        URL(string: "https://www.amazon.\(amazonMarketplace(number, country: country))/gp/your-account/order-history")!
    }

    /// Peek's guide `id` on the site at `base`, in the language the guides are read in (`catalogLanguage`), or nil
    /// when the site serves no guides (`guidePages`). The site leads the guide's id to its address in that language;
    /// English has no prefix.
    func guideURL(_ id: String, base: URL, language: AppLanguage) -> URL? {
        guard guidePages else { return nil }
        let language = language.catalogLanguage
        return base.appending(path: language == .en ? "guides/\(id)" : "\(language.rawValue)/guides/\(id)")
    }

    /// Peek's guide to where an Amazon order's carrier and tracking number are, when the site serves it.
    func amazonGuideURL(base: URL, language: AppLanguage) -> URL? {
        guideURL("amazon-orders", base: base, language: language)
    }

    static func amazonShippingURL(_ number: String) -> URL {
        let normalized = normalize(number)
        let domains = ["IT": "it", "ES": "es", "UK": "co.uk", "GB": "co.uk", "TB": "com"]
        let domain = domains[String(normalized.prefix(2))] ?? "fr"
        return URL(string: "https://track.amazon.\(domain)/tracking/\(urlEncode(normalized))")!
    }

    func trackingHintKey(for carrier: CarrierID) -> String {
        if requiresAmazonAccount(carrier) { return "add.amazonAccount" }
        return tracksAutomatically(carrier) ? "add.autoSync" : "add.linkSync"
    }

    /// shared/postcode-examples.json: one postcode per country, and the countries that alone keep a clock's time.
    private struct PostcodeExamplesFile: Decodable {
        let examples: [String: String]
        let timeZones: [String: String]
    }

    private static let postcodeExamplesFile: PostcodeExamplesFile? = {
        guard let url = Bundle.main.url(forResource: "PostcodeExamples", withExtension: "json"),
              let data = try? Data(contentsOf: url) else { return nil }
        return try? JSONDecoder().decode(PostcodeExamplesFile.self, from: data)
    }()

    /// One postcode per country, shown as the example in a field that takes any country's.
    static let postcodeExamples: [String: String] = postcodeExamplesFile?.examples ?? [:]

    /// The country this iPhone is set up for, as the web reads it: its clock's when one country keeps that time,
    /// otherwise its region setting.
    static func deviceCountry(
        timeZone: String = TimeZone.current.identifier,
        region: String? = Locale.current.region?.identifier
    ) -> String? {
        postcodeExamplesFile?.timeZones[timeZone] ?? region
    }

    /// The example in a carrier's field. A national carrier states its own
    /// postcode, and a field for another country's postcode that country's, or
    /// none (an empty placeholder). One that takes any country's leaves it out
    /// and shows the region given, or the carrier's own country when that has
    /// no example.
    func postcodeExample(
        for carrier: CarrierID,
        requirement: CarrierRequirement,
        region: String? = CarrierCatalog.deviceCountry()
    ) -> String? {
        if let placeholder = requirement.placeholder { return placeholder.nonEmpty }
        guard requirement.field == .dpdPostcode else { return nil }
        return ([region].compactMap { $0?.uppercased() } + (info(for: carrier).countries ?? []))
            .lazy.compactMap { Self.postcodeExamples[$0] }.first
    }

    /// Every country a delivery postcode can be from: ISO 3166-1's, and Kosovo, as the service takes
    /// them. The system's regions also name unions, groupings and reserved codes, which are left out.
    static let countries: [String] = {
        let others: Set<String> = ["AC", "CP", "CQ", "DG", "EA", "EU", "EZ", "IC", "QO", "TA", "UN", "XA", "XB", "ZZ"]
        return Locale.Region.isoRegions.map(\.identifier).filter { code in
            code.count == 2 && code.allSatisfy { $0.isASCII && $0.isUppercase } && !others.contains(code)
        }.sorted()
    }()

    private static let countryOrders = NSCache<NSString, Memo<[String]>>()

    /// Every country, by its name in the language. A menu of them is drawn again with each keystroke beside it.
    static func countriesByName(in language: AppLanguage) -> [String] {
        let key = language.rawValue as NSString
        if let memo = countryOrders.object(forKey: key) { return memo.value }
        let names = Dictionary(uniqueKeysWithValues: countries.map { ($0, TrackingLocation.countryName($0, language: language)) })
        let ordered = countries.sorted {
            names[$0, default: $0].compare(names[$1, default: $1], locale: language.locale) == .orderedAscending
        }
        countryOrders.setObject(Memo(ordered), forKey: key)
        return ordered
    }

    /// The country a postcode given for the carrier is from unless another is named: its first.
    func homeCountry(of carrier: CarrierID) -> String? {
        info(for: carrier).countries?.first
    }

    /// The countries a postcode for this field can be named from: any when the carrier takes any country's,
    /// otherwise the carrier's own, whose shapes its check reads. Only its home where its lookup reads the
    /// postcode alone, so the reader is not asked which.
    func postcodeCountries(for carrier: CarrierID, requirement: CarrierRequirement) -> [String] {
        guard requirement.readsCountry == true else { return Array((info(for: carrier).countries ?? []).prefix(1)) }
        return requirement.takesAnyPostcode ? Self.countries : info(for: carrier).countries ?? []
    }

    /// The same countries as a menu lists them: the carrier's own, home first, then the others by name.
    func postcodeCountryChoices(
        for carrier: CarrierID,
        requirement: CarrierRequirement,
        language: AppLanguage
    ) -> (own: [String], others: [String]) {
        let own = info(for: carrier).countries ?? []
        guard requirement.readsCountry == true else { return (Array(own.prefix(1)), []) }
        guard requirement.takesAnyPostcode else { return (own, []) }
        return (own, Self.countriesByName(in: language).filter { !own.contains($0) })
    }

    /// The country a postcode field starts on. The parcel's own postcode for the carrier keeps the
    /// country stored with it, or the carrier's home when none was; otherwise the first the field
    /// takes of the parcel's destination and the device's region, else the carrier's home.
    func initialPostcodeCountry(
        for carrier: CarrierID,
        requirement: CarrierRequirement,
        parcel: Parcel? = nil,
        region: String? = CarrierCatalog.deviceCountry()
    ) -> String? {
        let home = homeCountry(of: carrier)
        let known: [String?]
        if let parcel, parcel.carrier == carrier, let postcode = parcel.dpdPostcode?.nonEmpty {
            let stored = parcel.carrierData?.postcodeCountry
            known = [stored?.postcode == postcode ? stored?.country : home]
        } else {
            known = [parcel?.carrierData?.destinationCountry, region]
        }
        let countries = postcodeCountries(for: carrier, requirement: requirement)
        return known.lazy.compactMap { $0?.uppercased() }.first(where: countries.contains) ?? home
    }

    /// The field for a postcode from `country`: the carrier's own for its home country, or when its
    /// check reads only its own countries' shapes or its lookup the postcode alone; otherwise any
    /// country's shape, with that country's example or none, never the carrier's.
    func postcodeRequirement(_ requirement: CarrierRequirement, for carrier: CarrierID, country: String?) -> CarrierRequirement {
        guard requirement.field == .dpdPostcode, requirement.takesAnyPostcode, requirement.readsCountry == true,
              let country, country != homeCountry(of: carrier) else { return requirement }
        var field = requirement
        field.pattern = CarrierRequirement.anyPostcode
        field.maxLength = 12
        field.inputMode = "text"
        field.placeholder = Self.postcodeExamples[country] ?? ""
        return field
    }

    /// Whether the carrier's lookup reads the country of a postcode given for any of its numbers.
    func readsPostcodeCountry(_ carrier: CarrierID) -> Bool {
        (info(for: carrier).tracking.requirements ?? []).contains { $0.readsCountry == true }
    }

    /// The country of a postcode given before: the one recorded with it. Otherwise, where the carrier it was given to
    /// reads the country, that carrier's home, as only another country is sent (`homeUnrecorded`; false for a postcode
    /// this iPhone remembered before it recorded the home country too, whose country is then not known). Where it reads
    /// the postcode alone, its home only when none of its requirements takes any country's postcode: one that does says
    /// nothing of the country, so it is not known (nil). As on the web.
    func givenPostcodeCountry(_ entry: GivenPostcode, homeUnrecorded: Bool = true) -> String? {
        if let country = entry.country?.nonEmpty { return country.uppercased() }
        let tracking = info(for: entry.carrier).tracking
        let requirements = tracking.requirements ?? []
        if requirements.contains(where: { $0.readsCountry == true }) { return homeUnrecorded ? homeCountry(of: entry.carrier) : nil }
        return (requirements + [tracking.pickupInput].compactMap { $0 }).contains { $0.field == .dpdPostcode && $0.takesAnyPostcode } ? nil : homeCountry(of: entry.carrier)
    }

    /// The postcode given before to suggest for `carrier`'s field (`requirement`, before a country shapes it): the last
    /// one given to the same carrier, otherwise the last one given to any carrier that the field takes, as it takes it.
    /// Most parcels go to the same address. A field that reads the postcode's country takes one only from a country it
    /// lists (`givenPostcodeCountry`), the one chosen beside it once one is, in that country's shape, and the postcode
    /// brings its country. `given` holds the countries as recorded (`candidates`): one given to a carrier that reads the
    /// country and kept without it is from a country not known, and fills no such field. The account's delivery
    /// postcode from Settings (`settings`) comes first, ahead of the one given to the same carrier, wherever it fits
    /// (`settingsPostcode`).
    func rememberedPostcode(for carrier: CarrierID, requirement: CarrierRequirement, among given: [GivenPostcode],
                            chosen: String? = nil, settings: DeliveryPostcode? = nil) -> GivenPostcode? {
        if let settings, let saved = settingsPostcode(settings, for: carrier, requirement: requirement, chosen: chosen) {
            return saved
        }
        let readsCountry = requirement.readsCountry == true
        let countries = postcodeCountries(for: carrier, requirement: requirement)
        let fitting = given.compactMap { entry -> GivenPostcode? in
            let country = readsCountry ? givenPostcodeCountry(entry, homeUnrecorded: false) : homeCountry(of: carrier)
            if readsCountry {
                guard let country, countries.contains(country), chosen == nil || chosen == country else { return nil }
            }
            let field = postcodeRequirement(requirement, for: carrier, country: country)
            return field.suggestedPostcode(for: carrier, among: [entry])
                .map { GivenPostcode(carrier: entry.carrier, postcode: $0, country: readsCountry ? country : nil) }
        }
        return fitting.first { $0.carrier == carrier } ?? fitting.first
    }

    /// The account's delivery postcode from Settings, as `carrier`'s field (`requirement`, before a country shapes it)
    /// takes it, or nil where it does not fit: its shape must fit the field, as a postcode given before must. Where the
    /// carrier's lookup reads the postcode's country, its country must be one the field offers, and the one chosen
    /// beside it once one is; where it reads the postcode alone, any when its field takes any country's postcode,
    /// otherwise one of the carrier's own countries (any when the catalog lists none for it), as the server gives it.
    func settingsPostcode(_ saved: DeliveryPostcode, for carrier: CarrierID, requirement: CarrierRequirement,
                          chosen: String? = nil) -> GivenPostcode? {
        let country = saved.country.uppercased()
        let readsCountry = requirement.readsCountry == true
        if readsCountry {
            guard postcodeCountries(for: carrier, requirement: requirement).contains(country),
                  chosen == nil || chosen == country else { return nil }
        } else {
            let own = info(for: carrier).countries ?? []
            guard own.isEmpty || own.contains(country) || requirement.takesAnyPostcode else { return nil }
        }
        let field = postcodeRequirement(requirement, for: carrier, country: readsCountry ? country : homeCountry(of: carrier))
        return field.suggestedPostcode(for: carrier, among: [GivenPostcode(carrier: carrier, postcode: saved.postcode)])
            .map { GivenPostcode(carrier: carrier, postcode: $0, country: readsCountry ? country : nil) }
    }

    /// The country sent with a postcode: none without one, nor for the carrier's home country, so a
    /// postcode from there goes as it always has.
    func sentPostcodeCountry(_ country: String?, postcode: String?, for carrier: CarrierID) -> String? {
        guard postcode?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty != nil,
              country != homeCountry(of: carrier) else { return nil }
        return country
    }

    /// What the carrier asks for with this number. `link` is the one pasted for this carrier (`TrackingInputMatch.trackingURL`):
    /// an input it stands for is not asked, as the postcode beside a Mondial Relay link that names the shop.
    func requirements(for carrier: CarrierID, trackingNumber: String, link: String? = nil) -> [CarrierRequirement] {
        let normalized = Self.normalize(trackingNumber)
        return (info(for: carrier).tracking.requirements ?? []).filter { requirement in
            if link != nil, requirement.replacedByUrl != nil { return false }
            guard let pattern = requirement.whenTrackingNumber else { return true }
            return Self.matches(normalized, pattern: pattern)
        }
    }

    /// The delivery postcode of a carrier that names the place where a parcel waits only to a reader who gives it, and shows
    /// nothing more with it before (DHL's branch or Packstation). `requirements` leaves it out: the carrier change asks for
    /// it once the parcel waits (`changeRequirements`), Add never. As the web's `pickupPostcodeField`.
    func pickupPostcodeField(for carrier: CarrierID, trackingNumber: String) -> CarrierRequirement? {
        guard let field = info(for: carrier).tracking.pickupInput, field.field == .dpdPostcode else { return nil }
        guard let pattern = field.whenTrackingNumber else { return field }
        return Self.matches(Self.normalize(trackingNumber), pattern: pattern) ? field : nil
    }

    /// What the carrier change asks for `carrier`: what its catalog entry lists, and a postcode it reads without listing it
    /// (DHL's) once it asked for it, from any country as it then takes. Under the parcel's own, also the postcode that names
    /// the place where it waits, while the page asks for it or once it was given: a field left out would forget it. As the
    /// web's `parcelRequirements`.
    func changeRequirements(for carrier: CarrierID, parcel: Parcel) -> [CarrierRequirement] {
        let fields = requirements(for: carrier, trackingNumber: parcel.trackingNumber)
        guard !fields.contains(where: { $0.field == .dpdPostcode }),
              var field = pickupPostcodeField(for: carrier, trackingNumber: parcel.trackingNumber) else { return fields }
        let asked = parcel.wasAskedPostcode(by: carrier)
        let given = carrier == parcel.carrier ? parcel.dpdPostcode?.nonEmpty : nil
        guard asked || given != nil || (carrier == parcel.carrier && parcel.asksPickupPostcode(self)) else { return fields }
        if asked || given.map(field.accepts) == false {
            field.pattern = CarrierRequirement.anyPostcode
            field.maxLength = 12
            field.inputMode = "text"
            field.placeholder = ""
        }
        return fields + [field]
    }

    /// The line under an optional postcode in the carrier change: that it names the place where the parcel waits, when it is
    /// asked for that, otherwise what it gives (`optionalPostcodeHelpKey`).
    func changePostcodeHelpKey(for carrier: CarrierID, parcel: Parcel) -> String {
        let listed = requirements(for: carrier, trackingNumber: parcel.trackingNumber).contains { $0.field == .dpdPostcode }
        let namesPickup = carrier == parcel.carrier && pickupPostcodeField(for: carrier, trackingNumber: parcel.trackingNumber) != nil
            && (parcel.asksPickupPostcode(self) || (!listed && !parcel.wasAskedPostcode(by: carrier)))
        return namesPickup ? "detail.postcodeNamesPickup" : optionalPostcodeHelpKey(carrier)
    }

    /// The pasted link when it stands for an input the carrier would ask for: it then goes with the parcel. Mirrors
    /// `standInLink` in `src/lib/carriers.ts`.
    func standInLink(for carrier: CarrierID, trackingNumber: String, link: String?) -> String? {
        guard let link, requirements(for: carrier, trackingNumber: trackingNumber, link: link).count
            < requirements(for: carrier, trackingNumber: trackingNumber).count else { return nil }
        return link
    }

    /// The delivery address's fields for a carrier that shows this number only with them, nil for any other
    /// (`CarrierAddressForm`). `link` is the parcel's, or the one pasted for this carrier.
    func addressForm(for carrier: CarrierID, trackingNumber: String, link: String?, typed: TypedAddress = TypedAddress()) -> CarrierAddressForm? {
        CarrierAddressForm(fields: addressRequirements(for: carrier, trackingNumber: trackingNumber),
                           trackingNumber: trackingNumber, link: link, typed: typed)
    }

    /// The carrier's own link for a typed delivery address, as the service builds it, for the demo, which has no service;
    /// nil when the address is not whole.
    func addressLink(for carrier: CarrierID, trackingNumber: String, address: DeliveryAddress) -> String? {
        guard addressForm(for: carrier, trackingNumber: trackingNumber, link: nil,
                          typed: TypedAddress(postcode: address.postcode, houseNumber: address.houseNumber))?.deliveryAddress != nil
        else { return nil }
        var link = URLComponents(string: "https://www.trans-o-flex.com/sendungsverfolgung/tracking")
        link?.queryItems = [URLQueryItem(name: "ref", value: Self.normalize(trackingNumber)), URLQueryItem(name: "type", value: "ref")]
            + (address.postcode.map { [URLQueryItem(name: "zip", value: $0)] } ?? [])
            + [URLQueryItem(name: "streetno", value: address.houseNumber)]
        return link?.string
    }

    private func addressRequirements(for carrier: CarrierID, trackingNumber: String) -> [CarrierRequirement] {
        guard let fields = info(for: carrier).tracking.addressRequirements else { return [] }
        let number = Self.normalize(trackingNumber)
        return fields.filter { field in field.whenTrackingNumber.map { Self.matches(number, pattern: $0) } ?? true }
    }

    /// The one carrier among a number's candidates that shows it only with the delivery address's house number, with that
    /// field (trans-o-flex's barcodes, which carry their postcode). Mirrors `houseNumberCandidate` in `src/lib/carriers.ts`.
    func houseNumberCandidate(_ candidates: [CarrierID], trackingNumber: String) -> (carrier: CarrierID, requirement: CarrierRequirement)? {
        let fitting = candidates.compactMap { carrier -> (carrier: CarrierID, requirement: CarrierRequirement)? in
            let fields = addressRequirements(for: carrier, trackingNumber: trackingNumber)
            guard fields.count == 1, fields[0].field == .houseNumber else { return nil }
            return (carrier, fields[0])
        }
        return fitting.count == 1 ? fitting[0] : nil
    }

    /// The one carrier among a number's candidates that shows it with the last 4 digits of a phone and asks for nothing
    /// else (J&T China's JT numbers, which its tracker cannot confirm without them). Mirrors `phoneDigitsCandidate` in
    /// `src/lib/carriers.ts`.
    func phoneDigitsCandidate(_ candidates: [CarrierID], trackingNumber: String) -> CarrierID? {
        let fitting = candidates.filter { carrier in
            let fields = requirements(for: carrier, trackingNumber: trackingNumber)
            return fields.count == 1 && fields[0].field == .phoneDigits && fields[0].isOptional
        }
        return fitting.count == 1 ? fitting[0] : nil
    }

    /// What a number's shape says. `inText` reads a number out of a text, as the shared engine's
    /// `detectCarrierMatch(raw, { inText: true })` does: a standalone rule then names no carrier.
    func detect(_ raw: String, inText: Bool = false) -> CarrierMatch {
        let number = Self.normalize(raw)
        guard !number.isEmpty else {
            return CarrierMatch(carrier: .unknown, confidence: .none, candidates: [])
        }
        let printed = PlainText.number(raw).trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        let key = (inText ? "\n" + printed : printed) as NSString
        if let memo = detections.object(forKey: key) { return memo.value }
        let match = detectNormalized(number, printed: printed, inText: inText)
        detections.setObject(Memo(match), forKey: key)
        return match
    }

    /// The one carrier a number's shape and check digit name, when it is not the parcel's own and the reader can
    /// choose it; nil when no single carrier claims the number.
    func claimingCarrier(for trackingNumber: String, besides carrier: CarrierID) -> CarrierID? {
        let match = detect(trackingNumber)
        guard match.confidence == .high, match.carrier != carrier, match.carrier != .unknown,
              match.carrier != .internationalPost, info(for: match.carrier).selectable else { return nil }
        return match.carrier
    }

    private func detectNormalized(_ number: String, printed: String, inText: Bool) -> CarrierMatch {
        // `checkDigitOnly`: the rule takes any run of digits of its length, and only its check digit backs its carrier.
        var matches: [(
            carrier: CarrierID, confidence: CarrierMatch.Confidence, preferred: Bool, checkDigitOnly: Bool
        )] = []
        for (carrier, definition) in definitions {
            for rule in definition.detectionRules {
                if inText, rule.standalone == true { continue }
                guard Self.matches(number, pattern: rule.pattern) else { continue }
                if let rawPattern = rule.rawPattern, !Self.matches(printed, pattern: rawPattern) { continue }
                var confidence: CarrierMatch.Confidence = rule.confidence == "high" ? .high : .low
                var preferred = rule.preferred == true
                if let checksum = rule.checksum {
                    switch Self.checksumPasses(checksum, number) {
                    case true?: break
                    case false?: continue
                    case nil:
                        // A check this build cannot run proves nothing about a mistyped number:
                        // the shape still suggests the carrier, but never selects it or lists it first.
                        confidence = .low
                        preferred = false
                    }
                }
                let checkDigitOnly = rule.checksum != nil && Self.matches(rule.pattern, pattern: Self.bareDigitsRule)
                matches.append((carrier, confidence, preferred, checkDigitOnly))
                break
            }
        }
        let high = matches.filter { $0.confidence == .high }
        let ranked = high.isEmpty ? matches : high
        // Number evidence first, each group in the shared engine's order, which the dictionary doesn't keep. A check
        // digit alone, which one run of digits of its length in ten or so passes, yields to a narrower preferred shape:
        // some of 4PX's twelve-digit waybills of 311 pass FedEx's or SF Express's check digit too.
        let narrower = ranked.contains { $0.preferred && !$0.checkDigitOnly }
        let backed = Set(ranked.filter { $0.preferred && !(narrower && $0.checkDigitOnly) }.map(\.carrier))
        let preferred = backed.sorted(by: Self.inEngineOrder)
        let others = ranked.map(\.carrier).filter { !backed.contains($0) }
        let candidates = preferred + others.sorted(by: Self.inEngineOrder)
        if high.count == 1 {
            return CarrierMatch(carrier: high[0].carrier, confidence: .high, candidates: candidates, preferred: preferred)
        }
        return CarrierMatch(
            carrier: .unknown,
            confidence: matches.isEmpty ? .none : .low,
            candidates: candidates,
            preferred: preferred
        )
    }

    /// What the shared engine's `parseTrackingInput` reads in a text or a link. A long dash parts a number from what
    /// follows it, unless a carrier knows only the two together, or knows them better.
    func parse(_ raw: String) -> TrackingInputMatch {
        let read = readDashes(PlainText.text(raw))
        guard read.confidence != .high, let joined = PlainText.withoutMarksInNumbers(raw) else { return read }
        let whole = readDashes(PlainText.text(joined))
        return whole.confidence == .high || read.trackingNumber.isEmpty ? whole : read
    }

    /// A dash that doesn't stand beside the number is another thing's: hours, days, a price, a phone's number.
    private func readDashes(_ text: String) -> TrackingInputMatch {
        guard let readings = PlainText.dashReadings(text) else {
            return readPlainText(text, dashesApart: PlainText.holdsDashApart(text))
        }
        let standing = readPlainText(text, dashesApart: true)
        let apart = !standing.trackingNumber.isEmpty && !PlainText.besideDash(text, number: standing.trackingNumber)
        if apart, standing.confidence == .high { return standing }
        let dashed = readBothWays(parted: readings.parted, joined: readings.joined)
        let another = dashed.confidence == .high
            && !Self.normalize(dashed.trackingNumber).contains(Self.normalize(standing.trackingNumber))
        return apart && !another ? standing : dashed
    }

    private func readBothWays(parted text: String, joined whole: String) -> TrackingInputMatch {
        let parted = readPlainText(text)
        let holdsDash = parted.trackingNumber.unicodeScalars.contains("\n")
        if parted.confidence == .high, !holdsDash { return parted }
        let joined = readPlainText(whole)
        let better = joined.confidence == .high || (joined.confidence == .low && parted.confidence == .none)
        return parted.trackingNumber.isEmpty || holdsDash || better ? joined : parted
    }

    /// With `dashesApart`, an entry is no number whole that holds a long dash.
    private func readPlainText(_ plain: String, dashesApart: Bool = false) -> TrackingInputMatch {
        let input = Self.replacing(Self.copiedPattern, in: plain.trimmingCharacters(in: .whitespacesAndNewlines), with: "", caseInsensitive: true)
        guard !input.isEmpty else { return Self.emptyMatch }
        let key = (dashesApart ? "\n" + input : input) as NSString
        if let memo = parsedInputs.object(forKey: key) { return memo.value }
        let match = parseTrimmed(input, dashesApart: dashesApart)
        parsedInputs.setObject(Memo(match), forKey: key)
        return match
    }

    /// The number Add reads out of a text, as the front door reads it (`readText` in src/peek/lookup/reading.ts):
    /// the parser's, whole where the text prints it in two halves that a carrier claims together, or else the one number a
    /// message introduces though its shape proves no carrier.
    func read(_ raw: String) -> TrackingInputMatch {
        if let memo = readings.object(forKey: raw as NSString) { return memo.value }
        let parsed = parsedBesideOrders(raw)
        let match: TrackingInputMatch
        if parsed.trackingNumber.isEmpty {
            match = uncertainNumber(in: raw) ?? parsed
        } else {
            let numbers = wholeOfHalves(in: raw, []) ?? []
            match = numbers.count == 1 ? numbers[0].match : parsed
        }
        readings.setObject(Memo(match), forKey: raw as NSString)
        return match
    }

    /// Whether Add takes the input as an ID no carrier's rule recognises (`unrecognizedTrackingNumber` in
    /// src/lib/carriers.ts): one token of 6 to 40 letters alone, which the scraper's gate refuses.
    func unrecognizedTrackingNumber(_ raw: String) -> Bool {
        let token = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        return Self.matches(token, pattern: "^[A-Za-z]{6,40}$") && !valid(token)
    }

    /// The number Add reads out of what is typed or pasted in its field (`readTrackingInput` in src/lib/carriers.ts):
    /// `read`'s, or else an ID no carrier's rule recognises, typed alone, which goes as typed, its case kept, under no
    /// carrier, and nobody is asked about it. A text with several numbers still needs a digit in each.
    func readTrackingInput(_ raw: String) -> TrackingInputMatch {
        let read = read(raw)
        guard read.trackingNumber.isEmpty, unrecognizedTrackingNumber(raw) else { return read }
        return TrackingInputMatch(
            trackingNumber: raw.trimmingCharacters(in: .whitespacesAndNewlines), carrier: read.carrier, confidence: read.confidence,
            candidates: read.candidates, trackingURL: read.trackingURL, source: .number, unrecognized: true
        )
    }

    /// What the parser reads in a text or a link, a part of a shop's order number set aside for what else it names
    /// (`parseBesideOrders` in src/peek/lookup/reading.ts).
    private func parseBesideOrderParts(_ text: String) -> TrackingInputMatch {
        let parsed = parse(text), number = parsed.trackingNumber
        guard !number.isEmpty, text.contains(number), Self.isPartOfOrder(number, in: text) else { return parsed }
        return parseBesideOrderParts(text.replacingOccurrences(of: number, with: ""))
    }

    /// The number the parser reads out of a text, as the front door has it (`parse` in src/peek/lookup/reading.ts). The
    /// parser knows no shop's order number, and its labels would take "PO-000" from "Parcel PO-000 12345678901234567", so
    /// its rules for prose run again on the text without its order numbers, and the whole text stays its last resort.
    private func parsedBesideOrders(_ raw: String) -> TrackingInputMatch {
        let first = parse(raw)
        let parsed = first.source == .link ? parseBesideOrderParts(raw) : first
        guard parsed.source == .text, Self.orderShop(in: raw) != nil else { return parsed }
        let prose = Self.withoutOrders(raw)
        var setAside = Set<String>()
        if let recognized = recognizedNumber(in: prose, setAside: &setAside) { return makeMatch(recognized, source: .text) }
        if let labelled = labelledTrackingNumber(prose) { return namedDetection(labelled.number, carriers: labelled.carriers) }
        let whole = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        return !whole.contains("://") && valid(whole) ? makeMatch(whole, source: .number) : Self.emptyMatch
    }

    /// The shop whose order number the input is, read as the front door reads it: a number a carrier
    /// claims with certainty wins; otherwise the number read, or the whole text, is tried. A message
    /// with a number of its own beside the order number is that number's.
    func order(in raw: String) -> OrderShop? {
        if let memo = orders.object(forKey: raw as NSString) { return memo.value }
        let match = read(raw)
        let order = match.confidence == .high ? nil : Self.orderShop(in: match.trackingNumber.nonEmpty ?? raw)
        orders.setObject(Memo(order), forKey: raw as NSString)
        return order
    }

    /// Every number a message names with certainty, in the order written, when it names two or more, as the front door
    /// reads them (`numbersInText` in src/peek/lookup/reading.ts); `severalNumbers` is what Add offers. Links count through
    /// their own number; each line is read on its own, so numbers on neighbouring lines never run together. A percent
    /// escape is no part of a number, in a link read as text or in the rest of one an email's text wrapped onto the next line.
    /// A number after a tax or company-number label ("VAT: BE0123456789") or inside a bank account's IBAN is a business's,
    /// which Amazon's shape also fits, one after an order's label is the shop's order number unless its check digit proves
    /// it the carrier's ("Track your order: 1Z999AA10123456784"), and one after a phone's label ("T: 0421/38475926") is the
    /// phone's. A text that names no two so gives those one of its tracking labels lists (`withListedNumbers`), and two that
    /// can be one number's halves come with the whole (`wholeOfHalves(in:_:)`). A number written before its carrier's link
    /// takes what the link alone holds, the token of a private page and the delivery postcode.
    func numbers(in raw: String) -> [NumberInText] {
        if let memo = numbersRead.object(forKey: raw as NSString) { return memo.value }
        var found: [NumberInText] = []
        func keep(_ match: TrackingInputMatch) {
            let normalized = Self.normalize(match.trackingNumber)
            guard !normalized.isEmpty else { return }
            guard let at = found.firstIndex(where: { $0.normalized == normalized }) else {
                found.append(NumberInText(normalized: normalized, match: match))
                return
            }
            let first = found[at].match
            if first.source == .text, match.source == .link, match.carrier == first.carrier,
               match.trackingURL != nil || match.postcode != nil {
                found[at] = NumberInText(normalized: normalized, match: first.holding(link: match.trackingURL, postcode: match.postcode))
            }
        }
        for line in raw.components(separatedBy: "\n") {
            for link in Self.matches(in: line, pattern: Self.linkPattern, caseInsensitive: true) {
                let match = parseBesideOrderParts(link)
                guard !match.trackingNumber.isEmpty else { continue }
                if match.source == .link || (Self.standsInLink(link, match.trackingNumber) && !Self.isHostName(match.trackingNumber)) {
                    keep(match)
                }
            }
            let prose = Self.blanking(Self.percentEscapePattern, in: Self.lineWords(line), caseInsensitive: true)
            var candidates: [(range: NSRange, number: String)] = []
            for shape in Self.candidatePatterns {
                for hit in Self.hits(in: prose, pattern: shape.pattern, caseInsensitive: shape.caseInsensitive) {
                    let number = hit.text.trimmingCharacters(in: .whitespacesAndNewlines)
                    // A candidate holds a digit: some shapes also fit a word, and a word in a message is not a number.
                    guard Self.matches(number, pattern: "[0-9]") else { continue }
                    let ordered = Self.followsOrderLabel(prose, at: hit.range.location)
                    guard ordered || !Self.followsOtherLabel(prose, at: hit.range.location),
                          detect(number).confidence == .high, !ordered || checkDigitProves(number),
                          !Self.isPartOfOrder(number, in: prose) else { continue }
                    // A shape inside another certain one is the same number read twice.
                    let overlaps = candidates.contains {
                        hit.range.location < NSMaxRange($0.range) && NSMaxRange(hit.range) > $0.range.location
                    }
                    if !overlaps { candidates.append((hit.range, number)) }
                }
            }
            for candidate in candidates.sorted(by: { $0.range.location < $1.range.location }) {
                keep(makeMatch(candidate.number, source: .text))
            }
        }
        found.removeAll { number in
            if case .order = Self.nonTrackingShape(number.normalized, catalog: self) { return true }
            return Self.matches(number.match.trackingNumber, pattern: Self.pageNamePattern)
        }
        if found.count < 2 { raw.components(separatedBy: "\n").flatMap(listedNumbers).forEach(keep) }
        var numbers = found.count > 1 ? found : []
        if let halved = wholeOfHalves(in: raw, numbers) { numbers = halved.count > 1 ? halved : [] }
        numbersRead.setObject(Memo(numbers), forKey: raw as NSString)
        return numbers
    }

    /// The most numbers Add offers at once, as many as an email adds.
    private static let mostNumbers = 10
    /// The shortest number read out of a list its writer parted with spaces alone: a number's own groups are shorter.
    private static let shortestBetweenSpaces = 10
    /// The shortest part of a text's number that a link may name its parcel by.
    private static let shortestLinkedPart = 8

    /// The parcels' numbers a text pasted in Add names, when there are several (`severalNumbers` in
    /// src/lib/severalNumbers.ts): a list of numbers, or those a message names (`numbers(in:)`), or one printed in two
    /// halves and those halves. One that Add adds only with more, or never, is left out: Amazon's own, a pickup code, a
    /// placeholder or a phone's as it is dialled in `country`.
    func severalNumbers(in raw: String, country: String? = ParcelLookupCountry.hint()) -> [NumberInText] {
        let key = "\(country ?? "")\n\(raw)" as NSString
        if let memo = severalRead.object(forKey: key) { return memo.value }
        let every = everyNumber(in: raw, country: country)
        let several = every.count > 1 ? Array(every.prefix(Self.mostNumbers)) : []
        severalRead.setObject(Memo(several), forKey: key)
        return several
    }

    /// Every parcel's number a text names, once each, past the most Add offers at once too.
    private func everyNumber(in raw: String, country: String?) -> [NumberInText] {
        var each: [NumberInText] = []
        let numbers = listOfNumbers(raw) ?? Self.linkedNumbersOnce(numbers(in: raw))
        for number in wholeOfHalves(in: raw, numbers) ?? numbers {
            guard !isAmazonTrackingNumber(number.normalized), !requiresAmazonAccount(number.match.carrier),
                  !Self.isPickupCode(number.normalized), !Self.isPlaceholderNumber(number.normalized),
                  !isPhoneNumber(number.normalized, country: country),
                  !each.contains(where: { $0.normalized == number.normalized }) else { continue }
            each.append(number)
        }
        return each
    }

    /// What stays in Add's field once the numbers it offered are added (`textPastOffered` in src/lib/severalNumbers.ts):
    /// the text past them, as typed, from the line after the last of them, or from right behind it where the next one
    /// shares its line. Where that text names one of them again, or loses the label that told the others, the others stay
    /// alone, one per line. Empty where the text names no more.
    func textPastOffered(in raw: String, country: String? = ParcelLookupCountry.hint()) -> String {
        let every = everyNumber(in: raw, country: country)
        let offered = every.prefix(Self.mostNumbers), left = every.dropFirst(Self.mostNumbers)
        guard !left.isEmpty else { return "" }
        let ends = offered.compactMap { raw.range(of: $0.match.trackingNumber, options: [.backwards, .literal])?.upperBound }
        let past = raw[(ends.max() ?? raw.startIndex)...]
        let separates = { (character: Character) in character.isWhitespace || character == "," || character == ";" }
        let typed = [past.drop { !$0.isNewline }, past.drop { !separates($0) }].map { Self.trimmed(String($0.drop(while: separates))) }
        return typed.first { rest in
            var named = everyNumber(in: rest, country: country).map(\.normalized)
            // One alone is read as if typed.
            if named.isEmpty { named = [Self.normalize(readTrackingInput(rest).trackingNumber)] }
            return named.starts(with: left.map(\.normalized)) && !offered.contains { named.contains($0.normalized) }
        } ?? left.map(\.match.trackingNumber).joined(separator: "\n")
    }

    /// The numbers of a list with nothing else in it, one per line or parted by commas, whatever carrier their shapes fit.
    private func listOfNumbers(_ raw: String) -> [NumberInText]? {
        let parts = raw.components(separatedBy: CharacterSet(charactersIn: "\r\n,;\t")).map(Self.trimmed).filter { !$0.isEmpty }
        let words = parts.count == 1 ? Self.words(parts[0]) : []
        let list = words.count > 1 && words.allSatisfy { $0.utf16.count >= Self.shortestBetweenSpaces } ? words : parts
        let numbers = list.compactMap(numberAlone)
        guard numbers.count > 1, numbers.count == list.count, !brokenOverLines(raw, numbers) else { return nil }
        return numbers
    }

    /// One number an email or a narrow label broke over its lines: whole, it names its carrier, and no line of it does.
    private func brokenOverLines(_ raw: String, _ lines: [NumberInText]) -> Bool {
        !Self.matches(raw, pattern: "[,;\\t]") && lines.allSatisfy { $0.match.confidence != .high }
            && numberAlone(Self.words(raw).joined(separator: " "))?.match.confidence == .high
    }

    /// The number a text is, when it is one tracking number and nothing else, whatever carrier its shape fits or none
    /// (`numberAlone` in src/peek/lookup/reading.ts): one word, or groups that each hold a digit, so no sentence; no link,
    /// no date, no shop's order number, no shipping container's and none a character off a carrier's.
    private func numberAlone(_ raw: String) -> NumberInText? {
        let whole = Self.trimmed(raw)
        guard !whole.isEmpty, !whole.contains("://"), Self.words(whole).allSatisfy({ Self.matches($0, pattern: "[0-9]") }),
              !Self.matches(whole, pattern: Self.printedDatePattern), Self.orderShop(in: whole) == nil, valid(whole) else { return nil }
        let normalized = Self.normalize(whole)
        guard !normalized.isEmpty, Self.nonTrackingShape(normalized, catalog: self) == nil else { return nil }
        return NumberInText(normalized: normalized, match: makeMatch(whole, source: .number))
    }

    /// A date as a carrier prints one: "14.11.2026", "2026-11-14".
    private static let printedDatePattern =
        "^(?:[0-9]{1,2}([./-])[0-9]{1,2}\\1[0-9]{2,4}|[0-9]{4}([./-])[0-9]{1,2}\\2[0-9]{1,2})$"

    /// A text's numbers with a link's read once when it names a parcel the text prints, by part of the printed number or by
    /// a value that holds it (`linkedNumbersOnce` in src/peek/lookup/reading.ts): a DPD link adds the check digit. The
    /// printed number stays, with the link's carrier when the text named none.
    private static func linkedNumbersOnce(_ numbers: [NumberInText]) -> [NumberInText] {
        let printed = numbers.filter { $0.match.source != .link }
        var surer: [String: TrackingInputMatch] = [:]
        let read = numbers.filter { link in
            guard link.match.source == .link, let number = printed.first(where: { number in
                let (shorter, longer) = number.normalized.count < link.normalized.count
                    ? (number.normalized, link.normalized) : (link.normalized, number.normalized)
                return shorter.count >= shortestLinkedPart && shorter.count < longer.count && longer.contains(shorter)
            }) else { return true }
            if number.match.carrier == .unknown, link.match.confidence == .high { surer[number.normalized] = link.match }
            return false
        }
        return read.map { number in
            guard number.match.source != .link, let link = surer[number.normalized] else { return number }
            return NumberInText(normalized: number.normalized, match: link.naming(number.match.trackingNumber))
        }
    }

    /// Mobile numbers as dialled at home, by country: only formats no carrier serving the country issues.
    private static let mobileNumbers = [
        // Paraguay: the trunk 0, then 9, an operator's range and six digits.
        "PY": "^09(?:6[13]|7[1-6]|8[1-6]|9[1-5])[0-9]{6}$",
        // Kazakhstan: the trunk 8, then a mobile operator's three digits and seven more.
        "KZ": "^87(?:0[0-25-8]|47|7[15-8])[0-9]{7}$",
    ]

    /// Whether the number is a mobile number of `country`, the reader's, as it is dialled at home, and none that a carrier
    /// serving the country, or one without a country, could have issued (`isPhoneNumber` in the scraper).
    private func isPhoneNumber(_ number: String, country: String?) -> Bool {
        guard let country, let mobile = Self.mobileNumbers[country], Self.matches(number, pattern: mobile) else { return false }
        return !definitions.values.contains { definition in
            let countries = definition.countries ?? []
            return (countries.isEmpty || countries.contains(country)) && definition.detectionRules.contains { rule in
                Self.matches(number, pattern: rule.pattern) && (rule.rawPattern.map { Self.matches(number, pattern: $0) } ?? true)
                    && (rule.checksum.map { Self.checksumPasses($0, number) == true } ?? true)
            }
        }
    }

    /// A text without the white space around it, as JavaScript trims it.
    private static func trimmed(_ text: String) -> String {
        text.trimmingCharacters(in: CharacterSet.whitespacesAndNewlines.union(CharacterSet(charactersIn: "\u{FEFF}")))
    }

    /// The words of a text, parted by any white space.
    private static func words(_ text: String) -> [String] {
        text.components(separatedBy: CharacterSet.whitespacesAndNewlines.union(CharacterSet(charactersIn: "\u{FEFF}"))).filter { !$0.isEmpty }
    }

    /// The numbers one tracking label lists on a line, when it lists several, as the front door reads them
    /// (`listedNumbersInText` in src/peek/lookup/reading.ts): "Tracking number(s): 1234567899, 9987654321". Their shapes
    /// prove no carrier, or `numbers(in:)` has them; the label says they are all parcels' as it does of one alone. A
    /// list's next number is read as the first one is, with its label put right before it. A space alone parts them too.
    private func listedNumbers(_ line: String) -> [TrackingInputMatch] {
        var prose = Self.withoutOrders(Self.lineWords(line)) as NSString
        var listed: [TrackingInputMatch] = []
        for _ in 0..<Self.mostLabelsPerLine {
            guard var labelled = labelledTrackingNumber(prose as String),
                  let span = Self.numberSpan(in: prose, labelled.number) else { return listed }
            let before = prose.substring(to: span.location)
            var printed = prose.substring(with: span)
            prose = prose.substring(from: NSMaxRange(span)) as NSString
            var list: [(normalized: String, match: TrackingInputMatch)] = []
            for _ in 0..<Self.mostNumbersPerLabel {
                let normalized = Self.normalize(labelled.number)
                let match = namedDetection(labelled.number, carriers: labelled.carriers)
                if match.confidence != .none, Self.nonTrackingShape(normalized, catalog: self) == nil,
                   !list.contains(where: { $0.normalized == normalized }) { list.append((normalized, match)) }
                guard let parted = separatorBeforeNext(printed, in: prose as String),
                      let next = labelledTrackingNumber(before + prose.substring(from: parted)) else { break }
                let alike = NSRange(location: parted, length: span.length)
                guard Self.normalize(next.number) == Self.normalize(prose.substring(with: alike)) else { break }
                labelled = next
                printed = prose.substring(with: alike)
                prose = prose.substring(from: NSMaxRange(alike)) as NSString
            }
            if list.count > 1 { listed += list.map(\.match) }
        }
        return listed
    }

    /// Where a number the label reader read stands in the text: it joins one printed in groups ("1234 5678 9012").
    private static func numberSpan(in prose: NSString, _ number: String) -> NSRange? {
        let digits = Array(number.utf16)
        for start in 0..<prose.length {
            var end = start
            let stands = digits.indices.allSatisfy { index in
                if index > 0, end < prose.length, Unicode.Scalar(prose.character(at: end))?.properties.isWhitespace == true { end += 1 }
                guard end < prose.length, prose.character(at: end) == digits[index] else { return false }
                end += 1
                return true
            }
            if stands { return NSRange(location: start, length: end - start) }
        }
        return nil
    }

    /// Whether a space alone parts a number from the next: each is longer than the groups a number is printed in and fits
    /// a carrier, and no carrier claims the first and the groups after it, in the order written, as one with certainty.
    private func partedBySpace(_ groups: [String]) -> Bool {
        groups.prefix(2).allSatisfy { each in
            each.utf16.count >= Self.shortestBetweenSpaces && detect(each, inText: true).confidence != .none
        } && groups.indices.dropFirst().allSatisfy { detect(groups[...$0].joined(separator: " ")).confidence != .high }
    }

    /// One of two groups of one length that can be a number's halves, as long as a parcel's number can be too.
    private static let halfPattern = "(?=[A-Z0-9]*[0-9])[A-Z0-9]{10,17}"
    /// Two such groups side by side, and no third.
    private static let halvesPattern = "(?<![\\p{L}0-9]|[0-9][.\\-])\(halfPattern)[^\\S\\r\\n]+\(halfPattern)"
        + "(?![\\p{L}0-9]|[.\\-][0-9]|[^\\S\\r\\n]+\(halfPattern))"

    /// Whether a rule with a check digit names one of the carriers a number fits.
    private func checkDigitHolds(_ number: String) -> Bool {
        let match = detect(number)
        return ([match.carrier] + match.candidates).contains {
            $0 != .unknown && checksumRule(match, carrier: $0, number: Self.normalize(number)) != nil
        }
    }

    /// The numbers of a text that prints one, or two of one length, as two groups side by side ("384756102938
    /// 384756102949"), when the groups joined fit a carrier (`wholeOfHalves` in src/peek/lookup/reading.ts): the whole
    /// number alone where a carrier claims it with certainty, unless one claims a half so and no check digit settles it;
    /// else the whole and the halves in `numbers`, for the reader to choose. Check digits tell which reading is the
    /// likelier, and the halves come first only where theirs hold and the whole's does not. Nil for any other text, for a
    /// number pasted twice, and for two certain numbers.
    private func wholeOfHalves(in raw: String, _ numbers: [NumberInText]) -> [NumberInText]? {
        let printed: [(text: String, halves: [String])] = Self.matches(in: raw, pattern: Self.halvesPattern, caseInsensitive: true)
            .compactMap { (text: String) -> (text: String, halves: [String])? in
                let halves = Self.words(text.uppercased())
                guard halves.count == 2, halves[0].count == halves[1].count, halves[0] != halves[1] else { return nil }
                return (text, halves)
            }
        guard !printed.isEmpty else { return nil }
        var named = numbers
        if named.count < 2 {
            let read = parsedBesideOrders(raw)
            named = [NumberInText(normalized: Self.normalize(read.trackingNumber), match: read)]
        }
        let read = named.map(\.normalized)
        guard let hit = printed.first(where: { $0.halves.starts(with: read) }),
              var match = numberAlone(hit.text)?.match, match.confidence != .none else { return nil }
        let certain = hit.halves.count { detect($0).confidence == .high }
        guard certain < 2 else { return nil }
        match.source = named[0].match.source
        let whole = Self.normalize(hit.text)
        let one = checkDigitHolds(whole)
        if match.confidence == .high, one || certain == 0 { return [NumberInText(normalized: whole, match: match)] }
        let two = !one && named.count > 1 && named.allSatisfy { checkDigitHolds($0.normalized) }
        let halves = named.map { NumberInText(normalized: $0.normalized, match: $0.match, either: .init(not: [whole], likely: two)) }
        let joined = NumberInText(normalized: whole, match: match, either: .init(not: read, likely: one))
        return two ? halves + [joined] : [joined] + halves
    }

    /// How much of a text parts a label's number from the next one it gives ("1234567899, 9987654321"), in UTF-16 units,
    /// or nil when none follows. The next is printed exactly as the first is, its digits, letters and groups in the same
    /// places, so a count, a price or a phone number after it is none; nor is a number that opens with a 0 where the
    /// first does not. A space alone parts two that can only be two (`partedBySpace`).
    private func separatorBeforeNext(_ printed: String, in rest: String) -> Int? {
        let alike = printed.enumerated().map { index, character in
            if character.isASCII, character.isNumber { return index > 0 ? "[0-9]" : character == "0" ? "0" : "[1-9]" }
            return character.isLetter ? "\\p{L}" : character.isWhitespace ? "\\s" : "[\\\(character)]"
        }.joined()
        let parted = { (by: String) in
            Self.capture(rest, pattern: "^(\(by))\(alike)(?![\\p{L}0-9]|[.\\-][0-9])", caseInsensitive: true)?.utf16.count
        }
        if let separator = parted(Self.listSeparatorPattern) { return separator }
        // Three such groups can be one number of thirty digits or more, whatever the last ones open with.
        let groups = "^((?:\\s+[\\p{L}0-9]{1,\(printed.utf16.count)}(?![\\p{L}0-9])){1,3})"
        guard !Self.matches(printed, pattern: "\\s"), let space = parted("\\s+"),
              let after = Self.capture(rest, pattern: groups, caseInsensitive: true),
              partedBySpace([printed] + Self.words(after)) else { return nil }
        return space
    }

    /// The most labels read on one line: a row of a shipping email names a parcel or two.
    private static let mostLabelsPerLine = 4

    /// The most numbers one label gives: "Tracking number(s): A, B, C".
    private static let mostNumbersPerLabel = 20

    /// What parts the numbers of a list: a comma, a semicolon, a stroke, an ampersand or a word for "and".
    private static let listSeparatorPattern =
        "\\s*(?:[,;/&+](?:\\s*(?:and|und|et|y|e|en|i|и|та)(?=\\s))?|(?<=\\s)(?:and|und|et|y|e|en|i|и|та)(?=\\s))\\s*"

    private func parseTrimmed(_ input: String, dashesApart: Bool) -> TrackingInputMatch {
        // Runs a link held in mixed letter cases, and a redirect's own values, which the text read after the links skips too.
        var setAside = Set<String>()
        // A link met again reads as it did the first time; the links past the most a paste reads are read as text. The
        // links compare as the web's strings do, by their UTF-16 code units.
        var seen = Set<[UInt16]>()
        let pastedLinks = (Self.matches(in: input, pattern: Self.linkPattern, caseInsensitive: true) + bareTrackingLinks(input))
            .filter { seen.insert(Array($0.utf16)).inserted }
            .prefix(Self.mostPastedLinks)
        for pasted in pastedLinks {
            if let match = linkMatch(Self.trimmedLink(pasted), setAside: &setAside) { return match }
        }

        // The mail app's marks, and a day its label says is a date, are no part of the text.
        let text = Self.trimmed(Self.withoutLabelledDates(Self.blanking(Self.edgeMarksPattern, in: input)))
        // No part of a shop's order number is read as a tracking number, nor a link's percent escape: a link whose
        // decoded text named nothing is read here as it was pasted, where "%3D" before nine digits fits WeDo's shape.
        let prose = Self.withoutOrders(Self.blanking(Self.percentEscapePattern, in: text, caseInsensitive: true))
        if let recognized = recognizedNumber(in: prose, setAside: &setAside) {
            return makeMatch(recognized, source: text == recognized ? .number : .text)
        }

        // A carrier's name typed beside a number no carrier claims names its carrier: "01234567890128DPD".
        if let named = numberBesideName(text) { return named }
        // An entry that holds its number whole comes before a label in prose, as in the scraper: "AWB1234567890" stays whole.
        if let whole = numberEnteredWhole(text), !(dashesApart && PlainText.holdsLongDash(whole.trackingNumber)) { return whole }
        // The labels are read in the text as pasted: "tracking%3D201234567" holds no label.
        if let labelled = labelledTrackingNumber(text) { return namedDetection(labelled.number, carriers: labelled.carriers) }
        return postalNumberBeforeWord(text).map { makeMatch($0, source: .text) } ?? Self.emptyMatch
    }

    /// A postal number with the small word behind it as its country, for a text nothing else is read from, as the shared
    /// engine reads it (`postalNumberBeforeWord`): "RR 123 456 785 de ist unterwegs".
    private func postalNumberBeforeWord(_ text: String) -> String? {
        Self.hits(in: text, pattern: Self.postalNumberBeforeWordPattern).first {
            !Self.followsTaxLabel(text, at: $0.range.location) && detect($0.text).confidence == .high
        }?.text
    }

    /// How deep carried addresses are read: a redirect's own, and one that address carries in turn.
    private static let mostCarriedHops = 2

    /// Query names that hold a parcel's number whatever else the link carries, as on parcelLab's
    /// `/vote-mail/up?courier=…&tno=<number>&redirect=<shop page>`. A mailing tool's own id stands after `tracking_id`
    /// (the scraper's `NUMBER_PARAM`).
    private static let numberParamPattern = "^(?:tno|track(?:ing)?[_-]?(?:no|nr|num|numbers?|codes?))$"

    /// The address Amazon SES writes, escaped, into a click link's own path, `…awstrack.me/L0/<address>/1/…` or `/CL0/…`
    /// on the sender's own host, as Intelcom's, bpost's and Evri's emails link: still escaped, as the path prints it (the
    /// scraper's `pathCarriedAddress`).
    static func pathCarriedAddress(_ path: String) -> String? {
        capture(path, pattern: "^/C?L0/(https?(?::|%3A)%2F%2F[^/]+)/", caseInsensitive: true)
    }

    /// The most distinct links one paste reads, in the order written, those with a scheme first (`MOST_PASTED_URLS`). An
    /// email prints a few dozen; the rest of a longer list is still read as text.
    private static let mostPastedLinks = 200

    /// A pasted link without the spaces, brackets and punctuation around it.
    private static func trimmedLink(_ pasted: String) -> String {
        pasted.trimmingCharacters(in: CharacterSet.whitespacesAndNewlines.union(CharacterSet(charactersIn: "<>'\"()[],;.!?")))
    }

    /// The number one link names, by its host's link rules or else by the candidates it holds, as the shared engine reads
    /// it (`linkMatch`). A link that carries the address it leads to in a query value, as a click redirect does
    /// (`/gp/r.html?…&U=<address>&H=<hash>`), or in its path is read through that address: its other values are the redirect's own
    /// hashes and ids, which no carrier issued, and the text read after the links skips them too. A link whose query or
    /// fragment doesn't decode names nothing once a rule reads that part, as the shared engine's `decodeURIComponent` throws.
    private func linkMatch(_ cleaned: String, setAside: inout Set<String>, hops: Int = 0) -> TrackingInputMatch? {
        try? readLink(cleaned, setAside: &setAside, hops: hops)
    }

    private func readLink(_ cleaned: String, setAside: inout Set<String>, hops: Int) throws -> TrackingInputMatch? {
        guard let components = URLComponents(string: cleaned),
              let host = components.host?.lowercased() else { return nil }
        let printed = PrintedParts(cleaned)
        let hostRules = linkRules(forHost: host)
        // The paths are matched as the link prints them, percent escapes and all.
        let path = components.percentEncodedPath
        func specificity(_ rule: CarrierDefinition.LinkRule) -> Int {
            rule.domains.filter { host == $0 || host.hasSuffix("." + $0) }.map(\.utf16.count).max() ?? 0
        }
        // The longer matching domain comes first, then a rule bound to a path on it, then the shared engine's order.
        let rules = hostRules.filter { entry in
            entry.rule.pathPattern.map { Self.matches(path, pattern: $0, caseInsensitive: true) } ?? true
        }.enumerated().sorted { left, right in
            let leftSpecificity = specificity(left.element.rule), rightSpecificity = specificity(right.element.rule)
            if leftSpecificity != rightSpecificity { return leftSpecificity > rightSpecificity }
            let leftBound = left.element.rule.pathPattern != nil, rightBound = right.element.rule.pathPattern != nil
            if leftBound != rightBound { return leftBound }
            return left.offset < right.offset
        }.map(\.element)
        for firstMatch in rules {
            guard let number = try numberFromRule(components, printed: printed, carrier: firstMatch.carrier, rule: firstMatch.rule)
            else { continue }
            // A link no carrier owns, an aggregator's or the DPD group site's for a country no network here serves, leaves
            // its number to the number's own detection.
            if firstMatch.carrier == .unknown { return makeMatch(number, source: .link) }
            let detected = detect(number)
            // Only a rule that reads this link can name its carrier: GETOnline's page is SkyNet's under one member id and
            // DPEX's under another.
            let suggested = try rules.filter {
                try detected.candidates.contains($0.carrier)
                    && numberFromRule(components, printed: printed, carrier: $0.carrier, rule: $0.rule) != nil
            }
            let suggestedCarriers = Set(suggested.map(\.carrier))
            // A group-wide link leaves a shared number to detection, as when its number prefers another network with links
            // of its own on this host. When that network is the only one of the number's carriers with links here, and has
            // one for this page, the link names it.
            let hostCarriers = Set(hostRules.map(\.carrier).filter { detected.candidates.contains($0) })
            let named = suggestedCarriers.count == 1 && hostCarriers.count == 1
            if firstMatch.rule.detectFromNumber == true, detected.confidence == .high || (detected.confidence == .low
                && (suggestedCarriers.count > 1 || (!named && detected.preferred.contains { carrier in
                    carrier != firstMatch.carrier && hostRules.contains { $0.carrier == carrier }
                }))) {
                return makeMatch(number, source: .link)
            }
            let selected = detected.confidence == .high
                ? rules.first(where: { $0.carrier == detected.carrier }) ?? firstMatch
                : (suggestedCarriers.count == 1 ? suggested[0] : firstMatch)
            if selected.rule.ownNumbersOnly == true, !detected.candidates.contains(selected.carrier) {
                return makeMatch(number, source: .link)
            }
            // A host that is also the number's carrier's own page, as Royal Mail's is Parcelforce's, names that carrier.
            let carrier = detected.confidence == .high && coversTrackingPage(selected.rule, of: detected.carrier)
                ? detected.carrier : selected.carrier
            return TrackingInputMatch(
                trackingNumber: number,
                carrier: carrier,
                confidence: .high,
                candidates: [carrier],
                trackingURL: selected.rule.keepsCapabilityURL == true || holdsCapability(components, rule: selected.rule) ? cleaned : nil,
                source: .link,
                postcode: carrier == selected.carrier ? postcodeFromRule(components, rule: selected.rule) : nil
            )
        }
        let values = (components.queryItems ?? []).compactMap(\.value)
        let isAddress = { (value: String) in Self.matches(value, pattern: "^https?://\\S+$", caseInsensitive: true) }
        // Amazon SES writes the page its click link opens into the link's own path. One that doesn't decode names nothing.
        let inPath = Self.pathCarriedAddress(path)
        let page = inPath?.removingPercentEncoding
        if inPath != nil, page == nil { return nil }
        let carried = (values + [page].compactMap { $0 }).filter(isAddress)
        guard !carried.isEmpty else {
            // A link whose escapes don't decode names nothing, and the text read after the links reads it.
            guard let decoded = cleaned.removingPercentEncoding else { return nil }
            return recognizedNumber(in: decoded, link: true, setAside: &setAside).map { makeMatch($0, source: .link) }
        }
        for address in hops < Self.mostCarriedHops ? carried : [] {
            if let match = linkMatch(Self.trimmedLink(address), setAside: &setAside, hops: hops + 1) { return match }
        }
        for item in components.queryItems ?? [] where Self.matches(item.name, pattern: Self.numberParamPattern, caseInsensitive: true) {
            if let value = item.value, let number = recognizedNumber(in: value, link: true, setAside: &setAside) {
                return makeMatch(number, source: .link)
            }
        }
        for value in values where !isAddress(value) { _ = recognizedNumber(in: value, link: true, setAside: &setAside, aside: true) }
        // The redirect's path is still read, and its fragment as printed.
        let origin = "\(components.scheme ?? "https")://\(host)\(components.port.map { ":\($0)" } ?? "")"
        guard let address = (origin + components.percentEncodedPath).removingPercentEncoding,
              let fragment = printed.fragment else { return nil }
        let decoded = address + (fragment.isEmpty ? "" : "#" + fragment)
        return recognizedNumber(in: decoded, link: true, setAside: &setAside).map { makeMatch($0, source: .link) }
    }

    /// A link's query and fragment as it prints them, as `url.search` and `url.hash` give them to the shared engine, each
    /// decoded as `decodeURIComponent` decodes it: nil when an escape doesn't decode (a lone `%`, `%ZZ`, bytes that are
    /// not UTF-8). URLComponents encodes a component with a stray `%` again, so its getters decode what the web can't.
    private struct PrintedParts {
        let query: String?
        let fragment: String?

        init(_ link: String) {
            // The URL parser drops tabs and line breaks.
            let printed = String(link.unicodeScalars.filter { !["\t", "\n", "\r"].contains($0) })
            let hash = printed.firstIndex(of: "#")
            let beforeHash = hash.map { printed[..<$0] } ?? printed[...]
            let question = beforeHash.firstIndex(of: "?")
            query = String(question.map { beforeHash[beforeHash.index(after: $0)...] } ?? "").removingPercentEncoding
            fragment = String(hash.map { printed[printed.index(after: $0)...] } ?? "").removingPercentEncoding
        }
    }

    /// A query or fragment a rule reads that doesn't decode: the link names nothing, as when `decodeURIComponent` throws.
    private struct BrokenEscape: Error {}

    /// The link rules naming the host or a domain it belongs to, in the shared engine's order (`linkRulesForHost`): the
    /// carriers in the order of `linkCarriers` in Reading.json, each with its rules in its own order.
    private func linkRules(forHost host: String) -> [(carrier: CarrierID, rule: CarrierDefinition.LinkRule)] {
        var found: [(carrier: CarrierID, rule: CarrierDefinition.LinkRule, index: Int)] = []
        for (carrier, definition) in definitions {
            for (index, rule) in definition.linkRules.enumerated()
            where rule.domains.contains(where: { host == $0 || host.hasSuffix(".\($0)") }) {
                found.append((carrier, rule, index))
            }
        }
        return found.sorted { left, right in
            let leftOrder = Self.linkCarrierOrder[left.carrier.rawValue] ?? .max
            let rightOrder = Self.linkCarrierOrder[right.carrier.rawValue] ?? .max
            if leftOrder != rightOrder { return leftOrder < rightOrder }
            if left.carrier != right.carrier { return left.carrier.rawValue < right.carrier.rawValue }
            return left.index < right.index
        }.map { ($0.carrier, $0.rule) }
    }

    /// Links printed without their scheme, as text messages and labels give them ("spx.com.br/track?…"), read as https
    /// links, but only on a host a link rule names: any other dotted word with a slash stays text (`bareTrackingLinks`).
    private func bareTrackingLinks(_ input: String) -> [String] {
        Self.matches(in: input, pattern: Self.bareLinkPattern).map { "https://" + $0 }.filter { link in
            guard let host = URLComponents(string: Self.trimmedLink(link))?.host?.lowercased() else { return false }
            return !linkRules(forHost: host).isEmpty
        }
    }

    /// The number a link rule reads in a link, as the shared engine reads it (`numberFromRule`): a named query value, or
    /// what its patterns capture in the query, the path as printed or the fragment. A query or fragment that doesn't decode
    /// throws `BrokenEscape` once a pattern reads it, whatever the other parts hold.
    private func numberFromRule(
        _ url: URLComponents, printed: PrintedParts, carrier: CarrierID, rule: CarrierDefinition.LinkRule
    ) throws -> String? {
        let fromQuery = rule.params.flatMap { names in
            url.queryItems?.first { item in
                names.contains { $0.caseInsensitiveCompare(item.name) == .orderedSame }
                    && item.value?.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty == false
            }?.value
        }
        let fromBareQuery = try rule.query.flatMap { pattern -> String? in
            guard let query = printed.query else { throw BrokenEscape() }
            return Self.capture(query, pattern: pattern, caseInsensitive: true)
        }
        let fromPath = rule.path.flatMap { Self.capture(url.percentEncodedPath, pattern: $0, caseInsensitive: true) }
        let fromFragment = try rule.fragment.flatMap { pattern -> String? in
            guard let fragment = printed.fragment else { throw BrokenEscape() }
            return Self.capture(fragment, pattern: pattern, caseInsensitive: true)
        }
        let candidate = cleanLinkTrackingNumber(fromQuery ?? fromBareQuery ?? fromPath ?? fromFragment ?? "", carrier: carrier)
        return valid(candidate) ? candidate : nil
    }

    /// Whether a link holds what its rule keeps it for: the shop's brand, two letters or digits, on Mondial Relay's.
    private func holdsCapability(_ url: URLComponents, rule: CarrierDefinition.LinkRule) -> Bool {
        guard let names = rule.capabilityParams else { return false }
        let value = url.queryItems?.first { item in
            names.contains { $0.caseInsensitiveCompare(item.name) == .orderedSame }
                && item.value?.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty == false
        }?.value?.trimmingCharacters(in: .whitespacesAndNewlines)
        return value.map { Self.matches($0, pattern: "^[A-Za-z0-9]{2}") } ?? false
    }

    /// The delivery postcode a link holds where its rule says, in capitals (`postcodeFromRule`), a `+` in the query read as
    /// the space it stands for; none for a value that is no postcode.
    private func postcodeFromRule(_ url: URLComponents, rule: CarrierDefinition.LinkRule) -> String? {
        let named = rule.postcodeParams.flatMap { names in
            url.queryItems?.first { item in
                names.contains { $0.caseInsensitiveCompare(item.name) == .orderedSame }
                    && item.value?.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty == false
            }?.value?.replacingOccurrences(of: "+", with: " ")
        }
        guard let value = named ?? rule.postcodePath.flatMap({
            Self.capture(url.percentEncodedPath, pattern: $0, caseInsensitive: true)?.removingPercentEncoding
        }) else { return nil }
        let postcode = value.uppercased().split(whereSeparator: \.isWhitespace).joined(separator: " ")
        return Self.matches(postcode, pattern: CarrierRequirement.anyPostcode) ? postcode : nil
    }

    /// The first number a link's value holds (`cleanLinkTrackingNumber`). A list joins its codes with commas, bars or
    /// spaces (`formattedParcelCodes=<code>%20<code>` on Swiss Post's links). Groups a number prints apart stay one number:
    /// a space parts only codes that are each a whole number of eight characters or more.
    private func cleanLinkTrackingNumber(_ raw: String, carrier: CarrierID) -> String {
        let first = (raw.split(omittingEmptySubsequences: false, whereSeparator: { $0 == "," || $0 == "|" }).first.map(String.init) ?? "")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        let parts = first.split(whereSeparator: \.isWhitespace).map(String.init)
        if carrier == .swissPost, parts.count > 1 {
            let joined = Self.removing("[\\s.]", from: first).uppercased()
            let fits = definitions[carrier]?.detectionRules.contains { rule in
                Self.matches(joined, pattern: rule.pattern) && (rule.rawPattern.map { Self.matches(first, pattern: $0) } ?? true)
            } ?? false
            if fits { return first }
        }
        return parts.count > 1 && parts.allSatisfy({ Self.normalize($0).count >= 8 && valid($0) }) ? parts[0] : first
    }

    /// A number a label introduces, and the carriers the label names: none, a carrier, or a brand's networks.
    private struct LabelledNumber {
        let number: String
        let carriers: [CarrierID]
    }

    /// The number a label introduces, as the shared engine reads it (`labelledTrackingNumber`). A text with no tracking
    /// label can still use a carrier's name as one, for a number in that carrier's shape: "DPD: 01234567890128", or a
    /// line that starts with the name and ends with the number: "FedEx Fulfilled by Example Shop - Standard Shipping:
    /// 123456789012".
    private func labelledTrackingNumber(_ text: String) -> LabelledNumber? {
        let raw = withoutDaysBeforeNumbers(Self.withoutLabelledDates(text))
        let labelled = labelledNumberInText(raw)
        if let labelled {
            if labelled.number.isEmpty { return nil }
            if detect(labelled.number).confidence == .high { return labelled }
        }
        return labelledGroups(raw, cut: labelled?.number ?? "") ?? labelled ?? namedNumberInText(raw) ?? namedLineNumberInText(raw)
    }

    /// The number a label introduces in groups of any length, as the shared engine reads it (`labelledGroups`), only when a
    /// carrier surely claims the groups together: the most of them that one does. Letters alone are capitals, four at most,
    /// as "YT 2512 3456 7890 1234" and "3S ABCD 123456789" print them, and ten digits or more after other digits are another
    /// number. None is read where fewer groups can be the number: a carrier may claim the most of them, or the last stands
    /// before more words as a count or a postcode does, "JJD 0003 9000 0012 3456 7890 2 boxes". Where such a last group makes
    /// the number one carrier's, only its check digit says that it belongs to it: "6A 12345 67890 5 12 boxes". `cut` is the
    /// start of the number a first look read, which the groups complete and no later label's replace.
    private func labelledGroups(_ raw: String, cut: String) -> LabelledNumber? {
        let units = raw as NSString
        var from = 0
        while let match = Self.namedMatch(in: raw, pattern: Self.labelledGroupsPattern, from: from, names: ["wide", "carrier", "bracketed", "groups"], caseInsensitive: true) {
            from = match.range.location + 1
            guard let groups = match.groups["groups"] else { return nil }
            let name = match.groups["carrier"] ?? match.groups["bracketed"].flatMap {
                Self.matches($0, pattern: Self.bracketedLabelPattern, caseInsensitive: true) ? nil : $0
            }
            let printed = groups.components(separatedBy: " ")
            if match.groups["wide"] != nil || name.map({ !isKnownCarrierName($0) }) == true
                || !Self.matches(printed[0], pattern: Self.firstGroupPattern) { continue }
            let other = printed.indices.first { index in
                !Self.matches(printed[index], pattern: "[0-9]|^[A-Z]{1,4}$")
                    || (printed[index].utf16.count >= 10 && index > 0 && Self.matches(printed[index - 1], pattern: "[0-9]"))
            } ?? printed.count
            for count in stride(from: other, to: 1, by: -1) {
                let number = printed[..<count].joined()
                if number.utf16.count < 10 || !(cut.isEmpty || number.hasPrefix(cut)) { continue }
                let last = printed[count - 1]
                let countOrPostcode = Self.matches(last, pattern: Self.countOrPostcodePattern)
                let claimed = detect(number)
                if claimed.confidence == .none || (claimed.confidence != .high && countOrPostcode) { continue }
                if claimed.confidence != .high || !Self.matches(last, pattern: "[0-9]") { return nil }
                let end = NSMaxRange(match.range) - (groups as NSString).length + (printed[..<count].joined(separator: " ") as NSString).length
                let after = units.substring(from: end)
                if last.utf16.count != printed[count - 2].utf16.count, Self.matches(after, pattern: "^ [A-Z0-9]", caseInsensitive: true) {
                    let fewer = detect(printed[..<(count - 1)].joined()).confidence
                    if fewer == .high || (fewer != .none && countOrPostcode && claimed.carrier != .unknown
                        && !claimsByCheckDigit(claimed.carrier, number.uppercased())) { return nil }
                }
                let newline = units.range(of: "\n", options: .backwards, range: NSRange(location: 0, length: match.range.location))
                let lineStart = newline.location == NSNotFound ? 0 : newline.location + 1
                let before = units.substring(with: NSRange(location: lineStart, length: match.range.location - lineStart))
                let carriers = name.map { namedCarriers($0) } ?? carriersNamedLast(before)
                return LabelledNumber(number: number, carriers: carriers.isEmpty ? carriersNamedAfter(after) : carriers)
            }
        }
        return nil
    }

    /// Whether a rule of the carrier with a check digit claims the normalized number, and the digit is right.
    private func claimsByCheckDigit(_ carrier: CarrierID, _ number: String) -> Bool {
        (definitions[carrier]?.detectionRules ?? []).contains { rule in
            rule.checksum.flatMap { Self.checksumPasses($0, number) } == true && Self.matches(number, pattern: rule.pattern)
                && (rule.rawPattern.map { Self.matches(number, pattern: $0) } ?? true)
        }
    }

    /// Detection narrowed to the carriers a label names, as the shared engine does (`namedDetection`): the candidates
    /// narrow to them, and the one the number fits, or the one its shape prefers, is named. A number whose shape is
    /// surely another carrier's keeps that carrier. One that fits none of their rules can fit a shape one of them gives
    /// only beside its name, as Airmee's six letters and digits: the name then names that carrier.
    private func namedDetection(_ number: String, carriers: [CarrierID], inText: Bool = true) -> TrackingInputMatch {
        let detected = detect(number, inText: inText)
        func match(_ carrier: CarrierID, _ confidence: CarrierMatch.Confidence, _ candidates: [CarrierID]) -> TrackingInputMatch {
            TrackingInputMatch(trackingNumber: number, carrier: carrier, confidence: confidence, candidates: candidates, trackingURL: nil, source: .text)
        }
        guard detected.confidence != .high, !carriers.isEmpty else { return match(detected.carrier, detected.confidence, detected.candidates) }
        let fits = detected.candidates.filter { carriers.contains($0) }
        if fits.isEmpty {
            let shaped = namedOnlyCarriers(number, carriers)
            if shaped.count == 1 { return match(shaped[0], .high, shaped) }
            return shaped.isEmpty ? match(detected.carrier, detected.confidence, detected.candidates) : match(.unknown, .low, shaped)
        }
        let preferred = detected.preferred.filter { fits.contains($0) }
        guard let named = fits.count == 1 ? fits[0] : preferred.count == 1 ? preferred[0] : nil else {
            return match(detected.carrier, detected.confidence, fits)
        }
        return match(named, .high, [named] + fits.filter { $0 != named })
    }

    /// The carrier a shop's `number` is filed under beside the word its page gives for the carrier (`named`): the one its
    /// shape surely names, else the one the word names, as beside a number in a text (`namedDetection`). A brand named
    /// bare (DHL) is its one network the number fits, and none where it fits several. A word that names no carrier the
    /// number fits tells nothing: the one its check digit or a narrower shape backs is taken, or the only one it fits.
    /// Unknown otherwise, never the first of several: the checks then find it.
    func carrier(of number: String, named: String?) -> CarrierID {
        let carriers = named.map(namedCarriers) ?? []
        let read = namedDetection(number, carriers: carriers, inText: false)
        if read.confidence == .high { return read.carrier }
        guard !read.candidates.contains(where: carriers.contains) else { return .unknown }
        let backed = detect(number).preferred
        if backed.count == 1 { return backed[0] }
        return read.candidates.count == 1 ? read.candidates[0] : .unknown
    }

    /// The carriers among `carriers` that give a number of this shape only beside their name (`namedOnlyCarriers`).
    private func namedOnlyCarriers(_ raw: String, _ carriers: [CarrierID]) -> [CarrierID] {
        let number = Self.normalize(raw)
        let printed = PlainText.number(raw).trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        return carriers.filter { carrier in
            (definitions[carrier]?.namedOnlyRules ?? []).contains { rule in
                Self.matches(number, pattern: rule.pattern)
                    && (rule.rawPattern.map { Self.matches(printed, pattern: $0) } ?? true)
                    && (rule.checksum.map { Self.checksumPasses($0, number) == true } ?? true)
            }
        }
    }

    /// Each catalog name's key and the carriers it names, as the shared engine builds them (`CARRIERS_BY_NAME`).
    private func carriersByName() -> [String: Set<CarrierID>] {
        if let memo = carriersByNameMemo.object(forKey: "names") { return memo.value }
        var named: [String: Set<CarrierID>] = [:]
        for (carrier, definition) in definitions where carrier != .unknown {
            for name in [definition.displayName] + (definition.aliases ?? []) { named[Self.nameKey(name), default: []].insert(carrier) }
        }
        carriersByNameMemo.setObject(Memo(named), forKey: "names")
        return named
    }

    /// The one carrier a name stands for (the shared engine's `carrierIdFromName`). Followed by a country, "Chronopost
    /// France", "GLS (FR)", it is the carrier the rest names, or the brand's one network there, when that keeps the
    /// country's clock or is based there.
    private func carrierID(named name: String) -> CarrierID? {
        if let carrier = catalogCarrier(Self.nameKey(name)) { return carrier }
        guard let names = Self.carrierNames, let qualified = Self.countryQualified(name) else { return nil }
        let base = Self.nameKey(qualified.base)
        let network = names.brands.keys.first { base == $0 || base == $0 + "group" }
            .flatMap { names.brandNetworks[$0]?[qualified.country] }.map(CarrierID.init(rawValue:))
        guard let carrier = catalogCarrier(base) ?? network, let zone = names.countryZones[qualified.country],
              let definition = definitions[carrier] else { return nil }
        return definition.timezone == zone || definition.countries?.first == qualified.country ? carrier : nil
    }

    /// The carrier a name's key stands for on its own: none for a brand of several networks, else its other name's or
    /// the one catalog name's.
    private func catalogCarrier(_ key: String) -> CarrierID? {
        guard let names = Self.carrierNames, !names.ambiguous.contains(key) else { return nil }
        if let alias = names.aliases[key] { return CarrierID(rawValue: alias) }
        guard let carriers = carriersByName()[key], carriers.count == 1 else { return nil }
        return carriers.first
    }

    /// "Chronopost France", "Royal Mail (UK)": the name before its last one to three words when those name a country, by
    /// its English name or its code, and that country (the shared engine's `countryQualified`).
    private static func countryQualified(_ name: String) -> (base: String, country: String)? {
        guard let names = carrierNames else { return nil }
        // Spaces and brackets split it into words: "Royal Mail (UK)".
        let spaced = expression("[\(whitespace)()]+")?
            .stringByReplacingMatches(in: name, range: NSRange(name.startIndex..., in: name), withTemplate: " ") ?? name
        let words = spaced.split(separator: " ").map(String.init)
        for size in stride(from: min(3, words.count - 1), to: 0, by: -1) {
            let tail = words.suffix(size).joined(separator: " ")
            let code = tail.unicodeScalars.count == 2 && tail.unicodeScalars.allSatisfy { ("A"..."Z").contains($0) }
            if let country = names.countries[nameKey(tail)] ?? (code ? names.regions[tail] : nil) {
                return (words.dropLast(size).joined(separator: " "), country)
            }
        }
        return nil
    }

    /// The networks of a brand named bare or as a group, "DPD", "GLS Group" (the shared engine's `brandCarrierIds`).
    private static func brandCarrierIDs(_ name: String) -> [CarrierID] {
        let key = nameKey(name)
        guard let brand = carrierNames?.brands.first(where: { key == $0.key || key == $0.key + "group" }) else { return [] }
        return brand.value.map(CarrierID.init(rawValue:))
    }

    /// Whether the catalog knows a name: a carrier's, a brand's or one of its networks', or one of those followed by a
    /// country (the shared engine's `isKnownCarrierName`).
    private func isKnownCarrierName(_ name: String) -> Bool {
        guard let names = Self.carrierNames else { return false }
        let keys = [Self.nameKey(name)] + (Self.countryQualified(name).map { [Self.nameKey($0.base)] } ?? [])
        return keys.contains { key in
            carriersByName()[key] != nil || names.aliases[key] != nil || names.ambiguous.contains(key)
                || names.brands.keys.contains { key.hasPrefix($0) }
        }
    }

    /// The carriers a name stands for: its own carrier, and every network of a brand named bare ("DPD", "GLS").
    private func namedCarriers(_ name: String) -> [CarrierID] {
        var carriers: [CarrierID] = []
        for carrier in [carrierID(named: name)].compactMap({ $0 }) + Self.brandCarrierIDs(name) where !carriers.contains(carrier) {
            carriers.append(carrier)
        }
        return carriers
    }

    /// The carriers the words that end a text name, the most words that name any first: "DHL Express" before "DHL".
    private func carriersNamedLast(_ text: String) -> [CarrierID] {
        guard let words = Self.capture(text, pattern: Self.wordsBeforePattern)?
            .split(whereSeparator: { $0 == " " || $0 == "\t" }).map(String.init) else { return [] }
        for count in stride(from: words.count, to: 0, by: -1) {
            let carriers = namedCarriers(words.suffix(count).joined(separator: " "))
            if !carriers.isEmpty { return carriers }
        }
        return []
    }

    /// The carriers the words that start a text name, the most words that name any first: "Royal Mail" before "Royal".
    private func carriersNamedFirst(_ words: [String]) -> [CarrierID] {
        for count in stride(from: words.count, to: 0, by: -1) {
            let carriers = namedCarriers(words.prefix(count).joined(separator: " "))
            if !carriers.isEmpty { return carriers }
        }
        return []
    }

    /// The carriers a joining word names right after a number: DHL in " from DHL and on its way" (`carriersNamedAfter`).
    private func carriersNamedAfter(_ text: String) -> [CarrierID] {
        guard let name = Self.capture(text, pattern: Self.namedAfterPattern, caseInsensitive: true) else { return [] }
        return carriersNamedFirst(name.split(whereSeparator: { $0 == " " || $0 == "\t" }).map(String.init))
    }

    /// Whether a number's shape fits one of the carriers a name stands for, by its rules or by a shape it gives only
    /// beside its name (`fitsNamedCarrier`).
    private func fitsNamedCarrier(_ number: String, _ carriers: [CarrierID]) -> Bool {
        let detected = detect(number, inText: true)
        return ([detected.carrier] + detected.candidates).contains { carriers.contains($0) }
            || !namedOnlyCarriers(number, carriers).isEmpty
    }

    /// What detection makes of a number beside the carriers a name stands for; nil when its shape fits none of them.
    private func numberOfNamed(_ number: String, _ carriers: [CarrierID]) -> TrackingInputMatch? {
        guard !carriers.isEmpty, !Self.matches(number, pattern: Self.wholePhonePattern), fitsNamedCarrier(number, carriers),
              Self.validInText(number) else { return nil }
        return namedDetection(number, carriers: carriers)
    }

    /// The number of an entry that is a carrier's name and that number and holds no number whole, read only when the
    /// number's shape fits a carrier the name stands for, as the shared engine reads it (`numberBesideName`):
    /// "01234567890128DPD" reads as DPD's 01234567890128.
    private func numberBesideName(_ input: String) -> TrackingInputMatch? {
        guard detect(input).confidence == .none else { return nil }
        for pattern in [Self.nameThenNumberPattern, Self.numberThenNamePattern] {
            let match = Self.namedMatch(in: input, pattern: pattern, from: 0, names: ["number", "gluedNumber", "name", "glued"], caseInsensitive: true)
            guard let groups = match?.groups, let number = groups["number"] ?? groups["gluedNumber"],
                  let name = groups["name"] ?? groups["glued"] else { continue }
            if let named = numberOfNamed(number, namedCarriers(name)) { return named }
        }
        return nil
    }

    /// A number after a carrier's name used as its label, before a colon or alone on the line above it, read only when
    /// the number's shape fits a carrier the name stands for, as the shared engine reads it (`namedNumberInText`).
    private func namedNumberInText(_ raw: String) -> LabelledNumber? {
        var from = 0
        while let match = Self.namedMatch(in: raw, pattern: Self.namedNumberPattern, from: from, names: ["name", "alone", "number"], caseInsensitive: true) {
            from = match.range.location + 1
            guard let number = match.groups["number"], let name = match.groups["name"] ?? match.groups["alone"] else { return nil }
            let carriers = namedCarriers(name)
            if carriers.isEmpty || Self.matches(number, pattern: Self.wholePhonePattern) { continue }
            if !fitsNamedCarrier(number, carriers) { continue }
            let rest = (raw as NSString).substring(from: NSMaxRange(match.range))
            if Self.matches(rest, pattern: Self.alternativeNumberPattern, caseInsensitive: true) { return nil }
            return Self.validInText(number) ? LabelledNumber(number: number, carriers: carriers) : nil
        }
        return nil
    }

    /// A number ending a line that starts with a carrier's name, whatever words stand between, read only when the number's
    /// shape fits a carrier the name stands for, as the shared engine reads it (`namedLineNumberInText`).
    private func namedLineNumberInText(_ raw: String) -> LabelledNumber? {
        var from = 0
        while let match = Self.namedMatch(in: raw, pattern: Self.namedLinePattern, from: from, names: ["head", "between", "number"], caseInsensitive: true) {
            from = match.range.location + 1
            guard let head = match.groups["head"], let number = match.groups["number"] else { return nil }
            let carriers = carriersNamedFirst(head.split(whereSeparator: { $0 == " " || $0 == "\t" }).map(String.init))
            if carriers.isEmpty || Self.matches(number, pattern: Self.wholePhonePattern)
                || Self.matches("\(head) \(match.groups["between"] ?? "")", pattern: Self.notTrackingWordsPattern, caseInsensitive: true) { continue }
            if !fitsNamedCarrier(number, carriers) { continue }
            return Self.validInText(number) ? LabelledNumber(number: number, carriers: carriers) : nil
        }
        return nil
    }

    /// The number a tracking label introduces, as the shared engine reads it (`labelledNumberInText`), or nil when
    /// none does or the first label that introduces a token decides the text holds none. A label that offers two
    /// numbers names neither, and a date, a phone number or a host name is no number, though a later label may still
    /// introduce one. A number printed in groups is read whole when a carrier claims it, or when its groups are short
    /// and make eight characters or more: "0034 0434 1234 5678".
    private func labelledNumberInText(_ raw: String) -> LabelledNumber? {
        let none = LabelledNumber(number: "", carriers: [])
        var from = 0
        while let match = Self.namedMatch(in: raw, pattern: Self.labelledNumberPattern, from: from, names: ["wide", "carrier", "bracketed", "number"], caseInsensitive: true) {
            from = max(NSMaxRange(match.range), match.range.location + 1)
            guard let number = match.groups["number"] else { return nil }
            // Words the catalog names no carrier by are the message's ("Suivi de votre colis :", "Suivi Commande :"): the
            // search goes on from the label's next character.
            let carrier = match.groups["carrier"]
            let bracketed = match.groups["bracketed"].flatMap {
                Self.matches($0, pattern: Self.bracketedLabelPattern, caseInsensitive: true) ? nil : $0
            }
            if [carrier, bracketed].contains(where: { name in name.map { !isKnownCarrierName($0) } ?? false }) {
                from = match.range.location + 1
                continue
            }
            // Each later group holds a digit, but for the two capitals that close an S10 code: "RR 123 456 789 FR".
            let printed = number.split(whereSeparator: \.isWhitespace).map(String.init)
            var groups = [printed[0]]
            for group in printed.dropFirst() {
                let digits = Self.matches(group, pattern: "[0-9]")
                if !digits && !Self.matches(group, pattern: "^[A-Z]{2}$") { break }
                groups.append(group)
                if !digits { break }
            }
            let units = raw as NSString
            let start = NSMaxRange(match.range) - (number as NSString).length
            // A number sign after a wide label is an order's: "Tracking information #1234567899".
            if let wide = match.groups["wide"] {
                let label = units.substring(with: NSRange(location: match.range.location, length: start - match.range.location))
                if label.contains("#") || !followsWideLabel(wide, units.substring(from: start)) {
                    from = match.range.location + 1
                    continue
                }
            }
            let end = start + (groups.joined(separator: " ") as NSString).length
            if Self.matches(units.substring(from: end), pattern: Self.alternativeNumberPattern, caseInsensitive: true) { return none }
            // A sentence can end right after its number.
            let joins = groups.indices.map { count in
                groups[...count].joined().replacingOccurrences(of: "[.-]+$", with: "", options: .regularExpression)
            }
            let claimed = joins.dropFirst().reversed().first { detect($0).confidence == .high }
            // A host name is no number, as a link's click domain puts one after its tracking word, nor is a page's name
            // at a link's end ("/help/track-your-parcel-2"), and a later label may still introduce one.
            if claimed == nil && (Self.readsAsHostName(joins[0]) || Self.matches(joins[0], pattern: Self.pageNamePattern)) { continue }
            // A date printed in groups or with slashes, which end the token, or a year a month and day follow is no
            // number either: "2026/11/12发货", "2026年11月".
            let after = units.substring(from: start)
            let datePrefix = Self.capture(after, pattern: "^([0-9]{4}([./-])[0-9]{1,2}\\2[0-9]{1,2})(?![0-9])") ?? ""
            if claimed == nil && (Self.isDateToken(groups.joined(separator: ".")) || Self.isDateToken(Self.capture(after, pattern: "^(\\S*)") ?? "")
                || Self.isDateToken(datePrefix) || Self.matches(after, pattern: "^[0-9]{4}\\s*年")) { continue }
            // A phone number in the French and Belgian layout, a 0 and two-digit groups printed apart, is no tracking
            // number either.
            let printedGroups = groups.joined(separator: " ").replacingOccurrences(of: "[.-]+$", with: "", options: .regularExpression)
            if claimed == nil && Self.matches(printedGroups, pattern: "^0[0-9](?:[ .-][0-9]{2}){4}$") { continue }
            let last = joins[joins.count - 1]
            let grouped = groups.count > 1 && groups.allSatisfy({ $0.utf16.count <= 6 }) && last.utf16.count >= 8 ? last : nil
            let candidate = claimed ?? grouped ?? joins[0]
            guard candidate.utf16.count >= 4, !Self.isDateToken(candidate), Self.validInText(candidate) else { return none }
            // The label's carrier, between it and the number, or else the words on its line before it: "DPD tracking
            // number:", or the carrier a joining word names after the number.
            let newline = units.range(of: "\n", options: .backwards, range: NSRange(location: 0, length: match.range.location))
            let lineStart = newline.location == NSNotFound ? 0 : newline.location + 1
            let before = units.substring(with: NSRange(location: lineStart, length: match.range.location - lineStart))
            let carriers = (carrier ?? bracketed).map { namedCarriers($0) } ?? carriersNamedLast(before)
            return LabelledNumber(number: candidate, carriers: carriers.isEmpty ? carriersNamedAfter(units.substring(from: end)) : carriers)
        }
        return nil
    }

    /// Whether the text from a wide label's number on (`labelledNumberPattern`) starts with one a parcel can have, as the
    /// shared engine tells it (`followsWideLabel`): ten digits or more in one run that no letter, further group or decimal
    /// continues, in some carrier's shape and no phone number, and after "Identcode" one with DHL's check digit.
    private func followsWideLabel(_ label: String, _ after: String) -> Bool {
        guard let digits = Self.capture(after, pattern: "^([0-9]{10,40})(?![\\p{L}0-9]|[.,/-][0-9]|[ \\t]+[0-9])"),
              !Self.matches(digits, pattern: Self.phoneDigitsPattern) else { return false }
        return label.lowercased() == "identcode" ? Self.isValidDhlIdentcode(digits) : detect(digits, inText: true).confidence != .none
    }

    /// A phone number written whole: at home, from abroad ("0049…"), or toll-free in North America and Russia.
    private static let phoneDigitsPattern = "^(?:0[0-9]{8,12}|00[1-9][0-9]{8,12}|1?8(?:00|33|44|55|66|77|88)[0-9]{7}|8800[0-9]{7})$"

    /// Words that offer a second number: "1234567899 or 9987654321" holds two.
    private static let alternativeWords: Set<String> = ["or", "oder", "ou", "o", "of", "lub"]

    /// A word naming the code after it, alone or after another word ("Pickup code"), and the rest of
    /// the entry. German and Dutch join theirs into one word: Abholcode, Sendungsnummer. French,
    /// Spanish, Italian and Portuguese name what the number tracks after a preposition ("N° de suivi",
    /// "número de seguimiento", "numero di tracciamento"), Polish after the word ("numer przesyłki"),
    /// and the tracking word can stand alone ("Suivi"), as can a courier's word for its waybill ("AWB",
    /// "Guía"). An abbreviated "No." can follow the label ("AWB No."). "N°", "Waybill" and "Tracking"
    /// can touch their digits; no carrier's number starts with those words. The first word can join it with a
    /// hyphen: "Tracking-Code".
    private static let entryLabelPattern: String = {
        let tracked = trackedWords
        return "^(?:\\p{L}+(?:\\s+|-))?(?:(?:\\p{L}*(?:code|nummer)|number|numer|numero|número|numéro|nr|n\\.?[°º]|kod|codice|codigo|código)"
            + "(?:\\s+(?:(?:de|du|del|di|do|da)\\s+(?:\(tracked)|colis|envío|envio|spedizione)|przesyłki|paczki))?|\(tracked))"
            + "(?:\\s+(?:no|nr)\\.)?(?:[.:#\\s]+|(?<=[°º]|waybill|tracking))(?=[0-9])([\\s\\S]*)"
    }()

    /// An entry's number, the words typed after it and the carriers those name, as the shared engine parts them
    /// (`numberAndWords`): "384756102938 from DHL", "… on its way", "… and more". Groups of letters alone can close a
    /// number, as Royal Mail's "32-000 000 0000-000 ABC DEF" does, so words are no part of it only when they name a
    /// carrier after a word that joins the two, or are in small letters where the number has none. Those that fit a
    /// carrier's shape with the number, and are not said of one, stay.
    private func numberAndWords(_ entry: String) -> (number: String, words: String, carriers: [CarrierID]) {
        guard let number = Self.capture(entry, pattern: Self.postalGroupsPattern) ?? Self.capture(entry, pattern: Self.upToLastDigitPattern) else {
            return (entry, "", [])
        }
        let words = (entry as NSString).substring(from: (number as NSString).length)
        guard Self.matches(words, pattern: Self.wordsAfterPattern), valid(number) else { return (entry, "", []) }
        let carriers = carriersNamedAfter(words)
        let said = Self.matches(words, pattern: "\\p{Ll}") && !Self.matches(number, pattern: "\\p{Ll}")
            && (Self.matches(words, pattern: Self.saidOfNumberPattern) || detect(entry).confidence == .none)
        return !carriers.isEmpty || said ? (number, words, carriers) : (entry, "", [])
    }

    /// The numbers of an entry that white space parts, when it holds several or a date or a phone's number beside one, or
    /// nil when it can be one number in groups, as the shared engine parts them (`numbersApart`). Those are short: two of
    /// ten characters or more are two numbers. Two of eight, or one of ten beside other digits, are parted only where no
    /// carrier's shape fits them together. A day printed with no separator is a date before one of ten characters or more
    /// ("20261112 1234567899"), and after it by the same rule: SEUR's twenty-one digits end with one.
    private func numbersApart(_ entry: String) -> [String]? {
        let groups = Self.words(entry).filter { Self.matches($0, pattern: "[0-9]") }
        guard groups.count > 1 else { return nil }
        let confidence = detect(entry).confidence
        guard confidence != .high else { return nil }
        let isLong = { (group: String) in Self.matches(group, pattern: "^[A-Za-z0-9]{10,}$") }
        let isDay = { (index: Int) in
            guard Self.isCompactDate(groups[index]) else { return false }
            if confidence == .none { return groups.contains { isLong($0) && self.detect($0).confidence != .none } }
            return index + 1 < groups.count && isLong(groups[index + 1]) && self.isDayBeforeNumber(groups[index], groups[index + 1])
        }
        let undated = groups.indices.filter { !Self.isDateToken(groups[$0]) && !isDay($0) }.map { groups[$0] }
        if !undated.isEmpty, undated.count < groups.count {
            let rest = undated.joined(separator: " ")
            return numbersApart(rest) ?? [rest]
        }
        let whole = groups.filter { Self.normalize($0).count >= 8 && valid($0) }
        let long = whole.filter(isLong)
        if long.count > 1 || (whole.count > 1 && confidence == .none) { return whole }
        guard let first = long.first, confidence == .none, detect(first).confidence != .none else { return nil }
        return long
    }

    /// The number a short entry holds whole, groups a label prints apart included, as in
    /// "1Z 999 AA1 01 2345 6784", as the shared engine reads it (`numberEnteredWhole`). A word offering
    /// a second number leaves it unread, and a label word before the digits is no part of it, unless a
    /// carrier confidently claims the two together. Nor is any other word: a sentence holds no number whole, nor does a
    /// bank account, and short words after the number are left out, "384756102938 from DHL" naming DHL where the number's shape fits.
    private func numberEnteredWhole(_ entered: String) -> TrackingInputMatch? {
        // A carrier has to know the number without its punctuation: "(75 cm)," stays what it was.
        let bare = Self.withoutEdgePunctuation(entered)
        let input = bare != entered && detect(bare).confidence == .none ? entered : bare
        guard !input.contains("://"), !Self.readsAsHostName(input),
              !Self.matches(input, pattern: Self.labelledAccountPattern, caseInsensitive: true) else { return nil }
        var alternatives = [""]
        for word in input.split(whereSeparator: \.isWhitespace) {
            if Self.alternativeWords.contains(word.lowercased()) {
                alternatives.append("")
            } else {
                alternatives[alternatives.count - 1] += word
            }
        }
        guard alternatives.filter({ Self.matches($0, pattern: "[0-9]") }).count <= 1 else { return nil }
        let parts = numberAndWords(input)
        let claimed = parts.words.isEmpty && detect(input).confidence == .high
        // A label of an order's or a phone's number names no tracking number, and a date after a label is no number.
        if let entry = Self.capture(input, pattern: Self.entryLabelPattern, caseInsensitive: true), !claimed,
           !Self.matches(String(input.utf16.dropLast(entry.utf16.count)) ?? "", pattern: Self.otherNumberPattern, caseInsensitive: true) {
            let labelled = numberAndWords(entry)
            if Self.isDateToken(labelled.number.replacingOccurrences(of: "\\s+", with: ".", options: .regularExpression)) { return nil }
            if let apart = numbersApart(labelled.number) { return apart.count == 1 ? makeMatch(apart[0], source: .text) : nil }
            if valid(labelled.number), !Self.holdsWord(entry), !Self.readsAsHostName(labelled.number) {
                return numberBesideName(entry) ?? numberOfNamed(labelled.number, labelled.carriers) ?? makeMatch(labelled.number, source: .text)
            }
        }
        // A tracking word pasted onto a number a carrier confidently claims, before or after it, its space lost: "SuiviJRT…MM".
        if !claimed, let glued = Self.capture(input, pattern: Self.gluedTrackingWordPattern, caseInsensitive: true),
           valid(glued), detect(glued).confidence == .high {
            return makeMatch(glued, source: .text)
        }
        if !claimed, let number = Self.capture(input, pattern: Self.trailingTrackingWordPattern, caseInsensitive: true),
           valid(number), detect(number).confidence == .high {
            return makeMatch(number, source: .text)
        }
        // A carrier's name vouches for the number before it, whatever the words' length.
        let whole = parts.carriers.isEmpty ? input : parts.number
        guard valid(whole), claimed || !Self.holdsWord(whole) else { return nil }
        if let apart = numbersApart(whole) { return apart.count == 1 ? makeMatch(apart[0], source: .text) : nil }
        return numberOfNamed(parts.number, parts.carriers) ?? makeMatch(parts.number, source: parts.words.isEmpty ? .number : .text)
    }

    /// A label of another number: an order's, a customer's, an invoice's, a phone's or a voucher's.
    private static let otherNumberPattern = "order|bestell|auftrag|commande|pedido|ordine|zam[oó]wieni|kunden|customer|client"
        + "|rechnung|invoice|factur|telefon|phone|gutschein|voucher|coupon|rabatt|promo"

    /// A word that offers a second number after a label's: "tracking 1234567899 or 9987654321".
    private static let alternativeNumberPattern = "^\\s+(?:or|oder|ou|o|of|lub)\\s+[A-Z0-9.-]*[0-9]"

    /// Whether a labelled token is a date, day or year first, written whole or ending a sentence (`isDateToken`):
    /// "12.11.2026", "2026-11-12". A day and month that make no date may be a month and day.
    private static func isDateToken(_ token: String) -> Bool {
        let value = token.replacingOccurrences(of: "[.,;:]+$", with: "", options: .regularExpression)
        guard matches(value, pattern: "^(?:[0-9]{1,2}([./-])[0-9]{1,2}\\1[0-9]{2,4}|[0-9]{4}([./-])[0-9]{1,2}\\2[0-9]{1,2})$") else {
            return false
        }
        let parts = value.split(whereSeparator: { ".-/".contains($0) }).map(String.init)
        let yearFirst = parts[0].count == 4
        guard let year = Int(yearFirst ? parts[0] : parts[2]), let month = Int(parts[1]),
              let day = Int(yearFirst ? parts[2] : parts[0]) else { return false }
        return isCalendarDay(year: year, month: month, day: day) || (!yearFirst && isCalendarDay(year: year, month: day, day: month))
    }

    /// Whether a group is a calendar day printed with no separator (`isCompactDate`): "20261112". A short number can spell
    /// one as well, so it is a date only for what stands beside it: a date's label, or a longer number.
    private static func isCompactDate(_ group: String) -> Bool {
        guard matches(group, pattern: "^20[23][0-9]{5}$"), let day = Int(group) else { return false }
        return isCalendarDay(year: day / 10_000, month: day / 100 % 100, day: day % 100)
    }

    /// A date's label and the day after it, printed with no separator, as the shared engine reads it (`LABELLED_DATE`):
    /// "Date d'envoi : 20261112". The words a parcel is named by, "envoi" or "colis", would introduce it as a number.
    private static let labelledDatePattern =
        "(?<!\\p{L})(?:(?:date|data|fecha|datum)\\s+(?:d['’]|(?:de|du|di|da|do|del|of)\\s+(?:la\\s+|l['’])?)?\\p{L}{3,20}"
        + "|(?:ship(?:ping|ment)?|dispatch|delivery)\\s+date)\\s*[:：-]?\\s*[0-9]{8}(?![0-9])"

    /// A text without the days its labels say are dates (`labelledDatePattern`).
    private static func withoutLabelledDates(_ text: String) -> String {
        hits(in: text, pattern: labelledDatePattern, caseInsensitive: true).reversed().reduce(text) { plain, hit in
            isCompactDate(String(hit.text.suffix(8))) ? (plain as NSString).replacingCharacters(in: hit.range, with: " ") : plain
        }
    }

    /// Whether a day printed with no separator is a date beside the number after it, as the shared engine tells it
    /// (`isDayBeforeNumber`): some carrier's shape fits that number, and none asks for the day as the first digits of one
    /// longer number, as APC Overnight's waybill does.
    private func isDayBeforeNumber(_ day: String, _ number: String) -> Bool {
        guard Self.isCompactDate(day), detect(number, inText: true).confidence != .none else { return false }
        let undated = detect("\(day.prefix(4))9999\(number)").candidates
        return detect(day + number).candidates.allSatisfy { undated.contains($0) }
    }

    /// A text without the days printed with no separator that stand before a number (`isDayBeforeNumber`), as the shared
    /// engine reads it (`DAY_BEFORE_NUMBER`): "Tracking 20261112 1234567899".
    private func withoutDaysBeforeNumbers(_ text: String) -> String {
        let day = "(?<![\\p{L}0-9./-])[0-9]{8}[ \\t]+(?=[A-Z]*[0-9][A-Z0-9]{9,39}(?![\\p{L}0-9]|[./-][0-9]))"
        return Self.hits(in: text, pattern: day, caseInsensitive: true).reversed().reduce(text) { plain, hit in
            let units = plain as NSString
            guard let number = Self.capture(units.substring(from: NSMaxRange(hit.range)), pattern: "^([A-Z0-9]+)", caseInsensitive: true),
                  isDayBeforeNumber(String(hit.text.prefix(8)), number) else { return plain }
            return units.replacingCharacters(in: hit.range, with: "")
        }
    }

    /// Underscores at a word's edge, a mail app's mark of a link's words, as the shared engine sets them apart
    /// (`EDGE_MARKS`): "_1ZDEMO202600000001[https://…]". Inside a word, one is the number's own.
    private static let edgeMarksPattern = "(?<![^\\s(\\[{\"'*:])_+(?=[\\p{L}0-9])|(?<=[\\p{L}0-9])_+(?![^\\s()\\[\\]{}\"'*,;:])"

    /// A bank account behind its label: "IBAN BE68 5390 0754 7034".
    private static let labelledAccountPattern = "^iban[\\s:.]*[A-Z]{2}[0-9]{2}(?=[A-Z0-9\\s])"

    /// Whether a year, month and day make a day of the Gregorian calendar.
    private static func isCalendarDay(year: Int, month: Int, day: Int) -> Bool {
        guard (1...12).contains(month), day >= 1 else { return false }
        let leap = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)
        return day <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
    }

    /// The words that name what a number tracks, or a courier's waybill.
    private static let trackedWords = "suivi|seguimiento|rastreo|tracciamento|rastreio|rastreamento|tracking|waybill|awb|guía|guia"

    /// A tracking word an entry glues to its number, and the rest of the entry: "SuiviJRT…MM", "tracking:RR…FR".
    private static let gluedTrackingWordPattern = "^(?:\(trackedWords))[.:#_-]*(?=\\p{L})([\\s\\S]*)"

    /// The number before the same word, as a shop's "Tracking" link beside it copies: "YWE…Tracking".
    private static let trailingTrackingWordPattern = "^([\\s\\S]+?)[.:#_-]*(?:\(trackedWords))$"

    /// What a page's copy button says, before or after it is pressed, selected with the number beside it: "01234567890128Copied!".
    private static let copiedPattern = "(?<=[0-9]\\s?[A-Z]{0,3}|[0-9][A-Z-]{0,15}\\s)\\s*(?:cop(?:y|ied|ier|ié|iar|iado|ia|iato)"
        + "|kopier(?:en|t)|kopi(?:ëren|uj)|gekopieerd|skopiowano|复制|複製|コピー)!?$"

    /// A postal number in capitals, then a small word that is a country's code too, then another word.
    private static let postalNumberBeforeWordPattern = "\\b[A-Z]{2}\\s*[0-9](?:[\\s.-]?[0-9]){8}\\s+"
        + "(?:al|am|ao|as|at|au|be|by|de|do|er|es|et|il|in|is|it|je|la|me|my|na|ne|no|nu|pm|se|so|to|va|ve|za)"
        + "(?= +[A-Za-z])"

    /// The first group after a label: not a number of its own ("AB12345678 2 boxes") nor a count ("Parcel 1 2").
    private static let firstGroupPattern = "^(?:[A-Z]{1,4}|(?=[A-Za-z]*[0-9])(?![0-9]{1,3}$)[A-Za-z0-9]{2,7})$"
    private static let countOrPostcodePattern = "^(?:[0-9]{1,2}|[0-9]{5})$"

    /// A number sign is an order's, so it goes from a number of eight characters or more alone.
    private static let edgePunctuation =
        "^(?:[\"'“”„‟‘’«»‹›•·*,;:\(whitespace)]|#(?=[\(whitespace)]*(?:[A-Z0-9][\(whitespace).-]?){8}))+"
            + "|[\"'“”„‟‘’«»‹›•·*,;:!?\(whitespace)]+$"

    /// Longer than this, a text is a message, whose marks are its sentences'.
    private static let longestEntry = 200
    private static let brackets: [Unicode.Scalar: Unicode.Scalar] = ["(": ")", "[": "]", "{": "}", "<": ">"]

    /// An entry without what stands around a number copied out of a sentence, a list or a table: quotes, a bullet, a
    /// comma, or a pair of brackets around the whole of it, "(1234567891)". The shared engine takes the same away
    /// (`withoutEdgePunctuation`). One without a digit is a word.
    private static func withoutEdgePunctuation(_ entry: String) -> String {
        guard entry.utf16.count <= longestEntry, matches(entry, pattern: "[0-9]") else { return entry }
        let bare = replacing(edgePunctuation, in: entry, with: "", caseInsensitive: true)
        let scalars = bare.unicodeScalars
        guard let first = scalars.first, let close = brackets[first], scalars.last == close else { return bare }
        let inner = String(scalars.dropFirst().dropLast())
        return matches(inner, pattern: "[()\\[\\]{}<>]") ? bare : withoutEdgePunctuation(inner)
    }

    /// A word among the groups of an entry. The letters a number prints apart are fewer,
    /// "RR 123 456 789 FR", and GLS's lettered Track IDs stand alone.
    private static func holdsWord(_ entry: String) -> Bool {
        matches(entry, pattern: "\\s") && matches(entry, pattern: "(?:^|\\s)\\p{L}{5,}(?=\\s|$)")
    }

    /// A number in prose whose shape fits a carrier without proving one: "Track it with DHL: 1234567899".
    /// The parser leaves these alone, since a phone number can look the same; Add takes one when the
    /// text holds no other candidate, or when only one stands on a line that speaks of tracking, and the
    /// carriers are then asked. A candidate holds a digit: some shapes also fit a word, and a word in a
    /// message is not a number. Nor is one after a tax, an order's or a phone's label, or inside a bank account's IBAN,
    /// as `numbers(in:)` reads them.
    private func uncertainNumber(in text: String) -> TrackingInputMatch? {
        var candidates: [String: (number: String, introduced: Bool)] = [:]
        for line in text.components(separatedBy: "\n") {
            let prose = Self.withoutOrders(Self.lineWords(line))
            let introduced = Self.numberWords.map { Self.matches(prose, pattern: $0, caseInsensitive: true) } ?? false
            for shape in Self.candidatePatterns {
                for hit in Self.hits(in: prose, pattern: shape.pattern, caseInsensitive: shape.caseInsensitive) {
                    let number = hit.text.trimmingCharacters(in: .whitespacesAndNewlines)
                    guard Self.matches(number, pattern: "[0-9]"), !Self.matches(number, pattern: Self.openingDatePattern),
                          !Self.followsOtherLabel(prose, at: hit.range.location) else { continue }
                    guard detect(number, inText: true).confidence == .low else { continue }
                    let normalized = Self.normalize(number)
                    candidates[normalized] = (number, introduced || candidates[normalized]?.introduced == true)
                }
            }
        }
        let introduced = candidates.values.filter { $0.introduced }
        guard let picked = candidates.count == 1 ? candidates.values.first : introduced.count == 1 ? introduced.first : nil
        else { return nil }
        return makeMatch(picked.number, source: .text)
    }

    /// The followed carrier's pages first, and then the named delivering carrier's, for its own number.
    func trackingLinks(for parcel: Parcel, language: AppLanguage) -> [ParcelTrackingLink] {
        let links = followedTrackingLinks(for: parcel, language: language)
        guard let named = parcel.namedDelivery, let number = named.number else { return links }
        var delivery = parcel
        delivery.carrier = named.carrier
        delivery.trackingNumber = number
        delivery.trackingURL = nil
        delivery.carrierData = nil
        // The parcel is not followed there yet.
        return links + followedTrackingLinks(for: delivery, language: language).filter { $0.carrier == named.carrier }.map {
            ParcelTrackingLink(carrier: $0.carrier, name: $0.name, url: $0.url, role: .waiting)
        }
    }

    /// Where a link that hides the number leads: the carrier's page for typing one in, or nowhere.
    func searchLink(for parcel: Parcel, language: AppLanguage) -> ParcelTrackingLink? {
        let carrier = parcel.activeTrackingCarrier
        let definition = info(for: carrier, language: language)
        guard let raw = definition.trackingSearchURL,
              let url = localizedURL(raw, carrier: carrier, language: language) else { return nil }
        return ParcelTrackingLink(carrier: carrier, name: definition.trackingSiteName ?? definition.displayName, url: url, role: .active)
    }

    /// Where a reader can claim or complain about a parcel shown delivered that never came: the page the carrier that has
    /// it, else the one it is filed under, cites for it (`carrierPages`). None when neither has one or the site serves no
    /// pages (`guidePages`).
    func claimLink(for parcel: Parcel, language: AppLanguage) -> ParcelTrackingLink? {
        guard guidePages else { return nil }
        for carrier in [parcel.activeTrackingCarrier, parcel.displayedCarrier] {
            guard let raw = carrierPages[carrier.rawValue]?.claim, let url = URL(string: raw), url.scheme == "https",
                  url.host() != nil else { continue }
            return ParcelTrackingLink(carrier: carrier, name: info(for: carrier, language: language).displayName, url: url, role: .active)
        }
        return nil
    }

    /// Where to ask about a parcel that stopped moving: the help page of the carrier that has it, else of the one it is
    /// filed under. None when neither has a page of its own.
    func helpLink(for parcel: Parcel, language: AppLanguage) -> ParcelTrackingLink? {
        for carrier in [parcel.activeTrackingCarrier, parcel.displayedCarrier] {
            if let link = helpLink(carrier, language: language) { return link }
        }
        return nil
    }

    /// The carrier's own help page, if it has one.
    private func helpLink(_ carrier: CarrierID, language: AppLanguage) -> ParcelTrackingLink? {
        let definition = info(for: carrier, language: language)
        guard let raw = definition.helpURL, let url = localizedURL(raw, carrier: carrier, language: language) else { return nil }
        return ParcelTrackingLink(carrier: carrier, name: definition.displayName, url: url, role: .active)
    }

    /// Where the parcel's owner gets its carrier the right address (`Parcel.openRequest`): the carrier's own page about it,
    /// else its help page for an address nobody is known to correct. None under a carrier the app doesn't know.
    func requestLink(for request: DeliveryRequest, language: AppLanguage) -> ParcelTrackingLink? {
        guard let carrier = known(request.carrier) else { return nil }
        guard let raw = request.url else { return request.who == .contact ? helpLink(carrier, language: language) : nil }
        guard let url = URL(string: raw), url.scheme == "https", url.host() != nil else { return nil }
        return ParcelTrackingLink(carrier: carrier, name: info(for: carrier, language: language).displayName, url: url, role: .active)
    }

    /// The carrier, where the catalog names it: a newer server may know one this app doesn't.
    func known(_ carrier: CarrierID?) -> CarrierID? {
        carrier.flatMap { $0 != .unknown && definitions[$0] != nil ? $0 : nil }
    }

    /// Under the status of a parcel whose carrier shows steps it never scanned (`scheduledDelivery`, `writtenDelivery`):
    /// they are estimates, and the seller or the carrier is who to ask, its name a link to its own help page when it has one.
    /// With `askOnly`, only who to ask, when a line above already says the steps are no real scans (`writtenAheadLine`).
    @MainActor func estimatesNote(_ carrier: CarrierID, localizer: Localizer, askOnly: Bool = false) -> AttributedString {
        let definition = info(for: carrier, language: localizer.language)
        let name = definition.displayName
        guard let raw = definition.helpURL, let url = localizedURL(raw, carrier: carrier, language: localizer.language) else {
            return AttributedString(localizer.text(askOnly ? "parcel.estimatesAsk" : "parcel.estimates", ["carrier": name]))
        }
        var note = AttributedString()
        let help = localizer.text(askOnly ? "parcel.estimatesAskHelp" : "parcel.estimatesHelp", ["carrier": name])
        for (index, part) in help.components(separatedBy: "{{help}}").enumerated() {
            if index > 0 {
                var link = AttributedString(name)
                link.link = url
                link.underlineStyle = .single
                note += link
            }
            note += AttributedString(part)
        }
        return note
    }

    /// Whether the carrier that has the parcel leaves out its journey in the destination country.
    func hidesDestinationLeg(_ parcel: Parcel) -> Bool {
        guard let pattern = info(for: parcel.activeTrackingCarrier).hidesDestinationLeg else { return false }
        let number = Self.normalize(parcel.carrierData?.activeTrackingNumber?.nonEmpty ?? parcel.trackingNumber)
        return !number.isEmpty && number.range(of: pattern, options: .regularExpression) != nil
    }

    private func followedTrackingLinks(for parcel: Parcel, language: AppLanguage) -> [ParcelTrackingLink] {
        if requiresAmazonAccount(parcel.carrier, trackingNumber: parcel.trackingNumber) {
            return [ParcelTrackingLink(carrier: .amazonLogistics,
                name: info(for: .amazonLogistics, language: language).displayName,
                url: Self.amazonOrdersURL(parcel.trackingNumber, country: parcel.carrierData?.destinationCountry),
                role: .active)]
        }
        let links = carrierTrackingLinks(for: parcel, language: language)
        let lookupNumber = parcel.carrierData?.originalCarrier != nil && parcel.trackingSource != nil
            ? parcel.carrierData?.activeTrackingNumber?.nonEmpty ?? parcel.trackingNumber : parcel.trackingNumber
        let number = Self.urlEncode(lookupNumber)
        // A carrier that answered the same check keeps the link, even when its clock sent the result elsewhere.
        guard let provider = parcel.carrierData?.trackingProvider, parcel.carrierData?.carrierAnswered != true else { return links }
        let raw: String
        switch provider {
        case "17TRACK": raw = "https://t.17track.net/en#nums=\(number)"
        case "Ship24": raw = "https://www.ship24.com/tracking?p=\(number)"
        case "UPU": raw = "https://globaltracktrace.ptc.post/gtt.web/Search.aspx"
        // Public entry point, without guessing a private/session-specific URL.
        case "Postal Ninja": raw = "https://postal.ninja/en/track"
        default: return links
        }
        guard let url = localizedURL(raw, carrier: .unknown, language: language) else { return links }
        let primary = ParcelTrackingLink(carrier: .unknown, name: provider, url: url, role: .active)
        return [primary] + links.filter { $0.role != .active && $0.url != url }
    }

    private func carrierTrackingLinks(for parcel: Parcel, language: AppLanguage) -> [ParcelTrackingLink] {
        if let originalCarrier = parcel.carrierData?.originalCarrier,
           let originalNumber = parcel.carrierData?.originalTrackingNumber?.nonEmpty {
            var delivery = parcel
            delivery.carrier = parcel.activeTrackingCarrier
            delivery.trackingNumber = parcel.carrierData?.activeTrackingNumber?.nonEmpty ?? parcel.trackingNumber
            delivery.carrierData = nil
            delivery.dpdPostcode = parcel.linkPostcode
            if delivery.carrier != parcel.carrier || delivery.trackingNumber != parcel.trackingNumber {
                delivery.trackingURL = nil
                delivery.dpdPostcode = nil
            }
            var original = delivery
            original.carrier = originalCarrier
            original.trackingNumber = originalNumber
            original.trackingURL = parcel.carrierData?.originalTrackingURL
            original.dpdPostcode = nil
            let history = trackingLinks(for: original, language: language).map {
                ParcelTrackingLink(carrier: $0.carrier, name: $0.name, url: $0.url, role: .history)
            }
            return trackingLinks(for: delivery, language: language) + history
        }
        if !Self.supportsSwissPostHandoff(parcel.trackingNumber) {
            let carrier = parcel.activeTrackingCarrier
            let number = parcel.carrierData?.activeTrackingNumber?.nonEmpty ?? parcel.trackingNumber
            let definition = info(for: carrier, language: language)
            // Replace obsolete generated links saved by earlier app versions.
            let savedPostNLURL = parcel.trackingURL.flatMap { URL(string: $0) }
            let obsoletePostNLLink = parcel.carrier == .springGDS
                && savedPostNLURL?.host?.lowercased() == "postnl.post"
                && savedPostNLURL?.path.hasPrefix("/details/") == true
            let savedURL = requiresAmazonAccount(carrier, trackingNumber: number) || carrier == .internationalPost || obsoletePostNLLink || carrier != parcel.carrier
                || number != parcel.trackingNumber ? nil : parcel.trackingURL
            // The postcode is the parcel's carrier's, for the parcel's own number.
            let postcode = carrier == parcel.carrier && number == parcel.trackingNumber ? parcel.linkPostcode : nil
            guard let raw = savedURL
                    ?? Self.renderTrackingURL(
                        definition,
                        carrier: carrier,
                        trackingNumber: number,
                        postcode: postcode
                    ),
                  let url = localizedURL(raw, carrier: carrier, language: language) else { return [] }
            return [ParcelTrackingLink(
                carrier: carrier,
                name: definition.trackingSiteName ?? definition.displayName,
                url: url,
                role: .active
            )]
        }

        let active = parcel.activeTrackingCarrier
        let ready = parcel.swissPostReady || active == .swissPost
        return [CarrierID.aliexpress, .swissPost].compactMap { carrier in
            let definition = info(for: carrier, language: language)
            guard let template = definition.trackingURLTemplate,
                  let url = localizedURL(
                    template.replacingOccurrences(
                        of: "{trackingNumber}", with: Self.urlEncode(parcel.trackingNumber)
                    ),
                    carrier: carrier,
                    language: language
                  ) else { return nil }
            let role: ParcelTrackingLink.Role = carrier == active
                ? .active
                : (carrier == .swissPost && !ready ? .waiting : .history)
            return ParcelTrackingLink(carrier: carrier, name: definition.trackingSiteName ?? definition.displayName, url: url, role: role)
        }.sorted { left, _ in left.role == .active }
    }

    /// The first candidate in the text that one carrier claims with certainty, as the scraper's parser reads it
    /// (`recognizedNumberInScan`). A candidate holds a digit: some shapes also fit a word, and a word of a message or a
    /// link is no number. A tax number is skipped where its label stands (`followsTaxLabel`), and so is Amazon's shape
    /// that a hyphen and a digit continue, as a firm's own number in an email's footer: "DE0123456789-1". Read out of a
    /// link, a run mixing letter cases is a piece of a longer token, as a shop's click-tracking links hold: it is set
    /// aside, and a later reading of the same text skips it too.
    private func recognizedNumber(in text: String, link: Bool = false, setAside: inout Set<String>, aside: Bool = false) -> String? {
        let units = text as NSString
        let whole = text.trimmingCharacters(in: .whitespacesAndNewlines)
        for shape in Self.candidatePatterns {
            for hit in Self.hits(in: text, pattern: shape.pattern, caseInsensitive: shape.caseInsensitive) {
                let candidate = hit.text
                // A number typed alone is read whole, digits or not.
                guard Self.matches(candidate, pattern: "[0-9]")
                    || candidate.trimmingCharacters(in: .whitespacesAndNewlines) == whole else { continue }
                let number = candidate.trimmingCharacters(in: .whitespaces)
                let offset = (candidate as NSString).range(of: number).location
                let start = hit.range.location + (offset == NSNotFound ? 0 : offset)
                if Self.followsTaxLabel(text, at: start) { continue }
                let end = start + (number as NSString).length
                if end + 1 < units.length, units.character(at: end) == 45, (48...57).contains(units.character(at: end + 1)),
                   isAmazonTrackingNumber(number) { continue }
                let key = number.uppercased()
                if setAside.contains(key) { continue }
                if aside || (link && number.contains(where: { ("a"..."z").contains($0) }) && number.contains(where: { ("A"..."Z").contains($0) })) {
                    setAside.insert(key)
                    continue
                }
                if detect(candidate).confidence == .high { return number }
            }
        }
        return nil
    }

    /// The rule's link covers the host of the carrier's own tracking page.
    private func coversTrackingPage(_ rule: CarrierDefinition.LinkRule, of carrier: CarrierID) -> Bool {
        guard let template = definitions[carrier]?.trackingURLTemplate,
              let host = URLComponents(string: template.replacingOccurrences(of: "{trackingNumber}", with: ""))?
                .host?.lowercased() else { return false }
        return rule.domains.contains { host == $0 || host.hasSuffix(".\($0)") }
    }

    private func makeMatch(_ number: String, source: TrackingInputMatch.Source) -> TrackingInputMatch {
        let result = detect(number, inText: source == .text)
        return TrackingInputMatch(
            trackingNumber: number,
            carrier: result.carrier,
            confidence: result.confidence,
            candidates: result.candidates,
            trackingURL: nil,
            source: source
        )
    }

    /// The carrier's page in the reader's language where its site has it, by the catalog's `pageLanguages`; a language the
    /// site lacks opens its English page if it has one. The rule of the shared engine's `localizedCarrierUrl`.
    private func localizedURL(_ raw: String, carrier: CarrierID, language: AppLanguage) -> URL? {
        guard var components = URLComponents(string: raw) else { return nil }
        let language = language.catalogLanguage
        if carrier == .swissPost {
            var items = components.queryItems ?? []
            items.removeAll { $0.name == "lang" }
            let siteLanguage = [AppLanguage.en, .de, .fr, .it].contains(language) ? language : .en
            items.append(URLQueryItem(name: "lang", value: siteLanguage.rawValue))
            components.queryItems = items
        } else if components.host == "t.17track.net" {
            components.path = components.path.replacingOccurrences(
                of: "^/[a-z]{2}(?=/|$)", with: "/\(language.rawValue)", options: .regularExpression
            )
        } else if let pages = definitions[carrier]?.pageLanguages {
            let link = pages.reduce(raw) { link, parts in
                guard let wanted = parts[language.rawValue] ?? parts["en"],
                      let written = parts.values.lazy.compactMap({ link.range(of: $0, options: .literal) }).first else { return link }
                return link.replacingCharacters(in: written, with: wanted)
            }
            return URLComponents(string: link)?.url
        }
        return components.url
    }

    /// JavaScript's `\s`, which the shared engine strips. ICU's `\s` misses U+FEFF, which copied
    /// text can carry, and adds U+0085.
    private static let whitespace =
        "\\t\\n\\x{0B}\\f\\r\\x{20}\\x{A0}\\x{1680}\\x{2000}-\\x{200A}\\x{2028}\\x{2029}\\x{202F}\\x{205F}\\x{3000}\\x{FEFF}"
    private static let separatorPattern = "[\(whitespace).-]"

    /// Capitals without separators. A label prints its SSCC behind the bracketed GS1 identifier,
    /// "(00) 3 7012345 678901234 7", which carriers track as the twenty digits without brackets;
    /// other bracketed identifiers stay as typed, since (420), for one, carries a ZIP. An Australia
    /// Post label's whole linear barcode reads as its article ID (`australiaPostBarcodeArticleId`), and a
    /// Colissimo label's as its parcel number (`colissimoBarcodeParcelNumber`). A NO
    /// LIMIT shipment number, P/1234/LABC/2026, reads the same without its slashes, which are dropped. Some
    /// typing slips read as the shared engine reads them: five letters, ten digits and QY is a waybill of five
    /// letters, ten digits and YQ (JS Express and others) with its last two letters swapped, and five letters,
    /// ten digits, Y and another letter one with that letter typed for its Q, unless it opens with the code of a
    /// forwarder whose waybills end in letters of their own (FEI, UTECP, WNB, YTTGJ, ZLX), which only an O is
    /// read for; JD000030 and
    /// eighteen digits is a DHL licence plate typed without the J its label prints before JD; a zero after OMG
    /// before thirteen digits is the letter O of an OMGO waybill; a letter O among a
    /// Meiteshun AMTS waybill's nine digits is a zero, and the waybill typed without its FS, its A or its S, or with ATMS
    /// for AMTS, gets it back;
    /// a letter O among a TopYou TYZR waybill's ten digits is a zero, and a letter O before eight digits its two
    /// leading zeros; an I or a V for the Y of its TYZRB before those zeros is that Y; a letter O among the ten digits of
    /// an AnserX waybill, BTYCN or typed BYTCN, is a zero;
    /// 4PX, thirteen digits and C is a 4PX number typed without its last N, which it gets back when its GS1 check digit holds;
    /// a waybill whose letters are all one forwarder's own, typed with a slip in them, reads with them right
    /// (`withLettersRight`), and one with its code typed twice with it once (`withCodeOnce`); a letter O among a YWE
    /// waybill's fourteen digits is a zero, and a letter J a one; YWE and thirteen digits opening with three
    /// zeros and a one is a YWE waybill typed with one leading zero fewer, read with the zero when its GS1
    /// check digit holds; a
    /// Straightship Canada waybill, STRCA and thirteen digits with a Luhn check digit, typed with a letter S
    /// after it reads without the S; a 1 or a 0 typed for the second letter of a Juxi Express waybill's
    /// line, JXC, two letters, ten digits and YQ, is the letter I or O; a 0 typed for the second letter
    /// of a HuaHan waybill's line, HHW, two letters, ten digits and YQ, is the letter O; JTDE and thirteen
    /// digits whose third to fifth are 0 is a J&T Express Germany waybill with a zero of that run typed
    /// twice, read with one zero fewer when that holds its check digit; and a Packlink reference's two letters,
    /// year and COM or PRO with eleven digits opening with four zeros is such a reference with a zero of that
    /// run typed twice, read with one zero fewer. A number of ten characters or more
    /// pasted twice, in a row or into itself when its own check digit holds, reads once, unless it repeats one character or a checked shape takes it whole
    /// (`hasCheckedShape`). A letter O typed for a zero reads as the zero after a DHL Express piece's JD (JDO1
    /// and sixteen digits), after JRT or GFUS and GFCA, after the C of an Evri UK C00HHA barcode, and among the digits of a JRT or Speedaf number, an Allegro One
    /// AD0 number, a JS Express or WanbExpress waybill (JSE or WNB, two letters, ten digits and YQ) and an SPX
    /// Brazil BR number; a zero typed for a JS Express waybill's second letter reads as the letter O. A letter O
    /// in a UPS 1Z number reads as a zero when the number fails its check digit as typed and holds it with the
    /// zero. In the S10 shape, a letter O among the nine digits is a zero, and a zero typed for the second
    /// letter, any first letter but P, is the letter O, each when the nine digits then hold their check digit; one of
    /// its digits typed twice, or its country's second letter typed as the digit it looks like, reads as the item
    /// printed, unless a carrier issues the number as typed (`slipRead`).
    static func normalize(_ raw: String) -> String {
        // A check that normalizes the number it is given reads it whole while a checked shape is sought.
        if isCheckingShape { return normalized(raw) }
        let key = raw as NSString
        if let known = normalizedNumbers.object(forKey: key) { return known as String }
        let value = normalized(raw)
        normalizedNumbers.setObject(value as NSString, forKey: key)
        return value
    }

    /// Lists and pages ask for the same parcels' numbers at every update, each through a dozen expressions.
    private static let normalizedNumbers: NSCache<NSString, NSString> = {
        let cache = NSCache<NSString, NSString>()
        cache.countLimit = 4_000
        return cache
    }()

    private static func normalized(_ raw: String) -> String {
        let value = PlainText.number(raw).uppercased()
        guard let separators = expression(separatorPattern) else { return value }
        let entered = separators.stringByReplacingMatches(
            in: value,
            range: NSRange(value.startIndex..., in: value),
            withTemplate: ""
        )
        // What a page's copy button said beside the number: "01234567890128COPIED".
        let typed = matches(entered, pattern: "^[A-Z0-9]*[0-9]{6}[A-Z]{0,3}COPIED$") ? String(entered.dropLast(6)) : entered
        let read = pastedTwice(typed) ?? typed
        let compact = matches(read, pattern: "^([A-Z]{5}[0-9O]{10}(QY|YO)|(?!FEI|UTECP|WNB|YTTGJ|ZLX)[A-Z]{5}[0-9O]{10}Y[A-Z])$")
            ? String(read.dropLast(2)) + "YQ" : read
        if matches(compact, pattern: "^\\(00\\)[0-9]{18}$") { return "00" + compact.dropFirst(4) }
        if let article = australiaPostBarcodeArticleId(compact) { return article }
        if let parcel = colissimoBarcodeParcelNumber(compact) { return parcel }
        // A label can print a number's last digit in brackets, as PIN AG's registered letters: "000000000000(0)".
        if matches(compact, pattern: "^\\d{12,}\\(\\d\\)$") { return compact.filter { $0 != "(" && $0 != ")" } }
        if compact.contains("/"), let shipment = noLimitShipmentNumber(compact) { return shipment }
        // MRW's receipts print a slash after the office's five digits, "01234/A567890".
        if matches(compact, pattern: "^\\d{5}/(?:\\d{7}|[A-Z]\\d{6})$") { return compact.replacingOccurrences(of: "/", with: "") }
        if matches(compact, pattern: "^J?JDO1[0-9]{16}J?$"), let piece = compact.range(of: "JDO") {
            let letter = compact.index(piece.lowerBound, offsetBy: 2)
            return String(compact[..<letter]) + "0" + String(compact[compact.index(after: letter)...])
        }
        if matches(compact, pattern: "^JD000030[0-9]{18}$") { return "J" + compact }
        if matches(compact, pattern: "^JRTO[0-9]{10}MM$") { return "JRT" + compact.dropFirst(4) }
        if matches(compact, pattern: "^JRT[0-9O]{10}MM$") {
            let digits = compact.dropFirst(3).prefix(10)
            if digits.contains("O") { return "JRT" + digits.replacingOccurrences(of: "O", with: "0") + "MM" }
        }
        if matches(compact, pattern: "^GF(?:US|CA)O[0-9]{13}$") { return String(compact.prefix(4)) + "0" + compact.dropFirst(5) }
        // A Speedaf number is a country's code and digits, with a letter only at its end: a letter O among them is a zero.
        if matches(compact, pattern: "^[A-Z]{2}(?=[0-9]*O)[0-9O]{9,12}[ERT]?$") {
            let zeros = String(compact.prefix(2)) + compact.dropFirst(2).replacingOccurrences(of: "O", with: "0")
            if speedafRules.contains(where: { matches(zeros, pattern: $0.pattern) }) { return zeros }
        }
        // A letter O typed after the C of an Evri UK barcode (C00HHA and ten digits) is one of its zeros.
        if matches(compact, pattern: "^C[0O]{2}HHA[0-9]{10}$"), compact.dropFirst().prefix(2).contains("O") { return "C00" + compact.dropFirst(3) }
        // Evri's H and T barcodes: a letter O in the second place or among the last ten digits is a zero, and the 1 of 1AA the
        // letter I of the service code IAA, when the check digit fails as typed and holds with the other character.
        if matches(compact, pattern: "^[HT][0-9O][0-9A-Z]{4}[0-9O]{10}$"), !isValidEvriParcelNumber(compact) {
            let zero = compact.prefix(2).replacingOccurrences(of: "O", with: "0") + compact.dropFirst(2).prefix(4)
                + compact.suffix(10).replacingOccurrences(of: "O", with: "0")
            if isValidEvriParcelNumber(zero) { return zero }
            if matches(compact, pattern: "^[HT][0-9]{2}1AA[0-9]{10}$") {
                let lettered = String(compact.prefix(3)) + "I" + compact.dropFirst(4)
                if isValidEvriParcelNumber(lettered) { return lettered }
            }
        }
        // A letter O typed after CAA in a JiaYou reference (JY or GV, two digits, CAA0, a letter and nine digits) is its zero.
        if matches(compact, pattern: "^(?:JY|GV)[0-9]{2}CAAO[A-Z][0-9]{9}$") { return String(compact.prefix(7)) + "0" + compact.dropFirst(8) }
        if matches(compact, pattern: "^OMG0[0-9]{13}$") { return "OMGO" + compact.dropFirst(4) }
        if matches(compact, pattern: "^AMTS[0-9O]{9}(FS)?$") {
            let digits = compact.dropFirst(4).prefix(9)
            if compact.count == 13 || digits.contains("O") { return "AMTS" + digits.replacingOccurrences(of: "O", with: "0") + "FS" }
        }
        if matches(compact, pattern: "^MTS[0-9O]{9}FS$") {
            return "AMTS" + compact.dropFirst(3).prefix(9).replacingOccurrences(of: "O", with: "0") + "FS"
        }
        if matches(compact, pattern: "^AMT[0-9O]{9}FS$") {
            return "AMTS" + compact.dropFirst(3).prefix(9).replacingOccurrences(of: "O", with: "0") + "FS"
        }
        if matches(compact, pattern: "^ATMS[0-9O]{9}FS$") {
            return "AMTS" + compact.dropFirst(4).prefix(9).replacingOccurrences(of: "O", with: "0") + "FS"
        }
        if matches(compact, pattern: "^TYZR[A-Z][0-9O]{10}YQ$") {
            let digits = compact.dropFirst(5).prefix(10)
            if digits.contains("O") { return String(compact.prefix(5)) + digits.replacingOccurrences(of: "O", with: "0") + "YQ" }
        }
        if matches(compact, pattern: "^TYZR[A-Z]O[0-9]{8}YQ$") { return String(compact.prefix(5)) + "00" + compact.dropFirst(6) }
        if matches(compact, pattern: "^T[IV]ZRB00[0-9]{8}YQ$") { return "TYZRB" + compact.dropFirst(5) }
        if matches(compact, pattern: "^B(TY|YT)CN[0-9O]{10}YQ$"), compact.contains("O") {
            return "BTYCN" + compact.dropFirst(5).prefix(10).replacingOccurrences(of: "O", with: "0") + "YQ"
        }
        if matches(compact, pattern: "^4PX[0-9]{13}C$"), hasGs1CheckDigitInDigits(compact) { return compact + "N" }
        if let lettersRight = withLettersRight(compact) ?? withCodeOnce(compact) ?? slipRead(compact) { return lettersRight }
        if matches(compact, pattern: "^YWE[0-9OJ]{14}$") {
            let digits = compact.dropFirst(3)
            if digits.contains("O") || digits.contains("J") {
                return "YWE" + digits.replacingOccurrences(of: "O", with: "0").replacingOccurrences(of: "J", with: "1")
            }
        }
        if matches(compact, pattern: "^YWE0001[0-9]{9}$"), hasGs1CheckDigitInDigits(compact) { return "YWE0" + compact.dropFirst(3) }
        if matches(compact, pattern: "^STRCA[0-9]{13}S$") {
            let waybill = String(compact.dropLast())
            if hasLuhnCheckDigitInDigits(waybill) { return waybill }
        }
        if matches(compact, pattern: "^AD[0O][0-9B-DF-HJ-NP-TV-XZO]{14}$"), compact.dropFirst(2).contains("O") {
            return "AD" + compact.dropFirst(2).replacingOccurrences(of: "O", with: "0")
        }
        if matches(compact, pattern: "^JSE[A-Z][A-Z0][0-9O]{10}YQ$") {
            let line = compact[compact.index(compact.startIndex, offsetBy: 4)]
            let digits = compact.dropFirst(5).prefix(10)
            if line == "0" || digits.contains("O") {
                let letter = line == "0" ? "O" : String(line)
                return String(compact.prefix(4)) + letter + digits.replacingOccurrences(of: "O", with: "0") + "YQ"
            }
        }
        if matches(compact, pattern: "^WNB[A-Z]{2}[0-9O]{10}YQ$") {
            let digits = compact.dropFirst(5).prefix(10)
            if digits.contains("O") { return String(compact.prefix(5)) + digits.replacingOccurrences(of: "O", with: "0") + "YQ" }
        }
        if matches(compact, pattern: "^BR[0-9O]{12}[0-9A-Z]$") {
            let digits = compact.dropFirst(2).prefix(12)
            if digits.contains("O") { return "BR" + digits.replacingOccurrences(of: "O", with: "0") + String(compact.suffix(1)) }
        }
        if matches(compact, pattern: "^JXC[A-Z][01][0-9]{10}YQ$") {
            let line = compact[compact.index(compact.startIndex, offsetBy: 4)] == "1" ? "I" : "O"
            return String(compact.prefix(4)) + line + String(compact.dropFirst(5))
        }
        if matches(compact, pattern: "^HHW[A-Z]0[0-9]{10}YQ$") {
            return String(compact.prefix(4)) + "O" + String(compact.dropFirst(5))
        }
        if matches(compact, pattern: "^JTDE[0-9]{2}000[0-9]{8}$") {
            let waybill = String(compact.prefix(6)) + String(compact.dropFirst(7))
            if isValidJAndTGermanyNumber(waybill) { return waybill }
        }
        if matches(compact, pattern: "^[A-Z]{2}20[0-9]{2}(COM|PRO)0000[0-9]{7}$") {
            return String(compact.prefix(9)) + String(compact.dropFirst(10))
        }
        if matches(compact, pattern: "^1Z[0-9A-Z]{16}$"), compact.contains("O"), !isValidUpsTrackingNumber(compact) {
            let zeros = compact.replacingOccurrences(of: "O", with: "0")
            if isValidUpsTrackingNumber(zeros) { return zeros }
        }
        if matches(compact, pattern: "^[A-OQ-Z]0[0-9]{9}[A-Z]{2}$"), hasS10CheckDigit(compact.dropFirst(2).prefix(9)) {
            return String(compact.prefix(1)) + "O" + String(compact.dropFirst(2))
        }
        // Egypt Post's domestic numbers are ENO, eight digits and EG: their O stays, whatever check digit a zero would hold.
        guard matches(compact, pattern: "^(?!ENO[0-9]{8}EG$)[A-Z]{2}[0-9O]{9}[A-Z]{2}$") else { return compact }
        let serial = compact.dropFirst(2).prefix(9)
        guard serial.contains("O") else { return compact }
        let digits = serial.replacingOccurrences(of: "O", with: "0")
        guard hasS10CheckDigit(digits[...]) else { return compact }
        return String(compact.prefix(2)) + digits + String(compact.suffix(2))
    }

    /// A waybill whose letters are all one forwarder's own: its code, how many letters name the line after it, its
    /// digits and its closing letters. The shared engine's letterSlips.ts holds the same list.
    private struct LetterLayout {
        let code: String
        var line = 0
        let digits: Int
        let tail: String
        /// Only slips in the closing letters are read: DHHL is a letter off DHL, another carrier's name.
        var tailOnly = false
        /// One wrong letter in the code or in either closing letter is read too, since no other forwarder's waybills
        /// come near: AMYS, RX for EX.
        var ownTail = false
    }

    private static let letterLayouts = [
        LetterLayout(code: "SWECN", digits: 12, tail: "YQ"),
        LetterLayout(code: "GZXH", digits: 10, tail: "YQ"),
        LetterLayout(code: "SYD", digits: 10, tail: "YQ"),
        LetterLayout(code: "JSE", line: 2, digits: 10, tail: "YQ"),
        LetterLayout(code: "JXC", line: 2, digits: 10, tail: "YQ"),
        LetterLayout(code: "HHW", line: 2, digits: 10, tail: "YQ"),
        LetterLayout(code: "TYZR", line: 1, digits: 10, tail: "YQ"),
        LetterLayout(code: "JRT", digits: 10, tail: "MM", ownTail: true),
        LetterLayout(code: "AMTS", digits: 9, tail: "FS", ownTail: true),
        LetterLayout(code: "HYYT", digits: 12, tail: "GZ"),
        LetterLayout(code: "DHHL", digits: 8, tail: "CN", tailOnly: true),
        LetterLayout(code: "SXW", digits: 12, tail: ""),
        LetterLayout(code: "JFGJ", digits: 9, tail: "CN"),
        LetterLayout(code: "LHGJ", digits: 8, tail: "CD"),
        LetterLayout(code: "NUDE", digits: 10, tail: "EX", ownTail: true),
        LetterLayout(code: "FXLP", digits: 10, tail: "DH", ownTail: true),
        LetterLayout(code: "DOFR", digits: 13, tail: "HD"),
    ]

    /// Slips the layouts above don't read, whole: the letters as typed, how many digits stand between them, and the
    /// letters under which the carrier's tracker knows the number. The shared engine's SEEN_SLIPS holds the same list.
    private static let seenSlips: [(typed: (String, String), digits: Int, right: (String, String))] = [
        (("ATMS", "SF"), 9, ("AMTS", "FS")),
        (("CN", "YQ"), 12, ("SWECN", "YQ")),
        (("GZXH", "YQWQ"), 10, ("GZXH", "YQ")),
        (("JESELE", "YQ"), 10, ("JSELE", "YQ")),
        (("HWNO", "YQ"), 10, ("HHWNO", "YQ")),
        (("WNBA", "YQ"), 10, ("WNBAA", "YQ")),
        (("JRT", "PP"), 10, ("JRT", "MM")),
        (("HTTY", "GZ"), 12, ("HYYT", "GZ")),
        (("YNC", "CN"), 12, ("YHC", "CN")),
        (("FM", "XN"), 10, ("FM", "CN")),
        (("LHGL", "CD"), 8, ("LHGJ", "CD")),
        (("BYTCN", "YQ"), 10, ("BTYCN", "YQ")),
    ]

    /// Closing letters naming where the parcel leaves from (China, Guangzhou, Chengdu) or its service (HD): another
    /// letter can name another.
    private static let placeTails: Set<String> = ["CN", "GZ", "CD", "HD"]

    /// `typed` is `right` with two neighbouring letters swapped, one left out or one too many.
    private static func movedLetter(_ typed: String, _ right: String) -> Bool {
        let typed = Array(typed), right = Array(right)
        if typed.count == right.count {
            guard let at = right.indices.first(where: { right[$0] != typed[$0] }), at + 1 < right.count else { return false }
            var swapped = right
            swapped.swapAt(at, at + 1)
            return swapped == typed
        }
        let (short, long) = typed.count < right.count ? (typed, right) : (right, typed)
        return long.count == short.count + 1 && long.indices.contains { Array(long[..<$0] + long[($0 + 1)...]) == short }
    }

    /// `typed` is `right` with one letter typed as another.
    private static func wrongLetter(_ typed: String, _ right: String) -> Bool {
        typed.count == right.count && zip(typed, right).filter { $0 != $1 }.count == 1
    }

    /// A letter moved in the closing letters, or their last one typed as another, or any when they are the carrier's
    /// own. An O or an I right after the digits can be one more digit.
    private static func slippedTail(_ typed: String, _ layout: LetterLayout) -> Bool {
        let tail = layout.tail
        guard !typed.isEmpty, typed != tail, !typed.hasPrefix("O"), !typed.hasPrefix("I") else { return false }
        return movedLetter(typed, tail)
            || (!placeTails.contains(tail) && wrongLetter(typed, tail) && (layout.ownTail || typed.first == tail.first))
    }

    /// A letter moved in the code, or a wrong one where the layout allows it. An O or an I right before the digits can
    /// be one more digit.
    private static func slippedCode(_ typed: String, _ layout: LetterLayout) -> Bool {
        guard layout.line == 0, !layout.tailOnly, !typed.hasSuffix("O"), !typed.hasSuffix("I") else { return false }
        return (layout.code.count >= 4 && movedLetter(typed, layout.code)) || (layout.ownTail && wrongLetter(typed, layout.code))
    }

    /// The waybill with its letters put right, when it is a slip of `seenSlips` or one of `letterLayouts` with one
    /// slip in its code or in its closing letters. None of its digits is changed. Digits typed in a Shouwu waybill's
    /// closing letters or after them, Y4Y or YQ12, are left out: the Y behind the twelfth digit says its own are all there.
    private static func withLettersRight(_ number: String) -> String? {
        if matches(number, pattern: "^SWECN[0-9]{12}Y([0-9]Y|Q[0-9]{1,2})$") { return number.prefix(18) + "Q" }
        let isDigit = { (character: Character) in ("0"..."9").contains(character) }
        let start = String(number.prefix { !isDigit($0) })
        let digits = String(number.dropFirst(start.count).prefix(while: isDigit))
        let end = String(number.dropFirst(start.count + digits.count))
        guard (2...6).contains(start.count), end.count <= 4,
              (start + end).allSatisfy({ ("A"..."Z").contains($0) }) else { return nil }
        if let seen = seenSlips.first(where: { $0.typed == (start, end) && $0.digits == digits.count }) {
            return seen.right.0 + digits + seen.right.1
        }
        for layout in letterLayouts where layout.digits == digits.count {
            let whole = start.hasPrefix(layout.code) && start.count == layout.code.count + layout.line
            if whole ? slippedTail(end, layout) : end == layout.tail && slippedCode(start, layout) {
                return (whole ? start : layout.code) + digits + layout.tail
            }
        }
        return nil
    }

    /// 4PX's own numbers, whose code holds a digit: only the code typed twice is read here.
    private static let fourPxLayout = LetterLayout(code: "4PX", digits: 13, tail: "CN")

    /// The waybill behind its code typed once more, as when it is pasted after a code already typed: GZXHGZXH, 4PX4PX.
    private static func withCodeOnce(_ number: String) -> String? {
        for layout in letterLayouts + [fourPxLayout] where number.hasPrefix(layout.code + layout.code) {
            let waybill = String(number.dropFirst(layout.code.count))
            let pattern = "^\(layout.code)[A-Z]{\(layout.line)}[0-9]{\(layout.digits)}\(layout.tail)$"
            if matches(waybill, pattern: pattern) { return waybill }
        }
        return nil
    }

    private static let countryCodes = Set(countries)
    /// The letters a country's code can end in, by the digit each looks like.
    private static let lookalikeLetters: [Character: [String]] = ["0": ["O"], "1": ["I", "L"]]

    /// A postal item's number as printed, when it was typed with one of its digits twice in a row (ten digits), or
    /// with its country's second letter typed as the digit it looks like (I1 for IL, N0 for NO): one reading alone
    /// holds the S10 check digit and ends in a country's code. The first letters are those the UPU gives postal
    /// items; Correios uses the whole alphabet. The shared engine's s10Slips.ts reads the same.
    private static func withoutSlip(_ number: String) -> String? {
        guard matches(number, pattern: "^(?:[ACELRUV][A-Z]|[A-Z]{2}(?=[0-9]+BR$))[0-9]{9,10}[A-Z][A-Z0-9]$") else { return nil }
        let service = String(number.prefix(2)), digits = String(number.dropFirst(2).dropLast(2)), country = String(number.suffix(2))
        let readings: [String]
        if digits.count == 10 {
            guard countryCodes.contains(country) else { return nil }
            readings = doubledDigitReadings(digits).filter { hasS10CheckDigit($0[...]) }.map { service + $0 + country }
        } else {
            guard let typed = country.last, let letters = lookalikeLetters[typed], hasS10CheckDigit(digits[...]) else { return nil }
            readings = letters.map { String(country.prefix(1)) + $0 }.filter(countryCodes.contains).map { service + digits + $0 }
        }
        return readings.count == 1 ? readings[0] : nil
    }

    /// The bundled catalog's rules, as the shared engine reads its own.
    private static let bundledRules: [CarrierDefinition.DetectionRule] = bundledCarriers.values.flatMap(\.detectionRules)
    private static let speedafRules = bundledCarriers[CarrierID(rawValue: "speedaf")]?.detectionRules ?? []
    private static let bundledCarriers = bundledDefinitions(in: .main)

    /// Whether a carrier's own rule takes the number as typed. A rule that takes it with other first letters too, as
    /// E24 Metro's fourteen hexadecimal characters do, doesn't say whose it is.
    private static func carriersOwn(_ number: String) -> Bool {
        let relettered = (number.hasPrefix("AB") ? "BA" : "AB") + number.dropFirst(2)
        let fits = { (rule: CarrierDefinition.DetectionRule, number: String) in
            matches(number, pattern: rule.pattern) && rule.rawPattern.map { matches(number, pattern: $0) } != false
        }
        return bundledRules.contains { rule in
            fits(rule, number) && rule.checksum.map { checksumPasses($0, number) == true } != false && !fits(rule, relettered)
        }
    }

    /// A postal item's number without the slip it was typed with, unless a carrier issues it as typed, as THHY does AT,
    /// ten digits and TH.
    private static func slipRead(_ number: String) -> String? {
        guard let read = withoutSlip(number), !carriersOwn(number) else { return nil }
        return read
    }

    /// The number once, when `typed` is a number of ten to forty capitals and digits pasted twice: in a row,
    /// or into itself, its start before the whole number and its end after it, when the number once has three
    /// different characters or more and is a checked shape whose check digit holds. Not one character repeated,
    /// nor what a checked shape takes whole.
    private static func pastedTwice(_ typed: String) -> String? {
        let characters = Array(typed)
        guard characters.count % 2 == 0, (20...80).contains(characters.count),
              matches(typed, pattern: "^[A-Z0-9]+$") else { return nil }
        let half = characters.count / 2
        for at in 0..<half {
            let once = characters[at..<(at + half)]
            guard (characters[..<at] + characters[(at + half)...]).elementsEqual(once) else { continue }
            if at > 0, Set(once).count < 3 || !hasCheckedShape(String(once)) { continue }
            guard once.contains(where: { $0 != once.first }) else { return nil }
            return hasCheckedShape(typed) ? nil : String(once)
        }
        return nil
    }

    /// The catalog's rules with a check digit and a shape of their own, unlike a bare run of digits that only
    /// its check digit backs: the bundled catalog's, as the shared engine reads its own.
    private static let checkedShapeRules = bundledRules.filter { $0.checksum != nil && !matches($0.pattern, pattern: bareDigitsRule) }

    private static let checkingShapeKey = "CarrierCatalog.checkingShape"

    private static var isCheckingShape: Bool { Thread.current.threadDictionary[checkingShapeKey] != nil }

    /// A rule with its own shape and a check digit that holds takes `number` whole, as a USPS barcode whose
    /// halves repeat. A check that normalizes the number it is given (USPS's, the S10's) reads it whole
    /// meanwhile (`hasCheckedShape` in the shared engine).
    private static func hasCheckedShape(_ number: String) -> Bool {
        if isCheckingShape { return true }
        let thread = Thread.current.threadDictionary
        thread[checkingShapeKey] = true
        defer { thread[checkingShapeKey] = nil }
        return checkedShapeRules.contains { rule in
            guard let checksum = rule.checksum, matches(number, pattern: rule.pattern) else { return false }
            if let rawPattern = rule.rawPattern, !matches(number, pattern: rawPattern) { return false }
            return checksumPasses(checksum, number) == true
        }
    }

    /// The forwarders tracked on the NextSLS platform, whose trackers match a client's reference whole, hyphens
    /// included: the scraper's `NEXTSLS_CARRIERS`, as CarrierNumbers.json lists them at each adoption.
    static let nextSlsCarriers: Set<String> = {
        struct Numbers: Decodable { let nextSls: [String] }
        guard let url = Bundle.main.url(forResource: "CarrierNumbers", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let numbers = try? JSONDecoder().decode(Numbers.self, from: data) else { return [] }
        return Set(numbers.nextSls)
    }()

    /// The number a parcel is saved and looked up under for its carrier: `normalize`, except the numbers whose
    /// trackers need their hyphens, since the digits alone do not give them back: a Tiui folio, three groups of digits
    /// joined by hyphens; a JRS Express reference, an airbill and its branch code; an IQ Fulfillment or ZMC Express
    /// reference, letters and digits in parts joined by hyphens; a Pošta bez hranic package number, the client's id,
    /// a hyphen and the shipper's reference; and a client's reference on a NextSLS forwarder's tracker. A DPD Germany
    /// shipment id reads as the fourteen-digit parcel number it holds. Mirrors `carrierTrackingNumber` in the shared
    /// engine, and its tests replay the engine's answers (CarrierNumbers.json).
    static func carrierTrackingNumber(_ entered: String, carrier: CarrierID) -> String {
        let raw = PlainText.number(entered)
        let number = keptReference(raw, carrier: carrier) ?? normalize(raw)
        return carrier.rawValue == "dpd-de" ? dpdShipmentParcel(number) ?? number : number
    }

    /// The reference a carrier's tracker needs with its hyphens, if the number is one.
    private static func keptReference(_ raw: String, carrier: CarrierID) -> String? {
        guard raw.utf16.count <= 64 else { return nil }
        switch carrier.rawValue {
        case "tiui": return tiuiFolio(raw)
        case "jrs-express": return jrsReference(raw)
        case "iqfulfillment", "zmc-express": return partedReference(raw)
        case "posta-bez-hranic": return postaBezHranicReference(raw)
        case let id where nextSlsCarriers.contains(id): return nextSlsReference(raw)
        default: return nil
        }
    }

    /// The parcel number in a DPD shipment id: `MPS`, `EXP` or `B2C`, the parcel's fourteen digits and its shipping
    /// day as `yyyyMMdd`, as DPD's shipment service returns it. The scraper's `dpdShipmentParcel`.
    private static func dpdShipmentParcel(_ number: String) -> String? {
        guard matches(number, pattern: "^(?:MPS|EXP|B2C)[0-9]{14}20[0-9]{6}$") else { return nil }
        let characters = Array(number)
        func value(_ range: Range<Int>) -> Int { Int(String(characters[range])) ?? 0 }
        return isCalendarDay(year: value(17..<21), month: value(21..<23), day: value(23..<25))
            ? String(characters[3..<17]) : nil
    }

    /// JavaScript's `raw.replace(/\s/g, '')`.
    private static func withoutSpaces(_ raw: String) -> String {
        guard let spaces = expression("[\(whitespace)]") else { return raw }
        return spaces.stringByReplacingMatches(in: raw, range: NSRange(raw.startIndex..., in: raw), withTemplate: "")
    }

    private static func tiuiFolio(_ raw: String) -> String? {
        let folio = withoutSpaces(raw)
        return matches(folio, pattern: "^[0-9]{1,4}-[0-9]{1,3}-[0-9]{1,6}$") ? folio : nil
    }

    /// An airbill and its branch code, neither of them zeros alone.
    private static func jrsReference(_ raw: String) -> String? {
        let reference = withoutSpaces(raw)
        return matches(reference, pattern: "^[0-9]{1,10}-[0-9]{1,4}$") && !matches(reference, pattern: "(^|-)0+(-|$)")
            ? reference : nil
    }

    /// An IQ Fulfillment or ZMC Express reference that holds a hyphen: capitals and digits, one hyphen between its
    /// parts, 5 to 40 characters with a digit.
    private static func partedReference(_ raw: String) -> String? {
        let reference = withoutSpaces(raw).uppercased()
            .replacingOccurrences(of: "-+", with: "-", options: .regularExpression)
            .replacingOccurrences(of: "^-|-$", with: "", options: .regularExpression)
        return reference.contains("-") && (5...40).contains(reference.utf16.count)
            && matches(reference, pattern: "^(?=[A-Z-]*[0-9])[A-Z0-9]+(?:-[A-Z0-9]+)*$") ? reference : nil
    }

    /// A Pošta bez hranic package number: 3 to 5 digits, a hyphen and 3 to 15 capitals and digits, at most 20 in all.
    private static func postaBezHranicReference(_ raw: String) -> String? {
        let reference = withoutSpaces(raw).uppercased()
        return reference.utf16.count <= 20 && matches(reference, pattern: "^[0-9]{3,5}-[A-Z0-9]{3,15}$") ? reference : nil
    }

    /// A NextSLS reference that holds a hyphen: 3 to 40 capitals, digits, hyphens and underscores, with a digit.
    private static func nextSlsReference(_ raw: String) -> String? {
        let reference = withoutSpaces(raw).uppercased()
        return reference.contains("-") && matches(reference, pattern: "^(?=[A-Z_-]*[0-9])[A-Z0-9_-]{3,40}$") ? reference : nil
    }

    /// A NO LIMIT shipment number without its slashes (`noLimitShipmentNumber`): P and a serial,
    /// L and the branch's three letters, and the year.
    /// The article ID an Australia Post label's linear barcode carries (`australiaPostBarcodeArticleId`): `01`,
    /// a GTIN under Australia Post's prefix `99312650`, `91` and the article ID, with both check digits holding.
    private static func australiaPostBarcodeArticleId(_ value: String) -> String? {
        let pattern = "^01(99312650[0-9]{6})91((?:[0-9]{2})?[A-Z0-9]{3}[0-9]{9}000[0-9]{6}|99[A-Z0-9]{3}[0-9]{9}00[0-9]{7})$"
        guard let expression = expression(pattern),
              let match = expression.firstMatch(in: value, range: NSRange(value.startIndex..., in: value)),
              let gtin = Range(match.range(at: 1), in: value),
              let article = Range(match.range(at: 2), in: value) else { return nil }
        let id = String(value[article])
        return hasGs1CheckDigit(String(value[gtin])) && isValidAustraliaPostArticleId(id) ? id : nil
    }

    /// The parcel number a Colissimo label's barcode carries (`colissimoBarcodeParcelNumber`), with its key: the
    /// postcode on seven places, `11`, the number without its key, a service and a country, then the check character
    /// the label prints, or `%` in front where only the barcode's own characters were read.
    private static func colissimoBarcodeParcelNumber(_ value: String) -> String? {
        let pattern = "^(%?)(00[0-9]{5}11([1-9][A-Z][0-9]{10})[0-9]{6})([0-9A-Z]?)$"
        guard let expression = expression(pattern),
              let match = expression.firstMatch(in: value, range: NSRange(value.startIndex..., in: value)),
              let tag = Range(match.range(at: 1), in: value),
              let characters = Range(match.range(at: 2), in: value),
              let parcel = Range(match.range(at: 3), in: value),
              let check = Range(match.range(at: 4), in: value) else { return nil }
        guard check.isEmpty ? !tag.isEmpty : hasMod3736CheckCharacter(String(value[characters]) + value[check]) else { return nil }
        return (0...9).lazy.map { "\(value[parcel])\($0)" }.first(where: isValidColissimoParcelNumber)
    }

    private static func noLimitShipmentNumber(_ value: String) -> String? {
        guard let expression = expression("^P/?([0-9]{1,6})/?L([A-Z]{3})/?(20[0-9]{2})$"),
              let match = expression.firstMatch(in: value, range: NSRange(value.startIndex..., in: value)) else { return nil }
        let parts = (1...3).compactMap { Range(match.range(at: $0), in: value).map { String(value[$0]) } }
        return parts.count == 3 ? "P\(parts[0])L\(parts[1])\(parts[2])" : nil
    }

    /// Six digits and nothing else, normalized: the code that opens a parcel locker or collects a parcel at a
    /// pickup point, which no carrier's detection claims. Only a carrier picked by hand takes one as its number.
    static func isPickupCode(_ normalized: String) -> Bool {
        matches(normalized, pattern: "^[0-9]{6}$")
    }

    /// A placeholder rather than a number a carrier issued, normalized, as the shared engine reads it
    /// (`isPlaceholderNumber`): apart from a letter prefix and suffix, six or more digits that repeat one digit or
    /// run straight up or down, or a run of nine or more with one digit after it, as a check digit would be. An S10
    /// item is read by its serial without the check digit. So is the word EXAMPLE with digits around it, such as the
    /// first screen's demo parcel. Every lookup refuses one.
    static func isPlaceholderNumber(_ normalized: String) -> Bool {
        if matches(normalized, pattern: "^[0-9]*EXAMPLE[0-9]*$") { return true }
        guard let digits = capture(normalized, pattern: "^[A-Z]{2}([0-9]{8})[0-9][A-Z]{2}$")
            ?? capture(normalized, pattern: "^[A-Z]*([0-9]{6,})[A-Z]*$") else { return false }
        let runs = [String(repeating: "0123456789", count: 5), String(repeating: "9876543210", count: 5)]
        let isRun = { (digits: String) in runs.contains { $0.contains(digits) } }
        return Set(digits).count == 1 || isRun(digits) || (digits.count >= 10 && isRun(String(digits.dropLast())))
    }

    /// How the front door reads a text (`shared/reading.json`), with the shapes of a number in a text
    /// that the shared engine tries, in its order.
    private struct ReadingRules: Decodable {
        struct Shop: Decodable {
            let shop: OrderShop
            let pattern: String
        }
        struct StoredOrder: Decodable {
            let shop: String
            let pattern: String
        }
        struct Pattern: Decodable {
            let pattern: String
        }
        /// A pattern that leaves out the numbers whose check, a checksum id as detection rules name them, adds up.
        struct CheckedPattern: Decodable {
            let pattern: String
            let unlessCheckDigit: String?
        }
        /// A shop's order number, or one no shop is named for, that only a parcel's own note tells.
        struct UnansweredOrder: Decodable {
            let shop: String?
            let pattern: String
            let unlessCheckDigit: String?
        }
        struct Shape: Decodable {
            let source: String
            let flags: String
        }
        struct Lookalikes: Decodable {
            let digitForLetter: [String: String]
            let letterForDigit: [String: String]
        }
        let shops: [Shop]
        let storedOrders: [StoredOrder]
        let sheinPackage: Pattern?
        let orderReference: CheckedPattern?
        let unansweredOrders: [UnansweredOrder]?
        let numberWords: String
        let lookalikes: Lookalikes
        let candidates: [Shape]
        let carrierNames: CarrierNames?
        let linkCarriers: [String]?
        let detectionCarriers: [String]?
    }

    /// Each brand's networks, the names that stand for no one carrier, and the names whose carrier the catalog's names
    /// alone don't give, as the shared engine reads them.
    private struct CarrierNames: Decodable {
        let brands: [String: [String]]
        let ambiguous: Set<String>
        let aliases: [String: String]
        /// Each brand's one network in a country, by the country's code.
        let brandNetworks: [String: [String: String]]
        /// The country each English name or short form stands for, by name key, and each two-capital code's.
        let countries: [String: String]
        let regions: [String: String]
        /// The clock of each country that keeps one.
        let countryZones: [String: String]
    }

    private static let readingRules: ReadingRules? = {
        guard let url = Bundle.main.url(forResource: "Reading", withExtension: "json"),
              let data = try? Data(contentsOf: url) else { return nil }
        return try? JSONDecoder().decode(ReadingRules.self, from: data)
    }()

    /// Each shop's order number, tried in turn and read without regard to case: the front door's patterns.
    static let orderNumbers: [(shop: OrderShop, pattern: String)] = readingRules?.shops.map { ($0.shop, $0.pattern) } ?? []

    /// Order numbers as a lookup stores them, without hyphens, which only a parcel no carrier answered for is taken for.
    static let storedOrderNumbers: [(shop: String, pattern: String)] = readingRules?.storedOrders.map { ($0.shop, $0.pattern) } ?? []

    /// Shein's package number as a lookup stores it, which only a parcel no carrier answered for is taken for: Paack
    /// answers some in Spain.
    static let sheinPackagePattern = readingRules?.sheinPackage?.pattern

    /// A shop's order reference as a lookup stores it, which only a parcel no carrier answered for is taken for: 20
    /// digits that start 92, unless the last is the GS1 check digit of the others, as USPS's are.
    private static let orderReference = readingRules?.orderReference

    /// Whether a normalized number has the order reference's shape and not the check digit that leaves it alone
    /// (`isOrderReference` in src/peek/lookup/reading.ts).
    static func isOrderReference(_ normalized: String) -> Bool {
        guard let orderReference, matches(normalized, pattern: orderReference.pattern) else { return false }
        return !(orderReference.unlessCheckDigit.flatMap { checksumPasses($0, normalized) } ?? false)
    }

    /// The order number or reference `unansweredOrders` in `shared/reading.json` finds in a normalized number no carrier
    /// answered for.
    private static func unansweredOrder(_ normalized: String) -> NonTrackingShape? {
        readingRules?.unansweredOrders?.first { rule in
            matches(normalized, pattern: rule.pattern)
                && !(rule.unlessCheckDigit.flatMap { checksumPasses($0, normalized) } ?? false)
        }.map { rule in rule.shop.map { .order(shop: $0) } ?? .orderReference }
    }

    /// The shapes of a number in a text, as the shared engine tries them (`TRACKING_CANDIDATE_PATTERNS`).
    static let candidatePatterns: [(pattern: String, caseInsensitive: Bool)] =
        readingRules?.candidates.map { ($0.source, $0.flags.contains("i")) } ?? []

    /// Words that introduce a tracking number in the app's languages.
    private static let numberWords = readingRules?.numberWords

    /// The names a label can give a carrier by (`carrierNames` in Reading.json).
    private static let carrierNames = readingRules?.carrierNames

    /// Each carrier with detection rules and its place in the shared engine's order (`detectionCarriers` in Reading.json).
    private static let detectionCarrierOrder: [String: Int] = Dictionary(
        (readingRules?.detectionCarriers ?? []).enumerated().map { ($1, $0) }, uniquingKeysWith: { first, _ in first }
    )

    /// The order detection lists the carriers a number fits in, the shared engine's catalog order; a carrier a newer
    /// catalog brought comes after the others, by its id.
    private static func inEngineOrder(_ left: CarrierID, _ right: CarrierID) -> Bool {
        let leftOrder = detectionCarrierOrder[left.rawValue] ?? .max, rightOrder = detectionCarrierOrder[right.rawValue] ?? .max
        return leftOrder != rightOrder ? leftOrder < rightOrder : left.rawValue < right.rawValue
    }

    /// Each carrier with link rules and its place in the shared engine's order (`linkCarriers` in Reading.json).
    private static let linkCarrierOrder: [String: Int] = Dictionary(
        (readingRules?.linkCarriers ?? []).enumerated().map { ($1, $0) }, uniquingKeysWith: { first, _ in first }
    )

    /// A carrier's name as the shared engine looks it up (`key`): accents fold to their letter, and letters of every
    /// script and digits stay, but for Latin letters outside a–z.
    private static func nameKey(_ name: String) -> String {
        let unmarked = removing("\\p{M}", from: name.decomposedStringWithCompatibilityMapping).lowercased()
        return removing("(?![a-z])\\p{Script=Latin}", from: removing("[^\\p{L}0-9]", from: unmarked))
    }

    private static func removing(_ pattern: String, from text: String) -> String {
        expression(pattern)?.stringByReplacingMatches(in: text, range: NSRange(text.startIndex..., in: text), withTemplate: "") ?? text
    }

    /// A word of a carrier's name in a label: "DPD", "Royal", "Colis-Privé".
    private static let nameWordPattern = "\\p{L}[\\p{L}'’&-]{0,19}"

    /// Up to three words of letters that end a text, as they stand before a label: "Your DPD", "DHL Express".
    private static let wordsBeforePattern =
        "(?:^|[^\\p{L}'’&-])(\\p{L}[\\p{L}'’&-]{0,19}(?:[ \\t]+\\p{L}[\\p{L}'’&-]{0,19}){0,2})[ \\t]*$"

    /// A carrier's name standing as its number's label, before a colon or alone on the line above it: "DPD:
    /// 01234567890128", as a shop's order table prints its carrier's column. The number is one unbroken token, so a phone
    /// line printed in groups, "DPD : 0800 …", introduces none.
    private static let namedNumberPattern =
        "(?:(?<![\\p{L}0-9'’&-])(?<name>\(nameWordPattern)(?:[ \\t]+\(nameWordPattern)){0,2}?)[ \\t]*[:：]"
        + "|(?:^|\\n)[ \\t]*(?<alone>\(nameWordPattern)(?:[ \\t]+\(nameWordPattern)){0,2})[ \\t]*\\r?\\n(?:[ \\t]*\\r?\\n)?)[ \\t]*"
        + "(?<number>(?=[A-Z]*[0-9])[A-Z0-9]{8,40})(?![\\p{L}0-9_-]|[./][\\p{L}0-9])"

    /// A line that starts with a carrier's name and ends with a number after a colon, whatever words stand between, as a
    /// marketplace's shipping email prints its delivery option: "FedEx Fulfilled by Example Shop - Standard Shipping:
    /// 123456789012".
    private static let namedLinePattern =
        "(?:^|\\n)[ \\t]*(?<head>\(nameWordPattern)(?:[ \\t]+\(nameWordPattern)){0,2})(?![\\p{L}'’&-])(?<between>[^\\n:：]{0,80}?)"
        + "[ \\t]*[:：][ \\t]*(?<number>(?=[A-Z]*[0-9])[A-Z0-9]{8,40})[ \\t.]*(?=\\r?\\n|$)"

    /// Words that join a number to the carrier named after it (`JOINING_WORDS`): "384756102938 from DHL".
    private static let joiningWords = "from|with|by|via|von|vom|bei|mit|per|durch|par|chez|avec|por|con|da|de|di|du|van|door|bij|met|od|przez|z"

    /// The name a joining word puts after a number.
    private static let namedAfterPattern = "^[ \\t]+(?:\(joiningWords))[ \\t]+(\(nameWordPattern)(?:[ \\t]+\(nameWordPattern)){0,2})"

    /// What parts a number from a carrier's name beside it (`BESIDE_NAME`): "DPD: …", "DPD – …", "DPD …".
    private static let besideNamePattern = "[ \\t]*[:#\(PlainText.longDashes)-][ \\t]*|[ \\t]+"

    /// An entry that is a carrier's name and a number, the name first, apart or glued: "DPD 01234567890128".
    private static let nameThenNumberPattern =
        "^(?:(?<name>\(nameWordPattern)(?:[ \\t]+\(nameWordPattern)){0,2})(?:\(besideNamePattern))(?<number>(?=[A-Z]*[0-9])[A-Z0-9]{8,40})"
        + "|(?<glued>\\p{L}{2,20})(?<gluedNumber>[0-9][A-Z0-9]{7,39}))$"

    /// The number first: "01234567890128DPD", "01234567890128 from DPD". A number glued before a name ends on a digit.
    private static let numberThenNamePattern =
        "^(?:(?<number>(?=[A-Z]*[0-9])[A-Z0-9]{8,40})(?:\(besideNamePattern)(?:(?:\(joiningWords))[ \\t]+)?)"
        + "(?<name>\(nameWordPattern)(?:[ \\t]+\(nameWordPattern)){0,2})"
        + "|(?<gluedNumber>[A-Z0-9]{7,39}[0-9])(?<glued>\\p{L}{2,20}))$"

    /// A postal number printed in groups, which its country's two capitals close: "RR 123 456 785 FR".
    private static let postalGroupsPattern = "^([A-Z]{2}\\s?(?:[0-9]\\s?){8}[0-9]\\s[A-Z]{2})(?!\\S)"

    /// An entry up to the end of the group that holds its last digit.
    private static let upToLastDigitPattern = "^([\\s\\S]*[0-9]\\S*)"

    /// Two words or more, or one in small letters.
    private static let wordsAfterPattern = "^\\s+(?:\\S+\\s+\\S|\\p{Ll}{3,}$)"

    /// Words that start what is said of a number, whatever shape they make with it.
    private static let saidOfNumberPattern = "^\\s+(?:\(joiningWords)|and|on|is|has|was|for|to|in|at|now|und|ist|für|et|est|y|es|i|jest)(?!\\S)"

    /// A national phone number written whole: a 0 and eight to ten more digits.
    private static let wholePhonePattern = "^0[0-9]{8,10}$"

    /// Words that say the number after them is no tracking number: an order's, an invoice's, a customer's or an account's
    /// number, a phone number, or a price.
    private static let notTrackingWordsPattern = "(?<!\\p{L})(?:order|commande|bestell|pedido|ordine|zam[oó]wieni|invoice|"
        + "rechnung|factur|fattura|phone|tel|t[eé]l[eé]phone|telefon|hotline|fax|customer|kunde|client|account|konto|compte|"
        + "iban|vat|tva|tax|steuer|amount|total|price|preis|prix)"

    private static let linkPattern = "https?://[^\\s<>\\\"']+"

    /// A link printed without its scheme: a dotted host, then a slash (`bareTrackingLinks`).
    private static let bareLinkPattern = "(?<![A-Za-z0-9_@./:%-])(?:[A-Za-z0-9-]+\\.)+[A-Za-z]{2,}/[^\\s<>\"']*"
    /// A percent escape, as a link encoded inside another prints its "=" ("%3D") or "/" ("%2F"). The two characters after
    /// the "%" are no part of the number that follows: "%3D" before nine digits reads as WeDo's digit, letter and nine digits.
    private static let percentEscapePattern = "%[0-9A-F]{2}"

    /// Whether a number read out of a link's own text stands in it once its percent escapes are set apart: whole, with no
    /// letter or digit either side, and written in one case (`standsInLink` in src/peek/lookup/reading.ts). A run cut out
    /// of a mailing tool's encoded value, after a tracking word the encoding happened to spell, mixes cases and runs on
    /// from its letters.
    private static func standsInLink(_ link: String, _ number: String) -> Bool {
        guard !number.isEmpty else { return false }
        let plain = blanking(percentEscapePattern, in: link, caseInsensitive: true) as NSString
        var from = 0
        while from < plain.length {
            let found = plain.range(of: number, options: .caseInsensitive, range: NSRange(location: from, length: plain.length - from))
            guard found.location != NSNotFound else { return false }
            let end = NSMaxRange(found)
            let categories = plain.substring(with: found).unicodeScalars.map(\.properties.generalCategory)
            let mixed = categories.contains(.lowercaseLetter) && categories.contains(.uppercaseLetter)
            let whole = !isLetterOrNumber(plain, at: found.location - 1) && !isLetterOrNumber(plain, at: end)
            if whole && !mixed { return true }
            from = found.location + 1
        }
        return false
    }

    /// Whether the UTF-16 unit at `index` is a letter or a number of any script, as `[\p{L}\p{N}]` reads it.
    private static func isLetterOrNumber(_ text: NSString, at index: Int) -> Bool {
        guard index >= 0, index < text.length, let scalar = Unicode.Scalar(text.character(at: index)) else { return false }
        switch scalar.properties.generalCategory {
        case .uppercaseLetter, .lowercaseLetter, .titlecaseLetter, .modifierLetter, .otherLetter,
             .decimalNumber, .letterNumber, .otherNumber: return true
        default: return false
        }
    }

    /// A tax number's label: "BTW: BE0123456789", "VAT No.", "USt-IdNr.:", "NIP", "DIČ", "IČ DPH", "CUI".
    /// Belgium's, Poland's and Slovakia's VAT numbers and some of Czechia's and Romania's are a country's code and ten
    /// digits, the shape of Amazon's tracking numbers, and a business prints its own in the signature of every email it
    /// sends (the scraper's `TAX_LABEL`).
    private static let taxLabelPattern: String = {
        let words = "vat|btw|tva|ust|mwst|uid|nip|di[cč]|i[cč]\\s*dph|cui|cif|nif|iva|moms|mva|alv|[aá]fa|pvm|pvn|ddv|oib|kmkr|tax|tin"
        return "(?<![\\p{L}0-9])(?:\(words))(?:[\\s.\\-/]*(?:\(taxQualifiers))(?!\\p{L}))*[\\s.]*[:#]?\\s*$"
    }()
    private static let taxQualifiers =
        "id|idnr|nr|no|n[°º]|number|nummer|num[eé]ro|n[uú]mero|reg|registration|intracom(?:munautaire)?|code"

    /// A company register's label, which an email's legal footer prints beside the VAT line: "Handelsregister:", "Company
    /// number:", "KvK-nummer", "Org.nr", and a register that names its court or city before the number, "RCS Paris B". A
    /// Swedish company number written with its country's code is the shape of Amazon's numbers too (`REGISTER_LABEL`).
    private static let registerLabelPattern: String = {
        let words = [
            "handelsregister(?:nummer)?", "registernummer", "hr[ab]", "companies\\s+house",
            "company(?:\\s+reg(?:istration|istered|\\.)?)?\\s*(?:number|no|nr|n[°º])", "registered(?:\\s+company)?\\s*(?:number|no|nr)",
            "siren", "siret", "kvk", "kamer\\s+van\\s+koophandel", "organisationsnummer", "organisasjonsnummer", "org\\.?\\s*(?:nr|no)",
            "krs", "regon", "rea", "cvr", "y-tunnus",
        ].joined(separator: "|")
        let placed = "rcs|registre\\s+du\\s+commerce(?:\\s+et\\s+des\\s+soci[eé]t[eé]s)?|registergericht|registro\\s+mercantil"
        return "(?<![\\p{L}0-9])(?:\(words)|(?:\(placed))(?:[\\s,:]+\\p{L}[\\p{L}'’-]*){0,3})"
            + "(?:[\\s.\\-/]*(?:\(taxQualifiers))(?!\\p{L}))*[\\s.,]*[:#]?\\s*$"
    }()

    /// A shop's order label, in the door's languages and a few more: "Order #", "Bestelling", "Bestellnummer:", "N° de
    /// commande :", "número de pedido", "nr zamówienia". A number right after one is the order's, whatever carrier its
    /// shape fits, as DTDC's "N" and eight digits. "Encomenda" is left out: it names a parcel in Brazil (`ORDER_LABEL` in
    /// src/peek/lookup/reading.ts).
    private static let orderLabelPattern =
        "(?<![\\p{L}0-9])(?:(?:\(orderNumberWords))[\\s.]*(?:(?:de|du|del|do|da|di|of)\\s+|d['’]\\s*)?)?(?:\(orderWords))" +
        "(?:s?(?:nummer|nr|numero|szám))?(?:[\\s.\\-/]*(?:\(orderNumberWords))(?![\\p{L}]))*[\\s.]*[:#]?\\s*$"
    private static let orderWords =
        "orders?|ordre|bestellung|bestelling|bestell|bestel|best[äa]llning|bestilling|auftrag|commande|ordine|pedido|orden|" +
        "zam[óo]wieni[ae]|objedn[áa]vk[ay]|tilaus|rendel[ée]s|comand[aă]|заказа?"
    private static let orderNumberWords =
        "numbers?|no|nr|nummer|numero|num[ée]ro|n[úu]mero|numer|n[°º]|n\\.?º|id|ref|reference|č|номер|szám"

    /// A tracking number's label that names the order it is for: "Tracking number for your order:", "Numéro de suivi de votre
    /// commande :", "Die Sendungsnummer Ihrer Bestellung lautet". The number after it is the parcel's. The order's own number
    /// may follow its word instead ("Tracking number for order 12345: …"), or a second label ("Tracking code and order:"),
    /// and both stay as written (`TRACKING_LABEL_OF_ORDER` in src/peek/lookup/reading.ts).
    private static let trackingLabelOfOrderPattern: String = {
        let words = [
            "track(?:ing)?[\\s-]*(?:numbers?|no\\.?|nr\\.?|codes?|id)",
            "(?:sendungs(?:verfolgungs)?|tracking|zendings?|track\\s*(?:&|and|en)\\s*trace)[\\s-]*(?:nummer|nr\\.?|code)",
            "(?:num[ée]ro|n[°º]|code)\\s+de\\s+suivi",
            "(?:n[úu]mero|c[óo]digo|n[°º])\\s+de\\s+(?:seguimiento|rastreo|gu[íi]a|env[íi]o|rastreio|rastreamento|seguimento)",
            "(?:numero|codice)\\s+(?:di\\s+)?(?:tracciamento|tracking|spedizione)",
            "numer\\s+(?:śledzenia|przesyłki)",
            "трек(?:инг)?[\\s-]?(?:номер|код)", "номер\\s+(?:для\\s+)?отслеживания",
        ].joined(separator: "|")
        return "(?<![\\p{L}0-9])(\(words))" +
            "(?:\\s+(?!(?:and|or|und|oder|et|ou|y|o|e|i|en|lub|и|или|\(orderNumberWords))(?!\\p{L}))\\p{L}{1,10}){0,3}\\s+(?:\\p{L}{1,4}['’])?" +
            "(?:\(orderWords))(?=\\s*[:：]|\\s+(?:is|est|es|ist|lautet|è|é|jest)\\s)"
    }()

    /// A line whose tracking number's label no longer names its order.
    private static func withoutLabelsOrder(_ line: String) -> String {
        replacing(trackingLabelOfOrderPattern, in: line, with: "$1", caseInsensitive: true)
    }

    /// Whether the number starting at UTF-16 offset `index` of a text follows a tax number's or a company register's label on its line.
    private static func followsTaxLabel(_ text: String, at index: Int) -> Bool {
        let text = text as NSString
        let newline = text.range(of: "\n", options: .backwards, range: NSRange(location: 0, length: index))
        let start = max(newline.location == NSNotFound ? 0 : newline.location + 1, index - 48)
        let before = text.substring(with: NSRange(location: start, length: index - start))
        return matches(before, pattern: taxLabelPattern, caseInsensitive: true) || matches(before, pattern: registerLabelPattern, caseInsensitive: true)
    }

    /// A phone's label: "Tel.:", "Telefon", "Fon", "Fax", "Mobil", or an address footer's one letter, "T:", "F." or "M:",
    /// with a country's code after it if any ("+49 (0)"). A number right after one is the phone's, whatever courier's shape
    /// its digits fit, as NACEX's four digits, a slash and eight, which is how Germany writes an area code and a number
    /// (`PHONE_LABEL` in src/peek/lookup/reading.ts).
    private static let phoneLabelPattern =
        "(?<![\\p{L}0-9])(?:(?:t[eé]l(?:[eé]fono|[eé]phone|efon[eo]?|efoon)?|phone|fon|fax|hotline|mobile?|handy|whatsapp)\\s*[.:]{0,2}|" +
        "[tfm]\\s*[.:]{1,2})\\s*(?:\\+[0-9\\s()]*)?$"

    /// Whether the number starting at UTF-16 offset `index` of a line follows an order's label on it.
    private static func followsOrderLabel(_ line: String, at index: Int) -> Bool {
        matches(before(index, in: line, length: 48), pattern: orderLabelPattern, caseInsensitive: true)
    }

    /// The `length` UTF-16 units of a line before `index`, or as many as there are.
    private static func before(_ index: Int, in line: String, length: Int) -> String {
        let start = max(0, index - length)
        return (line as NSString).substring(with: NSRange(location: start, length: index - start))
    }

    /// Whether the number starting at UTF-16 offset `index` of a line is another number's, by the label before it: a tax
    /// number's, an order's or a phone's.
    private static func followsOtherLabel(_ line: String, at index: Int) -> Bool {
        followsTaxLabel(line, at: index) || followsOrderLabel(line, at: index) ||
            matches(before(index, in: line, length: 32), pattern: phoneLabelPattern, caseInsensitive: true)
    }

    /// Whether a number's check digit adds up for the one carrier its shape names: hardly any shop's own number passes.
    private func checkDigitProves(_ number: String) -> Bool {
        let match = detect(number)
        return match.confidence == .high && checksumRule(match, carrier: match.carrier, number: Self.normalize(number)) != nil
    }

    /// Each country's IBAN length (ISO 13616), for the countries whose shops and carriers print one.
    private static let ibanLengths: [String: Int] = [
        "AD": 24, "AT": 20, "BE": 16, "BG": 22, "CH": 21, "CY": 28, "CZ": 24, "DE": 22, "DK": 18, "EE": 20,
        "ES": 24, "FI": 18, "FO": 18, "FR": 27, "GB": 22, "GI": 23, "GL": 18, "GR": 27, "HR": 21, "HU": 28,
        "IE": 22, "IS": 26, "IT": 27, "LI": 21, "LT": 20, "LU": 20, "LV": 21, "MC": 27, "MT": 31, "NL": 18,
        "NO": 15, "PL": 28, "PT": 25, "RO": 24, "SE": 24, "SI": 19, "SK": 24, "SM": 27,
    ]

    /// An IBAN's check digits hold when, its first four characters moved to its end and its letters read as 10 to 35, 97
    /// leaves 1. `iban` holds the UTF-16 units of capitals and digits.
    private static func ibanChecks(_ iban: [UInt16]) -> Bool {
        var rest = 0
        for unit in iban.dropFirst(4) + iban.prefix(4) {
            let value = unit >= 65 ? Int(unit) - 55 : Int(unit) - 48
            rest = (value > 9 ? rest * 100 + value : rest * 10 + value) % 97
        }
        return rest == 1
    }

    /// A line without its bank account numbers, each set apart by as many spaces (`withoutBankAccounts` in
    /// src/peek/lookup/reading.ts). An IBAN printed in groups of four ("BE68 5390 0754 7034") starts with a country, two
    /// digits and ten more, which is the shape of Amazon's numbers, and a shop's footer prints one after its bank's name,
    /// which is no label the readers know. Only an IBAN as long as its country's, whose check digits hold, is set apart.
    private static func withoutBankAccounts(_ line: String) -> String {
        let units = Array(line.utf16)
        func ibanUnit(_ unit: UInt16) -> Bool { (65...90).contains(unit) || (48...57).contains(unit) }
        var out = units
        // Where an IBAN may start: a country's two letters and two digits, after no letter, digit or underscore.
        for start in hits(in: line, pattern: "(?<![A-Za-z0-9_])[A-Z]{2}[0-9]{2}") {
            guard let length = ibanLengths[String(start.text.prefix(2))] else { continue }
            var index = start.range.location
            var taken: [UInt16] = []
            while index < units.count, taken.count < length {
                let unit = units[index]
                if ibanUnit(unit) {
                    taken.append(unit)
                } else if unit != 32 || taken.count % 4 != 0 || !(index + 1 < units.count && ibanUnit(units[index + 1])) {
                    // Only one space between groups of four.
                    break
                }
                index += 1
            }
            let ends = index >= units.count || !(ibanUnit(units[index]) || (97...122).contains(units[index]))
            if taken.count == length, ends, ibanChecks(taken) {
                for position in start.range.location..<index { out[position] = 32 }
            }
        }
        return String(decoding: out, as: UTF16.self)
    }

    /// The two-letter codes a US address writes before its ZIP code: the states, DC, the territories and military mail.
    private static let usStates = "AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK"
        + "|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC|PR|VI|GU|AS|MP|AA|AE|AP"

    /// A US address's state and ZIP+4 ("Springfield, IL 62704-1234 US"): with the country after it, its letters and nine
    /// digits read as a UPU number whenever the ninth digit happens to be the check digit (`US_STATE_ZIP` in
    /// src/peek/lookup/reading.ts).
    private static let usStateZipPattern = "(?<![\\p{L}\\p{N}])(?:\(usStates))[ \\t]+[0-9]{5}-[0-9]{4}(?![\\p{L}\\p{N}-])"

    /// A line without its bank accounts (`withoutBankAccounts`) and US states with their ZIP+4, no part of a parcel's number.
    private static func withoutAccounts(_ line: String) -> String {
        blanking(usStateZipPattern, in: withoutBankAccounts(line))
    }

    /// An underscore at a word's edge, as a mail app's plain text marks a link's words ("_1234567890[https://…]") or
    /// italics ("_Sendungsnummer:_"): no part of the number it touches. One inside a word ("VIR_TR") stays
    /// (`EDGE_UNDERSCORE` in src/peek/lookup/reading.ts).
    private static let edgeUnderscorePattern =
        "(?<![\\p{L}\\p{N}_])_+(?=[\\p{L}\\p{N}])|(?<=[\\p{L}\\p{N}])_+(?![\\p{L}\\p{N}_])"

    /// A shipping date's label and its eight digits: some of its words also introduce a parcel's number (`SHIPPING_DATE` in
    /// src/peek/lookup/reading.ts).
    private static let shippingDatePattern =
        "\\b(?:date\\s+d['’]envoi|fecha\\s+de\\s+env[ií]o|shipping\\s+date|ship\\s+date)\\s*[:：-]?\\s*[0-9]{8}\\b"

    /// A line's words, as the shared reader reads them: without its links, the underscores that mark its words' edges, the
    /// order a tracking number's label names, its accounts (`withoutAccounts`) and its shipping date.
    private static func lineWords(_ line: String) -> String {
        let words = blanking(edgeUnderscorePattern, in: blanking(linkPattern, in: line, caseInsensitive: true))
        return blanking(shippingDatePattern, in: withoutAccounts(withoutLabelsOrder(words)), caseInsensitive: true)
    }

    /// A date that opens a candidate, or is all of it: "2026-09-30 23" of "2026-09-30 23:59" (`OPENING_DATE` in
    /// src/peek/lookup/reading.ts).
    private static let openingDatePattern =
        "^(?:[0-9]{1,2}([./-])[0-9]{1,2}\\1[0-9]{4}|[0-9]{4}([./-])[0-9]{1,2}\\2[0-9]{1,2})(?=\\s|$)"

    /// A host name, which a link's words may put after a tracking word ("clicktracking-ab1.email-example.com", a mailing
    /// tool's click domain): names joined by dots, the last of letters alone. A carrier's number written with dots ends in
    /// digits or in a country after them (`HOST_NAME` in src/peek/lookup/reading.ts).
    private static func isHostName(_ number: String) -> Bool {
        matches(number, pattern: "^(?:[a-z0-9-]+\\.)+[a-z]{2,}$", caseInsensitive: true)
    }

    /// Letters a scanner or a tired eye reads where a label prints a digit, and the other way around.
    private static let digitForLetter = characters(readingRules?.lookalikes.digitForLetter)
    private static let letterForDigit = characters(readingRules?.lookalikes.letterForDigit)

    private static func characters(_ map: [String: String]?) -> [Character: Character] {
        (map ?? [:]).reduce(into: [:]) { characters, pair in
            if let key = pair.key.first, let value = pair.value.first { characters[key] = value }
        }
    }

    /// A postal number (2 letters, 9 digits, 2 letters) whose check digit doesn't add up, as the front door
    /// reads it (`checkDigitTrouble` in src/peek/lookup/reading.ts). A letter standing where a digit belongs
    /// has one likely correction; a wrong digit has many, each as likely as the next, so none is offered.
    /// Carriers that reuse the shape without the check digit exist, so this is a question, never a refusal.
    func checkDigitTrouble(_ number: String) -> CheckDigitTrouble? {
        let value = Self.normalize(number)
        guard Self.matches(value, pattern: "^[A-Z0-9]{13}$"), !Self.isValidS10(value), detect(value).confidence != .high
        else { return nil }
        var postal = ""
        for (index, character) in value.enumerated() {
            let digit = character.isASCII && character.isNumber
            let read = (2...10).contains(index)
                ? (digit ? character : Self.digitForLetter[character])
                : (digit ? Self.letterForDigit[character] : character)
            guard let read else { return nil }
            postal.append(read)
        }
        if postal == value { return CheckDigitTrouble(suggestion: nil) }
        return Self.isValidS10(postal) ? CheckDigitTrouble(suggestion: postal) : nil
    }

    /// The shop whose order number a text holds.
    static func orderShop(in text: String) -> OrderShop? {
        orderNumbers.first { matches(text, pattern: $0.pattern, caseInsensitive: true) }?.shop
    }

    /// Whether a normalized number no carrier answered for looks like a shop's order number, Shein's package number,
    /// an order reference no shop is named for or a shipping container's, starts like one carrier's numbers with one
    /// character too few or too many, or a post's with one digit, or is shorter than tracking numbers are: the parcel
    /// says so instead of waiting for a carrier.
    static func nonTrackingShape(_ normalized: String, catalog: CarrierCatalog = .shared) -> NonTrackingShape? {
        if let shop = orderShop(in: normalized)?.rawValue
            ?? storedOrderNumbers.first(where: { matches(normalized, pattern: $0.pattern) })?.shop {
            return .order(shop: shop)
        }
        if let pattern = sheinPackagePattern, matches(normalized, pattern: pattern) { return .sheinPackage }
        if isOrderReference(normalized) { return .orderReference }
        if isContainerNumber(normalized) { return .container }
        if let mistyped = catalog.mistypedNumber(normalized) {
            return .mistyped(carrier: mistyped.carrier, change: mistyped.change, postal: mistyped.postal,
                             suggestion: mistyped.suggestion)
        }
        return normalized.count < 8 ? .short : nil
    }

    /// What a parcel's own note says of a number no carrier answered for: `nonTrackingShape`'s, or a shop's order number
    /// by a shape that keeps no text's number from being looked up, as some carriers' numbers fit it too
    /// (`unansweredShape` in src/peek/lookup/reading.ts).
    static func unansweredShape(_ normalized: String, catalog: CarrierCatalog = .shared) -> NonTrackingShape? {
        unansweredOrder(normalized) ?? nonTrackingShape(normalized, catalog: catalog)
    }

    /// A character, digit or class of a detection rule, taken once or a set number of times.
    private static let rulePart = #"(?:\\d|\[[^\]\\]+\]|[A-Z0-9])(?:\{\d+\})?"#

    /// A high-confidence detection rule of one length, written as such parts (`^1Z[A-Z0-9]{16}$`), and at most
    /// leaving out some numbers of that length (`^JTDE(?!\d{2}00)\d{12}$`). A rule of several lengths, with a
    /// lookahead that sets the length or with alternatives doesn't say how long its carrier's numbers are.
    private static let oneLengthRule = #"^\^(?:"# + rulePart + #"|\(\?!(?:"# + rulePart + #")+\))+\$$"#

    /// A detection pattern that is a bare run of digits, perhaps behind lookaheads that only rule out some
    /// prefixes, as FedEx's fifteen digits rule out 8880: only its check digit points to its carrier.
    private static let bareDigitsRule = #"^\^(?:\(\?![^()]*\))*(?:\\d|\[0-9\])\{\d+\}\$$"#

    /// The characters a rule of one length spells out at its start, at least two and one of them a letter, so that
    /// a number starting with them is most likely that carrier's; nil for any other rule.
    private static func spelledStart(_ pattern: String) -> String? {
        guard matches(pattern, pattern: oneLengthRule) else { return nil }
        var start = String(pattern.dropFirst().prefix { $0.isASCII && ($0.isUppercase || $0.isNumber) })
        // A character a count follows is not spelled once.
        if !start.isEmpty, pattern.dropFirst(start.count + 1).first == "{" { start.removeLast() }
        return start.count >= 2 && start.contains(where: \.isLetter) ? start : nil
    }

    private static let numberCharacters = Array("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ")

    /// Whether leaving out one character after the rule's start, or adding one, makes the number fit the rule.
    private static func oneCharacterOff(_ number: String, start: String, pattern: String) -> NonTrackingShape.Change? {
        guard number.hasPrefix(start), !matches(number, pattern: pattern) else { return nil }
        let characters = Array(number)
        for index in start.count...characters.count {
            let before = String(characters[..<index])
            let after = String(characters[index...])
            if !after.isEmpty, matches(before + after.dropFirst(), pattern: pattern) { return .extra }
            if numberCharacters.contains(where: { matches(before + String($0) + after, pattern: pattern) }) { return .missing }
        }
        return nil
    }

    /// The international postal shape (S10) with a digit too few or too many: two letters, 8 or 10 digits, two letters.
    private static let postalDigitOffShape = #"^[A-Z]{2}(?:\d{8}|\d{10})[A-Z]{2}$"#

    /// The post a number is one digit off the international postal shape of: two letters, eight digits and a check
    /// digit, two letters. Each reading with a digit put back, or taken out, whose check digit adds up is that one
    /// post's (`postalDigitOff` in src/peek/lookup/reading.ts).
    private func postalDigitOff(_ normalized: String) -> (carrier: CarrierID, change: NonTrackingShape.Change)? {
        guard Self.matches(normalized, pattern: Self.postalDigitOffShape) else { return nil }
        let characters = Array(normalized)
        let start = String(characters.prefix(2))
        let end = String(characters.suffix(2))
        let digits = Array(characters.dropFirst(2).dropLast(2))
        let change: NonTrackingShape.Change = digits.count == 8 ? .missing : .extra
        var readings: [String] = []
        for index in 0...digits.count {
            let before = String(digits[..<index])
            let after = String(digits[index...])
            if change == .missing {
                readings += "0123456789".map { before + String($0) + after }
            } else if !after.isEmpty {
                readings.append(before + after.dropFirst())
            }
        }
        let posts = Set(readings.map { start + $0 + end }.filter(Self.isValidS10).map { reading -> CarrierID in
            let match = detect(reading)
            return match.confidence == .high ? match.carrier : .unknown
        })
        guard posts.count == 1, let post = posts.first, post != .unknown, post != .internationalPost else { return nil }
        return (post, change)
    }

    /// The rule that decided detection's answer for one of its carriers, when that rule checked a check digit: the
    /// first of the rules that could have decided, when they all name one checksum (`checksumRule` in
    /// src/lib/doubledDigit.ts).
    private func checksumRule(_ match: CarrierMatch, carrier: CarrierID, number: String) -> CarrierDefinition.DetectionRule? {
        let fitting = (definitions[carrier]?.detectionRules ?? []).filter { rule in
            Self.matches(number, pattern: rule.pattern) && rule.rawPattern.map { Self.matches(number, pattern: $0) } != false
        }
        let deciding = match.confidence == .high ? fitting.filter { $0.confidence == "high" } : fitting
        guard let first = deciding.first, let checksum = first.checksum,
              deciding.allSatisfy({ $0.checksum == checksum }) else { return nil }
        return first
    }

    /// The numbers left by taking out one digit of two identical neighbours, each once: what a digit typed twice was.
    static func doubledDigitReadings(_ number: String) -> [String] {
        let characters = Array(number)
        var readings: [String] = []
        for index in characters.indices.dropLast() where characters[index].isASCII && characters[index].isNumber
            && characters[index] == characters[index + 1] {
            var reading = characters
            reading.remove(at: index)
            let read = String(reading)
            if !readings.contains(read) { readings.append(read) }
        }
        return readings
    }

    /// Check digits the posts' international numbers (S10) and those starting with their serial carry: the ones
    /// looked up with what read as a digit typed twice were right as typed.
    private static let postalChecksums: Set<String> = ["s10", "s10-serial"]

    /// The carrier's number with one of two identical neighbouring digits left out, when that is the one such reading
    /// whose check digit adds up for it: a digit typed twice. None for a carrier whose numbers have no check digit, nor
    /// for S10 numbers (`undoubled` in src/peek/lookup/reading.ts).
    private func undoubled(_ normalized: String, carrier: CarrierID) -> String? {
        let readings = Self.doubledDigitReadings(normalized).filter { reading in
            let match = detect(reading)
            guard match.confidence == .high, match.carrier == carrier,
                  let rule = checksumRule(match, carrier: carrier, number: reading),
                  let checksum = rule.checksum else { return false }
            return rule.confidence == "high" && !Self.postalChecksums.contains(checksum)
        }
        return readings.count == 1 ? readings[0] : nil
    }

    /// A number that starts like one carrier's numbers but is one character short of their length or one over it,
    /// or is one digit off a post's international shape (`postal`): it may be mistyped. Only when no high-confidence
    /// rule takes the number as it is, and the rules it is one character off are one carrier's. One over, it names
    /// the number a digit typed twice would have been, when its check digit says so (`mistypedNumber` in
    /// src/peek/lookup/reading.ts).
    func mistypedNumber(
        _ normalized: String
    ) -> (carrier: CarrierID, change: NonTrackingShape.Change, postal: Bool, suggestion: String?)? {
        guard detect(normalized).confidence != .high else { return nil }
        var found: [(carrier: CarrierID, change: NonTrackingShape.Change)] = []
        for (carrier, definition) in definitions {
            for rule in definition.detectionRules where rule.confidence == "high" && rule.rawPattern == nil {
                guard let start = Self.spelledStart(rule.pattern),
                      let change = Self.oneCharacterOff(normalized, start: start, pattern: rule.pattern) else { continue }
                found.append((carrier, change))
            }
        }
        guard let first = found.first else {
            return postalDigitOff(normalized).map { ($0.carrier, $0.change, true, nil) }
        }
        guard found.allSatisfy({ $0.carrier == first.carrier }) else { return nil }
        let suggestion = first.change == .extra ? undoubled(normalized, carrier: first.carrier) : nil
        return (first.carrier, first.change, false, suggestion)
    }

    /// ISO 6346's letter values: 10 for A and up from there, leaving out 11, 22 and 33.
    private static let containerLetterValues = (10...38).filter { $0 % 11 != 0 }

    /// Whether a normalized number is a shipping container's (ISO 6346): its owner's three letters, U for a freight
    /// container, six digits and a check digit that adds up. No carrier issues one for a parcel.
    static func isContainerNumber(_ normalized: String) -> Bool {
        guard matches(normalized, pattern: "^[A-Z]{3}U[0-9]{7}$") else { return false }
        let values = normalized.unicodeScalars.map { Int($0.value) }
        var sum = 0
        for index in 0..<10 {
            sum += (index < 4 ? containerLetterValues[values[index] - 65] : values[index] - 48) << index
        }
        return sum % 11 % 10 == values[10] - 48
    }

    /// The text without its order numbers, so that no part of one is read as a tracking number.
    private static func withoutOrders(_ text: String) -> String {
        orderNumbers.reduce(text) { rest, order in blanking(order.pattern, in: rest, caseInsensitive: true) }
    }

    /// A percent escape however often its link was encoded again inside another one: "%3D", "%253D".
    private static let nestedEscapePattern = "%(?:25)*[0-9A-F]{2}"

    /// Whether a number read out of a text or a link is only a part of a shop's order number there (`partOfOrder` in
    /// src/peek/lookup/reading.ts): a carrier's shape claims the 14 digits of some of Amazon's "402-0000000-0000000" and
    /// "D01-0000000-0000000" for certain.
    private static func isPartOfOrder(_ number: String, in text: String) -> Bool {
        let part = normalize(number), plain = blanking(nestedEscapePattern, in: text, caseInsensitive: true)
        return orderNumbers.contains { order in
            matches(in: plain, pattern: order.pattern, caseInsensitive: true).contains { written in
                // A pattern takes the character before the number too, a link's "=" for one.
                let whole = normalize(replacing("^[^A-Za-z0-9]", in: written, with: "", caseInsensitive: false))
                return whole.count > part.count && whole.contains(part)
            }
        }
    }

    /// The text with a space for each match of the pattern.
    private static func blanking(_ pattern: String, in text: String, caseInsensitive: Bool = false) -> String {
        replacing(pattern, in: text, with: " ", caseInsensitive: caseInsensitive)
    }

    /// The text with the template in place of each match of the pattern.
    private static func replacing(_ pattern: String, in text: String, with template: String, caseInsensitive: Bool) -> String {
        expression(pattern, caseInsensitive: caseInsensitive)?.stringByReplacingMatches(
            in: text,
            range: NSRange(text.startIndex..., in: text),
            withTemplate: template
        ) ?? text
    }

    static func format(_ raw: String, carrier: CarrierID? = nil) -> String {
        let value = normalize(raw)
        if carrier == .postlogistics {
            let printed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
            if matches(printed, pattern: "^[0-9]{11}$") {
                return "\(printed.prefix(8))-\(printed.suffix(3))"
            }
            return printed
        }
        if matches(value, pattern: "^99990\\d{8}$") {
            return "\(value.prefix(3)).\(value.dropFirst(3).prefix(2)).\(value.dropFirst(5))"
        }
        if matches(value, pattern: "^\\d{18}$") {
            return "\(value.prefix(2)).\(value.dropFirst(2).prefix(2)).\(value.dropFirst(4).prefix(6)).\(value.dropFirst(10))"
        }
        return value
    }

    /// The rule's check, as the shared engine runs it; nil for an id this build does not know,
    /// which a newer downloaded catalog can name. Detection then keeps the rule's carrier as a
    /// low-confidence candidate that is never preferred.
    static func checksumPasses(_ checksum: String, _ number: String) -> Bool? {
        switch checksum {
        case "mondial-relay": isValidMondialRelayBarcode(number)
        case "mondial-relay-head": isMondialRelayBarcodeHead(number)
        case "s10": isValidS10(number)
        case "hermes": isValidHermesParcelNumber(number)
        case "gls": isValidGlsParcelNumber(number)
        case "dhl-express": isValidDhlExpressWaybill(number)
        case "tnt": isValidTntConsignmentNumber(number)
        case "poczta-polska": isValidPocztaPolskaBarcode(number)
        case "correos-spain": isValidCorreosSpainCheckLetter(number)
        case "dpd": isValidDpdParcelNumber(number)
        case "usps": isValidUspsPackageBarcode(number)
        case "sscc": isValidSscc(number)
        case "ups": isValidUpsTrackingNumber(number)
        case "colissimo": isValidColissimoParcelNumber(number)
        case "ukrposhta": isValidUkrposhtaBarcode(number)
        case "evri": isValidEvriParcelNumber(number)
        case "mod7": hasMod7CheckDigit(number)
        case "gs1": hasGs1CheckDigit(number)
        case "ontrac": isValidOnTracTrackingNumber(number)
        case "luhn": hasLuhnCheckDigit(number)
        case "fedex": isValidFedExTrackingNumber(number)
        case "sf-express": isValidSfExpressWaybill(number)
        case "fedex-ground-96": isValidFedExGround96Barcode(number)
        case "fedex-1d": isValidFedEx1DBarcode(number)
        case "identcode": isValidDhlIdentcode(number)
        case "fedex-ground-economy": isValidFedExGroundEconomyNumber(number)
        case "pos-laju": isValidPosLajuConsignment(number)
        case "air-waybill": isValidAirWaybill(number)
        case "saia": isValidSaiaPro(number)
        case "rl-carriers": isValidRlCarriersPro(number)
        case "magyar-posta": isValidMagyarPostaNumber(number)
        case "poste-italiane": isValidPosteItalianeRegisteredNumber(number)
        case "frankier-id": isValidFrankierId(number)
        case "dhl-ecommerce-pl": isValidDhlEcommercePolandNumber(number)
        case "gs1-digits": hasGs1CheckDigitInDigits(number)
        case "luhn-digits": hasLuhnCheckDigitInDigits(number)
        case "s10-serial": startsWithS10Serial(number)
        case "gofo-europe": isValidGofoEuropeWaybill(number)
        case "j-and-t-de": isValidJAndTGermanyNumber(number)
        case "j-and-t-de-digits": isValidJAndTGermanyDigits(number)
        case "cainiao-hd": isValidCainiaoHdNumber(number)
        case "australia-post": isValidAustraliaPostArticleId(number)
        case "poczta-polska-px": isValidPocztaPolskaPxNumber(number)
        case "chronopost": isValidChronopostParcelNumber(number)
        default: nil
        }
    }

    /// Mod 11 with weights 2 to 7 repeating from the right; a result of 10 or 11 becomes 0.
    private static func mod11CheckDigit(_ digits: ArraySlice<Int>) -> Int {
        let sum = digits.reversed().enumerated().reduce(0) { $0 + $1.element * (2 + $1.offset % 6) }
        let remainder = 11 - sum % 11
        return remainder >= 10 ? 0 : remainder
    }

    /// The barcode's head without its key: brand(2), shipment(8), sequence(2), count(2). Its parcel sequence runs from
    /// one to the count. It has no check digit, so it filters the shape and proves nothing about the carrier.
    static func isMondialRelayBarcodeHead(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{14}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        let sequence = digits[10] * 10 + digits[11]
        return sequence > 0 && sequence <= digits[12] * 10 + digits[13]
    }

    static func isValidMondialRelayBarcode(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{26}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        func check(_ range: Range<Int>) -> Int { mod11CheckDigit(digits[range]) }
        let sequence = digits[10] * 10 + digits[11]
        let count = digits[12] * 10 + digits[13]
        return sequence > 0 && sequence <= count && check(0..<14) == digits[14] && check(15..<25) == digits[25]
    }

    /// Hermes Germany's legacy 14-digit numbers: a modulo-10 check digit weighted 3, 1, 3, … from the left.
    static func isValidHermesParcelNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{14}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        let sum = digits[0..<13].enumerated().reduce(0) { $0 + $1.element * ($1.offset % 2 == 0 ? 3 : 1) }
        return (10 - sum % 10) % 10 == digits[13]
    }

    /// Deutsche Post's Identcode on DHL Paket's 12-digit numbers: a modulo-10 check digit weighted
    /// 4, 9, 4, … from the left.
    static func isValidDhlIdentcode(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{12}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        let sum = digits[0..<11].enumerated().reduce(0) { $0 + $1.element * ($1.offset % 2 == 0 ? 4 : 9) }
        return (10 - sum % 10) % 10 == digits[11]
    }

    /// DHL eCommerce Poland's 11-digit parcel numbers: the Identcode's weights, 4, 9, 4, … from the
    /// left, over ten digits and a modulo-10 check digit.
    static func isValidDhlEcommercePolandNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{11}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        let sum = digits[0..<10].enumerated().reduce(0) { $0 + $1.element * ($1.offset % 2 == 0 ? 4 : 9) }
        return (10 - sum % 10) % 10 == digits[10]
    }

    /// GLS 12-digit parcel numbers: a modulo-10 check digit weighted 3, 1, 3, … from the right, plus one.
    static func isValidGlsParcelNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{12}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        let sum = digits[0..<11].reversed().enumerated().reduce(1) { $0 + $1.element * ($1.offset % 2 == 0 ? 3 : 1) }
        return (10 - sum % 10) % 10 == digits[11]
    }

    /// Ukrposhta's 13-digit domestic barcode ends in the mod 11 check of its first twelve digits.
    static func isValidUkrposhtaBarcode(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{13}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        return mod11CheckDigit(digits[0..<12]) == digits[12]
    }

    /// The number before the last digit, divided by seven, leaves the last digit: Yamato's
    /// 12-digit numbers, and Blue Dart and Aramex 11-digit waybills alike.
    static func hasMod7CheckDigit(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{2,15}$"),
              let serial = Int(value.dropLast()), let check = value.last?.wholeNumberValue else { return false }
        return serial % 7 == check
    }

    /// An air waybill: the airline's three digits, then a serial of seven and its remainder by seven.
    /// The prefix is outside the check.
    static func isValidAirWaybill(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{10}[0-6]$"),
              let serial = Int(value.dropFirst(3).prefix(7)), let check = value.last?.wholeNumberValue else { return false }
        return serial % 7 == check
    }

    /// A twelve-digit Saia PRO: ten digits, a 0, then the remainder of the ten divided by seven.
    /// The check is inferred from public PROs; one with another eleventh digit is not checked.
    static func isValidSaiaPro(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{10}0[0-6]$"),
              let ten = Int(value.prefix(10)), let check = value.last?.wholeNumberValue else { return false }
        return ten % 7 == check
    }

    /// An R+L Carriers PRO: eight digits, then nine less the remainder of the eight divided by nine, which
    /// is never 0. The nine digits together divide by nine.
    static func isValidRlCarriersPro(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{8}[1-9]$"), let pro = Int(value) else { return false }
        return pro % 9 == 0
    }

    /// Magyar Posta's domestic numbers: `P`, a product letter, a three-character customer code,
    /// seven digits and a check digit. The seven digits weigh 3, 1, 3, … from the left; the sum
    /// mod 10 is the last digit, with no complement. The code is outside the check.
    static func isValidMagyarPostaNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^P[A-Z][0-9A-Z]{3}[0-9]{8}$") else { return false }
        let digits = value.dropFirst(5).compactMap(\.wholeNumberValue)
        let sum = digits[0..<7].enumerated().reduce(0) { $0 + $1.element * ($1.offset % 2 == 0 ? 3 : 1) }
        return sum % 10 == digits[7]
    }

    /// Poste Italiane's registered mail: eleven digits and a check digit. Eleven times the sum of
    /// the digits in even places, plus the sum of those in odd places, gives a number whose digit
    /// sum mod 10 is the last digit.
    static func isValidPosteItalianeRegisteredNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{12}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        let sums = digits[0..<11].enumerated().reduce(into: (odd: 0, even: 0)) { sums, item in
            if item.offset % 2 == 0 { sums.odd += item.element } else { sums.even += item.element }
        }
        let digitSum = String(11 * sums.even + sums.odd).compactMap(\.wholeNumberValue).reduce(0, +)
        return digitSum % 10 == digits[11]
    }

    /// Deutsche Post's Frankier-ID: nineteen characters and a hexadecimal check character, the
    /// CRC-4 (polynomial x⁴ + x + 1, from zero) of the nineteen as ASCII bytes, most significant
    /// bit first.
    static func isValidFrankierId(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9A-Z]{19}[0-9A-F]$"), let check = value.last?.hexDigitValue else { return false }
        var crc = 0
        for byte in value.utf8.prefix(19) {
            for bit in (0..<8).reversed() {
                let carry = (crc >> 3) ^ (Int(byte >> UInt8(bit)) & 1)
                crc = (crc << 1) & 0xF
                if carry == 1 { crc ^= 0x3 }
            }
        }
        return crc == check
    }

    /// GS1 mod 10: counted from the check digit, the digits before it weigh 3, 1, 3, …
    static func hasGs1CheckDigit(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{2,}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        let sum = digits.dropLast().reversed().enumerated().reduce(0) { $0 + $1.element * ($1.offset % 2 == 0 ? 3 : 1) }
        return (10 - sum % 10) % 10 == digits[digits.count - 1]
    }

    /// Luhn over every digit, the last one being the check: Purolator's 12-digit PINs.
    static func hasLuhnCheckDigit(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{2,}$") else { return false }
        let sum = value.compactMap(\.wholeNumberValue).reversed().enumerated().reduce(0) { total, item in
            let doubled = item.element * (item.offset % 2 == 0 ? 1 : 2)
            return total + (doubled > 9 ? doubled - 9 : doubled)
        }
        return sum % 10 == 0
    }

    /// The longest run of ASCII digits in the value, the first of them when two are as long.
    private static func longestDigitRun(_ value: String) -> String {
        var longest = ""
        var run = ""
        for scalar in value.unicodeScalars {
            guard ("0"..."9").contains(scalar) else {
                run = ""
                continue
            }
            run.unicodeScalars.append(scalar)
            if run.unicodeScalars.count > longest.unicodeScalars.count { longest = run }
        }
        return longest
    }

    /// GS1 mod 10 over the longest run of digits, for a number that keeps its check digit inside
    /// letters: 4PX's `4PX…CN` and YWE's `YWE…`.
    static func hasGs1CheckDigitInDigits(_ value: String) -> Bool {
        hasGs1CheckDigit(longestDigitRun(value))
    }

    /// Luhn over the longest run of digits: Straightship's `STRCA` numbers.
    static func hasLuhnCheckDigitInDigits(_ value: String) -> Bool {
        hasLuhnCheckDigit(longestDigitRun(value))
    }

    /// FedEx 12-digit numbers: the first eleven digits weigh 3, 1, 7, … from the left, and the
    /// sum mod 11 mod 10 is the last digit.
    static func isValidFedExTrackingNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9]{12}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        let weights = [3, 1, 7]
        let sum = digits[0..<11].enumerated().reduce(0) { $0 + $1.element * weights[$1.offset % 3] }
        return sum % 11 % 10 == digits[11]
    }

    /// FedEx Ground's 22-digit `96` barcode ends in the 15-digit tracking number it carries;
    /// its GS1 mod 10 check covers only those fifteen digits.
    static func isValidFedExGround96Barcode(_ value: String) -> Bool {
        matches(value, pattern: "^96[0-9]{20}$") && hasGs1CheckDigit(String(value.dropFirst(7)))
    }

    /// FedEx Ground Economy's 20-digit number is a USPS package identifier without its `92`
    /// channel; its check digit is the identifier's MOD10, computed with the `92` in front.
    static func isValidFedExGroundEconomyNumber(_ value: String) -> Bool {
        matches(value, pattern: "^[0-9]{20}$") && hasGs1CheckDigit("92" + value)
    }

    /// FedEx's 34-digit barcode carries a 12-digit FedEx number behind two zeros in positions
    /// 21–34; its own check reduces there to the 12-digit check.
    static func isValidFedEx1DBarcode(_ value: String) -> Bool {
        matches(value, pattern: "^[0-9]{20}00[0-9]{12}$") && isValidFedExTrackingNumber(String(value.suffix(12)))
    }

    /// A digit keeps its value; a letter counts as its ASCII code minus 63, mod 10 (A = 2, …, Z = 7).
    private static func upsCharacterValue(_ character: Character) -> Int {
        character.wholeNumberValue ?? (Int(character.asciiValue ?? 63) - 63) % 10
    }

    /// Weights 1, 2, 1, … from the left, plain products, and ten's complement.
    private static func upsCheckDigit(_ payload: Substring) -> Int {
        let sum = payload.enumerated().reduce(0) { $0 + upsCharacterValue($1.element) * ($1.offset % 2 == 0 ? 1 : 2) }
        return (10 - sum % 10) % 10
    }

    /// UPS `1Z` numbers: fifteen characters and a check digit over those fifteen.
    static func isValidUpsTrackingNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^1Z[0-9A-Z]{15}[0-9]$") else { return false }
        return upsCheckDigit(value.dropFirst(2).prefix(15)) == value.last?.wholeNumberValue
    }

    /// OnTrac's `C` or `D` and fourteen digits: the letter counts as 4 or 5 in the UPS check.
    static func isValidOnTracTrackingNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^[CD][0-9]{14}$") else { return false }
        return upsCheckDigit(value.prefix(14)) == value.last?.wholeNumberValue
    }

    /// Evri 16-character parcel numbers: the first fifteen characters, valued as UPS values
    /// letters, weigh 2, 1, 2, … from the left; the sum mod 10 is the last digit.
    static func isValidEvriParcelNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^[HT][0-9A-Z]{5}[0-9]{10}$") else { return false }
        let sum = value.prefix(15).enumerated().reduce(0) { $0 + upsCharacterValue($1.element) * ($1.offset % 2 == 0 ? 2 : 1) }
        return sum % 10 == value.last?.wholeNumberValue
    }

    /// Colissimo's two-character product code, ten digits and their GS1 key.
    static func isValidColissimoParcelNumber(_ value: String) -> Bool {
        matches(value, pattern: "^[0-9A-Z]{2}[0-9]{11}$") && hasGs1CheckDigit(String(value.dropFirst(2)))
    }

    /// SF Express waybills: after the three-digit area code, the serial weighs 1, 3, 5, … from the
    /// right; each product adds its tens and units, and the last digit tops the sum up to a
    /// multiple of ten.
    static func isValidSfExpressWaybill(_ value: String) -> Bool {
        guard matches(value, pattern: "^(?:[0-9]{12}|SF[0-9]{13})$") else { return false }
        let digits = (value.hasPrefix("SF") ? value.dropFirst(2) : Substring(value)).compactMap(\.wholeNumberValue)
        let sum = digits[3..<(digits.count - 1)].reversed().enumerated().reduce(0) { total, item in
            let product = item.element * (2 * item.offset + 1)
            return total + product / 10 + product % 10
        }
        return (10 - sum % 10) % 10 == digits[digits.count - 1]
    }

    /// An SSCC behind its GS1 application identifier `00`. Shippers issue SSCCs, so a valid
    /// one names no carrier.
    static func isValidSscc(_ value: String) -> Bool {
        matches(value, pattern: "^00[0-9]{18}$") && hasGs1CheckDigit(value)
    }

    static func isValidDhlExpressWaybill(_ value: String) -> Bool {
        guard value.count == 10, matches(value, pattern: "^[0-9]{10}$"),
              let serial = Int(value.prefix(9)), let check = value.last?.wholeNumberValue else { return false }
        return serial % 7 == check
    }

    static func isValidTntConsignmentNumber(_ value: String) -> Bool {
        guard value.count == 9, matches(value, pattern: "^[0-9]{9}$"),
              let serial = Int(value.prefix(8)), let check = value.last?.wholeNumberValue else { return false }
        if serial % 7 == check { return true }
        let digits = value.compactMap(\.wholeNumberValue)
        let weights = [8, 6, 4, 2, 3, 5, 9, 7]
        let sum = weights.enumerated().reduce(0) { $0 + digits[$1.offset] * $1.element }
        let digit = 11 - sum % 11
        return (digit == 11 ? 5 : digit == 10 ? 0 : digit) == check
    }

    static func isValidPocztaPolskaBarcode(_ value: String) -> Bool {
        guard value.count == 20, matches(value, pattern: "^[0-9]{20}$") else { return false }
        let digits = value.compactMap(\.wholeNumberValue)
        let sum = digits[0..<19].enumerated().reduce(0) { $0 + $1.element * ($1.offset % 2 == 0 ? 3 : 1) }
        return (10 - sum % 10) % 10 == digits[19]
    }

    /// Correos parcel and expedition codes: the summed character codes before the last letter pick it from the tax-id letter table.
    static func isValidCorreosSpainCheckLetter(_ value: String) -> Bool {
        let letters = Array("TRWAGMYFPDXBNJZSQVHLCKE")
        guard value.count > 1, let last = value.last else { return false }
        let sum = value.dropLast().unicodeScalars.reduce(0) { $0 + Int($1.value) }
        return letters[sum % letters.count] == last
    }

    /// DPD parcel labels: fourteen digits and the ISO/IEC 7064 MOD 37,36 check character printed after them.
    static func isValidDpdParcelNumber(_ value: String) -> Bool {
        value.count == 15 && matches(value, pattern: "^[0-9]{14}[0-9A-Z]$") && hasMod3736CheckCharacter(value)
    }

    /// Chronopost's own fifteen characters, printed in the same layout: two letters in the place of a DPD number's first
    /// two digits, twelve digits, and the check character over all fourteen.
    static func isValidChronopostParcelNumber(_ value: String) -> Bool {
        value.count == 15 && matches(value, pattern: "^[A-Z]{2}[0-9]{12}[0-9A-Z]$") && hasMod3736CheckCharacter(value)
    }

    /// ISO/IEC 7064 MOD 37,36 over the capitals and digits before the last character.
    private static func hasMod3736CheckCharacter(_ value: String) -> Bool {
        let alphabet = Array("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ")
        var remainder = 36
        for character in value.dropLast() {
            guard let place = alphabet.firstIndex(of: character) else { return false }
            remainder += place
            if remainder > 36 { remainder -= 36 }
            remainder *= 2
            if remainder > 36 { remainder -= 37 }
        }
        return alphabet[(37 - remainder) % 36] == value.last
    }

    /// The ninth of nine digits checks the first eight: weights 8, 6, 4, 2, 3, 5, 9, 7, then
    /// 11 minus the sum mod 11, where 10 becomes 0 and 11 becomes 5.
    private static func hasS10CheckDigit(_ digits: Substring) -> Bool {
        let values = digits.compactMap(\.wholeNumberValue)
        guard values.count == 9 else { return false }
        let weights = [8, 6, 4, 2, 3, 5, 9, 7]
        let sum = weights.enumerated().reduce(0) { $0 + values[$1.offset] * $1.element }
        let rawCheck = 11 - sum % 11
        let expected = rawCheck == 10 ? 0 : (rawCheck == 11 ? 5 : rawCheck)
        return values[8] == expected
    }

    static func isValidS10(_ raw: String) -> Bool {
        let value = normalize(raw)
        guard matches(value, pattern: "^[A-Z]{2}[0-9]{9}[A-Z]{2}$") else { return false }
        return hasS10CheckDigit(value.dropFirst(2).prefix(9))
    }

    /// A Pos Laju consignment: three letters, nine digits and MY. The ninth digit is the S10
    /// check digit of the eight before it; the extra letter is outside the check.
    static func isValidPosLajuConsignment(_ value: String) -> Bool {
        matches(value, pattern: "^[A-Z]{3}[0-9]{9}MY$") && hasS10CheckDigit(value.dropFirst(3).prefix(9))
    }

    /// S10's way to close a weighted sum: 11 minus the sum mod 11, where 10 is written 0 and 11 is written 5.
    private static func s10Closing(_ sum: Int) -> Int {
        let digit = 11 - sum % 11
        return digit == 10 ? 0 : (digit == 11 ? 5 : digit)
    }

    /// The nine digits after the leading letters are an S10 serial, eight digits and their check
    /// digit: China Post's `ZA`, `ZC` and `ZS` numbers, which add two digits, and Pengyou's `ZXA…PY`.
    static func startsWithS10Serial(_ value: String) -> Bool {
        let serial = value.unicodeScalars.drop(while: { ("A"..."Z").contains($0) }).prefix(9)
        guard serial.count == 9, serial.allSatisfy({ ("0"..."9").contains($0) }) else { return false }
        return hasS10CheckDigit(Substring(serial))
    }

    /// GOFO's European waybills: GF, a country and fourteen digits. The second, fourth, … twelfth
    /// digits from the left are doubled, nine less above nine, and the fourteenth brings the sum to
    /// a multiple of ten. This is Luhn's sum anchored at the left. GOFO's American `GFUS` waybills
    /// carry no such digit.
    static func isValidGofoEuropeWaybill(_ value: String) -> Bool {
        guard matches(value, pattern: "^GF[A-Z]{2}[0-9]{14}$") else { return false }
        let digits = value.dropFirst(4).compactMap(\.wholeNumberValue)
        let sum = digits[0..<13].enumerated().reduce(0) { total, item in
            let counted = item.element * (item.offset % 2 == 0 ? 1 : 2)
            return total + (counted > 9 ? counted - 9 : counted)
        }
        return (10 - sum % 10) % 10 == digits[13]
    }

    /// J&T Express Germany: JTDE and twelve digits whose third and fourth are 0. The second, fifth,
    /// sixth, eighth, tenth and eleventh digits weigh 1, 5, 8, 6, 7 and 3; the twelfth is 5 minus
    /// their sum, mod 11, and a result of 10 is written 5. The weights fit the numbers and are not a
    /// published algorithm, so a number with another third or fourth digit is not checked.
    static func isValidJAndTGermanyNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^JTDE[0-9]{2}00[0-9]{8}$") else { return false }
        let digits = value.dropFirst(4).compactMap(\.wholeNumberValue)
        let weights = [0, 1, 0, 0, 5, 8, 0, 6, 0, 7, 3]
        let sum = zip(weights, digits).reduce(0) { $0 + $1.0 * $1.1 }
        let check = ((5 - sum) % 11 + 11) % 11
        return digits[11] == (check == 10 ? 5 : check)
    }

    /// The same digits typed without the start of their letters: alone, or behind DE or E.
    static func isValidJAndTGermanyDigits(_ value: String) -> Bool {
        matches(value, pattern: "^(?:D?E)?[0-9]{12}$") && isValidJAndTGermanyNumber("JTDE\(value.suffix(12))")
    }

    /// Cainiao's French home-delivery numbers: four letters, thirteen digits and HD. The fourth to
    /// twelfth digits weigh 8, 6, 4, 2, 3, 5, 9, 7, 1 and the thirteenth closes their sum as S10's
    /// check digit does. The first three digits are outside the sum.
    static func isValidCainiaoHdNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^[A-Z]{4}[0-9]{13}HD$") else { return false }
        let digits = value.dropFirst(4).prefix(13).compactMap(\.wholeNumberValue)
        let weights = [8, 6, 4, 2, 3, 5, 9, 7, 1]
        let sum = zip(weights, digits[3..<12]).reduce(0) { $0 + $1.0 * $1.1 }
        return s10Closing(sum) == digits[12]
    }

    /// Australia Post's article ids: GS1 mod 10 over every character before the last, in which a
    /// letter counts as its ASCII code (A is 65). On a number without letters it is the GS1 check digit.
    static func isValidAustraliaPostArticleId(_ value: String) -> Bool {
        guard matches(value, pattern: "^[0-9A-Z]+[0-9]$") else { return false }
        let codes = value.utf8.map { Int($0) }
        let zero = Int(UInt8(ascii: "0"))
        let sum = codes.dropLast().reversed().enumerated().reduce(0) { total, item in
            let counted = item.element < zero + 10 ? item.element - zero : item.element
            return total + counted * (item.offset % 2 == 0 ? 3 : 1)
        }
        return (10 - sum % 10) % 10 == codes[codes.count - 1] - zero
    }

    /// Poczta Polska's PX and ten digits: the first nine weigh 8, 6, 4, 2, 3, 5, 9, 7, 8, S10's weights
    /// starting over at the ninth, and the tenth closes their sum as S10's check digit does.
    static func isValidPocztaPolskaPxNumber(_ value: String) -> Bool {
        guard matches(value, pattern: "^PX[0-9]{10}$") else { return false }
        let digits = value.dropFirst(2).compactMap(\.wholeNumberValue)
        let weights = [8, 6, 4, 2, 3, 5, 9, 7, 8]
        let sum = zip(weights, digits).reduce(0) { $0 + $1.0 * $1.1 }
        return s10Closing(sum) == digits[9]
    }

    static func supportsSwissPostHandoff(_ raw: String) -> Bool {
        let value = normalize(raw)
        return matches(value, pattern: "^L[A-Z]\\d{9}CH$") && isValidS10(value)
    }

    /// USPS package barcodes: only the PIC participates in MOD10; a routing ZIP precedes it.
    static func isValidUspsPackageBarcode(_ raw: String) -> Bool {
        let number = normalize(raw)
        func validPic(_ pic: String) -> Bool {
            // Retail 95 and legacy 91 are read only at 22 digits, so a ZIP+4 add-on never splits ambiguously.
            guard matches(pic, pattern: "^(?:9[1-5][0-9]{20}|9[2-4][0-9]{24})$") else { return false }
            let sum = pic.compactMap(\.wholeNumberValue).reversed().enumerated()
                .reduce(0) { $0 + $1.element * ($1.offset % 2 == 0 ? 1 : 3) }
            return sum % 10 == 0
        }
        if validPic(number) { return true }
        // The ship-to AI 420 and a ZIP5 or ZIP9 before a 22- or 26-digit PIC, by length alone.
        guard matches(number, pattern: "^420(?:[0-9]{5}|[0-9]{9})(?:[0-9]{22}|[0-9]{26})$") else { return false }
        let readings = [String(number.dropFirst(8)), String(number.dropFirst(12))].filter(validPic)
        if readings.count < 2 { return readings.count == 1 }
        // A 34-digit scan fits ZIP5/PIC26 and ZIP9/PIC22. When both pass, the one whose Mailer ID
        // fits its channel wins: nine digits starting with 9 after 92 and the legacy 91's service
        // code, six starting with 0 to 8 after 93. If both or neither fit, the split is rejected.
        return readings.filter { matches($0, pattern: "^(?:91[0-9]{2}9|92[0-9]{3}9|93[0-9]{3}[0-8]|9[45])") }.count == 1
    }

    /// A label, and what can stand between it and its number, as the shared engine reads it (`LABEL`). "No" and "ID" also start
    /// numbers, so they belong to the label only when they stand apart from what follows. A tracking label can name
    /// its number a code, "Tracking-Code:"; a parcel's code can be a locker's pickup code, so "code" names it only
    /// after "tracking". Other languages name the parcel or its tracking, with a word for its number before or after,
    /// "numéro de suivi", "Sendung Nr.", "numer przesyłki", or join the two, "Sendungsnummer"; a customer service line
    /// is no label: "Service colis : 01 23 45 67 89". Russian: "трек-номер", "номер отправления", "почтовый
    /// идентификатор", "ШПИ". Chinese has no space between words, so its label needs none, and never a bare "单号",
    /// which ends "订单号", an order number. An email's template can print its separator twice, and Chinese and
    /// Japanese text a full-width colon.
    private static let labelPattern: String = {
        let suffix = "(?:numbers?(?:\\s?\\(s\\))?(?!\\p{L})|no\\.|(?:no|id)(?![\\p{L}0-9.]))"
        let trackingCode = "(?:\\s*|-)codes?(?!\\p{L})"
        let parcelWords = "suivi|colis|envoi|exp[eé]dition|sendung|paket|pakket|zending|seguimiento|rastreo|env[ií]o|paquete"
            + "|gu[ií]a|tracciamento|spedizione|pacco|rastreio|rastreamento|encomenda|przesy[lł]k[ai]|paczk[ai]"
        let numberWords = "num[eé]ro|n[uú]mero|numer|nummer|nr\\.?|n\\.?\\s?[°º]"
        let russian = "(?<!\\p{L})(?:трек(?:инг)?[-\\s]?(?:номер|код)[а-яё]{0,3}"
            + "|номер[а-яё]{0,2}\\s+(?:для\\s+)?(?:отслеживания|отправления|посылки|почтового\\s+отправления)"
            + "|почтов(?:ый|ого|ым)\\s+идентификатор[а-яё]{0,2}|шпи)(?!\\p{L})"
        let chinese = "(?:(?:运|運|快递|快遞|物流|包裹)(?:单|單)(?:号|號|编号|編號)|(?:运|運)(?:单|單)"
            + "|(?<!取)(?:快递|快遞|包裹)(?:号码|號碼|号|號)"
            + "|(?:追踪|追蹤|跟踪|跟蹤)(?:单号|單號|号码|號碼|编号|編號|号|號|码|碼))(?:\\s*(?:是|为|為))?"
        // Words that name the parcel's number only beside a word for it: "Número de expedición", where "Fecha de
        // expedición" dates it, "Consignment No.", "Shipping number", "Sendungs-Nr.", "Pakketnummer".
        let numberLabel = [
            "consignment\\s+\(suffix)", "shipping\\s+(?:numbers?(?:\\s?\\(s\\))?(?!\\p{L})|no\\.)",
            "(?:sendungs|paket(?:schein)?|(?:sendungs)?verfolgungs|zendings?|pakket|verzend)[\\s-]?(?:nummer|nr\\.?)(?!\\p{L})",
            "(?:(?:\(numberWords))\\s*(?:della\\s+|di\\s+)?)?lettera\\s+di\\s+vettura(?!\\p{L})(?:\\s*(?:\(numberWords)))?",
            "(?:\(numberWords))\\s*(?:de\\s+)?expedici[oó]n(?!\\p{L})",
            "(?:\(numberWords)|c[oó]digo)\\s*(?:de\\s+)?seguimento(?!\\p{L})",
            "(?:\(numberWords))\\s*(?:listu\\s+przewozowego|[śs]ledzenia)(?!\\p{L})",
            "номер\\p{L}{0,2}\\s+(?:для\\s+)?(?:відстеження|відправлення|посилки)(?!\\p{L})",
        ].joined(separator: "|")
        // "Track & Trace", "Track-en-trace".
        let trackAndTrace = "track[\\s-]*(?:&(?:amp;)?|\\+|and|en|und)[\\s-]*trace"
        // Labels a phone number, a shop's own number or a short code follows as well as a parcel's: the service line
        // under "Sendungsverfolgung:", a goods note's "Номер накладной". `followsWideLabel` says which numbers they
        // introduce. "Barcode" and "Localizador" are none of them: a product's, a ticket's and a booking's are digits alike.
        let wideLabel = [
            "(?:tracking\\s+(?:information|details|link)|sendungsverfolgung|ldv|[śs]ledzenie|\(trackAndTrace))(?=\\s*[:：])",
            "(?:sendungs-?(?:id|code)|identcode)(?!\\p{L})",
            "(?:\(numberWords))\\s*(?:di\\s+tracciabilit[àa]|nadania)(?!\\p{L})",
            "номер\\p{L}{0,2}\\s+(?:накладно[йї]|ттн)(?!\\p{L})",
        ].joined(separator: "|")
        return "(?:(?<!\\p{L})(?<wide>\(wideLabel))|(?<!\\p{L})(?:\(numberLabel))"
            + "|(?<!\\p{L})\(trackAndTrace)(?:\(trackingCode)|[\\s-]*(?:\(suffix)|(?:nummer|nr\\.?)(?!\\p{L})))"
            // "Tracking-Nr.", but no "tracking-id": a mailing tool's own id stands after it.
            + "|track(?:ing)?(?:\\s*\(suffix)|[\\s-]*(?:nummer|nr\\.?)(?!\\p{L})|\(trackingCode)"
            + "|\\s+ref(?:erences?|\\.)?(?!\\p{L})(?:\\s+\(suffix))?|(?!\\p{L}))"
            + "|(?:parcel|package|shipment|waybill|awb)(?:\\s+(?:tracking(?!\\p{L})|\(suffix))|(?!\\p{L}))"
            + "|(?<!service\\s{1,3})(?:(?:\(numberWords))\\s*(?:(?:de|du|di|del|do|da)\\s+|d')?)?(?:\(parcelWords))(?!\\p{L})"
            + "(?:\\s*(?:\(numberWords)))?"
            + "|\(russian)|\(chinese)"
            // A joined word is read from its start: a later start in the same word reads no more.
            + "|(?<!\\p{L})sendungsreferenz(?!\\p{L})"
            + "|(?<!\\p{L})\\p{L}*(?:sendungs|paket|tracking|zending)nummer)"
            // A carrier's name can stand between a label and its number, before the word for the number or the
            // separator: "N° de suivi DPD :", "Sendungsnummer DHL:", read as few words as the label needs.
            + "(?:\\s+(?<carrier>\(nameWordPattern)(?:\\s+\(nameWordPattern)){0,2}?)(?:\\s*(?:\(numberWords)))?)??"
            // A label can add in brackets what else its number is called, or whose it is: "Tracking Number (AWB):".
            + "(?:\\s*[(\\[](?<bracketed>\(nameWordPattern)(?:\\s\(nameWordPattern)){0,2})[)\\]])?"
            + "(?:\\s+(?:is|est|es|ist|lautet|è|é|jest)(?:\\s+(?:le|el|il|o))?(?![\\p{L}0-9]))?\\s*(?:[:：#-]\\s*){0,2}"
    }()

    /// A number a label introduces (`LABELLED_NUMBER`). The token holds a digit, so a label followed by a plain word does
    /// not end the search, and groups printed apart may follow it: "1Z 999 AA1 01 2345 6784".
    private static let labelledNumberPattern = labelPattern
        + "(?<number>(?=[A-Z0-9.-]{0,39}[0-9])(?:[A-Z0-9][A-Z0-9.-]{3,39}|[A-Z0-9][A-Z0-9.-]{1,2}(?=\\s[A-Z0-9]*[0-9]))"
        + "(?:\\s[A-Z0-9]{2,6}(?![\\p{L}0-9]))*)"

    /// The groups a label's number can be printed in when letters stand apart from it, or its last groups are of one
    /// character or of many (`LABELLED_GROUPS`): "Z 123 4567 890", "6A 12345 67890 5". `labelledGroups` says which make a
    /// number.
    private static let labelledGroupsPattern = labelPattern
        + "(?<groups>[A-Z0-9]{1,14}(?: [A-Z0-9]{1,14}){1,8})(?![\\p{L}0-9]|[.,:/-][0-9])"

    /// A waybill's names, which a label's brackets can add and the search reads past, as it does a carrier's name the
    /// catalog knows: "(order)" makes it another number's label.
    private static let bracketedLabelPattern = "^(?:awb|(?:air\\s?)?way\\s?bill|consignment|docket|tracking)(?:\\s(?:no|number|id|code))?$"

    /// A page's name: words in small letters joined by hyphens, then a short number. No carrier writes its number so.
    private static let pageNamePattern = "^[a-z]+(?:-[a-z]+)*-[0-9]{1,3}$"

    /// Labels of letters, digits and inner hyphens joined by dots, the last of letters alone: a host name, which is never
    /// a tracking number, though a mailing tool's click domain can put one after a tracking word:
    /// "clicktracking-ab1.email-example.com" (the scraper's `isHostName`).
    private static func readsAsHostName(_ token: String) -> Bool {
        matches(token, pattern: "^(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\\.)+[A-Za-z]{2,63}$")
    }

    /// Letters and digits, with one underscore inside as Better Trucks writes its BTS_ numbers, or NACEX's agency and
    /// shipment joined by a slash.
    private static func shaped(_ value: String) -> Bool {
        (4...40).contains(value.count)
            && (matches(value, pattern: "^[A-Z0-9]+(?:_[A-Z0-9]+)?$") || matches(value, pattern: "^\\d{4}/\\d{8}$"))
    }

    /// A number entered whole or carried by a carrier's link. Without a digit it must be
    /// six to ten unbroken letters that a carrier's detection rule claims, as GLS issues
    /// six-letter Track IDs: a word no carrier uses is not a number.
    private func valid(_ raw: String) -> Bool {
        let value = Self.normalize(raw)
        guard Self.shaped(value) else { return false }
        if Self.matches(value, pattern: "\\d") { return true }
        return Self.matches(raw.trimmingCharacters(in: .whitespacesAndNewlines), pattern: "^[A-Za-z]{6,10}$")
            && detect(value).confidence != .none
    }

    /// A number pulled out of prose always holds a digit: a word there is not a number.
    private static func validInText(_ raw: String) -> Bool {
        let value = normalize(raw)
        return shaped(value) && matches(value, pattern: "\\d")
    }

    /// Compiling a pattern costs far more than matching it, and detection runs
    /// every carrier rule for each keystroke and card.
    private static func expression(_ pattern: String, caseInsensitive: Bool = false) -> NSRegularExpression? {
        let key = ((caseInsensitive ? "i:" : "s:") + pattern) as NSString
        if let cached = expressions.object(forKey: key) { return cached }
        let options: NSRegularExpression.Options = caseInsensitive ? .caseInsensitive : []
        guard let compiled = try? NSRegularExpression(pattern: endOfInput(pattern), options: options) else { return nil }
        expressions.setObject(compiled, forKey: key)
        return compiled
    }

    /// The shared patterns are JavaScript's, where `$` is the end of the input. ICU's `$` also
    /// matches before a final line break, so it becomes `\z` outside character classes.
    private static func endOfInput(_ pattern: String) -> String {
        var result = ""
        var escaped = false
        var inClass = false
        for character in pattern {
            if escaped {
                escaped = false
            } else if character == "\\" {
                escaped = true
            } else if character == "[" {
                inClass = true
            } else if character == "]" {
                inClass = false
            } else if character == "$", !inClass {
                result += "\\z"
                continue
            }
            result.append(character)
        }
        return result
    }

    private static func matches(_ value: String, pattern: String, caseInsensitive: Bool = false) -> Bool {
        guard let expression = expression(pattern, caseInsensitive: caseInsensitive) else { return false }
        return expression.firstMatch(
            in: value,
            range: NSRange(value.startIndex..., in: value)
        ) != nil
    }

    private static func matches(
        in value: String,
        pattern: String,
        caseInsensitive: Bool = false
    ) -> [String] {
        hits(in: value, pattern: pattern, caseInsensitive: caseInsensitive).map(\.text)
    }

    /// Each match with where it stands in the value.
    private static func hits(
        in value: String,
        pattern: String,
        caseInsensitive: Bool = false
    ) -> [(range: NSRange, text: String)] {
        guard let expression = expression(pattern, caseInsensitive: caseInsensitive) else { return [] }
        return expression.matches(in: value, range: NSRange(value.startIndex..., in: value)).compactMap { match in
            Range(match.range, in: value).map { (match.range, String(value[$0])) }
        }
    }

    /// The first match at `from` or after it, in UTF-16 offsets, as JavaScript's `exec` finds it from `lastIndex`: a
    /// lookbehind still sees the text before `from`, and `^` stays the start of the value. Each named group that took
    /// part in it comes with its text.
    private static func namedMatch(
        in value: String,
        pattern: String,
        from: Int,
        names: [String],
        caseInsensitive: Bool = false
    ) -> (range: NSRange, groups: [String: String])? {
        let length = (value as NSString).length
        guard from <= length, let expression = expression(pattern, caseInsensitive: caseInsensitive),
              let match = expression.firstMatch(
                in: value,
                options: [.withTransparentBounds, .withoutAnchoringBounds],
                range: NSRange(location: from, length: length - from)
              ) else { return nil }
        var groups: [String: String] = [:]
        for name in names {
            if let range = Range(match.range(withName: name), in: value) { groups[name] = String(value[range]) }
        }
        return (match.range, groups)
    }

    private static func capture(
        _ value: String,
        pattern: String,
        caseInsensitive: Bool = false
    ) -> String? {
        guard let expression = expression(pattern, caseInsensitive: caseInsensitive),
              let match = expression.firstMatch(
                in: value,
                range: NSRange(value.startIndex..., in: value)
              ),
              match.numberOfRanges > 1,
              let range = Range(match.range(at: 1), in: value) else { return nil }
        return String(value[range])
    }

    private static func urlEncode(_ value: String) -> String {
        value.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? value
    }

    /// A postcode as `encodeURIComponent` writes it, so that it stays one value of the link.
    private static func postcodeEncode(_ value: String) -> String {
        let kept = CharacterSet(charactersIn: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!~*'()")
        return value.addingPercentEncoding(withAllowedCharacters: kept) ?? value
    }

    /// A Colis Privé recipient postcode as its page takes it after the number (the scraper's `colisPrivePostcode`):
    /// France's five digits, or Belgium's or Luxembourg's four, bare or after B or L. A written country prefix (B-1000,
    /// LU 1234) becomes that letter. Nil for anything else.
    static func colisPrivePostcode(_ value: String) -> String? {
        let text = String(value.uppercased().filter { !$0.isWhitespace })
        if text.range(of: "^(?:0[1-9]|[1-8][0-9]|9[0-5]|97|98)[0-9]{3}$", options: .regularExpression) != nil { return text }
        guard text.range(of: "^(?:(?:BE?|LU?)-?)?[1-9][0-9]{3}$", options: .regularExpression) != nil else { return nil }
        return String(text.prefix(1).filter(\.isLetter) + text.suffix(4))
    }

    /// The carrier's page for the number, in the form it takes (`trackingURLForms`); with a postcode, the page that has it
    /// filled in, where the carrier has one. Amazon's and Yanwen's links, and Colis Privé's postcode, are not in the data.
    private static func renderTrackingURL(
        _ definition: CarrierDefinition,
        carrier: CarrierID,
        trackingNumber: String,
        postcode: String? = nil
    ) -> String? {
        if carrier == .amazonLogistics { return amazonOrdersURL(trackingNumber).absoluteString }
        if carrier == .amazonShipping { return amazonShippingURL(trackingNumber).absoluteString }
        guard let template = definition.trackingURLTemplate else { return nil }
        let normalized = normalize(trackingNumber)
        // Yanwen's page shows a parcel only under the signature its form makes; without it, it is the form with the number
        // in it. The constant is in the page's public script.
        if carrier == .yanwen {
            let signature = Insecure.MD5.hash(data: Data("\(normalized)00#78a13&ba6c;73LOL".utf8))
                .map { String(format: "%02x", $0) }.joined()
            return "https://track.yw56.com.cn/en/querydel?nums=\(urlEncode(normalized))&cyp=\(signature)"
        }
        let form = definition.trackingURLForms?.first { matches(normalized, pattern: $0.pattern) }
        // Colis Privé's page takes the postcode at the end of a 12-character number, without a space or a country's second
        // letter. A longer number carries its own.
        let code = carrier == .colisPrive
            ? normalized.range(of: "^[A-Z0-9]{12}$", options: .regularExpression).flatMap { _ in postcode.flatMap(colisPrivePostcode) }
            : postcode?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty
        let page = form?.url
            ?? code.flatMap { code in
                definition.postcodeTrackingURLTemplate?.replacingOccurrences(of: "{postcode}", with: postcodeEncode(code))
            }
            ?? template
        return page.replacingOccurrences(
            of: "{trackingNumber}",
            with: urlEncode(form.map { formNumber($0, normalized) } ?? trackingNumber)
        )
    }

    /// The number as the form's page takes it.
    private static func formNumber(_ form: CarrierDefinition.TrackingURLForm, _ normalized: String) -> String {
        var number = normalized
        if let template = form.number, let expression = expression(form.pattern) {
            number = expression.stringByReplacingMatches(
                in: normalized, range: NSRange(normalized.startIndex..., in: normalized), withTemplate: template)
        }
        return form.lowercase == true ? number.lowercased() : number
    }

    private static func bundledDefinitions(in bundle: Bundle) -> [CarrierID: CarrierDefinition] {
        guard let url = bundle.url(forResource: "CarrierCatalog", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let contract = try? JSONDecoder().decode(Contract.self, from: data),
              let definitions = try? validatedDefinitions(contract) else {
            return fallbackDefinitions
        }
        return definitions
    }

    private static func cachedContract(
        at url: URL
    ) -> (definitions: [CarrierID: CarrierDefinition], guidePages: Bool, carrierPages: [String: CarrierSitePage], etag: String?)? {
        guard let data = try? Data(contentsOf: url),
              let record = try? JSONDecoder().decode(CacheRecord.self, from: data),
              let definitions = try? validatedDefinitions(record.contract) else { return nil }
        return (definitions, record.contract.guidePages, record.contract.carrierPages, record.etag)
    }

    private static func validatedDefinitions(
        _ contract: Contract
    ) throws -> [CarrierID: CarrierDefinition] {
        let validEntries = contract.carriers.filter { key, _ in
            matches(key, pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$") && key.count <= 64
        }
        let definitions = Dictionary(uniqueKeysWithValues: validEntries.map { key, value in
            (CarrierID(rawValue: key), value)
        })
        guard definitions[.unknown] != nil,
              definitions.values.contains(where: \.selectable) else {
            throw CatalogError.invalidContract
        }
        return definitions
    }

    /// What a server answered, ready for use, with the file that keeps it.
    private struct Answer: Sendable {
        let definitions: [CarrierID: CarrierDefinition]
        let guidePages: Bool
        let carrierPages: [String: CarrierSitePage]
        let record: Data?
    }

    /// Reads and checks a server's answer over the carriers the app has (`held`). The catalog holds thousands of
    /// carriers: this work is off the main thread, which would stop drawing for it.
    @concurrent
    private nonisolated static func answer(
        _ data: Data, etag: String?, over held: [CarrierID: CarrierDefinition]
    ) async throws -> Answer {
        var contract = try JSONDecoder().decode(Contract.self, from: data)
        // A carrier this build cannot read keeps the definition it has; the others refresh.
        for key in contract.unreadable {
            contract.carriers[key] = held[CarrierID(rawValue: key)]
        }
        // A server older than the forms, or than the pages' languages, says nothing of them: each carrier keeps those it has.
        if !contract.carriers.values.contains(where: { $0.trackingURLForms != nil }) {
            for key in contract.carriers.keys {
                contract.carriers[key]?.trackingURLForms = held[CarrierID(rawValue: key)]?.trackingURLForms
            }
        }
        if !contract.carriers.values.contains(where: { $0.pageLanguages != nil }) {
            for key in contract.carriers.keys {
                contract.carriers[key]?.pageLanguages = held[CarrierID(rawValue: key)]?.pageLanguages
            }
        }
        return Answer(
            definitions: try validatedDefinitions(contract),
            guidePages: contract.guidePages,
            carrierPages: contract.carrierPages,
            record: try? JSONEncoder().encode(CacheRecord(etag: etag, contract: contract))
        )
    }

    @concurrent
    private nonisolated static func save(_ record: Data, at url: URL) async {
        try? FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        try? record.write(to: url, options: .atomic)
    }

    /// The cache is re-encoded from the decoded structs, so a file written by a build
    /// that did not know a catalog field has lost it. Bump the name when one is added.
    /// Where the catalog a server sent is kept; `suffix` is its `AppConfiguration.storageSuffix`.
    static func defaultCacheURL(suffix: String = "") -> URL? {
        FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first?
            .appending(path: "delivery-tracker", directoryHint: .isDirectory)
            .appending(path: "carrier-catalog-v11\(suffix).json")
    }

    static let emptyMatch = TrackingInputMatch(
        trackingNumber: "",
        carrier: .unknown,
        confidence: .none,
        candidates: [],
        trackingURL: nil,
        source: .none
    )

    private static let fallbackDefinitions: [CarrierID: CarrierDefinition] = [
        .unknown: CarrierDefinition(
            displayName: "Unknown carrier",
            displayNames: ["en": "Unknown carrier", "de": "Paketdienst unbekannt",
                           "fr": "Transporteur inconnu", "it": "Corriere sconosciuto"],
            trackingSiteName: nil,
            color: CarrierVisualIdentity.defaultCarrierColor,
            selectable: false,
            timezone: "UTC",
            tracking: .init(mode: "link-only", adapter: nil, requirements: nil),
            trackingURLTemplate: nil,
            linkRules: [],
            detectionRules: []
        ),
    ]
}
