import simd
import SwiftUI
#if os(iOS)
import UIKit
#endif

// MARK: - Map data

/// Countries, borders, lakes and cities from `World.json`, the Natural Earth data the web map
/// draws. It ships with the app, so showing a parcel's journey asks no map service anything.
final class WorldAtlas: Sendable {
    enum Detail: Sendable { case coarse, fine }

    /// A shape with the smallest cap around it, so a view can skip what it cannot see.
    /// Points are unit vectors: projecting one takes three dot products.
    struct Part: Sendable {
        let rings: [[SIMD3<Double>]]
        let center: SIMD3<Double>
        let radius: Double
    }

    struct Country: Sendable {
        let code: String
        let name: String
        let label: GeoPoint?
        /// Natural Earth's label rank: 1 for the largest countries, up to 10.
        let rank: Int
        let parts: [Part]
    }

    struct City: Sendable, Decodable {
        let point: GeoPoint
        let name: String
        let rank: Int

        init(from decoder: Decoder) throws {
            var values = try decoder.unkeyedContainer()
            let longitude = try values.decode(Double.self)
            point = GeoPoint(longitude: longitude, latitude: try values.decode(Double.self))
            name = try values.decode(String.self)
            rank = try values.decode(Int.self)
        }
    }

    struct Layer: Sendable {
        let land: [Part]
        let borders: [Part]
        /// In the file's order, which decides which names win when they collide.
        let countries: [Country]
        let byCode: [String: Country]
    }

    let coarse: Layer
    let fine: Layer
    let lakes: [Part]
    /// Major cities, most prominent first.
    let cities: [City]

    /// Parsed once, off the main thread, when a map first needs it.
    static let bundled = Task.detached(priority: .userInitiated) { () -> WorldAtlas? in
        guard let url = Bundle.main.url(forResource: "World", withExtension: "json"),
              let data = try? Data(contentsOf: url) else { return nil }
        return try? WorldAtlas(data: data)
    }

    func layer(_ detail: Detail) -> Layer { detail == .fine ? fine : coarse }

    /// Where a country's name sits: country-only scans and destinations are drawn there.
    func label(of country: String) -> GeoPoint? { coarse.byCode[country]?.label }

    private struct File: Decodable {
        struct Entry: Decodable {
            let code: String?
            let name: String
            let label: [Double]?
            let rank: Int
            let polygons: [[[Int]]]
        }

        let precision: Double
        let arcs: [String: [[Int]]]
        let borders: [Int]
        let countries: [Entry]
        let lakes: [[Int]]
        let cities: [City]
    }

    /// The file stores shared arcs once, so neighbouring borders always line up.
    init(data: Data) throws {
        let file = try JSONDecoder().decode(File.self, from: data)
        let decode = { (flat: [Int]) -> [SIMD3<Double>] in
            var points: [SIMD3<Double>] = []
            points.reserveCapacity(flat.count / 2)
            var x = 0
            var y = 0
            var index = 0
            while index + 1 < flat.count {
                x += flat[index]
                y += flat[index + 1]
                points.append(GeoPoint(longitude: Double(x) / file.precision, latitude: Double(y) / file.precision).vector)
                index += 2
            }
            return points
        }
        let layer = { (detail: String) -> Layer in
            let arcs = (file.arcs[detail] ?? []).map(decode)
            let ring = { (indexes: [Int]) -> [SIMD3<Double>] in
                var points: [SIMD3<Double>] = []
                for index in indexes {
                    let arc = index < 0 ? Array(arcs[~index].reversed()) : arcs[index]
                    points.append(contentsOf: points.isEmpty ? arc[...] : arc.dropFirst())
                }
                return points
            }
            var land: [Part] = []
            var countries: [Country] = []
            for entry in file.countries {
                let parts = entry.polygons
                    .map { $0.map(ring).filter { $0.count >= 4 } }
                    .filter { !$0.isEmpty }
                    .map { Self.part($0, outline: $0[0]) }
                land += parts
                guard let code = entry.code, !code.isEmpty else { continue }
                let label = entry.label.flatMap { $0.count == 2 ? GeoPoint(longitude: $0[0], latitude: $0[1]) : nil }
                countries.append(Country(code: code, name: entry.name, label: label, rank: entry.rank, parts: parts))
            }
            let borders = file.borders.filter { arcs.indices.contains($0) }.map { Self.part([arcs[$0]], outline: arcs[$0]) }
            return Layer(land: land, borders: borders, countries: countries,
                         byCode: Dictionary(countries.map { ($0.code, $0) }, uniquingKeysWith: { first, _ in first }))
        }
        coarse = layer("coarse")
        fine = layer("fine")
        lakes = file.lakes.map { flat in
            let points = decode(flat)
            return Self.part([points], outline: points)
        }
        cities = file.cities
    }

    private static func part(_ rings: [[SIMD3<Double>]], outline: [SIMD3<Double>]) -> Part {
        let sum = outline.reduce(SIMD3<Double>.zero, +)
        let length = simd_length(sum)
        let center = length > 1e-9 ? sum / length : (outline.first ?? SIMD3(1, 0, 0))
        let radius = outline.reduce(0.0) { max($0, acos(max(-1, min(1, simd_dot(center, $1))))) }
        return Part(rings: rings, center: center, radius: radius)
    }
}

// MARK: - Camera

/// Where the map looks from. One orthographic projection serves every scale: zoomed out it is
/// a globe, zoomed in it is a flat map, so the camera moves between the two without a switch.
struct GlobeCamera: Equatable, Sendable {
    var center: GeoPoint
    /// The globe's radius, in points.
    var scale: Double
    /// Where the center sits on screen.
    var offset: CGPoint
}

extension GlobeCamera {
    /// Frames the points in `box`, never closer than `minimumKilometres` across, and shows the
    /// whole globe past `globeAbove` radians. `tilt` looks at a long route from nearer the
    /// equator: seen from the side, a great circle bows toward the pole, the way flights do.
    static func fit(_ points: [GeoPoint], in box: CGRect, minimumKilometres: Double, globeAbove: Double = 2.4,
                    tilt: Bool = false) -> GlobeCamera {
        let mean = GeoPoint.mean(points)
        let center = tilt ? tilted(points, around: mean) : mean
        let radius = min(box.width, box.height) / 2
        let middle = CGPoint(x: box.midX, y: box.midY)
        if GeoPoint.extent(points) > globeAbove {
            return GlobeCamera(center: center, scale: radius * 0.94, offset: middle)
        }
        let unit = GlobeProjection(GlobeCamera(center: center, scale: 1, offset: .zero))
        let projected = points.map { point -> CGPoint in
            let vector = point.vector
            return unit.facing(vector) >= 0 ? unit.screen(vector) : .zero
        }
        let minimum = minimumKilometres / GeoPoint.earthKilometres
        let xs = projected.map(\.x)
        let ys = projected.map(\.y)
        let minX = xs.min() ?? 0, maxX = xs.max() ?? 0, minY = ys.min() ?? 0, maxY = ys.max() ?? 0
        // Never zoom out past the whole globe.
        let scale = max(radius * 0.94, min(box.width / max(maxX - minX, minimum), box.height / max(maxY - minY, minimum)))
        return GlobeCamera(center: center, scale: scale,
                           offset: CGPoint(x: middle.x - scale * (minX + maxX) / 2, y: middle.y - scale * (minY + maxY) / 2))
    }

    private static func tilted(_ points: [GeoPoint], around center: GeoPoint) -> GeoPoint {
        guard var pair = points.first.map({ ($0, $0) }) else { return center }
        var extent = 0.0
        for a in points {
            for b in points {
                let angle = a.angle(to: b)
                if angle > extent {
                    extent = angle
                    pair = (a, b)
                }
            }
        }
        let angle = min(0.5, extent * 0.32)
        guard angle >= 0.05 else { return center }
        var normal = simd_cross(pair.0.vector, pair.1.vector)
        let length = simd_length(normal)
        normal /= length > 0 ? length : 1
        let middle = center.vector
        // Step off the route toward the equator.
        if normal.z * middle.z > 0 { normal = -normal }
        return GeoPoint(middle * cos(angle) + normal * sin(angle))
    }

    /// Flies between cameras, easing out to a wider view when the move is long.
    static func flight(from: GlobeCamera, to: GlobeCamera, viewport: Double) -> (Double) -> GlobeCamera {
        let travel = from.center.angle(to: to.center) * min(from.scale, to.scale)
        let lift = travel > viewport ? min(log(travel / viewport) * 0.8, 2.2) : 0
        let a = log(from.scale)
        let b = log(to.scale)
        return { t in
            GlobeCamera(
                center: from.center.interpolated(to: to.center, t),
                scale: exp(a + (b - a) * t - lift * sin(.pi * t)),
                offset: CGPoint(x: from.offset.x + (to.offset.x - from.offset.x) * t,
                                y: from.offset.y + (to.offset.y - from.offset.y) * t)
            )
        }
    }

    static func flightDuration(from: GlobeCamera, to: GlobeCamera) -> Double {
        min(1.5, 0.7 + from.center.angle(to: to.center) * 0.5 + abs(log(to.scale / from.scale)) * 0.12)
    }

    static func easeInOut(_ t: Double) -> Double { t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2 }

    /// Zooms by `ratio` about a point on screen, from the whole globe down to a town. A globe
    /// that no longer fills the view drifts back to `middle`, so zooming out never loses it.
    func zoomed(by ratio: Double, around anchor: CGPoint, middle: CGPoint, viewport: Double) -> GlobeCamera {
        let whole = viewport / 2
        let scale = max(whole * 0.9, min(viewport / (20 / GeoPoint.earthKilometres), self.scale * ratio))
        let k = scale / self.scale
        let settle = max(0, min(1, (whole * 2.5 - scale) / (whole * 1.5)))
        let x = anchor.x + (offset.x - anchor.x) * k
        let y = anchor.y + (offset.y - anchor.y) * k
        return GlobeCamera(center: center, scale: scale, offset: CGPoint(x: x + (middle.x - x) * settle, y: y + (middle.y - y) * settle))
    }

    /// Where the sun is overhead, accurate to a degree or so: enough for a soft night side.
    static func subsolarPoint(_ date: Date) -> GeoPoint {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "UTC") ?? .current
        let parts = calendar.dateComponents([.year, .hour, .minute], from: date)
        let start = calendar.date(from: DateComponents(year: parts.year, month: 1, day: 1))
            .map { $0.addingTimeInterval(-86_400) } ?? date
        let day = date.timeIntervalSince(start) / 86_400
        let declination = -23.44 * cos(2 * .pi / 365 * (day + 10))
        let hours = Double(parts.hour ?? 0) + Double(parts.minute ?? 0) / 60
        return GeoPoint(longitude: (-15 * (hours - 12) + 540).truncatingRemainder(dividingBy: 360) - 180, latitude: declination)
    }
}

