import CryptoKit
import SwiftUI

/// Where a carrier was tapped under "Do you know who delivers it?", as the website counts it: its place among the
/// carriers offered, or `other` for "Another carrier" and "Choose the carrier".
enum CarrierAskSpot: String, Codable, Sendable {
    case first, second, third, other

    /// The place of the carrier offered at `index`.
    static func place(_ index: Int) -> CarrierAskSpot { [.first, .second, .third][min(index, 2)] }
}

/// The carrier being asked about the parcel, shown in place of the one tapped.
struct CarrierAsking: Equatable {
    let carrier: CarrierID
    let spot: CarrierAskSpot
}

/// The list a tap opens: every carrier, the ones that share the name tapped first.
struct CarrierAskPicking: Identifiable, Equatable {
    let spot: CarrierAskSpot
    var name: String?
    var carriers: [CarrierID] = []

    var id: String { spot.rawValue }
}

/// Which carrier this device's reader tapped for a parcel, until a carrier's scans arrive: how often the tapped one turns
/// out to have the parcel is counted then, once a parcel (`parcel-carrier-ask-answered`). Mirrors
/// `src/lib/carrierAsk.ts`. A parcel is kept by its number's digest, as moving it to a carrier can give it another id.
struct CarrierPicks {
    static let key = "sdt.carrierAsk.v1" // gitleaks:allow -- a preference's name
    /// Peek asks the carriers about a number for a month: a later answer no longer comes of the tap.
    static let kept: TimeInterval = 30 * 24 * 60 * 60
    static let limit = 40

    private struct Pick: Codable {
        var carrier: CarrierID
        var spot: CarrierAskSpot
        var reason: String
        var at: Date
    }

    private let defaults: UserDefaults
    private let now: () -> Date
    private let report: @MainActor (DeliveryAnalytics.Outcome, CarrierAskSpot, String) -> Void

    init(defaults: UserDefaults = .standard, now: @escaping () -> Date = Date.init,
         report: @escaping @MainActor (DeliveryAnalytics.Outcome, CarrierAskSpot, String) -> Void = {
             DeliveryAnalytics.shared.action("parcel-carrier-ask-answered", $0, spot: $1.rawValue, reason: $2)
         }) {
        self.defaults = defaults
        self.now = now
        self.report = report
    }

    /// Notes the carrier a parcel's reader tapped, or chose in the list behind the tap; `reason` as
    /// `Parcel.carrierAskReason` gives it.
    func note(_ trackingNumber: String, _ carrier: CarrierID, spot: CarrierAskSpot, reason: String) {
        var picks = read()
        picks[Self.digest(trackingNumber)] = Pick(carrier: carrier, spot: spot, reason: reason, at: now())
        write(picks)
    }

    /// Counts, once, whether the carrier whose scans arrived is the one tapped for the parcel.
    @MainActor func settle(_ trackingNumber: String, answered: CarrierID) {
        var picks = read()
        guard let pick = picks.removeValue(forKey: Self.digest(trackingNumber)) else { return }
        write(picks)
        report(pick.carrier == answered ? .success : .error, pick.spot, pick.reason)
    }

    private static func digest(_ trackingNumber: String) -> String {
        SHA256.hash(data: Data(CarrierCatalog.normalize(trackingNumber).utf8)).map { String(format: "%02x", $0) }.joined()
    }

    private func read() -> [String: Pick] {
        let picks = defaults.data(forKey: Self.key).flatMap { try? JSONDecoder().decode([String: Pick].self, from: $0) } ?? [:]
        return picks.filter { (0..<Self.kept).contains(now().timeIntervalSince($0.value.at)) }
    }

    private func write(_ picks: [String: Pick]) {
        guard !picks.isEmpty else { return defaults.removeObject(forKey: Self.key) }
        let latest = picks.sorted { $0.value.at > $1.value.at }.prefix(Self.limit)
        defaults.set(try? JSONEncoder().encode(Dictionary(uniqueKeysWithValues: latest.map { ($0.key, $0.value) })), forKey: Self.key)
    }
}

/// "Do you know who delivers it?", for a parcel no carrier was found for: the carriers its number fits, likeliest first,
/// without a word on which one it is, then any other. The one tapped is asked at once (`ask`); a name several companies
/// share opens the list of them first. As the web's `CarrierQuestion`.
struct CarrierQuestionView: View {
    let question: CarrierQuestion
    /// What the question had to offer, and when, as it is counted.
    let reason: String
    /// What to do about the number, above the question.
    let note: String?
    let parcelID: UUID
    /// The carriers of the reader's latest parcels, offered first behind "Another carrier".
    let used: [CarrierID]
    let asking: CarrierAsking?
    let disabled: Bool
    @Binding var picking: CarrierAskPicking?
    let ask: (CarrierID, CarrierAskSpot) -> Void

