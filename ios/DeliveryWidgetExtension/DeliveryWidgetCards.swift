import SwiftUI
import WidgetKit
#if os(iOS)
import UIKit
#else
import AppKit
#endif

/// A picture the app drew into the shared container, at its pixels per point.
enum DeliveryWidgetImage {
    static func load(_ file: URL, scale: Double) -> Image? {
        guard let data = try? Data(contentsOf: file) else { return nil }
        #if os(iOS)
        return UIImage(data: data, scale: scale).map(Image.init(uiImage:))
        #else
        guard let image = NSImage(data: data), let pixels = image.representations.first else { return nil }
        image.size = CGSize(width: CGFloat(pixels.pixelsWide) / scale, height: CGFloat(pixels.pixelsHigh) / scale)
        return Image(nsImage: image)
        #endif
    }
}

/// A card's pictures as the widget reads them from the shared container, light and dark.
struct DeliveryWidgetCardArt {
    struct Look {
        let mark: Image
        /// A parcel without places has no route.
        let route: Image?
    }

    let light: Look
    let dark: Look

    /// The mark, and the route as `shape` shows it, if any; nil while the mark isn't there.
    init?(_ card: DeliveryWidgetCard, route shape: DeliveryWidgetPicture?, in folder: URL) {
        func image(_ picture: DeliveryWidgetPicture, dark: Bool) -> Image? {
            DeliveryWidgetImage.load(picture.file(of: card, dark: dark, in: folder), scale: card.scale)
        }
        guard let lightMark = image(.mark, dark: false), let darkMark = image(.mark, dark: true) else { return nil }
        light = Look(mark: lightMark, route: shape.flatMap { image($0, dark: false) })
        dark = Look(mark: darkMark, route: shape.flatMap { image($0, dark: true) })
    }

    func look(_ scheme: ColorScheme) -> Look { scheme == .dark ? dark : light }
}

enum DeliveryWidgetCardColors {
    /// The light or the dark one of a pair of hex colours.
    static func color(_ pair: [String], _ scheme: ColorScheme) -> Color {
        let hex = scheme == .dark && pair.count > 1 ? pair[1] : pair.first ?? "#000000"
        let value = UInt32(hex.dropFirst(), radix: 16) ?? 0
        return Color(red: Double(value >> 16 & 255) / 255, green: Double(value >> 8 & 255) / 255, blue: Double(value & 255) / 255)
    }

    /// The page the app's list of cards stands on.
    static func page(_ scheme: ColorScheme) -> Color { color(["#F4F5F1", "#13110E"], scheme) }

    /// The app's warning colour (`Brand.warning`), which a parcel that needs the reader writes its stage in.
    static func warning(_ scheme: ColorScheme) -> Color { color(["#963E19", "#FFB184"], scheme) }

    /// The app's quieter words' grey (`Brand.secondaryText`), which reads at 4.5:1 or more on the page and the cards.
    static func secondary(_ scheme: ColorScheme) -> Color { color(["#606065", "#BCBCC2"], scheme) }
}

/// Quieter words in the app's grey on a widget in its colours. A tinted or clear widget draws the system's secondary
/// in its own way, and keeps it.
struct DeliveryWidgetSecondary: ShapeStyle {
    func resolve(in environment: EnvironmentValues) -> AnyShapeStyle {
        environment.widgetRenderingMode == .fullColor
            ? AnyShapeStyle(DeliveryWidgetCardColors.secondary(environment.colorScheme)) : AnyShapeStyle(.secondary)
    }
}

extension ShapeStyle where Self == DeliveryWidgetSecondary {
    static var widgetSecondary: DeliveryWidgetSecondary { DeliveryWidgetSecondary() }
}

/// A card's colour, with its route drawn across the top as wide as the card. A tinted, clear or inactive desktop
/// widget has no colours, and the route would show there as a blank patch: the card keeps a plain plate.
struct DeliveryWidgetCardBackground: View {
    let card: DeliveryWidgetCard
    let art: DeliveryWidgetCardArt

    @Environment(\.colorScheme) private var scheme
    @Environment(\.widgetRenderingMode) private var renderingMode

    var body: some View {
        if renderingMode == .fullColor {
            DeliveryWidgetCardColors.color(card.surface, scheme)
                .overlay(alignment: .top) {
                    art.look(scheme).route?.resizable().scaledToFit()
                }
        } else {
            Color.primary.opacity(0.12)
        }
    }
}