/// The orthographic projection for one camera.
struct GlobeProjection {
    let camera: GlobeCamera
    /// Toward the viewer through the camera's center, and the directions of screen right and up there.
    let forward: SIMD3<Double>
    let east: SIMD3<Double>
    let north: SIMD3<Double>

    init(_ camera: GlobeCamera) {
        self.camera = camera
        let lambda = camera.center.longitude * .pi / 180
        let phi = camera.center.latitude * .pi / 180
        forward = SIMD3(cos(phi) * cos(lambda), cos(phi) * sin(lambda), sin(phi))
        east = SIMD3(-sin(lambda), cos(lambda), 0)
        north = SIMD3(-sin(phi) * cos(lambda), -sin(phi) * sin(lambda), cos(phi))
    }

    /// Above 0 the point faces the viewer; below 0 it is behind the globe.
    func facing(_ vector: SIMD3<Double>) -> Double { simd_dot(vector, forward) }

    func screen(_ vector: SIMD3<Double>) -> CGPoint {
        CGPoint(x: camera.offset.x + camera.scale * simd_dot(vector, east),
                y: camera.offset.y - camera.scale * simd_dot(vector, north))
    }

    func project(_ point: GeoPoint) -> CGPoint { screen(point.vector) }

    /// On the near side, with a little margin before the rim.
    func sees(_ point: GeoPoint) -> Bool { facing(point.vector) > sin(0.02) }

    /// The place under a screen point, if the globe covers it.
    func invert(_ point: CGPoint) -> GeoPoint? {
        let x = (point.x - camera.offset.x) / camera.scale
        let y = (camera.offset.y - point.y) / camera.scale
        let squared = x * x + y * y
        guard squared <= 1 else { return nil }
        return GeoPoint(east * x + north * y + forward * (1 - squared).squareRoot())
    }
}

// MARK: - Geometry

enum MapGeometry {
    /// A closed outline for an even-odd fill. Where the ring passes behind the globe, the outline
    /// follows the rim, turning as the ring turns seen from behind. That outlines the visible part
    /// of any shape clear of the point straight behind the globe. A shape around that point would
    /// fill its hidden side instead, so it also takes in the whole `disk`: `around` says whether
    /// the shape contains that point.
    static func addRing(_ path: inout Path, _ ring: [SIMD3<Double>], _ projection: GlobeProjection, around: Bool = false,
                        disk: Path) {
        defer { if around { path.addPath(disk) } }
        let facing = ring.map(projection.facing)
        // Where a point lies seen from behind, around the point straight behind the globe.
        let behind = { (vector: SIMD3<Double>) in SIMD2(simd_dot(vector, projection.east), simd_dot(vector, projection.north)) }
        let turn = { (a: SIMD2<Double>, b: SIMD2<Double>) in atan2(a.x * b.y - a.y * b.x, simd_dot(a, b)) }
        // Start in front, so every stretch behind has both its ends on the rim.
        guard let start = facing.firstIndex(where: { $0 >= 0 }) else {
            // All of it behind: the rim all the way round if it winds around that point, else nothing.
            guard let last = ring.last else { return }
            var turned = 0.0
            var previous = behind(last)
            for vector in ring {
                turned += turn(previous, behind(vector))
                previous = behind(vector)
            }
            if abs(turned) > .pi { path.addPath(disk) }
            return
        }
        path.move(to: projection.screen(ring[start]))
        // Where the ring went behind the globe, how far round it has turned since, and the last point it passed there.
        var hidden: (from: Double, turned: Double, last: SIMD2<Double>)?
        for step in 1...ring.count {
            let a = (start + step - 1) % ring.count
            let b = (start + step) % ring.count
            if facing[b] >= 0 {
                if let stretch = hidden {
                    let edge = behind(horizon(ring[a], facing[a], ring[b], facing[b]))
                    // Angles on the rim run the other way on screen, whose y points down.
                    path.addRelativeArc(center: projection.camera.offset, radius: projection.camera.scale,
                                        startAngle: .radians(-stretch.from), delta: .radians(-(stretch.turned + turn(stretch.last, edge))))
                    hidden = nil
                }
                path.addLine(to: projection.screen(ring[b]))
            } else if let stretch = hidden {
                hidden = (stretch.from, stretch.turned + turn(stretch.last, behind(ring[b])), behind(ring[b]))
            } else {
                let edge = horizon(ring[a], facing[a], ring[b], facing[b])
                path.addLine(to: projection.screen(edge))
                let point = behind(edge)
                hidden = (atan2(point.y, point.x), turn(point, behind(ring[b])), behind(ring[b]))
            }
        }
        path.closeSubpath()
    }

    /// The visible part of a cap `radius` radians around `center`, for an even-odd fill. Its circle
    /// has a corner nearest the point behind the globe, so the outline and `around` always agree
    /// on which side of the circle that point lies.
    static func cap(around center: SIMD3<Double>, radius: Double, _ projection: GlobeProjection, disk: Path) -> Path {
        var path = Path()
        addRing(&path, circle(around: center, radius: radius, from: -projection.forward), projection,
                around: projection.facing(center) < -cos(radius), disk: disk)
        return path
    }

    /// A country or lake, each ring outlined as `addRing` describes.
    static func addPart(_ path: inout Path, _ part: WorldAtlas.Part, _ projection: GlobeProjection, disk: Path) {
        // Only a part whose cap reaches the point behind the globe can surround it.
        let reaches = acos(max(-1, min(1, -simd_dot(part.center, projection.forward)))) <= part.radius
        for ring in part.rings {
            addRing(&path, ring, projection, around: reaches && surroundsBack(ring, projection), disk: disk)
        }
    }

    /// Seen from the point behind the globe (a stereographic view), whether the ring winds around it.
    private static func surroundsBack(_ ring: [SIMD3<Double>], _ projection: GlobeProjection) -> Bool {
        let points = ring.compactMap { vector -> SIMD2<Double>? in
            let distance = 1 - projection.facing(vector)
            guard distance > 1e-9 else { return nil }
            return SIMD2(simd_dot(vector, projection.east), simd_dot(vector, projection.north)) / distance
        }
        guard let last = points.last else { return false }
        var turn = 0.0
        var previous = last
        for point in points {
            turn += atan2(previous.x * point.y - previous.y * point.x, simd_dot(previous, point))
            previous = point
        }
        return abs(turn) > .pi
    }

    /// An open line, cut where it passes behind the globe.
    static func addLine(_ path: inout Path, _ line: [SIMD3<Double>], _ projection: GlobeProjection) {
        var previous: (vector: SIMD3<Double>, facing: Double)?
        var drawing = false
        for vector in line {
            let facing = projection.facing(vector)
            if facing >= 0 {
                if drawing {
                    path.addLine(to: projection.screen(vector))
                } else {
                    if let previous, previous.facing < 0 {
                        path.move(to: projection.screen(horizon(previous.vector, previous.facing, vector, facing)))
                        path.addLine(to: projection.screen(vector))
                    } else {
                        path.move(to: projection.screen(vector))
                    }
                    drawing = true
                }
            } else if drawing, let previous {
                path.addLine(to: projection.screen(horizon(previous.vector, previous.facing, vector, facing)))
                drawing = false
            }
            previous = (vector, facing)
        }
    }

    private static func horizon(_ a: SIMD3<Double>, _ facingA: Double, _ b: SIMD3<Double>, _ facingB: Double) -> SIMD3<Double> {
        let point = a + (b - a) * (facingA / (facingA - facingB))
        let length = simd_length(point)
        return length > 0 ? point / length : point
    }

    /// The great circle from `a` to `b`, sampled finely enough to curve smoothly.
    static func greatCircle(_ a: GeoPoint, _ b: GeoPoint) -> [SIMD3<Double>] {
        let steps = max(2, Int((a.angle(to: b) / 0.02).rounded(.up)))
        return (0...steps).map { a.interpolated(to: b, Double($0) / Double(steps)).vector }
    }

    /// A circle on the sphere, `radius` radians around `center`, starting on the side facing `from`.
    static func circle(around center: SIMD3<Double>, radius: Double, steps: Int = 60, from: SIMD3<Double>? = nil) -> [SIMD3<Double>] {
        let helper: SIMD3<Double> = abs(center.z) < 0.9 ? SIMD3(0, 0, 1) : SIMD3(1, 0, 0)
        let aim = from.map { $0 - center * simd_dot($0, center) }
        let u = aim.flatMap { simd_length($0) > 1e-9 ? simd_normalize($0) : nil } ?? simd_normalize(simd_cross(center, helper))
        let w = simd_cross(center, u)
        return (0..<steps).map { step in
            let theta = Double(step) / Double(steps) * 2 * .pi
            return center * cos(radius) + (u * cos(theta) + w * sin(theta)) * sin(radius)
        }
    }

    /// Meridians and parallels every 30°, the grid that shows the globe's curve.
    static let graticule: [[SIMD3<Double>]] = {
        var lines: [[SIMD3<Double>]] = []
        for longitude in stride(from: -180.0, to: 180, by: 30) {
            let limit = longitude.truncatingRemainder(dividingBy: 90) == 0 ? 90.0 : 80.0
            lines.append(stride(from: -limit, through: limit, by: 2.5).map { GeoPoint(longitude: longitude, latitude: $0).vector })
        }
        for latitude in stride(from: -60.0, through: 60, by: 30) {
            lines.append(stride(from: -180.0, through: 180, by: 2.5).map { GeoPoint(longitude: $0, latitude: latitude).vector })
        }
        return lines
    }()
}

// MARK: - Colours

/// Every colour the map draws with, so a card can tint it in its own ink.
struct MapPalette {
    /// Nil leaves the card showing through.
    var space: Color?
    var ocean: Color?
    var land: Color
    /// Drawn over the land of countries the parcel passed through.
    var visited: Color
    /// What shows up close: built-up areas a shade off the land, roads a little further off it.
    var urban: Color
    var road: Color
    var border: Color
    var night: Color?
    var grid: Color?
    var limb: Color?
    var shade: Color?
    var route: Color
    var routeMuted: Color
    var accent: Color
    var label: Color
    var labelStrong: Color
    var labelBackground: Color
    var dotRing: Color
    var currentRing: Color
    /// The card's ink and surface, which Pip is drawn in; nil on a map with no card.
    var card: (ink: Color, surface: Color)?

