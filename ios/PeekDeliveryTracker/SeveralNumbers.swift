import SwiftUI

/// What becomes of each number of a text that names several parcels: it is added, unless the reader left it out, Peek
/// follows it already, or this Add added it before a later one failed. A number printed in two halves goes whole or as its
/// halves, and is picked at first only where it is the likelier reading.
struct SeveralChoice: Equatable {
    enum Standing { case picked, leftOut, held, added }

    /// What the reader picked (`true`) and left out, by normalized number.
    private(set) var choices: [String: Bool] = [:]
    private(set) var held: Set<String> = []
    private(set) var added: Set<String> = []
    /// Those refused, which a new try leaves for last.
    private(set) var refused: Set<String> = []

    func standing(of number: NumberInText) -> Standing {
        if added.contains(number.normalized) { return .added }
        if held.contains(number.normalized) { return .held }
        return choices[number.normalized] ?? number.either?.likely ?? true ? .picked : .leftOut
    }

    /// The numbers the button adds, in the order written, one refused before after the others.
    func picked(of numbers: [NumberInText]) -> [NumberInText] {
        let picked = numbers.filter { standing(of: $0) == .picked }
        return picked.filter { !refused.contains($0.normalized) } + picked.filter { refused.contains($0.normalized) }
    }

    /// How many of `numbers` this Add added.
    func addedCount(of numbers: [NumberInText]) -> Int {
        numbers.count { added.contains($0.normalized) }
    }

    /// Picks a number or leaves it out: a whole number picked leaves out its halves, and a half the whole.
    mutating func toggle(_ number: NumberInText) {
        let picking = standing(of: number) == .leftOut
        if picking { number.either?.not.forEach { choices[$0] = false } }
        choices[number.normalized] = picking
    }

    mutating func hold(_ numbers: some Sequence<String>) { held.formUnion(numbers) }

    mutating func add(_ number: String) { added.insert(number) }

    mutating func refuse(_ number: String) { refused.insert(number) }
}

extension DeliveryAPIError {
    /// Whether a failed Add is about the number it was given, so that others may still go in, and not about the account
    /// or the moment, which would refuse any (`refusesNumber` in src/lib/userMessages.ts).
    var refusesNumber: Bool {
        guard case .service(let message) = self else { return false }
        return message.range(of: "allowance is used up|rate.?limit|too many requests|reached its parcel limit|80 characters",
                             options: [.regularExpression, .caseInsensitive]) == nil
    }
}

/// The numbers of a text that names several parcels, all to be added unless the reader leaves one out, but a number printed
/// in two halves goes whole or as its halves. One Peek follows already, or that Add has just added, says so and can't be
/// picked (the web's `SeveralNumbers.tsx`).
struct SeveralNumbersList: View {
    let numbers: [NumberInText]
    let choice: SeveralChoice
    let toggle: (NumberInText) -> Void
    /// Offered to a guest, whose account keeps them together; none for someone signed in.
    let signIn: (() -> Void)?

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(localizer.text("door.several.title.many", ["count": numbers.count]))
                .font(.subheadline.weight(.semibold))
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityAddTraits(.isHeader)
            ForEach(numbers, id: \.normalized) { number in
                SeveralNumberRow(number: number, standing: choice.standing(of: number)) { toggle(number) }
            }
            if let signIn { question(signIn) }
        }
        .foregroundStyle(Brand.ink)
    }

    private func question(_ signIn: @escaping () -> Void) -> some View {
        let question = Text(localizer.text("door.several.question")).foregroundStyle(Brand.secondaryText)
        let button = Button(localizer.text("door.several.signIn"), action: signIn)
            .fontWeight(.medium)
            .underline()
            .frame(minHeight: 44)
        return ViewThatFits(in: .horizontal) {
            HStack(alignment: .firstTextBaseline, spacing: 4) { question; button }
            VStack(alignment: .leading, spacing: 0) { question.padding(.top, 6); button }
        }
        .font(.caption)
    }
}

private struct SeveralNumberRow: View {
    let number: NumberInText
    let standing: SeveralChoice.Standing
    let toggle: () -> Void

    @EnvironmentObject private var localizer: Localizer

    /// The carrier the number's format names; none is told of another, and Peek looks for its carrier.
    private var carrier: CarrierID? {
        number.match.carrier == .unknown || number.match.confidence == .low ? nil : number.match.carrier
    }

    private var name: String {
        carrier.map { CarrierCatalog.shared.info(for: $0, language: localizer.language).displayName } ?? localizer.text("add.detect")
    }

    private var printed: String { CarrierCatalog.format(number.match.trackingNumber, carrier: number.match.carrier) }

    /// Why the number can't be picked.
    private var settled: String? {
        switch standing {
        case .picked, .leftOut: nil
        case .held: localizer.text("add.alreadyExists")
        case .added: localizer.text("add.several.added")
        }
    }