/// What a medium widget's two cards stand on.
struct DeliveryWidgetCardPage: View {
    @Environment(\.colorScheme) private var scheme

    var body: some View { DeliveryWidgetCardColors.page(scheme) }
}

/// A parcel's card as the app's list shows it, in its carrier's colours: the mark at the top, over the route, and the
/// parcel's name and status at the bottom. Its background is drawn apart, as a widget's own is.
struct DeliveryWidgetCardView: View {
    let parcel: DeliveryWidgetParcel
    let card: DeliveryWidgetCard
    let art: DeliveryWidgetCardArt
    /// A small widget, half a medium one, or a whole medium one.
    let shape: DeliveryWidgetPicture
    /// The status line starts with the dot for new updates, which the Parcels widget shows.
    var marked = false
    /// The one face of a card over the parcel's steps, `width` wide inside its margins and as tall as its words under Pip
    /// take. A card has none that fills its frame.
    var overSteps: (face: Face, width: CGFloat)? = nil

    @Environment(\.colorScheme) private var scheme
    @Environment(\.peekAiCopy) private var peekAiCopy
    @Environment(\.locale) private var locale

    private var ink: Color { DeliveryWidgetCardColors.color(card.ink, scheme) }
    private var day: String? { card.status == parcel.detail ? nil : parcel.detail }
    /// The status and the day on one line.
    private var line: String { day.map { "\(card.status) · \($0)" } ?? card.status }
    /// Peek AI's words as the card shows them. At the top of a whole medium widget they stand apart from the carrier's
    /// date in the bottom line, and say "not today" rather than "unlikely" beside it.
    private var peekAi: String? { shape == .wide ? parcel.peekAiAlone ?? parcel.peekAi : parcel.peekAi }
    /// What VoiceOver reads, Peek AI's words too where the card has no room to show them.
    private var spoken: String {
        ([parcel.carrier, parcel.label, line, peekAi.map(peekAiCopy.spoken)] as [String?]).compactMap { $0 }.joined(separator: ", ")
    }

    static func markHeight(_ shape: DeliveryWidgetPicture) -> CGFloat { shape == .half ? 13 : 15 }

    /// How far under its mark the words of a card start where nothing keeps them lower.
    private static let leastRoute: CGFloat = 4

    /// How far under its mark the words of a card `width` wide inside its margins start, for the parcel's name to keep off
    /// Pip: its line has a little room of its own over the letters.
    static func route(_ shape: DeliveryWidgetPicture, width: CGFloat) -> CGFloat {
        guard let floor = shape.pipFloor else { return leastRoute }
        let margin: CGFloat = shape == .half ? 10 : 16
        return max(leastRoute, (width + 2 * margin) * floor - margin - markHeight(shape) - 3)
    }

    /// What a face of the card leaves out.
    struct Face: Hashable {
        var nameLines = 1
        var showsPeekAi = false
        var showsStatus = true
        /// The day without its hours, and two lines no larger than at the usual text size.
        var wrapsSmaller = false
    }