    /// The full map: quiet greens in light and warm kraft greys in dark, with the carrier's colour on the parcel. Pip
    /// beside it is in the map's own ink, whoever carries the parcel: a deeper green of the land in light, a warm
    /// shade of it in dark. A carrier's colour can clash with the map.
    ///
    /// In dark the urban areas, roads, grid, rim and visited countries sit a hair further off what they stand on than
    /// an even mix would put them, so each stands out at least as much as on the green map before.
    static func map(accent: Color, in colorScheme: ColorScheme) -> MapPalette {
        let ocean = Brand.color(light: "#F4F6F1", dark: "#1B1915")
        return MapPalette(
            space: Brand.color(light: "#E9ECE5", dark: "#0F0D0A"),
            ocean: ocean,
            land: Brand.color(light: "#DFE4D8", dark: "#36322B"),
            visited: accent.opacity(colorScheme == .dark ? 0.135 : 0.13),
            urban: Brand.color(light: "#D2D7CB", dark: "#454038"),
            road: Brand.color(light: "#BDC2B7", dark: "#59564F"),
            border: ocean,
            night: adaptive(light: rgb(24, 34, 40, 0.10), dark: rgb(0, 0, 0, 0.34)),
            grid: adaptive(light: rgb(32, 37, 30, 0.06), dark: rgb(250, 246, 235, 0.042)),
            limb: adaptive(light: rgb(32, 37, 30, 0.09), dark: rgb(250, 246, 235, 0.11)),
            shade: adaptive(light: rgb(32, 45, 32, 0.07), dark: rgb(0, 0, 0, 0.26)),
            route: Brand.ink,
            routeMuted: Brand.ink.opacity(0.38),
            accent: accent,
            label: Brand.inkSoft,
            labelStrong: Brand.ink,
            labelBackground: adaptive(light: rgb(255, 255, 255, 0.84), dark: rgb(31, 28, 23, 0.82)),
            dotRing: ocean,
            // In the dark a paper ring would hardly part from the ocean, so the dot is cut out of the map instead.
            currentRing: Brand.color(light: "#FFFFFF", dark: "#060504"),
            card: (Brand.color(light: "#55654B", dark: "#CFBFA3"), ocean)
        )
    }

    /// How much of a card's ink its engraving's land takes, and a country the parcel passed through over that land.
    /// Words a card writes over its map read on both (`Brand.readableOnMap`).
    static let landInk: CGFloat = 0.10
    static let visitedInk: CGFloat = 0.17

    /// The card's engraving: the carrier's ink on the card's own colour.
    static func tint(ink: Color, surface: Color) -> MapPalette {
        MapPalette(
            space: nil, ocean: nil, land: ink.opacity(landInk), visited: ink.opacity(visitedInk), urban: ink.opacity(0.07), road: ink.opacity(0.18),
            border: surface.opacity(0.8),
            night: nil, grid: nil, limb: ink.opacity(0.16), shade: nil, route: ink, routeMuted: ink.opacity(0.45),
            accent: ink, label: ink, labelStrong: ink, labelBackground: surface.opacity(0.92), dotRing: surface,
            currentRing: Brand.paper, card: (ink, surface)
        )
    }

    /// The same engraving with the route in a pale ink and no bright ring, where it is part of a card's picture rather than its subject.
    static func quietTint(ink: Color, surface: Color) -> MapPalette {
        var palette = tint(ink: ink, surface: surface)
        palette.route = surface.mix(with: ink, by: 0.38, in: .device)
        palette.routeMuted = ink.opacity(0.24)
        palette.accent = palette.route
        palette.currentRing = surface
        palette.card = nil
        return palette
    }

    private static func rgb(_ red: CGFloat, _ green: CGFloat, _ blue: CGFloat, _ alpha: CGFloat) -> PlatformColor {
        PlatformColor(red: red / 255, green: green / 255, blue: blue / 255, alpha: alpha)
    }

    private static func adaptive(light: PlatformColor, dark: PlatformColor) -> Color {
        #if os(macOS)
        Color(nsColor: NSColor(name: nil) { $0.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua ? dark : light })
        #else
        Color(uiColor: UIColor { $0.userInterfaceStyle == .dark ? dark : light })
        #endif
    }
}

// MARK: - Layout

enum MapLabels: Sendable { case all, ends, none }

/// Everything drawn over the land: legs, stops, place names, pointers to far ends, and where Pip stands.
struct MapOverlay {
    /// `estimate`: the way still to go to a town the map only estimates.
    enum LegKind { case travelled, approximate, remaining, estimate }
    enum DotKind { case origin, stop, current, lastKnown, area, destination, estimate }
    enum LabelKind { case current, end, stop, area, context, city }

    struct Leg { let path: Path; let kind: LegKind }
    struct Dot { let point: CGPoint; let kind: DotKind }
    struct Label { let frame: CGRect; let text: String; let kind: LabelKind }
    struct Pointer { let center: CGPoint; let width: CGFloat; let angle: Double; let name: String; let detail: String }

    private(set) var legs: [Leg] = []
    private(set) var dots: [Dot] = []
    private(set) var labels: [Label] = []
    private(set) var pointers: [Pointer] = []
    private(set) var pip: PipPlacement?

    /// How much of the journey the map shows: a point for each place it names, and half of one for Pip when he has a spot.
    var shown: Double { Double(labels.count) + (pip == nil ? 0 : 0.5) }

    enum Fonts {
        static let label = PlatformFont.systemFont(ofSize: 11.5, weight: .medium)
        static let area = PlatformFont.systemFont(ofSize: 10.5, weight: .medium)
        static let context = PlatformFont.systemFont(ofSize: 9.5, weight: .medium)
        static let city = PlatformFont.systemFont(ofSize: 10, weight: .regular)
        static let pointerName = PlatformFont.systemFont(ofSize: 11, weight: .semibold)
        static let pointerDetail = PlatformFont.systemFont(ofSize: 11, weight: .regular)

        static func width(_ text: String, _ font: PlatformFont, tracking: CGFloat = 0) -> CGFloat {
            ceil((text as NSString).size(withAttributes: [.font: font]).width) + tracking * CGFloat(text.count)
        }
    }

    /// A town is named once, however many of its sites the parcel passed through.
    private static let sameTownKilometres = 30.0
    /// The room two dots need between their rings to read as two places: closer, they are one mark.
    private static let markAir: CGFloat = 3

    /// How a stop is marked: the parcel's place, or its last known one, the first place, a place on the way, or a country.
    private static func dotKind(_ route: ParcelRoute, _ index: Int) -> DotKind {
        let area = route.stops[index].place.isCountry
        if index == route.stops.count - 1 { return route.latestLocated ? .current : area ? .area : .lastKnown }
        return area ? .area : index == 0 ? .origin : .stop
    }

    /// A leg as it is drawn, sampled along its curve: a short hop bows slightly to the left of travel, a long one follows the globe.
    static func track(from a: GeoPoint, to b: GeoPoint, kilometres: Double, _ projection: GlobeProjection)
        -> (hop: (start: CGPoint, control: CGPoint, end: CGPoint)?, points: [CGPoint]) {
        guard kilometres < 900 && projection.sees(a) && projection.sees(b) else {
            return (nil, (0...120).map { a.interpolated(to: b, Double($0) / 120) }.filter(projection.sees).map(projection.project))
        }
        let start = projection.project(a)
        let end = projection.project(b)
        let distance = hypot(end.x - start.x, end.y - start.y)
        let length = distance > 0 ? distance : 1
        let bend = min(length * 0.18, 70)
        let control = CGPoint(x: (start.x + end.x) / 2 + (end.y - start.y) / length * bend,
                              y: (start.y + end.y) / 2 - (end.x - start.x) / length * bend)
        let steps = max(8, Int((length / 3).rounded(.up)))
        return ((start, control, end), (0...steps).map { step in
            let t = CGFloat(step) / CGFloat(steps)
            return CGPoint(x: (1 - t) * (1 - t) * start.x + 2 * (1 - t) * t * control.x + t * t * end.x,
                           y: (1 - t) * (1 - t) * start.y + 2 * (1 - t) * t * control.y + t * t * end.y)
        })
    }

