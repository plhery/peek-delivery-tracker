import SwiftUI

extension Localizer {
    /// When the pickup point a parcel waits at is open, on the point's own clock (`Parcel.pickupHours`), as the web's
    /// `pickupHoursLine`: "Open today until 19:00", today's other hours when it closes in between or hasn't opened yet, or
    /// when it opens next. A day whose hours a holiday may change (`usual`) gives them without saying "open", and none is
    /// named as the next opening. Nothing for a day the carrier told nothing of, or that an old answer doesn't reach.
    func pickupHoursLine(_ hours: PickupHours?, now: Date = Date()) -> String? {
        guard let hours, let zone = TimeZone(identifier: hours.timeZone) else { return nil }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = zone
        // The point's days and times, "2026-12-28" and "09:05", sort as they follow each other.
        func told(_ date: Date) -> PickupDay? {
            let day = calendar.dateComponents([.year, .month, .day], from: date)
            let named = String(format: "%04d-%02d-%02d", day.year ?? 0, day.month ?? 0, day.day ?? 0)
            return hours.days.first { $0.date == named }
        }
        guard let today = told(now) else { return nil }
        let clock = calendar.dateComponents([.hour, .minute], from: now)
        let time = String(format: "%02d:%02d", clock.hour ?? 0, clock.minute ?? 0)
        // A day's end, 24:00, is midnight as clocks show it.
        func wall(_ value: String) -> String { deliveryWallClock(Substring(value == "24:00" ? "00:00" : value)) }
        func ranges(_ open: [PickupOpening]) -> String {
            LittleWords.nameList(open.map { "\(wall($0.from))–\(wall($0.to))" }, locale: language.locale)
        }

        let left = today.open.filter { $0.to > time }
        if let first = left.first {
            let allDay = first.from == "00:00" && first.to == "24:00"
            if today.usual == true { return allDay ? nil : text("detail.pickupHoursUsual", ["hours": ranges(today.open)]) }
            if allDay { return text("detail.pickupOpenAlways") }
            return left.count == 1 && first.from <= time ? text("detail.pickupOpenUntil", ["time": wall(first.to)])
                : text("detail.pickupOpenToday", ["hours": ranges(left)])
        }
        // The next day it opens, as far as the carrier told its days.
        var ahead = 1
        while let date = calendar.date(byAdding: .day, value: ahead, to: now), let day = told(date), day.usual != true {
            if let opens = day.open.first.map({ wall($0.from) }) {
                if ahead == 1 { return text("detail.pickupOpensTomorrow", ["time": opens]) }
                guard let there = DateParser.deliveryDate(day.date) else { break }
                return text("detail.pickupOpensOn", ["date": shortDate(there, now: now), "time": opens])
            }
            ahead += 1
        }
        return text("detail.pickupClosed")
    }
}

/// When the pickup point is open (`Localizer.pickupHoursLine`), kept true while the page shows it.
struct PickupHoursText: View {
    let parcel: Parcel
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        TimelineView(.everyMinute) { context in
            if let line = localizer.pickupHoursLine(parcel.pickupHours, now: context.date) {
                Text(line).font(.footnote)
                    .accessibilityIdentifier("parcel.pickupHours")
                    .onAppear { PickupHoursShown.count(parcel.id, true) }
            }
        }
    }
}

