import SwiftUI
import XCTest
@testable import PeekDeliveryTracker

private func city(_ name: String, _ country: String, _ longitude: Double, _ latitude: Double) -> RoutePlace {
    RoutePlace(id: name, name: name, country: country, point: GeoPoint(longitude: longitude, latitude: latitude), isCountry: false)
}

private let kyoto = city("Kyoto", "JP", 135.77, 35.01)
private let leipzig = city("Leipzig", "DE", 12.37, 51.34)
private let basel = city("Basel", "CH", 7.59, 47.56)
private let zurich = city("Zürich", "CH", 8.54, 47.38)
private let bern = city("Bern", "CH", 7.45, 46.95)
private let mulligen = city("Mülligen", "CH", 8.46, 47.39)
private let switzerland = RoutePlace.country("CH", name: "Switzerland", at: GeoPoint(longitude: 7.46, latitude: 46.72))

final class ParcelRouteTests: XCTestCase {
    func testScansBecomeStopsLegsAndDistances() {
        let route = ParcelRoute(places: [kyoto, kyoto, nil, leipzig, basel, zurich])
        XCTAssertEqual(route.stops.map(\.place.name), ["Kyoto", "Leipzig", "Basel", "Zürich"])
        XCTAssertEqual(route.legs.count, 3)
        XCTAssertGreaterThan(route.kilometres, 9_000)
        XCTAssertEqual(route.countries, ["JP", "DE", "CH"])
        XCTAssertEqual(route.scale, .world)
        XCTAssertEqual(route.origin?.place, kyoto)
        XCTAssertEqual(route.current?.place, zurich)
        XCTAssertTrue(route.latestLocated)
        // Leipzig is 530 km from Zürich, so only the Swiss stops are near.
        XCTAssertEqual(route.near.map(\.place.name), ["Basel", "Zürich"])
    }

    func testCountryOnlyScansStayHonest() {
        let germany = RoutePlace.country("DE", name: "Germany", at: GeoPoint(longitude: 10.4, latitude: 51.1))
        let china = RoutePlace.country("CN", name: "China", at: GeoPoint(longitude: 106.34, latitude: 32.5))
        // A country after a city in it adds nothing; a city after its country replaces it.
        XCTAssertEqual(ParcelRoute(places: [leipzig, germany]).stops.count, 1)
        let upgraded = ParcelRoute(places: [china, city("Shenzhen", "CN", 114.06, 22.54)])
        XCTAssertEqual(upgraded.stops.map(\.place.name), ["Shenzhen"])
        XCTAssertFalse(ParcelRoute(places: [china, switzerland, nil]).latestLocated)
        XCTAssertTrue(ParcelRoute(places: [china, germany]).legs[0].isApproximate)
    }

    func testAGeneratedTrackEndsWhereTheParcelReallyWasLast() {
        // A new place every 23 h 55 min 11 s, as the web map is told (route.test.ts): no network moves a parcel so.
        let start = DateParser.date("2026-10-01T09:00:00Z")!
        let villages = ["Exampleton", "Sampleby", "Testford", "Mockham"].enumerated().map { step, name in
            TrackingEvent(id: UUID(), packageID: UUID(), stage: .inTransit, description: "Scan", location: name,
                          occurredAt: ISO8601DateFormatter().string(from: start.addingTimeInterval(Double(step) * 86_111)),
                          place: EventPlace(latitude: 52 + Double(step) / 10, longitude: -1, precision: .city, country: "GB", name: name))
        }
        let shenzhen = TrackingEvent(id: UUID(), packageID: UUID(), stage: .inTransit, description: "Scan", location: nil,
                                     occurredAt: "2026-09-28T08:00:00Z",
                                     place: EventPlace(latitude: 22.54, longitude: 114.06, precision: .city, country: "CN", name: "Shenzhen"))
        let route = ParcelRoute(events: [shenzhen] + villages, countryName: { $0 })
        XCTAssertEqual(route.stops.map(\.place.name), ["Shenzhen", "Exampleton"])
    }

    func testAParcelIsWhereItsDeliveryWasPlacedAndNowhereElse() {
        func event(_ hour: Int, _ stage: TrackingStage, _ place: EventPlace?) -> TrackingEvent {
            TrackingEvent(id: UUID(), packageID: UUID(), stage: stage, description: "Scan", location: nil,
                          occurredAt: "2026-09-28T\(hour):00:00Z", place: place)
        }
        let zurich = EventPlace(latitude: 47.37, longitude: 8.55, precision: .city, country: "CH", name: "Zürich")
        let bern = EventPlace(latitude: 46.95, longitude: 7.45, precision: .city, country: "CH", name: "Bern")
        // A later delivery scan with no place, such as another source's copy, leaves the parcel delivered in Bern.
        XCTAssertTrue(ParcelRoute(events: [event(10, .inTransit, zurich), event(12, .delivered, bern), event(13, .delivered, nil)],
                                  countryName: { $0 }).latestLocated)
        // A delivery the map can't place happened somewhere after the last stop it can.
        XCTAssertFalse(ParcelRoute(events: [event(10, .inTransit, zurich), event(12, .outForDelivery, bern), event(13, .delivered, nil)],
                                   countryName: { $0 }).latestLocated)
        // Once something follows the delivery, only that newest scan says where the parcel is.
        XCTAssertFalse(ParcelRoute(events: [event(10, .inTransit, zurich), event(12, .delivered, bern), event(13, .returned, nil)],
                                   countryName: { $0 }).latestLocated)
        // Scans of one second read as the journal reads them, by delivery progress.
        let sameSecond = ParcelRoute(events: [event(10, .inTransit, zurich), event(10, .accepted, bern)], countryName: { $0 })
        XCTAssertEqual(sameSecond.stops.map(\.place.name), ["Bern", "Zürich"])
    }

    func testTheRouteEndsAtADeliveryTheRoundsNextScansLeaveStanding() {
        func event(_ time: String, _ stage: TrackingStage, _ place: EventPlace?) -> TrackingEvent {
            TrackingEvent(id: UUID(), packageID: UUID(), stage: stage, description: "Scan", location: nil,
                          occurredAt: "2026-09-28T\(time):00Z", place: place)
        }
        let zurich = EventPlace(latitude: 47.37, longitude: 8.55, precision: .city, country: "CH", name: "Zürich")
        let bern = EventPlace(latitude: 46.95, longitude: 7.45, precision: .city, country: "CH", name: "Bern")
        let thun = EventPlace(latitude: 46.76, longitude: 7.63, precision: .city, country: "CH", name: "Thun")
        let scans = [event("08:00", .inTransit, zurich), event("12:00", .delivered, bern)]
        // Within the hour, a shelf in another town and a scan with no place are the round's own bookkeeping.
        let stands = ParcelRoute(events: scans + [event("12:12", .inTransit, thun), event("12:20", .inTransit, nil)], countryName: { $0 })
        XCTAssertEqual(stands.current?.place.name, "Bern")
        XCTAssertTrue(stands.latestLocated)
        XCTAssertNil(stands.movedOnAt)
        // An hour or more after it, the carrier has the parcel on its way again.
        XCTAssertEqual(ParcelRoute(events: scans + [event("19:00", .inTransit, thun)], countryName: { $0 }).current?.place.name, "Thun")
    }

    func testADeliveryNoScanPlacesIsInTheDestinationCountry() {
        var hub = zurich
        hub.site = "Zürich-Mülligen"
        // The delivery has no place: the hub, even in the country the parcel was going to, is only where it was last seen.
        for places in [[kyoto, hub, nil], [hub, bern, nil]] {
            let route = ParcelRoute(places: places, deliveries: 1, destination: switzerland)
            XCTAssertFalse(route.latestLocated)
            XCTAssertEqual(route.destination, switzerland)
        }
        // A delivery scan for the whole country doesn't put the parcel at the hub either.
        let wholeCountry = RoutePlace.country("CH", name: "Switzerland", at: GeoPoint(longitude: 8.23, latitude: 46.8))
        let countrywide = ParcelRoute(places: [kyoto, hub, wholeCountry], deliveries: 1, destination: switzerland)
        XCTAssertEqual(countrywide.current?.place, hub)
        XCTAssertFalse(countrywide.latestLocated)
        XCTAssertEqual(countrywide.destination, switzerland)
        // Going to another country, or nowhere known.
        let seychelles = RoutePlace.country("SC", name: "Seychelles", at: GeoPoint(longitude: 55.45, latitude: -4.62))
        XCTAssertEqual(ParcelRoute(places: [hub, nil], deliveries: 1, destination: seychelles).destination, seychelles)
        XCTAssertFalse(ParcelRoute(places: [hub, nil], deliveries: 1).latestLocated)
        // A delivery scan in Bern puts the delivery there, and the journey ends.
        let placed = ParcelRoute(places: [hub, bern, nil], deliveries: 2, destination: switzerland)
        XCTAssertTrue(placed.latestLocated)
        XCTAssertNil(placed.destination)
        // Any other scan with no place: the parcel is in the country it was going to, last seen at the hub.
        let travelling = ParcelRoute(places: [hub, nil], destination: switzerland)
        XCTAssertFalse(travelling.latestLocated)
        XCTAssertNil(travelling.destination)
    }