    /// `towns` are the towns of the tiles in view, on a map that shows its close-ups in full. `covered` is a box the card
    /// writes over the map, such as a second carrier's mark, and `buttons` the box of the buttons it puts over its top:
    /// the names, Pip and the chips on the edge keep clear of both.
    init(route: ParcelRoute, camera: GlobeCamera, size: CGSize, insets: EdgeInsets, labels labelSet: MapLabels,
         sites: Bool = false, mode: ParcelRoute.Mode, context: Bool, atlas: WorldAtlas, locale: Locale,
         countryName: (String) -> String, pip request: PipRequest? = nil, towns: [DetailTile.Town]? = nil, covered: CGRect? = nil,
         buttons: CGRect? = nil, distanceUnit: DistanceUnit = .kilometres) {
        let projection = GlobeProjection(camera)
        let visible = { (point: GeoPoint) in projection.sees(point) }
        let at = { (point: GeoPoint) in projection.project(point) }
        let inside = { (point: CGPoint, margin: CGFloat) -> Bool in
            point.x > insets.leading + margin && point.x < size.width - insets.trailing - margin
                && point.y > insets.top + margin && point.y < size.height - insets.bottom - margin
        }
        let fits = { (box: CGRect, margin: CGFloat) -> Bool in
            inside(CGPoint(x: box.minX, y: box.minY), margin) && inside(CGPoint(x: box.maxX, y: box.maxY), margin)
                && inside(CGPoint(x: box.maxX, y: box.minY), margin) && inside(CGPoint(x: box.minX, y: box.maxY), margin)
        }

        // A leg as it is drawn, and sampled along its curve so names and Pip can keep off it.
        let legPath = { (a: GeoPoint, b: GeoPoint, kilometres: Double) -> (path: Path, track: [CGPoint]) in
            var path = Path()
            let drawn = Self.track(from: a, to: b, kilometres: kilometres, projection)
            if let hop = drawn.hop {
                // Short hops bow slightly: a hop, not a road.
                path.move(to: hop.start)
                path.addQuadCurve(to: hop.end, control: hop.control)
            } else {
                MapGeometry.addLine(&path, MapGeometry.greatCircle(a, b), projection)
            }
            return (path, drawn.points)
        }
        // Places too close to tell apart in this frame are one mark, drawn and named for all of them: the parcel's place,
        // else the first, else the newest. The route runs to that mark, and a hop between its places, which the dot would
        // hide, is left out. Closer up, each place has its own mark again.
        let kinds = route.stops.indices.map { Self.dotKind(route, $0) }
        let last = route.stops.count - 1
        let order = last < 0 ? [] : [last] + (last > 0 ? [0] : []) + (last > 1 ? Array((1..<last).reversed()) : [])
        var marks: [(index: Int, point: CGPoint, radius: CGFloat)] = []
        var markOf = Array(route.stops.indices)
        for index in order where visible(route.stops[index].place.point) {
            let point = at(route.stops[index].place.point)
            let radius = MapPainter.dotRadius(kinds[index], quiet: false)
            if let under = marks.first(where: { hypot($0.point.x - point.x, $0.point.y - point.y) < $0.radius + radius + Self.markAir }) {
                markOf[index] = under.index
            } else {
                marks.append((index, point, radius))
            }
        }
        let shows = { (index: Int) in markOf[index] == index }

        var tracks: [[CGPoint]] = []
        // Each leg runs from one stop to the next.
        for (index, leg) in route.legs.enumerated() where index + 1 < markOf.count && markOf[index] != markOf[index + 1] {
            let drawn = legPath(route.stops[markOf[index]].place.point, route.stops[markOf[index + 1]].place.point, leg.kilometres)
            legs.append(Leg(path: drawn.path, kind: leg.isApproximate ? .approximate : .travelled))
            tracks.append(drawn.track)
        }
        if let current = route.current, let destination = route.destination {
            let drawn = legPath(current.place.point, destination.point, route.remainingKilometres ?? 0)
            legs.insert(Leg(path: drawn.path, kind: destination.estimate != nil ? .estimate : .remaining), at: 0)
            tracks.append(drawn.track)
        }
        let routeTracks = tracks
        /// Whether a leg passes through a box.
        let onRoute = { (box: CGRect) -> Bool in
            let reach = box.insetBy(dx: -1, dy: -1)
            return routeTracks.contains { $0.contains(where: reach.contains) }
        }

        for (index, stop) in route.stops.enumerated() where visible(stop.place.point) && shows(index) {
            dots.append(Dot(point: at(stop.place.point), kind: kinds[index]))
        }
        if let destination = route.destination, visible(destination.point) {
            dots.insert(Dot(point: at(destination.point), kind: destination.estimate != nil ? .estimate : .destination), at: 0)
        }

        // Place names, most important first, skipping any that would collide.
        var placed = dots.map { CGRect(x: $0.point.x - 6, y: $0.point.y - 6, width: 12, height: 12) }
        // What the card writes or puts over the map is a mark like any other, with a little air around it: names and Pip keep off it.
        let written = [covered, buttons].compactMap { $0?.insetBy(dx: -3, dy: -3) }
        placed.append(contentsOf: written)
        let overlaps = { (box: CGRect, taken: [CGRect]) -> Bool in
            taken.contains { box.minX < $0.maxX && box.maxX > $0.minX && box.minY < $0.maxY && box.maxY > $0.minY }
        }
        struct Candidate { let id: String; let place: RoutePlace; let kind: LabelKind; let priority: Int }
        var candidates: [Candidate] = []
        if let current = route.current { candidates.append(Candidate(id: current.id, place: current.place, kind: .current, priority: 0)) }
        if let destination = route.destination { candidates.append(Candidate(id: "destination", place: destination, kind: .end, priority: 1)) }
        if let origin = route.origin, origin.id != route.current?.id, shows(0) {
            candidates.append(Candidate(id: origin.id, place: origin.place, kind: .end, priority: 2))
        }
        if route.stops.count > 2 {
            for index in 1..<(route.stops.count - 1) where shows(index) {
                let stop = route.stops[index]
                candidates.append(Candidate(id: stop.id, place: stop.place, kind: .stop, priority: 3))
            }
        }
        candidates = candidates.filter { labelSet == .all || (labelSet == .ends && $0.priority < 3) }
        var neighbours: [String: [GeoPoint]] = [:]
        for (index, stop) in route.stops.enumerated() {
            neighbours[stop.id] = [index > 0 ? route.stops[index - 1] : nil, index + 1 < route.stops.count ? route.stops[index + 1] : nil]
                .compactMap { $0?.place.point }
        }
        if let current = route.current, let destination = route.destination {
            neighbours[current.id, default: []].append(destination.point)
            neighbours["destination"] = [current.place.point]
        }
        struct Name { let frame: CGRect; let text: String; let kind: LabelKind; let point: GeoPoint; let own: Bool; let clean: Bool; let free: Bool }
        /// Where a place's name goes among the marks already taken, and whether that spot is clear of all of them and of the route.
        func nameBox(_ candidate: Candidate, _ taken: [CGRect]) -> Name? {
            let spot = at(candidate.place.point)
            let area = candidate.place.isCountry
            let text = area ? candidate.place.name.uppercased(with: locale) : candidate.place.name(sites: sites)
            let width = area ? Fonts.width(text, Fonts.area, tracking: 0.84) + 10 : Fonts.width(text, Fonts.label) + 14
            let height: CGFloat = 22
            var awayX = 0.0
            var awayY = 0.0
            for other in neighbours[candidate.id] ?? [] where visible(other) {
                let target = at(other)
                let distance = hypot(target.x - spot.x, target.y - spot.y)
                let length = distance > 0 ? distance : 1
                awayX += (target.x - spot.x) / length
                awayY += (target.y - spot.y) / length
            }
            let ranked = { (sides: [(x: CGFloat, y: CGFloat, dx: Double, dy: Double)]) -> [CGRect] in
                sides.enumerated()
                    .map { index, option in (option, option.dx * awayX + option.dy * awayY + Double(index) * 0.01) }
                    .sorted { $0.1 < $1.1 }
                    .map { CGRect(x: $0.0.x, y: $0.0.y, width: width, height: height) }
            }
            // Beside, above or below the dot first; a town's name may also sit off one of its corners.
            let options = area
                ? ranked([(spot.x - width / 2, spot.y + 8, 0, 1), (spot.x - width / 2, spot.y - 30, 0, -1),
                          (spot.x + 8, spot.y + 6, 1, 1), (spot.x - width - 8, spot.y + 6, -1, 1)])
                : ranked([(spot.x + 9, spot.y - height / 2, 1, 0), (spot.x - 9 - width, spot.y - height / 2, -1, 0),
                          (spot.x - width / 2, spot.y - 29, 0, -1), (spot.x - width / 2, spot.y + 8, 0, 1)])
                    + ranked([(spot.x + 8, spot.y + 6, 1, 1), (spot.x - width - 8, spot.y + 6, -1, 1),
                              (spot.x + 8, spot.y - height - 6, 1, -1), (spot.x - width - 8, spot.y - height - 6, -1, -1)])
            let free = { (box: CGRect) in !overlaps(box, taken) }
            let inFrame = options.filter { fits($0, 2) }
            // The parcel's own place is always named: moved in from the frame's edge rather than cut off by it,
            // and over another mark if it must be.
            let moved = candidate.priority != 0 ? [] : options.enumerated().map { index, box -> (frame: CGRect, shift: CGFloat, index: Int) in
                let x = max(insets.leading + 2, min(size.width - insets.trailing - 2 - box.width, box.minX))
                let y = max(insets.top + 2, min(size.height - insets.bottom - 2 - box.height, box.minY))
                return (CGRect(x: x, y: y, width: box.width, height: box.height), abs(x - box.minX) + abs(y - box.minY), index)
            }
            .sorted { ($0.shift, $0.index) < ($1.shift, $1.index) }
            .map(\.frame)
            // A name keeps off the route when a side allows it.
            let clean = (inFrame + moved).first { free($0) && !onRoute($0) }
            guard let choice = clean ?? inFrame.first(where: free) ?? moved.first(where: free) ?? moved.first else { return nil }
            return Name(frame: choice, text: text, kind: area ? .area : candidate.kind, point: candidate.place.point, own: candidate.priority == 0,
                        clean: clean != nil, free: free(choice))
        }
        let sameTown = Self.sameTownKilometres
        /// Every name that finds room among the marks already taken, most important first.
        func names(_ taken: [CGRect]) -> (found: [Name], seen: Set<String>) {
            var marks = taken
            var seen = Set<String>()
            var found: [Name] = []
            for candidate in candidates {
                let point = candidate.place.point
                guard visible(point), !seen.contains(candidate.place.id), inside(at(point), -2) else { continue }
                seen.insert(candidate.place.id)
                // A town is named once, however many of its sites the parcel passed through.
                guard let name = nameBox(candidate, marks),
                      !found.contains(where: { $0.text == name.text && $0.point.kilometres(to: point) < sameTown }) else { continue }
                marks.append(name.frame)
                found.append(name)
            }
            return (found, seen)
        }

        // In a close-up, far ends of the journey stay on the edge, pointing the way.
        let viewCenter = CGPoint(x: (insets.leading + size.width - insets.trailing) / 2, y: (insets.top + size.height - insets.bottom) / 2)
        if mode == .now, let current = route.current, let middle = projection.invert(viewCenter) {
            for place in [route.origin?.place, route.destination].compactMap({ $0 }) {
                // A chip gives the way and the distance from where the parcel is: none for an end it is at, where it began or came back to.
                if place.id == current.place.id { continue }
                if visible(place.point) && inside(at(place.point), 12) { continue }
                let toward = middle.interpolated(to: place.point, min(1, 0.01 / max(middle.angle(to: place.point), 1e-6)))
                let from = at(middle)
                let next = at(toward)
                let distance = hypot(next.x - from.x, next.y - from.y)
                let length = distance > 0 ? distance : 1
                let dx = (next.x - from.x) / length
                let dy = (next.y - from.y) / length
                let margin: CGFloat = 30
                let reach = min(
                    dx > 0 ? (size.width - insets.trailing - margin - viewCenter.x) / dx
                        : dx < 0 ? (insets.leading + margin - viewCenter.x) / dx : .infinity,
                    dy > 0 ? (size.height - insets.bottom - margin - viewCenter.y) / dy
                        : dy < 0 ? (insets.top + margin - viewCenter.y) / dy : .infinity
                )
                let detail = ParcelRoute.formattedKilometres(current.place.point.kilometres(to: place.point), locale: locale, unit: distanceUnit)
                let name = place.name(sites: sites)
                let width = Fonts.width(name, Fonts.pointerName) + Fonts.width(" " + detail, Fonts.pointerDetail) + 34
                let half = width / 2
                // Keep the whole chip inside the frame, whichever edge it points past.
                var x = max(insets.leading + half + 8, min(size.width - insets.trailing - half - 8, viewCenter.x + dx * reach))
                var y = max(insets.top + 21, min(size.height - insets.bottom - 21, viewCenter.y + dy * reach))
                // A chip the card would write over stands beside it or just below it instead, whichever is nearer, but never on
                // the parcel's own dot: with nowhere else to go, it is left out, as the parcel matters more than the way.
                let chip = { (x: CGFloat, y: CGFloat) in CGRect(x: x - half, y: y - 13, width: width, height: 26) }
                let dot = at(current.place.point)
                let parcel = CGRect(x: dot.x - 10, y: dot.y - 10, width: 20, height: 20)
                if let box = written.first(where: { overlaps(chip(x, y), [$0]) }) {
                    guard let nearest = [CGPoint(x: box.maxX + half + 4, y: y), CGPoint(x: x, y: min(size.height - insets.bottom - 21, box.maxY + 13))]
                        .filter({ $0.x <= size.width - insets.trailing - half - 8 && !overlaps(chip($0.x, $0.y), [parcel]) })
                        .min(by: { abs($0.x - x) + abs($0.y - y) < abs($1.x - x) + abs($1.y - y) }) else { continue }
                    x = nearest.x
                    y = nearest.y
                }
                // A map too short to keep the chip off the middle would have it cover the dot, and Pip beside it: it is left out.
                if overlaps(chip(x, y), [parcel.insetBy(dx: 7, dy: 7)]) { continue }
                placed.append(CGRect(x: x - half, y: y - 13, width: width, height: 26))
                pointers.append(Pointer(center: CGPoint(x: x, y: y), width: width, angle: atan2(dy, dx), name: name, detail: detail))
            }
        }

        // Pip stands beside the parcel's dot, never on it or on its name: the first spot that leaves the other dots, the route,
        // the pointers and what the card writes over the map clear, and every name its place.
        if let request, let current = route.current, visible(current.place.point), inside(at(current.place.point), -2) {
            let dot = at(current.place.point)
            let ceiling = request.ceiling ?? insets.top
            let floor = request.floor ?? size.height - (request.inset ? insets.bottom : 4)
            let west = request.inset ? insets.leading + 4 : 4
            let east = size.width - (request.inset ? insets.trailing + 4 : 4)
            let chips = Array(placed.dropFirst(dots.count))
            let named = names(placed).found.count
            let marks = dots.map(\.point)
            var best: (cost: Int, place: PipPlacement)?
            // Every spot beside the dot at every size, before the one below it; or the one spot he already stands on.
            let trials = request.held.map { [$0] } ?? (request.mood.widths.flatMap { width in PipGeometry.spots.map { (width: width, spot: $0) } }
                + request.mood.widths.map { (width: $0, spot: PipGeometry.spotBelow) }).map { width, spot in
                    let unit = width / PipGeometry.frame.width
                    return PipSpot(offset: CGSize(width: spot.x * width - PipGeometry.ground.x * unit, height: spot.y * width - PipGeometry.ground.y * unit),
                                   width: width, side: spot.x > 0 ? -1 : spot.x < 0 ? 1 : 0, below: spot.y > 1)
                }
            for spot in trials {
                let width = spot.width
                let side = spot.side
                let unit = width / PipGeometry.frame.width
                let origin = CGPoint(x: dot.x + spot.offset.width, y: dot.y + spot.offset.height)
                let extents = PipGeometry.extents(request.mood, side: side)
                let box = CGRect(x: origin.x + extents.minX * unit, y: origin.y + extents.minY * unit,
                                 width: extents.width * unit, height: extents.height * unit)
                // Inside the map, below the card's top row, and never on what the card writes over the map, whatever the other
                // spots cost.
                guard box.minX >= west, box.maxX <= east, box.minY >= ceiling, box.maxY <= floor,
                      !overlaps(box, written) else { continue }
                let place = PipPlacement(origin: origin, width: width, mood: request.mood, side: side, below: spot.below, box: box, spot: spot)
                if request.held != nil {
                    best = (0, place)
                    break
                }
                // How far a point on the map is from Pip himself: the corners of his box are empty.
                let outlines = PipGeometry.outlines(request.mood, side: side)
                let away = { (point: CGPoint) -> CGFloat in
                    let local = CGPoint(x: (point.x - origin.x) / unit, y: (point.y - origin.y) / unit)
                    return (outlines.map { PipGeometry.distance(from: local, to: $0) }.min() ?? .infinity) * unit
                }
                guard away(dot) >= 10 else { continue }
                let beside = names(placed + [box]).found
                let own = beside.first(where: \.own)
                if let own, !own.free { continue }
                let cost = marks.filter { away($0) < 6 }.count
                    + routeTracks.filter { $0.contains { away($0) < 1.5 } }.count
                    + chips.filter { overlaps(box, [$0]) }.count
                    + (own.map { $0.clean ? 0 : 1 } ?? 0) + max(0, named - beside.count)
                if best.map({ cost < $0.cost }) ?? true { best = (cost, place) }
                if cost == 0 { break }
            }
            if let best {
                pip = best.place
                placed.append(best.place.box)
            }
        }

        let (found, seen) = names(placed)
        placed.append(contentsOf: found.map(\.frame))
        labels = found.map { Label(frame: $0.frame, text: $0.text, kind: $0.kind) }

        // Faint country names for orientation, fewer as the view widens.
        let spanKilometres = min(size.width, size.height) / camera.scale * GeoPoint.earthKilometres
        let maxRank = !context || labelSet == .none || spanKilometres < 180 || spanKilometres > 10_000 ? 0
            : spanKilometres > 6_000 ? 2 : spanKilometres > 3_000 ? 3 : spanKilometres > 1_200 ? 4 : 5
        for country in maxRank > 0 ? atlas.coarse.countries : [] {
            // Names near the rim of the globe read as clutter.
            guard country.rank <= maxRank, let label = country.label, !seen.contains(country.code),
                  label.angle(to: camera.center) <= 1.15 else { continue }
            let spot = at(label)
            let text = countryName(country.code).uppercased(with: locale)
            let width = Fonts.width(text, Fonts.context, tracking: 0.95) + 8
            let box = CGRect(x: spot.x - width / 2, y: spot.y - 9, width: width, height: 18)
            guard !overlaps(box, placed), fits(box, 6) else { continue }
            placed.append(box)
            labels.append(Label(frame: box, text: text, kind: .context))
        }

        // In a close-up, a few big cities give bearings. Closer still there is room for more names, and smaller towns take it.
        let maxCityRank = !context || labelSet == .none || spanKilometres > 1_600 ? -1
            : spanKilometres > 800 ? 3 : spanKilometres > 400 ? 6 : 7
        // A map that shows its close-ups in full names as many places as it has room for, and ever smaller towns.
        let room = (size.width - insets.leading - insets.trailing) * (size.height - insets.top - insets.bottom) / 15_000
        let most = towns != nil && spanKilometres < WorldDetailPack.closeUpKilometres ? max(7, min(24, Int(room.rounded()))) : 7
        let smallest = spanKilometres > 420 ? Int.max : spanKilometres > 260 ? 50 : spanKilometres > 130 ? 25 : 0
        // A place the parcel passed through has its name already: a city's stands for the whole of it, a town's for its own centre.
        let ends = route.stops.map(\.place) + (route.destination.map { [$0] } ?? [])
        let namedAlready = { (point: GeoPoint, name: String, reach: Double) -> Bool in
            ends.contains { place in
                let distance = place.point.kilometres(to: point)
                return distance < reach || (distance < sameTown && (place.name == name || place.site == name))
            }
        }
        var bearings: [(point: GeoPoint, name: String, reach: Double)] = []
        if maxCityRank >= 0 {
            bearings = atlas.cities.filter { $0.rank <= maxCityRank }.map { ($0.point, $0.name, spanKilometres > 150 ? 12 : 3) }
                + (towns ?? []).filter { $0.thousands >= smallest }.map { ($0.point, $0.name, 2) }
        }
        var shown = 0
        for city in bearings {
            if shown >= most { break }
            guard visible(city.point) else { continue }
            let spot = at(city.point)
            // Off the map, which is most of them.
            guard inside(spot, 4), !namedAlready(city.point, city.name, city.reach) else { continue }
            let box = CGRect(x: spot.x - 3, y: spot.y - 8, width: Fonts.width(city.name, Fonts.city) + 12, height: 16)
            guard !overlaps(box, placed), fits(box, 4) else { continue }
            placed.append(box)
            labels.append(Label(frame: box, text: city.name, kind: .city))
            shown += 1
        }
    }
}