    @EnvironmentObject private var localizer: Localizer
    @ObservedObject private var catalog = CarrierCatalog.shared
    /// The carrier chosen in the list, asked once the list has closed: its fields may open next.
    @State private var chosen: CarrierAsking?

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            if let note {
                Text(localizer.text(note))
                    .font(.footnote)
                    .foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
            }
            Text(localizer.text("link.ask.question"))
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(Brand.ink)
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityAddTraits(.isHeader)
            if question.kind == .none {
                only
            } else {
                PillFlow(spacing: 8) {
                    ForEach(Array(question.choices.prefix(3).enumerated()), id: \.offset) { index, choice in
                        if let carrier = choice.carriers.first {
                            let spot = CarrierAskSpot.place(index)
                            pill(checking(spot) ?? choice.name ?? name(carrier)) {
                                CarrierTruckMark(identity: CarrierVisualIdentity.of(carrier, catalog: catalog, language: localizer.language))
                            } action: {
                                tap(spot, choice.carriers, choice.name)
                            }
                        }
                    }
                    pill(checking(.other) ?? localizer.text("link.ask.other")) {
                        Image(systemName: "magnifyingglass").font(.footnote.weight(.semibold)).accessibilityHidden(true)
                    } action: {
                        tap(.other)
                    }
                }
            }
        }
        .padding(.horizontal, 4)
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("parcel.carrierQuestion")
        .task(id: "\(parcelID) \(reason)") {
            DeliveryAnalytics.shared.action("parcel-carrier-ask-shown", reason: reason)
        }
        // A carrier found meanwhile takes the question away, and its list with it.
        .onDisappear { picking = nil }
        .sheet(item: $picking, onDismiss: {
            guard let chosen else { return }
            self.chosen = nil
            ask(chosen.carrier, chosen.spot)
        }) { picking in
            NavigationStack {
                CarrierPickerView(selection: .unknown, sections: sections(picking)) { carrier in
                    chosen = carrier.map { CarrierAsking(carrier: $0, spot: picking.spot) }
                }
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button(localizer.text("common.cancel")) { self.picking = nil }
                    }
                }
                .environmentObject(localizer)
            }
            .formOnPad()
        }
    }

    /// No carrier fits the number: the one button, which opens the list.
    private var only: some View {
        Button { tap(.other) } label: {
            Text(checking(.other) ?? localizer.text("link.chooseCarrier"))
                .font(.subheadline.weight(.semibold))
                .multilineTextAlignment(.center)
                .foregroundStyle(Brand.onAccent)
                .padding(.horizontal, 18)
                .padding(.vertical, 11)
                .frame(minHeight: 44)
                .background(Brand.accent, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                .contentShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .buttonStyle(TactileButtonStyle(scale: 0.97))
        .disabled(disabled)
    }

    private func pill(_ title: String, @ViewBuilder mark: () -> some View, action: @escaping () -> Void) -> some View {
        let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)
        return Button(action: action) {
            HStack(spacing: 7) {
                mark()
                Text(title)
                    .font(.footnote.weight(.medium))
                    .multilineTextAlignment(.leading)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .padding(.horizontal, 13)
            .padding(.vertical, 9)
            .frame(minHeight: 44)
            .background(Brand.paper, in: shape)
            .overlay(shape.strokeBorder(Brand.separator))
            .contentShape(shape)
        }
        .buttonStyle(TactileButtonStyle(scale: 0.97))
        .foregroundStyle(Brand.ink)
        .opacity(disabled ? 0.55 : 1)
        .disabled(disabled)
    }

    private func name(_ carrier: CarrierID) -> String { catalog.info(for: carrier, language: localizer.language).displayName }

    /// "Asking Packeta…", in place of what was tapped.
    private func checking(_ spot: CarrierAskSpot) -> String? {
        guard let asking, asking.spot == spot else { return nil }
        return localizer.text("link.postcode.checking", ["carrier": name(asking.carrier)])
    }

    private func tap(_ spot: CarrierAskSpot, _ carriers: [CarrierID] = [], _ name: String? = nil) {
        DeliveryAnalytics.shared.action("parcel-carrier-ask-pick", spot: spot.rawValue, reason: reason)
        if carriers.count == 1, let carrier = carriers.first {
            ask(carrier, spot)
        } else {
            picking = CarrierAskPicking(spot: spot, name: name, carriers: carriers)
        }
    }

    private func sections(_ picking: CarrierAskPicking) -> [CarrierPickerView.PickerSection] {
        [
            .init(id: "fits", title: picking.name ?? localizer.text("picker.section.fits"), carriers: picking.carriers),
            .init(id: "used", title: localizer.text("picker.section.used"), carriers: picking.name == nil ? used : []),
        ]
    }
}