    func testTheRouteEndsWhereTheParcelWasDeliveredOrGivenBackWhateverItsDestination() throws {
        let slovakia = RoutePlace.country("SK", name: "Slovakia", at: GeoPoint(longitude: 19.5, latitude: 48.7))
        let italy = RoutePlace.country("IT", name: "Italy", at: GeoPoint(longitude: 12.6, latitude: 42.8))
        let milan = city("Milan", "IT", 9.19, 45.46)
        let delivered = ParcelRoute(places: [leipzig, milan, milan], deliveries: 1, destination: slovakia)
        XCTAssertEqual(delivered.current?.place, milan)
        XCTAssertTrue(delivered.latestLocated)
        XCTAssertNil(delivered.destination)
        XCTAssertNil(delivered.remainingKilometres)
        XCTAssertEqual(delivered.countries, ["DE", "IT"])
        // Before the delivery, and where no scan places it, the country is all that says where the parcel goes.
        XCTAssertEqual(ParcelRoute(places: [leipzig, milan], destination: slovakia).destination, slovakia)
        XCTAssertEqual(ParcelRoute(places: [leipzig, milan, nil], deliveries: 1, destination: slovakia).destination, slovakia)
        // A delivery told for the whole of Italy was there, not at the hub in Milan nor in Slovakia.
        let countrywide = ParcelRoute(places: [leipzig, milan, italy], deliveries: 1, destination: slovakia)
        XCTAssertEqual(countrywide.current?.place, milan)
        XCTAssertFalse(countrywide.latestLocated)
        XCTAssertEqual(countrywide.destination, italy)
        // Refused in Milan and handed back to its sender in Leipzig: the route ends there, not at the first delivery.
        let back = ParcelRoute(places: [leipzig, milan, milan, leipzig], deliveries: 1, destination: slovakia)
        XCTAssertEqual(back.current?.place, leipzig)
        XCTAssertNil(back.destination)

        // Returned, by a scan that says so, the parcel no longer heads for the country it was sent to.
        let atlas = try WorldAtlas(data: Data(contentsOf: XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))))
        let id = UUID()
        func parcel(_ stage: TrackingStage) -> Parcel {
            Parcel(
                id: id, trackingNumber: "TESTPARCEL001", label: "Tea", carrier: .dhl, createdAt: "2026-08-01T10:00:00Z", syncStatus: .ok,
                carrierData: CarrierData(destinationCountry: "CH"), notificationsMuted: false, trackingEvents: [TrackingEvent(
                    id: UUID(), packageID: id, stage: stage, description: "Scan", location: "Leipzig", occurredAt: "2026-08-02T10:00:00Z",
                    place: EventPlace(latitude: 51.34, longitude: 12.37, precision: .city, country: "DE", name: "Leipzig")
                )]
            )
        }
        XCTAssertEqual(ParcelRoute(parcel: parcel(.inTransit), atlas: atlas, language: .en).destination?.country, "CH")
        XCTAssertNil(ParcelRoute(parcel: parcel(.returned), atlas: atlas, language: .en).destination)
    }

    func testTheRemainingLegLastsUntilArrival() {
        let travelling = ParcelRoute(places: [kyoto, leipzig], destination: switzerland)
        XCTAssertEqual(travelling.destination, switzerland)
        XCTAssertGreaterThan(travelling.remainingKilometres ?? 0, 500)
        XCTAssertNil(ParcelRoute(places: [kyoto, basel], destination: switzerland).destination)
        XCTAssertNil(ParcelRoute(places: [bern], destination: city("Bern centre", "CH", 7.451, 46.949)).destination)
    }

    /// The summary says how far the parcel has to go, measured from the last stop, until newer scans with no place have
    /// likely taken it on from there. It still says where the parcel is going and how far it has come.
    @MainActor func testTheSummaryGivesTheWayToGoUntilTheParcelHasLikelyMovedOn() throws {
        let suite = "map-figures-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let localizer = Localizer(defaults: defaults, systemDistanceUnit: { .kilometres })
        let previous = localizer.language
        defer { localizer.language = previous }
        localizer.language = .en
        let tokyo = city("Tokyo", "JP", 139.69, 35.69)
        let osaka = city("Osaka", "JP", 135.5, 34.69)
        let now = Date()
        let placed = ParcelRoute(places: [tokyo, osaka], destination: switzerland)
        let figures = ParcelMapScreen.figures(placed, finished: false, at: now, localizer: localizer)
        XCTAssertEqual(figures.count, 2, "\(figures)")
        XCTAssertTrue(figures[0].hasSuffix(" km so far"), "\(figures)")
        XCTAssertTrue(figures[1].hasSuffix(" km to go"), "\(figures)")
        // Newer scans with no place: still to Switzerland and as far so far, and how far to go until it has likely moved on.
        let unplaced = ParcelRoute(places: [tokyo, osaka, nil, nil], destination: switzerland, movedOnAt: now.addingTimeInterval(3_600))
        XCTAssertEqual(unplaced.destination, switzerland)
        XCTAssertEqual(ParcelMapScreen.figures(unplaced, finished: false, at: now, localizer: localizer), figures)
        XCTAssertEqual(ParcelMapScreen.figures(unplaced, finished: false, at: now.addingTimeInterval(3_600), localizer: localizer), [figures[0]])
    }

    /// Scans with no place a few hours old are mostly a stop or two on in the same country, so the way left from the last
    /// stop holds a day after one that moves the parcel on, and until a customs scan; labels, notices and information
    /// received leave it there, and a scan placed again measures it from there (route.test.ts tells the web map the same).
    func testTheWayLeftHoldsUntilScansWithNoPlaceHaveLikelyTakenTheParcelOn() {
        let start = DateParser.date("2026-09-28T00:00:00Z")!
        func event(_ hour: Int, _ stage: TrackingStage = .inTransit, _ place: EventPlace? = nil) -> TrackingEvent {
            TrackingEvent(id: UUID(), packageID: UUID(), stage: stage, description: "Scan", location: nil,
                          occurredAt: ISO8601DateFormatter().string(from: start.addingTimeInterval(Double(hour) * 3_600)), place: place)
        }
        let kyoto = EventPlace(latitude: 35.01, longitude: 135.77, precision: .city, country: "JP", name: "Kyoto")
        let leipzig = EventPlace(latitude: 51.34, longitude: 12.37, precision: .city, country: "DE", name: "Leipzig")
        func route(_ events: [TrackingEvent]) -> ParcelRoute { ParcelRoute(events: events, destination: switzerland, countryName: { $0 }) }
        let hours = { (count: Double) in start.addingTimeInterval(count * 3_600) }
        let moving = route([event(0, .inTransit, kyoto), event(2), event(6)])
        XCTAssertEqual(moving.movedOnAt, hours(26))
        XCTAssertEqual(moving.remainingKilometres(at: hours(25)), moving.remainingKilometres)
        XCTAssertNil(moving.remainingKilometres(at: hours(26)))
        XCTAssertEqual(route([event(0, .inTransit, kyoto), event(2), event(6, .customs)]).movedOnAt, hours(6))
        let announced = route([event(0, .inTransit, kyoto), event(2, .registered), event(3, .pending)])
        XCTAssertNil(announced.movedOnAt)
        XCTAssertNotNil(announced.remainingKilometres(at: hours(400)))
        let placedAgain = route([event(0, .inTransit, kyoto), event(2), event(40, .inTransit, leipzig)])
        XCTAssertNil(placedAgain.movedOnAt)
        XCTAssertNotNil(placedAgain.remainingKilometres(at: hours(400)))
    }

    func testAParcelHeadsForTheTownItIsAddressedToBeforeItsCountry() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        let id = UUID()
        let scan = TrackingEvent(
            id: UUID(), packageID: id, stage: .inTransit, description: "Sorted", location: "Leipzig", occurredAt: "2026-08-02T10:00:00Z",
            place: EventPlace(latitude: 51.34, longitude: 12.37, precision: .city, country: "DE", name: "Leipzig")
        )
        var parcel = Parcel(
            id: id, trackingNumber: "TESTPARCEL001", label: "Tea", carrier: .dhl, createdAt: "2026-08-01T10:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(destinationCountry: "CH"), notificationsMuted: false, trackingEvents: [scan]
        )
        XCTAssertEqual(ParcelRoute(parcel: parcel, atlas: atlas, language: .en).destination?.isCountry, true)
        // The town where the account's parcels are usually delivered comes before the country, as an estimate.
        parcel.usualPlace = EventPlace(latitude: 46.948, longitude: 7.447, precision: .city, country: "CH", name: "Bern")
        let usual = ParcelRoute(parcel: parcel, atlas: atlas, language: .en)
        XCTAssertEqual(usual.destination?.name, "Bern")
        XCTAssertEqual(usual.destination?.estimate, "Near Bern")
        XCTAssertEqual([usual.destination?.name(sites: false), usual.destination?.name(sites: true)], ["Near Bern", "Near Bern"])
        XCTAssertEqual(ParcelRoute(parcel: parcel, atlas: atlas, language: .fr).destination?.estimate, "Près de Bern")
        parcel.usualPlace?.name = "Aarau"
        XCTAssertEqual(ParcelRoute(parcel: parcel, atlas: atlas, language: .fr).destination?.estimate, "Près d’Aarau")
        // The town it is addressed to comes before both.
        parcel.destinationPlace = EventPlace(latitude: 47.367, longitude: 8.55, precision: .city, country: "CH", name: "Zürich")
        let route = ParcelRoute(parcel: parcel, atlas: atlas, language: .en)
        XCTAssertEqual(route.destination?.name, "Zürich")
        XCTAssertNil(route.destination?.estimate)
        XCTAssertEqual(route.destination?.isCountry, false)
        XCTAssertGreaterThan(route.remainingKilometres ?? 0, 400)
    }

    func testAnEstimatedTownIsDrawnFainterThanTheCarriersRoute() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        let size = CGSize(width: 400, height: 300)
        func overlay(_ destination: RoutePlace) -> MapOverlay {
            let route = ParcelRoute(places: [leipzig, basel], destination: destination)
            let camera = GlobeCamera.fit(route.stops.map(\.place.point) + [destination.point], in: CGRect(x: 40, y: 40, width: 320, height: 220),
                                         minimumKilometres: 260)
            return MapOverlay(route: route, camera: camera, size: size, insets: EdgeInsets(), labels: .ends, mode: .journey,
                              context: false, atlas: atlas, locale: Locale(identifier: "en"), countryName: { $0 })
        }
        var town = city("Bern", "CH", 7.447, 46.948)
        let addressed = overlay(town)
        XCTAssertEqual(addressed.legs.first?.kind, .remaining)
        XCTAssertTrue(addressed.dots.contains { $0.kind == .destination })
        town.estimate = "Near Bern"
        let estimated = overlay(town)
        XCTAssertEqual(estimated.legs.first?.kind, .estimate)
        XCTAssertTrue(estimated.dots.contains { $0.kind == .estimate })
        XCTAssertFalse(estimated.dots.contains { $0.kind == .destination })
        XCTAssertTrue(estimated.labels.contains { $0.text == "Near Bern" })
    }

    func testScalesAndViews() {
        XCTAssertEqual(ParcelRoute(places: []).scale, ParcelRoute.Scale.none)
        XCTAssertEqual(ParcelRoute(places: [zurich]).scale, .point)
        XCTAssertEqual(ParcelRoute(places: [zurich, mulligen]).scale, .city)
        XCTAssertEqual(ParcelRoute(places: [bern, zurich]).scale, .local)
        XCTAssertEqual(ParcelRoute(places: [leipzig, zurich]).scale, .region)
        let world = ParcelRoute(places: [kyoto, basel, zurich])
        XCTAssertTrue(world.hasNearView)
        XCTAssertFalse(ParcelRoute(places: [bern, zurich]).hasNearView)
        // The way still to go counts too, when it leads out of the close-up.
        XCTAssertTrue(ParcelRoute(places: [kyoto], destination: switzerland).hasNearView)
        XCTAssertFalse(ParcelRoute(places: [bern], destination: zurich).hasNearView)
        // The camera follows the parcel: a close-up for the last mile, the whole trip otherwise.
        XCTAssertEqual(world.defaultMode(for: .inTransit), .journey)
        XCTAssertEqual(world.defaultMode(for: .outForDelivery), .now)
        XCTAssertEqual(world.defaultMode(for: .readyForPickup), .now)
        XCTAssertEqual(world.defaultMode(for: .delivered), .journey)
        XCTAssertEqual(ParcelRoute(places: [bern, zurich]).defaultMode(for: .outForDelivery), .journey)
    }

    func testEventsAreOrderedByTimeAndCountriesNamedForTheReader() {
        func event(_ day: Int, _ place: EventPlace?) -> TrackingEvent {
            TrackingEvent(id: UUID(), packageID: UUID(), stage: .inTransit, description: "Scan", location: nil,
                          occurredAt: "2026-09-\(day)T08:00:00Z", place: place)
        }
        let route = ParcelRoute(events: [
            event(28, EventPlace(latitude: 47.37, longitude: 8.55, precision: .city, country: "CH", name: "Zürich")),
            event(20, EventPlace(latitude: 32.5, longitude: 106.34, precision: .country, country: "CN", name: "China")),
            event(24, nil),
        ], countryName: { $0 == "CN" ? "Chine" : $0 })
        XCTAssertEqual(route.stops.map(\.place.name), ["Chine", "Zürich"])
        XCTAssertTrue(route.latestLocated)
        XCTAssertEqual(route.stops.last?.place.id, "47.37,8.55")
    }

    func testDistancesAreRoundedTheWayAJourneyIsTold() {
        func text(_ kilometres: Double, _ locale: String = "en", unit: DistanceUnit = .kilometres) -> String {
            ParcelRoute.formattedKilometres(kilometres, locale: Locale(identifier: locale), unit: unit)
                .replacingOccurrences(of: "\u{00A0}", with: " ")
                .replacingOccurrences(of: "\u{202F}", with: " ")
        }
        XCTAssertEqual(text(0.2), "1 km")
        XCTAssertEqual(text(8.4), "8 km")
        XCTAssertEqual(text(447), "450 km")
        XCTAssertEqual(text(9_321), "9,300 km")
        XCTAssertEqual(text(9_321, "de"), "9.300 km")
        XCTAssertEqual(text(0.2, unit: .miles), "1 mi")
        XCTAssertEqual(text(447, unit: .miles), "280 mi")
    }

    func testTheCameraFramesTheRouteAndSeesWhatItShows() {
        let box = CGRect(x: 20, y: 20, width: 360, height: 260)
        let camera = GlobeCamera.fit([kyoto.point, zurich.point], in: box, minimumKilometres: 400)
        let projection = GlobeProjection(camera)
        for place in [kyoto, zurich] {
            XCTAssertTrue(box.insetBy(dx: -1, dy: -1).contains(projection.project(place.point)), place.name)
        }
        let single = GlobeCamera.fit([zurich.point], in: box, minimumKilometres: 260)
        let centre = GlobeProjection(single).project(zurich.point)
        XCTAssertEqual(centre.x, box.midX, accuracy: 0.5)
        XCTAssertEqual(centre.y, box.midY, accuracy: 0.5)
        // Looking from nearer the equator makes a long route bow toward the pole.
        let tilted = GlobeCamera.fit([kyoto.point, zurich.point], in: box, minimumKilometres: 400, tilt: true)
        XCTAssertLessThan(tilted.center.latitude, camera.center.latitude)
        let back = projection.invert(projection.project(basel.point))
        XCTAssertEqual(back?.longitude ?? 0, basel.point.longitude, accuracy: 1e-6)
        XCTAssertEqual(back?.latitude ?? 0, basel.point.latitude, accuracy: 1e-6)
        XCTAssertNil(projection.invert(CGPoint(x: camera.offset.x + camera.scale * 2, y: camera.offset.y)))
        // The sun stands over Greenwich at noon, and over the tropic of Cancer in June.
        let sun = GlobeCamera.subsolarPoint(Date(timeIntervalSince1970: 1_782_043_200))
        XCTAssertEqual(sun.longitude, 0, accuracy: 0.5)
        XCTAssertGreaterThan(sun.latitude, 23)
    }

    func testZoomKeepsThePlaceUnderTheFingers() throws {
        let camera = GlobeCamera(center: zurich.point, scale: 2_000, offset: CGPoint(x: 200, y: 150))
        let closer = camera.zoomed(by: 2, around: CGPoint(x: 100, y: 100), middle: CGPoint(x: 200, y: 150), viewport: 300)
        XCTAssertEqual(closer.scale, 4_000, accuracy: 1e-9)
        let place = try XCTUnwrap(GlobeProjection(camera).invert(CGPoint(x: 100, y: 100)))
        let after = GlobeProjection(closer).project(place)
        XCTAssertEqual(after.x, 100, accuracy: 1e-6)
        XCTAssertEqual(after.y, 100, accuracy: 1e-6)
        // Zooming out stops at the whole globe, back in the middle.
        let globe = camera.zoomed(by: 1e-6, around: CGPoint(x: 20, y: 20), middle: CGPoint(x: 200, y: 150), viewport: 300)
        XCTAssertEqual(globe.scale, 135, accuracy: 1e-9)
        XCTAssertEqual(globe.offset, CGPoint(x: 200, y: 150))
    }

    func testShapesAroundTheFarSideFillOnlyWhatShows() {
        let disk = { (camera: GlobeCamera) in
            Path(ellipseIn: CGRect(x: camera.offset.x - camera.scale, y: camera.offset.y - camera.scale,
                                   width: camera.scale * 2, height: camera.scale * 2))
        }
        // Seen from above Kazakhstan with the sun over Japan, the night covers Europe, not Japan.
        let asia = GlobeCamera(center: GeoPoint(longitude: 70, latitude: 40), scale: 150, offset: CGPoint(x: 200, y: 200))
        let view = GlobeProjection(asia)
        let antipode = GeoPoint(longitude: 127 - 180, latitude: 2).vector
        let night = MapGeometry.cap(around: antipode, radius: 80 * .pi / 180, view, disk: disk(asia))
        XCTAssertTrue(night.contains(view.project(GeoPoint(longitude: 5, latitude: 45)), eoFill: true))
        XCTAssertFalse(night.contains(view.project(GeoPoint(longitude: 130, latitude: 35)), eoFill: true))
        // A cap around the south pole shows its northern edge from the tropics, and nothing from the north.
        // Probe points stay off the disk's axes, where its curve segments meet.
        let ring = stride(from: 0.0, to: 360, by: 5).map { GeoPoint(longitude: $0, latitude: -50).vector }
        let south = WorldAtlas.Part(rings: [ring], center: GeoPoint(longitude: 0, latitude: -90).vector, radius: 40 * .pi / 180)
        let tropics = GlobeCamera(center: GeoPoint(longitude: 0, latitude: -20), scale: 150, offset: CGPoint(x: 200, y: 200))
        var visible = Path()
        MapGeometry.addPart(&visible, south, GlobeProjection(tropics), disk: disk(tropics))
        XCTAssertTrue(visible.contains(GlobeProjection(tropics).project(GeoPoint(longitude: 0, latitude: -70)), eoFill: true))
        XCTAssertFalse(visible.contains(CGPoint(x: 203.1, y: 196.7), eoFill: true))
        let north = GlobeCamera(center: GeoPoint(longitude: 0, latitude: 60), scale: 150, offset: CGPoint(x: 200, y: 200))
        var hidden = Path()
        MapGeometry.addPart(&hidden, south, GlobeProjection(north), disk: disk(north))
        for point in [CGPoint(x: 203.1, y: 196.7), CGPoint(x: 207.3, y: 338.2), CGPoint(x: 61.9, y: 211.4)] {
            XCTAssertFalse(hidden.contains(point, eoFill: true), "\(point)")
        }
        // Dusk across the middle of the view also passes just behind the globe: each of its bands
        // fills the night side, not wedges across the day.
        let indianOcean = GlobeCamera(center: GeoPoint(longitude: 70, latitude: 0), scale: 150, offset: CGPoint(x: 200, y: 200))
        let dusk = GlobeProjection(indianOcean)
        let midnight = GeoPoint(longitude: 160, latitude: 0).vector
        for degrees in [88.4, 89.6, 89.9, 90.1, 90.8, 92] {
            let band = MapGeometry.cap(around: midnight, radius: degrees * .pi / 180, dusk, disk: disk(indianOcean))
            for place in [GeoPoint(longitude: 130, latitude: 40), GeoPoint(longitude: 130, latitude: -40)] {
                XCTAssertTrue(band.contains(dusk.project(place), eoFill: true), "\(degrees)°")
            }
            for place in [GeoPoint(longitude: 10, latitude: 40), GeoPoint(longitude: 10, latitude: -40)] {
                XCTAssertFalse(band.contains(dusk.project(place), eoFill: true), "\(degrees)°")
            }
        }
    }

    @MainActor
    func testTheNightSideIsDrawnWhereItIsNight() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        let camera = GlobeCamera(center: GeoPoint(longitude: 70, latitude: 30), scale: 180, offset: CGPoint(x: 200, y: 200))
        // The real, faint night colour, without the rim's shading.
        var palette = MapPalette.map(accent: .red, in: .light)
        palette.shade = nil
        palette.limb = nil
        palette.grid = nil
        // 03:53 UTC: the sun is over China, and Europe is in the dark.
        let time = try XCTUnwrap(ISO8601DateFormatter().date(from: "2026-09-29T03:53:00Z"))
        let route = ParcelRoute(places: [kyoto, zurich])
        let canvas = Canvas { context, size in
            MapPainter.drawBase(&context, size: size, atlas: atlas, route: route, camera: camera, palette: palette, night: time)
        }
        .frame(width: 400, height: 400)
        let renderer = ImageRenderer(content: canvas)
        renderer.scale = 1
        let image = try XCTUnwrap(renderer.cgImage)
        var pixels = [UInt8](repeating: 0, count: 400 * 400 * 4)
        let context = try XCTUnwrap(CGContext(data: &pixels, width: 400, height: 400, bitsPerComponent: 8, bytesPerRow: 1_600,
                                              space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
        context.draw(image, in: CGRect(x: 0, y: 0, width: 400, height: 400))
        let projection = GlobeProjection(camera)
        func brightness(_ place: GeoPoint) -> Int {
            let point = projection.project(place)
            let index = (Int(point.y) * 400 + Int(point.x)) * 4
            return Int(pixels[index]) + Int(pixels[index + 1]) + Int(pixels[index + 2])
        }
        let africa = brightness(GeoPoint(longitude: 3, latitude: 28))
        let europe = brightness(GeoPoint(longitude: 30, latitude: 50))
        let china = brightness(GeoPoint(longitude: 105, latitude: 35))
        // Deep night over the Sahara, dusk over Eastern Europe, day in China.
        XCTAssertLessThan(africa, europe - 20, "Africa \(africa), Europe \(europe)")
        XCTAssertLessThan(europe, china - 5, "Europe \(europe), China \(china)")
    }

    func testTheBundledAtlasHasCountriesBordersAndCities() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        let label = try XCTUnwrap(atlas.label(of: "CH"))
        XCTAssertEqual(label.longitude, 8, accuracy: 1)
        XCTAssertEqual(label.latitude, 46.8, accuracy: 1)
        XCTAssertNil(atlas.label(of: "XX"))
        XCTAssertGreaterThan(atlas.coarse.countries.count, 200)
        XCTAssertGreaterThan(atlas.fine.borders.count, 100)
        XCTAssertFalse(atlas.lakes.isEmpty)
        XCTAssertTrue(atlas.cities.contains { $0.name == "Tokyo" })
    }

    func testCloseUpNamesThePlaceAndPointsToTheFarOrigin() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        let route = ParcelRoute(places: [kyoto, basel, zurich])
        let size = CGSize(width: 400, height: 300)
        let box = CGRect(x: 40, y: 40, width: 320, height: 220)
        let camera = GlobeCamera.fit(route.near.map(\.place.point), in: box, minimumKilometres: 260)
        let overlay = MapOverlay(route: route, camera: camera, size: size, insets: EdgeInsets(), labels: .all, mode: .now,
                                 context: true, atlas: atlas, locale: Locale(identifier: "en"), countryName: { $0 })
        XCTAssertTrue(overlay.labels.contains { $0.text == "Zürich" && $0.kind == .current })
        let pointer = try XCTUnwrap(overlay.pointers.first)
        XCTAssertEqual(pointer.name, "Kyoto")
        XCTAssertTrue(pointer.detail.hasSuffix("km"))
        XCTAssertTrue(CGRect(origin: .zero, size: size).contains(pointer.center))
        XCTAssertTrue(overlay.dots.contains { $0.kind == .current })
    }

    func testCloseUpPointsNoChipAtTheParcelsOwnPlaceWhenTheJourneyBeganThere() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        let route = ParcelRoute(places: [zurich], destination: kyoto)
        let size = CGSize(width: 400, height: 300)
        // Panned toward Kyoto until Zürich, the first and only stop, is off the map.
        let camera = GlobeCamera(center: GeoPoint(longitude: 15, latitude: 47.38), scale: 6371, offset: CGPoint(x: 200, y: 150))
        let overlay = MapOverlay(route: route, camera: camera, size: size, insets: EdgeInsets(), labels: .all, mode: .now,
                                 context: true, atlas: atlas, locale: Locale(identifier: "en"), countryName: { $0 })
        XCTAssertEqual(overlay.pointers.map(\.name), ["Kyoto"])
    }

    func testAFacilityIsNamedByItsTownOnACardAndInFullOnTheOpenedMap() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        let centre = RoutePlace(EventPlace(latitude: 47.3959, longitude: 8.4695, precision: .city, country: "CH", name: "Zürich",
                                           site: "Zürich-Mülligen"))
        XCTAssertEqual([centre.name(sites: false), centre.name(sites: true)], ["Zürich", "Zürich-Mülligen"])
        XCTAssertEqual(zurich.name(sites: true), "Zürich")
        let size = CGSize(width: 400, height: 300)
        let box = CGRect(x: 40, y: 40, width: 320, height: 220)
        func names(_ route: ParcelRoute, sites: Bool, mode: ParcelRoute.Mode = .journey) -> (labels: [String], pointers: [String]) {
            let points = mode == .now ? route.near.map(\.place.point) : route.stops.map(\.place.point)
            // Close enough for the centre's dot and the town's to stand apart.
            let overlay = MapOverlay(route: route, camera: GlobeCamera.fit(points, in: box, minimumKilometres: 80), size: size,
                                     insets: EdgeInsets(), labels: .all, sites: sites, mode: mode, context: false, atlas: atlas,
                                     locale: Locale(identifier: "en"), countryName: { $0 })
            return (overlay.labels.map(\.text), overlay.pointers.map(\.name))
        }
        // The town and the centre 7 km from it are both "Zürich": the name is written once, at the parcel.
        let route = ParcelRoute(places: [basel, centre, zurich])
        XCTAssertEqual(names(route, sites: false).labels.sorted(), ["Basel", "Zürich"])
        XCTAssertEqual(names(route, sites: true).labels.sorted(), ["Basel", "Zürich", "Zürich-Mülligen"])
        // Far from the centre, the pointer to it follows the same rule.
        let far = ParcelRoute(places: [centre, kyoto])
        XCTAssertEqual(names(far, sites: false, mode: .now).pointers, ["Zürich"])
        XCTAssertEqual(names(far, sites: true, mode: .now).pointers, ["Zürich-Mülligen"])
    }

    func testATownIsFramedAsOnePlaceOnACardAndCloserWithCloseUps() {
        let size = CGSize(width: 400, height: 300)
        let span = { (camera: GlobeCamera) in Double(min(size.width, size.height)) / camera.scale * GeoPoint.earthKilometres }
        let winterthur = city("Winterthur", "CH", 8.72, 47.5)
        let town = ParcelRoute(places: [zurich, winterthur])
        XCTAssertEqual(town.scale, .city)
        let card = span(.framing(town, mode: .journey, in: size, insets: EdgeInsets()))
        XCTAssertEqual(card, span(.framing(ParcelRoute(places: [zurich]), mode: .journey, in: size, insets: EdgeInsets())), accuracy: 0.001)
        // With rivers, roads and towns around them, the two places are set apart, and still a town or two of land around.
        let opened = span(.framing(town, mode: .journey, in: size, insets: EdgeInsets(), closeUps: true))
        XCTAssertGreaterThan(opened, 60)
        XCTAssertLessThan(opened, card / 2.5)
        // Places further apart, and a single place, are framed as before.
        for route in [ParcelRoute(places: [city("Lyon", "FR", 4.84, 45.76), zurich]), ParcelRoute(places: [zurich])] {
            XCTAssertEqual(GlobeCamera.framing(route, mode: .journey, in: size, insets: EdgeInsets(), closeUps: true),
                           GlobeCamera.framing(route, mode: .journey, in: size, insets: EdgeInsets()))
        }
    }

    func testPlacesTooCloseToTellApartAreOneMark() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        let size = CGSize(width: 400, height: 300)
        func overlay(_ route: ParcelRoute, _ camera: GlobeCamera) -> MapOverlay {
            MapOverlay(route: route, camera: camera, size: size, insets: EdgeInsets(), labels: .ends, mode: .journey,
                       context: false, atlas: atlas, locale: Locale(identifier: "en"), countryName: { $0 })
        }
        let lyon = city("Lyon", "FR", 4.84, 45.76)
        let dubendorf = city("Dübendorf", "CH", 8.62, 47.4)
        let route = ParcelRoute(places: [lyon, dubendorf, zurich])
        // One dot and one name for Dübendorf and Zürich, at the parcel's, and one line from Lyon to that dot.
        let whole = overlay(route, .framing(route, mode: .journey, in: size, insets: EdgeInsets()))
        XCTAssertEqual(whole.dots.map(\.kind), [.origin, .current])
        XCTAssertEqual(Set(whole.labels.map(\.text)), ["Lyon", "Zürich"])
        XCTAssertEqual(whole.legs.count, 1)
        let end = try XCTUnwrap(whole.legs.first?.path.currentPoint)
        let current = try XCTUnwrap(whole.dots.last?.point)
        XCTAssertLessThan(hypot(end.x - current.x, end.y - current.y), 1)
        // Up close, each place has its own mark again, and the hop between them is drawn.
        let box = CGRect(x: 40, y: 40, width: 320, height: 220)
        let near = overlay(route, .fit([dubendorf.point, zurich.point], in: box, minimumKilometres: 40))
        XCTAssertEqual(near.dots.map(\.kind), [.origin, .stop, .current])
        XCTAssertEqual(near.legs.count, 2)
        // Of a first place and a later one beside it, the first keeps its mark and its name.
        let back = ParcelRoute(places: [city("Winterthur", "CH", 8.72, 47.5), city("Frankfurt", "DE", 8.68, 50.11), zurich, city("Hamburg", "DE", 9.99, 53.55)])
        let far = overlay(back, .framing(back, mode: .journey, in: size, insets: EdgeInsets()))
        XCTAssertEqual(far.dots.map(\.kind), [.origin, .stop, .current])
        XCTAssertEqual(Set(far.labels.map(\.text)), ["Hamburg", "Winterthur"])
    }

    func testThePlaceOfTheParcelIsNamedInsideTheFrame() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        let size = CGSize(width: 350, height: 160)
        func overlay(_ route: ParcelRoute, _ camera: GlobeCamera, _ insets: EdgeInsets) -> MapOverlay {
            MapOverlay(route: route, camera: camera, size: size, insets: insets, labels: .ends, mode: .journey,
                       context: false, atlas: atlas, locale: Locale(identifier: "en"), countryName: { $0 })
        }
        // On a card, the parcel's place lands at the west end and the destination's ring takes the one side with room.
        let card = EdgeInsets(top: 40, leading: 16, bottom: 28, trailing: 16)
        let paris = city("Paris", "FR", 2.55, 49.01)
        let middles = [0.25, 0.5, 0.75].flatMap { [kyoto.point.interpolated(to: paris.point, $0), paris.point.interpolated(to: switzerland.point, $0)] }
        let far = GlobeCamera.fit([kyoto.point, paris.point, switzerland.point] + middles,
                                  in: CGRect(x: 16, y: 40, width: 318, height: 92).insetBy(dx: 11, dy: 11), minimumKilometres: 400, tilt: true)
        let name = try XCTUnwrap(overlay(ParcelRoute(places: [kyoto, paris], destination: switzerland), far, card).labels.first { $0.text == "Paris" })
        XCTAssertEqual(name.kind, .current)
        XCTAssertGreaterThanOrEqual(name.frame.minX, card.leading)
        XCTAssertLessThanOrEqual(name.frame.maxX, size.width - card.trailing)

        // In the corner of a small frame no side of the dot has room: the name moves in from the edge.
        let small = EdgeInsets(top: 32, leading: 125, bottom: 32, trailing: 125)
        let bergamo = city("Bergamo", "IT", 9.67, 45.7)
        let mulhouse = city("Mulhouse", "FR", 7.34, 47.75)
        let corner = GlobeCamera.fit([bergamo.point, mulhouse.point], in: CGRect(x: 125, y: 32, width: 100, height: 96).insetBy(dx: 11.52, dy: 11.52),
                                     minimumKilometres: 120)
        let moved = try XCTUnwrap(overlay(ParcelRoute(places: [bergamo, mulhouse]), corner, small).labels.first { $0.text == "Mulhouse" })
        let frame = CGRect(x: small.leading, y: small.top, width: size.width - small.leading - small.trailing,
                           height: size.height - small.top - small.bottom)
        XCTAssertTrue(frame.contains(moved.frame), "\(moved.frame)")
    }

    func testPipHasAMoodForEveryStageWithAMap() {
        let moods = Dictionary(uniqueKeysWithValues: TrackingStage.allCases.map { ($0, PipMood(stage: $0)) })
        XCTAssertEqual(moods, [
            .pending: nil, .registered: .look, .accepted: .look, .inTransit: .look, .outForDelivery: .eager, .customs: .wait,
            .readyForPickup: .wait, .failedAttempt: .worry, .exception: .worry, .returned: .worry, .delivered: .joy,
        ])
        XCTAssertNil(PipMood(stage: nil))
        for mood in PipMood.allCases {
            let extents = PipGeometry.extents(mood, side: 1)
            let away = { (point: CGPoint) in PipGeometry.outlines(mood, side: 1).map { PipGeometry.distance(from: point, to: $0) }.min() ?? 0 }
            // The middle of his box is on him; its top corner on the dot's side is not.
            XCTAssertEqual(away(CGPoint(x: extents.midX, y: extents.midY)), 0, "\(mood)")
            XCTAssertGreaterThan(away(CGPoint(x: extents.maxX, y: extents.minY)), 10, "\(mood)")
        }
        // An eager Pip's speed lines trail on the far side from the dot.
        XCTAssertEqual(PipGeometry.extents(.eager, side: 1).minX, 0)
        XCTAssertEqual(PipGeometry.extents(.eager, side: -1).maxX, 300)
        // Still unless the mood moves him: a bob that comes back to where it started, and a jump that lands.
        XCTAssertEqual(PipArtwork.motion(.look, at: 3), .identity)
        XCTAssertNotEqual(PipArtwork.motion(.joy, at: 0.28 * 2.2), .identity)
        XCTAssertEqual(PipArtwork.motion(.joy, at: 0.8 * 2.2).ty, 0, accuracy: 0.001)
        // A time before the hop's start, as a clock behind the animation's gives, is the same pose a period later.
        XCTAssertEqual(PipArtwork.motion(.joy, at: -0.72 * 2.2).ty, PipArtwork.motion(.joy, at: 0.28 * 2.2).ty, accuracy: 0.001)
        XCTAssertEqual(PipArtwork.motion(.eager, at: 0).b, PipArtwork.motion(.eager, at: 1.1).b, accuracy: 0.001)
    }

    func testPipOpensHisBoxOverASecondRearFlapsFirst() {
        let parts = { (box: PipOpening) in
            [Double(box.rear), Double(box.front), box.under, box.tape, Double(box.lift), box.faceBefore, box.face, box.glints, Double(box.stance)]
        }
        for (box, rest) in [(PipOpening(at: 0), PipOpening.closed), (PipOpening(at: -1), .closed), (PipOpening(at: PipOpening.duration), .open)] {
            for (part, value) in zip(parts(box), parts(rest)) { XCTAssertEqual(part, value, accuracy: 0.001) }
        }
        // The rear flaps fold away first; the front ones swing past open and come back.
        let early = PipOpening(at: 0.2)
        XCTAssertGreaterThan(early.rear, early.front)
        XCTAssertGreaterThan(early.front, 0)
        XCTAssertGreaterThan((0...20).map { PipOpening(at: 0.17 + Double($0) * 0.04).front }.max() ?? 0, 1.02)
        // The two flaps that lie under the others show before they have turned far.
        XCTAssertEqual(PipOpening(at: 0.4).under, 1, accuracy: 0.001)
        // Half way, the tape is off and he has his new face; the glints wait for the flaps to settle.
        let middle = PipOpening(at: 0.5)
        XCTAssertEqual(middle.tape, 0, accuracy: 0.001)
        XCTAssertEqual(middle.faceBefore, 0, accuracy: 0.001)
        XCTAssertEqual(middle.face, 1, accuracy: 0.001)
        XCTAssertEqual(middle.glints, 0, accuracy: 0.001)
        XCTAssertEqual(middle.stance, 1, accuracy: 0.001)
        // A flap part of the way open stands between closed and open.
        let half = PipGeometry.backRight.points(at: PipOpening(at: 0.2).rear)[2]
        XCTAssertLessThan(half.y, PipGeometry.backRight.closed[2].y)
        XCTAssertGreaterThan(half.y, PipGeometry.backRight.opened[2].y)
    }

    func testOpenFrontFlapsSwingThroughUprightAndRestAboveTheEyes() {
        for flap in [PipGeometry.frontLeft, PipGeometry.frontRight] {
            XCTAssertEqual(flap.points(at: 0), flap.closed)
            for (point, rest) in zip(flap.points(at: 1), flap.opened) {
                XCTAssertEqual(point.x, rest.x, accuracy: 0.001)
                XCTAssertEqual(point.y, rest.y, accuracy: 0.001)
            }
            // A quarter turn stands the flap upright on the front corner, about as tall as it is deep.
            let upright = flap.points(at: 90 / 154)[2]
            XCTAssertEqual(upright.x, 150, accuracy: 1.5)
            XCTAssertEqual(upright.y, 190 - 52, accuracy: 1.5)
        }
        // The rear flaps still fold straight over.
        XCTAssertEqual(PipGeometry.backLeft.points(at: 0.5)[2], CGPoint(x: 151, y: 95.5))
        // The left flap is a brim: the happy eyes of the kraft parcel and of the ink Pip stay clear of it.
        for top in [CGPoint(x: 32.5, y: 33.5), CGPoint(x: 63.5, y: 33.5), CGPoint(x: 26.25, y: 29.25), CGPoint(x: 69.75, y: 29.25)] {
            XCTAssertGreaterThan(PipGeometry.distance(from: top.applying(PipGeometry.facePlane), to: PipGeometry.frontLeft.opened), 6)
        }
        // Thrown open, a flap goes a little too far before it settles.
        XCTAssertEqual(PipGeometry.settle(0), 0)
        XCTAssertEqual(PipGeometry.settle(1), 1)
        XCTAssertGreaterThan(PipGeometry.settle(0.43), 1.05)
        XCTAssertEqual(PipGeometry.settle(0.9), 1, accuracy: 0.01)
    }

    @MainActor func testTheCarriersLabelSitsOnTheBoxsRightSideClosedAndOpen() throws {
        let label = PipLabel(identity: CarrierVisualIdentity.of(.dhl, language: .en), number: "00340434161094042557")
        // A clear patch of the label's paper, right of its barcode, as a point of Pip's frame.
        let patch = PipGeometry.Label.point(62, 28)
        XCTAssertEqual(patch.x, 220.14, accuracy: 0.01)
        XCTAssertEqual(patch.y, 205.77, accuracy: 0.01)
        // The sticker is cut to the closed box; the opening parcel fills the frame.
        let sticker = CGPoint(x: patch.x - 48, y: patch.y - 88)
        let localizer = Localizer()
        for (plain, labelled, point, size) in [
            (AnyView(SmallPip()), AnyView(SmallPip(label: label)), sticker, CGSize(width: 204, height: 196)),
            (AnyView(UnwrappingParcel(open: 1, grounded: false).environmentObject(localizer)),
             AnyView(UnwrappingParcel(open: 1, label: label, grounded: false).environmentObject(localizer)), patch, CGSize(width: 300, height: 310)),
        ] {
            // Kraft paper without a label, the label's own paper with one.
            XCTAssertLessThan(try pixel(of: plain, size: size, at: point)[2], 200)
            for channel in try pixel(of: labelled, size: size, at: point) { XCTAssertGreaterThan(channel, 240) }
        }
    }

    /// The colour a view draws at one point, as red, green and blue out of 255.
    @MainActor private func pixel(of view: AnyView, size: CGSize, at point: CGPoint) throws -> [Int] {
        let renderer = ImageRenderer(content: view.frame(width: size.width, height: size.height))
        renderer.scale = 1
        let image = try XCTUnwrap(renderer.cgImage)
        var bytes = [UInt8](repeating: 0, count: 4)
        let context = try XCTUnwrap(CGContext(
            data: &bytes, width: 1, height: 1, bitsPerComponent: 8, bytesPerRow: 4,
            space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
        context.draw(image, in: CGRect(x: -point.x.rounded(.down), y: point.y.rounded(.down) - CGFloat(image.height) + 1,
                                       width: CGFloat(image.width), height: CGFloat(image.height)))
        return bytes.prefix(3).map(Int.init)
    }

    func testPipBlinksAtTheEndOfEachPeriodAndIsLeftAloneBetween() {
        let period = PipBlink.period
        for time in [0, 1, 0.93 * period, period, period + 2] {
            XCTAssertEqual(PipBlink.eyeScale(at: time), 1, accuracy: 0.0001, "\(time)")
        }
        XCTAssertEqual(PipBlink.eyeScale(at: 0.945 * period), 0.54, accuracy: 0.001)
        XCTAssertEqual(PipBlink.eyeScale(at: 0.96 * period), PipBlink.closed, accuracy: 0.001)
        XCTAssertEqual(PipBlink.eyeScale(at: 0.98 * period), 0.54, accuracy: 0.001)
        XCTAssertEqual(PipBlink.eyeScale(at: 3.96 * period), PipBlink.closed, accuracy: 0.001)
        // The second eye follows the first, and waits for its first turn.
        XCTAssertEqual(PipBlink.eyeScale(at: 0.96 * period + PipBlink.lag, eye: 1), PipBlink.closed, accuracy: 0.001)
        XCTAssertGreaterThan(PipBlink.eyeScale(at: 0.96 * period, eye: 1), PipBlink.eyeScale(at: 0.96 * period))
        XCTAssertEqual(PipBlink.eyeScale(at: 0.01, eye: 1), 1)

        // The face is drawn for the frames of a blink only, and both eyes are open whenever it rests.
        XCTAssertEqual(PipBlink.nextFrame(after: 0), 0.93 * period, accuracy: 0.0001)
        var frames: [Double] = []
        var time = 0.0
        while time < 3 * period {
            let next = PipBlink.nextFrame(after: time)
            XCTAssertGreaterThan(next, time)
            if next - time > 1 {
                XCTAssertEqual(PipBlink.eyeScale(at: time), 1, accuracy: 0.0001, "\(time)")
                XCTAssertEqual(PipBlink.eyeScale(at: time, eye: 1), 1, accuracy: 0.0001, "\(time)")
                XCTAssertEqual(next - time, 0.93 * period - (time > 0 ? PipBlink.lag : 0), accuracy: 0.0001)
            }
            frames.append(next)
            time = next
        }
        XCTAssertLessThan(frames.count, 3 * 25)
        XCTAssertTrue(frames.contains { PipBlink.eyeScale(at: $0) < 0.2 })
        XCTAssertTrue(frames.contains { PipBlink.eyeScale(at: $0, eye: 1) < 0.2 })
    }

    func testAMapItsCardWritesOverKeepsClearOfTheWriting() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        // The parcel's page, and a second carrier's mark in its top left corner.
        let size = CGSize(width: 358, height: 176)
        let card = EdgeInsets(top: 40, leading: 16, bottom: 44, trailing: 16)
        let mark = CGRect(x: 18, y: 56, width: 100, height: 18)
        func overlay(_ route: ParcelRoute, _ camera: GlobeCamera, _ mode: ParcelRoute.Mode = .journey, covered: CGRect? = nil,
                     pip: Bool = false) -> MapOverlay {
            MapOverlay(route: route, camera: camera, size: size, insets: card, labels: .ends, mode: mode, context: false, atlas: atlas,
                       locale: Locale(identifier: "en"), countryName: { $0 },
                       pip: pip ? PipRequest(mood: .look, ceiling: 52, floor: 160) : nil, covered: covered)
        }
        /// How many places of the journey a camera names, around the writing when there is some, as the map counts them.
        func counted(_ route: ParcelRoute, _ mode: ParcelRoute.Mode = .journey) -> (GlobeCamera, CGRect?) -> Double {
            { overlay(route, $0, mode, covered: $1).shown }
        }
        func usual(_ route: ParcelRoute, _ mode: ParcelRoute.Mode = .journey) -> GlobeCamera {
            .framing(route, mode: mode, in: size, insets: card)
        }
        func name(_ overlay: MapOverlay, _ text: String) -> CGRect? { overlay.labels.first { $0.text == text }?.frame }
        let harkingen = city("Härkingen", "CH", 7.821, 47.305)
        let london = city("London", "GB", -0.128, 51.507)

        // A route that stays clear of the writing keeps its usual frame, and a name moves off it.
        let fromLondon = ParcelRoute(places: [london, city("Reims", "FR", 4.031, 49.258), basel, harkingen])
        XCTAssertEqual(GlobeCamera.framing(fromLondon, mode: .journey, in: size, insets: card, covered: mark, shown: counted(fromLondon)),
                       usual(fromLondon))
        XCTAssertTrue(try XCTUnwrap(name(overlay(fromLondon, usual(fromLondon)), "London")).intersects(mark))
        let written = overlay(fromLondon, usual(fromLondon), covered: mark)
        XCTAssertEqual(written.labels.map(\.text), ["Härkingen", "London"])
        XCTAssertFalse(written.labels.contains { $0.frame.intersects(mark) })

        // A route that would pass under the writing is framed clear of it.
        let fromShenzhen = ParcelRoute(places: [city("Shenzhen", "CN", 114.06, 22.54), city("Liège", "BE", 5.57, 50.63), zurich])
        let under = { (overlay: MapOverlay) in overlay.dots.filter { mark.insetBy(dx: -10, dy: -10).contains($0.point) } }
        XCTAssertFalse(under(overlay(fromShenzhen, usual(fromShenzhen))).isEmpty)
        let lower = overlay(fromShenzhen, .framing(fromShenzhen, mode: .journey, in: size, insets: card, covered: mark), covered: mark, pip: true)
        XCTAssertTrue(under(lower).isEmpty)
        XCTAssertTrue(lower.dots.allSatisfy { $0.point.x > 16 && $0.point.x < size.width - 16 && $0.point.y > 40 && $0.point.y < size.height - 44 })
        XCTAssertEqual(lower.labels.map(\.text), ["Zürich", "Shenzhen"])
        XCTAssertFalse(lower.labels.contains { $0.frame.intersects(mark) })
        XCTAssertFalse(try XCTUnwrap(lower.pip).box.intersects(mark))

        // Nothing passes under the mark, but the name beside the first dot has nowhere left to go: the route is framed again.
        let fromAmsterdam = ParcelRoute(places: [city("Amsterdam", "NL", 4.9, 52.37), city("Köln", "DE", 6.96, 50.94), basel, bern])
        XCTAssertEqual(GlobeCamera.framing(fromAmsterdam, mode: .journey, in: size, insets: card, covered: mark), usual(fromAmsterdam))
        XCTAssertEqual(overlay(fromAmsterdam, usual(fromAmsterdam), covered: mark).labels.map(\.text), ["Bern"])
        let beside = GlobeCamera.framing(fromAmsterdam, mode: .journey, in: size, insets: card, covered: mark, shown: counted(fromAmsterdam))
        XCTAssertNotEqual(beside, usual(fromAmsterdam))
        XCTAssertEqual(beside.scale, usual(fromAmsterdam).scale, accuracy: 0.000001)
        let moved = overlay(fromAmsterdam, beside, covered: mark)
        XCTAssertEqual(moved.labels.map(\.text), ["Bern", "Amsterdam"])
        XCTAssertFalse(moved.labels.contains { $0.frame.intersects(mark) })
        // A narrower card leaves the name less room beside the mark: the route moves further aside, drawn as large.
        let narrow = CGSize(width: 288, height: 176)
        func onNarrow(_ camera: GlobeCamera, _ covered: CGRect?) -> MapOverlay {
            MapOverlay(route: fromAmsterdam, camera: camera, size: narrow, insets: card, labels: .ends, mode: .journey, context: false,
                       atlas: atlas, locale: Locale(identifier: "en"), countryName: { $0 }, covered: covered)
        }
        let roomy = GlobeCamera.framing(fromAmsterdam, mode: .journey, in: narrow, insets: card)
        let aside = GlobeCamera.framing(fromAmsterdam, mode: .journey, in: narrow, insets: card, covered: mark) { onNarrow($0, $1).shown }
        XCTAssertEqual(aside.scale, roomy.scale, accuracy: 0.000001)
        XCTAssertGreaterThan(aside.offset.x - roomy.offset.x, (mark.maxX - card.leading) / 2 + 1)
        XCTAssertEqual(onNarrow(aside, mark).labels.map(\.text), ["Bern", "Amsterdam"])

        // Pip stands clear of the writing, wherever it is.
        let fromBerlin = ParcelRoute(places: [city("Berlin", "DE", 13.405, 52.52), city("Neuenstein", "DE", 9.58, 49.2), basel, harkingen])
        let spot = try XCTUnwrap(overlay(fromBerlin, usual(fromBerlin), pip: true).pip).box.insetBy(dx: 4, dy: 4)
        XCTAssertFalse(try XCTUnwrap(overlay(fromBerlin, usual(fromBerlin), covered: spot, pip: true).pip).box.intersects(spot))

        // A shared parcel's card, and a parcel just under its second mark: Pip never stands on the mark, so the route is framed
        // again for him to have a spot, every place keeping its name.
        let shared = CGSize(width: 358, height: 236)
        let sharedCard = EdgeInsets(top: 48, leading: 18, bottom: 56, trailing: 18)
        let sharedMark = CGRect(x: 20, y: 50, width: 100, height: 18)
        let toZurich = ParcelRoute(places: [city("Shenzhen", "CN", 114.06, 22.54), city("Hong Kong", "HK", 114.17, 22.32),
                                            city("Leipzig", "DE", 12.37, 51.34), zurich])
        func onShared(_ camera: GlobeCamera, _ covered: CGRect?) -> MapOverlay {
            MapOverlay(route: toZurich, camera: camera, size: shared, insets: sharedCard, labels: .ends, mode: .journey, context: false,
                       atlas: atlas, locale: Locale(identifier: "en"), countryName: { $0 }, pip: PipRequest(mood: .look, ceiling: 48), covered: covered)
        }
        let sharedUsual = GlobeCamera.framing(toZurich, mode: .journey, in: shared, insets: sharedCard)
        XCTAssertNotNil(onShared(sharedUsual, nil).pip)
        XCTAssertFalse(onShared(sharedUsual, sharedMark).pip?.box.intersects(sharedMark) ?? false)
        let roomForPip = GlobeCamera.framing(toZurich, mode: .journey, in: shared, insets: sharedCard, covered: sharedMark) { onShared($0, $1).shown }
        let framedForPip = onShared(roomForPip, sharedMark)
        XCTAssertFalse(try XCTUnwrap(framedForPip.pip).box.intersects(sharedMark))
        XCTAssertEqual(framedForPip.labels.map(\.text), ["Zürich", "Shenzhen"])
        XCTAssertFalse(framedForPip.labels.contains { $0.frame.intersects(sharedMark) })

        // In a close-up, the chip of a far end moves beside the writing, off the parcel's dot.
        let lastMile = ParcelRoute(places: [london, basel, harkingen, bern])
        let close = GlobeCamera.framing(lastMile, mode: .now, in: size, insets: card, covered: mark, shown: counted(lastMile, .now))
        XCTAssertEqual(close, usual(lastMile, .now))
        let chip = { (overlay: MapOverlay) -> CGRect in
            let pointer = overlay.pointers[0]
            return CGRect(x: pointer.center.x - pointer.width / 2, y: pointer.center.y - 13, width: pointer.width, height: 26)
        }
        let plain = overlay(lastMile, close, .now)
        XCTAssertTrue(chip(plain).intersects(mark))
        let clear = overlay(lastMile, close, .now, covered: mark)
        XCTAssertFalse(chip(clear).intersects(mark))
        XCTAssertEqual(clear.pointers[0].center.y, plain.pointers[0].center.y)
        let parcel = try XCTUnwrap(clear.dots.first { $0.kind == .current }).point
        XCTAssertFalse(chip(clear).intersects(CGRect(x: parcel.x - 10, y: parcel.y - 10, width: 20, height: 20)))
        XCTAssertEqual(name(clear, "Bern"), name(plain, "Bern"))
    }

    func testARouteStaysInARoomSmallerThanItsLeastFrame() {
        // 16 points between the card's top row and its title: less than the least frame, which keeps on the room's middle.
        let size = CGSize(width: 358, height: 100)
        let card = EdgeInsets(top: 40, leading: 16, bottom: 44, trailing: 16)
        let dot = GlobeProjection(.framing(ParcelRoute(places: [zurich]), mode: .journey, in: size, insets: card)).project(zurich.point)
        XCTAssertEqual(dot.y, 48, accuracy: 0.5)
        XCTAssertEqual(dot.x, 179, accuracy: 0.5)
    }

    func testPipsRoomNeverTakesTheRouteOutOfItsRoom() {
        // 60 points of room, and the parcel's dot in its top half: a frame with more room above it moves the route down.
        let size = CGSize(width: 358, height: 176)
        let card = EdgeInsets(top: 40, leading: 16, bottom: 76, trailing: 16)
        let route = ParcelRoute(places: [zurich, leipzig])
        let inRoom = { (camera: GlobeCamera) in (40...100).contains(GlobeProjection(camera).project(leipzig.point).y) }
        XCTAssertTrue(inRoom(.framing(route, mode: .journey, in: size, insets: card)))
        // Pip finds his spot only where the dot has left the room: no frame he may take goes there.
        let framed = GlobeCamera.framing(route, mode: .journey, in: size, insets: card, shown: { camera, _ in inRoom(camera) ? 1 : 1.5 }, pip: true)
        XCTAssertTrue(inRoom(framed))
    }

    func testAMapKeepsItsNamesAndPipOffTheCardsButtons() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        // The parcel's page, with its globe, share and bell buttons in the top right corner.
        let size = CGSize(width: 358, height: 176)
        let card = EdgeInsets(top: 40, leading: 16, bottom: 44, trailing: 16)
        let buttons = CGRect(x: 208, y: 18, width: 132, height: 44)
        let route = ParcelRoute(places: [city("Wilmington", "US", -75.55, 39.74), city("Haiger", "DE", 8.21, 50.74)])
        func overlay(_ camera: GlobeCamera, buttons: CGRect?) -> MapOverlay {
            MapOverlay(route: route, camera: camera, size: size, insets: card, labels: .ends, mode: .journey, context: false, atlas: atlas,
                       locale: Locale(identifier: "en"), countryName: { $0 }, pip: PipRequest(mood: .look, ceiling: 52, floor: 160),
                       buttons: buttons)
        }
        /// The frame the map takes, with room for Pip beside the parcel's dot.
        func framed(_ buttons: CGRect?) -> GlobeCamera {
            .framing(route, mode: .journey, in: size, insets: card, shown: { camera, _ in overlay(camera, buttons: buttons).shown }, pip: true)
        }

        // The route ends in the buttons' corner: its last name went under them.
        let before = overlay(framed(nil), buttons: nil)
        XCTAssertTrue(before.labels.contains { $0.frame.intersects(buttons) })
        let clear = overlay(framed(buttons), buttons: buttons)
        XCTAssertEqual(clear.labels.map(\.text), ["Haiger", "Wilmington"])
        XCTAssertFalse(clear.labels.contains { $0.frame.intersects(buttons) })
        XCTAssertFalse(try XCTUnwrap(clear.pip).box.intersects(buttons))

        // Up close on the last mile, the chip pointing back to Berlin falls under the buttons, and just below them it would
        // cover the parcel's dot: on a phone's page it is left out, and Pip has his spot; a wider page keeps it.
        let lastMile = ParcelRoute(places: [city("Berlin", "DE", 13.41, 52.52), city("Neuenstein", "DE", 9.58, 49.2)])
        func upClose(_ width: CGFloat, buttons: Bool) -> MapOverlay {
            let size = CGSize(width: width, height: 176)
            let draw = { (camera: GlobeCamera) in
                MapOverlay(route: lastMile, camera: camera, size: size, insets: card, labels: .ends, mode: .now, context: false, atlas: atlas,
                           locale: Locale(identifier: "en"), countryName: { $0 }, pip: PipRequest(mood: .eager, ceiling: 52, floor: 160),
                           buttons: buttons ? CGRect(x: width - 150, y: 18, width: 132, height: 44) : nil)
            }
            return draw(.framing(lastMile, mode: .now, in: size, insets: card, shown: { camera, _ in draw(camera).shown }, pip: true))
        }
        XCTAssertEqual(upClose(358, buttons: false).pointers.map(\.name), ["Berlin"])
        let phone = upClose(358, buttons: true)
        XCTAssertTrue(phone.pointers.isEmpty)
        XCTAssertEqual(phone.labels.map(\.text), ["Neuenstein"])
        XCTAssertFalse(try XCTUnwrap(phone.pip).box.intersects(buttons))
        XCTAssertEqual(upClose(480, buttons: true).pointers.map(\.name), ["Berlin"])
    }

    func testPipStandsBesideTheDotOffItsNameAndTheRoute() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        let card = EdgeInsets(top: 40, leading: 16, bottom: 28, trailing: 16)
        let hamburg = city("Hamburg", "DE", 9.99, 53.55)
        let regensdorf = city("Regensdorf", "CH", 8.47, 47.43)
        // The last flag: the journey ends at the frame's edge with a stop close by, which can leave no clear spot.
        let journeys: [(name: String, route: ParcelRoute, mode: ParcelRoute.Mode, edge: Bool)] = [
            ("a last mile", ParcelRoute(places: [hamburg, regensdorf, zurich]), .now, false),
            ("a journey across a country", ParcelRoute(places: [city("Berlin", "DE", 13.4, 52.52), city("Neuenstein", "DE", 9.58, 49.2)]), .journey, false),
            ("a journey with the way still to go", ParcelRoute(places: [city("Lyon", "FR", 4.83, 45.76), basel], destination: switzerland), .journey, false),
            ("a journey across the world", ParcelRoute(places: [kyoto, leipzig, zurich]), .journey, true),
            ("a journey that ends in the east", ParcelRoute(places: [zurich, leipzig, kyoto]), .journey, true),
            ("a single place", ParcelRoute(places: [zurich]), .journey, false),
        ]
        // Next up, and the parcel's page. Both write their title over the bottom of the map.
        let frames: [(size: CGSize, floor: CGFloat, nextUp: Bool)] = [(CGSize(width: 350, height: 160), 140, true), (CGSize(width: 358, height: 176), 160, false)]
        func overlay(_ route: ParcelRoute, _ mode: ParcelRoute.Mode, _ size: CGSize, _ request: PipRequest?, _ insets: EdgeInsets) -> MapOverlay {
            MapOverlay(route: route, camera: .framing(route, mode: mode, in: size, insets: insets), size: size, insets: insets, labels: .ends,
                       mode: mode, context: false, atlas: atlas, locale: Locale(identifier: "en"), countryName: { $0 }, pip: request)
        }

        for journey in journeys {
            for frame in frames {
                // A delivered parcel is never Next up, so the open box is only drawn on the parcel's page.
                for mood in PipMood.allCases where mood != .joy || !frame.nextUp {
                    let drawn = overlay(journey.route, journey.mode, frame.size, PipRequest(mood: mood, ceiling: 52, floor: frame.floor), card)
                    let place = "\(mood) on \(journey.name) in \(Int(frame.size.width)) × \(Int(frame.size.height))"
                    let pip = try XCTUnwrap(drawn.pip, place)
                    let unit = pip.width / PipGeometry.frame.width
                    let away = { (point: CGPoint) -> CGFloat in
                        let local = CGPoint(x: (point.x - pip.origin.x) / unit, y: (point.y - pip.origin.y) / unit)
                        return (PipGeometry.outlines(pip.mood, side: pip.side).map { PipGeometry.distance(from: local, to: $0) }.min() ?? 0) * unit
                    }
                    XCTAssertEqual(pip.mood, mood)
                    // Inside the map, below the card's top row and above what the card writes over the map.
                    XCTAssertGreaterThanOrEqual(pip.box.minX, 4, place)
                    XCTAssertLessThanOrEqual(pip.box.maxX, frame.size.width - 4, place)
                    XCTAssertGreaterThanOrEqual(pip.box.minY, 52, place)
                    XCTAssertLessThanOrEqual(pip.box.maxY, frame.floor, place)
                    let dot = try XCTUnwrap(drawn.dots.first { $0.kind == .current }, place).point
                    XCTAssertGreaterThanOrEqual(away(dot), 9.99, place)
                    XCTAssertTrue(drawn.labels.contains { $0.kind == .current }, place)
                    for label in drawn.labels {
                        XCTAssertTrue(label.frame.intersection(pip.box).isNull || label.frame.intersection(pip.box).width < 0.01
                            || label.frame.intersection(pip.box).height < 0.01, "\(place): \(label.text)")
                    }
                    // He looks toward the dot from the side he stands on.
                    XCTAssertTrue(pip.side == 0 || (dot.x < pip.box.midX) == (pip.side < 0), place)
                    // With no clear spot he takes the one with the fewest overlaps: at most the stop beside the dot and the leg between them.
                    let crossed = drawn.legs.contains { leg in
                        stride(from: 0.0, through: 1, by: 1.0 / 80).contains { away(leg.path.trimmedPath(from: 0, to: $0).currentPoint ?? dot) < 1.4 }
                    }
                    XCTAssertLessThanOrEqual(drawn.dots.filter { away($0.point) < 5.9 }.count + (crossed ? 1 : 0), journey.edge ? 2 : 0, place)
                }
            }
        }

        // The parcel ends at the frame's edge: only a smaller Pip finds a clear spot.
        let world = journeys[3].route
        let delivered = try XCTUnwrap(overlay(world, .journey, frames[1].size, PipRequest(mood: .joy, ceiling: 52, floor: 160), card).pip)
        XCTAssertLessThan(delivered.width, 66)
        // With no room beside the dot he stays away, and the place keeps its name.
        let cramped = overlay(world, .journey, CGSize(width: 120, height: 70), PipRequest(mood: .joy), EdgeInsets(top: 4, leading: 4, bottom: 4, trailing: 4))
        XCTAssertNil(cramped.pip)
        XCTAssertTrue(cramped.labels.contains { $0.text == "Zürich" })
        // Without him the map is as it was, and names keep off the route when a side allows it.
        let plain = overlay(journeys[1].route, .journey, frames[1].size, nil, card)
        XCTAssertNil(plain.pip)
        for label in plain.labels {
            XCTAssertFalse(plain.legs.contains { leg in
                stride(from: 0.0, through: 1, by: 1.0 / 80).contains { label.frame.contains(leg.path.trimmedPath(from: 0, to: $0).currentPoint ?? .zero) }
            }, label.text)
        }
    }

    func testAJourneyThatEndsAtTheEdgeMakesRoomForPip() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "World", withExtension: "json"))
        let atlas = try WorldAtlas(data: Data(contentsOf: url))
        // The parcel's page, and a parcel picked up in Zürich, at the frame's edge, just past Basel.
        let size = CGSize(width: 358, height: 176)
        let card = EdgeInsets(top: 40, leading: 16, bottom: 44, trailing: 16)
        let request = PipRequest(mood: .joy, ceiling: 52, floor: 160)
        func overlay(_ route: ParcelRoute, _ camera: GlobeCamera) -> MapOverlay {
            MapOverlay(route: route, camera: camera, size: size, insets: card, labels: .ends, mode: .journey, context: false, atlas: atlas,
                       locale: Locale(identifier: "en"), countryName: { $0 }, pip: request)
        }
        func framing(_ route: ParcelRoute, pip: Bool) -> GlobeCamera {
            .framing(route, mode: .journey, in: size, insets: card, shown: { camera, _ in overlay(route, camera).shown }, pip: pip)
        }
        let picked = ParcelRoute(places: [city("Shenzhen", "CN", 114.06, 22.54), leipzig, basel, city("Zürich", "CH", 8.55, 47.37)])
        let usual = framing(picked, pip: false)
        XCTAssertNil(overlay(picked, usual).pip)
        let roomy = framing(picked, pip: true)
        let drawn = overlay(picked, roomy)
        XCTAssertEqual(try XCTUnwrap(drawn.pip).mood, .joy)
        XCTAssertLessThan(roomy.scale, usual.scale)
        XCTAssertEqual(drawn.labels.map(\.text), ["Zürich", "Shenzhen"])
        XCTAssertTrue(drawn.dots.allSatisfy { $0.point.x > 16 && $0.point.x < size.width - 16 && $0.point.y > 40 && $0.point.y < size.height - 44 })
        // A journey he already stands beside keeps its frame.
        let beside = ParcelRoute(places: [city("Berlin", "DE", 13.405, 52.52), city("Neuenstein", "DE", 9.58, 49.2), basel,
                                          city("Härkingen", "CH", 7.821, 47.305)])
        XCTAssertNotNil(overlay(beside, framing(beside, pip: false)).pip)
        XCTAssertEqual(framing(beside, pip: true), framing(beside, pip: false))
    }

    func testDemoParcelsCarryPlaces() {
        let parcels = DemoRepository.seed()
        let matcha = parcels.first { $0.label.hasPrefix("Matcha") }
        XCTAssertNotNil(matcha)
        let route = ParcelRoute(events: matcha?.trackingEvents ?? [], countryName: { $0 })
        XCTAssertEqual(route.origin?.place.name, "Kyoto")
        XCTAssertEqual(route.scale, .world)
    }
}