// MARK: - Drawing

enum MapPainter {
    /// Space, ocean, land, visited countries, lakes, night, borders and the globe's shading.
    /// Up close, `tiles` add what the wide map leaves out; `tiled` says that every tile of the view has come.
    static func drawBase(_ context: inout GraphicsContext, size: CGSize, atlas: WorldAtlas, route: ParcelRoute,
                         camera: GlobeCamera, palette: MapPalette, night: Date?, tiles: [DetailTile] = [], tiled: Bool = false) {
        let projection = GlobeProjection(camera)
        let span = min(size.width, size.height) / camera.scale
        let detail: WorldAtlas.Detail = span < 0.45 ? .fine : .coarse
        let layer = atlas.layer(detail)
        let corners = [CGPoint.zero, CGPoint(x: size.width, y: 0), CGPoint(x: 0, y: size.height), CGPoint(x: size.width, y: size.height)]
        let reach = (corners.map { hypot($0.x - camera.offset.x, $0.y - camera.offset.y) }.max() ?? 0) / camera.scale
        // Only shapes whose cap reaches the view: a close-up draws a few countries, not all of them.
        let view = reach >= 1 ? Double.pi / 2 : asin(reach) + 0.02
        let inView = { (part: WorldAtlas.Part) in acos(max(-1, min(1, simd_dot(part.center, projection.forward)))) - part.radius < view }
        // 0 in a close-up, 1 once the curve of the Earth shows.
        let globe = max(0, min(1, (span - 0.5) / 0.9))
        let bounds = CGRect(origin: .zero, size: size)
        let disk = Path(ellipseIn: CGRect(x: camera.offset.x - camera.scale, y: camera.offset.y - camera.scale,
                                          width: camera.scale * 2, height: camera.scale * 2))

        if let space = palette.space { context.fill(Path(bounds), with: .color(space)) }
        if let ocean = palette.ocean { context.fill(reach < 1 ? Path(bounds) : disk, with: .color(ocean)) }
        if globe > 0, let grid = palette.grid {
            var lines = Path()
            for line in MapGeometry.graticule { MapGeometry.addLine(&lines, line, projection) }
            var faded = context
            faded.opacity = globe
            faded.stroke(lines, with: .color(grid), lineWidth: 0.6)
        }
        let visited = max(0, min(1, (span * GeoPoint.earthKilometres - 800) / 1600))
        let evenOdd = FillStyle(eoFill: true)
        context.drawLayer { land in
            var shapes = Path()
            for part in layer.land where inView(part) { MapGeometry.addPart(&shapes, part, projection, disk: disk) }
            land.fill(shapes, with: .color(palette.land), style: evenOdd)
            // Countries the parcel passed through, once the view is wide enough to hold several.
            if visited > 0 {
                var countries = Path()
                for code in route.countries {
                    for part in layer.byCode[code]?.parts ?? [] where inView(part) { MapGeometry.addPart(&countries, part, projection, disk: disk) }
                }
                var faded = land
                faded.opacity = visited
                faded.fill(countries, with: .color(palette.visited), style: evenOdd)
            }
            // Up close the tiles draw every lake, in finer lines than the wide map's.
            let tilesDrawLakes = tiled && (WorldDetailPack.strengths(span * GeoPoint.earthKilometres).first ?? 0) >= 1
            if detail == .fine, !tilesDrawLakes {
                var lakes = Path()
                for part in atlas.lakes where inView(part) { MapGeometry.addPart(&lakes, part, projection, disk: disk) }
                if let ocean = palette.ocean {
                    land.fill(lakes, with: .color(ocean), style: evenOdd)
                } else {
                    var cut = land
                    cut.blendMode = .destinationOut
                    cut.fill(lakes, with: .color(.black), style: evenOdd)
                }
            }
        }
        drawDetail(&context, tiles: tiles, camera: camera, size: size, palette: palette)
        if let night, globe > 0, let shadow = palette.night {
            // The night side darkens over 24° past the terminator, like dusk: twenty rings, each drawn
            // once at its own depth, since stacking twenty faint fills rounds them away.
            let sun = GlobeCamera.subsolarPoint(night)
            let antipode = GeoPoint(longitude: sun.longitude + 180, latitude: -sun.latitude).vector
            for band in 0..<20 {
                let outer = (92 - 1.2 * Double(band)) * .pi / 180
                var ring = MapGeometry.cap(around: antipode, radius: outer, projection, disk: disk)
                if band < 19 { ring.addPath(MapGeometry.cap(around: antipode, radius: outer - 1.2 * .pi / 180, projection, disk: disk)) }
                var faded = context
                faded.opacity = globe * Double(band + 1) / 20
                faded.fill(ring, with: .color(shadow), style: evenOdd)
            }
        }
        var borders = Path()
        for part in layer.borders where inView(part) {
            for line in part.rings { MapGeometry.addLine(&borders, line, projection) }
        }
        context.stroke(borders, with: .color(palette.border), lineWidth: detail == .fine ? 0.8 : 0.55)
        if globe > 0, let shade = palette.shade {
            // A soft falloff toward the rim makes the globe read as a sphere.
            var faded = context
            faded.opacity = globe
            faded.fill(disk, with: .radialGradient(Gradient(colors: [.clear, shade]), center: camera.offset,
                                                   startRadius: camera.scale * 0.55, endRadius: camera.scale))
        }
        if globe > 0, let limb = palette.limb {
            var faded = context
            faded.opacity = globe
            faded.stroke(disk, with: .color(limb), lineWidth: 1)
        }
    }