    /// Where the words would cover Pip, the name's second line gives way, then the status of a parcel whose day can stand
    /// for it (`dayAlone`) beside Peek AI's words, then those; the others' lines are shorter, then smaller. The day always
    /// shows, over the route if it must.
    var body: some View {
        Group {
            if let overSteps {
                face(overSteps.face, under: route(width: overSteps.width))
            } else {
                GeometryReader { proxy in fitted(under: shape == .wide ? Self.leastRoute : route(width: proxy.size.width)) }
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(spoken)
        .widgetNewUpdateSaidFirst(marked)
    }

    private func route(width: CGFloat) -> CGFloat {
        art.look(scheme).route == nil ? Self.leastRoute : Self.route(shape, width: width)
    }

    private func fitted(under route: CGFloat) -> some View {
        let dayStands = parcel.dayAlone == true && day != nil
        return ViewThatFits(in: .vertical) {
            face(Face(nameLines: 2, showsPeekAi: true), under: route)
            face(Face(showsPeekAi: true), under: route)
            if dayStands, peekAi != nil { face(Face(showsPeekAi: true, showsStatus: false), under: route) }
            face(Face(nameLines: 2), under: route)
            face(Face(), under: route)
            if dayStands { face(Face(showsStatus: false), under: route) }
            face(Face(showsStatus: !dayStands, wrapsSmaller: true), under: route)
            face(Face(showsStatus: !dayStands, wrapsSmaller: true), under: Self.leastRoute)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }

    /// The mark, then the words at least `route` under it.
    private func face(_ face: Face, under route: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top, spacing: 8) {
                art.look(scheme).mark
                    .resizable()
                    .scaledToFit()
                    .frame(height: Self.markHeight(shape))
                    .accessibilityLabel(parcel.carrier)
                Spacer(minLength: 0)
                // Peek AI's own estimate at the top, as on the app's cards, where a whole medium widget has the room.
                if shape == .wide, let words = peekAi {
                    ViewThatFits(in: .horizontal) {
                        peekAiCopy.phrase(words).font(.caption).foregroundStyle(ink)
                        Color.clear.frame(width: 0, height: 0)
                    }
                }
            }
            Spacer(minLength: route)
            VStack(alignment: .leading, spacing: shape == .half ? 2 : 3) {
                Text(parcel.label)
                    .font((shape == .half ? Font.subheadline : shape == .wide ? .title3 : .headline).weight(.semibold))
                    .foregroundStyle(Color.primary)
                    .lineLimit(face.nameLines)
                    .minimumScaleFactor(0.82)
                statusLines(face)
                    .font(shape == .half ? .caption2 : .caption)
                    .foregroundStyle(ink)
                // Under the status on a smaller card, where it fits.
                if shape != .wide, face.showsPeekAi, let words = peekAi {
                    ViewThatFits(in: .horizontal) {
                        if shape == .small { peekAiCopy.phrase(words).font(.caption) }
                        peekAiCopy.phrase(words).font(.caption2)
                        Color.clear.frame(width: 0, height: 0)
                    }
                    .foregroundStyle(ink)
                }
            }
        }
    }

    /// The status and the day on one line, else the day whole on a line of its own, or alone where the face says so.
    @ViewBuilder
    private func statusLines(_ face: Face) -> some View {
        let short = parcel.stage?.short
        if let day {
            // Both ends of a window between days give way to its last day before it takes two lines; hours take them,
            // unless the card is short of room.
            let last = parcel.isBetweenDays || face.wrapsSmaller ? parcel.day ?? day : day
            let days = WidgetLine(([day, last] + last.onTwoLines).map { $0.openingLine(in: locale) }, wrapsSmaller: face.wrapsSmaller)
            if face.showsStatus {
                ViewThatFits(in: .horizontal) {
                    markedLine(WidgetLine([line]))
                    VStack(alignment: .leading, spacing: 0) {
                        markedLine(WidgetLine([card.status, short] + card.status.onTwoLines))
                        days
                    }
                }
                .dynamicTypeSize(...(face.wrapsSmaller ? DynamicTypeSize.large : .accessibility5))
            } else {
                markedLine(days)
            }
        } else {
            markedLine(WidgetLine([card.status] + card.status.onTwoLines + [short] + (short?.onTwoLines ?? []), wrapsSmaller: face.wrapsSmaller))
        }
    }

    private func markedLine(_ line: WidgetLine) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 0) {
            NewUpdateDot(shown: marked).onFirstLine()
            line
        }
    }
}

/// A parcel alone in a large widget: its card across the top, as tall as the route over a line of its name and one of its
/// status, and taller where the name would stand on Pip; under it as many of the parcel's last steps as fit, the latest
/// always.
struct DeliveryWidgetCardOverSteps: View {
    let parcel: DeliveryWidgetParcel
    let card: DeliveryWidgetCard
    let art: DeliveryWidgetCardArt
    var marked = false
    /// The widget's own, which the route is drawn under.
    let margins: EdgeInsets
    let now: Date

    private struct Look: Hashable {
        let face: DeliveryWidgetCardView.Face
        let steps: Int
    }

    /// The name keeps its second line as long as the latest step shows.
    private var looks: [Look] {
        let steps = min(parcel.steps?.count ?? 0, DeliveryWidgetSelection.steps), least = min(steps, 1)
        return (least...steps).reversed().map { Look(face: .init(nameLines: 2), steps: $0) }
            + [Look(face: .init(), steps: least), Look(face: .init(wrapsSmaller: true), steps: least)]
    }

