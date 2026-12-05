import SwiftUI

/// The orders the reader keeps before they have a tracking number, after the parcels on their way and the waits for
/// shops: a card each, as the web's `OrderCards` draws them. Nothing while the first read of the list is on its way.
struct OrderCards: View {
    /// Opens Add to give the order its number.
    let onAddNumber: (ParcelOrder) -> Void

    @EnvironmentObject private var store: ParcelStore
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let orders = store.orders
        if !orders.isEmpty, !(store.loading && store.parcels.isEmpty) {
            VStack(alignment: .leading, spacing: 10) {
                ForEach(orders) { order in
                    OrderCard(
                        order: order,
                        onAddNumber: { onAddNumber(order) },
                        onChange: { label, note in try await store.changeOrder(order.id, label: label, note: note) },
                        onRemove: { Task { await store.removeOrder(order.id) } }
                    )
                    .transition(.opacity.combined(with: .scale(scale: 0.97)))
                }
            }
            .animation(reduceMotion ? nil : .snappy(duration: 0.32), value: orders.map(\.id))
        }
    }
}

/// An order without a tracking number yet: drawn like a parcel still to come, with a dashed edge and no fill. It says
/// calmly that it waits for a number and offers to add it; Edit turns the card into a small form that renames it,
/// changes its note or removes it. The card opens no page of its own.
struct OrderCard: View {
    let order: ParcelOrder
    let onAddNumber: () -> Void
    let onChange: (_ label: String, _ note: String?) async throws -> Void
    let onRemove: () -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var edit: ParcelOrderEdit?
    @State private var saving = false
    @State private var errorMessage: String?
    @FocusState private var nameFocused: Bool

    private static let shape = RoundedRectangle(cornerRadius: 16, style: .continuous)

    var body: some View {
        Group {
            if edit != nil { form } else { card }
        }
        .padding(.vertical, 13)
        .padding(.horizontal, 15)
        .frame(maxWidth: .infinity, alignment: .leading)
        .overlay { Self.shape.strokeBorder(Brand.separator, style: StrokeStyle(lineWidth: 1.5, dash: [6, 4])) }
        .contentShape(Self.shape)
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("deliveries.order")
        .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: edit != nil)
    }

    private var card: some View {
        VStack(alignment: .leading, spacing: 5) {
            VStack(alignment: .leading, spacing: 5) {
                Text(order.label)
                    .font(.headline.weight(.semibold))
                    .foregroundStyle(Brand.ink)
                if let note = order.note, !note.isEmpty {
                    Text(note)
                        .font(.subheadline)
                        .foregroundStyle(Brand.inkSoft)
                        .lineLimit(2)
                }
                HStack(alignment: .firstTextBaseline, spacing: 5) {
                    Image(systemName: "hourglass").foregroundStyle(Brand.secondaryText).accessibilityHidden(true)
                    Text(localizer.text("order.status")).foregroundStyle(Brand.ink)
                }
                .font(.caption)
                .padding(.top, 2)
            }
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityElement(children: .combine)
            HStack(spacing: 0) {
                Spacer(minLength: 0)
                action(localizer.text("order.edit"), color: Brand.inkSoft, weight: .regular, id: "deliveries.order.edit") {
                    errorMessage = nil
                    edit = ParcelOrderEdit(order)
                    nameFocused = true
                }
                action(localizer.text("order.addNumber"), color: ExperimentalPalette.delivered, weight: .semibold,
                       id: "deliveries.order.addNumber", action: onAddNumber)
            }
            // The words stay where the web puts them, at the card's end; the buttons' room goes round them.
            .padding(.trailing, -10)
            .padding(.vertical, -8)
        }
    }

    private var form: some View {
        VStack(alignment: .leading, spacing: 12) {
            field(localizer.text("design.parcelTitle"), optional: false) {
                TextField(placeholder: localizer.text("design.parcelTitle"), text: binding(\.label))
                    .drawnField()
                    .focused($nameFocused)
                    .submitLabel(.done)
                    .onSubmit(save)
                    .accessibilityIdentifier("deliveries.order.name")
            }
            field(localizer.text("order.note"), optional: true) {
                TextField(placeholder: localizer.text("order.note"), text: binding(\.note), axis: .vertical)
                    .drawnField()
                    .lineLimit(2...6)
                    .accessibilityIdentifier("deliveries.order.note")
            }
            if let errorMessage {
                HStack(alignment: .top, spacing: 8) {
                    Image(systemName: "exclamationmark.triangle.fill").foregroundStyle(.red).accessibilityHidden(true)
                    Text(errorMessage).fixedSize(horizontal: false, vertical: true)
                }
                .font(.subheadline.weight(.medium))
                .foregroundStyle(Brand.ink)
                .accessibilityElement(children: .combine)
            }
            HStack(spacing: 0) {
                action(localizer.text("order.remove"), color: Brand.inkSoft, weight: .regular, id: "deliveries.order.remove") {
                    edit = nil
                    onRemove()
                }
                .padding(.leading, -10)
                Spacer(minLength: 8)
                action(localizer.text("common.cancel"), color: Brand.inkSoft, weight: .regular, id: "deliveries.order.cancel") {
                    edit = nil
                    errorMessage = nil
                }
                Button(action: save) {
                    HStack(spacing: 6) {
                        if saving { ProgressView().controlSize(.small) }
                        Text(localizer.text("order.save"))
                    }
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(ExperimentalPalette.delivered)
                    .padding(.horizontal, 10)
                    .frame(minHeight: 44)
                    .contentShape(Rectangle())
                }
                .buttonStyle(TactileButtonStyle())
                .opacity(edit?.canSave == true ? 1 : 0.45)
                .disabled(edit?.canSave != true || saving)
                .padding(.trailing, -10)
                .accessibilityIdentifier("deliveries.order.save")
            }
            .padding(.vertical, -8)
        }
        .disabled(saving)
    }

    private func field(_ title: String, optional: Bool, @ViewBuilder input: () -> some View) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(title).font(.subheadline.weight(.medium))
                if optional { Text(localizer.text("add.optional")).font(.caption).foregroundStyle(Brand.secondaryText) }
            }
            .foregroundStyle(Brand.ink)
            .accessibilityHidden(true)
            input()
                .font(.body)
                .accessibilityLabel(title)
                .padding(12)
                .background(Brand.raised, in: RoundedRectangle(cornerRadius: 12))
                .overlay { RoundedRectangle(cornerRadius: 12).strokeBorder(Brand.sheetLine(0.3), lineWidth: 1) }
        }
    }

    private func binding(_ path: WritableKeyPath<ParcelOrderEdit, String>) -> Binding<String> {
        Binding(
            get: { edit?[keyPath: path] ?? "" },
            set: { value in
                guard var current = edit else { return }
                current[keyPath: path] = value
                current.limit()
                edit = current
            }
        )
    }

    private func action(_ title: String, color: Color, weight: Font.Weight, id: String,
                        action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.footnote.weight(weight))
                .foregroundStyle(color)
                .multilineTextAlignment(.trailing)
                .padding(.horizontal, 10)
                .frame(minHeight: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(TactileButtonStyle())
        .accessibilityIdentifier(id)
    }

    private func save() {
        guard let edit, edit.canSave, !saving else { return }
        let change = edit.change
        saving = true
        errorMessage = nil
        Task {
            do {
                try await onChange(change.label, change.note)
                self.edit = nil
            } catch where error.isCancellation {
            } catch {
                errorMessage = localizer.errorMessage(error, fallback: "order.failed")
            }
            saving = false
        }
    }
}