    /// A quiet route is a thin line, as part of the picture.
    static func drawLegs(_ context: inout GraphicsContext, _ overlay: MapOverlay, palette: MapPalette, quiet: Bool = false) {
        for leg in overlay.legs {
            switch leg.kind {
            case .travelled, .approximate:
                context.stroke(leg.path, with: .color(palette.route),
                               style: StrokeStyle(lineWidth: quiet ? 0.9 : 1.8, lineCap: .round, lineJoin: .round))
            case .remaining:
                context.stroke(leg.path, with: .color(palette.routeMuted),
                               style: StrokeStyle(lineWidth: quiet ? 0.8 : 1.4, lineCap: .round, lineJoin: .round, dash: [3, 5]))
            case .estimate:
                // Dotted, fainter than the carrier's own way.
                context.stroke(leg.path, with: .color(palette.routeMuted),
                               style: StrokeStyle(lineWidth: quiet ? 0.8 : 1.3, lineCap: .round, lineJoin: .round, dash: quiet ? [0.1, 3] : [0.1, 4.5]))
            }
        }
    }

    /// How large a place is marked: the parcel's own place largest, a stop on the way smallest. A quiet route marks them all smaller.
    static func dotRadius(_ kind: MapOverlay.DotKind, quiet: Bool) -> CGFloat {
        let radius: CGFloat = switch kind {
        case .current: 5
        case .origin: 3.5
        case .stop: 2.6
        case .lastKnown, .area, .destination, .estimate: 4.5
        }
        return quiet ? radius * 0.64 : radius
    }

    /// Stops, place names and pointers. Faint names and pointers wait for the camera to land.
    static func drawMarks(_ context: inout GraphicsContext, _ overlay: MapOverlay, palette: MapPalette, moving: Bool, quiet: Bool = false) {
        for dot in overlay.dots {
            let radius = dotRadius(dot.kind, quiet: quiet)
            let circle = Path(ellipseIn: CGRect(x: dot.point.x - radius, y: dot.point.y - radius, width: radius * 2, height: radius * 2))
            switch dot.kind {
            case .current:
                context.fill(circle, with: .color(palette.accent))
                context.stroke(circle, with: .color(palette.currentRing), lineWidth: quiet ? 1.2 : 2)
            case .lastKnown:
                context.fill(circle, with: .color(palette.currentRing))
                context.stroke(circle, with: .color(palette.accent), lineWidth: quiet ? 1.2 : 2)
            case .destination:
                context.fill(circle, with: .color(palette.dotRing))
                context.stroke(circle, with: .color(palette.routeMuted), lineWidth: quiet ? 1.1 : 1.5)
            case .estimate:
                context.fill(circle, with: .color(palette.dotRing))
                context.stroke(circle, with: .color(palette.routeMuted), style: StrokeStyle(lineWidth: quiet ? 1.1 : 1.4, dash: [1.6, 2.4]))
            case .area:
                context.stroke(circle, with: .color(palette.route), style: StrokeStyle(lineWidth: quiet ? 1.1 : 1.4, dash: [1.6, 2.4]))
            case .origin, .stop:
                context.fill(circle, with: .color(palette.route))
                context.stroke(circle, with: .color(palette.dotRing), lineWidth: quiet ? 1.1 : 1.5)
            }
        }
        for label in overlay.labels where !(moving && (label.kind == .context || label.kind == .city)) {
            let middle = label.frame.midY
            switch label.kind {
            case .current, .end, .stop:
                context.fill(Path(roundedRect: label.frame, cornerRadius: 7), with: .color(palette.labelBackground))
                context.draw(Text(label.text).font(.system(size: 11.5, weight: .medium))
                    .foregroundStyle(label.kind == .current ? palette.labelStrong : palette.label),
                             at: CGPoint(x: label.frame.minX + 7, y: middle), anchor: .leading)
            case .area:
                context.draw(Text(label.text).font(.system(size: 10.5, weight: .medium)).tracking(0.84).foregroundStyle(palette.label),
                             at: CGPoint(x: label.frame.minX + 5, y: middle), anchor: .leading)
            case .context:
                context.draw(Text(label.text).font(.system(size: 9.5, weight: .medium)).tracking(0.95)
                    .foregroundStyle(palette.label.opacity(0.72)), at: CGPoint(x: label.frame.minX + 4, y: middle), anchor: .leading)
            case .city:
                context.fill(Path(ellipseIn: CGRect(x: label.frame.minX + 1, y: label.frame.minY + 6, width: 4, height: 4)),
                             with: .color(palette.label.opacity(0.44)))
                context.draw(Text(label.text).font(.system(size: 10)).foregroundStyle(palette.label.opacity(0.8)),
                             at: CGPoint(x: label.frame.minX + 9, y: middle), anchor: .leading)
            }
        }
        guard !moving else { return }
        for pointer in overlay.pointers {
            let frame = CGRect(x: pointer.center.x - pointer.width / 2, y: pointer.center.y - 13, width: pointer.width, height: 26)
            context.fill(Path(roundedRect: frame, cornerRadius: 13), with: .color(palette.labelBackground))
            var arrow = Path()
            arrow.move(to: CGPoint(x: 2, y: 6))
            arrow.addLine(to: CGPoint(x: 10, y: 6))
            arrow.move(to: CGPoint(x: 7, y: 3))
            arrow.addLine(to: CGPoint(x: 10, y: 6))
            arrow.addLine(to: CGPoint(x: 7, y: 9))
            let transform = CGAffineTransform(translationX: frame.minX + 13.5, y: frame.midY)
                .rotated(by: pointer.angle)
                .scaledBy(x: 11 / 12, y: 11 / 12)
                .translatedBy(x: -6, y: -6)
            context.stroke(arrow.applying(transform), with: .color(palette.label),
                           style: StrokeStyle(lineWidth: 1.6, lineCap: .round, lineJoin: .round))
            let nameX = frame.minX + 24
            context.draw(Text(pointer.name).font(.system(size: 11, weight: .semibold)).foregroundStyle(palette.labelStrong),
                         at: CGPoint(x: nameX, y: frame.midY), anchor: .leading)
            let detailX = nameX + MapOverlay.Fonts.width(pointer.name, MapOverlay.Fonts.pointerName)
                + MapOverlay.Fonts.width(" ", MapOverlay.Fonts.pointerDetail)
            context.draw(Text(pointer.detail).font(.system(size: 11)).foregroundStyle(palette.label),
                         at: CGPoint(x: detailX, y: frame.midY), anchor: .leading)
        }
    }
}

extension GlobeCamera {
    /// The least room a route is framed in, across and down.
    static let leastBox: CGFloat = 40

    /// The camera that frames a route in the room the insets leave: the whole journey, or the parcel's surroundings.
    /// `covered` is a box the card writes over the map, such as a second carrier's mark in its corner, and `shown` tells
    /// how much of the journey a camera shows (see `MapOverlay.shown`), around the box when it is given one. A route that
    /// would pass under the box, or that loses a name or Pip's spot to it, is framed below it or beside it: where it shows
    /// most, then where it is drawn larger. `pip` says Pip looks for a spot beside the parcel's dot, which a route that ends
    /// at the frame's edge can leave him none of: it is framed again with room for him there. Every other route keeps its
    /// usual frame. `closeUps` says the map draws rivers, roads and towns up close, which lets it come closer to a short
    /// journey.
    static func framing(_ route: ParcelRoute, mode: ParcelRoute.Mode, in size: CGSize, insets: EdgeInsets,
                        covered: CGRect? = nil, shown: ((GlobeCamera, CGRect?) -> Double)? = nil, pip: Bool = false,
                        closeUps: Bool = false) -> GlobeCamera {
        let framed = { (room: EdgeInsets) in Self.framed(route, mode: mode, in: size, insets: room, closeUps: closeUps) }
        let usual = framed(insets)
        let clear = covered.map { clearOf(route, insets: insets, framed: framed, usual: usual, covered: $0, shown: shown) } ?? usual
        guard clear == usual, pip, let shown else { return clear }
        return roomForPip(route, in: size, insets: insets, framed: framed, usual: usual) { shown($0, covered) }
    }

    /// The frame of a route the card writes over, below the box or beside it when the usual one loses something to it.
    private static func clearOf(_ route: ParcelRoute, insets: EdgeInsets, framed: (EdgeInsets) -> GlobeCamera, usual: GlobeCamera,
                                covered: CGRect, shown: ((GlobeCamera, CGRect?) -> Double)?) -> GlobeCamera {
        let under = passesUnder(route, usual, covered)
        let names = { (camera: GlobeCamera) in shown?(camera, covered) ?? 0 }
        let kept = names(usual)
        if !under, kept >= shown?(usual, nil) ?? 0 { return usual }
        var lower = insets
        lower.top = max(insets.top, covered.maxY)
        var narrower = insets
        narrower.leading = max(insets.leading, covered.maxX)
        let below = framed(lower)
        let beside = framed(narrower)
        var frames = [(camera: below, scale: below.scale), (camera: beside, scale: beside.scale)]
        // Further from the box for as long as the route is drawn as large: a name may need the room between them.
        for step in 1...6 {
            var further = narrower
            further.leading += CGFloat(step) * 16
            let camera = framed(further)
            if camera.scale < beside.scale * 0.999 { break }
            frames.append((camera, beside.scale))
        }
        let best = frames.enumerated()
            .map { (camera: $1.camera, order: (names: names($1.camera), scale: $1.scale, sooner: -$0)) }
            .max { $0.order < $1.order }
        // Nothing under the box and nothing to win back: the route stays where every card shows it.
        guard let best, under || best.order.names > kept else { return usual }
        return best.camera
    }

