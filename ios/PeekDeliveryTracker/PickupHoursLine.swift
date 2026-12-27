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

/// Counts `parcel-pickup-hours-shown` as a parcel's page or a shared parcel says when its pickup point is open
/// (`Localizer.pickupHoursLine`): at most once a day for each parcel while the app runs, as the web counts it on a page
/// load and Android while it runs.
@MainActor let PickupHoursShown = ShownOnceADay("parcel-pickup-hours-shown")