    var body: some View {
        GeometryReader { proxy in
            // The wide route is drawn 364 by 104 and fills the widget's width.
            let width = proxy.size.width + margins.leading + margins.trailing
            ViewThatFits(in: .vertical) {
                ForEach(looks, id: \.self) { look in
                    VStack(alignment: .leading, spacing: 12) {
                        DeliveryWidgetCardView(parcel: parcel, card: card, art: art, shape: .wide, marked: marked,
                                               overSteps: (look.face, proxy.size.width))
                            .frame(minHeight: max(width * 104 / 364 + 40 - margins.top, 0))
                            .fixedSize(horizontal: false, vertical: true)
                        DeliveryWidgetSteps(steps: Array((parcel.steps ?? []).prefix(look.steps)), card: card, now: now)
                    }
                }
            }
        }
    }
}

/// A parcel's last steps, the latest first, joined by a thread: each step's words, its time, and its place.
private struct DeliveryWidgetSteps: View {
    let steps: [DeliveryWidgetStep]
    let card: DeliveryWidgetCard
    let now: Date

    @Environment(\.colorScheme) private var scheme
    @Environment(\.locale) private var locale

    var body: some View {
        let ink = DeliveryWidgetCardColors.color(card.ink, scheme)
        VStack(alignment: .leading, spacing: 0) {
            ForEach(Array(steps.enumerated()), id: \.offset) { index, step in
                HStack(alignment: .top, spacing: 10) {
                    // The thread: a dot for each step, the latest filled in.
                    VStack(spacing: 2) {
                        Circle()
                            .fill(index == 0 ? ink : ink.opacity(0.35))
                            .frame(width: 7, height: 7)
                            .padding(.top, 5)
                        if index < steps.count - 1 {
                            Capsule().fill(ink.opacity(0.22)).frame(width: 1.5).frame(maxHeight: .infinity)
                        }
                    }
                    .frame(width: 7)
                    VStack(alignment: .leading, spacing: 1) {
                        HStack(alignment: .firstTextBaseline, spacing: 8) {
                            Text(step.text)
                                .font(.footnote.weight(index == 0 ? .semibold : .regular))
                                .foregroundStyle(Color.primary)
                                .lineLimit(1)
                            Spacer(minLength: 4)
                            Text(step.time(now: now, locale: locale))
                                .font(.caption)
                                .foregroundStyle(ink)
                                .lineLimit(1)
                                .fixedSize()
                        }
                        if let place = step.place {
                            Text(place).font(.caption2).foregroundStyle(.widgetSecondary).lineLimit(1)
                        }
                    }
                    .padding(.bottom, index < steps.count - 1 ? 9 : 0)
                }
                .accessibilityElement(children: .combine)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

/// A line of a widget in the first of its wordings that shows whole, a fifth smaller where it takes that; where none does
/// at a larger text size, in the first that does at the usual one. A wording may be on two lines (`onTwoLines`), or on
/// three, no larger than at the usual text size (`onThreeLines`).
struct WidgetLine: View {
    let words: [String]
    /// The wordings on two lines are never larger than at the usual text size, for a widget short of height.
    let wrapsSmaller: Bool

    @Environment(\.dynamicTypeSize) private var typeSize

    init(_ words: [String?], wrapsSmaller: Bool = false) {
        self.words = words.compactMap(\.self).reduce(into: []) { if !$0.contains($1) { $0.append($1) } }
        self.wrapsSmaller = wrapsSmaller
    }

    private struct Wording: Hashable {
        let words: String
        let size: DynamicTypeSize
        var lines: [String] { words.components(separatedBy: "\n") }
    }

    private var wordings: [Wording] {
        let sizes = typeSize > .large ? [typeSize, .large] : [typeSize]
        return sizes.flatMap { size in words.map { Wording(words: $0, size: size) } }
            .filter { $0.size <= .large || $0.lines.count <= (wrapsSmaller ? 1 : 2) }
    }

    var body: some View {
        ViewThatFits(in: .horizontal) {
            ForEach(wordings, id: \.self) { wording in
                WidgetLineLayout {
                    ForEach(Array(wording.lines.enumerated()), id: \.offset) { _, line in
                        Text(line).lineLimit(1).minimumScaleFactor(WidgetLineLayout.floor)
                    }
                }
                .dynamicTypeSize(wording.size)
            }
        }
    }
}

/// A wording's lines, one under the other and all as small as the widest needs. Where nothing bounds them they are as
/// wide as at their smallest: `ViewThatFits`, which would take them for too wide at their full size, then keeps them
/// wherever they show whole.
private struct WidgetLineLayout: Layout {
    static let floor = 0.8

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        // Small letters are set a little wider apart: a text at four fifths of its size is wider than four fifths.
        let smallest = widest(subviews) * (Self.floor + 0.04)
        let lines = lines(in: proposal.width ?? smallest, subviews)
        return CGSize(width: proposal.width == nil ? smallest : lines.map(\.width).max() ?? 0, height: lines.map(\.height).reduce(0, +))
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var top = bounds.minY
        for (line, size) in zip(subviews, lines(in: bounds.width, subviews)) {
            line.place(at: CGPoint(x: bounds.minX, y: top), proposal: ProposedViewSize(size))
            top += size.height
        }
    }

    func explicitAlignment(of guide: VerticalAlignment, in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews,
                           cache: inout ()) -> CGFloat? {
        guard let first = subviews.first, let size = lines(in: bounds.width, subviews).first else { return nil }
        return bounds.minY + first.dimensions(in: ProposedViewSize(size))[guide]
    }

    private func widest(_ subviews: Subviews) -> CGFloat {
        subviews.map { $0.sizeThatFits(.unspecified).width }.max() ?? 0
    }

    /// Each line's size where the widest takes `width`.
    private func lines(in width: CGFloat, _ subviews: Subviews) -> [CGSize] {
        let scale = min(1, width / max(widest(subviews), 1))
        return subviews.map { line in
            let whole = line.sizeThatFits(.unspecified)
            return line.sizeThatFits(ProposedViewSize(width: (whole.width * scale).rounded(.up), height: nil))
        }
    }
}

/// A parcel's name and, at the end of its line, its stage, in a large widget's pass: the stage in its shorter words where
/// the whole would cut the name, then half the line at most.
struct ParcelPassLine: View {
    let parcel: DeliveryWidgetParcel
    let ink: Color
    @Environment(\.locale) private var locale

    var body: some View {
        let status = parcel.listLine.status
        ViewThatFits(in: .horizontal) {
            line(status)
            line(parcel.stage?.short ?? status)
        }
    }

    private func line(_ status: String) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 6) {
            Text(parcel.listName).font(.subheadline.weight(.semibold)).foregroundStyle(Color.primary)
            Spacer(minLength: 4)
            HStack(spacing: 0) {
                NewUpdateDot(shown: parcel.newUpdate == true)
                Text(status.openingLine(in: locale))
            }
            .font(.caption2).foregroundStyle(ink)
        }
        .lineLimit(1)
    }
}

/// The dot before a parcel's status line, in the app's list and the Parcels widget, on a parcel with updates since it
/// was last opened, in the line's own colour. It brings the room between itself and the words. Off, it keeps its place
/// in the line without any width, so it fades and the words slide back as it clears.
struct NewUpdateDot: View {
    let shown: Bool
    @ScaledMetric(relativeTo: .caption) private var size: CGFloat = 5
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        Circle()
            .frame(width: shown ? size : 0, height: size)
            .opacity(shown ? 0.8 : 0)
            .padding(.trailing, shown ? size : 0)
            .animation(reduceMotion ? nil : .easeOut(duration: 0.3), value: shown)
            .accessibilityHidden(true)
    }
}