    var body: some View {
        if let settled {
            card
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("\(name), \(printed)")
                .accessibilityValue(settled)
                .accessibilityIdentifier("addParcel.number.\(number.normalized)")
        } else {
            Toggle(isOn: Binding(get: { standing == .picked }, set: { _ in toggle() })) { card }
                .toggleStyle(SeveralNumberToggleStyle(label: "\(name), \(printed)"))
                .accessibilityIdentifier("addParcel.number.\(number.normalized)")
        }
    }

    private var card: some View {
        let picked = standing == .picked
        let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)
        return HStack(spacing: 12) {
            Group {
                if let carrier {
                    CarrierTruckMark(identity: CarrierVisualIdentity.of(carrier, language: localizer.language))
                } else {
                    Image(systemName: "wand.and.sparkles").font(.caption).foregroundStyle(ExperimentalPalette.ochre)
                }
            }
            .frame(width: 27)
            VStack(alignment: .leading, spacing: 1) {
                Text(name).font(.subheadline.weight(.semibold))
                NumberText(printed)
                    .font(.caption.monospaced().weight(.medium))
                    .foregroundStyle(Brand.inkSoft)
                if let settled {
                    Text(settled).font(.caption).foregroundStyle(Brand.secondaryText)
                }
            }
            .fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 8)
            Image(systemName: standing == .leftOut ? "circle" : "checkmark.circle.fill")
                .font(.title3)
                .foregroundStyle(picked ? ExperimentalPalette.ochre : settled == nil ? Brand.separator : Brand.secondaryText)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
        .frame(minHeight: 56)
        .background(picked ? ExperimentalPalette.ochreSurface : Brand.raised, in: shape)
        .overlay(shape.strokeBorder(picked ? ExperimentalPalette.ochre : Brand.sheetLine(0.3), lineWidth: picked ? 1.5 : 1))
        .contentShape(shape)
    }
}

/// The whole card presses, and VoiceOver reads it as a switch.
private struct SeveralNumberToggleStyle: ToggleStyle {
    let label: String

    func makeBody(configuration: Configuration) -> some View {
        Button { configuration.isOn.toggle() } label: { configuration.label }
            .buttonStyle(TactileButtonStyle(scale: 0.98))
            .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { Text(verbatim: label) }.toggleStyle(.switch) }
    }
}

/// One of several numbers as Add sends it.
struct OneOfSeveral: Equatable {
    let trackingNumber: String
    var carrier: CarrierID = .unknown
    var trackingURL: String?
    var postcode: String?
    var postcodeCountry: String?
    var carrierFrom: CreatePackageRequestCarrierFrom = .none
}

extension CarrierCatalog {
    /// One of several numbers as Add sends it (`oneOfSeveral` in src/lib/severalNumbers.ts): with the carrier its format
    /// names, and the postcode its own link holds where that carrier takes one, or the one given before where it needs one.
    /// Without what its carrier needs it goes under none, and the parcel's page asks.
    func oneOfSeveral(_ number: NumberInText, given: [GivenPostcode], settings: DeliveryPostcode?,
                      region: String? = CarrierCatalog.deviceCountry()) -> OneOfSeveral {
        let match = number.match
        let carrier = match.carrier
        let trackingNumber = match.trackingNumber.trimmingCharacters(in: .whitespacesAndNewlines)
        let unnamed = OneOfSeveral(trackingNumber: trackingNumber)
        guard carrier != .unknown, match.confidence != .low else { return unnamed }
        var one = OneOfSeveral(trackingNumber: trackingNumber, carrier: carrier, carrierFrom: .format)
        one.trackingURL = standInLink(for: carrier, trackingNumber: number.normalized, link: match.trackingURL)
        for field in requirements(for: carrier, trackingNumber: number.normalized, link: match.trackingURL) {
            switch field.field {
            case .trackingURL:
                guard field.isSatisfied(byLink: match.trackingURL ?? "") else { return unnamed }
                one.trackingURL = match.trackingURL
            case .dpdPostcode:
                let linked = match.linkedPostcode(for: carrier, requirement: field)
                let remembered = linked == nil && !field.isOptional
                    ? rememberedPostcode(for: carrier, requirement: field, among: given, settings: settings) : nil
                let country = remembered?.country ?? initialPostcodeCountry(for: carrier, requirement: field, region: region)
                let shaped = postcodeRequirement(field, for: carrier, country: country)
                let postcode = linked ?? remembered?.postcode ?? ""
                guard shaped.isSatisfied(by: postcode) else { return unnamed }
                one.postcode = shaped.normalizedValue(postcode).nonEmpty
                one.postcodeCountry = sentPostcodeCountry(country, postcode: one.postcode, for: carrier)
            case .phoneDigits, .houseNumber:
                guard field.isSatisfied(by: "") else { return unnamed }
            }
        }
        return one
    }
}