    /// Pip stands beside the parcel's dot, and a route that ends at the frame's edge can leave him no room there. It is
    /// framed again with more room on the dot's side, across and along, a step at a time, and takes the largest frame where
    /// he stands and every place keeps its name. A route he already stands beside keeps its frame.
    private static func roomForPip(_ route: ParcelRoute, in size: CGSize, insets: EdgeInsets, framed: (EdgeInsets) -> GlobeCamera,
                                   usual: GlobeCamera, shown: (GlobeCamera) -> Double) -> GlobeCamera {
        let kept = shown(usual)
        let projection = GlobeProjection(usual)
        // A name counts a whole point and Pip half of one: he has a spot already.
        guard kept.rounded(.down) == kept, let current = route.current?.place.point, projection.sees(current) else { return usual }
        let dot = projection.project(current)
        let leading = dot.x < (insets.leading + size.width - insets.trailing) / 2
        let top = dot.y < (insets.top + size.height - insets.bottom) / 2
        var frames: [GlobeCamera] = []
        // Never into less room than the least box: the route would leave the room the insets give it.
        let roomy = { (room: EdgeInsets) in
            size.width - room.leading - room.trailing >= leastBox && size.height - room.top - room.bottom >= leastBox
        }
        for step in 1...6 {
            let further = CGFloat(step) * 16
            var across = insets
            if leading { across.leading += further } else { across.trailing += further }
            var along = insets
            if top { along.top += further } else { along.bottom += further }
            var both = across
            if top { both.top += further } else { both.bottom += further }
            frames += [across, along, both].filter(roomy).map(framed)
        }
        // The largest frame first, and of two as large, the one with less room added.
        return frames.enumerated().sorted { ($0.element.scale, -$0.offset) > ($1.element.scale, -$1.offset) }
            .first { shown($0.element) > kept }?.element ?? usual
    }

    /// Whether a place of the route, or one of its legs, would be drawn under a box of the frame.
    private static func passesUnder(_ route: ParcelRoute, _ camera: GlobeCamera, _ box: CGRect) -> Bool {
        let projection = GlobeProjection(camera)
        // A dot is drawn around its place and a leg has a width: both keep a little way off.
        let near = { (point: CGPoint) in
            point.x > box.minX - 10 && point.x < box.maxX + 10 && point.y > box.minY - 10 && point.y < box.maxY + 10
        }
        let places = route.stops.map(\.place.point) + (route.destination.map { [$0.point] } ?? [])
        var legs = route.legs.map { ($0.from.point, $0.to.point, $0.kilometres) }
        if let current = route.current?.place.point, let destination = route.destination?.point {
            legs.append((current, destination, route.remainingKilometres ?? 0))
        }
        return places.contains { projection.sees($0) && near(projection.project($0)) }
            || legs.contains { MapOverlay.track(from: $0.0, to: $0.1, kilometres: $0.2, projection).points.contains(where: near) }
    }

    private static func framed(_ route: ParcelRoute, mode: ParcelRoute.Mode, in size: CGSize, insets: EdgeInsets, closeUps: Bool) -> GlobeCamera {
        let room = CGRect(x: insets.leading, y: insets.top, width: size.width - insets.leading - insets.trailing,
                          height: size.height - insets.top - insets.bottom)
        let pad = max(0, min(40, min(room.width, room.height) * 0.12))
        let width = max(room.width - pad * 2, leastBox), height = max(room.height - pad * 2, leastBox)
        // A room smaller than the least box keeps the box on its middle, so the route never hangs out of one side of it.
        let box = CGRect(x: room.midX - width / 2, y: room.midY - height / 2, width: width, height: height)
        let destination = route.destination?.point
        if mode == .now, let current = route.current?.place.point {
            var points = route.near.map(\.place.point)
            if let destination, destination.kilometres(to: current) < ParcelRoute.nearKilometres { points.append(destination) }
            // Like the journey below, a close-up of countries is no town-sized window on their label points.
            return .fit(points, in: box, minimumKilometres: route.near.allSatisfy(\.place.isCountry) ? 1_500 : 260)
        }
        let ends = route.stops.map(\.place.point) + (destination.map { [$0] } ?? [])
        // Frame the arcs as well as their ends, so a bowed route never leaves the view.
        var arcs = route.legs.map { ($0.from.point, $0.to.point, $0.kilometres) }
        if let current = route.current?.place.point, let destination { arcs.append((current, destination, route.remainingKilometres ?? 0)) }
        let middles = arcs.filter { $0.2 > 300 }.flatMap { from, to, _ in [0.25, 0.5, 0.75].map { from.interpolated(to: to, $0) } }
        // How close the camera may come, across the frame's shorter side, by how far the journey's places spread. Places a
        // town or two apart are framed as one place is: closer, a map of land alone is an empty field, and its places would
        // still crowd one another. A map that draws close-ups has rivers, roads and towns to show around them, and comes
        // closer to set them apart.
        let minimum: Double = switch route.scale {
        case .world: 400
        case .region: 300
        case .local: 120
        case .city: closeUps ? 70 : 260
        case .point: 260
        case .none: 0
        }
        // A route of countries only frames the countries, not a town-sized window on their label points.
        let countriesOnly = !route.stops.isEmpty && route.stops.allSatisfy(\.place.isCountry)
        guard !ends.isEmpty else {
            return .fit([GeoPoint(longitude: 8.2, latitude: 42)], in: box, minimumKilometres: 1e5, globeAbove: -1)
        }
        return .fit(ends + middles, in: box, minimumKilometres: countriesOnly ? max(minimum, 1_500) : minimum, tilt: route.scale == .world)
    }
}

// MARK: - View

