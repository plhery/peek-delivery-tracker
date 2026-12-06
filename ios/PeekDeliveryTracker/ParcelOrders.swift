import Foundation

/// An order the reader keeps before the shop sends its tracking number: a name and a note, on the list after the parcels
/// on their way and the waits for shops, a card each that opens the order's page. Adding its number, on that page or
/// through Add, turns it into a parcel with its name and note.
/// Only an account keeps them, on the service (`/api/orders`); the demo and a guest have none. The web's are
/// `src/components/orders/OrderCards.tsx` and `src/lib/parcelOrdersApi.ts`.
enum ParcelOrders {
    static let labelLimit = 80
    static let noteLimit = 1000

    /// Whether Add keeps an order by its name rather than add a parcel: for an account, when it isn't adding an order's
    /// number and no number is typed.
    static func keepsOrder(keepsOrders: Bool, addingNumberTo order: ParcelOrder?, input: String) -> Bool {
        keepsOrders && order == nil && input.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    /// Whether Add's tracking field says "Optional": where a name alone is kept, an account adding a parcel.
    static func numberOptional(keepsOrders: Bool, addingNumberTo order: ParcelOrder?) -> Bool {
        keepsOrders && order == nil
    }

    /// Whether Add's button can be pressed, while nothing is saving. With no number typed where a name alone is kept,
    /// a name keeps an order, and the button is off only while both fields are empty; otherwise it waits for a
    /// number Add can save (`canSave`).
    static func canAdd(keepsOrders: Bool, addingNumberTo order: ParcelOrder?, label: String, input: String,
                       canSave: Bool) -> Bool {
        if keepsOrder(keepsOrders: keepsOrders, addingNumberTo: order, input: input) {
            return !label.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        }
        return canSave
    }
}

/// What an order's page does with the text in its number field. A number Add would save as it stands, with nothing to
/// choose or give, is added to the order at once; anything more opens Add on the order with the text in it: several
/// numbers, a shop's order number, a number of Amazon's, a pickup code or a placeholder, a number whose check digit
/// is off, a carrier that asks for a postcode, a phone's digits or its own link, a shop link, or no number at all.
enum OrderNumberEntry: Equatable {
    case direct(trackingNumber: String, carrier: CarrierID, trackingURL: String?)
    case sheet

    @MainActor static func reading(_ input: String, demo: Bool, catalog: CarrierCatalog = .shared) -> OrderNumberEntry {
        let text = input.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, catalog.numbers(in: text).isEmpty, catalog.order(in: text) == nil else { return .sheet }
        let parsed = catalog.read(text)
        let number = CarrierCatalog.normalize(parsed.trackingNumber)
        guard !number.isEmpty,
              !catalog.isAmazonTrackingNumber(parsed.trackingNumber),
              !catalog.requiresAmazonAccount(parsed.carrier, trackingNumber: parsed.trackingNumber),
              !CarrierCatalog.isPickupCode(number),
              demo || !CarrierCatalog.isPlaceholderNumber(number),
              catalog.checkDigitTrouble(number) == nil else { return .sheet }
        var trackingURL: String?
        for requirement in catalog.requirements(for: parsed.carrier, trackingNumber: parsed.trackingNumber) {
            switch requirement.field {
            case .trackingURL:
                // The carrier reads its own page: the link pasted is it.
                let value = requirement.normalizedValue(parsed.trackingURL ?? "")
                guard requirement.accepts(value), let url = URL(string: value), url.scheme == "https", url.host != nil
                else { return .sheet }
                trackingURL = parsed.trackingURL
            case .dpdPostcode, .phoneDigits:
                return .sheet
            }
        }
        return .direct(trackingNumber: parsed.trackingNumber, carrier: parsed.carrier, trackingURL: trackingURL)
    }
}

/// An order's name and note as its page changes them: the name required, the note deleted by an empty field.
struct ParcelOrderEdit: Equatable {
    var label: String
    var note: String

    init(_ order: ParcelOrder) {
        label = order.label
        note = order.note ?? ""
    }

    var canSave: Bool { !label.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

    /// The name as the service keeps it, and the note as typed, or none.
    var change: (label: String, note: String?) {
        (label.trimmingCharacters(in: .whitespacesAndNewlines),
         note.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? nil : note)
    }

    /// Keeps each field to what the service takes.
    mutating func limit() {
        if label.count > ParcelOrders.labelLimit { label = String(label.prefix(ParcelOrders.labelLimit)) }
        if note.count > ParcelOrders.noteLimit { note = String(note.prefix(ParcelOrders.noteLimit)) }
    }
}

/// The body of `PATCH /api/orders/{id}`: the name, and the note, sent as null to delete it, which the generated
/// request leaves out instead.
struct ParcelOrderChange: Encodable {
    let label: String
    let note: String?

    private enum CodingKeys: String, CodingKey { case label, note }

    func encode(to encoder: any Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(label, forKey: .label)
        if let note { try container.encode(note, forKey: .note) } else { try container.encodeNil(forKey: .note) }
    }
}