extension ParcelRouteTests {
    /// The app draws each card's pictures for the widget, which reads them by name: a new scan draws new ones, and the
    /// pictures of cards no longer shown go.
    @MainActor func testTheWidgetsCardsAreDrawnOnceForTheWidgetToRead() async throws {
        let suite = "widget-cards-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let folder = FileManager.default.temporaryDirectory.appending(path: suite)
        defer { try? FileManager.default.removeItem(at: folder) }
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let parcels = DemoRepository(defaults: defaults, language: { .en }).list()
        let placed = try XCTUnwrap(parcels.first { $0.label.hasPrefix("Moon lamp") })
        let unplaced = try XCTUnwrap(parcels.first { $0.trackingEvents.allSatisfy { $0.place == nil } })
        let atlas = await WorldAtlas.bundled.value

        let card = DeliveryWidgetPictures.card(for: placed, localizer: localizer)
        XCTAssertEqual(DeliveryWidgetPictures.card(for: placed, localizer: localizer), card)
        XCTAssertEqual(card.status, "In transit")
        // Handed over, a parcel keeps the colours of the carrier it came with, as its card in the list does.
        var handedOver = placed
        let origin: CarrierID = placed.carrier == .dhl ? .glsDe : .dhl
        handedOver.carrierData = CarrierData(originalCarrier: origin, originalTrackingNumber: "ORIGIN1234")
        let listed = CarrierVisualIdentity.of(handedOver.displayedCarrier, language: .en).colors
        XCTAssertEqual(DeliveryWidgetPictures.card(for: handedOver, localizer: localizer).surface, Array(listed[0...1]))
        XCTAssertNotEqual(listed, CarrierVisualIdentity.of(placed.carrier, language: .en).colors)
        XCTAssertFalse(DeliveryWidgetPictures.isDrawn(card, in: folder))
        let drawn = await DeliveryWidgetPictures.draw(placed, as: card, atlas: atlas, localizer: localizer, in: folder)
        XCTAssertTrue(drawn)
        XCTAssertTrue(DeliveryWidgetPictures.isDrawn(card, in: folder))
        for shape in DeliveryWidgetPicture.routes {
            let art = try XCTUnwrap(DeliveryWidgetCardArt(card, route: shape, in: folder))
            XCTAssertNotNil(art.light.route)
            XCTAssertNotNil(art.dark.route)
            // No bigger than the smallest widget it goes in, at the screen's scale.
            let image = try XCTUnwrap(UIImage(contentsOfFile: shape.file(of: card, dark: true, in: folder).path))
            let frame = DeliveryWidgetPictures.frame(of: shape)
            XCTAssertEqual(image.size.width * image.scale, frame.size.width * DeliveryWidgetPictures.scale, accuracy: 1)
            // A line from far away ends under the card's mark: its margin, then the mark's height.
            XCTAssertGreaterThanOrEqual(frame.fade.lowerBound, shape == .half ? 10 + 13 : 16 + 15, "\(shape)")
            // The card's words start under Pip.
            if let pipFloor = shape.pipFloor { XCTAssertEqual(frame.size.width * pipFloor, frame.floor, accuracy: 0.001) }
        }

        // A widget's map is too short for the chip pointing to where the parcel came from: it would cover the parcel's dot.
        let chocolate = try XCTUnwrap(parcels.first { $0.currentStage == .outForDelivery })
        let world = try XCTUnwrap(atlas)
        let lastMile = ParcelRoute(parcel: chocolate, atlas: world, language: .en)
        for shape in DeliveryWidgetPicture.routes {
            let frame = DeliveryWidgetPictures.frame(of: shape)
            let mode = lastMile.defaultMode(for: chocolate.currentStage)
            let draw = { (camera: GlobeCamera) in
                MapOverlay(route: lastMile, camera: camera, size: frame.size, insets: frame.insets, labels: .ends, mode: mode, context: false,
                           atlas: world, locale: Locale(identifier: "en"), countryName: { $0 },
                           pip: PipRequest(mood: .eager, ceiling: frame.ceiling, floor: frame.floor))
            }
            let overlay = draw(.framing(lastMile, mode: mode, in: frame.size, insets: frame.insets, shown: { camera, _ in draw(camera).shown }, pip: true))
            XCTAssertEqual(overlay.pointers.map(\.name), [], "\(shape)")
            XCTAssertEqual(overlay.labels.map(\.text), ["Zürich"], "\(shape)")
            XCTAssertNotNil(overlay.pip, "\(shape)")
        }

        // A parcel with no places has no route, and Pip stands alone across its card.
        let plain = DeliveryWidgetPictures.card(for: unplaced, localizer: localizer)
        let drawnPlain = await DeliveryWidgetPictures.draw(unplaced, as: plain, atlas: atlas, localizer: localizer, in: folder)
        XCTAssertTrue(drawnPlain)
        for shape in DeliveryWidgetPicture.routes {
            XCTAssertNotNil(try XCTUnwrap(DeliveryWidgetCardArt(plain, route: shape, in: folder)).dark.route, "\(shape)")
        }

        // A new scan names new pictures; the old ones go with the next publication.
        var moved = placed
        moved.trackingEvents.append(TrackingEvent(
            id: UUID(), packageID: placed.id, stage: .inTransit, description: "Arrived", occurredAt: "2026-10-27T08:00:00Z",
            place: EventPlace(latitude: 49.2, longitude: 9.6, precision: .city, country: "DE", name: "Öhringen")
        ))
        let next = DeliveryWidgetPictures.card(for: moved, localizer: localizer)
        XCTAssertNotEqual(next.pictures, card.pictures)
        XCTAssertFalse(DeliveryWidgetPictures.isDrawn(next, in: folder))
        DeliveryWidgetPictures.sweep(keeping: [plain], in: folder)
        XCTAssertFalse(DeliveryWidgetPictures.isDrawn(card, in: folder))
        XCTAssertTrue(DeliveryWidgetPictures.isDrawn(plain, in: folder))
        XCTAssertEqual(try FileManager.default.contentsOfDirectory(atPath: folder.path).count, 2 + DeliveryWidgetPicture.routes.count * 2)
    }