/// A parcel's journey on the globe: the whole trip, or the last mile up close. The camera flies
/// between the two, and an interactive map can be dragged and pinched.
struct WorldMapView: View {
    let atlas: WorldAtlas
    let route: ParcelRoute
    let mode: ParcelRoute.Mode
    let palette: MapPalette
    var labels: MapLabels = .all
    /// Names a facility by its own name ("Zürich-Mülligen") rather than its town's.
    var sites = false
    /// Faint country and city names for orientation.
    var showsContext = true
    var interactive = false
    /// Pinching zooms for a moment; the map settles back when the fingers lift.
    var peek = false
    /// When the scene happens, to shade the night side; nil draws no night.
    var night: Date?
    /// Pulses the parcel's current position.
    var live = false
    /// Pip stands beside the parcel's place, in the card's colours.
    var pip: PipRequest?
    /// Fades the drawing out toward the bottom, as a card does; Pip stands in front of the fade.
    var fades = false
    /// Fades the drawing in from the leading edge, where a card's words stand.
    var fadesIn = false
    /// The route as part of the picture rather than its subject: thinner legs and smaller dots.
    var quiet = false
    var insets = EdgeInsets()
    /// A box the card writes over the map, such as a second carrier's mark: the route, the names and Pip keep clear of it.
    var covered: CGRect?
    /// The buttons the card puts over the top of the map: the route may run under them, but the names and Pip keep clear.
    var buttons: CGRect?
    /// Changes to bring a moved map back to the parcel.
    var recenter = 0
    var language: AppLanguage = .en
    /// What an opened map shows up close: rivers, lakes, built-up areas, main roads and towns.
    var detail: MapDetail?
    var onFreeChange: (Bool) -> Void = { _ in }

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.drawnOffscreen) private var drawnOffscreen
    @Environment(\.distanceUnit) private var distanceUnit
    /// Where a hand has put the map, while it is held there.
    @State private var camera: GlobeCamera?
    @State private var flight: Flight?
    @State private var gestureStart: GlobeCamera?
    @State private var zooming = false
    @State private var free = false
    /// Where Pip stood when the map was last moved by hand: he keeps his spot beside the dot while it is.
    @State private var heldPip: PipSpot?

    /// A flight from where the map was to its frame, whatever the frame is by the time it lands.
    private struct Flight {
        let id = UUID()
        let from: GlobeCamera
        let start: Date
        let duration: Double
        let viewport: Double

        func progress(at date: Date) -> Double { min(1, max(0, date.timeIntervalSince(start) / duration)) }
        func camera(at date: Date, to target: GlobeCamera) -> GlobeCamera {
            GlobeCamera.flight(from: from, to: target, viewport: viewport)(GlobeCamera.easeInOut(progress(at: date)))
        }
    }

    var body: some View {
        GeometryReader { proxy in
            let size = proxy.size
            let target = targetCamera(in: size)
            // A close-up reads the tiles it shows, and draws them as they come.
            let wanted = detail?.pack.keys(in: held ? camera ?? target : target, size: size) ?? []
            TimelineView(.animation(paused: flight == nil)) { timeline in
                let shown = onScreen(at: timeline.date, target: target)
                let moving = flight.map { $0.progress(at: timeline.date) < 1 } ?? false
                let close = closeUp(shown, in: size)
                let overlay = MapOverlay(
                    route: route, camera: shown, size: size, insets: insets, labels: labels, sites: sites, mode: mode, context: showsContext,
                    atlas: atlas, locale: language.locale, countryName: { TrackingLocation.countryName($0, language: language) },
                    pip: pipRequest(moving: moving), towns: close.towns, covered: covered, buttons: buttons, distanceUnit: distanceUnit
                )
                ZStack(alignment: .topLeading) {
                    ZStack(alignment: .topLeading) {
                        Canvas { context, size in
                            MapPainter.drawBase(&context, size: size, atlas: atlas, route: route, camera: shown, palette: palette, night: night,
                                                tiles: close.tiles, tiled: close.tiled)
                            MapPainter.drawLegs(&context, overlay, palette: palette, quiet: quiet)
                        }
                        if live, !reduceMotion, !drawnOffscreen, let dot = overlay.dots.first(where: { $0.kind == .current }) {
                            PulsingHalo(color: palette.accent).frame(width: 10, height: 10).allowsHitTesting(false).position(dot.point)
                        }
                        Canvas { context, _ in
                            MapPainter.drawMarks(&context, overlay, palette: palette, moving: moving, quiet: quiet)
                        }
                    }
                    .mask(LinearGradient(stops: [.init(color: .black, location: fades ? 0.78 : 1), .init(color: fades ? .clear : .black, location: 1)],
                                         startPoint: .top, endPoint: .bottom))
                    .mask(LinearGradient(stops: [.init(color: fadesIn ? .clear : .black, location: 0), .init(color: .black, location: fadesIn ? 0.46 : 0)],
                                         startPoint: .leading, endPoint: .trailing))
                    if let place = overlay.pip, let card = palette.card {
                        MapPip(place: place, dot: overlay.dots.first { $0.kind == .current }?.point, ink: card.ink, surface: card.surface)
                    }
                }
            }
            // Only a change of view, or recentering, brings a moved map back; a new frame or scan leaves it where it was put.
            // A map nobody holds is drawn on its latest frame, or flying to it, so a frame SwiftUI never reports, as
            // in a quick run of sizes while a screen settles, can't leave it on one it only passed through.
            .onChange(of: target) { old, _ in if !free { fly(from: onScreen(at: .now, target: old), to: target, size: size) } }
            .onChange(of: mode) { _, _ in if free, let camera { fly(from: camera, to: target, size: size) } }
            .onChange(of: recenter) { _, _ in if free, let camera { fly(from: camera, to: target, size: size) } }
            .onChange(of: wanted, initial: true) { _, keys in detail?.need(keys) }
            .contentShape(Rectangle())
            .gesture(moveGesture(size: size, target: target), including: interactive ? .all : .subviews)
            .simultaneousGesture(peekGesture(size: size, target: target), including: peek && !interactive ? .all : .subviews)
        }
    }

    private func targetCamera(in size: CGSize) -> GlobeCamera {
        let standing = palette.card == nil ? nil : pip
        guard covered != nil || standing != nil else { return .framing(route, mode: mode, in: size, insets: insets, closeUps: detail != nil) }
        // What the card writes over the map also moves it when a place of the journey would lose its name to it, or Pip
        // his spot beside the parcel, which is looked for afresh in each frame; and a route that leaves him no spot at its
        // end is framed with room for him there.
        let shown = { (camera: GlobeCamera, box: CGRect?) in
            MapOverlay(route: route, camera: camera, size: size, insets: insets, labels: labels, sites: sites, mode: mode, context: false,
                       atlas: atlas, locale: language.locale, countryName: { $0 }, pip: standing, covered: box, buttons: buttons, distanceUnit: distanceUnit).shown
        }
        return .framing(route, mode: mode, in: size, insets: insets, covered: covered, shown: shown, pip: standing != nil, closeUps: detail != nil)
    }

    /// The tiles a camera shows, whether every one of them has come, and their towns; nothing on a map without close-ups.
    private func closeUp(_ camera: GlobeCamera, in size: CGSize) -> (tiles: [DetailTile], tiled: Bool, towns: [DetailTile.Town]?) {
        guard let detail else { return ([], false, nil) }
        let keys = detail.pack.keys(in: camera, size: size)
        let tiles = keys.compactMap { detail.tiles[$0] }
        return (tiles, !keys.isEmpty && tiles.count == keys.count, tiles.flatMap(\.towns))
    }

    /// Pip waits for the camera to land, like the faint names, and then keeps his spot while the map is moved under him.
    private func pipRequest(moving: Bool) -> PipRequest? {
        guard palette.card != nil, var request = pip, !(interactive && moving) else { return nil }
        request.held = heldPip
        return request
    }

    /// Where Pip stands on the map as `camera` shows it.
    private func pipSpot(at camera: GlobeCamera?, size: CGSize) -> PipSpot? {
        guard palette.card != nil, let pip, let camera else { return nil }
        let overlay = MapOverlay(
            route: route, camera: camera, size: size, insets: insets, labels: labels, sites: sites, mode: mode, context: showsContext,
            atlas: atlas, locale: language.locale, countryName: { TrackingLocation.countryName($0, language: language) }, pip: pip,
            covered: covered, buttons: buttons, distanceUnit: distanceUnit
        )
        return overlay.pip?.spot
    }

    /// Whether a hand holds the map where it put it.
    private var held: Bool { camera != nil && (free || gestureStart != nil) }

    /// Where the map is at `date`: where a hand put it, or on its way to its frame, or on it.
    private func onScreen(at date: Date, target: GlobeCamera) -> GlobeCamera {
        if held, let camera { return camera }
        return flight?.camera(at: date, to: target) ?? target
    }

    /// Flies the map from where it is to its frame, letting go of where a hand put it.
    private func fly(from: GlobeCamera, to target: GlobeCamera, size: CGSize) {
        if free {
            free = false
            onFreeChange(false)
        }
        heldPip = nil
        guard from != target, !reduceMotion else {
            flight = nil
            return
        }
        let next = Flight(from: from, start: .now, duration: GlobeCamera.flightDuration(from: from, to: target),
                          viewport: max(size.width, size.height))
        flight = next
        DispatchQueue.main.asyncAfter(deadline: .now() + next.duration) {
            if flight?.id == next.id { flight = nil }
        }
    }

    /// Where zooming settles a globe that no longer fills the view, and how much view there is.
    private func zoomArea(_ size: CGSize) -> (middle: CGPoint, viewport: Double) {
        (CGPoint(x: (insets.leading + size.width - insets.trailing) / 2, y: (insets.top + size.height - insets.bottom) / 2),
         min(size.width - insets.leading - insets.trailing, size.height - insets.top - insets.bottom))
    }

    /// The camera the gesture starts from: wherever the map is, a flight's way included.
    private func beginGesture(target: GlobeCamera) {
        guard gestureStart == nil else { return }
        let start = onScreen(at: .now, target: target)
        gestureStart = start
        camera = start
        flight = nil
    }

    /// Pinching zooms about the fingers; one finger turns the globe.
    private func moveGesture(size: CGSize, target: GlobeCamera) -> some Gesture {
        SimultaneousGesture(DragGesture(minimumDistance: 4), MagnifyGesture())
            .onChanged { value in
                beginGesture(target: target)
                if let zoom = value.second {
                    // A pinch starts from where the map is now, even mid-drag.
                    if !zooming {
                        zooming = true
                        gestureStart = camera ?? gestureStart
                    }
                    guard let start = gestureStart else { return }
                    let view = zoomArea(size)
                    camera = start.zoomed(by: zoom.magnification, around: zoom.startLocation, middle: view.middle, viewport: view.viewport)
                } else if let drag = value.first, !zooming, let start = gestureStart {
                    let degrees = 180 / .pi / start.scale
                    camera = GlobeCamera(
                        center: GeoPoint(longitude: start.center.longitude - drag.translation.width * degrees,
                                         latitude: max(-80, min(80, start.center.latitude + drag.translation.height * degrees))),
                        scale: start.scale, offset: start.offset
                    )
                } else {
                    return
                }
                if !free {
                    free = true
                    heldPip = pipSpot(at: gestureStart, size: size)
                    onFreeChange(true)
                }
            }
            .onEnded { _ in
                gestureStart = nil
                zooming = false
            }
    }

    /// A card's map zooms under the fingers, then settles back.
    private func peekGesture(size: CGSize, target: GlobeCamera) -> some Gesture {
        MagnifyGesture()
            .onChanged { zoom in
                beginGesture(target: target)
                guard let start = gestureStart else { return }
                let view = zoomArea(size)
                camera = start.zoomed(by: zoom.magnification, around: zoom.startLocation, middle: view.middle, viewport: view.viewport)
            }
            .onEnded { _ in
                let peeked = camera ?? target
                gestureStart = nil
                fly(from: peeked, to: target, size: size)
            }
    }
}

extension EnvironmentValues {
    /// Set where a view is drawn into a picture rather than shown, which draws no platform views.
    @Entry var drawnOffscreen = false
}

#if os(iOS)
private typealias HaloHost = UIView
private typealias HaloRepresentable = UIViewRepresentable
#else
private typealias HaloHost = NSView
private typealias HaloRepresentable = NSViewRepresentable
#endif

/// The pulse around the parcel's dot: from 10 points wide at 35% to 34 points and gone, easing out, every 2.4 seconds.
/// Core Animation runs it: as a SwiftUI animation, it updated the map on the main thread every frame for as long as a
/// live parcel's map showed.
private struct PulsingHalo: HaloRepresentable {
    let color: Color

    #if os(iOS)
    func makeUIView(context: Context) -> HaloView { HaloView() }
    func updateUIView(_ view: HaloView, context: Context) { view.paint(color.resolve(in: context.environment).cgColor) }
    #else
    func makeNSView(context: Context) -> HaloView { HaloView() }
    func updateNSView(_ view: HaloView, context: Context) { view.paint(color.resolve(in: context.environment).cgColor) }
    #endif

    final class HaloView: HaloHost {
        private let halo = CALayer()

        init() {
            super.init(frame: CGRect(x: 0, y: 0, width: 10, height: 10))
            #if os(iOS)
            isUserInteractionEnabled = false
            layer.addSublayer(halo)
            NotificationCenter.default.addObserver(self, selector: #selector(cameBack), name: UIApplication.willEnterForegroundNotification, object: nil)
            #else
            wantsLayer = true
            layer?.addSublayer(halo)
            #endif
            // Only the pulse moves it.
            halo.actions = ["bounds": NSNull(), "position": NSNull(), "backgroundColor": NSNull()]
            halo.bounds = CGRect(x: 0, y: 0, width: 10, height: 10)
            halo.position = CGPoint(x: 5, y: 5)
            halo.cornerRadius = 5
            halo.opacity = 0.35
        }

        @available(*, unavailable)
        required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

        func paint(_ color: CGColor) {
            if halo.backgroundColor != color { halo.backgroundColor = color }
        }

        #if os(iOS)
        override func layoutSubviews() {
            super.layoutSubviews()
            halo.position = CGPoint(x: bounds.midX, y: bounds.midY)
        }

        override func didMoveToWindow() {
            super.didMoveToWindow()
            if window != nil { pulse() }
        }

        @objc private func cameBack() {
            if window != nil { pulse() }
        }
        #else
        override func layout() {
            super.layout()
            halo.position = CGPoint(x: bounds.midX, y: bounds.midY)
        }

        override func viewDidMoveToWindow() {
            super.viewDidMoveToWindow()
            if window != nil { pulse() }
        }

        override func hitTest(_ point: NSPoint) -> NSView? { nil }
        #endif

        /// SwiftUI's `.easeOut` is Core Animation's: the same curve.
        private func pulse() {
            guard halo.animation(forKey: "pulse") == nil else { return }
            let grow = CABasicAnimation(keyPath: "transform.scale")
            grow.fromValue = 1
            grow.toValue = 3.4
            let fade = CABasicAnimation(keyPath: "opacity")
            fade.fromValue = 0.35
            fade.toValue = 0
            for part in [grow, fade] {
                part.duration = 2.4
                part.timingFunction = CAMediaTimingFunction(name: .easeOut)
            }
            let pulse = CAAnimationGroup()
            pulse.animations = [grow, fade]
            pulse.duration = 2.4
            pulse.repeatCount = .infinity
            // Kept through a spell in the background; added again should it have gone all the same.
            pulse.isRemovedOnCompletion = false
            halo.add(pulse, forKey: "pulse")
        }
    }
}