/// Where a parcel waits for collection and when that point is open, with a way to get there and its address to copy: on
/// the parcel's page, and on a shared parcel's sheet.
struct PickupPointCard: View {
    let point: PickupPoint
    let parcel: Parcel
    let identity: CarrierVisualIdentity

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.openURL) private var openURL
    @State private var copied = false

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .top, spacing: 12) {
                if !typeSize.isAccessibilitySize {
                    Image(systemName: "storefront")
                        .font(.system(size: 17))
                        .foregroundStyle(identity.ink)
                        .frame(width: 40, height: 40)
                        .background(identity.surface, in: RoundedRectangle(cornerRadius: 12))
                        .accessibilityHidden(true)
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text(localizer.text("detail.pickupPoint")).font(.caption).foregroundStyle(Brand.secondaryText)
                    Text(point.name).font(.callout.weight(.semibold))
                    if let address = point.address {
                        Text(address).font(.footnote)
                    }
                    if parcel.pickupHours != nil { PickupHoursText(parcel: parcel) }
                }
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityElement(children: .combine)
            }
            // Side by side while each label reads on one line in its half; otherwise, as at the largest text sizes, one
            // under the other, each across the card.
            ViewThatFits(in: .horizontal) {
                if !typeSize.isAccessibilitySize {
                    EqualWidthRow(spacing: 8) { buttons(oneLine: true) }
                }
                VStack(spacing: 8) { buttons(oneLine: false) }
            }
        }
        .padding(16)
        .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(identity.ink.opacity(0.18)))
        .accessibilityElement(children: .contain)
    }

    @ViewBuilder private func buttons(oneLine: Bool) -> some View {
        Button {
            DeliveryAnalytics.shared.action("parcel-pickup-directions")
            if let url = point.mapsURL { openURL(url) }
        } label: {
            Label(localizer.text(point.address == nil ? "detail.pickupShowOnMap" : "detail.pickupDirections"),
                  systemImage: point.address == nil ? "magnifyingglass" : "location.fill")
                .font(.subheadline.weight(.semibold))
                .lineLimit(oneLine ? 1 : nil)
                .padding(.horizontal, 10)
                .frame(maxWidth: .infinity, minHeight: 44)
                .foregroundStyle(identity.surface)
                .background(identity.ink, in: RoundedRectangle(cornerRadius: 12))
                .contentShape(RoundedRectangle(cornerRadius: 12))
        }
        .buttonStyle(TactileButtonStyle())
        if point.address != nil {
            Button(action: copy) {
                // It keeps the size of its own words while it says it copied them, so the buttons stay where they are.
                Label(localizer.text("detail.pickupCopyAddress"), systemImage: "doc.on.doc")
                    .opacity(copied ? 0 : 1)
                    .overlay {
                        if copied { Label(localizer.text("detail.copied"), systemImage: "checkmark").fixedSize() }
                    }
                    .font(.subheadline)
                    .lineLimit(oneLine ? 1 : nil)
                    .padding(.horizontal, 10)
                    .frame(maxWidth: .infinity, minHeight: 44)
                    .foregroundStyle(.primary)
                    .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(Color.secondary.opacity(0.3)))
                    .contentShape(RoundedRectangle(cornerRadius: 12))
            }
            .buttonStyle(TactileButtonStyle())
            .accessibilityLabel(localizer.text(copied ? "detail.copied" : "detail.pickupCopyAddress"))
        }
    }

    private func copy() {
        DeliveryAnalytics.shared.action("parcel-pickup-copy", .success)
        Clipboard.string = point.query
        Haptics.success()
        copied = true
        AccessibilityNotification.Announcement(localizer.text("detail.copied")).post()
        Task {
            try? await Task.sleep(for: .seconds(2))
            copied = false
        }
    }
}

/// Views side by side in equal widths, each as wide as the widest one needs. Short of that room it asks for more than it
/// has, so a `ViewThatFits` passes it by rather than cutting a label.
private struct EqualWidthRow: Layout {
    var spacing: CGFloat

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let widest = subviews.map { $0.sizeThatFits(.unspecified).width }.max() ?? 0
        let width = max(proposal.width ?? 0, widest * CGFloat(subviews.count) + gaps(subviews))
        let column = ProposedViewSize(width: columnWidth(width, subviews), height: proposal.height)
        return CGSize(width: width, height: subviews.map { $0.sizeThatFits(column).height }.max() ?? 0)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let column = columnWidth(bounds.width, subviews)
        for (index, subview) in subviews.enumerated() {
            subview.place(at: CGPoint(x: bounds.minX + CGFloat(index) * (column + spacing), y: bounds.minY),
                          proposal: ProposedViewSize(width: column, height: bounds.height))
        }
    }

    private func gaps(_ subviews: Subviews) -> CGFloat { spacing * CGFloat(max(subviews.count - 1, 0)) }

    private func columnWidth(_ width: CGFloat, _ subviews: Subviews) -> CGFloat {
        subviews.isEmpty ? 0 : (width - gaps(subviews)) / CGFloat(subviews.count)
    }
}

/// Counts `parcel-pickup-hours-shown` as a parcel's page or a shared parcel says when its pickup point is open
/// (`Localizer.pickupHoursLine`): at most once a day for each parcel while the app runs, as the web counts it on a page
/// load and Android while it runs.
@MainActor let PickupHoursShown = ShownOnceADay("parcel-pickup-hours-shown")