    /// Until the app has drawn the reader's own cards, the widget gallery shows the demo's next deliveries from the widget's
    /// bundle: the words the app publishes for them in each language, and the pictures it draws for them, which name no
    /// place or carrier differently from one language to another. With `PEEK_WIDGET_SAMPLE` naming `ios/DeliveryWidgetExtension/WidgetSample`, this draws them afresh.
    @MainActor func testTheWidgetGalleryShowsTheDemosNextDeliveries() async throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        let redraw = ProcessInfo.processInfo.environment["PEEK_WIDGET_SAMPLE"].map { URL(filePath: $0, directoryHint: .isDirectory) }
        let bundled = try XCTUnwrap(Bundle.main.builtInPlugInsURL?.appending(path: "DeliveryWidgetExtension.appex/\(DeliveryWidgetSample.folderName)"))
        let atlas = await WorldAtlas.bundled.value
        let drawings = FileManager.default.temporaryDirectory.appending(path: "widget-sample-\(UUID().uuidString)")
        defer { try? FileManager.default.removeItem(at: drawings) }
        var snapshots: [String: DeliveryWidgetSnapshot] = [:]
        // The demo read at midday: the round its parcel went out on two hours before has not ended, whatever the hour the test runs.
        let now = try XCTUnwrap(Calendar.current.date(bySettingHour: 12, minute: 0, second: 0, of: Date()))
        for language in AppLanguage.allCases {
            localizer.language = language
            let suite = "widget-sample-\(UUID().uuidString)"
            let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
            defer { defaults.removePersistentDomain(forName: suite) }
            let parcels = DemoRepository(defaults: defaults, language: { language }).list(now: now)
            let shown = Array(DeliveryWidgetSelection.listed(ParcelStore.widgetDeliveries(of: parcels, localizer: localizer, now: now)).prefix(2))
            XCTAssertEqual(shown.count, 2, "\(language)")
            var sample: [DeliveryWidgetParcel] = []
            for (index, item) in shown.enumerated() {
                let parcel = try XCTUnwrap(parcels.first { $0.id == item.id })
                let card = DeliveryWidgetPictures.card(for: parcel, localizer: localizer)
                // FedEx by its Chinese name, also with a bundled catalog that does not have it yet.
                let carrier = language == .zh && item.carrier == "FedEx" ? "联邦快递" : item.carrier
                sample.append(DeliveryWidgetParcel(
                    id: try XCTUnwrap(UUID(uuidString: "00000000-0000-4000-8000-00000000000\(index)")), label: item.label,
                    carrier: carrier, trackingNumber: item.trackingNumber, detail: item.detail, day: item.day,
                    isOutForDelivery: item.isOutForDelivery,
                    card: DeliveryWidgetCard(surface: card.surface, ink: card.ink, status: card.status, pictures: "sample-\(index)",
                                             scale: DeliveryWidgetPictures.scale),
                    stage: item.stage, named: item.named, dayAlone: item.dayAlone
                ))
                guard redraw != nil, let drawn = sample.last?.card else { continue }
                let folder = drawings.appending(path: language.rawValue)
                let done = await DeliveryWidgetPictures.draw(parcel, as: drawn, atlas: atlas, localizer: localizer, in: folder)
                XCTAssertTrue(done)
            }
            snapshots[language.rawValue] = DeliveryWidgetSnapshot(
                generatedAt: Date(timeIntervalSinceReferenceDate: 0), languageCode: language.rawValue, parcels: sample
            )
        }