extension NewUpdateDot {
    /// Before words that may wrap, aligned with their first baseline: as high on their first line as beside a single one.
    func onFirstLine() -> some View {
        alignmentGuide(.firstTextBaseline) { $0[VerticalAlignment.center] + $0.height * 0.75 }
    }
}

extension EnvironmentValues {
    /// "New update." in the widget's language, which VoiceOver says first of a parcel the Parcels widget marks.
    @Entry var widgetNewUpdateWords = ""
}

extension View {
    /// A widget's parcel, read as one, says "New update" before the rest while it is marked, as the app's list does.
    func widgetNewUpdateSaidFirst(_ marked: Bool) -> some View {
        modifier(WidgetNewUpdateSaidFirst(marked: marked))
    }
}

private struct WidgetNewUpdateSaidFirst: ViewModifier {
    let marked: Bool
    @Environment(\.widgetNewUpdateWords) private var words

    func body(content: Content) -> some View {
        content.accessibilityLabel { label in
            if marked { Text(words) }
            label
        }
    }
}

/// Peek AI's sparkle: a four-pointed star and a smaller one, as the web draws it on a 24-point grid.
struct PeekAiSparkle: Shape {
    func path(in rect: CGRect) -> Path {
        let scale = min(rect.width, rect.height) / 24
        func point(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: rect.minX + x * scale, y: rect.minY + y * scale) }
        func star(_ points: [(CGFloat, CGFloat)], into path: inout Path) {
            path.move(to: point(points[0].0, points[0].1))
            // Each arm: two controls, then its end.
            for index in stride(from: 1, to: points.count, by: 3) {
                path.addCurve(to: point(points[index + 2].0, points[index + 2].1),
                              control1: point(points[index].0, points[index].1),
                              control2: point(points[index + 1].0, points[index + 1].1))
            }
            path.closeSubpath()
        }
        var path = Path()
        star([(10, 2.5), (10.5, 7.1), (12.4, 9), (17, 9.5), (12.4, 10), (10.5, 11.9), (10, 16.5),
              (9.5, 11.9), (7.6, 10), (3, 9.5), (7.6, 9), (9.5, 7.1), (10, 2.5)], into: &path)
        star([(18.5, 13.5), (18.8, 15.8), (19.7, 16.7), (22, 17), (19.7, 17.3), (18.8, 18.2), (18.5, 20.5),
              (18.2, 18.2), (17.3, 17.3), (15, 17), (17.3, 16.7), (18.2, 15.8), (18.5, 13.5)], into: &path)
        return path
    }
}

