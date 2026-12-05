import Foundation

/// An order the reader keeps before the shop sends its tracking number: a name and a note, on the list after the parcels
/// on their way and the waits for shops. Adding its number through Add turns it into a parcel with its name and note.
/// Only an account keeps them, on the service (`/api/orders`); the demo and a guest have none. The web's are
/// `src/components/orders/OrderCards.tsx` and `src/lib/parcelOrdersApi.ts`.
enum ParcelOrders {
    static let labelLimit = 80
    static let noteLimit = 1000

    /// Whether Add keeps an order by its name rather than add a parcel: for an account, when it isn't adding an order's
    /// number and no number is typed. A name typed turns its button into "Add without a number".
    static func keepsOrder(keepsOrders: Bool, addingNumberTo order: ParcelOrder?, input: String) -> Bool {
        keepsOrders && order == nil && input.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }
}

/// What an order's card holds while it is edited: its name, required, and its note, which an empty field deletes.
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