        if let redraw {
            try? FileManager.default.removeItem(at: redraw)
            try FileManager.default.createDirectory(at: redraw, withIntermediateDirectories: true)
            let encoder = JSONEncoder()
            encoder.outputFormatting = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
            try encoder.encode(snapshots).write(to: redraw.appending(path: DeliveryWidgetSample.snapshotsFile))
            let english = try XCTUnwrap(snapshots["en"])
            for (index, parcel) in english.parcels.enumerated() {
                let card = try XCTUnwrap(parcel.card)
                for picture in [.mark] + DeliveryWidgetSample.pictures(of: index) {
                    for dark in [false, true] {
                        let name = picture.file(of: card, dark: dark, in: redraw).lastPathComponent
                        let drawn = try Data(contentsOf: drawings.appending(path: "en/\(name)"))
                        // Pip's pose changes from one drawing of a route to the next; a mark is drawn the same each time.
                        for language in AppLanguage.allCases where picture == .mark {
                            XCTAssertEqual(try Data(contentsOf: drawings.appending(path: "\(language.rawValue)/\(name)")), drawn, "\(name) in \(language)")
                        }
                        try drawn.write(to: redraw.appending(path: name))
                    }
                }
            }
            return
        }

        // What the app would publish for the demo: the pictures' scale is the screen's they were drawn on.
        let words = { (snapshot: DeliveryWidgetSnapshot?) in
            snapshot?.parcels.map { [$0.label, $0.carrier, $0.trackingNumber, $0.detail, $0.day ?? "", "\($0.isOutForDelivery)", $0.card?.status ?? "",
                                     $0.card?.surface.joined(separator: " ") ?? "", $0.card?.ink.joined(separator: " ") ?? "",
                                     $0.stage.map { "\($0.status) \($0.short ?? "") \($0.symbol) \($0.tint.joined(separator: " "))" } ?? "",
                                     "\($0.named ?? false)"] }
        }
        for language in AppLanguage.allCases {
            let sample = DeliveryWidgetSample.snapshot(languageCode: language.rawValue, in: bundled)
            XCTAssertEqual(sample?.languageCode, language.rawValue)
            XCTAssertEqual(words(sample), words(snapshots[language.rawValue]),
                           "The demo's next deliveries changed in \(language): redraw the widget's sample (PEEK_WIDGET_SAMPLE).")
            for (index, parcel) in (sample?.parcels ?? []).enumerated() {
                let card = try XCTUnwrap(parcel.card)
                for shape in DeliveryWidgetSample.pictures(of: index) {
                    let art = try XCTUnwrap(DeliveryWidgetCardArt(card, route: shape, in: bundled), "\(shape) of \(index)")
                    XCTAssertNotNil(art.light.route)
                    XCTAssertNotNil(art.dark.route)
                }
            }
        }
    }

    /// A parcel alone in a large widget: whatever its name and the text's size, the name starts under Pip, who stands on
    /// the route down to its `floor`, and the latest step shows whole under the card.
    @MainActor func testTheNameOverTheStepsStartsUnderPip() throws {
        let folder = try XCTUnwrap(Bundle.main.builtInPlugInsURL?.appending(path: "DeliveryWidgetExtension.appex/\(DeliveryWidgetSample.folderName)"))
        let sample = try XCTUnwrap(DeliveryWidgetSample.snapshot(languageCode: "en", in: folder)?.parcels.first)
        let card = try XCTUnwrap(sample.card)
        let art = try XCTUnwrap(DeliveryWidgetCardArt(card, route: .wide, in: folder))
        let frame = DeliveryWidgetPictures.frame(of: .wide)
        let now = try XCTUnwrap(Calendar.current.date(bySettingHour: 12, minute: 0, second: 0, of: Date()))
        let margin: CGFloat = 16, scale: CGFloat = 2, below: CGFloat = 300
        let sizes = [CGSize(width: 292, height: 311), CGSize(width: 338, height: 354), CGSize(width: 364, height: 382)]
        let names = ["Belgian chocolate 🍫", "Handmade Belgian chocolates for Grandma's birthday party 🍫", "شوكولاتة بلجيكية مصنوعة يدويا لعيد ميلاد الجدة 🍫"]

        /// The widget's words as rows of pixels, with room under it for those that would run out of it.
        func rows(_ name: String, latest: String, place: String, peekAi: String?, size: CGSize, type: DynamicTypeSize) throws -> [Data] {
            var parcel = DeliveryWidgetParcel(id: sample.id, label: name, carrier: sample.carrier, trackingNumber: sample.trackingNumber,
                                              detail: "expected tomorrow – Wed 30 Dec", isOutForDelivery: false, card: card, stage: sample.stage, dayAlone: true)
            parcel.day = "expected by Wed 30 Dec"
            parcel.peekAi = peekAi
            parcel.steps = [DeliveryWidgetStep(at: now, text: latest, place: place)] + (1...3).map {
                DeliveryWidgetStep(at: now.addingTimeInterval(Double($0) * -86_400), text: "Arrived at a sorting centre", place: "Basel, Switzerland")
            }
            let insets = EdgeInsets(top: margin, leading: margin, bottom: margin, trailing: margin)
            let view = DeliveryWidgetCardOverSteps(parcel: parcel, card: card, art: art, margins: insets, now: now)
                .padding(insets)
                .frame(width: size.width, height: size.height)
                .padding(.bottom, below)
                .background(Color.white)
                .environment(\.locale, Locale(identifier: "en"))
                .environment(\.colorScheme, .light)
                .environment(\.dynamicTypeSize, type)
            let renderer = ImageRenderer(content: view)
            renderer.scale = scale
            let image = try XCTUnwrap(renderer.cgImage)
            var pixels = Data(count: image.width * image.height * 4)
            try pixels.withUnsafeMutableBytes { bytes in
                let context = try XCTUnwrap(CGContext(
                    data: bytes.baseAddress, width: image.width, height: image.height, bitsPerComponent: 8, bytesPerRow: image.width * 4,
                    space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
                context.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
            }
            return (0..<image.height).map { pixels.subdata(in: $0 * image.width * 4..<($0 + 1) * image.width * 4) }
        }

        for size in sizes {
            for type in [DynamicTypeSize.large, .xxxLarge, .accessibility5] {
                for peekAi in [nil, "by 16:00"] {
                    // A name written smaller to fit has half a point less room over its letters.
                    let floor = Int(((size.width * frame.floor / frame.size.width - 1) * scale).rounded(.down))
                    let short = try rows("Mug", latest: "Out for delivery", place: "Zürich", peekAi: peekAi, size: size, type: type)
                    for name in names {
                        let place = "\(name), \(size.width) by \(size.height), \(type), Peek AI \(peekAi ?? "none")"
                        let shown = try rows(name, latest: "Out for delivery", place: "Zürich", peekAi: peekAi, size: size, type: type)
                        XCTAssertNil(zip(shown.prefix(floor), short).enumerated().first { $1.0 != $1.1 }.map { "\(CGFloat($0.offset) / scale) pt" },
                                     "The name stands on the route: \(place)")
                        // The latest step's place, its last line, is there and inside the widget.
                        let moved = try rows(name, latest: "Out for delivery", place: "Bern", peekAi: peekAi, size: size, type: type)
                        let changed = zip(shown, moved).enumerated().filter { $1.0 != $1.1 }.map(\.offset)
                        XCTAssertGreaterThan(changed.first ?? 0, floor, "No latest step: \(place)")
                        XCTAssertLessThanOrEqual(CGFloat(changed.last ?? .max) / scale, size.height, "The latest step runs out of the widget: \(place)")
                    }
                }
            }
        }
    }
}