/// "✦ Peek AI" in a pill a shade darker than what it sits on, in the words' own colour: Peek's, never the carrier's.
struct PeekAiPill: View {
    let name: String
    @ScaledMetric(relativeTo: .caption) private var sparkle: CGFloat = 10

    var body: some View {
        HStack(spacing: 3) {
            PeekAiSparkle().frame(width: sparkle, height: sparkle)
            Text(name).fontWeight(.semibold)
        }
        .lineLimit(1)
        .fixedSize()
        .padding(.leading, 4)
        .padding(.trailing, 6)
        .padding(.vertical, 1)
        .background(.foreground.opacity(0.14), in: Capsule())
    }
}

/// The pill, then Peek AI's words, which VoiceOver reads as one: "Peek AI: by 16:00". On one line, unless the words
/// `wrap`: then they run on beside the pill, which never breaks, or go under it at the largest text sizes.
struct PeekAiPhrase: View {
    let name: String
    let words: String
    /// What VoiceOver reads.
    let spoken: String
    var weight: Font.Weight = .regular
    var wraps = false

    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        Group {
            if wraps {
                let layout = typeSize.isAccessibilitySize
                    ? AnyLayout(VStackLayout(alignment: .leading, spacing: 2)) : AnyLayout(HStackLayout(alignment: .firstTextBaseline, spacing: 4))
                layout {
                    PeekAiPill(name: name)
                    Text(words).fontWeight(weight).fixedSize(horizontal: false, vertical: true)
                }
            } else {
                HStack(spacing: 4) {
                    PeekAiPill(name: name)
                    Text(words).fontWeight(weight)
                }
                .lineLimit(1)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(spoken)
    }
}

/// Peek AI's name and how VoiceOver reads its words, in the widget's language.
struct PeekAiCopy: Equatable {
    var name = "Peek AI"
    /// "Peek AI: {{words}}".
    var says = "Peek AI: {{words}}"

    /// "Peek AI: by 16:00".
    func spoken(_ words: String) -> String { says.replacingOccurrences(of: "{{words}}", with: words) }

    func phrase(_ words: String, weight: Font.Weight = .regular, wraps: Bool = false) -> PeekAiPhrase {
        PeekAiPhrase(name: name, words: words, spoken: spoken(words), weight: weight, wraps: wraps)
    }
}

extension EnvironmentValues {
    @Entry var peekAiCopy = PeekAiCopy()
}
