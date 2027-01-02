import AuthenticationServices
import Combine
import SwiftUI
import XCTest
import UIKit
@testable import PeekDeliveryTracker

final class ParcelLogicTests: XCTestCase {
    func testAddPhoneDigitsBelongToOneParcelAndCarrier() {
        var input = ParcelPhoneInput()
        input["TEST-A", .jAndTMx] = "0123"
        XCTAssertEqual(input["TEST-A", .jAndTMx], "0123")
        XCTAssertEqual(input["TEST-B", .jAndTMx], "")
        XCTAssertEqual(input["TEST-A", .jAndTCn], "")
    }

    func testPickupPointSplitsNameFromAddressAndOpensAppleMaps() {
        let shop = PickupPoint(" Corner shop & café \n12 Main Street\n\n1000 Town ")
        XCTAssertEqual(shop?.name, "Corner shop & café")
        XCTAssertEqual(shop?.address, "12 Main Street, 1000 Town")
        XCTAssertEqual(shop?.query, "Corner shop & café, 12 Main Street, 1000 Town")
        XCTAssertEqual(shop?.mapsURL?.absoluteString,
                       "https://maps.apple.com/?daddr=Corner%20shop%20%26%20caf%C3%A9,%2012%20Main%20Street,%201000%20Town")
        let office = PickupPoint("Post office 42")
        XCTAssertNil(office?.address)
        XCTAssertEqual(office?.mapsURL?.absoluteString, "https://maps.apple.com/?q=Post%20office%2042")
        XCTAssertNil(PickupPoint(nil))
        XCTAssertNil(PickupPoint(" \n "))
    }

    func testAutomaticCarrierNoticeExpiresAndDoesNotSurviveManualSelection() {
        let at = DateParser.date("2026-09-10T12:00:00Z")!
        var parcel = DemoRepository.seed(now: at)[0]
        parcel.carrier = .ups
        parcel.carrierData = CarrierData(autoChangedFrom: .dhl, autoChangedTo: .ups, autoChangedAt: DateParser.isoString(at))
        XCTAssertEqual(parcel.automaticallyChangedFrom(at: at), .dhl)
        XCTAssertEqual(parcel.automaticallyChangedFrom(at: at.addingTimeInterval(43_199)), .dhl)
        XCTAssertNil(parcel.automaticallyChangedFrom(at: at.addingTimeInterval(43_200)))
        XCTAssertNil(parcel.automaticallyChangedFrom(at: at.addingTimeInterval(-1)))
        parcel.carrier = .fedex
        XCTAssertNil(parcel.automaticallyChangedFrom(at: at))
    }

    func testAutomaticCarrierNoticeIgnoresParcelsFiledWithoutCarrier() {
        let at = DateParser.date("2026-09-10T12:00:00Z")!
        var parcel = DemoRepository.seed(now: at)[0]
        parcel.carrier = .ups
        for from in [CarrierID.unknown, .internationalPost] {
            parcel.carrierData = CarrierData(autoChangedFrom: from, autoChangedTo: .ups, autoChangedAt: DateParser.isoString(at))
            XCTAssertNil(parcel.automaticallyChangedFrom(at: at))
        }
    }

    func testSharedDemoCatalogHasVariedHistoriesAndRelativeDates() {
        let now = DateParser.date("2026-09-09T12:00:00Z")!
        let parcels = DemoRepository.seed(now: now)
        XCTAssertEqual(parcels.count, 17)
        XCTAssertEqual(Set(parcels.map(\.trackingNumber)).count, 17)
        XCTAssertEqual(parcels.filter(\.isActive).count, 7)
        XCTAssertEqual(parcels.filter(\.isDelivered).count, 10)
        XCTAssertEqual(parcels.filter(\.isArchived).count, 5)
        XCTAssertEqual(ParcelOrganizer.nextDelivery(from: parcels, now: now)?.label, "New trainers 👟")
        XCTAssertTrue(parcels.contains { $0.expectedDelivery != nil })
        XCTAssertTrue(parcels.contains { $0.currentStage == .inTransit && $0.expectedDelivery == nil })
        for parcel in parcels {
            XCTAssertTrue(CarrierID.allCases.contains(parcel.carrier))
            let dates = parcel.trackingEvents.compactMap { DateParser.date($0.occurredAt) }
            XCTAssertEqual(dates.count, parcel.trackingEvents.count)
            XCTAssertEqual(dates, dates.sorted())
            XCTAssertTrue(dates.allSatisfy { $0 <= now })
            XCTAssertTrue(parcel.trackingEvents.allSatisfy { $0.packageID == parcel.id })
        }
    }

    func testDemoUpgradePreservesEditsAndOnlyAddsExamplesOnce() throws {
        let suite = "demo-catalog-tests-\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        var coffee = try XCTUnwrap(DemoRepository.seed().first { $0.trackingNumber == "993412345678901234" })
        coffee.label = "My edited coffee"
        coffee.archivedAt = DateParser.isoString(Date())
        defaults.set(try JSONEncoder.deliveryTracker.encode([coffee]), forKey: "sdt.native.demo.parcels.v1")
        let repo = DemoRepository(defaults: defaults, language: { .en })
        let upgraded = repo.list()
        XCTAssertEqual(upgraded.count, 17)
        XCTAssertEqual(upgraded.first { $0.id == coffee.id }?.label, "My edited coffee")
        XCTAssertTrue(try XCTUnwrap(upgraded.first { $0.id == coffee.id }).isArchived)
        let lamp = try XCTUnwrap(upgraded.first { $0.label == "Moon lamp 🌙" })
        try repo.permanentlyDelete(id: lamp.id)
        XCTAssertEqual(DemoRepository(defaults: defaults).list().count, 16)
        defaults.set(try JSONEncoder.deliveryTracker.encode([Parcel]()), forKey: "sdt.native.demo.parcels.v1")
        defaults.removeObject(forKey: "sdt.native.demo.catalog.v2")
        XCTAssertTrue(DemoRepository(defaults: defaults).list().isEmpty)
    }

    func testAParcelIsNewWhileItsLatestScanArrivedAfterItWasLastOpened() {
        var parcel = Parcel(id: UUID(), trackingNumber: "12345678", label: "", carrier: .unknown, createdAt: "2026-11-01T08:00:00Z",
                            syncStatus: .ok, notificationsMuted: false)
        XCTAssertFalse(parcel.hasNewUpdate, "A parcel without a scan has no news")
        parcel.newsAt = "2026-11-15T10:00:00.123456+00:00"
        XCTAssertFalse(parcel.hasNewUpdate, "Nothing is marked before the server says when the parcel was seen")
        parcel.seenAt = "2026-11-15T09:59:59.9+00:00"
        XCTAssertTrue(parcel.hasNewUpdate)
        // The server writes its moments in more than one way: they are compared as moments, not as text.
        parcel.seenAt = "2026-11-15T11:59:59+02:00"
        XCTAssertTrue(parcel.hasNewUpdate)
        parcel.seenAt = "2026-11-15T10:00:00.02933+00:00"
        XCTAssertTrue(parcel.hasNewUpdate)
        // Opened since: seen with its news, or later.
        parcel.seenAt = "2026-11-15T10:00:00.123456+00:00"
        XCTAssertFalse(parcel.hasNewUpdate)
        parcel.seenAt = "2026-11-15T10:00:01Z"
        XCTAssertFalse(parcel.hasNewUpdate)

        // Settings can switch the mark off; the parcel is as new as it was.
        parcel.seenAt = "2026-11-15T09:00:00+00:00"
        XCTAssertTrue(parcel.showsNewUpdate(marking: true))
        XCTAssertFalse(parcel.showsNewUpdate(marking: false))
        XCTAssertTrue(parcel.hasNewUpdate)
    }

    func testTheDemoMarksAMadeUpScanUntilItsParcelIsOpened() throws {
        let suite = "demo-new-update-tests-\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let repo = DemoRepository(defaults: defaults, language: { .en })
        XCTAssertFalse(repo.list().contains(where: \.hasNewUpdate), "The examples start as seen")
        let moving = try XCTUnwrap(repo.list().first { $0.isActive && $0.currentStage == .inTransit })
        let scanned = try repo.refresh(id: moving.id)
        XCTAssertGreaterThan(scanned.trackingEvents.count, moving.trackingEvents.count)
        XCTAssertTrue(scanned.hasNewUpdate)
        XCTAssertEqual(repo.list().filter(\.hasNewUpdate).map(\.id), [moving.id])
        XCTAssertFalse(try repo.markSeen(id: moving.id).hasNewUpdate)
        XCTAssertFalse(DemoRepository(defaults: defaults, language: { .en }).list().contains(where: \.hasNewUpdate))
    }

    func testDemoCarrierChangeKeepsTheHistory() throws {
        let suite = "demo-carrier-tests-\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let repo = DemoRepository(defaults: defaults, language: { .en })
        let sneakers = try XCTUnwrap(repo.list().first { $0.trackingNumber == "1234567899" })
        let changed = try repo.changeCarrier(id: sneakers.id, carrier: .ups, trackingURL: nil, dpdPostcode: nil, dpdPostcodeCountry: nil)
        XCTAssertEqual(changed.carrier, .ups)
        XCTAssertEqual(changed.syncStatus, .pending)
        XCTAssertEqual(changed.trackingEvents, sneakers.trackingEvents)
    }

    func testDemoIsWrittenInTheAppLanguageAndKeepsEditedNames() throws {
        let suite = "demo-language-tests-\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        var language = AppLanguage.en
        let repo = DemoRepository(defaults: defaults, language: { language })
        let coffee = try XCTUnwrap(repo.list().first { $0.label == "Coffee beans ☕" })
        _ = try repo.rename(id: coffee.id, label: "My own coffee")

        language = .fr
        let french = repo.list()
        XCTAssertEqual(french.first { $0.id == coffee.id }?.label, "My own coffee")
        let sneakers = try XCTUnwrap(french.first { $0.trackingNumber == "1234567899" })
        XCTAssertEqual(sneakers.label, "Nouvelles baskets 👟")
        XCTAssertEqual(sneakers.pickupPlace, "Kiosk im Hauptbahnhof")
        XCTAssertTrue(sneakers.trackingEvents.contains { $0.description == "Personne à la maison. Sans doute en train de courir." })
        XCTAssertEqual(sneakers.lastStatusText, "T’attend au point de retrait")
        // A refresh adds its scan in the same language.
        let collected = try repo.refresh(id: sneakers.id)
        XCTAssertEqual(collected.currentEvent?.description, "Livré dans ta boîte aux lettres")
        XCTAssertEqual(collected.currentEvent?.location, "Domicile")
        XCTAssertNil(collected.pickupPlace)

        language = .de
        let german = repo.list()
        XCTAssertEqual(german.first { $0.id == sneakers.id }?.label, "Neue Sneaker 👟")
        XCTAssertEqual(german.first { $0.id == sneakers.id }?.currentEvent?.description, "In deinen Briefkasten zugestellt")
        XCTAssertEqual(german.first { $0.id == coffee.id }?.label, "My own coffee")
        // Another launch, and a reset, keep the chosen language.
        let later = DemoRepository(defaults: defaults, language: { .de })
        XCTAssertEqual(later.list().first { $0.id == sneakers.id }?.label, "Neue Sneaker 👟")
        later.reset()
        XCTAssertTrue(later.list().contains { $0.label == "Kaffeebohnen ☕" })

        language = .en
        XCTAssertEqual(Set(repo.list().map(\.label)), Set(DemoRepository.seed().map(\.label)))
    }

    func testArrivalTiltFiltersJitterAndBoundsLargeMovements() {
        var tilt = ArrivalTilt()
        tilt.follow(roll: 0.44, pitch: -0.44)
        XCTAssertEqual(tilt.x, 0.22, accuracy: 0.0001)
        XCTAssertEqual(tilt.y, -0.22, accuracy: 0.0001)
        for _ in 0..<100 { tilt.follow(roll: 50, pitch: -50) }
        XCTAssertLessThanOrEqual(tilt.x, 1)
        XCTAssertGreaterThanOrEqual(tilt.y, -1)
        let prior = tilt
        tilt.follow(roll: .nan, pitch: .infinity)
        XCTAssertEqual(tilt, prior)
    }

    func testArrivalTiltFollowsScreenOrientationAndSettlesAtRest() {
        var portrait = ArrivalTilt()
        var landscape = ArrivalTilt()
        portrait.follow(roll: 0.44, pitch: 0)
        landscape.follow(roll: 0.44, pitch: 0, quarterTurns: 1)
        XCTAssertEqual(landscape.x, 0, accuracy: 0.0001)
        XCTAssertEqual(landscape.y, portrait.x, accuracy: 0.0001)
        for _ in 0..<40 { landscape.follow(roll: 0, pitch: 0) }
        XCTAssertEqual(landscape.y, 0, accuracy: 0.0001)
    }

    func testArrivalTiltRespondsGentlyToAccelerationAndRejectsInvalidSamples() {
        var tilt = ArrivalTilt()
        tilt.follow(roll: 0, pitch: 0, accelerationX: 0.35, accelerationY: 0.35)
        XCTAssertGreaterThan(tilt.x, 0)
        XCTAssertLessThan(tilt.y, 0)
        XCTAssertLessThan(abs(tilt.x) + abs(tilt.y), 0.1)
        let previous = tilt
        tilt.follow(roll: 0, pitch: 0, accelerationX: .nan)
        XCTAssertEqual(tilt, previous)
        for _ in 0..<60 { tilt.follow(roll: 0, pitch: 0) }
        XCTAssertEqual(tilt.x, 0, accuracy: 0.0001)
        XCTAssertEqual(tilt.y, 0, accuracy: 0.0001)
    }

    @MainActor
    func testArchiveRecognizerDeclinesVerticalDragsBeforeTheyCanBlockScrolling() {
        let delegate = ArchivePanGestureDelegate()
        let recognizer = StubArchivePanGestureRecognizer()
        for translation in [CGPoint(x: -3, y: -18), CGPoint(x: 4, y: 24)] {
            recognizer.testTranslation = translation
            XCTAssertFalse(delegate.gestureRecognizerShouldBegin(recognizer))
        }
    }

    @MainActor
    func testArchiveRecognizerLeavesAmbiguousDiagonalDragsToScrolling() {
        let delegate = ArchivePanGestureDelegate()
        let recognizer = StubArchivePanGestureRecognizer()
        for translation in [CGPoint(x: -20, y: -20), CGPoint(x: -20, y: 18), .zero] {
            recognizer.testTranslation = translation
            XCTAssertFalse(delegate.gestureRecognizerShouldBegin(recognizer))
        }
    }

    @MainActor
    func testArchiveRecognizerAllowsHorizontalRevealAndReverseDrags() {
        let delegate = ArchivePanGestureDelegate()
        let recognizer = StubArchivePanGestureRecognizer()
        for translation in [CGPoint(x: -20, y: 3), CGPoint(x: 20, y: -3)] {
            recognizer.testTranslation = translation
            XCTAssertTrue(delegate.gestureRecognizerShouldBegin(recognizer))
        }
    }

    func testArchivePanThatStopsWithoutTheFingerNeverReadsWhereItWent() {
        // UIKit cancels a card's pan while SwiftUI removes the card, where reading the converter stops the app.
        for state in [UIGestureRecognizer.State.cancelled, .failed] {
            let step = ArchivePanStep(state,
                                      translation: { XCTFail("read the translation"); return .zero },
                                      velocity: { XCTFail("read the velocity"); return .zero })
            XCTAssertEqual(step, .cancelled)
        }
        XCTAssertNil(ArchivePanStep(.possible, translation: { XCTFail("read the translation"); return .zero },
                                    velocity: { XCTFail("read the velocity"); return .zero }))
    }

    func testArchivePanReportsWhereTheFingerWentAndHowFastItLifted() {
        let translation = { CGPoint(x: -42, y: 3) }
        XCTAssertEqual(ArchivePanStep(.began, translation: translation, velocity: { XCTFail("read the velocity"); return .zero }),
                       .moved(CGSize(width: -42, height: 3)))
        XCTAssertEqual(ArchivePanStep(.changed, translation: translation, velocity: { XCTFail("read the velocity"); return .zero }),
                       .moved(CGSize(width: -42, height: 3)))
        XCTAssertEqual(ArchivePanStep(.ended, translation: translation, velocity: { CGPoint(x: -900, y: 0) }),
                       .lifted(CGSize(width: -42, height: 3), velocity: CGPoint(x: -900, y: 0)))
    }

    @MainActor
    func testArchiveRecognizerLetsTheListScrollUntilTheDragShowsItsDirection() {
        let delegate = ArchivePanGestureDelegate()
        let recognizer = ArchivePanGestureRecognizer()
        let list = UIScrollView()
        XCTAssertTrue(delegate.gestureRecognizer(recognizer, shouldRecognizeSimultaneouslyWith: list.panGestureRecognizer))
        XCTAssertTrue(recognizer.scroll === list.panGestureRecognizer)
        XCTAssertFalse(delegate.gestureRecognizer(recognizer, shouldRecognizeSimultaneouslyWith: UIPanGestureRecognizer()))
        XCTAssertFalse(delegate.gestureRecognizer(recognizer, shouldRecognizeSimultaneouslyWith: UITapGestureRecognizer()))
    }

    func testArchiveReleaseKeepsTheFingerPositionUntilTheSettleAnimation() {
        var swipe = ArchiveSwipeState()
        // The first 8 points only pick the direction, so the card starts without a jump.
        swipe.drag(translation: CGSize(width: -60, height: 3), width: 360)
        XCTAssertEqual(swipe.reveal, 52, accuracy: 0.001)

        XCTAssertEqual(swipe.release(velocity: -300, width: 360), .revealed)
        // Releasing used to reset the displayed translation to zero for a frame.
        XCTAssertEqual(swipe.reveal, 52, accuracy: 0.001)
        XCTAssertNil(swipe.cancel())
        swipe.settle(at: 88)

        // Past the action the card resists the finger.
        swipe.drag(translation: CGSize(width: -12, height: 0), width: 360)
        XCTAssertEqual(swipe.reveal, 91.2, accuracy: 0.001)
    }

    func testArchiveSwipeThatStartsAtZeroFollowsTheFingerOneToOne() {
        // iOS 27 reports a recognized pan at zero before it moves.
        var swipe = ArchiveSwipeState()
        swipe.drag(translation: .zero, width: 360)
        swipe.drag(translation: CGSize(width: -15.5, height: -2), width: 360)
        XCTAssertEqual(swipe.reveal, 15.5, accuracy: 0.001)
        swipe.drag(translation: CGSize(width: -48, height: -5), width: 360)
        XCTAssertEqual(swipe.reveal, 48, accuracy: 0.001)
        XCTAssertEqual(swipe.release(velocity: -600, width: 360), .revealed)

        swipe.settle(at: 0)
        swipe.drag(translation: .zero, width: 360)
        swipe.drag(translation: CGSize(width: -3, height: -18), width: 360)
        swipe.drag(translation: CGSize(width: -120, height: -20), width: 360)
        XCTAssertEqual(swipe.reveal, 0)
        XCTAssertNil(swipe.release(velocity: -900, width: 360))
    }

    func testShortArchiveSwipeClosesFromTheReleasePosition() {
        var swipe = ArchiveSwipeState()
        swipe.drag(translation: CGSize(width: -25, height: 0), width: 360)
        XCTAssertEqual(swipe.release(velocity: 0, width: 360), .closed)
        XCTAssertEqual(swipe.reveal, 17, accuracy: 0.001)
    }

    func testReversingAnOpenArchiveSwipeClosesIt() {
        var swipe = ArchiveSwipeState()
        swipe.settle(at: 88)
        swipe.drag(translation: CGSize(width: 65, height: 2), width: 360)
        XCTAssertEqual(swipe.reveal, 31, accuracy: 0.001)
        XCTAssertEqual(swipe.release(velocity: 400, width: 360), .closed)
        XCTAssertEqual(swipe.reveal, 31, accuracy: 0.001)
    }

    func testArchiveNeedsTheCommitPointOrAThrowPastTheAction() {
        var swipe = ArchiveSwipeState()
        swipe.drag(translation: CGSize(width: -30, height: 0), width: 360)
        XCTAssertEqual(swipe.release(velocity: -2000, width: 360), .revealed)

        swipe.settle(at: 0)
        swipe.drag(translation: CGSize(width: -120, height: 1), width: 360)
        XCTAssertEqual(swipe.release(velocity: -500, width: 360), .revealed)
        swipe.settle(at: 0)
        swipe.drag(translation: CGSize(width: -120, height: 1), width: 360)
        XCTAssertEqual(swipe.release(velocity: -1500, width: 360), .archive)

        swipe.settle(at: 0)
        swipe.drag(translation: CGSize(width: -230, height: 1), width: 360)
        XCTAssertGreaterThanOrEqual(swipe.reveal, ArchiveSwipeState.commitPoint(width: 360))
        XCTAssertEqual(swipe.release(velocity: 0, width: 360), .archive)
    }

    func testVerticalScrollDoesNotBecomeAnArchiveSwipe() {
        var swipe = ArchiveSwipeState()
        swipe.drag(translation: CGSize(width: -3, height: -18), width: 360)
        swipe.drag(translation: CGSize(width: -200, height: -25), width: 360)
        XCTAssertEqual(swipe.reveal, 0)
        XCTAssertNil(swipe.release(velocity: -900, width: 360))
    }

    func testCancelledSwipeSettlesWithoutArchivingOrResettingItsPosition() {
        var swipe = ArchiveSwipeState()
        swipe.drag(translation: CGSize(width: -220, height: 0), width: 360)
        let reveal = swipe.reveal
        XCTAssertEqual(swipe.cancel(), .revealed)
        XCTAssertEqual(swipe.reveal, reveal)
        XCTAssertNil(swipe.cancel())
    }

    func testArchiveSwipeStaysWithinCardBounds() {
        var swipe = ArchiveSwipeState()
        swipe.drag(translation: CGSize(width: 50, height: 0), width: 360)
        XCTAssertLessThan(swipe.reveal, 0)
        XCTAssertGreaterThan(swipe.reveal, -44)
        swipe.drag(translation: CGSize(width: -500, height: 0), width: 360)
        XCTAssertLessThan(swipe.reveal, 360)
    }

    func testArchiveSwipeTravelIsContinuousAndInvertible() {
        let knee = 88 + (ArchiveSwipeState.commitPoint(width: 360) - 88) / 0.8
        for travel: CGFloat in [-120, -1, 0, 30, 88, 120, knee - 1, knee + 1, 260, 400] {
            let reveal = ArchiveSwipeState.reveal(forTravel: travel, width: 360)
            XCTAssertEqual(ArchiveSwipeState.travel(forReveal: reveal, width: 360), travel, accuracy: 0.0001)
        }
        for edge: CGFloat in [0, 88, knee] {
            let step = ArchiveSwipeState.reveal(forTravel: edge + 0.0001, width: 360) - ArchiveSwipeState.reveal(forTravel: edge - 0.0001, width: 360)
            XCTAssertLessThan(step, 0.001)
        }
        XCTAssertEqual(ArchiveSwipeState.commitPoint(width: 360), 180)
        XCTAssertEqual(ArchiveSwipeState.commitPoint(width: 200), 144)
    }

    func testSwipeSpringStartsWithItsReleaseSpeedAndSettlesOnTarget() {
        let start = SwipeSpring.fling.state(from: 40, to: 88, velocity: 600, at: 0)
        XCTAssertEqual(start.value, 40, accuracy: 0.0001)
        XCTAssertEqual(start.velocity, 600, accuracy: 0.0001)
        let rest = SwipeSpring.snap.state(from: 40, to: 88, velocity: 600, at: 1.5)
        XCTAssertEqual(rest.value, 88, accuracy: 0.01)
        let samples = (0..<120).map { SwipeSpring.snap.state(from: 0, to: 100, velocity: 0, at: Double($0) / 120).value }
        XCTAssertLessThanOrEqual(samples.max() ?? 0, 100)
        let settle = SwipeSpring.snap.settleTime(from: 0, to: 100, velocity: 0)
        XCTAssertGreaterThan(settle, 0.25)
        XCTAssertLessThan(settle, 0.6)
    }

    func testArchiveSwipeMotionHandsOverItsPositionAndSpeed() {
        let began = Date(timeIntervalSinceReferenceDate: 0)
        let motion = ArchiveSwipeMotion(
            from: ArchiveSwipePose(reveal: 150), to: ArchiveSwipePose(reveal: 360, spread: 1, land: 1),
            velocity: ArchiveSwipePose(reveal: 900), spring: .exit, reduceMotion: false, began: began
        )
        XCTAssertEqual(motion.pose(at: began).reveal, 150, accuracy: 0.001)
        XCTAssertEqual(motion.velocity(at: began).reveal, 900, accuracy: 0.001)
        let midway = began.addingTimeInterval(0.1)
        XCTAssertGreaterThan(motion.pose(at: midway).reveal, 150)
        XCTAssertGreaterThan(motion.pose(at: midway).land, 0)
        XCTAssertEqual(motion.pose(at: began.addingTimeInterval(motion.duration + 0.1)), motion.target)
        let leave = motion.time { $0.reveal >= 358 && $0.land >= 0.92 }
        XCTAssertGreaterThan(leave, 0.1)
        XCTAssertLessThan(leave, motion.duration)

        // A throw from beside the action: the gap to the card only closes on the way out.
        let exit = ArchiveSwipeMotion(
            from: ArchiveSwipePose(reveal: 106), to: ArchiveSwipePose(reveal: 370, spread: 1, land: 1),
            velocity: ArchiveSwipePose(reveal: 2000), spring: .exit, reduceMotion: false, glued: true, began: began
        )
        var gap: CGFloat = 18.001
        for step in 0...60 {
            let pose = exit.pose(at: began.addingTimeInterval(Double(step) / 120))
            let next = (1 - pose.spread) * max(0, min(pose.reveal, 370) - 88)
            XCTAssertLessThanOrEqual(next, gap + 0.001)
            gap = next
        }

        let still = ArchiveSwipeMotion(from: ArchiveSwipePose(reveal: 150), to: ArchiveSwipePose(),
                                       velocity: ArchiveSwipePose(reveal: 900), spring: .fling, reduceMotion: true, began: began)
        XCTAssertEqual(still.velocity, ArchiveSwipePose())
        XCTAssertEqual(still.revealSpring, .reduced)
    }

    func testInternationalPostWaitsForItsAutomaticLookup() {
        let id = UUID()
        var parcel = makeParcel(id: id, events: [])
        parcel.carrier = .internationalPost
        parcel.syncStatus = .pending
        XCTAssertEqual(parcel.displayStatus.key, "status.syncing")
        XCTAssertTrue(parcel.displayStatus.syncing)
    }

    @MainActor
    func testRetryAfterSupportsBothHeaderFormats() {
        let now = DateParser.date("2026-09-06T12:00:00Z")!
        XCTAssertEqual(DeliveryAPIClient.retryAfterSeconds("12", now: now), 12)
        XCTAssertEqual(DeliveryAPIClient.retryAfterSeconds("Sun, 06 Sep 2026 12:00:12 GMT", now: now), 12)
        XCTAssertEqual(DeliveryAPIClient.retryAfterSeconds("invalid", now: now), 0)
        XCTAssertEqual(DeliveryAPIClient.retryAfterSeconds(nil, now: now), 0)
    }

    func testPickupAndDeliveryActionsSurviveSyncErrors() {
        let id = UUID()
        for (stage, attention) in [
            (TrackingStage.readyForPickup, ParcelAttention.readyForPickup),
            (.failedAttempt, .failedAttempt),
            (.customs, .customs),
            (.exception, .exception),
        ] {
            var parcel = makeParcel(id: id, events: [event(id, stage, "2026-09-06T10:00:00Z")])
            parcel.syncStatus = .error
            XCTAssertEqual(parcel.attention(), attention)
            XCTAssertEqual(parcel.currentStage, stage)
        }
    }

    func testCustomsRequestToTheRecipientNeedsActionWhileItIsTheNewestScan() throws {
        let now = DateParser.date("2026-08-09T12:00:00Z")!
        let id = UUID()
        // As the server serves it (parcelPriority.test.ts).
        let held = try JSONDecoder.deliveryTracker.decode(TrackingEvent.self, from: Data("""
            {"id":"\(UUID())","package_id":"\(id)","stage":"customs","description":"Duties or taxes are due on this package",
             "occurred_at":"2026-08-09T08:00:00Z","recipient_action":"duties"}
            """.utf8))
        XCTAssertEqual(held.recipientAction, .duties)
        var parcel = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-08T10:00:00Z"), held])
        XCTAssertEqual(parcel.attention(now: now), .customsDuties)
        XCTAssertEqual(parcel.notice(now: now)?.localizationKey, "attention.customs_duties")
        XCTAssertNil(ParcelOrganizer.nextDelivery(from: [parcel], now: now))
        parcel.syncStatus = .error
        XCTAssertEqual(parcel.attention(now: now), .customsDuties)
        // Each request reads as the web's label.
        for (action, attention) in [(RecipientAction.taxID, ParcelAttention.customsTaxID), (.duties, .customsDuties),
                                    (.documents, .customsDocuments)] {
            XCTAssertEqual(ParcelAttention(action), attention)
            XCTAssertEqual(attention.localizationKey, "attention.customs_\(action.rawValue)")
        }
        // Paid: the carrier moved on.
        let released = makeParcel(id: id, events: [held, event(id, .inTransit, "2026-08-09T10:00:00Z")])
        XCTAssertNil(released.attention(now: now))
    }

    // As the web's page (parcelCard.ts).
    func testASharedLinksCardFlagsCustomsAMissedDeliveryAndAProblem() throws {
        let now = try XCTUnwrap(DateParser.date("2026-08-09T12:00:00Z"))
        let id = UUID()
        func parcel(_ stage: TrackingStage, _ action: RecipientAction? = nil, at date: String = "2026-08-09T08:00:00Z") -> Parcel {
            var scan = event(id, stage, date)
            scan.recipientAction = action
            return makeParcel(id: id, events: [scan])
        }
        for (stage, action, flag) in [
            (TrackingStage.customs, nil, ParcelAttention.customs), (.customs, .taxID, .customsTaxID), (.customs, .duties, .customsDuties),
            (.customs, .documents, .customsDocuments), (.failedAttempt, nil, .failedAttempt), (.exception, nil, .exception),
        ] as [(TrackingStage, RecipientAction?, ParcelAttention)] {
            var held = parcel(stage, action)
            XCTAssertEqual(held.sharedFlag(now: now), flag)
            held.syncStatus = .error
            XCTAssertEqual(held.sharedFlag(now: now), flag)
            // The carrier's site down is said in place of customs, not of what waits on the reader.
            held.carrierOutage = CarrierOutage(carrier: held.carrier, since: "2026-08-09T06:00:00Z")
            XCTAssertEqual(held.sharedFlag(now: now), flag == .customs ? nil : flag)
        }
        // The card says each of these in its status or in a line of its own.
        for (stage, date) in [(TrackingStage.inTransit, "2026-08-09T08:00:00Z"), (.inTransit, "2026-08-01T08:00:00Z"),
                              (.readyForPickup, "2026-08-09T08:00:00Z"), (.delivered, "2026-08-09T08:00:00Z")] {
            XCTAssertNil(parcel(stage, at: date).sharedFlag(now: now))
        }
        var returning = parcel(.exception)
        returning.returnScan = returning.trackingEvents[0].id
        XCTAssertNil(returning.sharedFlag(now: now))
    }

    // As src/lib/deliveryRequest.test.ts.
    @MainActor
    func testACarrierThatWaitsForTheRightAddressFlagsTheParcelAndQuotesTheScanThatAsks() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.date("2026-10-01T12:00:00Z"))
        let id = UUID()
        var asks = event(id, .failedAttempt, "2026-09-30T10:00:00Z")
        asks.description = "Address incorrect"
        var parcel = makeParcel(id: id, events: [event(id, .registered, "2026-09-29T10:00:00Z"), asks, event(id, .inTransit, "2026-10-01T08:00:00Z")])
        parcel.expectedDelivery = "2026-10-05"
        XCTAssertNil(parcel.openRequest(now: now))
        XCTAssertNotNil(localizer.parcelDeliveryEstimate(parcel, now: now))
        XCTAssertNil(parcel.carrierWords)

        let request = DeliveryRequest(kind: .address, scan: asks.id, who: .recipient, carrier: .hermesDe)
        parcel.deliveryRequest = request
        XCTAssertEqual(parcel.openRequest(now: now), request)
        XCTAssertEqual(parcel.attention(now: now), .address)
        XCTAssertEqual(parcel.sharedFlag(now: now), .address)
        XCTAssertEqual(parcel.notice(now: now)?.text(for: parcel, localizer, now: now), "The address is wrong or incomplete")
        XCTAssertNotNil(parcel.carrierWaits)
        XCTAssertEqual(parcel.carrierWords, "Address incorrect", "The scan that asks, not the later one that heads the parcel")
        // Those of the carrier the page names, or of the one the scan names.
        XCTAssertEqual(parcel.quotedCarrier(else: .dhl), .dhl)
        parcel.trackingEvents[1].carrier = .hermesDe
        XCTAssertEqual(parcel.quotedCarrier(else: .dhl), .hermesDe)
        XCTAssertNil(localizer.parcelDeliveryEstimate(parcel, now: now), "It comes on no day until the carrier moves on")
        XCTAssertNil(ParcelOrganizer.nextDelivery(from: [parcel], now: now))
        XCTAssertEqual(ParcelOrganizer.sections(from: [parcel], now: now).map(\.kind), [.attention])
        // Without that scan in its history it is flagged the same, and quotes the newest.
        parcel.deliveryRequest?.scan = UUID()
        XCTAssertEqual(parcel.carrierWords, "Update")
        parcel.deliveryRequest = request

        // Before what the newest scan says, but after a return and what customs asks for.
        var failed = parcel
        failed.trackingEvents.removeLast()
        XCTAssertEqual(failed.attention(now: now), .address)
        failed.returnScan = asks.id
        XCTAssertNil(failed.openRequest(now: now))
        XCTAssertEqual(failed.attention(now: now), .returning)
        var held = parcel
        held.trackingEvents[2].recipientAction = .duties
        XCTAssertEqual(held.attention(now: now), .customsDuties)

        // Nothing once it is archived, delivered or marked as delivered.
        var archived = parcel
        archived.archivedAt = "2026-10-01T11:00:00Z"
        XCTAssertNil(archived.openRequest(now: now))
        XCTAssertNil(archived.carrierWords)
        var delivered = parcel
        delivered.trackingEvents.append(event(id, .delivered, "2026-10-01T10:00:00Z"))
        XCTAssertNil(delivered.openRequest(now: now))
        var marked = parcel
        marked.markedDeliveredAt = "2026-10-01T10:00:00Z"
        XCTAssertNil(marked.openRequest(now: now))
        XCTAssertNil(marked.attention(now: now))
    }

    @MainActor
    func testTheLineUnderAWrongAddressSaysWhoCanCorrectIt() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        func request(_ who: DeliveryRequestWho, _ carrier: CarrierID?, url: String? = nil, until: String? = nil) -> DeliveryRequest {
            DeliveryRequest(kind: .address, scan: id, who: who, carrier: carrier, url: url, until: until)
        }
        let today = request(.recipient, .laPoste, url: "https://www.laposte.fr/conseils-pratiques/erreur-adresse-incomplete", until: "2026-10-01T21:59:59.999Z")
        for (request, line) in [
            (request(.recipient, .hermesDe), "You can correct it at Hermes Germany. Peek can’t pass an address on."),
            (today, "You can correct it at La Poste / Colissimo until midnight tonight. Peek can’t pass an address on."),
            (request(.sender, .austrianPost), "Only the sender can correct it. Tell the shop now."),
            (request(.contact, .swissPost), "Contact Swiss Post or the shop. Peek can’t pass an address on."),
            (request(.contact, nil), "Contact the carrier or the shop. Peek can’t pass an address on."),
            // A carrier a newer server knows and this app doesn't.
            (request(.recipient, CarrierID(rawValue: "carrier-of-tomorrow")), "Contact the carrier or the shop. Peek can’t pass an address on."),
        ] {
            XCTAssertEqual(localizer.deliveryRequestLine(request), line)
        }

        // Past the last moment the carrier takes the recipient's answer, the carrier or the shop is who to ask.
        var parcel = makeParcel(id: id, events: [event(id, .failedAttempt, "2026-10-01T08:00:00Z")])
        parcel.deliveryRequest = today
        XCTAssertEqual(parcel.openRequest(now: try XCTUnwrap(DateParser.date("2026-10-01T21:59:00Z"))), today)
        XCTAssertEqual(parcel.openRequest(now: try XCTUnwrap(DateParser.date("2026-10-01T22:00:00Z"))), request(.contact, .laPoste))
    }

    /// What a newer server's carrier may wait for is left out: the parcel still decodes. An account's and a link's alike.
    func testADeliveryRequestThisAppDoesNotKnowLeavesTheParcelAsItWas() throws {
        let scan = UUID()
        func parcel(_ request: String) throws -> Parcel {
            try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data("""
                {"id":"\(UUID())","tracking_number":"1Z999AA10123456784","label":"Test parcel","carrier":"ups","created_at":"2026-08-01T10:00:00Z",
                 "sync_status":"ok","notifications_muted":false,"tracking_events":[],"delivery_request":\(request)}
                """.utf8))
        }
        let known = try parcel(#"{"kind":"address","scan":"\#(scan)","who":"recipient","carrier":"la-poste","until":"2026-10-01T21:59:59.999Z"}"#)
        XCTAssertEqual(known.deliveryRequest, DeliveryRequest(kind: .address, scan: scan, who: .recipient, carrier: .laPoste, until: "2026-10-01T21:59:59.999Z"))
        XCTAssertNil(try parcel(#"{"kind":"signature","scan":"\#(scan)","who":"recipient"}"#).deliveryRequest)
        XCTAssertNil(try parcel(#"{"kind":"address","scan":"\#(scan)","who":"neighbour"}"#).deliveryRequest)
        XCTAssertNil(try parcel("null").deliveryRequest)

        var shared = PublicPackage(id: UUID(), label: "", carrier: .laPoste, createdAt: "2026-08-01T10:00:00Z", syncStatus: .ok,
                                   carrierData: PublicPackageCarrierData(), notificationsMuted: false, trackingEvents: [])
        shared.deliveryRequest = known.deliveryRequest
        XCTAssertEqual(Parcel(shared: shared).deliveryRequest, known.deliveryRequest)
    }

    @MainActor
    func testAWrongAddressAndAPaymentPageCountAsShownOnceADayForEachParcelAndLine() throws {
        let morning = try XCTUnwrap(DateParser.date("2026-12-11T08:00:00Z"))
        let actions = try XCTUnwrap(AnalyticsCatalog.bundled).actions
        let id = UUID()
        let lines = try DeliveryRequestWho.allCases.map { try XCTUnwrap(DeliveryRequestShown[$0]) }
        XCTAssertEqual(lines.map(\.reason), ["recipient", "sender", "contact"])
        for shown in lines + [PaymentPageShown] {
            shown.reset()
            defer { shown.reset() }
            XCTAssertEqual(shown.action, shown.reason == nil ? "parcel-import-charges-shown" : "parcel-delivery-request-shown")
            XCTAssertTrue(actions.contains(shown.action))
            XCTAssertTrue(shown.take(id, now: morning))
            XCTAssertFalse(shown.take(id, now: morning))
            XCTAssertTrue(shown.take(UUID(), now: morning))
        }
        XCTAssertTrue(actions.contains("parcel-delivery-request-open"))
        XCTAssertTrue(actions.contains("parcel-import-charges-open"))
    }

    func testSenderMetadataDecodesWithoutRequiringItOnOlderResponses() throws {
        let sender = try JSONDecoder.deliveryTracker.decode(
            CarrierData.self, from: Data(#"{"sender_name":"Example sender"}"#.utf8)
        )
        XCTAssertEqual(sender.senderName, "Example sender")
        let older = try JSONDecoder.deliveryTracker.decode(CarrierData.self, from: Data("{}".utf8))
        XCTAssertNil(older.senderName)
    }

    func testDecodesRoutingInputNeededAndPromptsOnlyWhileAnotherCarrierWaits() throws {
        let packageID = UUID()
        let json = """
        {
          "packages": [{
            "id": "\(packageID.uuidString)",
            "tracking_number": "12345678901",
            "label": "Test parcel",
            "carrier": "gls-de",
            "created_at": "2026-08-01T10:00:00Z",
            "sync_status": "ok",
            "carrier_data": { "routing": { "input_needed": { "carrier": "gls-ch", "field": "dpdPostcode" } } },
            "notifications_muted": false,
            "tracking_events": [{
              "id": "\(UUID().uuidString)",
              "package_id": "\(packageID.uuidString)",
              "stage": "in_transit",
              "description": "In transit",
              "location": null,
              "occurred_at": "2026-08-09T10:00:00Z"
            }]
          }]
        }
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        XCTAssertEqual(parcel.inputNeeded, CarrierInputNeeded(carrier: .glsCh, field: .dpdPostcode))
        XCTAssertEqual(parcel.inputNeededPrompt?.carrier, .glsCh)

        // Its own carrier asks only while the parcel has no postcode and the sync error isn't already asking.
        var sameCarrier = parcel
        sameCarrier.carrier = .glsCh
        XCTAssertEqual(sameCarrier.inputNeededPrompt?.carrier, .glsCh)
        var withPostcode = sameCarrier
        withPostcode.dpdPostcode = "8000"
        XCTAssertNil(withPostcode.inputNeededPrompt)
        var errorAsks = sameCarrier
        errorAsks.syncError = "carrier:input_required"
        XCTAssertNil(errorAsks.inputNeededPrompt)
        // The postcode its own carrier refused is the owner's to check; another carrier's refusal is not.
        XCTAssertNil(withPostcode.refusedPostcode)
        var refused = withPostcode
        refused.carrierData?.routing?.postcodeRefused = CarrierPostcodeRefused(carrier: .glsCh)
        XCTAssertEqual(refused.refusedPostcode, "8000")
        // Before its first scan the list says the postcode wasn't found, not that it waits for the carrier.
        var unscanned = refused
        unscanned.trackingEvents = []
        unscanned.syncStatus = .waiting
        XCTAssertEqual(unscanned.displayStatus.key, "status.postcodeRefused")
        unscanned.syncStatus = .error
        unscanned.syncError = "carrier:input_required"
        XCTAssertEqual(unscanned.displayStatus.key, "status.postcodeRefused")
        var unrefused = unscanned
        unrefused.carrierData?.routing?.postcodeRefused = nil
        unrefused.syncStatus = .waiting
        unrefused.syncError = nil
        XCTAssertEqual(unrefused.displayStatus.key, "status.waitingFor")
        XCTAssertEqual(refused.displayStatus.key, "stage.in_transit")
        refused.carrier = .dpd
        XCTAssertNil(refused.refusedPostcode)
        var archived = parcel
        archived.archivedAt = "2026-08-10T10:00:00Z"
        XCTAssertNil(archived.inputNeededPrompt)
        for stage in [TrackingStage.delivered, .returned] {
            var finished = parcel
            finished.trackingEvents.append(event(packageID, stage, "2026-08-10T10:00:00Z"))
            XCTAssertNil(finished.inputNeededPrompt, stage.rawValue)
        }
        let trackingURLNeeded = try JSONDecoder.deliveryTracker.decode(
            CarrierInputNeeded.self, from: Data(#"{"carrier":"gls-ch","field":"trackingUrl"}"#.utf8)
        )
        XCTAssertEqual(trackingURLNeeded.field, .trackingURL)
        var link = parcel
        link.carrierData?.routing?.inputNeeded = trackingURLNeeded
        XCTAssertNil(link.inputNeededPrompt)

        let older = try JSONDecoder.deliveryTracker.decode(CarrierData.self, from: Data(#"{"sender_name":"Example sender"}"#.utf8))
        XCTAssertNil(older.routing)
        var untouched = parcel
        untouched.carrierData = older
        XCTAssertNil(untouched.inputNeeded)
        XCTAssertNil(untouched.inputNeededPrompt)
    }

    func testPromptsForASuggestedCarrierOnlyWhileNobodyAnsweredForTheNumber() throws {
        let packageID = UUID()
        let json = """
        {
          "packages": [{
            "id": "\(packageID.uuidString)",
            "tracking_number": "12345678",
            "label": "Test parcel",
            "carrier": "unknown",
            "created_at": "2026-08-01T10:00:00Z",
            "sync_status": "waiting",
            "carrier_data": { "routing": { "input_suggested": { "carrier": "mondial-relay", "field": "dpdPostcode" } } },
            "notifications_muted": false,
            "tracking_events": []
          }]
        }
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        XCTAssertEqual(parcel.inputSuggestedPrompt, CarrierInputSuggested(carrier: .mondialRelay, field: .dpdPostcode))
        XCTAssertNil(parcel.inputNeededPrompt)

        // Filed under a carrier, archived, with a scan, or once a carrier asks for the postcode itself: nothing suggested.
        var filed = parcel
        filed.carrier = .mondialRelay
        XCTAssertNil(filed.inputSuggestedPrompt)
        var archived = parcel
        archived.archivedAt = "2026-08-10T10:00:00Z"
        XCTAssertNil(archived.inputSuggestedPrompt)
        var scanned = parcel
        scanned.trackingEvents.append(event(packageID, .inTransit, "2026-08-10T10:00:00Z"))
        XCTAssertNil(scanned.inputSuggestedPrompt)
        var needed = parcel
        needed.carrierData?.routing?.inputNeeded = CarrierInputNeeded(carrier: .glsCh, field: .dpdPostcode)
        XCTAssertNil(needed.inputSuggestedPrompt)
        XCTAssertEqual(needed.inputNeededPrompt?.carrier, .glsCh)
    }

    /// A JT number nobody answered for, which J&T China shows only with the last 4 digits of a phone: the parcel's page
    /// asks for them under the same conditions as for a suggested postcode, and nothing else asks meanwhile. The number
    /// is synthetic.
    func testPromptsForThePhoneDigitsOfASuggestedCarrierOnlyWhileNobodyAnsweredForTheNumber() throws {
        let catalog = CarrierCatalog.shared
        let packageID = UUID()
        let json = """
        {
          "packages": [{
            "id": "\(packageID.uuidString)",
            "tracking_number": "JT0805136742918",
            "label": "Test parcel",
            "carrier": "unknown",
            "created_at": "2026-08-01T10:00:00Z",
            "last_synced_at": "2026-08-01T10:05:00Z",
            "sync_status": "waiting",
            "carrier_data": { "routing": { "input_suggested": { "carrier": "j-and-t-cn", "field": "phoneDigits" } } },
            "notifications_muted": false,
            "tracking_events": []
          }]
        }
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        XCTAssertEqual(parcel.carrierData?.routing?.inputSuggested, CarrierInputSuggested(carrier: .jAndTCn, field: .phoneDigits))
        XCTAssertEqual(parcel.inputSuggestedPrompt, CarrierInputSuggested(carrier: .jAndTCn, field: .phoneDigits))
        XCTAssertNil(parcel.inputNeededPrompt)
        XCTAssertNil(parcel.nonTrackingShape)
        XCTAssertFalse(parcel.showsMoreWithPostcode(catalog))
        XCTAssertFalse(parcel.showsMoreWithPhoneDigits(catalog))
        // J&T China's field for the number, which the carrier change opened on it shows.
        XCTAssertEqual(catalog.requirements(for: .jAndTCn, trackingNumber: parcel.trackingNumber).map(\.field), [.phoneDigits])

        // Filed under a carrier, archived, with a scan, or once a carrier asks for the postcode itself: nothing suggested.
        var filed = parcel
        filed.carrier = .jAndTCn
        XCTAssertNil(filed.inputSuggestedPrompt)
        var archived = parcel
        archived.archivedAt = "2026-08-10T10:00:00Z"
        XCTAssertNil(archived.inputSuggestedPrompt)
        var scanned = parcel
        scanned.trackingEvents.append(event(packageID, .inTransit, "2026-08-10T10:00:00Z"))
        XCTAssertNil(scanned.inputSuggestedPrompt)
        var needed = parcel
        needed.carrierData?.routing?.inputNeeded = CarrierInputNeeded(carrier: .glsCh, field: .dpdPostcode)
        XCTAssertNil(needed.inputSuggestedPrompt)
        XCTAssertEqual(needed.inputNeededPrompt?.carrier, .glsCh)

        // A shop's order number filed under the shop itself, a synthetic AliExpress one: its owner is told where the
        // tracking number is. Another carrier may still answer for its number.
        var order = parcel
        order.trackingNumber = "3071234567890123"
        order.carrierData = nil
        order.carrier = .aliexpress
        XCTAssertEqual(order.nonTrackingShape, .order(shop: "aliexpress"))
        order.carrier = .canadaPost
        XCTAssertNil(order.nonTrackingShape)
        order.carrier = .aliexpress
        order.trackingNumber = "10293"
        XCTAssertNil(order.nonTrackingShape)
    }

    /// A suggestion for an input this app doesn't know, from a newer service, is left out: the parcel and the rest of its
    /// routing still decode.
    func testAnInputSuggestedThatThisAppDoesNotKnowLeavesTheParcelAsItWas() throws {
        let packageID = UUID()
        let json = """
        {
          "packages": [{
            "id": "\(packageID.uuidString)",
            "tracking_number": "JT0805136742918",
            "label": "Test parcel",
            "carrier": "unknown",
            "created_at": "2026-08-01T10:00:00Z",
            "sync_status": "waiting",
            "carrier_data": { "routing": {
              "input_suggested": { "carrier": "j-and-t-cn", "field": "somethingNew" },
              "likely_carrier": { "carrier": "j-and-t", "since": "2026-08-01T10:00:00Z" }
            } },
            "notifications_muted": false,
            "tracking_events": []
          }]
        }
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        XCTAssertEqual(parcel.id, packageID)
        XCTAssertEqual(parcel.trackingNumber, "JT0805136742918")
        XCTAssertNil(parcel.carrierData?.routing?.inputSuggested)
        XCTAssertNil(parcel.inputSuggestedPrompt)
        XCTAssertEqual(parcel.carrierData?.routing?.likelyCarrier?.carrier, .jAndT)
    }

    func testAsksForThePostcodeACheckedParcelsCarrierShowsMoreWith() throws {
        let catalog = CarrierCatalog(cacheURL: nil)
        let json = """
        {
          "packages": [{
            "id": "\(UUID().uuidString)",
            "tracking_number": "06080000000002",
            "label": "Test parcel",
            "carrier": "dpd",
            "created_at": "2026-08-01T10:00:00Z",
            "last_synced_at": "2026-08-02T10:00:00Z",
            "sync_status": "ok",
            "notifications_muted": false,
            "tracking_events": []
          }]
        }
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        XCTAssertTrue(parcel.showsMoreWithPostcode(catalog))

        // Not before its first check, which gives it the account's own postcode, nor with one, nor once archived.
        var unchecked = parcel
        unchecked.lastSyncedAt = nil
        XCTAssertFalse(unchecked.showsMoreWithPostcode(catalog))
        var given = parcel
        given.dpdPostcode = "8000"
        XCTAssertFalse(given.showsMoreWithPostcode(catalog))
        // Nor for a parcel followed without an account whose lookup had one, which its link never shows.
        XCTAssertFalse(parcel.showsMoreWithPostcode(catalog, postcodeGiven: true))
        var archived = parcel
        archived.archivedAt = "2026-08-10T10:00:00Z"
        XCTAssertFalse(archived.showsMoreWithPostcode(catalog))
        // DHL needs it for some twelve-digit numbers only, and asks for those.
        var dhl = parcel
        dhl.carrier = .dhl
        dhl.trackingNumber = "000000000012"
        XCTAssertFalse(dhl.showsMoreWithPostcode(catalog))
    }

    /// The service says when a waiting parcel's place would come with the delivery postcode; its page asks for it then.
    func testAsksForThePostcodeThatNamesWhereAParcelWaits() throws {
        let catalog = try PickupInputCatalog.make()
        var parcel = Parcel(shared: PublicPackage(
            id: UUID(), trackingNumber: "00340434000000000012", label: "", carrier: .dhl, createdAt: "2026-10-01T08:00:00Z",
            syncStatus: .ok, carrierData: PublicPackageCarrierData(), notificationsMuted: false, trackingEvents: [],
            pickupPostcodeAsked: true
        ))
        XCTAssertTrue(parcel.asksPickupPostcode(catalog), "A lookup's link brings it too")
        XCTAssertFalse(parcel.showsMoreWithPostcode(catalog))
        var given = parcel
        given.dpdPostcode = "10115"
        XCTAssertFalse(given.asksPickupPostcode(catalog))
        // A carrier whose field this build doesn't know is not asked about.
        parcel.carrier = .dpd
        XCTAssertFalse(parcel.asksPickupPostcode(catalog))
        parcel.carrier = .dhl
        parcel.pickupPostcodeAsked = nil
        XCTAssertFalse(parcel.asksPickupPostcode(catalog))
    }

    func testAsksForThePhoneDigitsACheckedParcelsCarrierShowsItsScansWith() throws {
        let catalog = try PhoneDigitsCatalog.make()
        let json = """
        {
          "packages": [{
            "id": "\(UUID().uuidString)",
            "tracking_number": "JMX000000000001",
            "label": "Test parcel",
            "carrier": "j-and-t-mx",
            "created_at": "2026-11-01T10:00:00Z",
            "last_synced_at": "2026-11-02T10:00:00Z",
            "sync_status": "ok",
            "phone_digits": null,
            "notifications_muted": false,
            "tracking_events": []
          }]
        }
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        XCTAssertNil(parcel.phoneDigits)
        XCTAssertTrue(parcel.showsMoreWithPhoneDigits(catalog))
        XCTAssertFalse(parcel.showsMoreWithPostcode(catalog))

        // Not with the digits, nor before its first check, once archived, delivered or returned, nor while the sync
        // error asks for them already.
        let given = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(
            json.replacingOccurrences(of: "\"phone_digits\": null", with: "\"phone_digits\": \"0472\"").utf8
        )).packages.first)
        XCTAssertEqual(given.phoneDigits, "0472")
        XCTAssertFalse(given.showsMoreWithPhoneDigits(catalog))
        var unchecked = parcel
        unchecked.lastSyncedAt = nil
        XCTAssertFalse(unchecked.showsMoreWithPhoneDigits(catalog))
        var archived = parcel
        archived.archivedAt = "2026-11-03T10:00:00Z"
        XCTAssertFalse(archived.showsMoreWithPhoneDigits(catalog))
        for stage in [TrackingStage.delivered, .returned] {
            var finished = parcel
            finished.trackingEvents = [event(parcel.id, stage, "2026-11-03T10:00:00Z")]
            XCTAssertFalse(finished.showsMoreWithPhoneDigits(catalog), stage.rawValue)
        }
        var moving = parcel
        moving.trackingEvents = [event(parcel.id, .inTransit, "2026-11-03T10:00:00Z")]
        XCTAssertTrue(moving.showsMoreWithPhoneDigits(catalog))
        var asked = parcel
        asked.syncError = "carrier:input_required"
        XCTAssertFalse(asked.showsMoreWithPhoneDigits(catalog))
        // A postcode asked for comes first.
        var postcode = parcel
        postcode.carrierData = CarrierData(routing: CarrierDataRouting(inputNeeded: CarrierInputNeeded(carrier: .dpd, field: .dpdPostcode)))
        XCTAssertNotNil(postcode.inputNeededPrompt)
        XCTAssertFalse(postcode.showsMoreWithPhoneDigits(catalog))
        // A carrier that never reads them, and a parcel followed without an account, whose link never says if it has them.
        var dpd = parcel
        dpd.carrier = .dpd
        dpd.trackingNumber = "06080000000002"
        XCTAssertFalse(dpd.showsMoreWithPhoneDigits(catalog))
        XCTAssertFalse(parcel.showsMoreWithPhoneDigits(catalog, knowsInputs: false))
    }

    /// A parcel whose carrier shows nothing before its owner gives a detail says which one, with no failed update beside it.
    func testSaysWhichDetailTheParcelsCarrierNeeds() {
        let id = UUID()
        for (detail, key) in [(NeededDetail.postcode, "status.inputNeeded"), (.phoneDigits, "status.phoneDigitsNeeded")] {
            var parcel = makeParcel(id: id, events: [])
            parcel.carrier = .jAndTCn
            parcel.createdAt = "2026-12-02T10:00:00Z"
            parcel.lastSyncedAt = "2026-12-20T10:00:00Z"
            parcel.syncStatus = .error
            parcel.syncError = "carrier:input_required"
            XCTAssertEqual(parcel.displayStatus.key, "status.failed")
            XCTAssertEqual(parcel.notice(), .syncError)
            XCTAssertTrue(parcel.updateFailed)

            parcel.needsDetail = detail
            XCTAssertEqual(parcel.displayStatus.key, key)
            XCTAssertEqual(parcel.displayStatus.tone, .warning)
            XCTAssertFalse(parcel.displayStatus.syncing)
            XCTAssertNil(parcel.notice())
            XCTAssertFalse(parcel.updateFailed)
            var waiting = parcel
            waiting.syncStatus = .waiting
            waiting.syncError = nil
            XCTAssertEqual(waiting.displayStatus.key, key)
            XCTAssertNil(waiting.notice())
            // A check under way, a number to check and a scan say more.
            var other = parcel
            other.syncStatus = .syncing
            XCTAssertEqual(other.displayStatus.key, "status.syncing")
            other = parcel
            other.syncError = "carrier:refused_number"
            XCTAssertEqual(other.displayStatus.key, "status.checkNumber")
            other = parcel
            other.trackingEvents = [event(id, .inTransit, "2026-12-02T10:00:00Z")]
            XCTAssertEqual(other.displayStatus.key, "stage.in_transit")
        }
    }

    /// The phone digits its own carrier refused are the owner's to check, until the next check asks with others.
    func testSaysWhichPhoneDigitsTheParcelsCarrierRefused() throws {
        let id = UUID()
        var parcel = makeParcel(id: id, events: [])
        parcel.trackingNumber = "JT0000000000001"
        parcel.carrier = .jAndTCn
        parcel.phoneDigits = "0472"
        parcel.lastSyncedAt = "2026-12-02T10:00:00Z"
        parcel.syncStatus = .error
        parcel.syncError = "carrier:input_required"
        XCTAssertNil(parcel.refusedPhoneDigits)
        XCTAssertEqual(parcel.displayStatus.key, "status.failed")

        parcel.carrierData = try JSONDecoder.deliveryTracker.decode(
            CarrierData.self, from: Data(#"{"routing":{"phone_digits_refused":{"carrier":"j-and-t-cn"}}}"#.utf8))
        XCTAssertEqual(parcel.refusedPhoneDigits, "0472")
        XCTAssertEqual(parcel.displayStatus.key, "status.phoneDigitsRefused")
        var waiting = parcel
        waiting.syncStatus = .waiting
        waiting.syncError = nil
        XCTAssertEqual(waiting.displayStatus.key, "status.phoneDigitsRefused")
        // Another source's scans say where it is.
        var moving = parcel
        moving.trackingEvents = [event(id, .inTransit, "2026-12-02T10:00:00Z")]
        XCTAssertEqual(moving.refusedPhoneDigits, "0472")
        XCTAssertEqual(moving.displayStatus.key, "stage.in_transit")
        // Changed since, taken away, or given to another carrier.
        var changed = parcel
        changed.lastSyncedAt = nil
        XCTAssertNil(changed.refusedPhoneDigits)
        var cleared = parcel
        cleared.phoneDigits = nil
        XCTAssertNil(cleared.refusedPhoneDigits)
        var moved = parcel
        moved.carrier = .jAndTMx
        XCTAssertNil(moved.refusedPhoneDigits)
    }

    func testTheDemoKeepsTheDigitsWithItsCarrierAndForgetsThemWithout() throws {
        let suite = "demo-digits-tests-\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let repo = DemoRepository(defaults: defaults, language: { .en })
        let added = try repo.add(CreatePackageRequest(trackingNumber: "JMX000000000001", label: "", carrier: .jAndTMx, phoneDigits: "0472"))
        XCTAssertEqual(added.phoneDigits, "0472")
        let kept = try repo.changeCarrier(id: added.id, carrier: .jAndTMx, trackingURL: nil, dpdPostcode: nil, dpdPostcodeCountry: nil,
                                          phoneDigits: "0473")
        XCTAssertEqual(kept.phoneDigits, "0473")
        let cleared = try repo.changeCarrier(id: added.id, carrier: .jAndTCn, trackingURL: nil, dpdPostcode: nil, dpdPostcodeCountry: nil)
        XCTAssertNil(cleared.phoneDigits)
    }

    /// trans-o-flex shows a parcel only with its postcode and house number: its page asks while the link lacks them.
    func testAsksForTheHouseNumberWhileTheParcelsLinkLacksIt() {
        let catalog = CarrierCatalog(cacheURL: nil)
        let id = UUID()
        var parcel = makeParcel(id: id, events: [event(id, .registered, "2026-12-01T10:00:00Z")])
        parcel.trackingNumber = "9000000001"
        parcel.carrier = .transOFlex
        parcel.lastSyncedAt = nil
        // Not before the carrier was asked.
        XCTAssertFalse(parcel.asksHouseNumber(catalog))
        parcel.lastSyncedAt = "2026-12-02T10:00:00Z"
        XCTAssertTrue(parcel.asksHouseNumber(catalog))
        // One followed without an account: only once the carrier said it needs more, as its link never says what it has.
        XCTAssertFalse(parcel.asksHouseNumber(catalog, linked: true))
        var refused = parcel
        refused.syncError = "carrier:input_required"
        XCTAssertTrue(refused.asksHouseNumber(catalog, linked: true))

        var given = parcel
        given.trackingURL = "https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=9000000001&type=ref&zip=10115&streetno=12a"
        XCTAssertFalse(given.asksHouseNumber(catalog))
        var archived = parcel
        archived.archivedAt = "2026-12-03T10:00:00Z"
        XCTAssertFalse(archived.asksHouseNumber(catalog))
        let arrived = makeParcel(id: id, events: [event(id, .delivered, "2026-12-01T10:00:00Z")])
        XCTAssertFalse(arrived.asksHouseNumber(catalog))
        var other = parcel
        other.carrier = .dhl
        XCTAssertFalse(other.asksHouseNumber(catalog))
    }

    func testTheDemoKeepsATypedAddressInTheCarriersLink() throws {
        let suite = "demo-address-tests-\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let repo = DemoRepository(defaults: defaults, language: { .en }, catalog: CarrierCatalog(cacheURL: nil))
        let added = try repo.add(CreatePackageRequest(trackingNumber: "9000000001", label: "", carrier: .transOFlex))
        XCTAssertNil(added.trackingURL)
        let changed = try repo.changeCarrier(id: added.id, carrier: .transOFlex, trackingURL: nil,
                                             deliveryAddress: DeliveryAddress(postcode: "10115", houseNumber: "12a"), dpdPostcode: nil, dpdPostcodeCountry: nil)
        XCTAssertEqual(changed.trackingURL, "https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=9000000001&type=ref&zip=10115&streetno=12a")
        XCTAssertNil(changed.dpdPostcode)
    }

    /// "Do you know who delivers it?" stands under the card of a parcel nobody answered for, whatever else its number
    /// suggests; a postcode asked for goes first.
    func testAsksWhoDeliversAParcelOnlyWhileNobodyAnsweredForIt() throws {
        let packageID = UUID()
        let json = """
        {
          "packages": [{
            "id": "\(packageID.uuidString)",
            "tracking_number": "12345678",
            "label": "Test parcel",
            "carrier": "unknown",
            "created_at": "2026-08-01T10:00:00Z",
            "sync_status": "waiting",
            "carrier_data": { "routing": {
              "input_suggested": { "carrier": "mondial-relay", "field": "dpdPostcode" },
              "carrier_question": { "kind": "several", "choices": [
                { "name": "DPD", "carriers": ["dpd-fr", "dpd-de"] }, { "carriers": ["mondial-relay"] }
              ] }
            } },
            "notifications_muted": false,
            "tracking_events": []
          }]
        }
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        XCTAssertEqual(parcel.carrierAsk, CarrierQuestion(kind: .several, choices: [
            CarrierQuestionChoicesItem(name: "DPD", carriers: [.dpdFr, .dpdDe]), CarrierQuestionChoicesItem(carriers: [.mondialRelay]),
        ]))
        // The postcode is asked for once that carrier is tapped; without the question, on the card.
        XCTAssertNil(parcel.postcodeAsk)
        var suggested = parcel
        suggested.carrierData?.routing?.carrierQuestion = nil
        XCTAssertNil(suggested.carrierAsk)
        XCTAssertEqual(suggested.postcodeAsk, "suggested")

        // Filed under a carrier, archived, with a scan, or once a postcode is asked for: nobody is asked who delivers it.
        var filed = parcel
        filed.carrier = .mondialRelay
        XCTAssertNil(filed.carrierAsk)
        var archived = parcel
        archived.archivedAt = "2026-08-10T10:00:00Z"
        XCTAssertNil(archived.carrierAsk)
        var scanned = parcel
        scanned.trackingEvents.append(event(packageID, .inTransit, "2026-08-10T10:00:00Z"))
        XCTAssertNil(scanned.carrierAsk)
        var needed = parcel
        needed.carrierData?.routing?.inputNeeded = CarrierInputNeeded(carrier: .glsCh, field: .dpdPostcode)
        XCTAssertNil(needed.carrierAsk)
        var provider = parcel
        provider.carrierData?.routing?.providerInputNeeded = ProviderInputNeeded(provider: "17TRACK", field: .dpdPostcode)
        XCTAssertNil(provider.carrierAsk)

        // A week after it was added, its reader is asked to check the number.
        let added = try XCTUnwrap(DateParser.date(parcel.createdAt))
        XCTAssertFalse(parcel.unfoundForAWeek(now: added.addingTimeInterval(Parcel.unfoundWeek - 1)))
        XCTAssertTrue(parcel.unfoundForAWeek(now: added.addingTimeInterval(Parcel.unfoundWeek)))
        XCTAssertFalse(filed.unfoundForAWeek(now: added.addingTimeInterval(Parcel.unfoundWeek)))
        XCTAssertFalse(scanned.unfoundForAWeek(now: added.addingTimeInterval(Parcel.unfoundWeek)))
    }

    /// The carrier its number points to is a guess: neither the status nor the name says it.
    @MainActor
    func testNamesNoCarrierUntilOneAnswers() throws {
        let packageID = UUID()
        // A synthetic number in DPD Switzerland's depot range, which no carrier has answered for yet.
        let json = """
        {
          "packages": [{
            "id": "\(packageID.uuidString)",
            "tracking_number": "06080000000002",
            "label": "Test parcel",
            "carrier": "unknown",
            "created_at": "2026-10-28T09:00:00Z",
            "sync_status": "waiting",
            "carrier_data": { "routing": { "likely_carrier": { "carrier": "dpd", "since": "2026-10-28T10:00:00Z" } } },
            "notifications_muted": false,
            "tracking_events": []
          }]
        }
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        XCTAssertEqual(parcel.displayStatus.key, "status.noHistory")
        for language in AppLanguage.allCases {
            localizer.language = language
            XCTAssertFalse(localizer.parcelStatus(parcel).contains("DPD"), "\(language)")
            XCTAssertEqual(CarrierVisualIdentity.shown(for: parcel, localizer: localizer).name,
                           CarrierVisualIdentity.of(.unknown, language: language).name, "\(language)")
        }
        localizer.language = .en
        // Once a carrier answers for the number, the parcel is filed under it and named after it.
        var filed = parcel
        filed.carrier = .seur
        XCTAssertEqual(filed.displayStatus.key, "status.waitingFor")
        XCTAssertEqual(localizer.parcelStatus(filed), "Waiting for SEUR")
        XCTAssertEqual(CarrierVisualIdentity.shown(for: filed, localizer: localizer).name, "SEUR")
    }

    /// The carrier tapped is remembered until a carrier's scans arrive, and counted once whether they are its own.
    @MainActor
    func testCountsOnceWhetherTheCarrierTappedHadTheParcel() throws {
        let suite = "carrier-picks-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        var now = Date(timeIntervalSince1970: 1_796_000_000)
        var counted: [String] = []
        let picks = CarrierPicks(defaults: defaults, now: { now }) { counted.append("\($0.rawValue) \($1.rawValue) \($2)") }

        picks.settle("12345678", answered: .packeta)
        XCTAssertEqual(counted, [], "Nothing was tapped")
        picks.note("1234 5678", .packeta, spot: .second, reason: "early-several")
        picks.note("87654321", .dhl, spot: .other, reason: "none")
        XCTAssertFalse(String(decoding: try XCTUnwrap(defaults.data(forKey: CarrierPicks.key)), as: UTF8.self).contains("5678"), "Kept by its digest")
        picks.settle("12345678", answered: .packeta)
        picks.settle("12345678", answered: .packeta)
        XCTAssertEqual(counted, ["success second early-several"])
        picks.settle("87654321", answered: .glsDe)
        XCTAssertEqual(counted, ["success second early-several", "error other none"])
        XCTAssertNil(defaults.data(forKey: CarrierPicks.key))

        // The last tap counts, for a month.
        picks.note("12345678", .packeta, spot: .first, reason: "guess")
        picks.note("12345678", .dhl, spot: .third, reason: "guess")
        now += CarrierPicks.kept - 1
        picks.settle("12345678", answered: .dhl)
        XCTAssertEqual(counted.last, "success third guess")
        picks.note("12345678", .dhl, spot: .first, reason: "guess")
        now += CarrierPicks.kept
        picks.settle("12345678", answered: .dhl)
        XCTAssertEqual(counted.count, 3)
    }

    @MainActor func testTellsAnOrderNumberOrAShortNumberNoCarrierAnsweredFor() throws {
        // Synthetic numbers: Amazon's without hyphens, AliExpress's, Temu's as a lookup stores it, a short one.
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("30245719832294617"), .order(shop: "amazon"))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("3041234567890123"), .order(shop: "aliexpress"))
        // Mercado Libre's order and pack ids: 16 digits that start 2000, named Mercado Livre in Brazil's Portuguese.
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("2000123456789012"), .order(shop: "mercadolibre"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("200012345678901"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("2001123456789012"))
        XCTAssertEqual(NonTrackingShape.shopName("mercadolibre", language: .es), "Mercado Libre")
        XCTAssertEqual(NonTrackingShape.shopName("mercadolibre", language: .ptBR), "Mercado Livre")
        XCTAssertEqual(NonTrackingShape.shopName("amazon", language: .ptBR), "Amazon")
        // The parcel page tells Mercado Libre's buyers where the number is; other shops' notes name the shop.
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        XCTAssertEqual(NonTrackingShape.orderNote("mercadolibre", localizer: localizer), localizer.text("link.notTracking.mercadolibre"))
        XCTAssertTrue(NonTrackingShape.orderNote("mercadolibre", localizer: localizer).contains("My purchases"))
        XCTAssertEqual(NonTrackingShape.orderNote("aliexpress", localizer: localizer),
                       localizer.text("link.notTracking.order", ["shop": "AliExpress"]))
        // TikTok Shop's order ids (synthetic): 18 digits that start 576 or 577; its note points to the order in TikTok.
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("576123456789012345"), .order(shop: "tiktok"))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("577000000000000001"), .order(shop: "tiktok"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("578123456789012345"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("57612345678901234"))
        XCTAssertEqual(NonTrackingShape.orderNote("tiktok", localizer: localizer), localizer.text("link.notTracking.tiktok"))
        XCTAssertTrue(NonTrackingShape.orderNote("tiktok", localizer: localizer).contains("TikTok app"))
        // Douglas's order numbers (synthetic): DGL, a country's two letters and 10 digits, or SWECN and 11 digits.
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("DGLDE0123456789"), .order(shop: "douglas"))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("SWECN01234567890"), .order(shop: "douglas"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("SWECN0123456789"))
        XCTAssertEqual(NonTrackingShape.orderNote("douglas", localizer: localizer),
                       localizer.text("link.notTracking.order", ["shop": "Douglas"]))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("PO00012345678901234567"), .order(shop: "temu"))
        // Synthetic Shein package numbers: C2, a date and 8 digits; a month that is no date's isn't one.
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("C25120374019286"), .sheinPackage)
        XCTAssertNil(CarrierCatalog.nonTrackingShape("C25130374019286"))
        XCTAssertTrue(localizer.text("link.notTracking.sheinPackage").contains("My orders"))
        // Synthetic order references: 20 digits that start 92 whose last digit is no GS1 check digit. With the check digit
        // USPS's numbers hold, a digit fewer or more, or 93, it isn't one.
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("92830571946203817468"), .orderReference)
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("92164038752910643780"), .orderReference)
        XCTAssertNil(CarrierCatalog.nonTrackingShape("92830571946203817465"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("92471850362917405634"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("9283057194620381746"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("928305719462038174680"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("93830571946203817468"))
        XCTAssertEqual(localizer.text("link.notTracking.orderReference"),
                       "This looks like a shop’s order number, not a tracking number. The tracking number is in the shipping email or on the order page.")
        // Shapes only a parcel's own note reads (src/peek/lookup/reading.test.ts has the same numbers): AliExpress's 82
        // without Canada Post's check digit, TikTok Shop's in Brazil, Pinduoduo's date and 15 digits, IKEA and its order
        // number, and the 19 digits of Taobao or Douyin, which name no shop.
        XCTAssertEqual(CarrierCatalog.unansweredShape("8214567890123456"), .order(shop: "aliexpress"))
        XCTAssertNil(CarrierCatalog.unansweredShape("8214567890123457"))
        XCTAssertEqual(CarrierCatalog.unansweredShape("586075287702374196"), .order(shop: "tiktok"))
        XCTAssertNil(CarrierCatalog.unansweredShape("596075287702374196"))
        XCTAssertEqual(CarrierCatalog.unansweredShape("200425485232476830887"), .order(shop: "pinduoduo"))
        XCTAssertNil(CarrierCatalog.unansweredShape("201325485232476830887"))
        XCTAssertNil(CarrierCatalog.unansweredShape("200425485232000830887"))
        XCTAssertEqual(CarrierCatalog.unansweredShape("IKEA1592863459"), .order(shop: "ikea"))
        XCTAssertEqual(CarrierCatalog.unansweredShape("IKEA15928634590010"), .order(shop: "ikea"))
        XCTAssertNil(CarrierCatalog.unansweredShape("IKEA159286345900"))
        XCTAssertEqual(CarrierCatalog.unansweredShape("1645728391"), .order(shop: "ikea"))
        XCTAssertNil(CarrierCatalog.unansweredShape("1645728394"))
        XCTAssertNil(CarrierCatalog.unansweredShape("1592863459"))
        XCTAssertEqual(CarrierCatalog.unansweredShape("5113812345678906727"), .orderReference)
        XCTAssertEqual(CarrierCatalog.unansweredShape("6949590647158888888"), .orderReference)
        XCTAssertNil(CarrierCatalog.unansweredShape("6949500007158888888"))
        // Zara, MediaMarkt (MediaWorld in Italy), El Corte Inglés, Cdiscount, Leroy Merlin, Lidl, Apple, and Shopee's with BR.
        let orders = [
            "54512345678": "zara",
            "341234567": "mediamarkt",
            "2692345123456": "elcorteingles",
            "2633112345678": "elcorteingles",
            "IKC123456789": "ikea",
            "26120318471A2B3": "cdiscount",
            "26331L12345A": "leroymerlin",
            "2561234565": "lidl",
            "W1234567890": "apple",
            "BR261203ABCD1234": "shopee",
        ]
        for (number, shop) in orders {
            XCTAssertEqual(CarrierCatalog.unansweredShape(number), .order(shop: shop), number)
            XCTAssertNil(CarrierCatalog.nonTrackingShape(number), number)
        }
        for number in ["55612345678", "321234567", "2692367123456", "2633112345677", "26331L123451", "261203184712345",
                       "26371L12345", "2561234561", "W123456789", "BR261234567890A"] {
            XCTAssertNil(CarrierCatalog.unansweredShape(number), number)
        }
        XCTAssertEqual(NonTrackingShape.shopName("mediamarkt", language: .it), "MediaWorld")
        XCTAssertEqual(NonTrackingShape.shopName("mediamarkt", language: .es), "MediaMarkt")
        XCTAssertEqual(NonTrackingShape.orderNote("ikea", localizer: localizer),
                       localizer.text("link.notTracking.order", ["shop": "IKEA"]))
        XCTAssertEqual(NonTrackingShape.orderNote("pinduoduo", localizer: localizer),
                       localizer.text("link.notTracking.order", ["shop": "Pinduoduo"]))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("10293"), .short)
        XCTAssertNil(CarrierCatalog.nonTrackingShape("99945719832294617"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("12345678"))
        // Synthetic shipping container numbers whose ISO 6346 check digit adds up, one through its remainder of 10;
        // one whose check digit doesn't, and four letters and seven digits that aren't a freight container's.
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("TEMU1234565"), .container)
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("TEMU0000080"), .container)
        XCTAssertNil(CarrierCatalog.nonTrackingShape("TEMU1234567"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("ZZZJ0000008"))
        // Synthetic numbers that start like UPS's, J&T Australia's or J&T Germany's with a character missing or one too
        // many (J&T Germany's rule leaves out the numbers its other rule takes, still twelve digits); UPS's own length,
        // a DHL rule of several lengths, two characters short, and one character off two carriers' numbers.
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("1Z999AA1012345678"), .mistyped(carrier: .ups, change: .missing))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("1Z999AA101234567840"), .mistyped(carrier: .ups, change: .extra))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("JTAU12345678901"), .mistyped(carrier: .jAndTAu, change: .missing))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("JTDE1234567890123"), .mistyped(carrier: .jAndTDe, change: .extra))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("JTDE12345678901"), .mistyped(carrier: .jAndTDe, change: .missing))
        // Synthetic J&T Germany numbers whose check digits add up, JTDE580057748205 with its last 0 typed twice and
        // JTDE580057748256 with a 2 typed twice: the reading with one taken out is the one whose check digit adds up.
        // With the last digit wrong too, none does. A 0 of the run after the first two digits typed twice is read as
        // the number itself, so nothing is suggested.
        // J&T Australia's numbers have no check digit. China Post's ZA shape is also AuExpress's, so a ZA number a
        // digit too long names no carrier: in the bundled catalog, which a copy the server sent may predate.
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("JTDE5800577482005"),
                       .mistyped(carrier: .jAndTDe, change: .extra, suggestion: "JTDE580057748205"))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("JTDE5800577482256"),
                       .mistyped(carrier: .jAndTDe, change: .extra, suggestion: "JTDE580057748256"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("JTDE5800057748256"))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("JTDE5800057748257"), .mistyped(carrier: .jAndTDe, change: .extra))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("JTAU5582047193650"), .mistyped(carrier: .jAndTAu, change: .extra))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("ZA714334128174", catalog: CarrierCatalog(cacheURL: nil)))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("1Z999AA10123456784"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("JJD0000000000000000"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("1Z999AA10123456"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("JTE12345678901"))
        // Synthetic numbers a digit short of the international postal shape and one over it: each reading with the
        // digit put back or taken out whose check digit adds up is India Post's, or Swiss Post's. No post ends in XX.
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("CH12345678IN"), .mistyped(carrier: .indiaPost, change: .missing, postal: true))
        XCTAssertEqual(CarrierCatalog.nonTrackingShape("RR1234567850CH"), .mistyped(carrier: .swissPost, change: .extra, postal: true))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("CH12345678XX"))
        XCTAssertNil(CarrierCatalog.nonTrackingShape("CH123456785IN"))
        XCTAssertEqual(NonTrackingShape.mistypedKey(.missing, postal: true), "link.notTracking.digitMissing")
        XCTAssertEqual(NonTrackingShape.mistypedKey(.extra, postal: false), "link.notTracking.extra")

        let packageID = UUID()
        let json = """
        {
          "packages": [{
            "id": "\(packageID.uuidString)",
            "tracking_number": "30245719832294617",
            "label": "Test parcel",
            "carrier": "unknown",
            "created_at": "2026-08-01T10:00:00Z",
            "sync_status": "waiting",
            "notifications_muted": false,
            "tracking_events": []
          }]
        }
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        XCTAssertEqual(parcel.nonTrackingShape, .order(shop: "amazon"))
        // A shape some carriers' numbers fit too is told only once the first check found no carrier.
        var zara = parcel
        zara.trackingNumber = "54512345678"
        XCTAssertNil(zara.nonTrackingShape)
        zara.lastSyncedAt = "2026-08-01T10:01:00Z"
        XCTAssertEqual(zara.nonTrackingShape, .order(shop: "zara"))
        // A synthetic order reference no shop is named for, as the parcel stores it: an order number too.
        var reference = parcel
        reference.trackingNumber = "92830571946203817468"
        XCTAssertEqual(reference.nonTrackingShape, .orderReference)
        // Filed under a carrier, or with a carrier its own format points to: nothing said.
        var filed = parcel
        filed.carrier = .ups
        XCTAssertNil(filed.nonTrackingShape)
        var likely = parcel
        likely.carrierData = CarrierData(routing: CarrierDataRouting(likelyCarrier: LikelyCarrier(carrier: .brt, since: "2026-08-01T10:00:00Z")))
        XCTAssertNil(likely.nonTrackingShape)
        // Nor beside "Do you know who delivers it?".
        var asked = parcel
        asked.carrierData = CarrierData(routing: CarrierDataRouting(carrierQuestion: CarrierQuestion(kind: .none, choices: [])))
        XCTAssertNil(asked.nonTrackingShape)
    }

    func testDecodesSharedAPIContractFixture() throws {
        struct Fixture: Decodable {
            let packageList: PackageListResponse
            let queue: QueueResponse
            let job: SyncJobResponse
        }
        let url = try XCTUnwrap(Bundle.main.url(forResource: "ContractFixtures", withExtension: "json"))
        let fixture = try JSONDecoder.deliveryTracker.decode(
            Fixture.self,
            from: Data(contentsOf: url)
        )

        XCTAssertEqual(fixture.packageList.packages.first?.carrier, .swissPost)
        XCTAssertEqual(fixture.packageList.packages.first?.trackingEvents.first?.stage, .inTransit)
        XCTAssertEqual(fixture.queue.jobIDs.count, 1)
        XCTAssertEqual(fixture.job.status, .succeeded)
        XCTAssertEqual(fixture.job.result?.checked, 1)
    }

    func testDecodesProductionPackagePayload() throws {
        let packageID = UUID()
        let eventID = UUID()
        let json = """
        {
          "packages": [{
            "id": "\(packageID.uuidString)",
            "tracking_number": "1Z999AA10123456784",
            "label": "Test parcel",
            "carrier": "ups",
            "created_at": "2026-08-01T10:00:00Z",
            "expected_delivery": null,
            "last_status_text": "In transit",
            "last_synced_at": "2026-08-09T10:00:00Z",
            "sync_status": "ok",
            "sync_error": null,
            "tracking_url": "https://www.ups.com/track?tracknum=1Z999AA10123456784",
            "dpd_postcode": null,
            "carrier_data": null,
            "archived_at": null,
            "notifications_muted": false,
            "tracking_events": [{
              "id": "\(eventID.uuidString)",
              "package_id": "\(packageID.uuidString)",
              "stage": "in_transit",
              "description": "In transit",
              "location": null,
              "occurred_at": "2026-08-09T10:00:00Z"
            }]
          }]
        }
        """

        let response = try JSONDecoder.deliveryTracker.decode(
            PackageListResponse.self,
            from: Data(json.utf8)
        )

        XCTAssertEqual(response.packages.first?.trackingURL, "https://www.ups.com/track?tracknum=1Z999AA10123456784")
        XCTAssertEqual(response.packages.first?.trackingEvents.first?.packageID, packageID)
    }

    func testDecodesNullTrackingEventsAsEmptyHistory() throws {
        let json = """
        {
          "packages": [{
            "id": "\(UUID().uuidString)",
            "tracking_number": "999999999999999999",
            "label": "New parcel",
            "carrier": "swiss-post",
            "created_at": "2026-08-09T10:00:00Z",
            "expected_delivery": null,
            "last_status_text": null,
            "last_synced_at": null,
            "sync_status": "waiting",
            "sync_error": null,
            "tracking_url": null,
            "dpd_postcode": null,
            "archived_at": null,
            "notifications_muted": false,
            "tracking_events": null
          }]
        }
        """

        let response = try JSONDecoder.deliveryTracker.decode(
            PackageListResponse.self,
            from: Data(json.utf8)
        )

        XCTAssertEqual(response.packages.first?.trackingEvents, [])
    }

    func testJournalShowsAnEarlierCarriersCopyUnderTheScanItRepeats() throws {
        let packageID = UUID()
        let (scan, copy, other, orphan) = (UUID(), UUID(), UUID(), UUID())
        let event = { (id: UUID, description: String, at: String, relayOf: UUID?) in
            """
            {"id": "\(id.uuidString)", "package_id": "\(packageID.uuidString)", "stage": "in_transit",
             "description": "\(description)", "location": null, "occurred_at": "\(at)"\(relayOf.map { ", \"relay_of\": \"\($0.uuidString)\"" } ?? "")}
            """
        }
        let json = """
        {"packages": [{
          "id": "\(packageID.uuidString)", "tracking_number": "RELAYTEST0001", "label": "Relayed", "carrier": "dhl",
          "created_at": "2026-09-01T10:00:00Z", "expected_delivery": null, "last_status_text": null, "last_synced_at": null,
          "sync_status": "ok", "sync_error": null, "tracking_url": null, "dpd_postcode": null, "archived_at": null,
          "notifications_muted": false,
          "tracking_events": [
            \(event(scan, "Arrival in destination country", "2026-09-09T14:16:51Z", nil)),
            \(event(copy, "The shipment has arrived in the destination country", "2026-09-09T14:16:00Z", scan)),
            \(event(other, "Sorted for delivery", "2026-09-09T15:42:29Z", nil)),
            \(event(orphan, "The shipment is being prepared for delivery", "2026-09-10T04:44:00Z", UUID()))
          ]
        }]}
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        XCTAssertEqual(parcel.trackingEvents.first { $0.id == copy }?.relayOf, scan)
        // The copy is a line under its scan; one whose scan is not there keeps its row.
        XCTAssertEqual(parcel.journalEntries.map(\.id), [orphan, other, scan])
        XCTAssertEqual(parcel.journalEntries.last?.relays.map(\.id), [copy])
        XCTAssertTrue(parcel.journalEntries.dropLast().allSatisfy(\.relays.isEmpty))
    }

    func testJournalNamesTheFirstScanOfACarriersRunOfTheSameUpdate() throws {
        let packageID = UUID()
        let (first, again, newest) = (UUID(), UUID(), UUID())
        let event = { (id: UUID, at: String, extra: String) in
            """
            {"id": "\(id.uuidString)", "package_id": "\(packageID.uuidString)", "stage": "in_transit",
             "description": "In transit", "location": "SAMPLE HUB", "occurred_at": "\(at)"\(extra)}
            """
        }
        let json = """
        {"packages": [{
          "id": "\(packageID.uuidString)", "tracking_number": "RUNTEST0001", "label": "Sitting", "carrier": "dhl",
          "created_at": "2026-12-01T08:00:00Z", "expected_delivery": null, "last_status_text": null, "last_synced_at": null,
          "sync_status": "ok", "sync_error": null, "tracking_url": null, "dpd_postcode": null, "archived_at": null,
          "notifications_muted": false,
          "tracking_events": [
            \(event(first, "2026-12-01T09:00:00Z", ", \"relay_of\": \"\(newest.uuidString)\"")),
            \(event(again, "2026-12-02T09:00:00Z", ", \"relay_of\": \"\(newest.uuidString)\"")),
            \(event(newest, "2026-12-03T09:00:00Z", ", \"first_of_run\": \"\(first.uuidString)\""))
          ]
        }]}
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        // The run is one row, the newest, which names its first scan for its "Same update since" line.
        XCTAssertEqual(parcel.journalEntries.map(\.id), [newest])
        XCTAssertEqual(parcel.journalEntries.first?.runStart?.id, first)
    }

    @MainActor func testARunOfTheSameUpdateSaysSinceWhenUnlessItStartedOnTheRowsOwnDayAtNoKnownTime() {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let packageID = UUID()
        let scan = { (at: String, day: String?) in
            TrackingEvent(id: UUID(), packageID: packageID, stage: .inTransit, description: "In transit", occurredAt: at, day: day)
        }
        let newest = scan("2024-09-05T12:00:00Z", nil)
        let timed = scan("2024-09-05T10:05:00Z", nil)
        let started = localizer.clockTime(DateParser.date(timed.occurredAt)!)
        XCTAssertEqual(localizer.sameSince(newest, runStart: timed), "Same update since \(started)")
        let earlier = "Same update since \(localizer.shortDate(DateParser.deliveryDate("2024-09-03")!))"
        XCTAssertEqual(localizer.sameSince(newest, runStart: scan("2024-09-03T10:05:00Z", nil)), earlier)
        XCTAssertEqual(localizer.sameSince(newest, runStart: scan("2024-09-03T10:05:00Z", "2024-09-03")), earlier)
        // The row's own day, at no known time: that day heads the row already.
        XCTAssertNil(localizer.sameSince(newest, runStart: scan("2024-09-05T10:05:00Z", "2024-09-05")))
        XCTAssertNil(localizer.sameSince(newest, runStart: nil))
    }

    @MainActor func testALineToldOnAnotherDayThanItsScanSaysThatDay() {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let packageID = UUID()
        let row = { (words: String, at: String, day: String?) in
            TrackingEvent(id: UUID(), packageID: packageID, stage: .customs, description: words, occurredAt: at, day: day)
        }
        let scan = row("Held at customs", "2024-09-03T12:00:00Z", nil)
        let lines = localizer.relayedWordings(scan, relays: [
            row("New delivery day agreed", "2024-09-08T12:00:00Z", nil),
            // The same notice told earlier too: the newest telling's day.
            row("We need more details", "2024-09-06T12:00:00Z", nil),
            row("We need more details", "2024-09-05T12:00:00Z", nil),
            // Told at no known time, it has a day all the same.
            row("Duties paid", "2024-09-04T00:00:00Z", "2024-09-04"),
            // On the scan's own day the heading says it.
            row("Papers checked", "2024-09-03T12:30:00Z", nil),
            row("Held at customs", "2024-09-02T12:00:00Z", nil),
        ])
        let day = { (day: String) in localizer.shortDate(DateParser.deliveryDate(day)!) }
        XCTAssertEqual(lines, ["New delivery day agreed · \(day("2024-09-08"))", "We need more details · \(day("2024-09-06"))",
                               "Duties paid · \(day("2024-09-04"))", "Papers checked"])
    }

    // As src/lib/scanWording.test.ts.
    @MainActor func testAStepIsNamedOnceOverScansOfOneStageInAnotherLanguage() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        let packageID = UUID()
        func scan(_ stage: TrackingStage, _ words: String = "示例快件已到达示例仓库", language: String? = "zh",
                  template: ScanTemplate? = nil) -> TrackingEvent {
            TrackingEvent(id: UUID(), packageID: packageID, stage: stage, description: words, occurredAt: "2026-10-02T08:00:00Z",
                          template: template, wordingLanguage: language)
        }
        func steps(_ language: AppLanguage, _ events: [TrackingEvent], sentBack: Bool = false) -> [String?] {
            localizer.language = language
            let steps = localizer.stepsAbove(events, sentBack: sentBack)
            return events.map { steps[$0.id] }
        }
        XCTAssertEqual(steps(.fr, [scan(.outForDelivery), scan(.inTransit), scan(.inTransit), scan(.customs), scan(.inTransit)]),
                       ["En livraison", "En transit", nil, "À la douane", "En transit"])
        XCTAssertEqual(steps(.zh, [scan(.outForDelivery), scan(.inTransit)]), [nil, nil])
        // Said again under a line of another kind, and not under one that says it.
        let readable = scan(.inTransit, "Item has been collected", language: nil, template: ScanTemplate(id: "picked_up", language: "en"))
        XCTAssertEqual(steps(.fr, [scan(.inTransit), readable, scan(.inTransit)]), ["En transit", nil, "En transit"])
        XCTAssertEqual(steps(.fr, [scan(.inTransit, "", language: nil), scan(.inTransit)]), [nil, nil])
        XCTAssertEqual(steps(.fr, [scan(.inTransit, "EN TRANSIT", language: "es"), scan(.inTransit)]), [nil, nil])
        // A return is named as the page names it, and a notice in no stage has no step.
        XCTAssertEqual(steps(.de, [scan(.returned)]), [localizer.text("stage.returned")])
        XCTAssertEqual(steps(.de, [scan(.returned)], sentBack: true), [localizer.text("stage.sent_back")])
        XCTAssertEqual(steps(.de, [scan(.pending)]), [nil])

        // Words are foreign only while they show as the carrier wrote them.
        localizer.language = .ptBR
        XCTAssertNil(localizer.foreignWording(scan(.inTransit, "Pacote na sua cidade", language: "pt")))
        localizer.language = .fr
        XCTAssertEqual(localizer.foreignWording(scan(.inTransit)), "zh")
        XCTAssertNil(localizer.foreignWording(scan(.inTransit, "Los Angeles", language: nil)))
        XCTAssertNil(localizer.foreignWording(scan(.pending, "Tracking added", language: "en")))
        let marked = TrackingEvent(id: TrackingEvent.markedID(for: packageID), packageID: packageID, stage: .delivered,
                                   description: "Delivered", occurredAt: "2026-10-02T08:00:00Z", wordingLanguage: "en")
        XCTAssertNil(localizer.foreignWording(marked))

        XCTAssertEqual(StepNameShown.action, "parcel-step-name-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(StepNameShown.action))
    }

    func testCurrentEventIsTheScanTheJournalShowsNotTheLineUnderIt() throws {
        let packageID = UUID()
        let scan = UUID(uuidString: "00000000-0000-4000-8000-000000000001")!
        let line = UUID(uuidString: "FFFFFFFF-0000-4000-8000-000000000001")!
        let event = { (id: UUID, at: String, relayOf: UUID?) in
            """
            {"id": "\(id.uuidString)", "package_id": "\(packageID.uuidString)", "stage": "in_transit",
             "description": "Sorted", "location": null, "occurred_at": "\(at)"\(relayOf.map { ", \"relay_of\": \"\($0.uuidString)\"" } ?? "")}
            """
        }
        let parcel = { (lineAt: String) in
            let json = """
            {"packages": [{
              "id": "\(packageID.uuidString)", "tracking_number": "RELAYTEST0002", "label": "Relayed", "carrier": "la-poste",
              "created_at": "2026-09-01T10:00:00Z", "expected_delivery": null, "last_status_text": null, "last_synced_at": null,
              "sync_status": "ok", "sync_error": null, "tracking_url": null, "dpd_postcode": null, "archived_at": null,
              "notifications_muted": false,
              "tracking_events": [
                \(event(scan, "2026-09-09T14:16:00Z", nil)),
                \(event(line, lineAt, scan))
              ]
            }]}
            """
            return try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        }
        // The line would win the tie on its id, or is a few seconds newer: the scan it sits under is the parcel's step.
        XCTAssertEqual(try parcel("2026-09-09T14:16:00Z").currentEvent?.id, scan)
        XCTAssertEqual(try parcel("2026-09-09T14:16:20Z").currentEvent?.id, scan)
    }

    func testScansOfOneInstantAndStageReadInTheOrderTheirSourceListedThem() throws {
        let packageID = UUID()
        let arrived = UUID(uuidString: "FFFFFFFF-0000-4000-8000-000000000001")!
        let departed = UUID(uuidString: "00000000-0000-4000-8000-000000000001")!
        let unordered = UUID(uuidString: "FFFFFFFF-0000-4000-8000-000000000002")!
        let event = { (id: UUID, tieOrder: Int?) in
            """
            {"id": "\(id.uuidString)", "package_id": "\(packageID.uuidString)", "stage": "in_transit",
             "description": "Sorted", "location": null, "occurred_at": "2026-09-09T14:16:00Z"\(tieOrder.map { ", \"tie_order\": \($0)" } ?? "")}
            """
        }
        let json = """
        {"packages": [{
          "id": "\(packageID.uuidString)", "tracking_number": "TIETEST0001", "label": "Tied", "carrier": "la-poste",
          "created_at": "2026-09-01T10:00:00Z", "expected_delivery": null, "last_status_text": null, "last_synced_at": null,
          "sync_status": "ok", "sync_error": null, "tracking_url": null, "dpd_postcode": null, "archived_at": null,
          "notifications_muted": false,
          "tracking_events": [\(event(unordered, nil)), \(event(arrived, 0)), \(event(departed, 1))]
        }]}
        """
        let parcel = try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        // The ids would put the arrival first; a scan stored before the order goes after those with one.
        XCTAssertEqual(parcel.sortedEvents.map(\.id), [departed, arrived, unordered])
        XCTAssertEqual(parcel.currentEvent?.id, departed)
    }

    func testOneInstantsClearanceAndScanInTransitReadInTheirSourcesOrderOtherStagesByProgress() throws {
        let packageID = UUID()
        let first = UUID(uuidString: "00000000-0000-4000-8000-000000000001")!
        let last = UUID(uuidString: "FFFFFFFF-0000-4000-8000-000000000001")!
        let parcel = { (firstStage: String, lastStage: String, ordered: Bool) throws -> Parcel in
            let event = { (id: UUID, stage: String, tieOrder: Int) in
                """
                {"id": "\(id.uuidString)", "package_id": "\(packageID.uuidString)", "stage": "\(stage)",
                 "description": "Tied", "location": null, "occurred_at": "2026-11-28T19:55:00Z"\(ordered ? ", \"tie_order\": \(tieOrder)" : "")}
                """
            }
            let json = """
            {"packages": [{
              "id": "\(packageID.uuidString)", "tracking_number": "TIETEST0002", "label": "Tied", "carrier": "aliexpress",
              "created_at": "2026-11-20T10:00:00Z", "expected_delivery": null, "last_status_text": null, "last_synced_at": null,
              "sync_status": "ok", "sync_error": null, "tracking_url": null, "dpd_postcode": null, "archived_at": null,
              "notifications_muted": false,
              "tracking_events": [\(event(last, lastStage, 1)), \(event(first, firstStage, 0))]
            }]}
            """
            return try XCTUnwrap(JSONDecoder.deliveryTracker.decode(PackageListResponse.self, from: Data(json.utf8)).packages.first)
        }
        // AliExpress lists "clearance started" (customs), then "clearance complete" (in transit), in one minute.
        XCTAssertEqual(try parcel("customs", "in_transit", true).currentStage, .inTransit)
        // The leg, then the clearance, keeps the clearance last; without the source's order, the clearance stays last.
        XCTAssertEqual(try parcel("in_transit", "customs", true).currentStage, .customs)
        XCTAssertEqual(try parcel("customs", "in_transit", false).currentStage, .customs)
        // FedEx, SXW Express and Spring GDS list an acceptance after the scan in transit; Spring GDS a scan in transit after the round.
        XCTAssertEqual(try parcel("in_transit", "accepted", true).sortedEvents.map(\.id), [first, last])
        XCTAssertEqual(try parcel("in_transit", "accepted", true).currentStage, .inTransit)
        XCTAssertEqual(try parcel("out_for_delivery", "in_transit", true).currentStage, .outForDelivery)
    }

    func testGeneratedRequestModelsEncodeAPIFieldNamesAndEnumValues() throws {
        let packageRequest = CreatePackageRequest(
            trackingNumber: "99.34.123456.99999980",
            carrier: .swissPost,
            trackingURL: "https://service.post.ch/parcel/123"
        )
        let packageJSON = try XCTUnwrap(
            JSONSerialization.jsonObject(
                with: JSONEncoder.deliveryTracker.encode(packageRequest)
            ) as? [String: Any]
        )

        XCTAssertEqual(packageJSON["trackingNumber"] as? String, packageRequest.trackingNumber)
        XCTAssertEqual(packageJSON["carrier"] as? String, "swiss-post")
        XCTAssertEqual(packageJSON["trackingUrl"] as? String, packageRequest.trackingURL)
        XCTAssertNil(packageJSON["trackingURL"])

        let carrierRequest = ChangePackageCarrierRequest(
            carrier: .mondialRelay,
            dpdPostcode: "59650"
        )
        let carrierJSON = try XCTUnwrap(
            JSONSerialization.jsonObject(
                with: JSONEncoder.deliveryTracker.encode(carrierRequest)
            ) as? [String: Any]
        )
        XCTAssertEqual(carrierJSON["carrier"] as? String, "mondial-relay")
        XCTAssertEqual(carrierJSON["dpdPostcode"] as? String, "59650")

        let pushRequest = NativePushDeviceRequest(
            token: "device-token",
            environment: .production,
            locale: .fr,
            deviceName: "iPhone",
            sendTest: true
        )
        let pushJSON = try XCTUnwrap(
            JSONSerialization.jsonObject(
                with: JSONEncoder.deliveryTracker.encode(pushRequest)
            ) as? [String: Any]
        )

        XCTAssertEqual(pushJSON["environment"] as? String, "production")
        XCTAssertEqual(pushJSON["locale"] as? String, "fr")
        XCTAssertEqual(pushJSON["sendTest"] as? Bool, true)
    }

    func testDuplicateErrorDecodesItsExistingParcelLink() throws {
        let packageID = UUID()
        let error = try JSONDecoder.deliveryTracker.decode(
            ErrorResponse.self,
            from: Data("""
            {
              "error": "This tracking number is already in your delivery box",
              "packageId": "\(packageID.uuidString)"
            }
            """.utf8)
        )

        XCTAssertEqual(error.packageID, packageID)
    }

    func testFutureCarrierIdentifierDecodesAndEncodesWithoutAnAppRelease() throws {
        let packageID = UUID()
        let response = try JSONDecoder.deliveryTracker.decode(
            PackageListResponse.self,
            from: Data("""
            {
              "packages": [{
                "id": "\(packageID.uuidString)",
                "tracking_number": "FX12345678",
                "label": "Future parcel",
                "carrier": "future-express",
                "created_at": "2026-09-01T09:00:00Z",
                "sync_status": "waiting",
                "notifications_muted": false,
                "tracking_events": []
              }]
            }
            """.utf8)
        )
        let futureCarrier = try XCTUnwrap(response.packages.first?.carrier)
        XCTAssertEqual(futureCarrier.rawValue, "future-express")
        XCTAssertFalse(CarrierID.allCases.contains(futureCarrier))

        let request = CreatePackageRequest(
            trackingNumber: "FX12345678",
            carrier: futureCarrier
        )
        let object = try XCTUnwrap(
            JSONSerialization.jsonObject(
                with: JSONEncoder.deliveryTracker.encode(request)
            ) as? [String: Any]
        )
        XCTAssertEqual(object["carrier"] as? String, "future-express")
    }

    func testWidgetPrioritizesOutForDeliveryThenKeepsNextUp() {
        let nextUp = widgetParcel(label: "Next up", outForDelivery: false)
        let outForDelivery = widgetParcel(label: "Courier", outForDelivery: true)
        let later = widgetParcel(label: "Later", outForDelivery: false)
        let parcels = DeliveryWidgetSelection.parcels(onTheWay: [nextUp, outForDelivery, later], delivered: [])

        XCTAssertEqual(parcels, [outForDelivery, nextUp, later])
    }

    func testWidgetShowsEveryOutForDeliveryParcelBeforeOtherCandidates() {
        let nextUp = widgetParcel(label: "Next up", outForDelivery: false)
        let first = widgetParcel(label: "Courier one", outForDelivery: true)
        let second = widgetParcel(label: "Courier two", outForDelivery: true)
        let third = widgetParcel(label: "Courier three", outForDelivery: true)
        let parcels = DeliveryWidgetSelection.parcels(onTheWay: [nextUp, first, second, third], delivered: [])

        XCTAssertEqual(parcels, [first, second, third, nextUp])
    }

    /// A delivered parcel comes after those on their way, for a day after it arrived, even when the app has not
    /// published since.
    func testWidgetKeepsADeliveredParcelForADay() {
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let nextUp = widgetParcel(label: "Next up", outForDelivery: false)
        var arrived = widgetParcel(label: "Arrived", outForDelivery: false)
        arrived.deliveredAt = now.addingTimeInterval(-3_600)
        var older = widgetParcel(label: "Older", outForDelivery: false)
        older.deliveredAt = now.addingTimeInterval(-DeliveryWidgetSelection.deliveredFor - 1)
        let parcels = DeliveryWidgetSelection.parcels(onTheWay: [nextUp], delivered: [arrived, older], now: now)

        XCTAssertEqual(parcels, [nextUp, arrived])
        XCTAssertEqual(DeliveryWidgetSelection.listed(parcels, now: now), [nextUp, arrived])
        XCTAssertEqual(DeliveryWidgetSelection.listed(parcels, now: now.addingTimeInterval(DeliveryWidgetSelection.deliveredFor)), [nextUp])
    }

    /// The widget lists every parcel the app publishes, in its order.
    func testWidgetListsEveryPublishedParcelInItsOrder() {
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let courier = widgetParcel(label: "Courier", outForDelivery: true)
        let onTheWay = (0..<15).map { widgetParcel(label: "Parcel \($0)", outForDelivery: false) }
        var arrived = widgetParcel(label: "Arrived", outForDelivery: false)
        arrived.deliveredAt = now.addingTimeInterval(-3_600)
        let parcels = DeliveryWidgetSelection.parcels(onTheWay: onTheWay + [courier], delivered: [arrived], now: now)

        XCTAssertEqual(parcels, [courier] + onTheWay + [arrived])
        let listed = DeliveryWidgetSelection.listed(parcels, now: now)
        XCTAssertEqual(listed, parcels)
        XCTAssertEqual(DeliveryWidgetSelection.listed(parcels, now: now.addingTimeInterval(DeliveryWidgetSelection.deliveredFor)), [courier] + onTheWay)

        XCTAssertEqual(DeliveryWidgetSelection.listed([], now: now), [])
    }

    /// The Parcels widget shows up to one, two or three parcels for a small, medium or large widget as cards, up to twice
    /// as many as passes, and more as rows under the app list's sections. A parcel delivered within the day counts, and
    /// stops counting a day after it arrived.
    func testParcelsWidgetPicksItsDesignByHowManyParcelsItLists() {
        func designs(_ size: DeliveryWidgetList.Size) -> String {
            String((1...8).map { count -> Character in
                switch DeliveryWidgetList.design(of: count, size: size) {
                case .cards: "C"
                case .passes: "P"
                case .sections: "S"
                }
            })
        }
        // The demo's parcels stand only in the gallery, never on a placed widget, and only until there are some.
        XCTAssertTrue(DeliveryWidgetList.showsSample(inGallery: true, parcels: 0))
        XCTAssertFalse(DeliveryWidgetList.showsSample(inGallery: true, parcels: 1))
        XCTAssertFalse(DeliveryWidgetList.showsSample(inGallery: false, parcels: 0))
        // The mark beside a name follows the text a little, then leaves the room to the name.
        XCTAssertEqual([18, 20, 22, 44].map { DeliveryWidgetList.markWidth($0, from: 20) }, [18, 20, 22, 24])

        XCTAssertEqual(DeliveryWidgetList.Size.allCases.map(\.cards), [1, 2, 3])
        XCTAssertEqual(designs(.small), "CPSSSSSS")
        XCTAssertEqual(designs(.medium), "CCPPSSSS")
        XCTAssertEqual(designs(.large), "CCCPPPSS")

        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let onTheWay = (0..<2).map { widgetParcel(label: "Parcel \($0)", outForDelivery: false) }
        var arrived = widgetParcel(label: "Arrived", outForDelivery: false)
        arrived.deliveredAt = now.addingTimeInterval(-3_600)
        let parcels = DeliveryWidgetSelection.parcels(onTheWay: onTheWay, delivered: [arrived], now: now)
        let design = { (date: Date) in DeliveryWidgetList.design(of: DeliveryWidgetSelection.listed(parcels, now: date).count, size: .medium) }
        XCTAssertEqual(design(now), .passes)
        XCTAssertEqual(design(now.addingTimeInterval(DeliveryWidgetSelection.deliveredFor)), .cards)
    }

    /// Under its sections the widget lists the parcels as the app's list does: its sections in its order, each led by its
    /// Next up, then the widgets' order; the cards put the Next up first. A snapshot from an app that published no
    /// sections lists them under none, in the widgets' order.
    func testParcelsWidgetSectionsAreTheAppListsWithItsNextUpFirst() {
        func parcel(_ label: String, _ section: String?, nextUp: Bool = false) -> DeliveryWidgetParcel {
            var parcel = widgetParcel(label: label, outForDelivery: false)
            parcel.section = section
            parcel.nextUp = nextUp
            return parcel
        }
        let today = parcel("Today", "today")
        let coming = parcel("Coming", "active")
        let next = parcel("Next", "today", nextUp: true)
        let arrived = parcel("Arrived", "delivered")
        let stuck = parcel("Stuck", "attention")
        let widgets = [today, coming, next, arrived, stuck]

        let sections = DeliveryWidgetList.sections(widgets)
        XCTAssertEqual(sections.map(\.kind), ["attention", "today", "active", "delivered"])
        XCTAssertEqual(sections.map { $0.parcels.map(\.label) }, [["Stuck"], ["Next", "Today"], ["Coming"], ["Arrived"]])
        XCTAssertEqual(DeliveryWidgetList.cardOrder(widgets).map(\.label), ["Next", "Today", "Coming", "Arrived", "Stuck"])
        XCTAssertEqual(DeliveryWidgetList.sectionKinds, ParcelSectionKind.allCases.map(\.rawValue))

        let unsectioned = [today, parcel("Older app", nil), coming]
        XCTAssertEqual(DeliveryWidgetList.sections(unsectioned), [DeliveryWidgetList.Section(kind: nil, parcels: unsectioned)])
        XCTAssertEqual(DeliveryWidgetList.sections([parcel("Newer app", "someday"), next]).map(\.kind), [nil])
        XCTAssertEqual(DeliveryWidgetList.sections([]), [])
    }

    /// The line that counts the parcels left out follows the last row shown, as they would: in a medium widget, at the
    /// foot of the second column, whichever section they are in. A heading never ends the first column.
    func testParcelsWidgetCountsTheParcelsLeftOutUnderTheColumnTheyWouldFollow() {
        func parcel(_ label: String, _ section: String) -> DeliveryWidgetParcel {
            var parcel = widgetParcel(label: label, outForDelivery: false)
            parcel.section = section
            return parcel
        }
        typealias Line = DeliveryWidgetList.Line
        let stuck = parcel("Stuck", "attention")
        let held = parcel("Held", "attention")
        let today = parcel("Today", "today")
        let coming = (1...4).map { parcel("Coming \($0)", "active") }
        let quiet = DeliveryWidgetList.sections([stuck, today] + coming)
        let busy = DeliveryWidgetList.sections([stuck, held, today] + coming)

        // Six parcels, four shown: the two left out are on their way, under the second column's last rows.
        let six = DeliveryWidgetList.lines(quiet, rows: 4, headings: true)
        XCTAssertEqual(six, [.heading("attention", count: 1), .row(stuck), .heading("today", count: 1), .row(today),
                             .heading("active", count: 4), .row(coming[0]), .row(coming[1]), .more(2)])
        XCTAssertEqual(DeliveryWidgetList.columns(six), [
            [.heading("attention", count: 1), .row(stuck), .heading("today", count: 1), .row(today)],
            [.heading("active", count: 4), .row(coming[0]), .row(coming[1]), .more(2)],
        ])
        // Seven: the first column ends on a row, not on the heading that would lead the second.
        XCTAssertEqual(DeliveryWidgetList.columns(DeliveryWidgetList.lines(busy, rows: 4, headings: true)), [
            [.heading("attention", count: 2), .row(stuck), .row(held)],
            [.heading("today", count: 1), .row(today), .heading("active", count: 4), .row(coming[0]), .more(3)],
        ])
        // Left out from a section none of whose rows shows: still after the last row shown.
        XCTAssertEqual(DeliveryWidgetList.columns(DeliveryWidgetList.lines(quiet, rows: 2, headings: true)), [
            [.heading("attention", count: 1), .row(stuck)],
            [.heading("today", count: 1), .row(today), .more(4)],
        ])
        // Every parcel shown: no line for others. A small widget has no headings.
        XCTAssertEqual(DeliveryWidgetList.lines(quiet, rows: 6, headings: true).last, Line.row(coming[3]))
        XCTAssertEqual(DeliveryWidgetList.lines(quiet, rows: 8, headings: true).filter { if case .more = $0 { true } else { false } }, [])
        XCTAssertEqual(DeliveryWidgetList.lines(busy, rows: 3, headings: false), [.row(stuck), .row(held), .row(today), .more(4)])
        // A single row, at the largest text, takes one column with its heading and the line for the others.
        XCTAssertEqual(DeliveryWidgetList.columns(DeliveryWidgetList.lines(busy, rows: 1, headings: true)), [
            [.heading("attention", count: 2), .row(stuck), .more(6)],
        ])
    }

    /// The Parcels widget shows as many rows as fit, trying the most first: four parcels in a small widget are four rows
    /// where they fit, in smaller type if they must, the days that take two lines last, before three and a line for the
    /// fourth. A large widget's rows keep the usual type.
    func testParcelsWidgetShowsAsManyRowsAsFitBeforeCountingTheOthers() {
        typealias Layout = DeliveryWidgetList.Layout
        func rows(_ layouts: some Collection<Layout>) -> [String] {
            layouts.map { "\($0.rows)\($0.compact ? " smaller" : "")\($0.smallDays ? ", days too" : "")" }
        }

        XCTAssertEqual(rows(DeliveryWidgetList.layouts(count: 2, size: .small)),
                       ["2", "2 smaller", "2 smaller, days too", "1", "1 smaller", "1 smaller, days too"])
        XCTAssertEqual(rows(DeliveryWidgetList.layouts(count: 9, size: .medium).prefix(4)), ["9", "9 smaller", "9 smaller, days too", "8"])
        let large = DeliveryWidgetList.layouts(count: 18, size: .large)
        XCTAssertEqual(large.map(\.rows), Array((1...18).reversed()))
        XCTAssertFalse(large.contains { $0.compact || $0.smallDays })
        // However many parcels are listed, the widget measures a bounded number of layouts.
        for size in DeliveryWidgetList.Size.allCases {
            XCTAssertEqual(DeliveryWidgetList.layouts(count: 1_000, size: size).first, Layout(rows: size.mostRows, compact: false))
        }
    }

    /// Passes show every parcel or none: where they don't all fit, the widget tries rows, the most first, as the sections'
    /// design does, rather than fewer passes and a line for the others; in a medium widget, every parcel down one column
    /// before one is left out. The cards' and the sections' designs try no pass and no single column.
    func testParcelsWidgetTurnsPassesThatDontAllFitIntoRows() {
        func fits(_ design: DeliveryWidgetList.Design, _ count: Int, _ size: DeliveryWidgetList.Size) -> [String] {
            DeliveryWidgetList.fits(design, count: count, size: size).map { fit in
                switch fit {
                case .passes: "passes"
                case let .rows(layout):
                    "\(layout.rows)\(layout.compact ? " smaller" : "")\(layout.smallDays ? ", days too" : "")\(layout.oneColumn ? " in one column" : "")"
                }
            }
        }
        XCTAssertEqual(fits(.passes, 2, .small), ["passes", "2", "2 smaller", "2 smaller, days too", "1", "1 smaller", "1 smaller, days too"])
        XCTAssertEqual(fits(.passes, 3, .medium),
                       ["passes", "3", "3 smaller", "3 smaller, days too", "3 smaller in one column",
                        "2", "2 smaller", "2 smaller, days too", "1", "1 smaller", "1 smaller, days too"])
        XCTAssertEqual(fits(.passes, 6, .large), ["passes", "6", "5", "4", "3", "2", "1"])
        for size in DeliveryWidgetList.Size.allCases {
            for count in 1...8 {
                let design = DeliveryWidgetList.design(of: count, size: size)
                let tried = DeliveryWidgetList.fits(design, count: count, size: size)
                XCTAssertEqual(tried.first == .passes, design == .passes, "\(size) \(count)")
                XCTAssertEqual(tried.filter { $0 == .passes }.count, design == .passes ? 1 : 0, "\(size) \(count)")
                // One column is only a medium widget's passes' last try at every parcel; the rest are the rows' layouts.
                let oneColumn = tried.filter { if case let .rows(layout) = $0 { layout.oneColumn } else { false } }
                XCTAssertEqual(oneColumn, design == .passes && size == .medium
                               ? [.rows(.init(rows: count, compact: true, oneColumn: true))] : [], "\(size) \(count)")
                XCTAssertEqual(Array(tried.dropFirst(design == .passes ? 1 : 0)).filter { !oneColumn.contains($0) },
                               DeliveryWidgetList.layouts(count: count, size: size).map(DeliveryWidgetList.Fit.rows))
            }
        }
    }

    /// A step's time is its clock on its day, and its short weekday and clock from the next, in the reader's language.
    func testAWidgetStepsTimeNamesItsWeekdayFromAnotherDay() throws {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = try XCTUnwrap(TimeZone(identifier: "Europe/Paris"))
        let thursdayEvening = try XCTUnwrap(calendar.date(from: DateComponents(year: 2026, month: 11, day: 12, hour: 21, minute: 40)))
        let thursdayMorning = try XCTUnwrap(calendar.date(from: DateComponents(year: 2026, month: 11, day: 12, hour: 8, minute: 5)))
        let friday = try XCTUnwrap(calendar.date(byAdding: .day, value: 1, to: thursdayMorning))
        let time = { (step: DeliveryWidgetStep, now: Date, language: String) in
            step.time(now: now, locale: Locale(identifier: language), calendar: calendar)
        }

        XCTAssertEqual(time(DeliveryWidgetStep(at: thursdayMorning, text: "Sorted", clock: "08:05"), thursdayEvening, "en"), "08:05")
        let evening = DeliveryWidgetStep(at: thursdayEvening, text: "Sorted", clock: "21:40")
        XCTAssertEqual(["en", "fr", "de", "ru"].map { time(evening, friday, $0) }, ["Thu 21:40", "jeu 21:40", "Do 21:40", "чт 21:40"])
        // A step dated by its day alone names the day; one without the app's clock reads the time in the language.
        XCTAssertEqual(time(DeliveryWidgetStep(at: thursdayMorning, text: "Sorted", clock: ""), friday, "en"), "Thu")
        XCTAssertEqual(time(DeliveryWidgetStep(at: thursdayEvening, text: "Sorted"), thursdayEvening, "fr"), "21:40")
    }

    /// A row names the parcel, or its carrier when the reader gave it no name, and reads its stage then its day.
    func testListWidgetRowNamesTheParcelAndReadsItsStage() {
        let long = "Handmade oak bookshelf with matching side table and drawers"
        var parcel = widgetParcel(label: long, outForDelivery: false)
        XCTAssertEqual(parcel.listName, long)
        XCTAssertEqual(parcel.listLine.status, "Today")
        XCTAssertNil(parcel.listLine.day)

        parcel.stage = DeliveryWidgetStage(status: "In transit", symbol: "shippingbox.fill", tint: ["#22588A", "#9BCBFF"])
        parcel.named = true
        XCTAssertEqual(parcel.listName, long)
        XCTAssertEqual(parcel.listLine.status, "In transit")
        XCTAssertEqual(parcel.listLine.day, "Today")

        parcel.named = false
        XCTAssertEqual(parcel.listName, "Swiss Post")
        // A parcel with no day reads its stage once.
        let undated = DeliveryWidgetParcel(id: UUID(), label: "", carrier: "Swiss Post", trackingNumber: "DEMOLIST0001",
                                           detail: "In transit", isOutForDelivery: false, stage: parcel.stage, named: false)
        XCTAssertEqual(undated.listLine.status, "In transit")
        XCTAssertNil(undated.listLine.day)
    }

    /// A day the app writes to follow a status takes a capital where it opens a line, in each language's own way.
    func testADayOpeningAWidgetLineTakesACapital() {
        XCTAssertEqual("tomorrow".openingLine(in: Locale(identifier: "en")), "Tomorrow")
        XCTAssertEqual("today, 14:00–16:00".openingLine(in: Locale(identifier: "en")), "Today, 14:00–16:00")
        XCTAssertEqual("aujourd’hui".openingLine(in: Locale(identifier: "fr")), "Aujourd’hui")
        XCTAssertEqual("sam 12 sept".openingLine(in: Locale(identifier: "fr")), "Sam 12 sept")
        XCTAssertEqual("завтра".openingLine(in: Locale(identifier: "ru")), "Завтра")
        XCTAssertEqual("明天".openingLine(in: Locale(identifier: "zh-Hans")), "明天")
        XCTAssertEqual("In transit".openingLine(in: Locale(identifier: "en")), "In transit")
        XCTAssertEqual("".openingLine(in: Locale(identifier: "en")), "")
    }

    /// Words too long for a widget's line take two: the hours their own, else as even as the spaces allow. In the
    /// narrowest rows a day takes three.
    func testAWidgetsLongWordsBreakIntoTwoLines() {
        for (words, lines) in [
            ("Expected Wed 30 Dec, 14:00–16:00", ["Expected Wed 30 Dec,\n14:00–16:00", "Expected Wed 30\nDec, 14:00–16:00"]),
            ("Recebida pela transportadora", ["Recebida pela\ntransportadora"]),
            ("Expected by tomorrow", ["Expected\nby tomorrow"]),
            ("预计今天 14:00–16:00送达", ["预计今天\n14:00–16:00送达"]),
            ("预计10月10日周六送达", ["预计10月10日\n周六送达"]),
            ("Angekündigt", []), ("请检查运单号", []), ("", []),
        ] {
            XCTAssertEqual(words.onTwoLines, lines)
        }
        XCTAssertEqual("Ожидается до завтра включительно".onThreeLines, ["Ожидается\nдо завтра\nвключительно"])
        XCTAssertEqual("Expected tomorrow".onThreeLines, [])
    }

    /// On the narrowest small widget at the usual text size, the day an estimate gives, with its hours, shows whole on a
    /// line or two in every language, a fifth smaller where it takes that.
    @MainActor
    func testASmallWidgetHasRoomForEveryDayInEveryLanguage() throws {
        let calendar = Calendar.current
        let now = try XCTUnwrap(calendar.date(from: DateComponents(year: 2026, month: 1, day: 1, hour: 9)))
        let font = UIFont.preferredFont(forTextStyle: .caption1, compatibleWith: UITraitCollection(preferredContentSizeCategory: .large))
        let localizer = Localizer(systemUses24HourTime: { true })
        let id = UUID()
        for language in AppLanguage.allCases {
            localizer.language = language
            for days in 0..<365 {
                let day = try XCTUnwrap(calendar.date(byAdding: .day, value: days, to: now))
                func at(_ hour: Int) -> String {
                    calendar.date(bySettingHour: hour, minute: 0, second: 0, of: day).map { DateParser.isoString($0) } ?? ""
                }
                // The day alone, a window that has begun, and hours.
                for (from, to) in [(nil, at(12).prefix(10)), ("2025-12-31", at(12).prefix(10)), (at(14), at(16)[...])] {
                    var parcel = makeParcel(id: id, events: [event(id, .inTransit, "2025-12-31T08:00:00Z")])
                    parcel.expectedDelivery = String(to)
                    parcel.carrierData = CarrierData(expectedDeliveryFrom: from)
                    let words = try XCTUnwrap(localizer.parcelExpectedDay(parcel, now: now)).openingLine(in: Locale(identifier: language.rawValue))
                    let narrowest = ([words] + words.onTwoLines).map { wording in
                        wording.components(separatedBy: "\n").map { ($0 as NSString).size(withAttributes: [.font: font]).width }.max() ?? 0
                    }.min() ?? 0
                    XCTAssertLessThanOrEqual(narrowest * 0.84, 148 - 2 * 16, "\(language) \(words)")
                }
            }
        }
    }

    /// A large widget's pass writes the stage in its shorter words before it cuts the parcel's name.
    @MainActor
    func testALargeWidgetsPassShortensItsStageBeforeItsName() throws {
        func picture(_ label: String, _ status: String, short: String?) throws -> Data {
            var parcel = widgetParcel(label: label, outForDelivery: false)
            parcel.stage = DeliveryWidgetStage(status: status, symbol: "shippingbox.fill", tint: ["#22588A", "#9BCBFF"], short: short)
            // A pass's room on an iPhone whose large widget is 338 points wide.
            let renderer = ImageRenderer(content: ParcelPassLine(parcel: parcel, ink: .gray).frame(width: 286)
                .environment(\.locale, Locale(identifier: "de")).environment(\.dynamicTypeSize, .large))
            return try XCTUnwrap(renderer.uiImage?.pngData())
        }
        let long = "Beim Paketdienst eingegangen"
        XCTAssertEqual(try picture("Geschenk für Oma und Opa", long, short: "Eingegangen"),
                       try picture("Geschenk für Oma und Opa", "Eingegangen", short: nil))
        // A name with room beside the whole status keeps it.
        XCTAssertEqual(try picture("Buch", long, short: "Eingegangen"), try picture("Buch", long, short: nil))
        XCTAssertNotEqual(try picture("Buch", long, short: "Eingegangen"), try picture("Buch", "Eingegangen", short: nil))
    }

    /// For a widget's line too narrow for all of it, the app also publishes the day without its hours or a window's first
    /// day, at each midnight, and the stage in its shorter words, where they differ.
    @MainActor
    func testTheAppPublishesAWidgetsShorterWords() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        localizer.language = .en
        let calendar = Calendar.current
        let thursday = try XCTUnwrap(DateParser.deliveryDate("2026-11-12"))
        let friday = try XCTUnwrap(calendar.date(byAdding: .day, value: 1, to: thursday))
        let now = try XCTUnwrap(calendar.date(bySettingHour: 9, minute: 0, second: 0, of: thursday))
        func published(_ stage: TrackingStage, from: String?, to: String?) throws -> DeliveryWidgetParcel {
            let id = UUID()
            var parcel = makeParcel(id: id, events: [event(id, stage, DateParser.isoString(now.addingTimeInterval(-3_600)))])
            parcel.expectedDelivery = to
            parcel.carrierData = CarrierData(expectedDeliveryFrom: from)
            return try XCTUnwrap(ParcelStore.nextDeliveries(of: [parcel], localizer: localizer, now: now,
                                                            midnights: DeliveryWidgetDays.midnights(after: now)).first)
        }
        func at(_ hour: Int) throws -> String {
            DateParser.isoString(try XCTUnwrap(calendar.date(bySettingHour: hour, minute: 0, second: 0, of: friday)))
        }

        let hours = try published(.accepted, from: try at(14), to: try at(16))
        XCTAssertEqual(hours.detail, "expected tomorrow, 14:00–16:00")
        XCTAssertEqual(hours.day, "expected tomorrow")
        XCTAssertFalse(hours.isBetweenDays)
        XCTAssertEqual(hours.stage?.status, "Received by carrier")
        XCTAssertEqual(hours.stage?.short, "With carrier")
        XCTAssertEqual(hours.worded(at: friday).detail, "expected today, 14:00–16:00")
        XCTAssertEqual(hours.worded(at: friday).day, "expected today")

        let window = try published(.inTransit, from: "2026-11-13", to: "2026-11-16")
        XCTAssertEqual(window.detail, "expected tomorrow – Mon 16 Nov")
        XCTAssertEqual(window.day, "expected by Mon 16 Nov")
        XCTAssertTrue(window.isBetweenDays)
        XCTAssertNil(window.stage?.short, "The same words")
        // Once the window has begun, the day says all there is.
        XCTAssertEqual(window.worded(at: friday).detail, "expected by Mon 16 Nov")
        XCTAssertNil(window.worded(at: friday).day)

        let day = try published(.accepted, from: nil, to: "2026-11-13")
        XCTAssertEqual(day.detail, "expected tomorrow")
        XCTAssertNil(day.day)
        XCTAssertNil(try published(.accepted, from: nil, to: nil).day)
    }

    /// The widget's last line counts the parcels left out in the form each language gives the count.
    func testListWidgetCountsInEachLanguagesForm() {
        let dictionaries = [
            "en": ["widget.listMore.one": "+{{count}} more", "widget.listMore.many": "+{{count}} more"],
            "de": ["widget.listMore.one": "+{{count}} weiteres", "widget.listMore.many": "+{{count}} weitere"],
            "pl": ["widget.listMore.one": "one {{count}}", "widget.listMore.few": "few {{count}}", "widget.listMore.many": "many {{count}}"],
            "ru": ["widget.listMore.one": "one {{count}}", "widget.listMore.few": "few {{count}}", "widget.listMore.many": "many {{count}}"],
        ]
        let text = { (language: String, count: Int) in
            ExtensionLocalizer(languageCode: language, dictionaries: dictionaries).text("widget.listMore.many", count: count)
        }

        XCTAssertEqual(text("en", 12), "+12 more")
        XCTAssertEqual(text("de", 1), "+1 weiteres")
        XCTAssertEqual(text("de", 2), "+2 weitere")
        XCTAssertEqual([1, 3, 5, 12, 22].map { text("pl", $0) }, ["one 1", "few 3", "many 5", "many 12", "few 22"])
        XCTAssertEqual([1, 21, 3, 11].map { text("ru", $0) }, ["one 1", "one 21", "few 3", "many 11"])
        // A language without the copy reads English.
        XCTAssertEqual(text("it", 4), "+4 more")
    }

    func testPendingEventDoesNotOverrideCarrierProgress() {
        let id = UUID()
        let parcel = makeParcel(
            id: id,
            events: [
                event(id, .inTransit, "2026-08-08T10:00:00Z"),
                event(id, .pending, "2026-08-09T10:00:00Z"),
            ]
        )
        XCTAssertEqual(parcel.currentStage, .inTransit)
        XCTAssertEqual(parcel.currentEvent?.stage, .inTransit)
    }

    func testAnnouncementDoesNotStepAMovingParcelBack() {
        let id = UUID()
        let transit = event(id, .inTransit, "2026-08-08T10:00:00Z")
        let accepted = event(id, .accepted, "2026-08-09T10:00:00Z")
        let notice = event(id, .registered, "2026-08-10T10:00:00Z")
        XCTAssertEqual(makeParcel(id: id, events: [notice, accepted, transit]).currentEvent?.id, transit.id)
        XCTAssertEqual(makeParcel(id: id, events: [notice, accepted]).currentEvent?.id, accepted.id)
        XCTAssertEqual(makeParcel(id: id, events: [notice]).currentEvent?.id, notice.id)
        for stage in [TrackingStage.exception, .returned, .delivered] {
            let before = event(id, stage, "2026-08-09T12:00:00Z")
            XCTAssertEqual(makeParcel(id: id, events: [transit, before, notice]).currentEvent?.id, notice.id)
        }
    }

    func testReturnHoldsWhileTheLaterScansCarryTheParcelBack() {
        let id = UUID()
        let failed = event(id, .failedAttempt, "2026-08-04T10:00:00Z")
        let returned = event(id, .returned, "2026-08-05T10:00:00Z")
        let hub = event(id, .inTransit, "2026-08-06T10:00:00Z")
        let border = event(id, .customs, "2026-08-07T10:00:00Z")
        XCTAssertEqual(makeParcel(id: id, events: [failed, returned, hub]).currentEvent?.id, returned.id)
        XCTAssertEqual(makeParcel(id: id, events: [failed, returned, hub, border]).currentEvent?.id, returned.id)
        let notice = event(id, .accepted, "2026-08-08T10:00:00Z")
        XCTAssertEqual(makeParcel(id: id, events: [failed, returned, hub, notice]).currentEvent?.id, returned.id)
        for stage in [TrackingStage.outForDelivery, .failedAttempt, .exception] {
            let round = event(id, stage, "2026-08-08T10:00:00Z")
            XCTAssertEqual(makeParcel(id: id, events: [failed, returned, hub, round]).currentEvent?.id, round.id)
            let after = event(id, .inTransit, "2026-08-09T10:00:00Z")
            XCTAssertEqual(makeParcel(id: id, events: [failed, returned, hub, round, after]).currentEvent?.id, after.id)
        }
        let label = event(id, .registered, "2026-08-08T10:00:00Z")
        let moved = event(id, .inTransit, "2026-08-09T10:00:00Z")
        XCTAssertEqual(makeParcel(id: id, events: [returned, hub, label, moved]).currentEvent?.id, moved.id)
    }

    func testEventOrderingUsesInstantsAndStableTieBreakers() {
        let id = UUID()
        let accepted = event(id, .accepted, "2026-08-08T10:00:00Z")
        var transit = event(id, .inTransit, "2026-08-08T12:00:00.000+02:00")
        transit.id = UUID(uuidString: "00000000-0000-0000-0000-000000000001")!
        var tied = transit
        tied.id = UUID(uuidString: "00000000-0000-0000-0000-000000000002")!
        let older = event(id, .registered, "2026-08-08T09:59:59.999Z")
        let invalid = event(id, .delivered, "invalid")
        let pending = event(id, .pending, "2026-08-09T10:00:00Z")
        let events = [older, tied, invalid, pending, accepted, transit]
        let expected = [pending, tied, transit, accepted, older, invalid].map(\.id)
        for offset in events.indices {
            let reordered = Array(events[offset...] + events[..<offset])
            let parcel = makeParcel(id: id, events: reordered)
            XCTAssertEqual(parcel.sortedEvents.map(\.id), expected)
            XCTAssertEqual(parcel.currentEvent?.id, tied.id)
        }
    }

    func testCurrentEventHandlesEmptyPendingAndUpdatedHistories() {
        let id = UUID()
        var parcel = makeParcel(id: id)
        XCTAssertNil(parcel.currentEvent)
        let pending = event(id, .pending, "2026-08-09T10:00:00Z")
        parcel.trackingEvents = [pending, event(id, .pending, "2026-08-08T10:00:00Z")]
        XCTAssertEqual(parcel.currentEvent?.id, pending.id)
        let accepted = event(id, .accepted, "2026-08-07T10:00:00Z")
        parcel.trackingEvents.append(accepted)
        XCTAssertEqual(parcel.currentEvent?.id, accepted.id)
        parcel.trackingEvents = [event(id, .delivered, "2026-08-10T10:00:00Z")]
        XCTAssertEqual(parcel.currentStage, .delivered)
    }

    func testCarrierNoticeInNoStageLeavesTheNewestScanInAStageCurrent() {
        // The server stores a scan no rule gives a stage as pending where in transit would step back.
        let id = UUID()
        let notice = event(id, .pending, "2026-08-10T15:08:00Z")
        for stage in [TrackingStage.delivered, .exception, .outForDelivery, .readyForPickup] {
            let scan = event(id, stage, "2026-08-10T14:59:00Z")
            let parcel = makeParcel(id: id, events: [scan, notice])
            // The notice stays in the timeline, newest first.
            XCTAssertEqual(parcel.sortedEvents.first?.id, notice.id)
            XCTAssertEqual(parcel.currentEvent?.id, scan.id)
            XCTAssertEqual(parcel.currentStage, stage)
        }
    }

    func testRepeatedTimestampParsingPreservesFormatsAndInvalidValues() throws {
        let expected = try XCTUnwrap(DateParser.date("2026-08-08T10:00:00Z"))
        for _ in 0..<3 {
            XCTAssertEqual(DateParser.date("2026-08-08T12:00:00.000+02:00"), expected)
            XCTAssertEqual(DateParser.date("2026-08-08T10:00:00.123456Z")!.timeIntervalSince(expected), 0.123456, accuracy: 0.001)
            XCTAssertEqual(DateParser.date("2026-08-08T10:00:00Z"), expected)
            XCTAssertNil(DateParser.date("invalid"))
            XCTAssertNil(DateParser.date(""))
        }
    }

    /// The app reads the usual timestamps itself: to the same instant, to the bit, as Apple's reader, which reads the others.
    func testTimestampsReadAsApplesReaderReadsThem() throws {
        let withFraction = ISO8601DateFormatter()
        withFraction.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        let plain = ISO8601DateFormatter()
        plain.formatOptions = [.withInternetDateTime]
        func apples(_ value: String) -> Date? { withFraction.date(from: value) ?? plain.date(from: value) }
        let device = NSTimeZone.default
        defer { NSTimeZone.default = device }

        let fractions = ["", ".5", ".12", ".123", ".1239", ".123456", ".999999"]
        let zones = ["Z", "+00:00", "-00:00", "+01:00", "+02:00", "-03:30", "+05:45", "+14:00", "-11:00"]
        // Around both clock changes, the ends of a year and of a leap February, wherever the device is.
        let days = ["2025-12-31", "2026-01-01", "2026-03-08", "2026-03-29", "2026-10-25", "2026-11-01", "2028-02-29", "2028-03-01", "2000-02-29", "1969-12-31"]
        for place in ["Europe/Paris", "America/New_York", "Australia/Lord_Howe", "Asia/Kolkata"] {
            NSTimeZone.default = try XCTUnwrap(TimeZone(identifier: place))
            for day in days {
                for (turn, hour) in ["00:00:00", "01:30:00", "02:00:00", "02:30:00", "03:00:00", "23:59:59"].enumerated() {
                    for (index, zone) in zones.enumerated() {
                        let value = "\(day)T\(hour)\(fractions[(index + turn) % fractions.count])\(zone)"
                        let read = try XCTUnwrap(DateParser.plainTimestamp(value), value)
                        XCTAssertEqual(read.timeIntervalSinceReferenceDate, apples(value)?.timeIntervalSinceReferenceDate, value)
                        XCTAssertEqual(DateParser.date(value), read, value)
                    }
                }
            }
        }
        // Left to Apple's reader, which takes some and refuses others.
        for value in ["2026-02-30T10:00:00Z", "2026-12-24T24:00:00Z", "2026-12-24T10:00:00z", " 2026-12-24T10:00:00Z", "2026-12-24T10:00:00Z ",
                      "2026-12-24T10:00:00+0100", "2026-12-24T10:00:00+01", "2026-12-24T10:00:00+25:00", "2026-12-24T10:00:60Z",
                      "2026-13-01T10:00:00Z", "2026-00-10T10:00:00Z", "2026-12-24 10:00:00Z", "2026-12-24T10:00:00", "2026-12-24T10:00:00.",
                      "2026-12-24T10:00:00.Z", "2026-12-24T10:00Z", "2026-12-24", "0026-12-24T10:00:00Z", "２０26-12-24T10:00:00Z"] {
            XCTAssertNil(DateParser.plainTimestamp(value), value)
            XCTAssertEqual(DateParser.date(value), apples(value), value)
        }
    }

    /// A parcel's fields are held by reference, yet it is a value: a copy changed on its own, and equal to one with the
    /// same fields, whichever it was made from.
    func testAChangedCopyOfAParcelLeavesTheOther() throws {
        let id = UUID()
        let parcel = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-02T10:00:00Z")])
        XCTAssertLessThanOrEqual(MemoryLayout<Parcel>.size, MemoryLayout<UnsafeRawPointer>.size)
        var copy = parcel
        copy.label = "Another name"
        copy.trackingEvents.append(event(id, .delivered, "2026-08-03T10:00:00Z"))
        XCTAssertEqual(parcel.label, "Test parcel")
        XCTAssertEqual(parcel.trackingEvents.map(\.stage), [.inTransit])
        XCTAssertEqual(copy.trackingEvents.map(\.stage), [.inTransit, .delivered])
        XCTAssertNotEqual(copy, parcel)
        copy.label = parcel.label
        copy.trackingEvents = parcel.trackingEvents
        XCTAssertEqual(copy, parcel)
        XCTAssertEqual(copy.hashValue, parcel.hashValue)
        let read = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: JSONEncoder.deliveryTracker.encode(parcel))
        XCTAssertEqual(read, parcel)
    }

    /// A read keeps the parcels it left as they were, and the scans of one that changed around them; what it says is the same.
    @MainActor
    func testAReadKeepsTheParcelsItLeftAsTheyWere() throws {
        let ids = (0..<4).map { _ in UUID() }
        let held = ids.prefix(3).map { makeParcel(id: $0, events: [event($0, .inTransit, "2026-08-02T10:00:00Z")]) }
        var read = try JSONDecoder.deliveryTracker.decode([Parcel].self, from: JSONEncoder.deliveryTracker.encode(held))
        read[1].checkedAt = "2026-08-02T12:00:00Z"
        read[2].trackingEvents.append(event(ids[2], .delivered, "2026-08-03T10:00:00Z"))
        read = [makeParcel(id: ids[3])] + read
        func place(_ parcel: Parcel) -> UnsafeRawPointer { unsafeBitCast(parcel, to: UnsafeRawPointer.self) }
        func scans(_ parcel: Parcel) -> UnsafeRawPointer? { parcel.trackingEvents.withUnsafeBytes(\.baseAddress) }
        XCTAssertNotEqual(place(read[1]), place(held[0]))

        let kept = ParcelStore.keeping(held, in: read)
        XCTAssertEqual(kept, read)
        XCTAssertEqual(place(kept[1]), place(held[0]))
        XCTAssertEqual(kept[2].checkedAt, "2026-08-02T12:00:00Z")
        XCTAssertEqual(scans(kept[2]), scans(held[1]))
        XCTAssertEqual(place(kept[3]), place(read[3]))
        XCTAssertTrue(ParcelStore.keeping(held, in: []).isEmpty)
    }

    func testParcelStatusLookupPerformance() {
        let parcels = (0..<30).map { index in
            let id = UUID()
            return makeParcel(id: id, events: (0..<20).map { day in
                event(id, .inTransit, String(format: "2026-08-%02dT%02d:00:00.000Z", day + 1, index % 24))
            })
        }
        measure {
            var count = 0
            // List grouping and card rendering repeatedly inspect each parcel's status.
            for parcel in parcels {
                for _ in 0..<20 {
                    if parcel.currentStage == .inTransit { count += 1 }
                }
            }
            XCTAssertEqual(count, 600)
        }
    }

    func testAttentionRulesMatchWebApp() {
        let now = DateParser.date("2026-08-09T12:00:00Z")!
        let id = UUID()
        let stalled = makeParcel(
            id: id,
            events: [event(id, .inTransit, "2026-08-04T10:00:00Z")]
        )
        XCTAssertEqual(stalled.attention(now: now), .stalled)

        var failed = stalled
        failed.syncStatus = .error
        XCTAssertEqual(failed.attention(now: now), .syncError)
        XCTAssertEqual(failed.notice(now: now), .syncError)
        XCTAssertTrue(failed.updateFailed)
        // A number only the owner can correct still sorts first, but its card does not say the update failed.
        for code in ["carrier:refused_number", "carrier:placeholder_number", "carrier:number_unknown", "carrier:tracking_withheld"] {
            var refused = failed
            refused.syncError = code
            XCTAssertEqual(refused.attention(now: now), .syncError)
            XCTAssertNil(refused.notice(now: now))
            XCTAssertFalse(refused.updateFailed)
        }
        // Marked as delivered by hand, the parcel needs no further update.
        var marked = failed
        marked.markedDeliveredAt = "2026-08-08T10:00:00Z"
        XCTAssertEqual(marked.currentStage, .delivered)
        XCTAssertFalse(marked.updateFailed)

        // A generated track, however old and whatever the latest check (parcelPriority.test.ts).
        let trackID = UUID()
        let moves = (0..<4).map { step in
            TrackingEvent(id: UUID(), packageID: trackID, stage: .inTransit, description: "In transit", location: "Place \(step)",
                          occurredAt: ISO8601DateFormatter().string(from: DateParser.date("2026-07-20T09:00:00Z")!
                              .addingTimeInterval(Double(step) * 86_111)))
        }
        var generated = makeParcel(id: trackID, events: moves)
        XCTAssertEqual(generated.attention(now: now), .generated)
        generated.syncStatus = .error
        XCTAssertEqual(generated.attention(now: now), .generated)
        generated.markedDeliveredAt = "2026-08-08T10:00:00Z"
        XCTAssertNil(generated.attention(now: now), "Its reader has the parcel, by their own word")
        // Two moves at the interval are not yet a track.
        XCTAssertEqual(makeParcel(id: trackID, events: Array(moves.prefix(3))).attention(now: now), .stalled)
        // Nor are the positions a carrier posts on a timer.
        let timed = moves.map { move in
            var position = move
            position.timedPosition = true
            return position
        }
        XCTAssertEqual(makeParcel(id: trackID, events: timed).attention(now: now), .stalled)

        let announcedID = UUID()
        let announced = makeParcel(
            id: announcedID,
            events: [event(announcedID, .pending, "2026-08-01T08:00:00Z")]
        )
        XCTAssertNil(announced.attention(now: now))

        var oldUnannounced = announced
        oldUnannounced.syncStatus = .waiting
        XCTAssertEqual(oldUnannounced.displayStatus.key, "status.waitingFor")
        XCTAssertEqual(oldUnannounced.attention(now: now), .notAnnounced)

        var recentUnannounced = oldUnannounced
        recentUnannounced.createdAt = "2026-08-08T12:01:00Z"
        XCTAssertNil(recentUnannounced.attention(now: now))
    }

    /// As parcelStatus.test.ts: a parcel with no scans names the carrier it waits for, which has not listed the number yet
    /// or could not be reached, without a failed update.
    @MainActor
    func testNamesTheCarrierAParcelWithNoScansWaitsFor() {
        let now = DateParser.date("2026-08-09T12:00:00Z")!
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        let added = makeParcel(id: id, events: [event(id, .pending, "2026-08-09T08:00:00Z")])
        func with(_ status: SyncStatus, _ error: String? = nil) -> Parcel {
            var parcel = added
            parcel.syncStatus = status
            parcel.syncError = error
            return parcel
        }
        for unreached in [with(.waiting), with(.error), with(.error, "carrier:transport")] {
            XCTAssertEqual(unreached.awaitedCarrier, .ups)
            XCTAssertEqual(unreached.displayStatus.key, "status.waitingFor")
            XCTAssertEqual(unreached.displayStatus.tone, .normal)
            XCTAssertEqual(localizer.parcelStatus(unreached), "Waiting for UPS")
            // Not a missed update.
            if unreached.syncStatus == .error { XCTAssertNil(unreached.attention(now: now)) }
            XCTAssertFalse(unreached.updateFailed)
        }
        // Every language names the carrier.
        for language in AppLanguage.allCases {
            localizer.language = language
            XCTAssertTrue(localizer.parcelStatus(with(.error, "carrier:transport")).contains("UPS"), "\(language)")
        }
        localizer.language = .en

        // What only its owner can fix, or a postal service not named yet, keeps its words.
        let input = with(.error, "carrier:input_required")
        XCTAssertNil(input.awaitedCarrier)
        XCTAssertEqual(input.displayStatus.key, "status.failed")
        XCTAssertEqual(input.attention(now: now), .syncError)
        XCTAssertTrue(input.updateFailed)
        var posted = with(.waiting)
        posted.carrier = .internationalPost
        XCTAssertNil(posted.awaitedCarrier)
        XCTAssertEqual(posted.displayStatus.key, "status.unannounced")
        // Its first scan says more.
        var scanned = with(.error, "carrier:transport")
        scanned.trackingEvents.append(event(id, .inTransit, "2026-08-09T10:00:00Z"))
        XCTAssertNil(scanned.awaitedCarrier)
        XCTAssertEqual(scanned.displayStatus.key, "stage.in_transit")
        XCTAssertEqual(scanned.attention(now: now), .syncError)
    }

    /// Two days on, a parcel whose carrier still doesn't know its number says the carrier doesn't know it yet: a number to
    /// check, no failed update, and no carrier waited for.
    @MainActor
    func testANumberItsCarrierHasNotKnownForTwoDaysIsOneToCheck() {
        let now = DateParser.date("2026-08-09T12:00:00Z")!
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        var parcel = makeParcel(id: id, events: [event(id, .pending, "2026-08-07T08:00:00Z")])
        parcel.syncStatus = .error
        parcel.syncError = Parcel.numberUnknown
        XCTAssertEqual(Parcel.numberUnknown, "carrier:number_unknown")
        XCTAssertTrue(parcel.numberToCheck)
        XCTAssertNil(parcel.awaitedCarrier)
        XCTAssertEqual(parcel.displayStatus.key, "status.checkNumber")
        XCTAssertEqual(parcel.displayStatus.tone, .warning)
        XCTAssertEqual(localizer.parcelStatus(parcel), "Check the tracking number")
        XCTAssertNil(parcel.notice(now: now))
        XCTAssertFalse(parcel.updateFailed)
        XCTAssertEqual(localizer.trackingFailureMessage(Parcel.numberUnknown),
                       "The carrier doesn’t know this number yet. A parcel from abroad can take days to show up.")
        // A carrier holding the number but showing no tracking for it says so in words of its own, and asks the owner to
        // check it, choose another carrier or delete the parcel.
        parcel.syncError = Parcel.trackingWithheld
        XCTAssertEqual(Parcel.trackingWithheld, "carrier:tracking_withheld")
        XCTAssertTrue(parcel.stoppedWaiting)
        XCTAssertTrue(parcel.numberToCheck)
        XCTAssertNil(parcel.awaitedCarrier)
        XCTAssertEqual(localizer.parcelStatus(parcel), "Check the tracking number")
        XCTAssertEqual(localizer.trackingFailureMessage(Parcel.trackingWithheld),
                       "The carrier doesn’t show tracking for this number. Check it, choose another carrier or delete the parcel.")
    }

    func testAwaitingHandoverMatchesWebApp() {
        let now = DateParser.date("2026-08-09T12:00:00Z")!
        let id = UUID()
        let labelled = makeParcel(id: id, events: [
            event(id, .pending, "2026-08-07T08:00:00Z"), event(id, .registered, "2026-08-08T12:00:00Z")
        ])
        XCTAssertTrue(labelled.awaitingHandover(now: now))
        // A label reprinted since: the first still counts.
        let reprinted = makeParcel(id: id, events: [event(id, .registered, "2026-08-07T12:00:00Z"), event(id, .registered, "2026-08-09T11:00:00Z")])
        XCTAssertTrue(reprinted.awaitingHandover(now: now))

        XCTAssertFalse(makeParcel(id: id, events: [event(id, .registered, "2026-08-08T12:00:01Z")]).awaitingHandover(now: now))
        XCTAssertFalse(makeParcel(id: id, events: [
            event(id, .registered, "2026-08-05T12:00:00Z"), event(id, .accepted, "2026-08-07T12:00:00Z")
        ]).awaitingHandover(now: now))
        XCTAssertFalse(makeParcel(id: id, events: [event(id, .pending, "2026-08-05T12:00:00Z")]).awaitingHandover(now: now))
        XCTAssertFalse(makeParcel(id: id).awaitingHandover(now: now))
    }

    /// As src/lib/notScanned.test.ts: what a parcel its carrier has only announced says, and when its reader is told to ask
    /// the seller.
    @MainActor func testAParcelOnlyAnnouncedSaysWhatIsKnownOfIt() throws {
        let now = DateParser.date("2026-06-30T10:00:00Z")!
        let id = UUID()
        func parcel(_ scans: [(TrackingStage, Double)], _ change: (inout Parcel) -> Void = { _ in }) -> Parcel {
            var parcel = makeParcel(id: id, events: scans.map {
                event(id, $0.0, ISO8601DateFormatter().string(from: now.addingTimeInterval(-$0.1 * 86_400)))
            })
            change(&parcel)
            return parcel
        }
        XCTAssertNil(parcel([(.registered, 0.9)]).notScannedLine(now: now))
        XCTAssertEqual(parcel([(.registered, 1)]).notScannedLine(now: now), .sender)
        XCTAssertEqual(parcel([(.registered, 30)]).notScannedLine(now: now), .sender)
        for carrier in [CarrierID.gofo, .cttExpress, .posteItaliane] {
            for days in [0, 1, 12] as [Double] {
                XCTAssertEqual(parcel([(.registered, days)]) { $0.carrier = carrier }.notScannedLine(now: now), .flight)
            }
            XCTAssertNil(parcel([(.pending, 3)]) { $0.carrier = carrier }.notScannedLine(now: now))
        }
        XCTAssertNil(parcel([(.registered, 3), (.accepted, 2)]).notScannedLine(now: now))
        XCTAssertNil(parcel([(.registered, 3)]) { $0.writtenAheadBy = .gzyl }.notScannedLine(now: now))

        func quiet(_ parcel: Parcel) -> [Bool] { [parcel.announcedLong(now: now), parcel.goneQuiet(now: now)] }
        XCTAssertEqual(quiet(parcel([(.registered, 20.9)])), [false, false])
        XCTAssertEqual(quiet(parcel([(.pending, 21), (.registered, 21)])), [true, true])
        XCTAssertEqual(quiet(parcel([(.registered, 30), (.registered, 5)])), [false, false], "A word from the carrier since is news")
        XCTAssertEqual(quiet(parcel([(.registered, 30)]) { $0.writtenAheadBy = .gzyl }), [false, false])
        XCTAssertEqual(quiet(parcel([(.registered, 30), (.inTransit, 25)])), [false, true])

        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        for language in AppLanguage.allCases {
            localizer.language = language
            for line in NotScannedLine.allCases {
                let words = localizer.text(line.localizationKey, ["carrier": "GOFO"])
                XCTAssertNotEqual(words, line.localizationKey, language.rawValue)
                XCTAssertFalse(words.contains("{"), language.rawValue)
            }
        }
        let actions = try XCTUnwrap(AnalyticsCatalog.bundled).actions
        XCTAssertEqual(Set(NotScannedShown.values.map(\.action)), ["parcel-not-scanned-shown"])
        XCTAssertEqual(NotScannedShown.mapValues(\.reason), [.sender: "sender", .flight: "flight", .seller: "seller"])
        XCTAssertTrue(actions.contains("parcel-not-scanned-shown"))
    }

    @MainActor func testClockPreferencePersistsAndFormatsDeliveryWindows() throws {
        let suite = "clock-preference-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        let sharedSuite = "\(suite).shared"
        let shared = try XCTUnwrap(UserDefaults(suiteName: sharedSuite))
        defer {
            defaults.removePersistentDomain(forName: suite)
            shared.removePersistentDomain(forName: sharedSuite)
        }
        let localizer = Localizer(defaults: defaults, sharedClockDefaults: shared, systemUses24HourTime: { true })
        let midnight = Date(timeIntervalSince1970: 0)
        let noon = midnight.addingTimeInterval(12 * 3_600)
        let day = "2026-11-12"
        let originalDay = localizer.expectedDelivery(day)
        let window = "\(day) 11:30–15:30"
        let originalWindow = localizer.expectedDelivery(window)

        // Nothing chosen is Automatic, which the App Group holds for the notification service extension.
        XCTAssertEqual(localizer.clock, .automatic)
        XCTAssertTrue(localizer.use24HourTime)
        XCTAssertEqual(shared.string(forKey: DeviceClock.preferenceKey), "auto")
        XCTAssertEqual(localizer.clockTime(midnight, in: .gmt), "00:00")
        XCTAssertTrue(originalWindow.hasSuffix("11:30–15:30"))

        localizer.clock = .twelveHour
        XCTAssertFalse(localizer.use24HourTime)
        XCTAssertEqual(defaults.string(forKey: DeviceClock.preferenceKey), "12")
        XCTAssertEqual(shared.string(forKey: DeviceClock.preferenceKey), "12")
        shared.removeObject(forKey: DeviceClock.preferenceKey)
        let reopened = Localizer(defaults: defaults, sharedClockDefaults: shared, systemUses24HourTime: { true })
        XCTAssertEqual(shared.string(forKey: DeviceClock.preferenceKey), "12")
        XCTAssertEqual(reopened.clock, .twelveHour)
        XCTAssertFalse(reopened.use24HourTime)
        XCTAssertEqual(reopened.clockTime(midnight, in: .gmt), "12:00 AM")
        XCTAssertEqual(reopened.clockTime(noon, in: .gmt), "12:00 PM")
        XCTAssertFalse(reopened.expectedDelivery(window).contains("15:30"))
        XCTAssertTrue(reopened.expectedDelivery("\(day) 23:00–24:00").hasSuffix("–12:00 AM"))
        XCTAssertEqual(reopened.expectedDelivery(day), originalDay)

        reopened.clock = .twentyFourHour
        XCTAssertEqual(defaults.string(forKey: DeviceClock.preferenceKey), "24")
        XCTAssertEqual(shared.string(forKey: DeviceClock.preferenceKey), "24")
        XCTAssertEqual(reopened.clockTime(noon, in: .gmt), "12:00")
    }

    @MainActor func testAutomaticClockAndDistanceFollowTheSystem() throws {
        let suite = "system-units-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        var system24 = false
        var systemUnit = DistanceUnit.miles
        let localizer = Localizer(
            defaults: defaults, systemUses24HourTime: { system24 }, systemDistanceUnit: { systemUnit }
        )

        // Automatic follows a 12-hour, imperial system, then a 24-hour, metric one once the system changes.
        XCTAssertEqual(localizer.clock, .automatic)
        XCTAssertEqual(localizer.distance, .automatic)
        XCTAssertFalse(localizer.use24HourTime)
        XCTAssertEqual(localizer.distanceUnit, .miles)
        system24 = true
        systemUnit = .kilometres
        localizer.systemChanged()
        XCTAssertTrue(localizer.systemUses24HourTime)
        XCTAssertTrue(localizer.use24HourTime)
        XCTAssertEqual(localizer.distanceUnit, .kilometres)

        // A choice beats the system, both ways.
        localizer.clock = .twelveHour
        localizer.distance = .miles
        XCTAssertFalse(localizer.use24HourTime)
        XCTAssertEqual(localizer.distanceUnit, .miles)
        system24 = false
        systemUnit = .miles
        localizer.systemChanged()
        localizer.clock = .twentyFourHour
        localizer.distance = .kilometres
        XCTAssertTrue(localizer.use24HourTime)
        XCTAssertEqual(localizer.distanceUnit, .kilometres)
        XCTAssertFalse(localizer.systemUses24HourTime)
        XCTAssertEqual(localizer.systemDistanceUnit, .miles)

        // The distance persists as auto, km or mi; a missing or unknown one reads as Automatic.
        XCTAssertEqual(defaults.string(forKey: "sdt.native.distanceUnit"), "km")
        localizer.distance = .automatic
        XCTAssertEqual(defaults.string(forKey: "sdt.native.distanceUnit"), "auto")
        XCTAssertEqual(localizer.distanceUnit, .miles)
        localizer.distance = .miles
        XCTAssertEqual(Localizer(defaults: defaults, systemDistanceUnit: { .kilometres }).distanceUnit, .miles)
        defaults.set("furlongs", forKey: "sdt.native.distanceUnit")
        XCTAssertEqual(Localizer(defaults: defaults, systemDistanceUnit: { .kilometres }).distance, .automatic)
        defaults.removeObject(forKey: "sdt.native.distanceUnit")
        defaults.removeObject(forKey: DeviceClock.preferenceKey)
        let fresh = Localizer(defaults: defaults, systemUses24HourTime: { false }, systemDistanceUnit: { .kilometres })
        XCTAssertEqual(fresh.clock, .automatic)
        XCTAssertFalse(fresh.use24HourTime)
        XCTAssertEqual(fresh.distanceUnit, .kilometres)

        // The system's unit: miles in the US and the UK, kilometres elsewhere.
        XCTAssertEqual(DistanceUnit.system(Locale(identifier: "en_US")), .miles)
        XCTAssertEqual(DistanceUnit.system(Locale(identifier: "en_GB")), .miles)
        XCTAssertEqual(DistanceUnit.system(Locale(identifier: "fr_FR")), .kilometres)
    }

    @MainActor func testWeightsFollowTheUSMeasurementSystemOrTheWeightChosen() throws {
        let suite = "system-weights-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        var systemWeight = WeightUnit.pounds
        let localizer = Localizer(defaults: defaults, systemDistanceUnit: { .miles }, systemWeightUnit: { systemWeight })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en

        // Automatic weighs in the system's unit, as it changes; a weight chosen beats it, whatever the distance units.
        XCTAssertEqual(localizer.weight, .automatic)
        XCTAssertEqual(localizer.weight(kilograms: 1.2), "2.6 lb")
        systemWeight = .kilograms
        localizer.systemChanged()
        XCTAssertEqual(localizer.weight(kilograms: 1.2), "1.2 kg")
        localizer.distance = .miles
        XCTAssertEqual(localizer.weightUnit, .kilograms)
        localizer.weight = .pounds
        XCTAssertEqual(localizer.weightUnit, .pounds)
        XCTAssertEqual(localizer.dimensions("40 × 30 × 20 cm"), "15.7 × 11.8 × 7.9 in")
        localizer.distance = .kilometres
        XCTAssertEqual(localizer.weightUnit, .pounds)
        XCTAssertEqual(defaults.string(forKey: "sdt.native.weightUnit"), "lb")
        localizer.weight = .kilograms
        XCTAssertEqual(localizer.dimensions("40 × 30 × 20 cm"), "40 × 30 × 20 cm")
        localizer.weight = .automatic
        localizer.distance = .automatic
        XCTAssertEqual(defaults.string(forKey: "sdt.native.weightUnit"), "auto")
        XCTAssertEqual(WeightPreference(stored: "stone"), .automatic)

        // A reader who chose distance units before weights had their own keeps the weight they brought, saved once.
        for (distance, weight) in [("mi", WeightPreference.pounds), ("km", .kilograms), ("auto", .automatic)] {
            defaults.removeObject(forKey: "sdt.native.weightUnit")
            defaults.set(distance, forKey: "sdt.native.distanceUnit")
            let carried = Localizer(defaults: defaults, systemWeightUnit: { .kilograms })
            XCTAssertEqual(carried.weight, weight)
            XCTAssertEqual(defaults.string(forKey: "sdt.native.weightUnit"), weight.rawValue)
            carried.distance = .automatic
            XCTAssertEqual(Localizer(defaults: defaults, systemWeightUnit: { .kilograms }).weight, weight)
        }

        // Pounds in the United States and Liberia; kilograms in the UK, Myanmar and elsewhere.
        XCTAssertEqual(WeightUnit.system(Locale(identifier: "en_US")), .pounds)
        XCTAssertEqual(WeightUnit.system(Locale(identifier: "es_US")), .pounds)
        XCTAssertEqual(WeightUnit.system(Locale(identifier: "en_LR")), .pounds)
        XCTAssertEqual(WeightUnit.system(Locale(identifier: "en_GB")), .kilograms)
        XCTAssertEqual(WeightUnit.system(Locale(identifier: "my_MM")), .kilograms)
        XCTAssertEqual(WeightUnit.system(Locale(identifier: "en_MM")), .kilograms)
        XCTAssertEqual(WeightUnit.system(Locale(identifier: "fr_FR")), .kilograms)

        // Kilograms to three decimals, pounds to one, or to three under a tenth of a pound, in the language's digits.
        let english = Locale(identifier: "en"), german = Locale(identifier: "de")
        XCTAssertEqual([1.2, 0.35, 0.0123, 8.6].map { WeightUnit.kilograms.format(kilograms: $0, locale: english) },
                       ["1.2 kg", "0.35 kg", "0.012 kg", "8.6 kg"])
        XCTAssertEqual([1.2, 0.35, 0.02, 0.4536, 8.6, 25].map { WeightUnit.pounds.format(kilograms: $0, locale: english) },
                       ["2.6 lb", "0.8 lb", "0.044 lb", "1 lb", "19 lb", "55.1 lb"])
        XCTAssertEqual(WeightUnit.pounds.format(kilograms: 1.2, locale: german), "2,6 lb")
        XCTAssertEqual([AppLanguage.ru, .uk, .zh].map { WeightUnit.kilograms.format(kilograms: 1.2, locale: $0.locale) },
                       ["1,2 кг", "1,2 кг", "1.2 kg"])

        // A carrier's sides in centimetres go to inches with pounds, to one decimal; any other text stays as written.
        XCTAssertEqual(WeightUnit.pounds.dimensions("40 × 30 × 20 cm", locale: english), "15.7 × 11.8 × 7.9 in")
        XCTAssertEqual(WeightUnit.pounds.dimensions(" 40 x 30.5 cm ", locale: english), "15.7 × 12 in")
        XCTAssertEqual(WeightUnit.pounds.dimensions("25.4 X 2.54 X 0.5 CM", locale: german), "10 × 1 × 0,2 in")
        XCTAssertEqual(WeightUnit.kilograms.dimensions(" 40 × 30 × 20 cm ", locale: english), "40 × 30 × 20 cm")
        for text in ["12 × 9 × 4 in", "40 × 30 cm × 20", "40 cm", "Large box", "40 × 30 × 20 × 10 cm"] {
            XCTAssertEqual(WeightUnit.pounds.dimensions(text, locale: english), text)
        }
        systemWeight = .pounds
        localizer.systemChanged()
        XCTAssertEqual(localizer.dimensions("30 × 20 × 10 cm"), "11.8 × 7.9 × 3.9 in")
    }

    func testACarrierPickedByHandThatRefusesTheNumberStaysShownWhileAnotherOnesNewsFillsIt() {
        var parcel = makeParcel(trackingNumber: "LP00123456789012")
        parcel.carrier = .inpost
        parcel.carrierData = CarrierData(activeTrackingCarrier: .aliexpress,
                                         routing: CarrierDataRouting(servedElsewhere: CarrierServedElsewhere(picked: .inpost, carrier: .aliexpress)))
        XCTAssertEqual(parcel.servedElsewhere, .aliexpress)
        // The reader's carrier stays the one shown, with no handover to the one that has news, as on the web.
        XCTAssertNil(parcel.trackingSource)
        XCTAssertEqual(parcel.activeTrackingCarrier, .inpost)
        XCTAssertEqual(parcel.displayedCarrier, .inpost)
        XCTAssertNil(parcel.deliveringCarrier)
        // Filed back under the carrier that has news, the note no longer applies.
        parcel.carrier = .aliexpress
        XCTAssertNil(parcel.servedElsewhere)
        XCTAssertEqual(parcel.activeTrackingCarrier, .aliexpress)
        // Without the routing note, the carrier that follows it now is the one shown, as before.
        parcel.carrier = .inpost
        parcel.carrierData?.routing = nil
        XCTAssertNil(parcel.servedElsewhere)
        XCTAssertEqual(parcel.activeTrackingCarrier, .aliexpress)
    }

    /// As src/lib/carriers.test.ts.
    @MainActor func testWrittenDeliveryMatchesWebApp() throws {
        let id = UUID()
        let step = { (stage: TrackingStage) in PlannedTrackingEvent(description: "", stage: stage, occurredAt: "2026-08-08T12:00:00Z") }
        var label = makeParcel(id: id, events: [event(id, .registered, "2026-08-01T12:00:00Z")])
        label.carrier = .xingheFreight
        label.writtenAheadBy = .xingheFreight
        label.writtenAheadEvents = [step(.inTransit), step(.delivered)]
        // The carrier's site shows a delivery it wrote in advance, and no scan says the parcel arrived.
        XCTAssertTrue(label.writtenDelivery)
        XCTAssertFalse(label.scheduledDelivery)
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        // They are estimates, and the seller is who to ask: Xinghe Freight has no help page to link here, JETSPEED one.
        let catalog = try CarrierCatalog.bundled(helpPages: [.xingheFreight: nil, .jetspeed: "https://www.jetspeed-express.com/cms/c/contactus"])
        let unlinked = catalog.estimatesNote(.xingheFreight, localizer: localizer)
        XCTAssertEqual(String(unlinked.characters),
                       "Xinghe Freight shows estimates rather than real scans. If you have any questions, contact the seller.")
        XCTAssertTrue(unlinked.runs.allSatisfy { $0.link == nil })
        // A carrier with a help page is named a second time, as a link to it.
        let linked = catalog.estimatesNote(.jetspeed, localizer: localizer)
        XCTAssertEqual(String(linked.characters),
                       "JETSPEED shows estimates rather than real scans. If you have any questions, contact the seller or JETSPEED.")
        let links = linked.runs.compactMap { run in run.link.map { (String(linked[run.range].characters), $0.absoluteString) } }
        XCTAssertEqual(links.map(\.0), ["JETSPEED"])
        XCTAssertEqual(links.map(\.1), ["https://www.jetspeed-express.com/cms/c/contactus"])
        // Steps written in advance short of the delivery, or a carrier that writes nothing ahead: nothing to say.
        var short = label
        short.writtenAheadEvents = [step(.inTransit)]
        XCTAssertFalse(short.writtenDelivery)
        var plain = label
        plain.writtenAheadBy = nil
        XCTAssertFalse(plain.writtenDelivery)
        // A scan that says the parcel arrived or went back.
        for stage in [TrackingStage.delivered, .returned] {
            var scanned = label
            scanned.trackingEvents = [event(id, stage, "2026-08-09T12:00:00Z")]
            XCTAssertFalse(scanned.writtenDelivery)
        }
    }

    func testScheduledDeliveryMatchesWebApp() {
        let id = UUID()
        var delivered = makeParcel(id: id, events: [event(id, .delivered, "2026-08-08T12:00:00Z")])
        XCTAssertFalse(delivered.scheduledDelivery)
        delivered.carrier = .gzyl
        XCTAssertTrue(delivered.scheduledDelivery)
        delivered.carrier = .xingheFreight
        XCTAssertTrue(delivered.scheduledDelivery)
        // A carrier it was handed to delivers for real.
        delivered.carrierData = CarrierData(deliveryCarrier: .dpdDe, deliveryTrackingNumber: "01234567890123")
        XCTAssertFalse(delivered.scheduledDelivery)
        // One that lists it only as announced, without a scan of its own, has not taken it: the delivered step is still
        // the schedule's.
        delivered.carrierData?.deliveryAnnounced = true
        XCTAssertTrue(delivered.scheduledDelivery)
        // Delivered, it waits for no partner: the line names who delivers, as on the web.
        XCTAssertEqual(delivered.deliveryLineKey, "parcel.deliveryCarrier")
        var returned = makeParcel(id: id, events: [event(id, .returned, "2026-08-08T12:00:00Z")])
        returned.carrier = .gzyl
        returned.carrierData = delivered.carrierData
        XCTAssertEqual(returned.deliveryLineKey, "parcel.deliveryCarrier")
        // On its way, it is still only announced there.
        var moving = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-08T12:00:00Z")])
        moving.carrier = .gzyl
        moving.carrierData = delivered.carrierData
        XCTAssertEqual(moving.deliveryLineKey, "parcel.deliveryAnnounced")
        XCTAssertFalse(moving.scheduledDelivery)
    }

    // As src/components/TrackingJournal.test.tsx: a carrier that writes its route ahead gets the line even with no step to list.
    func testACarrierThatWritesItsRouteAheadGetsThePredictionsLineAloneUntilItNamesAStep() {
        let now = DateParser.date("2026-08-20T00:00:00Z")!
        var parcel = makeParcel()
        parcel.carrier = .gzyl
        XCTAssertNil(parcel.predictedLine(now: now))
        parcel.writtenAheadBy = .gzyl
        XCTAssertEqual(parcel.predictedLine(now: now), .note)
        // A "Delivered" the carrier wrote in advance, before any real scan, is no scan: the parcel is not delivered.
        let delivered = PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: "2026-08-09T07:00:00Z")
        parcel.writtenAheadEvents = [delivered]
        XCTAssertEqual(parcel.predictedLine(now: now), .steps([delivered]))
        XCTAssertNil(parcel.currentEvent)
        XCTAssertNotEqual(parcel.currentStage, .delivered)
        XCTAssertFalse(parcel.scheduledDelivery)
        // A planned step whose time has passed is no longer listed, and the line stands alone again.
        parcel.writtenAheadEvents = nil
        parcel.plannedEvents = [PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: "2026-08-19T07:00:00Z")]
        XCTAssertEqual(parcel.predictedLine(now: now), .note)
    }

    // As src/components/CarrierOutage.test.tsx: the carrier's site down, as the API serves it, until the parcel ends.
    func testACarrierOutageIsShownUntilTheParcelIsDeliveredOrReturned() throws {
        let id = UUID()
        let row = """
        {"id":"\(id.uuidString)","tracking_number":"TESTCP00001","label":"","carrier":"colis-prive","created_at":"2026-11-17T12:00:00Z","notifications_muted":false,
         "sync_status":"error","sync_error":"carrier:transport","carrier_outage":{"carrier":"colis-prive","since":"2026-11-19T12:20:41Z",
         "tracking_url":"https://colisprive.com/moncolis/pages/DetailColis.aspx?numColis=TESTCP00001&lang=fr"}}
        """
        var parcel = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data(row.utf8))
        XCTAssertEqual(parcel.shownCarrierTrouble, CarrierTrouble(carrier: .colisPrive,
            trackingURL: "https://colisprive.com/moncolis/pages/DetailColis.aspx?numColis=TESTCP00001&lang=fr", refused: false))
        parcel.trackingEvents = [event(id, .inTransit, "2026-11-18T08:00:00Z")]
        XCTAssertNotNil(parcel.shownCarrierTrouble)
        for stage in [TrackingStage.delivered, .returned] {
            var ended = parcel
            ended.trackingEvents.append(event(id, stage, "2026-11-19T10:00:00Z"))
            XCTAssertNil(ended.shownCarrierTrouble)
        }
        // None served: none shown, the failed update stays.
        parcel.carrierOutage = nil
        XCTAssertNil(parcel.shownCarrierTrouble)
        XCTAssertTrue(parcel.updateFailed)
    }

    // As src/components/CarrierOutage.test.tsx: a carrier that refuses every check, unless its site is down.
    @MainActor func testACarrierThatRefusesEveryCheckIsNamedWhereItsOutageWouldBe() throws {
        let id = UUID()
        let row = """
        {"id":"\(id.uuidString)","tracking_number":"00000000001","label":"","carrier":"speedy","created_at":"2026-11-17T12:00:00Z","notifications_muted":false,
         "sync_status":"error","sync_error":"carrier:challenge","carrier_refusal":{"carrier":"speedy","since":"2026-11-19T12:20:41Z",
         "tracking_url":"https://www.speedy.bg/en/track-shipment?shipmentNumber=00000000001"}}
        """
        var parcel = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data(row.utf8))
        let trouble = try XCTUnwrap(parcel.shownCarrierTrouble)
        XCTAssertEqual(trouble, CarrierTrouble(carrier: .speedy,
            trackingURL: "https://www.speedy.bg/en/track-shipment?shipmentNumber=00000000001", refused: true))
        let localizer = Localizer()
        localizer.language = .en
        XCTAssertEqual(trouble.flag("Speedy", localizer: localizer), "Can’t check Speedy right now")
        XCTAssertEqual(trouble.note("Speedy", localizer: localizer), "Speedy isn’t answering Peek right now.")
        XCTAssertEqual(CarrierRefusalShown.action, "carrier-refusal-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(CarrierRefusalShown.action))
        // Its page is linked there, and not under the number too.
        let links = CarrierCatalog.shared.trackingLinks(for: parcel, language: .en)
        XCTAssertEqual(links.map(\.carrier), [.speedy])
        XCTAssertTrue(parcel.linksBesideTrouble(links).isEmpty)
        parcel.carrierRefusal?.trackingURL = nil
        XCTAssertEqual(parcel.linksBesideTrouble(links).count, 1)

        parcel.carrierOutage = CarrierOutage(carrier: .speedy, since: "2026-11-19T12:20:41Z", trackingURL: "https://www.speedy.bg")
        XCTAssertEqual(parcel.shownCarrierTrouble?.refused, false)
        XCTAssertEqual(parcel.linksBesideTrouble(links).count, 1)
        parcel.carrierOutage = nil
        parcel.trackingEvents = [event(id, .delivered, "2026-11-19T10:00:00Z")]
        XCTAssertNil(parcel.shownCarrierTrouble)
    }

    // As src/components/TrackingJournal.test.tsx: the steps planned and those written ahead are one list behind the line.
    @MainActor func testThePredictionsLineListsThePlannedAndWrittenStepsTogetherNewestFirst() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let calendar = Calendar.current
        let now = try XCTUnwrap(calendar.date(from: DateComponents(year: 2026, month: 11, day: 12, hour: 12)))
        func at(month: Int, day: Int, hour: Int) throws -> String {
            DateParser.isoString(try XCTUnwrap(calendar.date(from: DateComponents(year: 2026, month: month, day: day, hour: hour))))
        }
        let id = UUID()
        let ahead = PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: try at(month: 11, day: 16, hour: 9))
        let gone = PlannedTrackingEvent(description: "Out for delivery", stage: .outForDelivery, occurredAt: try at(month: 11, day: 11, hour: 8))
        let departed = PlannedTrackingEvent(description: "Departed the origin facility", stage: .inTransit,
                                            location: "Guangzhou, China", occurredAt: try at(month: 11, day: 2, hour: 1))
        let arrived = PlannedTrackingEvent(description: "Arrived at the destination hub", stage: .inTransit,
                                           occurredAt: try at(month: 11, day: 9, hour: 6), day: "2026-11-09")
        var parcel = makeParcel(id: id, events: [event(id, .registered, "2026-11-01T10:00:00Z")])
        parcel.carrier = .gzyl
        parcel.plannedEvents = [gone, ahead]
        // The written steps count without the carrier named beside them.
        parcel.writtenAheadEvents = [departed, arrived]
        XCTAssertEqual(parcel.predictedLine(now: now), .steps([ahead, arrived, departed]))
        XCTAssertEqual(localizer.predictedDate(ahead, now: now), "Predicted for Mon 16 Nov, 09:00")
        // Once its time has passed, a step reads as written in advance.
        XCTAssertEqual(localizer.predictedDate(arrived, now: now), "Written in advance for Mon 9 Nov")
        XCTAssertEqual(localizer.predictedDate(gone, now: now), "Written in advance for yesterday, 08:00")
        XCTAssertEqual(localizer.predictedDate(PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: "soon"), now: now), "")
        // They are no scans: they count as no update and move the parcel nowhere.
        XCTAssertEqual(parcel.journalEntries.count, 1)
        XCTAssertEqual(parcel.currentStage, .registered)
        XCTAssertEqual(localizer.text("timeline.predicted.note"), "Other sites may show more steps, but they’re only predictions.")
        XCTAssertEqual(localizer.text("timeline.writtenAhead.note", ["carrier": "GZYL"]),
                       "GZYL’s schedule, not real scans.")
        XCTAssertEqual(localizer.text("timeline.predicted.show"), "Show them")
        XCTAssertEqual(localizer.text("timeline.predicted.hide"), "Hide them")
    }

    // As src/peek/ParcelPage.test.tsx: a flag that went quiet names the day of its current scan, or of a later notice.
    @MainActor func testTheStaleFlagNamesTheDayOfTheCurrentScan() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let now = DateParser.date("2026-11-21T12:00:00Z")!
        let id = UUID()
        let parcel = makeParcel(id: id, events: [event(id, .accepted, "2026-10-09T12:00:00Z"), event(id, .inTransit, "2026-10-12T12:00:00Z")])
        XCTAssertEqual(parcel.notice(now: now), .stalled)
        XCTAssertEqual(ParcelAttention.stalled.text(for: parcel, localizer, now: now), "No tracking update since Mon 12 Oct")
        // A notice its carrier dated after the scan is the latest update; the headline stays the scan's.
        var told = parcel
        let notice = event(id, .inTransit, "2026-11-16T12:00:00Z")
        told.trackingEvents.append(notice)
        told.latestNotice = notice.id
        told.trackingEvents[2].relayOf = parcel.trackingEvents[1].id
        XCTAssertEqual(told.notice(now: now), .stalled)
        XCTAssertEqual(ParcelAttention.stalled.text(for: told, localizer, now: now), "No tracking update since Mon 16 Nov")
        XCTAssertNil(told.attention(now: DateParser.date("2026-11-18T12:00:00Z")!))
        XCTAssertEqual(told.currentEvent?.id, parcel.trackingEvents[1].id)
        // Its year when it is another year's and more than 31 days back.
        let lastYear = makeParcel(id: id, events: [event(id, .inTransit, "2025-12-29T12:00:00Z")])
        XCTAssertEqual(ParcelAttention.stalled.text(for: lastYear, localizer, now: now), "No tracking update since Mon 29 Dec 2025")
        // Not when the scan was a few days before New Year.
        let newYear = DateParser.date("2026-01-04T12:00:00Z")!
        XCTAssertEqual(ParcelAttention.stalled.text(for: lastYear, localizer, now: newYear), "No tracking update since Mon 29 Dec")
        localizer.language = .fr
        XCTAssertEqual(ParcelAttention.stalled.text(for: parcel, localizer, now: now), "Aucune mise à jour depuis le lun 12 oct")
        // Other flags keep their words; so does a quiet one with no scan to date it.
        localizer.language = .en
        XCTAssertEqual(ParcelAttention.customs.text(for: parcel, localizer, now: now), localizer.text("attention.customs"))
        XCTAssertEqual(ParcelAttention.stalled.text(for: makeParcel(), localizer, now: now), localizer.text("attention.stalled"))
    }

    // As src/peek/ParcelPage.test.tsx: after three weeks without a scan, the quiet note says to ask the seller.
    @MainActor func testTheQuietNoteSaysToAskTheSellerOnceThreeWeeksPass() {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        let parcel = makeParcel(id: id, events: [event(id, .inTransit, "2026-10-31T12:00:00Z")])
        let scanned = DateParser.date("2026-10-31T12:00:00Z")!
        XCTAssertEqual(parcel.quietNoteKey(now: scanned.addingTimeInterval(21 * 86_400 - 60)), "link.quiet")
        XCTAssertEqual(parcel.quietNoteKey(now: scanned.addingTimeInterval(21 * 86_400)), "link.quietLong")
        XCTAssertEqual(parcel.quietNoteKey(now: scanned.addingTimeInterval(40 * 86_400)), "link.quietLong")
        XCTAssertEqual(localizer.text(parcel.quietNoteKey(now: scanned.addingTimeInterval(30 * 86_400)), ["carrier": "DHL"]),
                       "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.")
        XCTAssertEqual(makeParcel().quietNoteKey(now: scanned), "link.quiet")
    }

    // As src/peek/ParcelPage.test.tsx: a parcel still on the van past its round gets only its carrier's support.
    @MainActor func testAParcelOutForDeliveryPastItsRoundIsPointedToItsCarriersSupport() {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        XCTAssertTrue(makeParcel(id: id, events: [event(id, .inTransit, "2026-10-31T08:00:00Z"),
                                                  event(id, .outForDelivery, "2026-10-31T12:00:00Z")]).quietOnRound)
        XCTAssertFalse(makeParcel(id: id, events: [event(id, .inTransit, "2026-10-31T12:00:00Z")]).quietOnRound)
        XCTAssertEqual(localizer.text("link.quietRound", ["carrier": "DHL"]), "Questions? Contact DHL support.")
    }

    // As src/lib/stages.test.ts: a problem row an earlier check dated after the return scan.
    func testAReturnTheServerHoldsStaysOverAProblemRowAndTheTripAfterIt() {
        let id = UUID()
        let failed = event(id, .failedAttempt, "2026-06-04T08:00:00Z")
        let returned = event(id, .returned, "2026-06-05T08:00:00Z")
        let problem = event(id, .exception, "2026-06-05T13:00:00Z")
        let hub = event(id, .inTransit, "2026-06-07T08:00:00Z")
        func held(_ events: [TrackingEvent]) -> Parcel {
            var parcel = makeParcel(id: id, events: events)
            parcel.carrierData = CarrierData(returnHeld: true)
            return parcel
        }
        XCTAssertEqual(held([failed, returned, problem]).currentEvent?.id, returned.id)
        XCTAssertEqual(held([failed, returned, problem, hub]).currentEvent?.id, returned.id)
        XCTAssertTrue(held([failed, returned, problem, hub]).heldReturn)
        // Without the hold, the problem row ends the return.
        XCTAssertEqual(makeParcel(id: id, events: [failed, returned, problem, hub]).currentEvent?.id, hub.id)
        // A delivery round after the return is news of its own, held or not.
        let round = event(id, .outForDelivery, "2026-06-08T08:00:00Z")
        XCTAssertEqual(held([failed, returned, problem, hub, round]).currentEvent?.id, round.id)
        // A hold with no return among the rows reads them as they are.
        XCTAssertEqual(held([failed, hub]).currentEvent?.id, hub.id)
    }

    /// Which scan is a parcel's current one, as the web (src/lib/currentScan.cases.test.ts) and Android read it
    /// (shared/current-scan-cases.json): a scan on the way within the hour after a delivery leaves the delivery current.
    func testTheCurrentScanIsTheWebsAndAndroids() throws {
        struct Case: Decodable { let name: String; let scans: [[String]]; let current: [String] }
        struct Cases: Decodable { let cases: [Case] }
        let url = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "CurrentScanCases", withExtension: "json"))
        let cases = try JSONDecoder().decode(Cases.self, from: Data(contentsOf: url)).cases
        XCTAssertFalse(cases.isEmpty)
        for test in cases {
            let id = UUID()
            let events = try test.scans.map { scan in
                event(id, try XCTUnwrap(TrackingStage(rawValue: scan[0]), test.name), scan[1])
            }
            let current = makeParcel(id: id, events: events).currentScan
            XCTAssertEqual([current?.stage.rawValue ?? "", current?.occurredAt ?? ""], test.current, test.name)
        }
    }

    func testHeldReturnMatchesWebApp() {
        let id = UUID()
        // Returned, then carried back: held while the server says so.
        var returned = makeParcel(id: id, events: [event(id, .returned, "2026-08-08T12:00:00Z"), event(id, .inTransit, "2026-08-09T12:00:00Z")])
        XCTAssertEqual(returned.currentStage, .returned)
        XCTAssertFalse(returned.heldReturn)
        returned.carrierData = CarrierData(returnHeld: true)
        XCTAssertTrue(returned.heldReturn)
        // A delivery round after the return ends it, whatever the flag still says.
        var round = makeParcel(id: id, events: [event(id, .returned, "2026-08-08T12:00:00Z"), event(id, .outForDelivery, "2026-08-09T12:00:00Z")])
        round.carrierData = CarrierData(returnHeld: true)
        XCTAssertFalse(round.heldReturn)
    }

    // The list's orders against the web's (src/lib/parcelView.test.ts) and Android's (ParcelSortTests), with their parcels.
    func testTheOrdersAreTheWebsWithoutPriority() {
        XCTAssertEqual(ParcelSort.allCases.map(\.rawValue), ["updated", "newest", "eta", "carrier"])
        XCTAssertEqual(ParcelSort.standard, .eta)
    }

    func testOfTwoDueTheSameDayTheOneThatMovedLastComesFirst() {
        // "alpha" comes first by name, "zulu" moved last; "date" moved last of all but has no expected day.
        let alpha = sortParcel("alpha", moved: "2026-08-02T09:00:00Z", expected: "2026-08-08")
        let zulu = sortParcel("zulu", moved: "2026-08-04T09:00:00Z", expected: "2026-08-08 13:00–15:00")
        let soon = sortParcel("soon", moved: "2026-08-01T09:00:00Z", expected: "2026-08-06")
        let undated = sortParcel("date", moved: "2026-08-05T09:00:00Z", expected: nil)
        let now = ISO8601DateFormatter().date(from: "2026-08-05T12:00:00Z")!

        let listed = ParcelOrganizer.visible([undated, alpha, zulu, soon], query: "", status: .all, carrier: nil, sort: .eta, now: now)
        XCTAssertEqual(listed.map(\.label), ["soon", "zulu", "alpha", "date"])
    }

    func testADayThatHasPassedSortsAsNoneThoughItsCarrierStillNamesIt() throws {
        let now = ISO8601DateFormatter().date(from: "2026-08-05T12:00:00Z")!
        let passed = sortParcel("passed", moved: "2026-08-01T09:00:00Z", expected: "2026-08-03")
        let undated = sortParcel("undated", moved: "2026-08-02T09:00:00Z", expected: nil)
        let due = sortParcel("due", moved: "2026-08-01T09:00:00Z", expected: "2026-08-07")

        let listed = ParcelOrganizer.visible([passed, undated, due], query: "", status: .all, carrier: nil, sort: .eta, now: now)
        XCTAssertEqual(listed.map(\.label), ["due", "undated", "passed"])
    }

    /// An estimate given as an hour sorts, and is Next up, by the day it falls on here, whichever day its carrier wrote.
    func testTheDayAParcelSortsByIsTheReaders() throws {
        let now = ISO8601DateFormatter().date(from: "2026-08-05T12:00:00Z")!
        let today = Calendar.current.startOfDay(for: now)
        func written(_ hours: Double, east: Int) throws -> String {
            let formatter = ISO8601DateFormatter()
            formatter.timeZone = try XCTUnwrap(TimeZone(secondsFromGMT: east * 3_600))
            return formatter.string(from: today.addingTimeInterval(hours * 3_600))
        }
        // Ten this evening is tomorrow on a clock far to the east, and two tomorrow morning still today far to the west.
        let tonight = sortParcel("tonight", moved: "2026-08-04T07:00:00Z", expected: try written(22, east: 14))
        let early = sortParcel("early", moved: "2026-08-04T09:00:00Z", expected: try written(26, east: -12))
        XCTAssertEqual([tonight, early].map(\.expectedDayKey), [ParcelOrganizer.dayKey(today.addingTimeInterval(36 * 3_600)), ParcelOrganizer.dayKey(now)])
        XCTAssertEqual(ParcelOrganizer.sorted([early, tonight], by: .eta, now: now).map(\.label), ["tonight", "early"])
        XCTAssertEqual(ParcelOrganizer.nextDelivery(from: [early, tonight], now: now)?.label, "tonight")
        // Days without an hour are the same day everywhere.
        let dated = [sortParcel("tomorrow", moved: "2026-08-04T09:00:00Z", expected: ParcelOrganizer.dayKey(today.addingTimeInterval(36 * 3_600))),
                     sortParcel("today", moved: "2026-08-04T07:00:00Z", expected: ParcelOrganizer.dayKey(now))]
        XCTAssertEqual(ParcelOrganizer.sorted(dated, by: .eta, now: now).map(\.label), ["today", "tomorrow"])
        XCTAssertEqual(ParcelOrganizer.nextDelivery(from: dated, now: now)?.label, "today")
    }

    func testArrivingTodayAsAFilterKeepsWhatIsOnTodaysRound() throws {
        let now = ISO8601DateFormatter().date(from: "2026-08-05T12:00:00Z")!
        var out = sortParcel("out", moved: "2026-08-05T06:00:00Z", expected: "2026-08-07")
        out.trackingEvents[0].stage = .outForDelivery
        out.deliveryRoundEndsAt = "2026-08-05T22:00:00Z"
        var over = out
        over.deliveryRoundEndsAt = "2026-08-04T22:00:00Z"
        let due = sortParcel("due", moved: "2026-08-04T09:00:00Z", expected: "2026-08-05")

        func today(_ parcels: [Parcel]) -> [String] {
            ParcelOrganizer.visible(parcels, query: "", status: .today, carrier: nil, sort: .eta, now: now).map(\.label)
        }
        XCTAssertEqual(Set(today([out, due])), ["out", "due"], "The filter keeps what the list has under Arriving today")
        XCTAssertEqual(today([over]), [], "The round is over: it did not come")
    }

    func testArrivingTodayAsAFilterLeavesOutAParcelWhoseCardNoLongerExpectsItToday() throws {
        let now = ISO8601DateFormatter().date(from: "2026-08-05T12:00:00Z")!
        func isToday(_ stage: TrackingStage, expected: String = "2026-08-05", returned: Bool = false) -> Bool {
            var parcel = sortParcel("due", moved: "2026-08-04T09:00:00Z", expected: expected)
            parcel.trackingEvents[0].stage = stage
            if returned { parcel.returnScan = parcel.trackingEvents[0].id }
            return !ParcelOrganizer.visible([parcel], query: "", status: .today, carrier: nil, sort: .eta, now: now).isEmpty
        }
        XCTAssertTrue(isToday(.inTransit))
        XCTAssertFalse(isToday(.failedAttempt))
        XCTAssertFalse(isToday(.readyForPickup))
        XCTAssertFalse(isToday(.exception))
        XCTAssertFalse(isToday(.inTransit, returned: true))

        // An hour with an offset is a day of the device's own calendar, as on the card: half past midnight here is still the
        // evening before two hours further west.
        let midnight = Calendar.current.startOfDay(for: now)
        let west = ISO8601DateFormatter()
        west.timeZone = try XCTUnwrap(TimeZone(secondsFromGMT: TimeZone.current.secondsFromGMT(for: now) - 7_200))
        XCTAssertTrue(isToday(.inTransit, expected: west.string(from: midnight.addingTimeInterval(1_800))))
        XCTAssertFalse(isToday(.inTransit, expected: west.string(from: midnight.addingTimeInterval(88_200))))
    }

    func testAParcelWithoutAScanMovedWhenItWasAdded() {
        let scanned = sortParcel("scanned", moved: "2026-08-03T09:00:00Z", expected: "2026-08-08")
        var unscanned = sortParcel("unscanned", moved: nil, expected: "2026-08-08")
        unscanned.createdAt = "2026-08-04T09:00:00Z"

        XCTAssertEqual(ParcelOrganizer.sorted([scanned, unscanned], by: .eta).map(\.label), ["unscanned", "scanned"])
    }

    func testTheSameDayAndTheSameMoveFallBackToTheName() {
        let bravo = sortParcel("bravo", moved: "2026-08-03T09:00:00Z", expected: "2026-08-08")
        let alpha = sortParcel("alpha", moved: "2026-08-03T09:00:00Z", expected: "2026-08-08")

        XCTAssertEqual(ParcelOrganizer.sorted([bravo, alpha], by: .eta).map(\.label), ["alpha", "bravo"])
    }

    private func sortParcel(_ name: String, moved: String?, expected: String?) -> Parcel {
        let id = UUID()
        var parcel = makeParcel(id: id, events: moved.map { [event(id, .inTransit, $0)] } ?? [])
        parcel.label = name
        parcel.expectedDelivery = expected
        return parcel
    }

    func testFiltersSearchCompactTrackingNumbers() {
        let parcel = makeParcel(trackingNumber: "99.34.123456.99999980")
        let result = ParcelOrganizer.visible(
            [parcel],
            query: "9934 123456",
            status: .all,
            carrier: nil,
            sort: .standard
        )
        XCTAssertEqual(result.map(\.id), [parcel.id])
    }

    func testArchivedParcelsAreNotActive() {
        var parcel = makeParcel()
        parcel.archivedAt = "2026-08-09T12:00:00Z"
        XCTAssertFalse(parcel.isActive)
        XCTAssertTrue(ParcelOrganizer.sections(from: [parcel]).contains { $0.kind == .archived })
    }

    func testPastDeliveriesSortByCompletionInsteadOfETAOrCreationOrder() {
        let olderID = UUID(), newerID = UUID()
        var older = makeParcel(id: olderID, events: [event(olderID, .delivered, "2026-09-06T12:00:00Z")])
        older.createdAt = "2026-09-07T12:00:00Z"
        older.expectedDelivery = "2026-09-12"
        var newer = makeParcel(id: newerID, events: [event(newerID, .delivered, "2026-09-07T12:00:00Z")])
        newer.createdAt = "2026-09-01T12:00:00Z"
        newer.expectedDelivery = "2026-09-14"
        let past = ParcelOrganizer.sections(from: [older, newer]).first { $0.kind == .delivered }
        XCTAssertEqual(past?.parcels.map(\.id), [newerID, olderID])
    }

    func testArchivedParcelsAreOrderedByNewestDisplayedDate() {
        let olderID = UUID()
        var older = makeParcel(
            id: olderID,
            events: [event(olderID, .delivered, "2026-08-05T12:00:00Z")]
        )
        older.archivedAt = "2026-08-10T12:00:00Z"

        let newerID = UUID()
        var newer = makeParcel(
            id: newerID,
            events: [event(newerID, .delivered, "2026-08-07T12:00:00Z")]
        )
        newer.archivedAt = "2026-08-09T12:00:00Z"

        let archived = ParcelOrganizer.sections(from: [older, newer])
            .first(where: { $0.kind == .archived })

        XCTAssertEqual(archived?.parcels.map(\.id), [newerID, olderID])
    }

    @MainActor
    func testEstimatesKeepOnlyTodaysHoursWhileOutForDeliveryAndHideObsoleteDates() {
        let id = UUID()
        let now = DateParser.date("2026-09-07T12:00:00Z")!
        let localizer = Localizer(systemUses24HourTime: { true })
        localizer.language = .fr
        for stage in [TrackingStage.delivered, .returned, .failedAttempt, .readyForPickup, .exception] {
            var parcel = makeParcel(id: id, events: [event(id, stage, "2026-09-07T10:00:00Z")])
            parcel.expectedDelivery = "2026-09-07"
            XCTAssertNil(localizer.parcelDeliveryEstimate(parcel, now: now))
        }
        var parcel = makeParcel(id: id, events: [event(id, .outForDelivery, "2026-09-07T10:00:00Z")])
        // Out for delivery says today already: a day, or the last day of a window, would only repeat or contradict it.
        let contradicting: [(String?, String)] = [
            (nil, "2026-09-07"), (nil, "2026-09-08"), (nil, "2026-09-08 09:00–12:00"), ("2026-09-06", "2026-09-08"),
        ]
        for (from, to) in contradicting {
            parcel.carrierData = from.map { CarrierData(expectedDeliveryFrom: $0) }
            parcel.expectedDelivery = to
            XCTAssertNil(localizer.parcelDeliveryEstimate(parcel, now: now), to)
        }
        parcel.carrierData = nil
        parcel.expectedDelivery = "2026-09-07 14:00–16:00"
        XCTAssertEqual(localizer.parcelDeliveryEstimate(parcel, now: now), "aujourd’hui, 14:00–16:00")
        parcel.expectedDelivery = "2026-09-07T12:30:00Z"
        let formatter = DateFormatter()
        formatter.dateFormat = "HH:mm"
        let time = formatter.string(from: DateParser.date(parcel.expectedDelivery!)!)
        XCTAssertEqual(localizer.parcelDeliveryEstimate(parcel, now: now), "aujourd’hui, \(time)")
        parcel.expectedDelivery = "2026-09-06"
        XCTAssertNil(localizer.parcelDeliveryEstimate(parcel, now: now))
    }

    @MainActor
    func testCardsGiveAWindowOfDaysThatHasBegunByItsLastDayAndThePageWhole() {
        let id = UUID()
        let now = DateParser.date("2026-09-07T12:00:00Z")!
        let localizer = Localizer()
        localizer.language = .en
        var parcel = makeParcel(id: id, events: [event(id, .inTransit, "2026-09-07T10:00:00Z")])
        parcel.expectedDelivery = "2026-09-09"
        parcel.carrierData = CarrierData(expectedDeliveryFrom: "2026-09-07")
        XCTAssertEqual(localizer.parcelDeliveryEstimate(parcel, now: now), "by Wed 9 Sep")
        XCTAssertEqual(localizer.parcelDeliveryWindow(parcel, now: now), "today – Wed 9 Sep")
        parcel.carrierData = CarrierData(expectedDeliveryFrom: "2026-09-08")
        XCTAssertEqual(localizer.parcelDeliveryEstimate(parcel, now: now), "tomorrow – Wed 9 Sep")
        parcel.expectedDelivery = "2026-09-06"
        XCTAssertNil(localizer.parcelDeliveryEstimate(parcel, now: now))
        XCTAssertNil(localizer.parcelDeliveryWindow(parcel, now: now))
    }

    @MainActor
    func testThePageAloneSaysWhenAParcelWasExpectedForAWeekAfterThatDay() throws {
        let localizer = Localizer()
        localizer.language = .en
        let now = try XCTUnwrap(Calendar.current.date(bySettingHour: 12, minute: 0, second: 0,
                                                      of: try XCTUnwrap(DateParser.deliveryDate("2026-11-20"))))
        let id = UUID()
        var parcel = makeParcel(id: id, events: [event(id, .inTransit, "2026-11-15T10:00:00Z")])
        parcel.expectedDeliveryPassed = "2026-11-17"
        XCTAssertEqual(localizer.parcelPassedEstimate(parcel, now: now), "Was expected Tue 17 Nov")
        let page = try XCTUnwrap(localizer.parcelPageDate(parcel, frozen: false, now: now))
        XCTAssertEqual(page.text, "Was expected Tue 17 Nov")
        XCTAssertTrue(page.passed, "The passed day is quieter than an estimate still to come")
        // A copy no longer updated gives no day it was expected.
        XCTAssertNil(localizer.parcelPageDate(parcel, frozen: true, now: now))

        // Only the page says it: the card, the widget and the shared lines stay as they were.
        XCTAssertNil(localizer.parcelDeliveryEstimate(parcel, now: now))
        XCTAssertNil(localizer.sharedParcelDetail(parcel, now: now))
        XCTAssertNil(localizer.giftDetail(parcel, opened: false, now: now))
        let widget = try XCTUnwrap(ParcelStore.nextDeliveries(of: [parcel], localizer: localizer, now: now).first)
        XCTAssertFalse(widget.detail.contains("Was expected"))

        localizer.language = .fr
        XCTAssertEqual(localizer.parcelPassedEstimate(parcel, now: now), "Devait arriver le mar 17 nov")
        localizer.language = .en

        // A day the server's clock has passed but the device's has not yet says nothing.
        parcel.expectedDeliveryPassed = "2026-11-20"
        XCTAssertNil(localizer.parcelPassedEstimate(parcel, now: now))
        // For a week after that day, and no longer, which a kept copy no check updates relies on.
        parcel.expectedDeliveryPassed = "2026-11-13"
        XCTAssertEqual(localizer.parcelPassedEstimate(parcel, now: now), "Was expected Fri 13 Nov")
        parcel.expectedDeliveryPassed = "2026-11-12"
        XCTAssertNil(localizer.parcelPassedEstimate(parcel, now: now))

        // An estimate of its own still to come shows instead, as it did.
        parcel.expectedDeliveryPassed = "2026-11-17"
        parcel.expectedDelivery = "2026-11-22"
        XCTAssertNil(localizer.parcelPassedEstimate(parcel, now: now))
        XCTAssertEqual(localizer.parcelPageDate(parcel, frozen: false, now: now)?.passed, false)
        // An archived parcel says nothing of it.
        parcel.expectedDelivery = nil
        parcel.archivedAt = "2026-11-19T10:00:00Z"
        XCTAssertNil(localizer.parcelPassedEstimate(parcel, now: now))
    }

    /// As src/lib/parcelStatus.ts `parcelCollectBy`: until when a parcel waiting at its pickup point can be collected.
    @MainActor
    func testAParcelAtItsPickupPointSaysUntilWhenItCanBeCollected() throws {
        let localizer = Localizer()
        localizer.language = .en
        let noon = { (day: String) in
            try XCTUnwrap(Calendar.current.date(bySettingHour: 12, minute: 0, second: 0, of: try XCTUnwrap(DateParser.deliveryDate(day))))
        }
        let id = UUID()
        var parcel = makeParcel(id: id, events: [event(id, .readyForPickup, "2026-12-21T10:00:00Z")])
        XCTAssertNil(localizer.parcelCollectBy(parcel, now: try noon("2026-12-22")), "Its carrier names no last day")
        parcel.pickupDeadline = "2026-12-28"
        XCTAssertEqual(localizer.parcelCollectBy(parcel, now: try noon("2026-12-22")), "collect by Mon 28 Dec")
        XCTAssertEqual(localizer.parcelCollectBy(parcel, now: try noon("2026-12-27")), "collect by tomorrow")
        XCTAssertEqual(localizer.parcelCollectBy(parcel, now: try noon("2026-12-28")), "last day to collect")
        XCTAssertNil(localizer.parcelCollectBy(parcel, now: try noon("2026-12-29")), "The day has passed")

        // Through a link, on a line of its own under the pickup point's name.
        XCTAssertEqual(localizer.sharedParcelDetail(parcel, now: try noon("2026-12-22")), "Collect by Mon 28 Dec")
        XCTAssertNil(localizer.giftDetail(parcel, opened: false, now: try noon("2026-12-22")))
        // No date it is expected on, nor one it ended on.
        XCTAssertNil(localizer.parcelPageDate(parcel, frozen: false, now: try noon("2026-12-22")))

        localizer.language = .de
        XCTAssertEqual(localizer.parcelCollectBy(parcel, now: try noon("2026-12-27")), "bis morgen abholen")
        XCTAssertEqual(localizer.capitalized("à retirer jusqu’à demain"), "À retirer jusqu’à demain")
        localizer.language = .en

        // Collected, on its way again or archived, it says nothing of it.
        var moved = parcel
        moved.trackingEvents.append(event(id, .delivered, "2026-12-22T09:00:00Z"))
        XCTAssertNil(localizer.parcelCollectBy(moved, now: try noon("2026-12-22")))
        parcel.archivedAt = "2026-12-22T09:00:00Z"
        XCTAssertNil(localizer.parcelCollectBy(parcel, now: try noon("2026-12-22")))

        XCTAssertEqual(CollectByShown.action, "parcel-collect-by-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(CollectByShown.action))
    }

    func testAParcelReadThroughALinkKeepsTheDayItWasExpectedAndTheLastDayToCollectIt() {
        let id = UUID()
        let shared = Parcel(shared: PublicPackage(
            id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-11-10T08:00:00Z",
            expectedDeliveryPassed: "2026-11-17", pickupDeadline: "2026-11-24", syncStatus: .ok, carrierData: PublicPackageCarrierData(), notificationsMuted: false,
            trackingEvents: [TrackingEvent(id: UUID(), packageID: id, stage: .inTransit, description: "", occurredAt: "2026-11-15T08:00:00Z")]
        ))
        XCTAssertEqual(shared.expectedDeliveryPassed, "2026-11-17")
        XCTAssertEqual(shared.pickupDeadline, "2026-11-24")
    }

    /// As parcelPriority.test.ts: a parcel out for delivery is flagged once its round is over on the parcel's clock,
    /// which the server serves as `delivery_round_ends_at`, whatever the device's.
    func testAParcelOutForDeliveryIsFlaggedOnceItsRoundIsOverOnTheParcelsClock() {
        let id = UUID()
        // Out at 07:10 in Sydney on the 6th: the round ends at Sydney's midnight, still the 6th on a European device.
        var out = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-05T08:00:00Z"), event(id, .outForDelivery, "2026-08-05T21:10:00Z")])
        XCTAssertNil(out.attention(now: DateParser.date("2026-08-09T12:00:00Z")!))
        out.deliveryRoundEndsAt = "2026-08-07T00:00:00+10:00"
        XCTAssertNil(out.attention(now: DateParser.date("2026-08-06T13:59:59Z")!))
        XCTAssertEqual(out.attention(now: DateParser.date("2026-08-06T14:00:00Z")!), .stalled)
        XCTAssertEqual(out.notice(now: DateParser.date("2026-08-06T14:00:00Z")!), .stalled)
        // Another stage keeps its own rules.
        var moved = out
        moved.trackingEvents.append(event(id, .readyForPickup, "2026-08-06T04:00:00Z"))
        XCTAssertEqual(moved.attention(now: DateParser.date("2026-08-06T14:00:00Z")!), .readyForPickup)
        moved.trackingEvents[2] = event(id, .inTransit, "2026-08-06T04:00:00Z")
        XCTAssertNil(moved.attention(now: DateParser.date("2026-08-06T14:00:00Z")!))
        // A parcel read through a link keeps the moment.
        let shared = Parcel(shared: PublicPackage(
            id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-08-01T08:00:00Z",
            deliveryRoundEndsAt: "2026-08-07T00:00:00+10:00", syncStatus: .ok, carrierData: PublicPackageCarrierData(), notificationsMuted: false,
            trackingEvents: out.trackingEvents
        ))
        XCTAssertEqual(shared.attention(now: DateParser.date("2026-08-06T14:00:00Z")!), .stalled)
    }

    /// As src/peek/parcel/summary.ts `longWaitLine`: since when a parcel waits at its pickup point, once its carrier has said
    /// nothing more for three weeks.
    @MainActor
    func testAParcelThreeWeeksAtItsPickupPointSaysSinceWhenItWaits() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.date("2026-11-25T12:00:00Z"))
        let id = UUID()
        let arrived = event(id, .readyForPickup, "2026-10-30T10:00:00Z")
        var waiting = makeParcel(id: id, events: [event(id, .inTransit, "2026-10-29T10:00:00Z"), arrived])
        XCTAssertNil(localizer.parcelLongWait(waiting, now: now), "The server names no scan")
        waiting.waitingScan = arrived.id
        XCTAssertEqual(localizer.parcelLongWait(waiting, now: now), "Waiting since Fri 30 Oct. It may have gone back to the sender.")
        // The page alone says it: neither the status, the list's words nor the widget's.
        XCTAssertEqual(localizer.parcelStatus(waiting, now: now), "Ready for pickup")
        XCTAssertEqual(localizer.widgetStatus(waiting, now: now), "Ready for pickup")
        XCTAssertNil(localizer.sharedParcelDetail(waiting, now: now))
        localizer.language = .de
        XCTAssertEqual(localizer.parcelLongWait(waiting, now: now),
                       "Wartet seit Fr 30. Okt auf Abholung. Vielleicht ging das Paket schon zurück an den Absender.")
        localizer.language = .en

        var elsewhere = waiting
        elsewhere.waitingScan = UUID()
        XCTAssertNil(localizer.parcelLongWait(elsewhere, now: now), "The scan isn't among its own")
        var collected = waiting
        collected.trackingEvents.append(event(id, .delivered, "2026-11-25T09:00:00Z"))
        XCTAssertNil(localizer.parcelLongWait(collected, now: now))
        var archived = waiting
        archived.archivedAt = "2026-11-25T09:00:00Z"
        XCTAssertNil(localizer.parcelLongWait(archived, now: now))

        // A parcel read through a link keeps it.
        let shared = Parcel(shared: PublicPackage(
            id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-10-28T08:00:00Z",
            waitingScan: arrived.id, syncStatus: .ok, carrierData: PublicPackageCarrierData(), notificationsMuted: false,
            trackingEvents: waiting.trackingEvents
        ))
        XCTAssertEqual(localizer.parcelLongWait(shared, now: now), "Waiting since Fri 30 Oct. It may have gone back to the sender.")

        XCTAssertEqual(LongWaitShown.action, "parcel-long-wait-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(LongWaitShown.action))
    }

    /// As src/lib/pickupHours.test.ts: when a pickup point is open, read on its own clock from the days the server lists.
    /// In doubt it says nothing, or "Closed now" alone, and never "open".
    @MainActor
    func testAPickupPointsHoursAreReadOnItsOwnClock() throws {
        let suite = "PickupHours-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let localizer = Localizer(defaults: defaults, sharedClockDefaults: defaults, systemUses24HourTime: { true })
        localizer.language = .en
        func day(_ date: String, _ open: String, usual: Bool? = nil) -> PickupDay {
            PickupDay(date: date, open: open.split(separator: " ").map { PickupOpening(from: String($0.prefix(5)), to: String($0.suffix(5))) },
                      usual: usual)
        }
        let week = [day("2026-10-09", "09:00-12:00 14:00-19:00"), day("2026-10-10", "09:00-12:00"), day("2026-10-11", ""),
                    day("2026-10-12", "09:30-19:00")]
        /// What the card says at a time in UTC, two hours behind the point's clock in Paris.
        func line(_ at: String, _ days: [PickupDay]? = nil, zone: String = "Europe/Paris") throws -> String? {
            localizer.pickupHoursLine(PickupHours(timeZone: zone, days: days ?? week), now: try XCTUnwrap(DateParser.date(at)))
        }

        // Until when it is open, and today's hours when it closes in between or opens later.
        XCTAssertEqual(try line("2026-10-09T06:00:00Z"), "Open today 09:00–12:00 and 14:00–19:00")
        XCTAssertEqual(try line("2026-10-09T08:00:00Z"), "Open today 09:00–12:00 and 14:00–19:00")
        XCTAssertEqual(try line("2026-10-09T10:00:00Z"), "Open today 14:00–19:00")
        XCTAssertEqual(try line("2026-10-09T12:00:00Z"), "Open today until 19:00")
        XCTAssertEqual(try line("2026-10-09T16:59:59Z"), "Open today until 19:00")

        // When a closed point opens next, past the days it stays closed, as far as its days are told.
        XCTAssertEqual(try line("2026-10-09T17:00:00Z"), "Closed now, opens tomorrow at 09:00")
        XCTAssertEqual(try line("2026-10-10T10:00:00Z")?.replacingOccurrences(of: " 2026", with: ""), "Closed now, opens Mon 12 Oct at 09:30")
        XCTAssertEqual(try line("2026-10-11T08:00:00Z"), "Closed now, opens tomorrow at 09:30")
        XCTAssertEqual(try line("2026-10-12T17:00:00Z"), "Closed now")

        // The day and the time are the point's, not the phone's.
        XCTAssertEqual(try line("2026-10-08T22:30:00Z"), "Open today 09:00–12:00 and 14:00–19:00")
        XCTAssertEqual(try line("2026-10-09T08:00:00Z", [day("2026-10-09", "00:00-04:30")], zone: "America/Martinique"), "Open today until 04:30")
        // The night the clocks go back has 25 hours, and the next day is still the next.
        XCTAssertEqual(try line("2026-10-24T22:30:00Z", [day("2026-10-25", ""), day("2026-10-26", "09:00-12:00")]), "Closed now, opens tomorrow at 09:00")

        // A holiday's ordinary hours are the usual ones: never "open", and never the next opening.
        let holiday = [day("2026-12-31", "08:30-19:00"), day("2027-01-01", "08:30-19:00", usual: true), day("2027-01-02", "08:30-19:00")]
        XCTAssertEqual(try line("2026-12-31T18:30:00Z", holiday), "Closed now")
        XCTAssertEqual(try line("2027-01-01T09:00:00Z", holiday), "Usual hours, may differ today: 08:30–19:00")
        XCTAssertEqual(try line("2027-01-01T18:30:00Z", holiday), "Closed now, opens tomorrow at 08:30")

        // A point that never closes, but not on a holiday.
        XCTAssertEqual(try line("2026-10-09T08:00:00Z", [day("2026-10-09", "00:00-24:00")]), "Open day and night")
        XCTAssertNil(try line("2026-10-09T08:00:00Z", [day("2026-10-09", "00:00-24:00", usual: true)]))
        XCTAssertEqual(try line("2026-10-09T08:00:00Z", [day("2026-10-09", "06:00-24:00")]), "Open today until 00:00")

        // Nothing without hours, on a day they leave out, or of a time zone the phone doesn't know.
        XCTAssertNil(localizer.pickupHoursLine(nil))
        XCTAssertNil(try line("2026-10-13T08:00:00Z"))
        XCTAssertNil(try line("2026-10-08T08:00:00Z"))
        XCTAssertNil(try line("2026-10-09T08:00:00Z", zone: "Nowhere/Zone"))

        // The times as the reader reads them.
        localizer.language = .fr
        XCTAssertEqual(try line("2026-10-09T06:00:00Z"), "Ouvert aujourd’hui\u{00A0}: 09:00–12:00 et 14:00–19:00")
        localizer.language = .de
        XCTAssertEqual(try line("2026-10-09T17:00:00Z"), "Gerade geschlossen, öffnet morgen um 09:00")
        localizer.language = .en
        localizer.clock = .twelveHour
        XCTAssertEqual(try line("2026-10-09T12:00:00Z"), "Open today until 7:00 PM")

        // A parcel read through a link keeps them.
        let id = UUID()
        let hours = PickupHours(timeZone: "Europe/Paris", days: week)
        XCTAssertEqual(Parcel(shared: PublicPackage(
            id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-10-08T08:00:00Z",
            pickupHours: hours, syncStatus: .ok, carrierData: PublicPackageCarrierData(), notificationsMuted: false,
            trackingEvents: [event(id, .readyForPickup, "2026-10-09T07:00:00Z")]
        )).pickupHours, hours)

        XCTAssertEqual(PickupHoursShown.action, "parcel-pickup-hours-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(PickupHoursShown.action))
    }

    /// As src/lib/parcelStatus.test.ts ("a delivery round that is over"): once the round is over with no scan since, the
    /// status names its day, the flag says no delivery was recorded yet, and the page drops the day it was expected.
    @MainActor
    func testAParcelOutForDeliveryOnARoundThatIsOverNamesItsDay() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        // Out on Friday 4 December at 07:42Z, the round ending at 23:00Z.
        var out = makeParcel(id: id, events: [event(id, .inTransit, "2026-12-03T18:00:00Z"), event(id, .outForDelivery, "2026-12-04T07:42:00Z")])
        out.deliveryRoundEndsAt = "2026-12-04T23:00:00Z"
        out.expectedDeliveryPassed = "2026-12-04"
        let during = try XCTUnwrap(DateParser.date("2026-12-04T20:00:00Z"))
        let nextMorning = try XCTUnwrap(DateParser.date("2026-12-05T08:00:00Z"))
        let later = try XCTUnwrap(DateParser.date("2026-12-07T10:00:00Z"))

        XCTAssertEqual(localizer.parcelStatus(out, now: during), "Out for delivery")
        XCTAssertFalse(out.roundOver(now: during))
        XCTAssertNotEqual(localizer.parcelStatus(out, now: try XCTUnwrap(DateParser.date("2026-12-04T23:00:00Z"))), "Out for delivery",
                          "It switches when the round ends")
        XCTAssertEqual(localizer.parcelStatus(out, now: nextMorning), "Out for delivery yesterday")
        XCTAssertEqual(localizer.parcelStatus(out, now: later), "Out for delivery on Fri 4 Dec")
        XCTAssertTrue(out.roundOver(now: later))
        let flag = try XCTUnwrap(out.attention(now: later))
        XCTAssertEqual(flag.text(for: out, localizer, now: later), "No delivery recorded yet")
        // The page says no delivery was recorded instead of the day it was expected.
        XCTAssertNil(localizer.parcelPageDate(out, frozen: false, now: nextMorning))
        localizer.language = .de
        XCTAssertEqual(localizer.parcelStatus(out, now: later), "War am Fr 4. Dez in Zustellung")
        localizer.language = .en

        // Another stalled parcel keeps the day it went quiet.
        let quiet = makeParcel(id: id, events: [event(id, .inTransit, "2026-12-01T10:00:00Z")])
        XCTAssertEqual(quiet.attention(now: later), .stalled)
        XCTAssertEqual(ParcelAttention.stalled.text(for: quiet, localizer, now: later), "No tracking update since Tue 1 Dec")

        // Without the server's end of the round, the bare status, and the page keeps the day it was expected.
        var bare = out
        bare.deliveryRoundEndsAt = nil
        XCTAssertEqual(localizer.parcelStatus(bare, now: later), "Out for delivery")
        XCTAssertFalse(bare.roundOver(now: later))
        XCTAssertEqual(localizer.parcelPageDate(bare, frozen: false, now: nextMorning)?.passed, true)

        // Nothing once a delivered scan follows.
        var delivered = out
        delivered.trackingEvents.append(event(id, .delivered, "2026-12-05T09:00:00Z"))
        XCTAssertEqual(localizer.parcelStatus(delivered, now: later), "Delivered")
        XCTAssertFalse(delivered.roundOver(now: later))
        XCTAssertNil(delivered.roundOverDay(now: later))
    }

    /// As src/lib/stages.test.ts, parcelStatus.test.ts and parcelPriority.test.ts: from the scan that started its return
    /// (`return_scan`) until it is back, a parcel says "Return in progress", whatever its newest scan.
    @MainActor
    func testAParcelOnItsWayBackSaysItsReturnIsInProgress() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        let start = event(id, .exception, "2026-12-01T10:00:00Z")
        let moving = event(id, .outForDelivery, "2026-12-02T08:00:00Z")
        var back = makeParcel(id: id, events: [event(id, .inTransit, "2026-11-30T10:00:00Z"), start, event(id, .inTransit, "2026-12-02T08:00:00Z")])
        back.expectedDelivery = "2026-12-04"
        let now = try XCTUnwrap(DateParser.date("2026-12-03T12:00:00Z"))
        XCTAssertFalse(back.returnInProgress)
        XCTAssertNotNil(localizer.parcelDeliveryEstimate(back, now: now))
        back.returnScan = start.id

        XCTAssertTrue(back.returnInProgress)
        XCTAssertTrue(back.isActive)
        XCTAssertEqual(back.returnStart?.id, start.id)
        XCTAssertEqual(back.lookStage, .returned)
        XCTAssertEqual(localizer.parcelStatus(back, now: now), "Return in progress")
        XCTAssertEqual(back.displayStatus.tone, .warning)
        XCTAssertEqual(back.attention(now: now), .returning)
        XCTAssertEqual(back.notice(now: now)?.text(for: back, localizer, now: now), "Return in progress")
        XCTAssertNil(localizer.parcelDeliveryEstimate(back, now: now), "Nothing is expected at its reader's any more")
        XCTAssertEqual(localizer.parcelPageDate(back, frozen: false, now: now)?.text, "On its way back since Tue 1 Dec")
        XCTAssertEqual(localizer.sharedParcelDetail(back, now: now), "On its way back since Tue 1 Dec")
        XCTAssertEqual(localizer.widgetStatus(back, now: now), "Return in progress")
        XCTAssertEqual(back.widgetStage(now: now), .returned)
        XCTAssertNil(ParcelOrganizer.nextDelivery(from: [back], now: now))
        XCTAssertEqual(ParcelOrganizer.sections(from: [back], now: now).filter { !$0.parcels.isEmpty }.map(\.kind), [.attention])
        localizer.language = .de
        XCTAssertEqual(localizer.parcelStatus(back, now: now), "Rücksendung läuft")
        localizer.language = .en

        // A problem on the way back is still the return, and nobody takes the parcel out for delivery.
        back.trackingEvents.append(event(id, .failedAttempt, "2026-12-02T18:00:00Z"))
        XCTAssertEqual(back.attention(now: now), .returning)
        var out = back
        out.trackingEvents = [start, moving]
        XCTAssertFalse(out.isOnDeliveryRound(now: now))
        XCTAssertEqual(localizer.widgetStatus(out, now: now), "Return in progress")

        // Without the scan in its history it says the same, but not since when.
        var short = back
        short.returnScan = UUID()
        XCTAssertEqual(localizer.parcelStatus(short, now: now), "Return in progress")
        XCTAssertNil(short.returnStart)
        XCTAssertNil(localizer.parcelReturningSince(short, now: now))

        // Its shop alone says so: its reader sends it back, so nothing says since when it is on its way.
        XCTAssertNil(back.returnShop)
        var sent = back
        (sent.shop, sent.fromShop) = (ParcelShop(site: "amazon.de", returned: .underWay), FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(sent.returnShop, "Amazon")
        XCTAssertEqual(localizer.parcelStatus(sent, now: now), "Return in progress")
        XCTAssertNil(localizer.parcelReturningSince(sent, now: now))

        // Only its label so far, by a carrier that writes its route ahead: it waits neither for its sender nor for the
        // written delivery.
        var label = makeParcel(id: id, events: [event(id, .registered, "2026-12-01T10:00:00Z")])
        label.carrier = .gzyl
        label.writtenAheadBy = .gzyl
        label.writtenAheadEvents = [PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: "2026-12-02T07:00:00Z")]
        XCTAssertTrue(label.awaitingHandover(now: now))
        XCTAssertTrue(label.writtenDelivery)
        label.returnScan = label.trackingEvents[0].id
        XCTAssertFalse(label.awaitingHandover(now: now))
        XCTAssertFalse(label.writtenDelivery)

        // Back with its sender, or delivered after all, it says so.
        for (stage, status) in [(TrackingStage.returned, "Returned to sender"), (.delivered, "Delivered")] {
            var ended = back
            ended.trackingEvents.append(event(id, stage, "2026-12-03T09:00:00Z"))
            XCTAssertFalse(ended.returnInProgress)
            XCTAssertEqual(localizer.parcelStatus(ended, now: now), status)
        }

        // A parcel read through a link keeps it.
        let shared = Parcel(shared: PublicPackage(
            id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-11-29T08:00:00Z",
            returnScan: start.id, syncStatus: .ok, carrierData: PublicPackageCarrierData(), notificationsMuted: false,
            trackingEvents: back.trackingEvents
        ))
        XCTAssertTrue(shared.returnInProgress)
    }

    /// As src/lib/parcelStatus.test.ts: a parcel whose carrier is not known to say when its sender has it (`sent_back`) says
    /// "Sent back", on its way and at its carrier's last word alike, and stays in the list as it did.
    @MainActor
    func testAParcelSentBackSaysSoOnItsWayAndAtItsCarriersLastWord() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        let start = event(id, .exception, "2026-12-01T10:00:00Z")
        let now = try XCTUnwrap(DateParser.date("2026-12-03T12:00:00Z"))
        var moving = makeParcel(id: id, events: [start, event(id, .inTransit, "2026-12-02T08:00:00Z")])
        moving.sentBack = true
        var under = moving
        under.returnScan = start.id
        var told = moving
        told.trackingEvents.append(event(id, .returned, "2026-12-03T09:00:00Z"))

        for parcel in [under, told] {
            XCTAssertTrue(parcel.wasSentBack)
            localizer.language = .en
            XCTAssertEqual(localizer.parcelStatus(parcel, now: now), "Sent back")
            XCTAssertEqual(localizer.widgetStatus(parcel, now: now), "Sent back")
            XCTAssertEqual(parcel.displayStatus.tone, .warning)
            XCTAssertEqual(parcel.lookStage, .returned)
            localizer.language = .de
            XCTAssertEqual(localizer.parcelStatus(parcel, now: now), "Zurückgeschickt")
        }
        localizer.language = .en
        XCTAssertTrue(under.isActive)
        XCTAssertEqual(under.notice(now: now)?.text(for: under, localizer, now: now), "Sent back")
        XCTAssertFalse(told.isActive)

        // A scan of the return without words says so, every other scan its own stage.
        var back = event(id, .returned, "2026-12-03T09:00:00Z")
        back.description = ""
        XCTAssertEqual(localizer.eventWording(back, sentBack: true), "Sent back")
        XCTAssertEqual(localizer.eventWording(back, sentBack: false), "Returned to sender")
        back.stage = .inTransit
        XCTAssertEqual(localizer.eventWording(back, sentBack: true), "In transit")

        // Called off or delivered after all, the server's word alone says nothing.
        XCTAssertFalse(moving.wasSentBack)
        XCTAssertEqual(localizer.parcelStatus(moving, now: now), "In transit")
        var delivered = told
        delivered.trackingEvents.append(event(id, .delivered, "2026-12-03T10:00:00Z"))
        XCTAssertEqual(localizer.parcelStatus(delivered, now: now), "Delivered")

        // A parcel read through a link keeps it.
        let shared = Parcel(shared: PublicPackage(
            id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-11-29T08:00:00Z",
            sentBack: true, syncStatus: .ok, carrierData: PublicPackageCarrierData(), notificationsMuted: false,
            trackingEvents: told.trackingEvents
        ))
        XCTAssertEqual(localizer.parcelStatus(shared, now: now), "Sent back")
    }

    /// As src/lib/stages.ts `goesToPickupPoint`: a round that its carrier says goes to a shop or a locker reads so, and once
    /// it is over names its day, on a card, a page, a link and in the widget, whose narrow lines have shorter words. The
    /// stage stays out for delivery.
    @MainActor
    func testARoundToAPickupPointSaysSoAndItsDayOnceItIsOver() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        // Out on Friday 4 December at 07:42Z, the round ending at 23:00Z.
        var out = makeParcel(id: id, events: [event(id, .inTransit, "2026-12-03T18:00:00Z"), event(id, .outForDelivery, "2026-12-04T07:42:00Z")])
        out.deliveryRoundEndsAt = "2026-12-04T23:00:00Z"
        let during = try XCTUnwrap(DateParser.date("2026-12-04T20:00:00Z"))
        let nextMorning = try XCTUnwrap(DateParser.date("2026-12-05T08:00:00Z"))
        let later = try XCTUnwrap(DateParser.date("2026-12-07T10:00:00Z"))
        XCTAssertFalse(out.goesToPickupPoint)
        XCTAssertEqual(localizer.parcelStatus(out, now: during), "Out for delivery", "Its carrier doesn't say where the round goes")
        out.roundToPickupPoint = true
        XCTAssertTrue(out.goesToPickupPoint)
        XCTAssertEqual(localizer.parcelStatus(out, now: during), "On its way to the pickup point")
        XCTAssertEqual(out.displayStatus.tone, TrackingStage.outForDelivery.metadata.tone)
        XCTAssertEqual(out.currentStage, .outForDelivery)
        XCTAssertFalse(out.roundOver(now: during))
        XCTAssertEqual(localizer.widgetStatus(out, now: during), "On its way to the pickup point")
        XCTAssertEqual(localizer.widgetShortStatus(out, now: during), "On its way")

        XCTAssertTrue(out.roundOver(now: later))
        XCTAssertEqual(localizer.parcelStatus(out, now: nextMorning), "Left for the pickup point yesterday")
        XCTAssertEqual(localizer.parcelStatus(out, now: later), "Left for the pickup point on Fri 4 Dec")
        XCTAssertEqual(out.widgetStage(now: later), .inTransit)
        XCTAssertEqual(localizer.widgetStatus(out, now: later), "In transit")
        XCTAssertNil(localizer.widgetShortStatus(out, now: later))
        localizer.language = .de
        XCTAssertEqual(localizer.parcelStatus(out, now: during), "Unterwegs zur Abholstelle")
        XCTAssertEqual(localizer.parcelStatus(out, now: later), "War am Fr 4. Dez unterwegs zur Abholstelle")
        localizer.language = .en

        // The widget, published during the round, goes back to "In transit" by itself.
        let published = try XCTUnwrap(ParcelStore.nextDeliveries(of: [out], localizer: localizer, now: during).first)
        XCTAssertEqual([published.stage?.status, published.detail], ["On its way to the pickup point", "On its way to the pickup point"])
        XCTAssertTrue(published.isOutForDelivery)
        let over = published.worded(at: later)
        XCTAssertEqual([over.stage?.status, over.detail], ["In transit", "In transit"])

        // Waiting there or on its way back, its stage and its return speak.
        var waiting = out
        waiting.trackingEvents.append(event(id, .readyForPickup, "2026-12-04T14:00:00Z"))
        XCTAssertEqual(localizer.parcelStatus(waiting, now: during), "Ready for pickup")
        var back = out
        back.returnScan = out.trackingEvents[0].id
        XCTAssertFalse(back.goesToPickupPoint)
        XCTAssertEqual(localizer.parcelStatus(back, now: during), "Return in progress")

        // A parcel read through a link keeps it.
        let shared = Parcel(shared: PublicPackage(
            id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-12-01T08:00:00Z",
            roundToPickupPoint: true, deliveryRoundEndsAt: out.deliveryRoundEndsAt, syncStatus: .ok,
            carrierData: PublicPackageCarrierData(), notificationsMuted: false, trackingEvents: out.trackingEvents
        ))
        XCTAssertEqual(localizer.parcelStatus(shared, now: during), "On its way to the pickup point")
        XCTAssertEqual(localizer.parcelStatus(shared, now: later), "Left for the pickup point on Fri 4 Dec")

        XCTAssertEqual(ToPickupPointShown.action, "parcel-to-point-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(ToPickupPointShown.action))
    }

    /// As src/peek/ParcelPage.test.tsx: a shared parcel's card sends its reader to the sender, on the way back and once back.
    @MainActor
    func testASharedParcelsCardSaysWhoToAskAboutAReturn() {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        let start = event(id, .exception, "2026-12-01T10:00:00Z")
        let moving = makeParcel(id: id, events: [start])
        let returning = localizer.text("link.returning", ["carrier": "DHL"])
        XCTAssertEqual(localizer.sharedReturnLines(moving, carrier: "DHL"), [])
        var back = moving
        back.returnScan = start.id
        XCTAssertEqual(localizer.sharedReturnLines(back, carrier: "DHL"), [returning])
        // Its shop alone says so: its reader is the one who sent it back.
        var sent = back
        (sent.shop, sent.fromShop) = (ParcelShop(site: "amazon.de", returned: .underWay), FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(localizer.sharedReturnLines(sent, carrier: "DHL"), [])
        back.trackingEvents.append(event(id, .returned, "2026-12-03T10:00:00Z"))
        XCTAssertEqual(localizer.sharedReturnLines(back, carrier: "DHL"), [localizer.text("link.returned", ["carrier": "DHL"])])
        back.carrierData = CarrierData(returnHeld: true)
        XCTAssertEqual(localizer.sharedReturnLines(back, carrier: "DHL"),
                       [localizer.text("parcel.returnUnderWay", ["carrier": "DHL"]), returning])
    }

    /// As src/peek/ParcelPage.test.tsx: the scan that tells of a return names the carrier that takes the parcel back.
    func testAReturnIsTakenBackByTheCarrierWhoseScanTellsOfIt() {
        let id = UUID()
        var refused = event(id, .exception, "2026-12-01T10:00:00Z")
        var parcel = makeParcel(id: id, events: [refused, event(id, .inTransit, "2026-12-02T10:00:00Z")])
        parcel.returnScan = refused.id
        XCTAssertEqual(parcel.returningCarrier, parcel.displayedCarrier)
        refused.carrier = .hermesDe
        parcel.trackingEvents[0] = refused
        XCTAssertEqual(parcel.returningCarrier, .hermesDe)
        var back = event(id, .returned, "2026-12-03T10:00:00Z")
        back.carrier = .laPoste
        parcel.trackingEvents.append(back)
        XCTAssertEqual(parcel.returningCarrier, .laPoste)
    }

    /// As src/peek/ParcelPage.test.tsx: a parcel that goes or went back says why, by the scan the server names, with its day.
    @MainActor
    func testAParcelThatGoesBackSaysWhy() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        let now = try XCTUnwrap(DateParser.date("2026-12-08T12:00:00Z"))
        var missed = event(id, .failedAttempt, "2026-12-01T10:00:00Z")
        missed.description = "Nobody was at home"
        let start = event(id, .exception, "2026-12-03T10:00:00Z")
        var parcel = makeParcel(id: id, events: [event(id, .inTransit, "2026-11-30T10:00:00Z"), missed, start])
        parcel.returnReasonScan = missed.id
        XCTAssertNil(localizer.parcelReturnReason(parcel, now: now), "It does not go back")
        parcel.returnScan = start.id
        XCTAssertEqual(parcel.returnReason?.id, missed.id)
        XCTAssertEqual(localizer.parcelReturnReason(parcel, now: now), "Tue 1 Dec · Nobody was at home")
        parcel.returnReasonScan = UUID()
        XCTAssertNil(localizer.parcelReturnReason(parcel, now: now), "Its history no longer holds the scan")
        parcel.returnReasonScan = nil
        XCTAssertNil(localizer.parcelReturnReason(parcel, now: now))

        // Back at its sender, it still says why.
        parcel.returnScan = nil
        parcel.returnReasonScan = missed.id
        parcel.trackingEvents.append(event(id, .returned, "2026-12-06T10:00:00Z"))
        XCTAssertEqual(localizer.parcelReturnReason(parcel, now: now), "Tue 1 Dec · Nobody was at home")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(ReturnReasonShown.action))
    }

    /// As src/lib/returningShown.ts: a card or a page saying a return is in progress counts once a day for each parcel.
    @MainActor
    func testAReturnInProgressCountsAsShown() throws {
        XCTAssertEqual(ReturningShown.action, "parcel-returning-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(ReturningShown.action))
        XCTAssertEqual(SentBackShown.action, "parcel-sent-back-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(SentBackShown.action))
    }

    /// As src/lib/roundOverShown.ts: a card or a page showing a round that is over counts once a day for each parcel.
    @MainActor
    func testARoundThatIsOverCountsAsShownOnceADayForEachParcel() throws {
        RoundOverShown.reset()
        defer { RoundOverShown.reset() }
        let calendar = Calendar(identifier: .gregorian)
        let morning = try XCTUnwrap(DateParser.date("2026-12-05T08:00:00Z"))
        let first = UUID()
        XCTAssertTrue(RoundOverShown.take(first, now: morning, calendar: calendar))
        XCTAssertFalse(RoundOverShown.take(first, now: morning.addingTimeInterval(3_600), calendar: calendar))
        XCTAssertTrue(RoundOverShown.take(UUID(), now: morning, calendar: calendar))
        XCTAssertTrue(RoundOverShown.take(first, now: morning.addingTimeInterval(86_400), calendar: calendar))
        XCTAssertEqual(RoundOverShown.action, "parcel-round-over-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(RoundOverShown.action))
    }

    // As src/lib/parcelStatus.test.ts: a carrier that wrote the whole timeline ahead, nothing confirmed past the registration.
    @MainActor
    func testAPreWrittenTimelineIsSaidOnTheFlagWhileNothingPastTheRegistrationIsConfirmed() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.date("2026-12-11T12:00:00Z"))
        let id = UUID()
        let yusuda = CarrierID(rawValue: "yusuda")
        var label = makeParcel(id: id, events: [event(id, .registered, "2026-11-20T09:30:00Z")])
        label.carrier = yusuda
        label.writtenAheadBy = yusuda
        XCTAssertTrue(label.writtenAheadOnly)
        let line = "Yusuda posts a schedule, not real scans"
        XCTAssertNotNil(label.notice(now: now))
        XCTAssertEqual(label.notice(now: now)?.text(for: label, localizer, now: now), line)
        XCTAssertEqual(ParcelAttention.stalled.text(for: label, localizer, now: now), line)
        XCTAssertEqual(ParcelAttention.notAnnounced.text(for: label, localizer, now: now), line)
        // Waiting without the registration, or with no scan at all, holds too.
        var pending = label
        pending.trackingEvents = [event(id, .pending, "2026-11-20T09:30:00Z")]
        XCTAssertTrue(pending.writtenAheadOnly)
        var bare = label
        bare.trackingEvents = []
        XCTAssertTrue(bare.writtenAheadOnly)
        // Any other flag keeps its words.
        XCTAssertEqual(ParcelAttention.customs.text(for: label, localizer, now: now), localizer.text("attention.customs"))
        // A scan past the registration, an archived parcel, or a carrier that writes nothing ahead: the flag says as before.
        var moving = label
        moving.trackingEvents.append(event(id, .inTransit, "2026-11-25T09:30:00Z"))
        XCTAssertFalse(moving.writtenAheadOnly)
        XCTAssertTrue(ParcelAttention.stalled.text(for: moving, localizer, now: now).hasPrefix("No tracking update since"))
        var archived = label
        archived.archivedAt = "2026-12-01T12:00:00Z"
        XCTAssertFalse(archived.writtenAheadOnly)
        var plain = label
        plain.writtenAheadBy = nil
        XCTAssertFalse(plain.writtenAheadOnly)
        XCTAssertEqual(ParcelAttention.stalled.text(for: plain, localizer, now: now), "No tracking update since Fri 20 Nov")
        // Named in the reader's language from the catalog.
        var xinghe = label
        xinghe.writtenAheadBy = CarrierID(rawValue: "xinghe-freight")
        XCTAssertEqual(localizer.writtenAheadFlag(for: xinghe), "Xinghe Freight posts a schedule, not real scans")
        // Under it, once the written timeline holds the delivery, the note says only who to ask.
        let ask = String(CarrierCatalog.shared.estimatesNote(yusuda, localizer: localizer, askOnly: true).characters)
        XCTAssertTrue(ask.hasPrefix("If you have any questions, contact the seller"), ask)
        XCTAssertFalse(ask.contains("{{"), ask)
    }

    /// The pre-written timeline's line counts once a day for each parcel, apart from the round-over count.
    @MainActor
    func testAPreWrittenTimelineCountsAsShownOnceADayForEachParcel() throws {
        WrittenAheadShown.reset()
        RoundOverShown.reset()
        defer { WrittenAheadShown.reset(); RoundOverShown.reset() }
        let calendar = Calendar(identifier: .gregorian)
        let morning = try XCTUnwrap(DateParser.date("2026-12-11T08:00:00Z"))
        let first = UUID()
        XCTAssertEqual(WrittenAheadShown.action, "parcel-written-ahead-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(WrittenAheadShown.action))
        XCTAssertTrue(WrittenAheadShown.take(first, now: morning, calendar: calendar))
        XCTAssertFalse(WrittenAheadShown.take(first, now: morning.addingTimeInterval(3_600), calendar: calendar))
        XCTAssertTrue(WrittenAheadShown.take(UUID(), now: morning, calendar: calendar))
        XCTAssertTrue(WrittenAheadShown.take(first, now: morning.addingTimeInterval(86_400), calendar: calendar))
        XCTAssertTrue(RoundOverShown.take(first, now: morning, calendar: calendar))
    }

    /// A delivered parcel's page says who took it and where it was addressed to, as its carrier gives them, and nothing before.
    @MainActor
    func testADeliveredParcelSaysWhoTookItAndWhereItWasAddressedTo() throws {
        let localizer = Localizer()
        localizer.language = .de
        func parcel(_ stage: TrackingStage, _ data: CarrierData?) -> Parcel {
            let id = UUID()
            var parcel = makeParcel(id: id, events: [event(id, stage, "2026-12-11T08:00:00Z")])
            parcel.carrierData = data
            return parcel
        }
        let data = CarrierData(receiverAddress: " Sample Street 1\n9999 Sampletown ", signedBy: " N. Example ")
        XCTAssertEqual(localizer.receivedBy(parcel(.delivered, data)), "N. Example")
        XCTAssertEqual(parcel(.delivered, data).deliveryAddress, "Sample Street 1\n9999 Sampletown")
        XCTAssertNil(localizer.receivedBy(parcel(.outForDelivery, data)))
        XCTAssertNil(parcel(.outForDelivery, data).deliveryAddress)
        // The recipient, in the reader's language, where the carrier gives no name; a blank name says nothing.
        XCTAssertEqual(localizer.receivedBy(parcel(.delivered, CarrierData(signedByRecipient: true))), "Empfänger")
        XCTAssertNil(localizer.receivedBy(parcel(.delivered, CarrierData(signedBy: " "))))
        XCTAssertNil(localizer.receivedBy(parcel(.delivered, nil)))

        ReceivedByShown.reset()
        DeliveryAddressShown.reset()
        defer { ReceivedByShown.reset(); DeliveryAddressShown.reset() }
        let actions = try XCTUnwrap(AnalyticsCatalog.bundled).actions
        let morning = try XCTUnwrap(DateParser.date("2026-12-11T08:00:00Z"))
        let id = UUID()
        for (shown, action) in [(ReceivedByShown, "parcel-received-by-shown"), (DeliveryAddressShown, "parcel-delivery-address-shown")] {
            XCTAssertEqual(shown.action, action)
            XCTAssertTrue(actions.contains(action))
            XCTAssertTrue(shown.take(id, now: morning))
            XCTAssertFalse(shown.take(id, now: morning))
        }
    }

    /// The rail's steps as the web's test writes its progress track: filled (#), dashed (~) or empty (.).
    @MainActor private func rail(_ parcel: Parcel) -> String {
        ExperimentalJourneyRail.steps(stage: parcel.currentStage, written: parcel.writtenAheadStep?.stage)
            .map { step in step == .filled ? "#" : step == .written ? "~" : "." }.joined()
    }

    // As src/components/ParcelDetail.writtenAhead.test.tsx: with a written step past the scans, the flag and the line
    // under the status say the carrier posts a schedule, while the stage stays the scans'.
    @MainActor
    func testAWrittenStepPastTheScansSaysItsCarrierPostsASchedule() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.date("2026-12-11T12:00:00Z"))
        let id = UUID()
        let yusuda = CarrierID(rawValue: "yusuda")
        // Yusuda's order entry, its script written ahead behind it, its "Delivered" passed.
        var script = makeParcel(id: id, events: [event(id, .registered, "2026-11-21T12:00:00Z")])
        script.carrier = yusuda
        script.writtenAheadBy = yusuda
        script.writtenAheadEvents = [
            PlannedTrackingEvent(description: "Departed from the origin hub", stage: .inTransit, occurredAt: "2026-11-24T12:00:00Z"),
            PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: "2026-12-02T12:00:00Z"),
        ]
        let page = "Yusuda posts a schedule, not real scans. The parcel may not be there yet."
        let flag = "Yusuda posts a schedule, not real scans"
        XCTAssertEqual(script.writtenAheadStep?.stage, .delivered)
        XCTAssertEqual(script.currentStage, .registered)
        // The flag and the line under the status name no step and no day.
        XCTAssertTrue(script.writtenAheadOnly)
        XCTAssertEqual(script.writtenAheadLine, .step)
        XCTAssertEqual(localizer.writtenAheadLine(for: script), page)
        XCTAssertEqual(localizer.writtenAheadFlag(for: script), flag)
        XCTAssertEqual(ParcelAttention.stalled.text(for: script, localizer, now: now), flag)
        XCTAssertEqual(ParcelAttention.notAnnounced.text(for: script, localizer, now: now), flag)
        XCTAssertEqual(ParcelAttention.customs.text(for: script, localizer, now: now), localizer.text("attention.customs"))
        // The rail runs on dashed from the label to the written delivery; the note under the line says only who to ask.
        XCTAssertEqual(rail(script), "##~~~~")
        XCTAssertTrue(script.writtenDelivery)

        // No written step has passed: the same words, the rail filled to the label alone.
        var unwritten = script
        unwritten.writtenAheadEvents = []
        XCTAssertNil(unwritten.writtenAheadStep)
        XCTAssertEqual(unwritten.writtenAheadLine, .timeline)
        XCTAssertEqual(ParcelAttention.stalled.text(for: unwritten, localizer, now: now), "Yusuda posts a schedule, not real scans")
        XCTAssertEqual(rail(unwritten), "##....")

        // A scan takes the parcel further than the written steps: nothing is said, and the rail is the scans'.
        var scanned = script
        scanned.trackingEvents.append(event(id, .inTransit, "2026-12-09T12:00:00Z"))
        XCTAssertNil(scanned.writtenAheadStep)
        XCTAssertNil(scanned.writtenAheadLine)
        XCTAssertNil(localizer.writtenAheadLine(for: scanned))
        XCTAssertNil(localizer.writtenAheadFlag(for: scanned))
        XCTAssertTrue(ParcelAttention.stalled.text(for: scanned, localizer, now: now).hasPrefix("No tracking update since"))
        XCTAssertEqual(rail(scanned), "####..")

        // Meiteshun's collection was scanned; its route, written when the order was made, runs on to customs, and a step
        // back to the registration written after it is no step forward.
        let meiteshun = CarrierID(rawValue: "mtscn")
        var collected = makeParcel(id: id, events: [event(id, .accepted, "2026-11-11T12:00:00Z")])
        collected.carrier = meiteshun
        collected.writtenAheadBy = meiteshun
        collected.writtenAheadEvents = [
            PlannedTrackingEvent(description: "Order created", stage: .registered, occurredAt: "2026-11-10T12:00:00Z"),
            PlannedTrackingEvent(description: "Departed from the sorting centre", stage: .inTransit, occurredAt: "2026-11-13T12:00:00Z"),
            PlannedTrackingEvent(description: "Customs clearance", stage: .customs, occurredAt: "2026-11-21T12:00:00Z"),
            PlannedTrackingEvent(description: "Information updated", stage: .registered, occurredAt: "2026-11-22T12:00:00Z"),
        ]
        XCTAssertEqual(collected.currentStage, .accepted)
        XCTAssertFalse(collected.writtenAheadOnly)
        XCTAssertEqual(collected.writtenAheadStep?.description, "Customs clearance")
        XCTAssertEqual(localizer.writtenAheadLine(for: collected),
                       "Meiteshun Logistics posts a schedule, not real scans. The parcel may not be there yet.")
        XCTAssertEqual(ParcelAttention.stalled.text(for: collected, localizer, now: now), "Meiteshun Logistics posts a schedule, not real scans")
        XCTAssertEqual(rail(collected), "###~..")
        // Its written steps hold no delivery: the note under the line has nothing to add.
        XCTAssertFalse(collected.writtenDelivery)
    }

    // As src/components/ParcelDetail.writtenAhead.test.tsx ("says Peek stopped checking once it did") and
    // src/peek/ParcelPage.test.tsx: once Peek stopped checking a parcel whose written "Delivered" passed weeks ago, the
    // page says so under the schedule's line and the card's flag adds it; still checked, neither does.
    @MainActor
    func testTheCarriersScheduleSaysWhenPeekStoppedChecking() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.date("2026-12-14T12:00:00Z"))
        let id = UUID()
        let yusuda = CarrierID(rawValue: "yusuda")
        // Its order entry 45 days ago, its written "Delivered" 31 days ago, and the schedule's checks stopped yesterday.
        var stopped = makeParcel(id: id, events: [event(id, .registered, "2026-10-30T12:00:00Z")])
        stopped.carrier = yusuda
        stopped.writtenAheadBy = yusuda
        stopped.writtenAheadEvents = [PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: "2026-11-13T12:00:00Z")]
        stopped.checksStoppedAt = "2026-12-13T12:00:00Z"
        XCTAssertTrue(stopped.checksStopped)
        XCTAssertEqual(stopped.writtenAheadLine, .step)
        XCTAssertEqual(localizer.writtenAheadLine(for: stopped), "Yusuda posts a schedule, not real scans. The parcel may not be there yet.")
        XCTAssertEqual(localizer.checksStoppedLine(for: stopped), "Peek stopped checking: this carrier adds no real scans.")
        XCTAssertEqual(ParcelAttention.stalled.text(for: stopped, localizer, now: now), "Yusuda’s schedule, not real scans · Peek stopped checking")
        XCTAssertEqual(localizer.writtenAheadFlag(for: stopped), "Yusuda’s schedule, not real scans · Peek stopped checking")

        // Still checked on its schedule: no second line, and the flag says the carrier posts a schedule.
        var checked = stopped
        checked.checksStoppedAt = nil
        XCTAssertFalse(checked.checksStopped)
        XCTAssertNil(localizer.checksStoppedLine(for: checked))
        XCTAssertEqual(ParcelAttention.stalled.text(for: checked, localizer, now: now), "Yusuda posts a schedule, not real scans")
        // With no written step to name, a stop says nothing: the schedule's words stay as they were.
        var unwritten = stopped
        unwritten.writtenAheadEvents = []
        XCTAssertFalse(unwritten.checksStopped)
        XCTAssertNil(localizer.checksStoppedLine(for: unwritten))
        XCTAssertEqual(ParcelAttention.stalled.text(for: unwritten, localizer, now: now), "Yusuda posts a schedule, not real scans")
        // A real scan past the written step: nothing named, nothing said of the stop.
        var scanned = stopped
        scanned.trackingEvents.append(event(id, .inTransit, "2026-12-01T12:00:00Z"))
        XCTAssertNil(localizer.checksStoppedLine(for: scanned))

        // In the reader's language.
        localizer.language = .de
        XCTAssertEqual(ParcelAttention.stalled.text(for: stopped, localizer, now: now),
                       "Zeitplan von Yusuda, keine echten Scans · Peek prüft nicht mehr")
    }

    // As src/lib/parcelStatus.ts (`writtenAheadStep`): which written step is named, and when none is.
    func testTheWrittenStepFollowsTheWebsRule() throws {
        let id = UUID()
        let written = { (stage: TrackingStage, at: String) in PlannedTrackingEvent(description: stage.rawValue, stage: stage, occurredAt: at) }
        var parcel = makeParcel(id: id, events: [event(id, .inTransit, "2026-11-10T12:00:00Z")])
        parcel.carrier = .gzyl
        parcel.writtenAheadBy = .gzyl
        // Two steps at one time: the later in the list.
        parcel.writtenAheadEvents = [written(.inTransit, "2026-11-12T12:00:00Z"), written(.customs, "2026-11-12T12:00:00Z")]
        XCTAssertEqual(parcel.writtenAheadStep?.stage, .customs)
        parcel.writtenAheadEvents = [written(.customs, "2026-11-12T12:00:00Z"), written(.inTransit, "2026-11-12T12:00:00Z")]
        XCTAssertEqual(parcel.writtenAheadStep?.stage, .inTransit)
        // The newest, wherever it stands in the list.
        parcel.writtenAheadEvents = [written(.outForDelivery, "2026-11-14T12:00:00Z"), written(.customs, "2026-11-12T12:00:00Z")]
        XCTAssertEqual(parcel.writtenAheadStep?.stage, .outForDelivery)
        // A step at a scan's own time, or before it, is not past it; one without a time is not dated at all.
        parcel.writtenAheadEvents = [written(.customs, "2026-11-10T12:00:00Z"), written(.outForDelivery, "2026-11-09T12:00:00Z"),
                                     written(.delivered, "soon")]
        XCTAssertNil(parcel.writtenAheadStep)
        // A step back from the parcel's stage, even after its scans: customs and an exception stand with in transit, a
        // registration behind it.
        parcel.writtenAheadEvents = [written(.registered, "2026-11-12T12:00:00Z")]
        XCTAssertNil(parcel.writtenAheadStep)
        parcel.writtenAheadEvents = [written(.exception, "2026-11-12T12:00:00Z")]
        XCTAssertEqual(parcel.writtenAheadStep?.stage, .exception)

        // A waiting row, or a status Peek saw at a check (the check's time), is no scan the step must come after.
        parcel.writtenAheadEvents = [written(.delivered, "2026-11-12T12:00:00Z")]
        var waiting = parcel
        waiting.trackingEvents.append(event(id, .pending, "2026-11-13T12:00:00Z"))
        XCTAssertEqual(waiting.writtenAheadStep?.stage, .delivered)
        var seen = parcel
        var observed = event(id, .inTransit, "2026-11-13T12:00:00Z")
        observed.observed = true
        seen.trackingEvents.append(observed)
        XCTAssertEqual(seen.writtenAheadStep?.stage, .delivered)
        var later = parcel
        later.trackingEvents.append(event(id, .inTransit, "2026-11-13T12:00:00Z"))
        XCTAssertNil(later.writtenAheadStep)
        // With no scan at all, any step whose time has passed.
        var bare = parcel
        bare.trackingEvents = []
        XCTAssertEqual(bare.writtenAheadStep?.stage, .delivered)

        // Delivered or returned by a scan, archived, or a carrier that writes nothing ahead: none.
        for stage in [TrackingStage.delivered, .returned] {
            var ended = parcel
            ended.trackingEvents = [event(id, stage, "2026-11-01T12:00:00Z")]
            XCTAssertNil(ended.writtenAheadStep, "\(stage)")
            XCTAssertNil(ended.writtenAheadLine, "\(stage)")
        }
        var archived = parcel
        archived.archivedAt = "2026-12-01T12:00:00Z"
        XCTAssertNil(archived.writtenAheadStep)
        var plain = parcel
        plain.writtenAheadBy = nil
        XCTAssertNil(plain.writtenAheadStep)
        var none = parcel
        none.writtenAheadEvents = nil
        XCTAssertNil(none.writtenAheadStep)
    }

    // As src/peek/ParcelPage.test.tsx: a written delivery after a real scan is named, the note only who to ask; a scan newer
    // than it leaves nothing to name, and the note says the carrier shows estimates.
    func testAWrittenDeliveryAfterARealScanIsNamedUntilAScanIsNewer() {
        let id = UUID()
        var parcel = makeParcel(id: id, events: [event(id, .inTransit, "2026-11-01T12:00:00Z")])
        parcel.carrier = .gzyl
        parcel.writtenAheadBy = .gzyl
        parcel.writtenAheadEvents = [PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: "2026-11-26T12:00:00Z")]
        XCTAssertEqual(parcel.currentStage, .inTransit)
        XCTAssertEqual(parcel.writtenAheadLine, .step)
        XCTAssertTrue(parcel.writtenDelivery)
        var newer = parcel
        newer.trackingEvents = [event(id, .inTransit, "2026-11-29T12:00:00Z")]
        XCTAssertNil(newer.writtenAheadLine)
        XCTAssertTrue(newer.writtenDelivery)
    }

    /// The written step's line counts as `parcel-written-ahead-step-shown` once a day for each parcel, apart from the
    /// pre-written timeline's, which it takes the place of.
    @MainActor
    func testAWrittenStepCountsAsShownOnceADayForEachParcelApartFromThePreWrittenTimeline() throws {
        WrittenAheadShown.reset()
        WrittenAheadStepShown.reset()
        defer { WrittenAheadShown.reset(); WrittenAheadStepShown.reset() }
        let calendar = Calendar(identifier: .gregorian)
        let morning = try XCTUnwrap(DateParser.date("2026-12-11T08:00:00Z"))
        let first = UUID()
        XCTAssertEqual(WrittenAheadStepShown.action, "parcel-written-ahead-step-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(WrittenAheadStepShown.action))
        XCTAssertTrue(WrittenAheadLine.step.shown === WrittenAheadStepShown)
        XCTAssertTrue(WrittenAheadLine.timeline.shown === WrittenAheadShown)
        XCTAssertTrue(WrittenAheadStepShown.take(first, now: morning, calendar: calendar))
        XCTAssertFalse(WrittenAheadStepShown.take(first, now: morning.addingTimeInterval(3_600), calendar: calendar))
        XCTAssertTrue(WrittenAheadStepShown.take(UUID(), now: morning, calendar: calendar))
        XCTAssertTrue(WrittenAheadStepShown.take(first, now: morning.addingTimeInterval(86_400), calendar: calendar))
        XCTAssertTrue(WrittenAheadShown.take(first, now: morning, calendar: calendar))
    }

    // As src/components/TrackingJournal.test.tsx: the line says the steps are the carrier's schedule, also when none of
    // them is a delivery, and another carrier's are only predictions.
    @MainActor func testThePredictionsLineNamesTheCarriersSchedule() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.date("2024-09-20T00:00:00Z"))
        let id = UUID()
        var parcel = makeParcel(id: id, events: [event(id, .accepted, "2024-09-07T10:00:00Z")])
        parcel.carrier = CarrierID(rawValue: "lingdong")
        parcel.writtenAheadBy = parcel.carrier
        parcel.writtenAheadEvents = [
            PlannedTrackingEvent(description: "Arrived at the port of origin", stage: .inTransit, occurredAt: "2024-09-09T01:00:00Z"),
            PlannedTrackingEvent(description: "Export clearance completed", stage: .customs, occurredAt: "2024-09-10T03:00:00Z"),
        ]
        XCTAssertEqual(parcel.predictedLine(now: now), .steps(parcel.writtenAheadEvents!.reversed()))
        XCTAssertEqual(localizer.text(PredictedLine.noteKey(writtenAhead: true), ["carrier": "Lingdong"]), "Lingdong’s schedule, not real scans.")
        XCTAssertEqual(PredictedLine.noteKey(writtenAhead: false), "timeline.predicted.note")
    }

    /// A parcel out for delivery is on its round only while the round lasts: until `delivery_round_ends_at`, or without it
    /// until the end of the scan's day. One left out for delivery days ago is on none.
    func testAParcelIsOnItsDeliveryRoundOnlyUntilTheRoundIsOver() throws {
        let id = UUID()
        // The server's moment: Sydney's midnight after a scan at 07:10 there.
        var out = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-05T08:00:00Z"), event(id, .outForDelivery, "2026-08-05T21:10:00Z")])
        out.deliveryRoundEndsAt = "2026-08-07T00:00:00+10:00"
        XCTAssertTrue(out.isOnDeliveryRound(now: DateParser.date("2026-08-06T13:59:59Z")!))
        XCTAssertFalse(out.isOnDeliveryRound(now: DateParser.date("2026-08-06T14:00:00Z")!))
        XCTAssertFalse(out.isOnDeliveryRound(now: DateParser.date("2026-08-10T09:00:00Z")!))

        // Without it, the end of the scan's day on the device's calendar.
        let day = try XCTUnwrap(DateParser.deliveryDate("2026-08-06"))
        let next = try XCTUnwrap(DateParser.deliveryDate("2026-08-07"))
        let scanned = try XCTUnwrap(Calendar.current.date(bySettingHour: 7, minute: 10, second: 0, of: day))
        var older = makeParcel(id: id, events: [event(id, .outForDelivery, DateParser.isoString(scanned))])
        XCTAssertEqual(older.deliveryRoundEnd, next)
        XCTAssertTrue(older.isOnDeliveryRound(now: next.addingTimeInterval(-1)))
        XCTAssertFalse(older.isOnDeliveryRound(now: next))
        XCTAssertFalse(older.isOnDeliveryRound(now: next.addingTimeInterval(4 * 86_400)))

        // A scan dated by its day alone starts that day at `occurredAt`, in the carrier's zone.
        older.trackingEvents[0].occurredAt = "2026-08-05T22:00:00Z"
        older.trackingEvents[0].day = "2026-08-06"
        XCTAssertEqual(older.deliveryRoundEnd, DateParser.date("2026-08-06T22:00:00Z"))

        // A scan with no moment, or another stage, says nothing of a round.
        var undated = makeParcel(id: id, events: [event(id, .outForDelivery, "")])
        XCTAssertTrue(undated.isOnDeliveryRound(now: next))
        undated.trackingEvents = [event(id, .inTransit, "2026-08-06T05:00:00Z")]
        XCTAssertNil(undated.deliveryRoundEnd)
        XCTAssertFalse(undated.isOnDeliveryRound(now: day))
    }

    /// The widgets and a Mac's menu bar put a parcel out for delivery first, with the bicycle, only while its round lasts.
    @MainActor
    func testTheWidgetPutsFirstOnlyAParcelWhoseDeliveryRoundLasts() throws {
        let localizer = Localizer()
        localizer.language = .en
        let id = UUID()
        var out = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-05T08:00:00Z"), event(id, .outForDelivery, "2026-08-05T21:10:00Z")])
        out.deliveryRoundEndsAt = "2026-08-07T00:00:00+10:00"
        let during = try XCTUnwrap(ParcelStore.nextDeliveries(of: [out], localizer: localizer, now: DateParser.date("2026-08-06T13:59:59Z")!).first)
        XCTAssertTrue(during.isOutForDelivery)
        let after = try XCTUnwrap(ParcelStore.nextDeliveries(of: [out], localizer: localizer, now: DateParser.date("2026-08-09T09:00:00Z")!).first)
        XCTAssertFalse(after.isOutForDelivery)
    }

    /// A round the server lets last days after its own (China Post's, `delivery_round_over_at` before
    /// `delivery_round_ends_at`): the widgets stop putting the parcel first once its day is over, while the flag for no
    /// update waits for the round's end.
    @MainActor
    func testARoundThatLastsDaysStopsLeadingTheWidgetsWhenItsDayEnds() throws {
        let localizer = Localizer()
        localizer.language = .en
        let id = UUID()
        var out = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-05T08:00:00Z"), event(id, .outForDelivery, "2026-08-05T21:10:00Z")])
        out.deliveryRoundEndsAt = "2026-08-10T00:00:00+10:00"
        out.deliveryRoundOverAt = "2026-08-07T00:00:00+10:00"
        let dayOver = try XCTUnwrap(DateParser.date("2026-08-06T14:00:00Z"))
        let ends = try XCTUnwrap(DateParser.date("2026-08-09T14:00:00Z"))
        XCTAssertEqual(out.deliveryRoundDayEnd, dayOver)
        XCTAssertEqual(out.deliveryRoundEnd, ends)
        XCTAssertTrue(out.isOnDeliveryRound(now: dayOver.addingTimeInterval(-1)))
        XCTAssertFalse(out.isOnDeliveryRound(now: dayOver))
        let published = try XCTUnwrap(ParcelStore.nextDeliveries(of: [out], localizer: localizer, now: dayOver.addingTimeInterval(-60)).first)
        XCTAssertTrue(published.isOutForDelivery)
        XCTAssertEqual(published.roundEndsAt, dayOver)
        XCTAssertFalse(try XCTUnwrap(ParcelStore.nextDeliveries(of: [out], localizer: localizer, now: dayOver).first).isOutForDelivery)
        XCTAssertNil(out.attention(now: dayOver))
        XCTAssertNil(out.attention(now: ends.addingTimeInterval(-1)))
        XCTAssertEqual(out.attention(now: ends), .stalled)
        // A parcel read through a link keeps both moments.
        let shared = Parcel(shared: PublicPackage(
            id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .chinaPost, createdAt: "2026-08-01T08:00:00Z",
            deliveryRoundEndsAt: out.deliveryRoundEndsAt, deliveryRoundOverAt: out.deliveryRoundOverAt, syncStatus: .ok,
            carrierData: PublicPackageCarrierData(), notificationsMuted: false, trackingEvents: out.trackingEvents
        ))
        XCTAssertFalse(shared.isOnDeliveryRound(now: dayOver))
        // Without the day's end, an older server's answer: the round's end, as before.
        out.deliveryRoundOverAt = nil
        XCTAssertTrue(out.isOnDeliveryRound(now: dayOver))
    }

    /// A parcel on today's round is listed among today's, whichever day the carrier's estimate named.
    func testAParcelOnTodaysRoundIsListedAmongTodays() throws {
        let id = UUID()
        var out = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-05T08:00:00Z"), event(id, .outForDelivery, "2026-08-05T21:10:00Z")])
        out.expectedDelivery = "2026-08-09"
        out.deliveryRoundEndsAt = "2026-08-10T00:00:00+10:00"
        out.deliveryRoundOverAt = "2026-08-07T00:00:00+10:00"
        let dayOver = try XCTUnwrap(DateParser.date("2026-08-06T14:00:00Z"))
        let kind = { (parcel: Parcel, now: Date) in ParcelOrganizer.sections(from: [parcel], now: now).first?.kind }
        XCTAssertEqual(kind(out, dayOver.addingTimeInterval(-1)), .today)
        XCTAssertEqual(kind(out, dayOver), .active)
        // Another stage keeps its estimate's day.
        var moved = out
        moved.trackingEvents = Array(out.trackingEvents.dropLast())
        XCTAssertEqual(kind(moved, dayOver.addingTimeInterval(-1)), .active)
    }

    /// Published during the round, the parcel stops leading the widgets when the round ends, while the app stays closed:
    /// the widget's timeline has an entry then.
    @MainActor
    func testTheWidgetLetsAParcelWaitAmongTheOthersOnceItsRoundEnds() throws {
        let localizer = Localizer()
        localizer.language = .en
        let id = UUID()
        var out = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-05T08:00:00Z"), event(id, .outForDelivery, "2026-08-05T21:10:00Z")])
        out.deliveryRoundEndsAt = "2026-08-07T00:00:00+10:00"
        let ends = try XCTUnwrap(DateParser.date("2026-08-07T00:00:00+10:00"))
        let before = ends.addingTimeInterval(-60)
        let published = try XCTUnwrap(ParcelStore.nextDeliveries(of: [out], localizer: localizer, now: before).first)
        XCTAssertEqual(published.roundEndsAt, ends)
        let stillOut = widgetParcel(label: "Still out", outForDelivery: true)
        let coming = widgetParcel(label: "Coming", outForDelivery: false)
        let parcels = DeliveryWidgetSelection.parcels(onTheWay: [published, stillOut, coming], delivered: [], now: before)
        XCTAssertTrue(DeliveryWidgetDays.changes(in: parcels, after: before).contains(ends))
        XCTAssertEqual(DeliveryWidgetSelection.listed(parcels, now: before).map(\.id), [published.id, stillOut.id, coming.id])
        let listed = DeliveryWidgetSelection.listed(parcels, now: ends)
        XCTAssertEqual(listed.map(\.id), [stillOut.id, published.id, coming.id])
        XCTAssertEqual(listed.map(\.isOutForDelivery), [true, false, false])
        // An app's parcel published after the round ended carries no end.
        XCTAssertNil(try XCTUnwrap(ParcelStore.nextDeliveries(of: [out], localizer: localizer, now: ends).first).roundEndsAt)
    }

    /// Once its round's day is over with no scan since, a widget's row and card say the parcel is in transit, not out
    /// for delivery: from that moment while the app stays closed, and as the app publishes it then, until a scan comes.
    @MainActor
    func testAWidgetRowSaysInTransitOnceTheRoundsDayIsOver() throws {
        let localizer = Localizer()
        localizer.language = .en
        let id = UUID()
        var out = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-05T08:00:00Z"), event(id, .outForDelivery, "2026-08-05T21:10:00Z")])
        out.deliveryRoundEndsAt = "2026-08-07T00:00:00+10:00"
        let ends = try XCTUnwrap(DateParser.date("2026-08-07T00:00:00+10:00"))
        var published = try XCTUnwrap(ParcelStore.nextDeliveries(of: [out], localizer: localizer, now: ends.addingTimeInterval(-60)).first)
        published.card = DeliveryWidgetCard(surface: [], ink: [], status: "Out for delivery", pictures: "test", scale: 2)
        XCTAssertEqual([published.stage?.status, published.detail], ["Out for delivery", "Out for delivery"])
        let during = published.worded(at: ends.addingTimeInterval(-1))
        XCTAssertEqual([during.stage?.status, during.detail, during.card?.status], ["Out for delivery", "Out for delivery", "Out for delivery"])
        let over = published.worded(at: ends)
        XCTAssertEqual([over.stage?.status, over.detail, over.card?.status], ["In transit", "In transit", "In transit"])
        XCTAssertEqual(over.stage?.symbol, TrackingStage.inTransit.metadata.symbol)
        XCTAssertEqual(over.stage?.tint, ExperimentalPalette.tintHex(for: .inTransit))
        // Published after the round's day, as the widget would have worded it.
        let after = try XCTUnwrap(ParcelStore.nextDeliveries(of: [out], localizer: localizer, now: ends).first)
        XCTAssertEqual([after.stage?.status, after.detail], ["In transit", "In transit"])
        XCTAssertNil(after.afterRound)
        // A new round: out for delivery again.
        out.trackingEvents.append(event(id, .outForDelivery, "2026-08-07T21:10:00Z"))
        out.deliveryRoundEndsAt = "2026-08-09T00:00:00+10:00"
        let next = try XCTUnwrap(ParcelStore.nextDeliveries(of: [out], localizer: localizer, now: XCTUnwrap(DateParser.date("2026-08-07T22:00:00Z"))).first)
        XCTAssertEqual(next.stage?.status, "Out for delivery")
    }

    /// The round ends at midnight on the carrier's clock, which may fall between two of the device's: from that moment,
    /// not from the device's next midnight, the widget takes the parcel out of Next up and Arriving today, as the app
    /// does, and not before it.
    @MainActor
    func testAParcelWhoseRoundEndedStopsLeadingTheWidgetsCards() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        localizer.language = .en
        let calendar = Calendar.current
        let thursday = try XCTUnwrap(DateParser.deliveryDate("2026-11-12"))
        let morning = try XCTUnwrap(calendar.date(bySettingHour: 9, minute: 0, second: 0, of: thursday))
        // The carrier's day ends at 18:00 on this device's clock: its zone is six hours east of the device's.
        let ends = try XCTUnwrap(calendar.date(bySettingHour: 18, minute: 0, second: 0, of: thursday))
        let evening = ends.addingTimeInterval(30 * 60)
        let outID = UUID(), laterID = UUID()
        var out = makeParcel(id: outID, events: [
            event(outID, .inTransit, DateParser.isoString(morning.addingTimeInterval(-20 * 3_600))),
            event(outID, .outForDelivery, DateParser.isoString(morning.addingTimeInterval(-3_600))),
        ])
        out.expectedDelivery = "2026-11-12"
        out.deliveryRoundEndsAt = DateParser.isoString(ends)
        var coming = makeParcel(id: laterID, events: [
            event(laterID, .inTransit, DateParser.isoString(morning.addingTimeInterval(-2 * 3_600))),
        ])
        coming.expectedDelivery = "2026-11-14"
        let parcels = [out, coming]

        // Published in the morning, during the round: the parcel out for delivery is Next up.
        let published = ParcelStore.widgetDeliveries(of: parcels, localizer: localizer, now: morning)
        XCTAssertEqual(published.first { $0.nextUp == true }?.id, outID)
        XCTAssertEqual(ParcelOrganizer.nextDelivery(from: parcels, now: evening)?.id, laterID)

        // The widget, the app closed since the morning: still Next up a minute before the round ends.
        let before = DeliveryWidgetSelection.listed(published, now: ends.addingTimeInterval(-60))
        XCTAssertEqual(before.first { $0.nextUp == true }?.id, outID)
        XCTAssertEqual(before.first { $0.id == outID }?.section, "today")
        // And once it has ended, as the app has it.
        let listed = DeliveryWidgetSelection.listed(published, now: evening)
        XCTAssertEqual(listed.first { $0.nextUp == true }?.id, laterID)
        XCTAssertEqual(DeliveryWidgetList.cardOrder(listed).first?.id, laterID)
        XCTAssertEqual(listed.first { $0.id == outID }?.section, "attention")
        XCTAssertTrue(DeliveryWidgetDays.changes(in: published, after: morning).contains(ends))
    }

    @MainActor
    func testCompletionDatesUseRelativeLabelsForFinalEvents() throws {
        let localizer = Localizer()
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.deliveryDate("2026-09-09"))
        let id = UUID()
        for stage in [TrackingStage.delivered, .returned] {
            for (value, expected) in [("2026-09-08", "yesterday"), ("2026-09-09", "today"), ("2026-09-10", "tomorrow"), ("2026-09-12", "Sat 12 Sep")] {
                let day = try XCTUnwrap(DateParser.deliveryDate(value))
                let late = try XCTUnwrap(Calendar.current.date(bySettingHour: 23, minute: 55, second: 0, of: day))
                let parcel = makeParcel(id: id, events: [event(id, stage, DateParser.isoString(late))])
                XCTAssertEqual(localizer.parcelCompletionDate(parcel, now: now), expected)
            }
        }
        XCTAssertNil(localizer.parcelCompletionDate(makeParcel(id: id, events: [event(id, .inTransit, DateParser.isoString(now))]), now: now))
        XCTAssertNil(localizer.parcelCompletionDate(makeParcel(id: id, events: [event(id, .delivered, "invalid")]), now: now))
    }

    /// The app last opened late on Thursday: on Friday the widgets and Siri say "expected today" for the parcel expected then and
    /// "yesterday" for Thursday evening's delivery, and on Saturday the passed estimate gives way to the status.
    @MainActor
    func testTheWidgetsDaysFollowTheClockWhileTheAppStaysClosed() throws {
        let localizer = Localizer()
        localizer.language = .en
        let calendar = Calendar.current
        let thursday = try XCTUnwrap(DateParser.deliveryDate("2026-11-12"))
        let lateThursday = try XCTUnwrap(calendar.date(bySettingHour: 23, minute: 30, second: 0, of: thursday))
        let friday = try XCTUnwrap(calendar.date(byAdding: .day, value: 1, to: thursday))
        let saturday = try XCTUnwrap(calendar.date(byAdding: .day, value: 2, to: thursday))
        let coming = UUID(), arrived = UUID()
        var expected = makeParcel(id: coming, events: [event(coming, .inTransit, DateParser.isoString(thursday.addingTimeInterval(8 * 3_600)))])
        expected.expectedDelivery = "2026-11-13"
        let delivered = makeParcel(id: arrived, events: [event(arrived, .delivered, DateParser.isoString(thursday.addingTimeInterval(19.9 * 3_600)))])

        let published = ParcelStore.widgetDeliveries(of: [expected, delivered], localizer: localizer, now: lateThursday)
        XCTAssertEqual(published.map(\.detail), ["expected tomorrow", "today"])
        // Where a row holds one or the other, the parcel on its way keeps its day, the delivered one its stage.
        XCTAssertEqual(published.map(\.dayAlone), [true, nil])
        // On Tuesday the parcel last scanned on Thursday morning has gone four days without a scan, and needs the reader.
        let tuesday = try XCTUnwrap(calendar.date(byAdding: .day, value: 5, to: thursday))
        XCTAssertEqual(DeliveryWidgetDays.changes(in: published, after: lateThursday), [friday, saturday, tuesday])
        XCTAssertEqual(published.first?.worded(at: tuesday).section, "attention")
        XCTAssertEqual(DeliveryWidgetSelection.listed(published, now: lateThursday).map(\.detail), ["expected tomorrow", "today"])

        let fridayMorning = friday.addingTimeInterval(8 * 3_600)
        XCTAssertEqual(DeliveryWidgetSelection.listed(published, now: fridayMorning).map(\.detail), ["expected today", "yesterday"])
        let snapshot = DeliveryWidgetSnapshot(generatedAt: lateThursday, languageCode: "en", parcels: published)
        XCTAssertTrue(NextDeliveryAnswer.text(snapshot: snapshot, copy: ExtensionLocalizer(languageCode: "en"), now: fridayMorning)
            .hasSuffix(": expected today."))

        // A day later the estimate has passed, and the delivery has left the widgets.
        XCTAssertEqual(DeliveryWidgetSelection.listed(published, now: saturday.addingTimeInterval(8 * 3_600)).map(\.detail), ["In transit"])
    }

    /// A parcel the carrier has only the label of gives the carrier's day as any other: on the widgets, the list, a
    /// shared card and its page, with no word on whose estimate it is. Where a line holds one or the other, it keeps its
    /// stage until the parcel moves.
    @MainActor
    func testALabelsDayIsGivenAsAnyOther() throws {
        let localizer = Localizer()
        localizer.language = .fr
        let now = try XCTUnwrap(DateParser.date("2026-11-27T15:00:00Z"))
        let id = UUID()
        var labelOnly = makeParcel(id: id, events: [event(id, .registered, "2026-11-26T12:33:00Z")])
        labelOnly.expectedDelivery = "2026-11-27"

        let published = try XCTUnwrap(ParcelStore.nextDeliveries(of: [labelOnly], localizer: localizer, now: now,
                                                                  midnights: DeliveryWidgetDays.midnights(after: now)).first)
        XCTAssertEqual(published.listLine.day, "prévu aujourd’hui")
        XCTAssertEqual(published.listLine.status, localizer.widgetStatus(labelOnly, now: now))
        XCTAssertNil(published.dayAlone)
        XCTAssertEqual(localizer.sharedParcelDetail(labelOnly, now: now), "Prévu aujourd’hui")
        XCTAssertEqual(localizer.parcelPageDate(labelOnly, frozen: false, now: now)?.text, "Prévu\u{00a0}: aujourd’hui")
        localizer.language = .en
        XCTAssertEqual(localizer.parcelExpectedDay(labelOnly, now: now), "expected today")
        XCTAssertEqual(localizer.parcelExpectedDay(labelOnly, peekAi: true, now: now), "expected today", "No “?” without Peek AI's doubt")
        XCTAssertEqual(localizer.parcelPageDate(labelOnly, frozen: false, now: now)?.text, "Expected: today")
        XCTAssertFalse(localizer.parcelPeekAiDoubts(labelOnly, shown: true, now: now))
        localizer.language = .fr

        var moving = labelOnly
        moving.trackingEvents.append(event(id, .inTransit, "2026-11-27T06:00:00Z"))
        let carried = try XCTUnwrap(ParcelStore.nextDeliveries(of: [moving], localizer: localizer, now: now).first)
        XCTAssertEqual(carried.listLine.day, "prévu aujourd’hui")
        XCTAssertEqual(carried.dayAlone, true)
    }

    /// A parcel at customs, under Needs attention: a row too narrow for its stage and its day keeps "At customs", which
    /// its day alone would read as on its way.
    @MainActor
    func testAParcelThatNeedsTheReaderKeepsItsStageWhereTheLineHoldsOne() throws {
        let localizer = Localizer()
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.date("2026-11-27T15:00:00Z"))
        let id = UUID()
        var atCustoms = makeParcel(id: id, events: [event(id, .inTransit, "2026-11-26T08:00:00Z"),
                                                    event(id, .customs, "2026-11-27T06:00:00Z")])
        atCustoms.expectedDelivery = "2026-11-27"

        let published = try XCTUnwrap(ParcelStore.nextDeliveries(of: [atCustoms], localizer: localizer, now: now).first)
        XCTAssertEqual(published.listLine.day, "expected today")
        XCTAssertNil(published.dayAlone)
    }

    /// The app publishes where its list puts each parcel, which one is its Next up, and the carrier shown, and the last
    /// steps of the first parcels, latest first, for a large widget's card.
    @MainActor
    func testTheStorePublishesEachParcelsSectionNextUpAndLastSteps() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        localizer.language = .en
        let calendar = Calendar.current
        let thursday = try XCTUnwrap(DateParser.deliveryDate("2026-11-12"))
        let now = try XCTUnwrap(calendar.date(bySettingHour: 12, minute: 0, second: 0, of: thursday))
        let hoursAgo = { (hours: Double) in DateParser.isoString(now.addingTimeInterval(-hours * 3_600)) }
        let courierID = UUID(), busyID = UUID(), arrivedID = UUID()
        var courier = makeParcel(id: courierID, events: [event(courierID, .inTransit, hoursAgo(26)), event(courierID, .outForDelivery, hoursAgo(2))])
        courier.expectedDelivery = "2026-11-12"
        let busy = makeParcel(id: busyID, events: (1...6).map { hour in
            TrackingEvent(id: UUID(), packageID: busyID, stage: .inTransit, description: "Step \(hour)", occurredAt: hoursAgo(Double(hour)))
        }.shuffled())
        // The first of the others is held by the carrier, and needs the reader.
        let others = (0..<8).map { index in
            let id = UUID()
            return makeParcel(id: id, events: [event(id, index == 0 ? .exception : .inTransit, hoursAgo(10 + Double(index)))])
        }
        let quiet = makeParcel(events: [])
        let arrived = makeParcel(id: arrivedID, events: [event(arrivedID, .delivered, hoursAgo(3))])

        let published = ParcelStore.widgetDeliveries(of: [quiet, arrived, busy, courier] + others, localizer: localizer, now: now)
        XCTAssertEqual(published.count, 12)
        XCTAssertEqual(published.map(\.carrierId), Array(repeating: "ups", count: 12))
        XCTAssertEqual(published.filter { $0.nextUp == true }.map(\.id), [courierID])
        XCTAssertTrue(published.allSatisfy { $0.nextUp != nil && $0.section != nil })
        let section = { (id: UUID) in published.first { $0.id == id }?.section }
        XCTAssertEqual([section(courierID), section(busyID), section(others[0].id), section(quiet.id), section(arrivedID)],
                       ["today", "active", "attention", "active", "delivered"])

        let steps = try XCTUnwrap(published.first { $0.id == busyID }?.steps)
        XCTAssertEqual(steps.map(\.text), ["Step 1", "Step 2", "Step 3", "Step 4"])
        XCTAssertEqual(steps.map(\.clock), ["11:00", "10:00", "09:00", "08:00"])
        XCTAssertEqual(steps.first?.time(now: now, locale: Locale(identifier: "en")), "11:00")
        // Only the first parcels carry steps; a parcel without events has none.
        XCTAssertTrue(published.prefix(DeliveryWidgetSelection.limit).allSatisfy { $0.steps != nil })
        XCTAssertEqual(published.dropFirst(DeliveryWidgetSelection.limit).map(\.steps), [nil, nil, nil, nil])
        XCTAssertNil(ParcelStore.widgetDeliveries(of: [quiet], localizer: localizer, now: now).first?.steps)

        // Those delivered more than a day ago, however many, leave the widgets' words as they are without them.
        let old = (0..<20).map { index in
            let id = UUID()
            return makeParcel(id: id, events: [event(id, .delivered, hoursAgo(24 * Double(index + 1)))])
        }
        XCTAssertEqual(ParcelStore.widgetDeliveries(of: old + [quiet, arrived, busy, courier] + others, localizer: localizer, now: now), published)
    }

    /// A widget's step without a place has the name of its town on the map, and no country: the map's line ends there, the
    /// carrier named none.
    @MainActor
    func testAWidgetsStepWithoutAPlaceNamesItsTownOnTheMapAndNoCountry() throws {
        let localizer = Localizer()
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.date("2026-11-12T12:00:00Z"))
        let id = UUID()
        func place(_ location: String?, _ place: EventPlace) -> String? {
            var scan = event(id, .inTransit, "2026-11-12T08:00:00Z")
            scan.location = location
            scan.place = place
            return ParcelStore.widgetDeliveries(of: [makeParcel(id: id, events: [scan])], localizer: localizer, now: now).first?.steps?.first?.place
        }
        let zurich = EventPlace(latitude: 47.367, longitude: 8.55, precision: .city, country: "CH", name: "Zürich")
        let china = EventPlace(latitude: 35, longitude: 105, precision: .country, country: "CN", name: "China")
        XCTAssertEqual(place(nil, zurich), "Zürich")
        XCTAssertNil(place(nil, china))
        XCTAssertEqual(place("China", china), "China")
    }

    /// A large widget's last steps are the first rows of the parcel's page: another carrier's copy of a scan is none of
    /// them unless its scan is missing, two scans of one minute stand in the page's order, and the owner's mark leads.
    @MainActor
    func testAWidgetsLastStepsAreTheFirstRowsOfTheParcelsPage() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.date("2026-11-12T12:00:00Z"))
        let id = UUID()
        func scan(_ stage: TrackingStage, _ words: String, _ time: String, copyOf: UUID? = nil, order: Int? = nil) -> TrackingEvent {
            var event = TrackingEvent(id: UUID(), packageID: id, stage: stage, description: words, occurredAt: "2026-11-12T\(time):00Z")
            event.relayOf = copyOf
            event.tieOrder = order
            return event
        }
        func steps(_ scans: [TrackingEvent], markedAt: String? = nil) -> [String]? {
            var parcel = makeParcel(id: id, events: scans)
            parcel.markedDeliveredAt = markedAt
            let page = parcel.journalEntries.prefix(DeliveryWidgetSelection.steps).map { $0.event.isMarked ? "Marked as delivered by you" : $0.event.description }
            let shown = ParcelStore.widgetDeliveries(of: [parcel], localizer: localizer, now: now).first?.steps?.map(\.text)
            XCTAssertEqual(shown, page, "The page's own rows")
            return shown
        }
        // The answer's order says nothing, so each case is read both ways round.
        func check(_ scans: [TrackingEvent], markedAt: String? = nil, _ expected: [String], line: UInt = #line) {
            XCTAssertEqual(steps(scans, markedAt: markedAt), expected, line: line)
            XCTAssertEqual(steps(scans.reversed(), markedAt: markedAt), expected, line: line)
        }

        // Another carrier's copy, five minutes after the scan it repeats, takes no older scan's line.
        let older = ["Collected", "Sorted", "Left the hub"].enumerated().map { scan(.inTransit, $1, "0\($0 + 5):00") }
        let arrived = scan(.inTransit, "Arrived in Lyon", "10:00")
        check(older + [arrived, scan(.inTransit, "Arrival, Lyon", "10:05", copyOf: arrived.id)],
              ["Arrived in Lyon", "Left the hub", "Sorted", "Collected"])
        // One whose scan isn't in the answer keeps its line.
        check([arrived, scan(.inTransit, "Arrival, Lyon", "10:05", copyOf: UUID())], ["Arrival, Lyon", "Arrived in Lyon"])

        // Two scans of one minute: the one further along first, then the order their carrier listed them in.
        check([scan(.inTransit, "Left Lyon", "08:00"), scan(.outForDelivery, "With the courier", "08:00")], ["With the courier", "Left Lyon"])
        check([scan(.inTransit, "Unloaded", "08:00", order: 1), scan(.inTransit, "Loaded", "08:00", order: 2)], ["Loaded", "Unloaded"])

        // The delivery its owner marked leads, and counts as one of the steps.
        check(older + [arrived], markedAt: "2026-11-12T11:00:00Z", ["Marked as delivered by you", "Arrived in Lyon", "Left the hub", "Sorted"])
    }

    /// Published late on Thursday, Friday's parcel moves under Arriving today at midnight and leads as Next up, and
    /// Thursday's goes back under On the way. The steps then name their weekday, so the widget is drawn again at the
    /// midnight after each.
    @MainActor
    func testTheParcelsWidgetsSectionsAndNextUpFollowTheDay() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        localizer.language = .en
        let calendar = Calendar.current
        let thursday = try XCTUnwrap(DateParser.deliveryDate("2026-11-12"))
        let lateThursday = try XCTUnwrap(calendar.date(bySettingHour: 23, minute: 30, second: 0, of: thursday))
        let friday = try XCTUnwrap(calendar.date(byAdding: .day, value: 1, to: thursday))
        let fridayMorning = friday.addingTimeInterval(8 * 3_600)
        let thursdays = UUID(), fridays = UUID()
        var due = makeParcel(id: thursdays, events: [event(thursdays, .inTransit, DateParser.isoString(thursday.addingTimeInterval(20 * 3_600)))])
        due.expectedDelivery = "2026-11-12"
        var next = makeParcel(id: fridays, events: [event(fridays, .inTransit, DateParser.isoString(thursday.addingTimeInterval(9 * 3_600)))])
        next.expectedDelivery = "2026-11-13"

        let published = ParcelStore.widgetDeliveries(of: [due, next], localizer: localizer, now: lateThursday)
        func shown(_ date: Date) -> [String] {
            DeliveryWidgetList.cardOrder(DeliveryWidgetSelection.listed(published, now: date)).map {
                "\($0.id == fridays ? "Friday" : "Thursday") \($0.section ?? "none")\($0.nextUp == true ? ", next" : "")"
            }
        }
        XCTAssertEqual(shown(lateThursday), ["Thursday today, next", "Friday active"])
        XCTAssertEqual(shown(fridayMorning), ["Friday today, next", "Thursday active"])
        XCTAssertEqual(DeliveryWidgetList.sections(DeliveryWidgetSelection.listed(published, now: fridayMorning)).map(\.kind), ["today", "active"])
        XCTAssertEqual(published.first { $0.id == thursdays }?.steps?.first?.time(now: fridayMorning, locale: Locale(identifier: "en")), "Thu 20:00")

        // A step alone, its words and its parcel's unchanged, still has the widget drawn again the midnight after it.
        var stepped = widgetParcel(label: "Sorted", outForDelivery: false)
        stepped.steps = [DeliveryWidgetStep(at: thursday.addingTimeInterval(20 * 3_600), text: "Sorted", clock: "20:00")]
        XCTAssertEqual(DeliveryWidgetDays.changes(in: [stepped], after: lateThursday), [friday])
        XCTAssertEqual(DeliveryWidgetDays.changes(in: [stepped], after: fridayMorning), [])
    }

    @MainActor
    func testALinksCardSaysWhenAParcelArrivesAndAGiftNoMoreThanThat() {
        let localizer = Localizer(systemUses24HourTime: { true })
        localizer.language = .en
        let id = UUID()
        let now = Date()
        let today = DateFormatter()
        today.dateFormat = "yyyy-MM-dd"

        // On its way: the estimate is a line of its own, and a gift only says when it arrives.
        var moving = makeParcel(id: id, events: [event(id, .outForDelivery, DateParser.isoString(now))])
        XCTAssertNil(localizer.sharedParcelDetail(moving))
        XCTAssertNil(localizer.giftDetail(moving, opened: false))
        moving.expectedDelivery = today.string(from: now) + " 13:00–17:00"
        XCTAssertEqual(localizer.sharedParcelDetail(moving), "Expected today, 13:00–17:00")
        XCTAssertEqual(localizer.giftDetail(moving, opened: false), "Arrives today, 13:00–17:00")
        // Out for delivery, a card names no day; a gift's names no stage, so it says what out for delivery means.
        moving.expectedDelivery = today.string(from: now)
        XCTAssertNil(localizer.sharedParcelDetail(moving))
        XCTAssertEqual(localizer.giftDetail(moving, opened: false), "Arrives today")
        // Sent out yesterday with no scan since, it comes today only if the carrier still says today.
        let calendar = Calendar.current
        let noon = calendar.date(bySettingHour: 12, minute: 0, second: 0, of: now)!
        var outYesterday = makeParcel(id: id, events: [event(id, .outForDelivery, DateParser.isoString(calendar.date(byAdding: .day, value: -1, to: noon)!))])
        outYesterday.expectedDelivery = today.string(from: calendar.date(byAdding: .day, value: 1, to: noon)!)
        XCTAssertNil(localizer.giftDetail(outYesterday, opened: false, now: noon))
        outYesterday.expectedDelivery = today.string(from: noon)
        XCTAssertEqual(localizer.giftDetail(outYesterday, opened: false, now: noon), "Arrives today")

        // Arrived: the day on the usual card, the day and the time for a gift that is opened.
        let arrived = makeParcel(id: id, events: [event(id, .delivered, DateParser.isoString(now))])
        XCTAssertEqual(localizer.sharedParcelDetail(arrived), "Today")
        XCTAssertEqual(localizer.giftDetail(arrived, opened: true), "Delivered today at \(localizer.clockTime(now))")
        XCTAssertNil(localizer.giftDetail(moving, opened: true))
    }

    @MainActor
    func testImportChargesReadTheirAmountTheLowerOnlinePriceWhileItCanBePaidAndWhetherTheyArePaid() {
        let localizer = Localizer()
        localizer.language = .en
        let id = UUID()
        func line(_ charges: ImportCharges?, _ stage: TrackingStage = .inTransit) -> ImportChargesLine? {
            var parcel = makeParcel(id: id, events: [event(id, stage, "2026-10-20T10:00:00Z")])
            parcel.carrierData = CarrierData(importCharges: charges)
            return localizer.importCharges(parcel)
        }
        let listed = ImportCharges(currency: "EUR", customs: 23.41, carrierFee: 11, carrierFeeOnline: 8.09)
        // Once the online window closes, the carrier lists the price on delivery alone.
        var closed = listed
        closed.carrierFeeOnline = nil
        closed.statusCode = "FINESTRA_PAGAMENTO_CHIUSA"
        var paid = listed
        paid.paid = true
        paid.statusCode = "PAGATO"

        XCTAssertEqual(line(listed), ImportChargesLine(text: "€34.41 (€31.50 if paid online)", payableOnline: true))
        XCTAssertEqual(line(closed), ImportChargesLine(text: "€34.41", payableOnline: false))
        // Delivered unpaid: settled at the door or not at all.
        XCTAssertEqual(line(listed, .delivered), ImportChargesLine(text: "€34.41", payableOnline: false))
        XCTAssertEqual(line(paid), ImportChargesLine(text: "Paid (€34.41 on delivery, €31.50 online)", payableOnline: false))
        XCTAssertEqual(line(paid, .delivered)?.text, "Paid (€34.41 on delivery, €31.50 online)")
        XCTAssertEqual(line(ImportCharges(currency: "EUR", customs: 23.41, paid: true))?.text, "Paid (€23.41)")
        XCTAssertEqual(line(ImportCharges(currency: "EUR", paid: true))?.text, "Paid")
        XCTAssertNil(line(ImportCharges(currency: "EUR", statusCode: "IN_ATTESA")))
        XCTAssertNil(line(nil))

        localizer.language = .it
        XCTAssertEqual(line(listed)?.text, "34,41\u{00A0}€ (31,50\u{00A0}€ pagando online)")
    }

    // As src/lib/importCharges.test.ts.
    func testImportChargesArePaidOnTheCarriersOwnSiteAloneWhileTheyAreOwed() throws {
        let page = "https://www.laposte.fr/outils/suivre-vos-envois?code=LA000000005FR"
        func charges(_ url: String?, paid: Bool? = nil) -> ImportCharges {
            ImportCharges(currency: "EUR", customs: 23.41, carrierFee: 11, paid: paid, paymentURL: url)
        }
        XCTAssertEqual(charges(page).paymentPage, ImportCharges.PaymentPage(url: try XCTUnwrap(URL(string: page)), carrier: .laPoste))
        XCTAssertNil(charges(page, paid: true).paymentPage)
        XCTAssertNil(charges(nil).paymentPage)
        for url in ["http://www.laposte.fr/pay", "https://laposte.fr.example.com/pay", "https://example.com/www.laposte.fr", "https://www.laposte.fr:8443/pay",
                    "https://user:pass@www.laposte.fr/pay", "https://www.laposte.fr@example.com/pay", "https://www.laposte.fr\\@example.com/pay",
                    "javascript:alert(1)", "www.laposte.fr/pay", ""] {
            XCTAssertNil(charges(url).paymentPage, url)
        }

        // Until the parcel is delivered or archived, and only where its number shows.
        let id = UUID()
        var parcel = makeParcel(id: id, events: [event(id, .customs, "2026-10-20T10:00:00Z")])
        parcel.carrierData = CarrierData(importCharges: charges(page))
        XCTAssertNotNil(parcel.paymentPage)
        var hidden = parcel
        hidden.trackingNumber = ""
        XCTAssertNil(hidden.paymentPage)
        var archived = parcel
        archived.archivedAt = "2026-10-21T10:00:00Z"
        XCTAssertNil(archived.paymentPage)
        parcel.trackingEvents.append(event(id, .delivered, "2026-10-21T10:00:00Z"))
        XCTAssertNil(parcel.paymentPage)
    }

    @MainActor
    func testAScanDatedByItsDayAloneShowsThatDayAndNoClockTime() throws {
        let localizer = Localizer()
        localizer.language = .en
        let id = UUID()
        let today = try XCTUnwrap(DateParser.deliveryDate("2026-09-21"))
        let now = today.addingTimeInterval(15 * 3_600)
        // The instant only orders the scan: the start of the day in a zone two hours ahead of UTC,
        // which falls on the day before for a reader west of it.
        func dayScan(_ day: String, _ occurredAt: String) -> TrackingEvent {
            var scan = event(id, .delivered, occurredAt)
            scan.day = day
            return scan
        }
        let scan = dayScan("2026-09-21", "2026-09-20T22:00:00Z")
        XCTAssertEqual(scan.calendarDay, today)
        XCTAssertEqual(localizer.relativeTime(of: scan, now: now), "today")
        let arrived = makeParcel(id: id, events: [scan])
        XCTAssertEqual(localizer.parcelCompletionDate(arrived, now: now), "today")
        XCTAssertEqual(arrived.stampDeliveryDate, "21.09")
        // A gift's card then gives the day as the card's own line does.
        XCTAssertEqual(localizer.giftDetail(arrived, opened: true, now: now), "Today")
        let earlier = makeParcel(id: id, events: [dayScan("2026-09-12", "2026-09-11T22:00:00Z")])
        XCTAssertEqual(localizer.giftDetail(earlier, opened: true, now: now), "Sat 12 Sep")

        // A scan with a clock time keeps it.
        let timed = event(id, .inTransit, DateParser.isoString(now.addingTimeInterval(-2 * 3_600)))
        XCTAssertNil(timed.calendarDay)
        XCTAssertEqual(localizer.relativeTime(of: timed, now: now), "2 h ago")
    }

    @MainActor
    func testAStatusSeenAtACheckShowsTheCheckDayAndNoClockTime() throws {
        let localizer = Localizer()
        localizer.language = .en
        let id = UUID()
        let today = try XCTUnwrap(DateParser.deliveryDate("2026-09-21"))
        let now = today.addingTimeInterval(15 * 3_600)
        // The carrier gave no time for the status: the row's time is the check's, two hours ago.
        var seen = event(id, .inTransit, DateParser.isoString(now.addingTimeInterval(-2 * 3_600)))
        seen.observed = true
        XCTAssertEqual(seen.calendarDay, today)
        XCTAssertFalse(seen.showsTime)
        XCTAssertEqual(localizer.relativeTime(of: seen, now: now), "today")
        let earlier = makeParcel(id: id, events: [seen])
        XCTAssertEqual(earlier.trackingEvents.first?.displayDate, today)
    }

    func testPassportNewStampsUseExplicitScansAndLocalCompletionDates() throws {
        func shipment(_ scans: [(TrackingStage, String, String?)]) -> Parcel {
            let id = UUID()
            return makeParcel(id: id, events: scans.map { stage, date, location in
                var scan = event(id, stage, date)
                scan.location = location
                return scan
            })
        }
        var international = shipment([
            (.accepted, "2026-10-31T12:00:00Z", "Berlin, Germany"),
            (.readyForPickup, "2026-11-30T12:00:00Z", "Zurich, Switzerland"),
            (.delivered, "2026-12-01T08:00:00Z", "Zurich, Switzerland"),
            (.delivered, "2026-12-01T08:10:00Z", "Zurich, Switzerland"),
        ])
        international.archivedAt = "2026-12-02T12:00:00Z"
        let parcels = [international,
            shipment([(.accepted, "2026-11-29T12:00:00Z", "CH"), (.delivered, "2026-12-01T09:00:00Z", "CH")]),
            shipment([(.delivered, "2026-11-30T23:30:00Z", nil)]),
        ]
        let stats = PassportStatistics(parcels: parcels, timeZone: try XCTUnwrap(TimeZone(identifier: "Europe/Zurich")))
        XCTAssertEqual(stats.crossBorderCount, 1)
        XCTAssertEqual(stats.domesticDeliveryCount, 1)
        XCTAssertEqual(stats.longWaitDeliveryCount, 1)
        XCTAssertEqual(stats.pickupDeliveryCount, 1)
        XCTAssertEqual(stats.decemberDeliveryCount, 3)
        XCTAssertEqual(stats.maxDeliveriesInOneDay, 3)
        let utc = PassportStatistics(parcels: parcels, timeZone: try XCTUnwrap(TimeZone(secondsFromGMT: 0)))
        XCTAssertEqual(utc.decemberDeliveryCount, 2)
        XCTAssertEqual(utc.maxDeliveriesInOneDay, 2)
    }

    func testPassportNewStampsRejectUnprovenJourneys() throws {
        func shipment(_ scans: [(TrackingStage, String, String?)]) -> Parcel {
            let id = UUID()
            return makeParcel(id: id, events: scans.map { stage, date, location in
                var scan = event(id, stage, date)
                scan.location = location
                return scan
            })
        }
        let stats = PassportStatistics(parcels: [
            shipment([(.registered, "2026-11-01T00:00:00Z", "DE"), (.accepted, "2026-11-02T00:00:00Z", nil), (.delivered, "2026-11-03T00:00:00Z", "CH")]),
            shipment([(.accepted, "2026-11-01T00:00:00Z", "Wilmington, DE"), (.delivered, "2026-11-03T00:00:00Z", "Geneva, GE")]),
            shipment([(.accepted, "2026-11-01T00:00:00Z", "DE"), (.readyForPickup, "2026-11-01T00:00:00Z", "CH"), (.delivered, "2026-11-01T00:00:00Z", "CH")]),
            shipment([(.accepted, "2026-11-01T00:00:00Z", "DE"), (.readyForPickup, "2026-12-02T00:00:00Z", "CH")]),
            shipment([(.accepted, "2026-11-01T00:00:00Z", "DE"), (.delivered, "2026-12-02T00:00:00Z", "CH"), (.returned, "2026-12-03T00:00:00Z", nil)]),
            // It waited at a pickup point, then went out to the door.
            shipment([(.accepted, "2026-11-01T00:00:00Z", nil), (.readyForPickup, "2026-11-02T00:00:00Z", nil),
                      (.outForDelivery, "2026-11-04T08:00:00Z", nil), (.delivered, "2026-11-04T12:00:00Z", nil)]),
            shipment([(.accepted, "invalid", "DE"), (.delivered, "2026-12-02T00:00:00Z", "CH")]),
        ], timeZone: try XCTUnwrap(TimeZone(secondsFromGMT: 0)))
        XCTAssertEqual(stats.crossBorderCount, 0)
        XCTAssertEqual(stats.domesticDeliveryCount, 0)
        XCTAssertEqual(stats.longWaitDeliveryCount, 0)
        XCTAssertEqual(stats.pickupDeliveryCount, 0)
        XCTAssertEqual(stats.decemberDeliveryCount, 0)
    }

    func testPassportCountsAStateCodeOnlyInTheCountryTheScanWasPlacedIn() {
        func shipment(_ scans: [(TrackingStage, String, String?, String?)]) -> Parcel {
            let id = UUID()
            return makeParcel(id: id, events: scans.map { stage, date, location, placed in
                var scan = event(id, stage, date)
                scan.location = location
                scan.place = placed.map { EventPlace(latitude: 0, longitude: 0, precision: .country, country: $0, name: $0) }
                return scan
            })
        }
        let stats = PassportStatistics(parcels: [
            shipment([(.accepted, "2026-08-04T10:00:00Z", "Haiger, DE", "DE"), (.delivered, "2026-08-05T10:00:00Z", "Koblenz, DE", "DE")]),
            shipment([(.accepted, "2026-08-04T10:00:00Z", "Toronto, CA", "CA"), (.delivered, "2026-08-06T10:00:00Z", nil, nil)]),
            // Delaware and California, placed in the United States, and a code nobody placed: none of them a country.
            shipment([(.accepted, "2026-08-04T10:00:00Z", "Wilmington, DE", "US"), (.delivered, "2026-08-06T10:00:00Z", "Los Angeles, CA", "US")]),
            shipment([(.accepted, "2026-08-04T10:00:00Z", "Hannover, DE", nil), (.delivered, "2026-08-06T10:00:00Z", nil, nil)]),
        ])
        XCTAssertEqual(Set(stats.originCountries.map(\.code)), ["CA", "DE"])
        XCTAssertEqual(stats.originCountries.map(\.count), [1, 1])
        // Delaware stays in the United States it was placed in, so that parcel never left it.
        XCTAssertEqual(stats.domesticDeliveryCount, 2)
        XCTAssertEqual(stats.crossBorderCount, 0)
    }

    func testPassportWaitingStampRequiresMoreThanThirtyDays() {
        let id = UUID()
        let start = event(id, .accepted, "2026-11-01T00:00:00Z")
        let exact = makeParcel(id: id, events: [start, event(id, .delivered, "2026-12-01T00:00:00Z")])
        let longer = makeParcel(id: id, events: [start, event(id, .delivered, "2026-12-01T00:00:00.001Z")])
        XCTAssertEqual(PassportStatistics(parcels: [exact]).longWaitDeliveryCount, 0)
        XCTAssertEqual(PassportStatistics(parcels: [longer]).longWaitDeliveryCount, 1)
    }

    func testEmptyPassportHasNoInventedRecordsOrCountries() {
        let statistics = PassportStatistics(parcels: [])
        XCTAssertEqual(statistics.trackedCount, 0)
        XCTAssertEqual(statistics.deliveredCount, 0)
        XCTAssertEqual(statistics.activeCount, 0)
        XCTAssertEqual(statistics.durationSampleCount, 0)
        XCTAssertNil(statistics.averageDeliveryDuration)
        XCTAssertNil(statistics.fastestDelivery)
        XCTAssertTrue(statistics.originCountries.isEmpty)
        XCTAssertEqual(statistics.unknownOriginCount, 0)
        XCTAssertEqual(statistics.nextMilestoneCount, 1)
        XCTAssertEqual(statistics.milestoneProgress, 0)
    }

    func testPassportUsesCarrierJourneyTimesAndIncludesArchivedDeliveries() throws {
        let firstID = UUID()
        var first = makeParcel(id: firstID, events: [
            event(firstID, .registered, "2026-08-01T10:00:00Z"),
            event(firstID, .accepted, "2026-08-06T10:00:00Z"),
            event(firstID, .delivered, "2026-08-08T10:00:00Z"),
        ])
        first.archivedAt = "2026-08-09T10:00:00Z"
        let secondID = UUID()
        var second = makeParcel(id: secondID, events: [
            event(secondID, .inTransit, "2026-08-07T10:00:00Z"),
            event(secondID, .delivered, "2026-08-08T10:00:00Z"),
            event(secondID, .pending, "2026-08-09T10:00:00Z"),
        ])
        // A parcel added after delivery still has a valid carrier journey.
        second.createdAt = "2026-08-10T10:00:00Z"
        let returnedID = UUID()
        let returned = makeParcel(id: returnedID, events: [
            event(returnedID, .accepted, "2026-08-05T10:00:00Z"),
            event(returnedID, .delivered, "2026-08-06T10:00:00Z"),
            event(returnedID, .returned, "2026-08-08T10:00:00Z"),
        ])
        let statistics = PassportStatistics(parcels: [first, second, returned, makeParcel()])
        XCTAssertEqual(statistics.trackedCount, 4)
        XCTAssertEqual(statistics.deliveredCount, 2)
        XCTAssertEqual(statistics.activeCount, 1)
        XCTAssertEqual(statistics.durationSampleCount, 2)
        XCTAssertEqual(try XCTUnwrap(statistics.averageDeliveryDuration), 36 * 3_600, accuracy: 0.001)
        XCTAssertEqual(statistics.fastestDelivery?.parcelID, secondID)
        XCTAssertEqual(statistics.fastestDelivery?.duration, 24 * 3_600)
        XCTAssertEqual(statistics.fastestDelivery?.deliveredAt, DateParser.date("2026-08-08T10:00:00Z"))
    }

    func testPassportOrdersActualInstantsAcrossTimeZones() throws {
        let id = UUID()
        let parcel = makeParcel(id: id, events: [
            // Lexical order incorrectly puts the accepted scan last.
            event(id, .accepted, "2026-08-08T12:00:00+03:00"),
            event(id, .delivered, "2026-08-08T11:00:00Z"),
        ])
        let statistics = PassportStatistics(parcels: [parcel])
        XCTAssertEqual(statistics.deliveredCount, 1)
        XCTAssertEqual(statistics.activeCount, 0)
        XCTAssertEqual(try XCTUnwrap(statistics.averageDeliveryDuration), 2 * 3_600, accuracy: 0.001)
    }

    func testPassportDoesNotInventDurationsFromPartialOrInvalidHistories() {
        let histories: [[(TrackingStage, String)]] = [
            [(.delivered, "2026-08-08T10:00:00Z")],
            [(.registered, "2026-08-07T10:00:00Z"), (.delivered, "2026-08-08T10:00:00Z")],
            [(.outForDelivery, "2026-08-08T09:00:00Z"), (.delivered, "2026-08-08T10:00:00Z")],
            [(.accepted, "invalid"), (.delivered, "2026-08-08T10:00:00Z")],
            [(.accepted, "2026-08-08T10:00:00Z"), (.delivered, "invalid")],
            [(.accepted, "2026-08-09T10:00:00Z"), (.delivered, "2026-08-08T10:00:00Z")],
            [(.accepted, "2026-08-08T10:00:00Z"), (.delivered, "2026-08-08T10:00:00Z")],
        ]
        for history in histories {
            let id = UUID()
            let parcel = makeParcel(id: id, events: history.map { event(id, $0.0, $0.1) })
            let statistics = PassportStatistics(parcels: [parcel])
            XCTAssertEqual(statistics.durationSampleCount, 0, "Unexpected duration for \(history)")
            XCTAssertNil(statistics.averageDeliveryDuration)
            XCTAssertNil(statistics.fastestDelivery)
        }
    }

    func testPassportCountryRanksRequireExplicitFirstPhysicalScanCountry() {
        func originParcel(_ location: String?) -> Parcel {
            let id = UUID()
            var scan = event(id, .accepted, "2026-08-06T10:00:00Z")
            scan.location = location
            // Neither the international identifier nor UPS's headquarters is evidence.
            return makeParcel(id: id, trackingNumber: "RR123456785US", events: [scan])
        }
        let statistics = PassportStatistics(parcels: [
            originParcel("Milano, IT"), originParcel("Roma, Italy"),
            originParcel("Berlin (Germany)"), originParcel("Paris, France"),
            originParcel("Buchs AG"), originParcel(nil), originParcel("Europe"),
        ])
        XCTAssertEqual(statistics.originCountries.map(\.code), ["IT", "DE", "FR"])
        XCTAssertEqual(statistics.originCountries.map(\.count), [2, 1, 1])
        XCTAssertEqual(statistics.originCountries.first?.flag, "🇮🇹")
        XCTAssertEqual(statistics.knownOriginCount, 4)
        XCTAssertEqual(statistics.unknownOriginCount, 3)
    }

    func testPassportNeverPromotesLaterDestinationScanToOrigin() {
        let id = UUID()
        var registered = event(id, .registered, "2026-08-05T10:00:00Z")
        registered.location = "London, GB"
        let accepted = event(id, .accepted, "2026-08-06T10:00:00Z")
        var transit = event(id, .inTransit, "2026-08-07T10:00:00Z")
        transit.location = "Zürich, CH"
        let unknown = PassportStatistics(parcels: [makeParcel(id: id, events: [registered, accepted, transit])])
        XCTAssertTrue(unknown.originCountries.isEmpty)
        XCTAssertEqual(unknown.unknownOriginCount, 1)

        // Registration's location is ignored; the first physical scan supplies evidence.
        var locatedAccepted = accepted
        locatedAccepted.location = "Paris, Frankreich"
        let known = PassportStatistics(parcels: [makeParcel(id: id, events: [registered, locatedAccepted, transit])])
        XCTAssertEqual(known.originCountries.map(\.code), ["FR"])

        var customs = event(id, .customs, "2026-08-06T10:00:00Z")
        customs.location = "Basel, CH"
        XCTAssertTrue(PassportStatistics(parcels: [makeParcel(id: id, events: [customs, transit])]).originCountries.isEmpty)
    }

    func testPassportDoesNotMistakeStateOrCantonCodesForCountries() {
        for location in ["Los Angeles, CA", "Bern, BE", "Dover, DE", "Fribourg (FR)", "St. John's, NL"] {
            let id = UUID()
            var scan = event(id, .accepted, "2026-08-06T10:00:00Z")
            scan.location = location
            let statistics = PassportStatistics(parcels: [makeParcel(id: id, events: [scan])])
            XCTAssertTrue(statistics.originCountries.isEmpty, "Ambiguous address: \(location)")
        }
        for (location, code) in [("Toronto, Canada", "CA"), ("Brussels, Belgium", "BE"), ("DE", "DE")] {
            let id = UUID()
            var scan = event(id, .accepted, "2026-08-06T10:00:00Z")
            scan.location = location
            let statistics = PassportStatistics(parcels: [makeParcel(id: id, events: [scan])])
            XCTAssertEqual(statistics.originCountries.first?.code, code)
        }
    }

    func testPassportTiesAndMilestonesAreStableWhenParcelOrderChanges() {
        let parcels = (1...5).map { index in
            let id = UUID(uuidString: "00000000-0000-0000-0000-\(String(format: "%012d", index))")!
            return makeParcel(id: id, events: [
                event(id, .accepted, "2026-08-06T10:00:00Z"),
                event(id, .delivered, "2026-08-07T10:00:00Z"),
            ])
        }
        let forward = PassportStatistics(parcels: parcels)
        let reverse = PassportStatistics(parcels: parcels.reversed())
        XCTAssertEqual(forward.fastestDelivery, reverse.fastestDelivery)
        XCTAssertEqual(forward.fastestDelivery?.parcelID, parcels.first?.id)
        XCTAssertEqual(forward.nextMilestoneCount, 10)
        XCTAssertEqual(forward.milestoneProgress, 0.5)
    }

    @MainActor
    func testFriendsPreviewSharesOnlyChosenRoundedSummary() throws {
        let id = UUID()
        let parcel = makeParcel(id: id, events: [
            event(id, .accepted, "2026-09-06T10:00:00Z"),
            event(id, .delivered, "2026-09-07T11:00:00Z"),
        ])
        let now = DateParser.date("2026-09-08T12:00:00Z")!
        var profile = FriendProfile(nickname: "My nickname", shareStats: true, shareArrival: false)
        let card = FriendsStore.ownCard(parcels: [parcel], profile: profile, now: now)
        XCTAssertEqual(card.stats?.deliveredCount, 1)
        XCTAssertEqual(card.stats?.averageDays, 2)
        XCTAssertEqual(card.stats?.stamps, [.first, .express])
        XCTAssertNil(card.arrivedThisWeek)
        let encoded = String(data: try JSONEncoder().encode(card), encoding: .utf8)!
        for secret in [parcel.trackingNumber, parcel.label, id.uuidString, "occurredAt", "trackingEvents", "carrier"] {
            XCTAssertFalse(encoded.contains(secret))
        }
        profile.shareStats = false
        profile.shareArrival = true
        let privateCard = FriendsStore.ownCard(parcels: [parcel], profile: profile, now: now)
        XCTAssertNil(privateCard.stats)
        XCTAssertEqual(privateCard.arrivedThisWeek, true)
        var returned = parcel
        returned.trackingEvents.append(event(id, .returned, "2026-09-08T10:00:00Z"))
        XCTAssertEqual(FriendsStore.ownCard(parcels: [returned], profile: profile, now: now).arrivedThisWeek, false)
    }

    @MainActor
    func testFriendsWeekUsesFirstDeliveryAndUTCBoundary() {
        let id = UUID()
        let parcel = makeParcel(id: id, events: [
            event(id, .accepted, "2026-09-04T10:00:00Z"),
            event(id, .delivered, "2026-09-06T23:59:00Z"),
            event(id, .delivered, "2026-09-07T11:00:00Z"),
        ])
        let profile = FriendProfile(nickname: "Test", shareStats: false, shareArrival: true)
        let now = DateParser.date("2026-09-08T12:00:00Z")!
        XCTAssertEqual(FriendsStore.ownCard(parcels: [parcel], profile: profile, now: now).arrivedThisWeek, false)
    }

    func testSharedFriendsFixtureDecodesIncludingHiddenStatistics() throws {
        let url = Bundle.main.url(forResource: "FriendsDemo", withExtension: "json")!
        let snapshot = try JSONDecoder().decode(FriendsSnapshot.self, from: Data(contentsOf: url))
        XCTAssertEqual(snapshot.friends.count, 3)
        XCTAssertEqual(snapshot.friends.first?.stats?.stamps, [.first, .ten, .connected, .express])
        XCTAssertNil(snapshot.friends.last?.stats)
        XCTAssertNil(snapshot.friends.last?.arrivedThisWeek)
        XCTAssertEqual(snapshot.profile?.shareArrival, false)
        XCTAssertEqual(snapshot.profile?.shareCountries, true)
        XCTAssertEqual(snapshot.friends.first?.stats?.countries?.map(\.code), ["CH", "DE", "FR", "US"])
    }

    /// The demo keeps the profile's Countries choice as the server does: a save that leaves it out keeps it.
    @MainActor
    func testTheDemoKeepsTheCountriesChoiceASaveLeavesOut() async throws {
        let suite = "friends-demo-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        session.enterDemo()
        let parcels = DemoRepository.seed()
        let store = FriendsStore()
        store.configure(session: session)
        await store.load(parcels: parcels)
        XCTAssertEqual(store.snapshot?.profile?.shareCountries, true)
        XCTAssertNotNil(store.snapshot?.ownCard?.stats?.countries)
        _ = await store.act(.saveProfile(FriendProfile(nickname: "Robin", shareStats: true, shareArrival: false)), parcels: parcels)
        XCTAssertEqual(store.snapshot?.profile?.shareCountries, true)
        _ = await store.act(.saveProfile(FriendProfile(nickname: "Robin", shareStats: true, shareArrival: false, shareCountries: false)), parcels: parcels)
        XCTAssertEqual(store.snapshot?.profile?.shareCountries, false)
        XCTAssertNil(store.snapshot?.ownCard?.stats?.countries)
        XCTAssertNotNil(store.snapshot?.ownCard?.stats)
    }

    func testNextDeliveryKeepsIssuesSeparateAndPrioritizesPickup() {
        let now = DateParser.date("2026-09-09T12:00:00Z")!
        func shipment(_ stage: TrackingStage) -> Parcel {
            let id = UUID()
            return makeParcel(id: id, events: [event(id, stage, "2026-09-09T08:00:00Z")])
        }
        let customs = shipment(.customs)
        let failed = shipment(.failedAttempt)
        var delivery = shipment(.outForDelivery)
        delivery.syncStatus = .error
        let pickup = shipment(.readyForPickup)
        XCTAssertEqual(ParcelOrganizer.nextDelivery(from: [customs, failed, delivery], now: now)?.id, delivery.id)
        XCTAssertEqual(ParcelOrganizer.nextDelivery(from: [customs, delivery, pickup], now: now)?.id, pickup.id)
        XCTAssertNil(ParcelOrganizer.nextDelivery(from: [customs, failed], now: now))
        XCTAssertNil(ParcelOrganizer.nextDelivery(from: [shipment(.delivered), shipment(.returned)], now: now))
        var archived = delivery
        archived.archivedAt = "2026-09-09T10:00:00Z"
        XCTAssertNil(ParcelOrganizer.nextDelivery(from: [archived], now: now))
    }

    func testNextDeliveryPrefersAParcelWhoseRouteCanBeDrawnOnTheSameDay() {
        let now = DateParser.date("2026-09-09T12:00:00Z")!
        let zurich = EventPlace(latitude: 47.37, longitude: 8.54, precision: .city, country: "CH", name: "Zürich")
        func shipment(_ stage: TrackingStage, at occurredAt: String, place: EventPlace? = nil, expected: String? = nil) -> Parcel {
            let id = UUID()
            var parcel = makeParcel(id: id, events: [TrackingEvent(
                id: UUID(), packageID: id, stage: stage, description: "Update", location: nil, occurredAt: occurredAt, place: place
            )])
            parcel.expectedDelivery = expected
            return parcel
        }
        // Without a date on either, the newer update used to win; the map now decides first.
        let newer = shipment(.inTransit, at: "2026-09-09T09:00:00Z")
        let placed = shipment(.inTransit, at: "2026-09-09T07:00:00Z", place: zurich)
        XCTAssertEqual(ParcelOrganizer.nextDelivery(from: [newer, placed], now: now)?.id, placed.id)
        let datedNewer = shipment(.inTransit, at: "2026-09-09T09:00:00Z", expected: "2026-09-10")
        let datedPlaced = shipment(.inTransit, at: "2026-09-09T07:00:00Z", place: zurich, expected: "2026-09-10")
        XCTAssertEqual(ParcelOrganizer.nextDelivery(from: [datedNewer, datedPlaced], now: now)?.id, datedPlaced.id)
        // An earlier day or a more urgent stage still comes first.
        let sooner = shipment(.inTransit, at: "2026-09-09T06:00:00Z", expected: "2026-09-09")
        XCTAssertEqual(ParcelOrganizer.nextDelivery(from: [sooner, datedPlaced], now: now)?.id, sooner.id)
        let pickup = shipment(.readyForPickup, at: "2026-09-09T06:00:00Z")
        XCTAssertEqual(ParcelOrganizer.nextDelivery(from: [pickup, placed], now: now)?.id, pickup.id)
    }

    func testStampNamesTheFirstPlacedCountryAndIsDatedOnlyOnceDelivered() {
        func scan(_ day: Int, _ stage: TrackingStage, _ place: EventPlace?) -> TrackingEvent {
            TrackingEvent(id: UUID(), packageID: UUID(), stage: stage, description: "Update", location: nil,
                          occurredAt: "2026-09-\(day)T12:00:00Z", place: place)
        }
        let kyoto = EventPlace(latitude: 35.01, longitude: 135.77, precision: .city, country: "JP", name: "Kyoto")
        let zurich = EventPlace(latitude: 47.37, longitude: 8.54, precision: .city, country: "CH", name: "Zürich")
        // Scans arrive in no particular order; the origin is the earliest one with a place.
        let scans = [scan(20, .outForDelivery, zurich), scan(10, .registered, nil), scan(11, .accepted, kyoto)]
        let travelling = makeParcel(events: scans)
        XCTAssertEqual(travelling.stampOrigin, "JP")
        XCTAssertNil(travelling.stampDeliveryDate)

        let arrived = makeParcel(events: scans + [scan(21, .delivered, zurich)])
        XCTAssertEqual(arrived.stampOrigin, "JP")
        XCTAssertEqual(arrived.stampDeliveryDate, "21.09")

        let unplaced = makeParcel(events: [scan(10, .registered, nil)])
        XCTAssertNil(unplaced.stampOrigin)
    }

    func testJustDeliveredAreTheParcelsShownOnTheirWayThatHaveArrived() {
        let tea = UUID(), lamp = UUID(), book = UUID()
        let shown = [
            makeParcel(id: tea, events: [event(tea, .outForDelivery, "2026-09-02T08:00:00Z")]),
            makeParcel(id: lamp, events: [event(lamp, .inTransit, "2026-09-02T08:00:00Z")]),
            makeParcel(id: book, events: [event(book, .delivered, "2026-09-01T08:00:00Z")]),
        ]
        var now = shown
        now[0].trackingEvents.append(event(tea, .delivered, "2026-09-03T08:00:00Z"))
        now[1].trackingEvents.append(event(lamp, .outForDelivery, "2026-09-03T08:00:00Z"))
        // The parcel comes back as the list showed it: that is the place it keeps.
        XCTAssertEqual(ParcelOrganizer.justDelivered(shown: shown, now: now), [shown[0]])
        // One archived in the meantime, or gone, has no card to move.
        now[0].archivedAt = "2026-09-03T09:00:00Z"
        XCTAssertTrue(ParcelOrganizer.justDelivered(shown: shown, now: now).isEmpty)
        XCTAssertTrue(ParcelOrganizer.justDelivered(shown: shown, now: []).isEmpty)
    }

    func testDeliveredHoldKeepsTheListAsItWasUntilItsCardsLeave() {
        let tea = UUID(), lamp = UUID()
        // Scanned in the last hours: neither parcel has been still for long enough to be flagged.
        let earlier = DateParser.isoString(Date().addingTimeInterval(-7_200))
        let lately = DateParser.isoString(Date().addingTimeInterval(-600))
        let shown = [
            makeParcel(id: tea, events: [event(tea, .outForDelivery, earlier)]),
            makeParcel(id: lamp, events: [event(lamp, .inTransit, earlier)]),
        ]
        var now = shown
        now[0].trackingEvents.append(event(tea, .delivered, lately))
        // The same news makes the lamp the most urgent parcel: on its own, that would move the tea out of its place.
        now[1].trackingEvents.append(event(lamp, .readyForPickup, lately))
        func layout(_ parcels: [Parcel]) -> DeliveryListLayout {
            DeliveryListLayout(parcels: parcels, query: "", status: .all, carrier: nil, sort: .standard, featuresNext: true)
        }

        var hold = DeliveredHold()
        hold.receive(shown: shown, next: now, watching: true)
        XCTAssertEqual(hold.ids, [tea])
        XCTAssertTrue(hold.holds(tea))
        let held = layout(hold.arranged(now))
        XCTAssertEqual(held.next?.id, tea)
        XCTAssertEqual(held.kind(of: lamp), .onTheWay)
        XCTAssertEqual(held.active.count, 2)

        // Let go, the tea joins the past deliveries and the lamp becomes Next up: those two cards are others.
        let after = layout(now)
        let changes = held.changing(into: after)
        XCTAssertEqual(Set(changes.keys), [tea, lamp])
        XCTAssertEqual(changes[tea]?.was, .next)
        XCTAssertEqual(changes[tea]?.becomes, .past)
        XCTAssertEqual(changes[lamp]?.becomes, .next)

        // More news for a held parcel keeps it held; archiving it lets it go, and it is arranged as it is.
        hold.receive(shown: now, next: now, watching: true)
        XCTAssertEqual(hold.ids, [tea])
        var archived = now
        archived[0].archivedAt = lately
        XCTAssertTrue(hold.arranged(archived)[0].isArchived)
        hold.receive(shown: now, next: archived, watching: true)
        XCTAssertTrue(hold.isEmpty)
        XCTAssertEqual(hold.arranged(now), now)

        // A list that nobody is looking at holds nothing, and one that stops being looked at lets go.
        var unseen = DeliveredHold()
        unseen.receive(shown: shown, next: now, watching: false)
        XCTAssertTrue(unseen.isEmpty)
        unseen.receive(shown: shown, next: now, watching: true)
        XCTAssertFalse(unseen.isEmpty)
        unseen.release()
        XCTAssertTrue(unseen.isEmpty)
        XCTAssertEqual(unseen, DeliveredHold())
    }

    func testAParcelArrivingWhileTheFirstPaperFliesJoinsTheHoldWithoutASecondBurst() {
        let tea = UUID(), lamp = UUID()
        let earlier = DateParser.isoString(Date().addingTimeInterval(-7_200))
        let lately = DateParser.isoString(Date().addingTimeInterval(-600))
        let shown = [
            makeParcel(id: tea, events: [event(tea, .outForDelivery, earlier)]),
            makeParcel(id: lamp, events: [event(lamp, .outForDelivery, earlier)]),
        ]
        var first = shown
        first[0].trackingEvents.append(event(tea, .delivered, lately))
        var second = first
        second[1].trackingEvents.append(event(lamp, .delivered, lately))

        var hold = DeliveredHold()
        hold.receive(shown: shown, next: first, watching: true)
        // Until its postmark lands, a hold has had no buzz or paper: one that grows meanwhile still has one, for all.
        XCTAssertFalse(hold.celebrated)
        hold.stamp()
        XCTAssertTrue(hold.celebrated)

        // The lamp arrives while the tea's paper flies: it is held with the tea and has its postmark still to land,
        // but the hold has had its buzz and paper.
        hold.receive(shown: first, next: second, watching: true)
        XCTAssertEqual(hold.ids, [tea, lamp])
        XCTAssertEqual(hold.unstamped, [lamp])
        XCTAssertTrue(hold.celebrated)
        hold.stamp()
        XCTAssertTrue(hold.unstamped.isEmpty)

        // Once the cards have left, the next arrival has its own.
        hold.release()
        XCTAssertFalse(hold.celebrated)
    }

    func testACopyNoLongerUpdatedNeverLeadsTheListAsksNothingAndHasNoLinkOrCarrierToChange() {
        let tea = UUID(), lamp = UUID()
        let earlier = DateParser.isoString(Date().addingTimeInterval(-7_200))
        let parcels = [
            makeParcel(id: tea, events: [event(tea, .outForDelivery, earlier)]),
            makeParcel(id: lamp, events: [event(lamp, .failedAttempt, earlier)]),
        ]
        func layout(frozen: Set<UUID>) -> DeliveryListLayout {
            DeliveryListLayout(parcels: parcels, query: "", status: .all, carrier: nil, sort: .standard, featuresNext: true, frozen: frozen)
        }
        let live = layout(frozen: [])
        XCTAssertEqual(live.next?.id, tea)
        XCTAssertEqual(live.kind(of: lamp), .attention)
        let frozen = layout(frozen: [tea, lamp])
        XCTAssertNil(frozen.next)
        XCTAssertEqual(frozen.kind(of: tea), .onTheWay)
        XCTAssertEqual(frozen.kind(of: lamp), .onTheWay)
        XCTAssertEqual(frozen.active.count, 2)

        XCTAssertEqual(ParcelMenuItem.menu(for: parcels[0], onCard: true, frozen: true),
                       [[.open], [.rename, .copyTrackingNumber], [.archive], [.delete]])
        XCTAssertEqual(ParcelMenu.items(for: parcels[0], reader: false, frozen: true),
                       [[.rename, .copyTrackingNumber], [.archive], [.delete]])
    }

    func testADeliveryTheListDidNotSeeArrivesOnItTheNextTimeItIsInView() throws {
        let suite = "ParcelLogicTests.onTheWay.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let record = OnTheWayRecord(defaults: defaults)
        let tea = UUID(), lamp = UUID(), mug = UUID(), vase = UUID(), pen = UUID(), book = UUID()
        func ago(_ hours: Double) -> String { DateParser.isoString(Date().addingTimeInterval(-hours * 3_600)) }
        func layout(_ parcels: [Parcel]) -> DeliveryListLayout {
            DeliveryListLayout(parcels: parcels, query: "", status: .all, carrier: nil, sort: .standard, featuresNext: true)
        }
        let shown = [
            makeParcel(id: tea, events: [event(tea, .outForDelivery, ago(2))]),
            makeParcel(id: lamp, events: [event(lamp, .inTransit, ago(2))]),
            makeParcel(id: mug, events: [event(mug, .inTransit, ago(2))]),
            makeParcel(id: vase, events: [event(vase, .inTransit, ago(240))]),
            makeParcel(id: pen, events: [event(pen, .inTransit, ago(3))]),
            makeParcel(id: book, events: [event(book, .delivered, ago(30))]),
        ]
        // A list still loading says nothing; one in view keeps which parcels it shows on their way.
        record.seen([])
        XCTAssertTrue(record.ids.isEmpty)
        record.seen(shown)
        XCTAssertEqual(record.ids, [tea, lamp, mug, vase, pen])

        // Out of view, the tea arrives; the lamp arrives and is deleted, the mug arrives and is archived, and the vase
        // arrived eight days ago. Only the tea is news when the list is next in view.
        var now = shown
        now[0].trackingEvents.append(event(tea, .delivered, ago(1)))
        now[2].trackingEvents.append(event(mug, .delivered, ago(1)))
        now[2].archivedAt = ago(0.5)
        now[3].trackingEvents.append(event(vase, .delivered, ago(192)))
        now.remove(at: 1)
        XCTAssertEqual(record.arrivals(in: now, at: Date()).map(\.id), [tea])

        // It arrives where it stood on its way, Next up, and only it: the other cards are as they are.
        var hold = DeliveredHold()
        hold.catchUp(record.arrivals(in: now, at: Date()))
        XCTAssertEqual(hold.ids, [tea])
        XCTAssertTrue(hold.late)
        XCTAssertEqual(now[0].onItsWay.currentStage, .outForDelivery)
        let held = layout(hold.arranged(now))
        XCTAssertEqual(held.next?.id, tea)
        XCTAssertEqual(held.kind(of: pen), .onTheWay)
        XCTAssertEqual(held.changing(into: layout(now))[tea]?.becomes, .past)
        // One its owner marked as delivered meanwhile, in the assistant or on another device, arrives the same way.
        var marked = shown
        marked[0].markedDeliveredAt = ago(1)
        XCTAssertEqual(record.arrivals(in: marked, at: Date()).map(\.id), [tea])
        XCTAssertEqual(marked[0].onItsWay.currentStage, .outForDelivery)
        // Until its postmark lands it still counts as on its way: a list that goes out of view before then, as one
        // opening a parcel's page at launch does, catches up again.
        record.seen(now, holding: hold.unstamped)
        XCTAssertEqual(record.ids, [tea, pen])

        // Once stamped, never again, even should the list go out of view before the card leaves.
        hold.stamp()
        record.forget(hold.ids)
        record.seen(now, holding: hold.unstamped)
        XCTAssertEqual(record.ids, [pen])
        XCTAssertTrue(record.arrivals(in: now, at: Date()).isEmpty)

        // News that lands meanwhile brings another arrival, held where the list showed it, and stamped in turn.
        var later = now
        later[3].trackingEvents.append(event(pen, .delivered, ago(0)))
        hold.receive(shown: now, next: later, watching: true)
        XCTAssertEqual(hold.ids, [tea, pen])
        XCTAssertEqual(hold.unstamped, [pen])
        XCTAssertEqual(layout(hold.arranged(later)).kind(of: pen), .onTheWay)
        hold.stamp()
        record.forget(hold.ids)
        hold.release()
        XCTAssertFalse(hold.late)
        XCTAssertTrue(hold.stamped.isEmpty)
        XCTAssertTrue(record.ids.isEmpty)

        // A list that showed it delivered, as one beside the parcel's page does, has nothing to catch up with.
        record.seen(shown)
        record.seen(now)
        XCTAssertTrue(record.arrivals(in: now, at: Date()).isEmpty)
        // And a hold takes no parcel that isn't a delivery to show.
        hold.catchUp([shown[0], now[1]])
        XCTAssertTrue(hold.isEmpty)
    }

    func testDeliveredConfettiPopsOutOfItsOriginAndFallsAway() throws {
        let origin = CGPoint(x: 200, y: 300)
        let burst = DeliveredConfetti(origin: origin, count: DeliveredConfetti.next, seed: 7)
        // A burst follows from its seed.
        XCTAssertEqual(burst, DeliveredConfetti(origin: origin, count: DeliveredConfetti.next, seed: 7))
        XCTAssertNotEqual(burst.pieces, DeliveredConfetti(origin: origin, count: DeliveredConfetti.next, seed: 8).pieces)
        XCTAssertEqual(burst.pieces.count, 58)
        XCTAssertEqual(DeliveredConfetti(origin: origin, count: DeliveredConfetti.other, seed: 7).pieces.count, 38)
        XCTAssertEqual(burst.glints.count, 6)
        XCTAssertGreaterThan(burst.duration, 1.5)
        XCTAssertLessThanOrEqual(burst.duration, 2.4)
        XCTAssertGreaterThan(Set(burst.pieces.map(\.tone)).count, 4)

        for piece in burst.pieces {
            XCTAssertTrue((0..<DeliveredConfetti.tones).contains(piece.tone))
            // Not there before it is thrown, nor once it has gone.
            XCTAssertNil(burst.pose(of: piece, at: piece.delay - 0.001))
            XCTAssertNil(burst.pose(of: piece, at: piece.delay + piece.life + 0.001))
            let start = try XCTUnwrap(burst.pose(of: piece, at: piece.delay))
            XCTAssertEqual(start.center.x, origin.x, accuracy: 0.001)
            XCTAssertEqual(start.center.y, origin.y, accuracy: 0.001)
            XCTAssertEqual(start.opacity, 0, accuracy: 0.001)
            // Up out of the box, then down, a long way below its highest point, and faint by the end.
            let heights = stride(from: 0.0, to: piece.life, by: 0.02).compactMap { burst.pose(of: piece, at: piece.delay + $0)?.center.y }
            let top = try XCTUnwrap(heights.min())
            XCTAssertLessThan(top, origin.y - 5)
            XCTAssertGreaterThan(try XCTUnwrap(heights.last), top + 100)
            XCTAssertEqual(try XCTUnwrap(burst.pose(of: piece, at: piece.delay + 0.3)).opacity, 1, accuracy: 0.001)
            XCTAssertLessThan(try XCTUnwrap(burst.pose(of: piece, at: piece.delay + piece.life - 0.01)).opacity, 0.05)
        }
        for glint in burst.glints {
            XCTAssertNil(burst.pose(of: glint, at: glint.delay + glint.life + 0.001))
            let start = try XCTUnwrap(burst.pose(of: glint, at: glint.delay))
            XCTAssertEqual(start.center.x, origin.x, accuracy: 0.001)
            XCTAssertEqual(start.scale.width, 0, accuracy: 0.001)
            // It flies out as far as it reaches, shrinking to nothing.
            let end = try XCTUnwrap(burst.pose(of: glint, at: glint.delay + glint.life - 0.0001))
            XCTAssertEqual(hypot(end.center.x - origin.x, end.center.y - origin.y), glint.reach, accuracy: 0.5)
            XCTAssertLessThan(end.scale.width, 0.01)
        }
        // The paper's colours: the card's ink, its carrier's and the app's yellow, one for each tone.
        XCTAssertEqual(DeliveredPaperBurst.colors(ink: .black, surface: .white, brand: .red).count, DeliveredConfetti.tones)
    }

    @MainActor func testDeliveredFlightFoldsEarlyGrowsLateAndKeepsTheNamesOnOneLine() {
        let high = DeliveryCardPlaces.Place(frame: CGRect(x: 16, y: 62, width: 370, height: 242), title: 166)
        let low = DeliveryCardPlaces.Place(frame: CGRect(x: 16, y: 474, width: 370, height: 102), title: 54)
        func falling(_ progress: CGFloat) -> DeliveredFlightPose {
            DeliveredFlightPose(from: high, to: low, was: .next, becomes: .past, lifted: true, progress: progress)
        }
        XCTAssertEqual(falling(0).frame, high.frame)
        XCTAssertEqual(falling(0).cornerRadius, 24)
        XCTAssertEqual(falling(0).leaving, 0)
        XCTAssertEqual(falling(0).arriving, 112)
        XCTAssertEqual(falling(0).arrival, 0)
        XCTAssertEqual(falling(0).shadow, 0)
        // A card that shrinks is small well before it lands, and casts its shadow on the way.
        XCTAssertEqual(falling(0.72).frame.height, 102, accuracy: 0.001)
        XCTAssertEqual(falling(0.72).frame.minY, 62 + 412 * 0.72, accuracy: 0.001)
        XCTAssertEqual(falling(0.5).shadow, 1)
        XCTAssertEqual(falling(1).frame, low.frame)
        XCTAssertEqual(falling(1).cornerRadius, 16)
        XCTAssertEqual(falling(1).leaving, -112)
        XCTAssertEqual(falling(1).arriving, 0)
        XCTAssertEqual(falling(1).arrival, 1)
        XCTAssertEqual(falling(1).shadow, 0)
        // Past its place, as a spring goes, the card moves on but keeps its shape.
        XCTAssertEqual(falling(1.02).frame.height, 102, accuracy: 0.001)
        XCTAssertGreaterThan(falling(1.02).frame.minY, 474)

        // The card that takes the place grows late, and is not lifted.
        let rising = DeliveredFlightPose(from: low, to: high, was: .onTheWay, becomes: .next, lifted: false, progress: 0.28)
        XCTAssertEqual(rising.frame.height, 102, accuracy: 0.001)
        XCTAssertEqual(rising.arrival, 0)
        XCTAssertEqual(rising.shadow, 0)
        XCTAssertEqual(DeliveredFlightPose(from: low, to: high, was: .onTheWay, becomes: .next, lifted: false, progress: 1).frame, high.frame)
    }

    private func makeParcel(
        id: UUID = UUID(),
        trackingNumber: String = "1Z999AA10123456784",
        events: [TrackingEvent] = []
    ) -> Parcel {
        Parcel(
            id: id,
            trackingNumber: trackingNumber,
            label: "Test parcel",
            carrier: .ups,
            createdAt: "2026-08-01T10:00:00Z",
            expectedDelivery: nil,
            lastStatusText: nil,
            lastSyncedAt: nil,
            syncStatus: .ok,
            syncError: nil,
            trackingURL: nil,
            dpdPostcode: nil,
            carrierData: nil,
            archivedAt: nil,
            notificationsMuted: false,
            trackingEvents: events
        )
    }

    private func event(_ packageID: UUID, _ stage: TrackingStage, _ occurredAt: String) -> TrackingEvent {
        TrackingEvent(
            id: UUID(), packageID: packageID, stage: stage,
            description: "Update", location: nil, occurredAt: occurredAt
        )
    }

    private func widgetParcel(label: String, outForDelivery: Bool) -> DeliveryWidgetParcel {
        DeliveryWidgetParcel(
            id: UUID(),
            label: label,
            carrier: "Swiss Post",
            trackingNumber: "99.34.123456.99999980",
            detail: "Today",
            isOutForDelivery: outForDelivery
        )
    }
}

@MainActor
private final class StubArchivePanGestureRecognizer: UIPanGestureRecognizer {
    var testTranslation: CGPoint = .zero

    override func translation(in view: UIView?) -> CGPoint { testTranslation }
    override func velocity(in view: UIView?) -> CGPoint { .zero }
}

private final class MemorySessionPersistence: SessionPersistence {
    var data: Data?
    func save<T: Encodable>(_ value: T) throws { data = try JSONEncoder.deliveryTracker.encode(value) }
    func load<T: Decodable>() -> T? { data.flatMap { try? JSONDecoder.deliveryTracker.decode(T.self, from: $0) } }
    func delete() { data = nil }
}

private final class SessionTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var handler: ((URLRequest, @escaping (Result<(Int, Data), Error>) -> Void) -> Void)?
    /// Headers every response carries besides its content type.
    nonisolated(unsafe) static var headers: [String: String] = [:]
    override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "session.test" }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        Self.handler?(request) { result in
            switch result {
            case .success(let (status, data)):
                self.client?.urlProtocol(self, didReceive: HTTPURLResponse(url: self.request.url!, statusCode: status, httpVersion: nil, headerFields: Self.headers.merging(["Content-Type": "application/json"]) { $1 })!, cacheStoragePolicy: .notAllowed)
                self.client?.urlProtocol(self, didLoad: data)
                self.client?.urlProtocolDidFinishLoading(self)
            case .failure(let error): self.client?.urlProtocol(self, didFailWithError: error)
            }
        }
    }
    override func stopLoading() {}
}

/// Peek's relay as the app reaches it, on the build's own server: an endpoint for any token.
private final class RelayEndpointURLProtocol: URLProtocol {
    override class func canInit(with request: URLRequest) -> Bool { request.url?.path == "/api/public/relay" }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil,
                                                              headerFields: ["Content-Type": "application/json"])!,
                            cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: Data(#"{"endpoint":"https://relay.test/api/public/relay/e1"}"#.utf8))
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}

@MainActor
private final class StubAppleSignIn: AppleSignInAuthorizing {
    var nonces: [String] = []
    var result: Result<AppleSignInCredential, Error> = .success(
        AppleSignInCredential(identityToken: "apple-identity-token", authorizationCode: "apple-code", user: "apple-user")
    )
    var beforeReturning: (() -> Void)?
    func credential(nonce: String) async throws -> AppleSignInCredential {
        nonces.append(nonce)
        beforeReturning?()
        return try result.get()
    }
}

final class SessionIsolationTests: XCTestCase {
    @MainActor private var configuration: AppConfiguration {
        AppConfiguration(mode: .api, apiBaseURL: URL(string: "https://session.test")!, supabaseURL: URL(string: "https://session.test")!, supabasePublishableKey: "public", googleAuthEnabled: false, appleAuthEnabled: true, emailOTPEnabled: true, appGroupIdentifier: "session.test")
    }
    private func transport() -> URLSession {
        let config = URLSessionConfiguration.ephemeral
        config.protocolClasses = [SessionTestURLProtocol.self]
        return URLSession(configuration: config)
    }
    private func respond(_ data: Data, status: Int = 200) {
        SessionTestURLProtocol.handler = { _, complete in complete(.success((status, data))) }
    }
    private func offline() {
        SessionTestURLProtocol.handler = { _, complete in complete(.failure(URLError(.notConnectedToInternet))) }
    }
    @MainActor private func authorize(_ session: SessionStore, id: UUID = UUID(), expired: Bool = false, email: String = "test@example.com") async throws {
        // This device has told the account its time zone already, so reading the preferences sends nothing back.
        AccountTimeZone.told(TimeZone.current.identifier, to: id)
        let value = AuthSession(accessToken: "token-" + id.uuidString, tokenType: "bearer", expiresIn: 3600, expiresAt: Int(Date().timeIntervalSince1970) + (expired ? -120 : 3600), refreshToken: "refresh", user: AuthUser(id: id, email: email, isAnonymous: false))
        respond(try JSONEncoder.deliveryTracker.encode(value))
        try await session.verifyCode(email: email, code: "123456")
    }
    @MainActor private func store(_ session: SessionStore, _ transport: URLSession) -> ParcelStore {
        ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport)
    }
    private func parcel() -> Parcel {
        Parcel(id: UUID(), trackingNumber: "12345678", label: "Private account A parcel", carrier: .unknown, createdAt: "2026-09-08T00:00:00Z", syncStatus: .ok, notificationsMuted: false)
    }

    /// "Sign in to unlock this" is asked over the guest's parcels: until a sign-in succeeds they stay a guest, so the
    /// widget, the checks and a relaunch keep their parcels; then the session goes straight to the account.
    @MainActor func testAGuestSigningInOverTheirParcelsIsNeverSignedOutOnTheWay() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let suite = "UnlockTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        await session.bootstrap()
        guard case .welcome = session.state else { return XCTFail("Expected the guest's deliveries") }

        var identities: [String?] = []
        let watching = session.$state.dropFirst().sink { identities.append($0.identity) }
        defer { watching.cancel() }
        let id = UUID()
        try await authorize(session, id: id)

        XCTAssertEqual(identities, [id.uuidString], "From the guest's parcels to the account, nothing between")
        XCTAssertEqual(defaults.string(forKey: "sdt.native.experience.v1"), "account", "A relaunch opens on the account")
    }

    @MainActor func testAppleExchangesIdentityTokenWithOriginalNonceAndPersistsSession() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let apple = StubAppleSignIn()
        let persistence = MemorySessionPersistence()
        let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport, appleSignIn: apple)
        defer { session.forceSignOut() }
        let user = AuthUser(id: UUID(), email: "private@privaterelay.appleid.com", isAnonymous: false)
        let response = try JSONEncoder.deliveryTracker.encode(AuthSession(accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user))
        nonisolated(unsafe) var receivedNonces: [String] = []
        SessionTestURLProtocol.handler = { request, complete in
            XCTAssertEqual(request.url?.path, "/auth/v1/token")
            XCTAssertEqual(request.url?.query, "grant_type=id_token")
            XCTAssertEqual(request.httpMethod, "POST")
            var data = request.httpBody ?? Data()
            if let stream = request.httpBodyStream {
                stream.open()
                var bytes = [UInt8](repeating: 0, count: 1024)
                while stream.hasBytesAvailable {
                    let count = stream.read(&bytes, maxLength: bytes.count)
                    if count <= 0 { break }
                    data.append(contentsOf: bytes.prefix(count))
                }
                stream.close()
            }
            let body = (try? JSONSerialization.jsonObject(with: data)) as? [String: String]
            XCTAssertEqual(body?["provider"], "apple")
            XCTAssertEqual(body?["id_token"], "apple-identity-token")
            receivedNonces.append(body?["nonce"] ?? "")
            complete(.success((200, response)))
        }
        try await session.signInWithApple()
        XCTAssertEqual(session.user, user)
        XCTAssertNotNil(persistence.data)
        try await session.signInWithApple()
        XCTAssertEqual(receivedNonces.count, 2)
        XCTAssertEqual(Set(receivedNonces).count, 2)
        XCTAssertTrue(receivedNonces.allSatisfy { $0.count == 64 })
        XCTAssertEqual(apple.nonces, receivedNonces.map(AppleSignInNonce.digest))
        XCTAssertNotEqual(apple.nonces, receivedNonces)
    }

    @MainActor func testCancelledAppleSignInDoesNotCallTheServerOrSaveASession() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let apple = StubAppleSignIn()
        apple.result = .failure(AuthenticationError.oauthCancelled)
        let persistence = MemorySessionPersistence()
        let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport, appleSignIn: apple)
        SessionTestURLProtocol.handler = { _, complete in
            XCTFail("Cancelled Apple sign-in reached the server")
            complete(.failure(URLError(.cancelled)))
        }
        do { try await session.signInWithApple(); XCTFail("Expected cancellation") }
        catch AuthenticationError.oauthCancelled { }
        XCTAssertNil(session.user)
        XCTAssertNil(persistence.data)
    }

    @MainActor func testAClosedAppleSignInCountsCancelledAndARefusedOneCountsAnError() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let apple = StubAppleSignIn()
        apple.result = .failure(AuthenticationError.oauthCancelled)
        var events: [String] = []
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport, appleSignIn: apple,
                                   analytics: { name, outcome, reason in events.append([name, outcome?.rawValue, reason].compactMap { $0 }.joined(separator: " ")) })
        respond(Data(#"{"error":"invalid_grant","error_description":"Bad token"}"#.utf8), status: 400)
        do { try await session.signInWithApple(); XCTFail("Expected cancellation") }
        catch AuthenticationError.oauthCancelled { }
        XCTAssertEqual(events, ["sign-in-apple started", "sign-in-apple cancelled"])

        events.removeAll()
        apple.result = .success(AppleSignInCredential(identityToken: "apple-identity-token", authorizationCode: "apple-code", user: "apple-user"))
        do { try await session.signInWithApple(); XCTFail("Expected the refusal") }
        catch AuthenticationError.oauthCancelled { XCTFail("A refused token counted as cancelled") }
        catch { }
        XCTAssertNil(session.user)
        XCTAssertEqual(events, ["sign-in-apple started", "sign-in-apple error server-400"])

        events.removeAll()
        apple.result = .failure(ASAuthorizationError(.failed))
        do { try await session.signInWithApple(); XCTFail("Expected Apple's error") } catch { }
        XCTAssertEqual(events, ["sign-in-apple started", "sign-in-apple error apple-1004"])
    }

    func testASignInFailureSaysWhyInOneFixedWord() {
        let reasons: [(Error, String)] = [
            (ASAuthorizationError(.unknown), "apple-1000"),
            (ASWebAuthenticationSessionError(.presentationContextInvalid), "web-3"),
            (AuthenticationError.server("Bad ID token", status: 400), "server-400"),
            (AuthenticationError.requestFailed(422), "server-422"),
            (AuthenticationError.server("No status"), "other"),
            (ServerDown(), "server-down"),
            (URLError(.notConnectedToInternet), "network"),
            (AuthenticationError.invalidResponse, "unreadable"),
            (CancellationError(), "dropped"),
            (AuthenticationError.sessionSaveFailed, "keychain"),
            (AuthenticationError.missingSession, "other"),
        ]
        for (error, reason) in reasons { XCTAssertEqual(SignInFailure.reason(error), reason, "\(error)") }
    }

    @MainActor func testAppleAuthorizationCannotRestoreASessionAfterSignOut() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let apple = StubAppleSignIn()
        let persistence = MemorySessionPersistence()
        let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport, appleSignIn: apple)
        try await authorize(session)
        apple.beforeReturning = { [weak session] in session?.forceSignOut() }
        SessionTestURLProtocol.handler = { _, complete in
            XCTFail("Stale Apple sign-in reached the server")
            complete(.failure(URLError(.cancelled)))
        }
        do { try await session.signInWithApple(); XCTFail("Expected cancellation") }
        catch is CancellationError { }
        XCTAssertNil(session.user)
        XCTAssertNil(persistence.data)
    }

    @MainActor private func authorizeWithApple(_ session: SessionStore, id: UUID, appleUser: String = "apple-user") async throws {
        let user = AuthUser(id: id, email: "private@privaterelay.appleid.com", isAnonymous: false,
                            identities: [.init(provider: "apple", identityData: .init(sub: appleUser))])
        respond(try JSONEncoder.deliveryTracker.encode(AuthSession(accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user)))
        try await session.signInWithApple()
    }

    @MainActor func testDeletingAnAppleAccountSignsInWithAppleAgainForARevocationCode() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let apple = StubAppleSignIn()
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport, appleSignIn: apple)
        defer { session.forceSignOut() }
        let id = UUID()
        try await authorizeWithApple(session, id: id)
        let code = try await session.reauthenticateWithAppleBeforeDeletion()
        XCTAssertEqual(code, "apple-code")
        XCTAssertEqual(apple.nonces.count, 2)
        XCTAssertEqual(session.user?.id, id)
    }

    @MainActor func testDeletionRefusesAnotherAppleAccountBeforeReachingTheServer() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let apple = StubAppleSignIn()
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport, appleSignIn: apple)
        defer { session.forceSignOut() }
        try await authorizeWithApple(session, id: UUID(), appleUser: "another-apple-user")
        SessionTestURLProtocol.handler = { _, complete in
            XCTFail("Another Apple Account reached the server")
            complete(.failure(URLError(.cancelled)))
        }
        do { _ = try await session.reauthenticateWithAppleBeforeDeletion(); XCTFail("Expected a refusal") }
        catch AuthenticationError.otherAppleAccount { }
        XCTAssertNotNil(session.user)
    }

    @MainActor func testDeletingAnAccountWithoutAppleDoesNotAskForApple() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let apple = StubAppleSignIn()
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport, appleSignIn: apple)
        defer { session.forceSignOut() }
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false, identities: [.init(provider: "email")])
        respond(try JSONEncoder.deliveryTracker.encode(AuthSession(accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user)))
        try await session.verifyCode(email: "test@example.com", code: "123456")
        let code = try await session.reauthenticateWithAppleBeforeDeletion()
        XCTAssertNil(code)
        XCTAssertTrue(apple.nonces.isEmpty)
    }
    @MainActor func testParcelStoreKeepsSessionAliveForDeferredDeliveryCleanup() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        var session: SessionStore? = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        try await authorize(session!)
        weak var retainedSession = session
        defer { retainedSession?.forceSignOut() }
        let store = store(session!, transport)
        session = nil
        // Work the store finishes in the background reads the session later.
        guard retainedSession != nil else { XCTFail("Delivery cleanup lost its session"); return }
        let parcel = parcel()
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel])))
        await store.load()
        XCTAssertEqual(store.parcels.map(\.id), [parcel.id])
        retainedSession?.forceSignOut()
        XCTAssertTrue(store.parcels.isEmpty)
    }
    @MainActor func testAPIClientKeepsSessionAliveWithoutCreatingARetainCycle() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        var session: SessionStore? = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        try await authorize(session!)
        weak var retainedSession = session
        var client: DeliveryAPIClient? = DeliveryAPIClient(configuration: configuration, session: session!, transport: transport)
        session = nil
        guard retainedSession != nil else { XCTFail("API client lost its session"); return }
        let parcel = parcel()
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel])))
        let loaded = try await client!.listPackages()
        XCTAssertEqual(loaded.map(\.id), [parcel.id])
        retainedSession?.forceSignOut()
        client = nil
        XCTAssertNil(retainedSession)
    }

    // MARK: - The server's notice at the top of the list

    private func appNotice(_ id: UUID = UUID(), texts: [(String, String)] = [("en", "Update Peek.")], button: String? = nil, url: String? = nil) -> AppNotice {
        AppNotice(id: id, texts: texts.map { AppNoticeText(language: $0.0, text: $0.1) }, button: button, url: url)
    }

    func testTheAppNamesItselfAsTheServerReadsIt() {
        XCTAssertEqual(AppNotices.header(platform: .iphone, version: "1.1.22", build: "7400"), "iphone 1.1.22 7400")
        XCTAssertEqual(AppNotices.header(platform: .ipad, version: "2.0", build: "1"), "ipad 2.0 1")
        XCTAssertEqual(AppNotices.header(platform: .mac, version: "1.1.22.1", build: "1"), "mac 1.1.22.1 1")
        // A version the server would not read: it would serve no notice, so none is asked for.
        XCTAssertNil(AppNotices.header(platform: .iphone, version: "1.1.22-beta", build: "1"))
        XCTAssertNil(AppNotices.header(platform: .iphone, version: "1", build: "1"))
        XCTAssertNil(AppNotices.header(platform: .iphone, version: "1.1.22", build: ""))
        XCTAssertNil(AppNotices.header(platform: .iphone, version: "1.1.22", build: "7.4"))
    }

    func testTheNoticeIsReadInTheAppsLanguageElseInEnglish() {
        let notice = appNotice(texts: [("en", "Update Peek."), ("fr", "Mettez Peek à jour."), ("pt-br", "Atualize o Peek."), ("de", "  ")])
        XCTAssertEqual(AppNotices.text(notice, language: .fr), "Mettez Peek à jour.")
        XCTAssertEqual(AppNotices.text(notice, language: .ptBR), "Atualize o Peek.")
        XCTAssertEqual(AppNotices.text(notice, language: .pt), "Update Peek.")
        XCTAssertEqual(AppNotices.text(notice, language: .ru), "Update Peek.")
        XCTAssertEqual(AppNotices.text(notice, language: .de), "Update Peek.")
        XCTAssertNil(AppNotices.text(appNotice(texts: [("fr", "Seulement en français.")]), language: .it))
    }

    @MainActor func testANoticesButtonShowsOnlyForAValueTheAppKnows() {
        XCTAssertEqual(AppNotices.button(appNotice(button: "update")), .update)
        XCTAssertEqual(AppNotices.button(appNotice(button: "website", url: "https://www.peektracker.com/help")),
                       .website(URL(string: "https://www.peektracker.com/help")!, site: "peektracker.com"))
        XCTAssertEqual(AppNotices.button(appNotice(button: "website", url: "https://peektracker.com/")),
                       .website(URL(string: "https://peektracker.com/")!, site: "peektracker.com"))
        XCTAssertNil(AppNotices.button(appNotice(button: "website")))
        XCTAssertNil(AppNotices.button(appNotice(button: "website", url: "javascript:alert(1)")))
        XCTAssertNil(AppNotices.button(appNotice(button: "website", url: "http://peektracker.com/")))
        XCTAssertNil(AppNotices.button(appNotice(button: "survey", url: "https://peektracker.com/")))
        XCTAssertNil(AppNotices.button(appNotice()))
        let localizer = Localizer()
        localizer.language = .en
        XCTAssertEqual(localizer.text("appNotice.update"), "Update")
        XCTAssertEqual(localizer.text("appNotice.website", ["site": "peektracker.com"]), "Open peektracker.com")
        XCTAssertEqual(AppConfiguration.storeURL.absoluteString, "https://apps.apple.com/app/id6823615370")
    }

    func testTheLatestHiddenNoticesAreKept() throws {
        let suite = "AppNoticeTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let ids = (1...25).map { _ in UUID() }
        ids.forEach { AppNotices.hide($0, in: defaults) }
        let kept = AppNotices.hidden(in: defaults)
        XCTAssertEqual(kept, Array(ids.suffix(AppNotices.hiddenKept)))
        // Hidden again, one goes to the end and isn't kept twice.
        AppNotices.hide(ids[10], in: defaults)
        XCTAssertEqual(AppNotices.hidden(in: defaults).filter { $0 == ids[10] }.count, 1)
        XCTAssertEqual(AppNotices.hidden(in: defaults).last, ids[10])
    }

    /// The notice comes with the account's list: the next list without one takes it away, a failed read keeps it, one the
    /// app can't read still loads the parcels, the × hides it for good on this device, and signing out ends it.
    @MainActor func testTheAccountsListCarriesTheServersNotice() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let suite = "AppNoticeTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        store.appNoticeDefaults = defaults
        let parcel = parcel()
        let first = appNotice(button: "update"), second = appNotice()
        func list(_ notice: AppNotice?) throws -> Data { try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel], notice: notice)) }

        respond(try list(first))
        await store.load()
        XCTAssertEqual(store.appNotice, first)

        offline()
        await store.load()
        XCTAssertEqual(store.appNotice, first, "A failed read keeps it")

        respond(try list(nil))
        await store.load()
        XCTAssertNil(store.appNotice)

        let unreadable = String(decoding: try list(nil), as: UTF8.self).dropLast() + #","notice":{"id":"x","texts":"?"}}"#
        respond(Data(unreadable.utf8))
        await store.load()
        XCTAssertEqual(store.parcels.map(\.id), [parcel.id])
        XCTAssertNil(store.appNotice)

        respond(try list(first))
        await store.load()
        store.hideAppNotice(first.id)
        XCTAssertNil(store.appNotice)
        await store.load()
        XCTAssertNil(store.appNotice, "Hidden, it stays hidden")
        let next = self.store(session, transport)
        next.appNoticeDefaults = defaults
        await next.load()
        XCTAssertNil(next.appNotice, "and after a relaunch")
        respond(try list(second))
        await store.load()
        XCTAssertEqual(store.appNotice, second)

        session.forceSignOut()
        XCTAssertNil(store.appNotice)
    }

    /// The demo, which the App Store's pictures show, has no notice.
    @MainActor func testTheDemoHasNoNotice() async throws {
        let suite = "AppNoticeTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://session.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "session.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        defer { session.forceSignOut() }
        session.enterDemo()
        let store = ParcelStore(configuration: demo, session: session, localizer: Localizer())
        await store.load()
        XCTAssertFalse(store.parcels.isEmpty)
        XCTAssertNil(store.appNotice)
    }
    @MainActor func testAppAttestRefusalOfASignedInRequestKeepsTheSession() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let unsupported = NativeAttestProvider(supported: { false }, generateKey: { "" }, attest: { _, _ in Data() }, assert: { _, _ in Data() })
        let verification = NativeVerification(provider: unsupported, present: { _ in XCTFail("Unexpected browser check"); return "" },
                                              records: [:], save: { _ in })
        let client = DeliveryAPIClient(configuration: configuration, session: session, transport: transport, verification: verification)
        let log = RequestLog()
        SessionTestURLProtocol.headers = ["X-Lookup-Verification": "required"]
        defer { SessionTestURLProtocol.headers = [:] }
        respond(Data(#"{"error":"Please verify this device and try again."}"#.utf8), status: 403, recording: log)
        do {
            _ = try await client.queueRefreshAll()
            XCTFail("Expected the refusal")
        } catch is NativeVerificationFailed {}
        XCTAssertNotNil(session.user)
        XCTAssertEqual(log.requests.map { $0.path }, ["/api/sync", "/api/sync"])
    }
    @MainActor func testForcedSignOutClearsParcelsBeforeNextAccountLoads() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let parcel = parcel()
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel])))
        await store.load()
        store.undoParcel = parcel
        XCTAssertEqual(store.parcels.map(\.id), [parcel.id])
        session.forceSignOut()
        XCTAssertTrue(store.parcels.isEmpty)
        XCTAssertNil(store.undoParcel)
        let nextUser = UUID()
        try await authorize(session, id: nextUser)
        offline()
        await store.load()
        XCTAssertEqual(session.user?.id, nextUser)
        XCTAssertTrue(store.parcels.isEmpty)
    }
    @MainActor func testSuccessfulDeleteIsReflectedInOfflineCache() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let parcel = parcel()
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel])))
        await store.load()
        respond(Data("{\"ok\":true}".utf8))
        try await store.permanentlyDelete(parcel)
        offline()
        let relaunchedStore = self.store(session, transport)
        await relaunchedStore.load()
        XCTAssertTrue(relaunchedStore.parcels.isEmpty)
        XCTAssertTrue(relaunchedStore.usingCachedData)
    }
    @MainActor func testSuccessfulRenamePersistsForOfflineLaunch() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        var parcel = parcel()
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel])))
        await store.load()
        parcel.label = "Updated label"
        respond(try JSONEncoder.deliveryTracker.encode(parcel))
        try await store.rename(parcel, label: parcel.label)
        offline()
        let relaunchedStore = self.store(session, transport)
        await relaunchedStore.load()
        XCTAssertEqual(relaunchedStore.parcels.first?.label, "Updated label")
    }
    /// The account's list as a test server gives it, with the ETag that names it where it gives one: how often it was
    /// asked for, and with which tag.
    private final class ListServer: @unchecked Sendable {
        private let lock = NSLock()
        private var list: Data
        private var tag: String?
        private var asked: [String?] = []
        /// How long the list takes to come.
        let delay: TimeInterval

        init(_ parcels: [Parcel], tag: String? = nil, delay: TimeInterval = 0) throws {
            list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: parcels))
            self.tag = tag
            self.delay = delay
        }

        var tagsAsked: [String?] { lock.withLock { asked } }

        func serve(_ parcels: [Parcel], tag: String?) throws {
            let next = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: parcels))
            lock.withLock { list = next; self.tag = tag }
            SessionTestURLProtocol.headers = tag.map { ["ETag": $0] } ?? [:]
        }

        func start() {
            SessionTestURLProtocol.headers = lock.withLock { tag }.map { ["ETag": $0] } ?? [:]
            SessionTestURLProtocol.handler = { [self] request, complete in
                guard request.url?.path == "/api/packages", request.httpMethod == "GET" else {
                    return complete(.success((404, Data("{}".utf8))))
                }
                let sent = request.value(forHTTPHeaderField: "If-None-Match")
                let answer: (Int, Data) = lock.withLock {
                    asked.append(sent)
                    return sent != nil && sent == tag ? (304, Data()) : (200, list)
                }
                guard delay > 0 else { return complete(.success(answer)) }
                nonisolated(unsafe) let done = complete
                DispatchQueue.global().asyncAfter(deadline: .now() + delay) { done(.success(answer)) }
            }
        }
    }

    @MainActor private func quietStore(_ session: SessionStore, _ transport: URLSession) -> ParcelStore {
        ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                    deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil }))
    }

    /// The launch and the app coming to the front both ask for the list, at about the same moment: one request serves
    /// both. A return asks again, whatever became of a request on its way as the app left.
    @MainActor func testALaunchAsksForTheListOnce() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel(); SessionTestURLProtocol.headers = [:] }
        let persistence = MemorySessionPersistence()
        let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
        try await authorize(session)
        let relaunched = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
        defer { relaunched.forceSignOut() }
        let server = try ListServer([parcel()], delay: 0.4)
        server.start()
        await relaunched.bootstrap()
        let store = quietStore(relaunched, transport)
        // The app asks for its catalog once the list is read, or could not be.
        var opened: [Int] = []
        let third = expectation(description: "Both returns' lists are read")
        let offlineToo = expectation(description: "A list that can't be read is over too")
        store.listOpened = {
            opened.append(store.parcels.count)
            if opened.count == 3 { third.fulfill() } else if opened.count == 4 { offlineToo.fulfill() }
        }
        store.setActive(true)
        await store.start()
        XCTAssertEqual(store.parcels.count, 1)
        XCTAssertFalse(store.loading)
        try await Task.sleep(for: .milliseconds(500))
        XCTAssertEqual(server.tagsAsked.count, 1)
        XCTAssertEqual(opened, [1])
        // The front reached once the launch's list is in: that list serves.
        store.setActive(true)
        try await Task.sleep(for: .milliseconds(300))
        XCTAssertEqual(server.tagsAsked.count, 1)
        XCTAssertFalse(store.loading)

        store.setActive(false)
        store.setActive(true)
        await waitUntil { server.tagsAsked.count == 2 }
        // Gone and back before that one's answer: the return asks for itself.
        store.setActive(false)
        store.setActive(true)
        await waitUntil { server.tagsAsked.count == 3 }
        XCTAssertEqual(server.tagsAsked.count, 3)
        await fulfillment(of: [third], timeout: 30)
        offline()
        store.setActive(false)
        store.setActive(true)
        await fulfillment(of: [offlineToo], timeout: 30)
        XCTAssertEqual(opened, [1, 1, 1, 1])
    }

    /// A read that failed after the launch's own: the front reached then asks again, and the error goes.
    @MainActor func testTheLaunchsListServesNoMoreOnceAReadFailed() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel(); SessionTestURLProtocol.headers = [:] }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let server = try ListServer([parcel()])
        server.start()
        let store = quietStore(session, transport)
        await store.start()
        XCTAssertEqual(server.tagsAsked.count, 1)
        respond(Data(#"{"error":"No"}"#.utf8), status: 400)
        await store.load()
        XCTAssertNotNil(store.errorMessage)
        server.start()
        store.setActive(true)
        await waitUntil { store.errorMessage == nil }
        XCTAssertEqual(server.tagsAsked.count, 2)
    }

    /// Someone else signs in while the last one's opening read is on its way: the list is asked for again, for them, and
    /// the last one's parcels never show.
    @MainActor func testASignInDoesNotShareTheLastAccountsOpeningRead() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel(); SessionTestURLProtocol.headers = [:] }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = quietStore(session, transport)
        let theirs = parcel(), mine = parcel()
        let first = try ListServer([theirs], tag: "W/\"first\"", delay: 0.4)
        first.start()
        let opening = Task { await store.start() }
        await waitUntil { first.tagsAsked.count == 1 }

        try await authorize(session)
        var shown = Set<UUID>()
        let watching = store.$parcels.sink { shown.formUnion($0.map(\.id)) }
        defer { watching.cancel() }
        let second = try ListServer([mine], tag: "W/\"second\"")
        second.start()
        await store.start()
        await opening.value
        try await Task.sleep(for: .milliseconds(500))
        XCTAssertEqual(second.tagsAsked, [nil], "A tag of the last account's list says nothing of this one's")
        XCTAssertEqual(store.parcels.map(\.id), [mine.id])
        XCTAssertEqual(shown, [mine.id])
    }

    /// An unchanged list comes back as a 304: the app keeps the one it has, and says when it was read, which draws the
    /// days and the "2 hours ago" again.
    @MainActor func testAnUnchangedListIsAskedForWithItsTagAndLeavesTheOneShown() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel(); SessionTestURLProtocol.headers = [:] }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        var parcel = parcel()
        let server = try ListServer([parcel], tag: "W/\"v1\"")
        server.start()
        await store.load()
        let readAt = try XCTUnwrap(store.listReadAt)
        var drawn = 0
        let drawing = store.objectWillChange.sink { drawn += 1 }
        defer { drawing.cancel() }

        await store.load()
        XCTAssertEqual(server.tagsAsked, [nil, "W/\"v1\""])
        XCTAssertEqual(store.parcels, [parcel])
        XCTAssertGreaterThan(try XCTUnwrap(store.listReadAt), readAt)
        XCTAssertEqual(drawn, 1)

        parcel.label = "Its new name"
        try server.serve([parcel], tag: "W/\"v2\"")
        await store.load()
        XCTAssertEqual(store.parcels, [parcel])
        await store.load()
        XCTAssertEqual(server.tagsAsked, [nil, "W/\"v1\"", "W/\"v1\"", "W/\"v2\""])
        XCTAssertEqual(store.parcels, [parcel])

        // Another start of the app has the saved list, not its tag.
        let relaunched = self.store(session, transport)
        await relaunched.load()
        XCTAssertEqual(server.tagsAsked.last, .some(nil))
        XCTAssertEqual(relaunched.parcels, [parcel])
    }

    /// A server that names no list, as an older one, is asked and read as ever.
    @MainActor func testAServerWithoutTagsAnswersInFullEachTime() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel(); SessionTestURLProtocol.headers = [:] }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let parcel = parcel()
        let server = try ListServer([parcel])
        server.start()
        for _ in 0..<3 { await store.load() }
        XCTAssertEqual(server.tagsAsked, [nil, nil, nil])
        XCTAssertEqual(store.parcels, [parcel])
    }

    @MainActor func testOfflineAndServerErrorPreserveExpiredRefreshableSession() async throws {
        for serverError in [false, true] {
            let transport = transport()
            defer { transport.invalidateAndCancel() }
            let persistence = MemorySessionPersistence()
            let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
            try await authorize(session, expired: true)
            if serverError { respond(Data("{\"message\":\"Unavailable\"}".utf8), status: 503) } else { offline() }
            let relaunched = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
            await relaunched.bootstrap()
            XCTAssertEqual(relaunched.user?.id, session.user?.id)
            XCTAssertNotNil(persistence.data)
            relaunched.forceSignOut()
        }
    }
    /// Waits for work the store starts on its own, such as asking `/maintenance.json`, for up to two seconds.
    @MainActor private func waitUntil(_ condition: () -> Bool) async {
        for _ in 0..<100 where !condition() { try? await Task.sleep(for: .milliseconds(20)) }
    }

    /// A host restart: Cloudflare answers 530 in the server's place. The account's saved list stays, with when it was
    /// last read, under a calm notice instead of an error, the sign-in stays, and the notice goes once the server answers.
    @MainActor func testTheServerDownForMaintenanceKeepsTheSavedListAndTheSignInAndSaysSoCalmly() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let persistence = MemorySessionPersistence()
        let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let parcel = parcel()
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel]))
        respond(list)
        await store.load()
        let readAt = try XCTUnwrap(store.listReadAt)
        XCTAssertTrue(store.listIsWhole)

        // /maintenance.json too: before the edge is in front, nothing says whether the maintenance was announced.
        nonisolated(unsafe) var asked: [String] = []
        SessionTestURLProtocol.handler = { request, complete in
            asked.append(request.url?.path ?? "")
            complete(.success((530, Data("error code: 1033".utf8))))
        }
        let relaunched = self.store(session, transport)
        await relaunched.load()
        XCTAssertEqual(relaunched.parcels.map(\.id), [parcel.id])
        XCTAssertEqual(relaunched.serverDown, .unannounced)
        XCTAssertNil(relaunched.errorMessage)
        XCTAssertFalse(relaunched.authenticationRequired)
        XCTAssertEqual(try XCTUnwrap(relaunched.listReadAt).timeIntervalSince1970, readAt.timeIntervalSince1970, accuracy: 1)
        // A saved list isn't all there is: a parcel missing from it wasn't deleted.
        XCTAssertFalse(relaunched.listIsWhole)
        XCTAssertNotNil(session.user)
        XCTAssertNotNil(persistence.data)
        await waitUntil { asked.contains("/maintenance.json") }
        XCTAssertTrue(asked.contains("/maintenance.json"))

        respond(list)
        await relaunched.load()
        XCTAssertNil(relaunched.serverDown)
        XCTAssertEqual(relaunched.parcels.map(\.id), [parcel.id])
    }

    /// The sign-in server down for an announced maintenance, as the edge answers for it: an expired session's refresh
    /// and a refused token's both keep the session, and the list says when Peek should be back, not to sign in again.
    @MainActor func testASignInServerDownForMaintenanceKeepsTheSessionWithoutAskingToSignInAgain() async throws {
        let maintenance = Data(#"{"error":"Peek is down for maintenance","maintenance":{"planned":true,"mode":"soft","since":null,"backAround":"2026-11-17T15:00:00Z"}}"#.utf8)
        let announced = MaintenanceNotice(planned: true, backAround: DateParser.date("2026-11-17T15:00:00Z"))
        SessionTestURLProtocol.headers = ["Retry-After": "120"]
        defer { SessionTestURLProtocol.headers = [:] }
        for expired in [true, false] {
            let transport = transport()
            defer { transport.invalidateAndCancel() }
            let persistence = MemorySessionPersistence()
            let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
            defer { session.forceSignOut() }
            try await authorize(session, expired: expired)
            let store = store(session, transport)
            SessionTestURLProtocol.handler = { request, complete in
                // An unexpired token the API refuses is refreshed, from a sign-in server that is down.
                if request.url?.path == "/api/packages" { complete(.success((401, Data(#"{"error":"Unauthorized"}"#.utf8)))) }
                else { complete(.success((503, maintenance))) }
            }
            await store.load()
            XCTAssertEqual(store.serverDown, announced, "expired: \(expired)")
            XCTAssertNil(store.errorMessage)
            XCTAssertFalse(store.authenticationRequired)
            XCTAssertNotNil(session.user)
            XCTAssertNotNil(persistence.data)
        }
    }

    /// A saved session about to end is renewed as its list is drawn, though the drawing holds the main thread, and once;
    /// the new token draws nothing again. An answer naming someone else ends the session: their token never reads this
    /// account's list.
    @MainActor func testALaunchAsksForANewTokenBeforeTheSavedListIsDrawn() async throws {
        let id = UUID()
        for answered in [id, UUID()] {
            let transport = transport()
            defer { transport.invalidateAndCancel() }
            let persistence = MemorySessionPersistence()
            try await authorize(SessionStore(configuration: configuration, persistence: persistence, transport: transport), id: id, expired: true)
            let renewed = try JSONEncoder.deliveryTracker.encode(AuthSession(
                accessToken: "renewed", tokenType: "bearer", expiresIn: 3600, expiresAt: Int(Date().timeIntervalSince1970) + 3600,
                refreshToken: "next", user: AuthUser(id: answered, email: "test@example.com", isAnonymous: false)))
            let asked = DispatchSemaphore(value: 0)
            nonisolated(unsafe) var requests = 0
            SessionTestURLProtocol.handler = { _, complete in
                requests += 1
                asked.signal()
                complete(.success((200, renewed)))
            }
            let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
            defer { session.forceSignOut() }
            var sentMeanwhile = false
            var changes = 0
            let drawing = session.identityChanges.first().sink { sentMeanwhile = asked.wait(timeout: .now() + 20) == .success }
            let counting = session.objectWillChange.sink { changes += 1 }
            await session.bootstrap()
            withExtendedLifetime((drawing, counting)) {}
            XCTAssertTrue(sentMeanwhile, "The request waited for the main thread")
            XCTAssertEqual(requests, 1)
            if answered == id {
                XCTAssertEqual(changes, 1)
                let token = try await session.accessToken()
                XCTAssertEqual(token, "renewed")
            } else {
                XCTAssertNil(session.user)
                XCTAssertNil(persistence.data)
            }
        }
    }

    @MainActor func testInvalidRefreshTokenClearsSavedSession() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let persistence = MemorySessionPersistence()
        let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
        try await authorize(session, expired: true)
        respond(Data("{\"code\":\"refresh_token_not_found\",\"message\":\"Invalid refresh token\"}".utf8), status: 400)
        let relaunched = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
        await relaunched.bootstrap()
        XCTAssertNil(relaunched.user)
        XCTAssertNil(persistence.data)
    }

    /// A 401 of the gateway in front of Supabase Auth, which refuses the app's public key, says nothing of the session;
    /// Supabase Auth's own code does, whatever its status.
    @MainActor func testOnlySupabaseAuthsOwnCodeEndsASessionItRefusesToRenew() async throws {
        for (body, ends) in [(#"{"message":"Invalid authentication credentials"}"#, false), ("{}", false), ("", false),
                             (#"{"code":"refresh_token_not_found","msg":"Invalid Refresh Token"}"#, true)] {
            let transport = transport()
            defer { transport.invalidateAndCancel() }
            let suite = "RenewalTests.\(UUID().uuidString)"
            let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
            defer { defaults.removePersistentDomain(forName: suite) }
            let persistence = MemorySessionPersistence()
            let session = SessionStore(configuration: configuration, defaults: defaults, persistence: persistence, transport: transport)
            defer { session.forceSignOut() }
            try await authorize(session, expired: true)
            respond(Data(body.utf8), status: 401)
            await store(session, transport).load()
            XCTAssertEqual(session.user == nil, ends, body)
            XCTAssertEqual(persistence.data == nil, ends, body)
            XCTAssertEqual(session.signInExpired, ends, body)
            guard !ends else { continue }
            // Its words are about a code, and this reader typed none: the refusal says its status alone.
            do { _ = try await session.accessToken(); XCTFail("Expected the refusal") } catch AuthenticationError.requestFailed(let status) {
                XCTAssertEqual(status, 401, body)
            }
        }
    }

    /// A session the server refuses, as its refresh is or with a new token refused too, ends at the sign-in screen,
    /// which says why, also in an app opened again. Offline, or signed out by hand, it never does.
    @MainActor func testOnlyARefusedSessionSaysItExpiredOnTheSignInScreen() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let suite = "ExpiredTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let persistence = MemorySessionPersistence()
        func opened() -> SessionStore {
            SessionStore(configuration: configuration, defaults: defaults, persistence: persistence, transport: transport)
        }
        func signedOut(_ session: SessionStore) -> Bool { if case .signedOut = session.state { true } else { false } }

        // Offline, the session stays, and nothing says it expired.
        try await authorize(opened(), expired: true)
        offline()
        var session = opened()
        await session.bootstrap()
        XCTAssertNotNil(session.user)
        XCTAssertFalse(session.signInExpired)

        // The refresh is refused.
        respond(Data(#"{"code":"refresh_token_not_found","message":"Invalid refresh token"}"#.utf8), status: 400)
        session = opened()
        await session.bootstrap()
        XCTAssertTrue(signedOut(session))
        XCTAssertTrue(session.signInExpired)
        session = opened()
        await session.bootstrap()
        XCTAssertTrue(signedOut(session))
        XCTAssertTrue(session.signInExpired)

        // Signed in again, and out by hand.
        try await authorize(session)
        XCTAssertFalse(session.signInExpired)
        try await session.signOut()
        XCTAssertTrue(session.isGuest)
        XCTAssertFalse(session.signInExpired)

        // The refresh goes through, and the API refuses its token too.
        try await authorize(session)
        let renewed = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "renewed", tokenType: "bearer", expiresIn: 3600, expiresAt: Int(Date().timeIntervalSince1970) + 3600,
            refreshToken: "refresh", user: AuthUser(id: try XCTUnwrap(session.user?.id), email: "test@example.com", isAnonymous: false)))
        SessionTestURLProtocol.handler = { request, complete in
            if request.url?.path == "/api/packages" { complete(.success((401, Data(#"{"error":"Unauthorized"}"#.utf8)))) }
            else { complete(.success((200, renewed))) }
        }
        await store(session, transport).load()
        XCTAssertTrue(signedOut(session))
        XCTAssertTrue(session.signInExpired)

        // The demo or the first screen goes on from there.
        session.enterDemo()
        XCTAssertFalse(session.signInExpired)
    }

    /// iOS may close the app while its reader looks for the emailed code: the form goes back to that step as long as the
    /// code lasts, and forgets it once it is used.
    @MainActor func testTheEmailedCodesStepSurvivesARelaunchWhileTheCodeLasts() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let suite = "CodeTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        func opened() -> SessionStore {
            SessionStore(configuration: configuration, defaults: defaults, persistence: MemorySessionPersistence(), transport: transport)
        }
        XCTAssertNil(opened().awaitedCode)
        opened().awaitCode(sentTo: "test@example.com", unlock: UnlockReason.email.rawValue)
        var session = opened()
        await session.bootstrap()
        XCTAssertEqual(session.awaitedCode?.email, "test@example.com")
        XCTAssertEqual(session.awaitedCode?.unlock.flatMap(UnlockReason.init(rawValue:)), .email)

        try await authorize(session)
        XCTAssertNil(session.awaitedCode)

        session = opened()
        session.awaitCode(sentTo: "test@example.com", unlock: nil, now: Date().addingTimeInterval(-29 * 60))
        XCTAssertNotNil(opened().awaitedCode)
        session.awaitCode(sentTo: "test@example.com", unlock: nil, now: Date().addingTimeInterval(-31 * 60))
        XCTAssertNil(opened().awaitedCode)
        // Nor one of a clock set back since.
        session.awaitCode(sentTo: "test@example.com", unlock: nil, now: Date().addingTimeInterval(60 * 60))
        XCTAssertNil(opened().awaitedCode)
        session.forceSignOut()
    }

    /// Sign in closed while its code is on the way: the next launch doesn't open it again, though the code was sent.
    @MainActor func testASignInClosedWhileItsCodeIsSentIsNotOpenedAgain() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let suite = "CodeTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }

        respond(Data("{}".utf8))
        try await session.sendCode(to: "test@example.com", unlock: UnlockReason.email.rawValue, language: .en)
        XCTAssertEqual(session.awaitedCode?.email, "test@example.com")
        XCTAssertEqual(session.awaitedCode?.unlock, UnlockReason.email.rawValue)

        let asked = expectation(description: "the code is asked for")
        var answer: (() -> Void)?
        SessionTestURLProtocol.handler = { _, complete in
            answer = { complete(.success((200, Data("{}".utf8)))) }
            asked.fulfill()
        }
        let sending = Task { try await session.sendCode(to: "test@example.com", language: .en) }
        await fulfillment(of: [asked], timeout: 5)
        XCTAssertNotNil(session.awaitedCode)
        session.forgetAwaitedCode()
        answer?()
        try await sending.value
        XCTAssertNil(session.awaitedCode)

        // A code that couldn't be sent is not waited for.
        offline()
        do { try await session.sendCode(to: "test@example.com", language: .en); XCTFail("Sent offline") } catch { }
        XCTAssertNil(session.awaitedCode)
    }

    /// The server down, then the iPhone offline: the list says the one that holds now, never both.
    @MainActor func testGoingOfflineTakesTheServerDownNoticeAway() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        nonisolated(unsafe) var asked: [String] = []
        SessionTestURLProtocol.handler = { request, complete in
            asked.append(request.url?.path ?? "")
            complete(.success((530, Data("error code: 1033".utf8))))
        }
        await store.load()
        XCTAssertEqual(store.serverDown, .unannounced)
        XCTAssertNil(store.errorMessage)
        await waitUntil { asked.contains("/maintenance.json") }

        offline()
        await store.load()
        XCTAssertNil(store.serverDown)
        XCTAssertNotNil(store.errorMessage)
    }

    /// A file that couldn't be removed is back on the note, and a toast says which; not over the Undo of something
    /// removed since.
    @MainActor func testAFileThatCouldNotBeRemovedSaysSo() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        func file(_ name: String) -> PackageFile {
            PackageFile(id: UUID(), name: name, contentType: .applicationPdf, size: 10, createdAt: "2026-12-01T08:00:00Z",
                        url: "https://example.com/\(name)", expiresAt: "2026-12-01T09:00:00Z")
        }
        var noted = parcel()
        let first = file("Invoice.pdf"), second = file("Receipt.pdf")
        noted.files = [first, second]
        offline()
        let model = ParcelNoteModel()

        model.removeFile(first, of: noted, in: store)
        XCTAssertEqual(model.toast?.kind, .file(NoteFileName.title("Invoice.pdf")))
        XCTAssertEqual(model.files(of: noted).map(\.id), [second.id])
        model.commitNow()
        await waitUntil { model.toast != nil }
        XCTAssertEqual(model.toast?.kind, .fileFailed(NoteFileName.title("Invoice.pdf")))
        XCTAssertEqual(model.files(of: noted).map(\.id), [first.id, second.id])

        // The second removal sends the first, which fails while the second still waits.
        model.removeFile(first, of: noted, in: store)
        model.removeFile(second, of: noted, in: store)
        await waitUntil { model.files(of: noted).count == 1 }
        XCTAssertEqual(model.files(of: noted).map(\.id), [first.id])
        XCTAssertEqual(model.toast?.kind, .file(NoteFileName.title("Receipt.pdf")))
        model.undo()
        XCTAssertNil(model.toast)

        // A whole note says it in its own words.
        model.deleteNote(noted, in: store)
        model.commitNow()
        await waitUntil { model.toast != nil }
        XCTAssertEqual(model.toast?.kind, .failed)
    }

    @MainActor func testLateUnauthorizedResponseCannotSignOutNextAccount() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let started = expectation(description: "Old account request started")
        nonisolated(unsafe) var complete: ((Result<(Int, Data), Error>) -> Void)?
        SessionTestURLProtocol.handler = { request, callback in
            if request.url?.path == "/api/packages", request.httpMethod == "GET" {
                complete = callback
                started.fulfill()
            } else { callback(.success((200, Data("{}".utf8)))) }
        }
        let pending = Task { await store.load() }
        await fulfillment(of: [started], timeout: 2)
        session.forceSignOut()
        let nextUser = UUID()
        try await authorize(session, id: nextUser)
        complete?(.success((401, Data("{}".utf8))))
        await pending.value
        XCTAssertEqual(session.user?.id, nextUser)
        XCTAssertTrue(store.parcels.isEmpty)
        XCTAssertNil(store.errorMessage)
    }
    @MainActor func testAListReadWithNothingOnScreenSaysSo() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let data = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel()]))
        nonisolated(unsafe) var queries: [String?] = []
        SessionTestURLProtocol.handler = { request, callback in
            if request.url?.path == "/api/packages", request.httpMethod == "GET" { queries.append(request.url?.query) }
            callback(.success((200, data)))
        }

        await store.load()
        await store.load(hidden: true)

        XCTAssertEqual(queries, ["includeArchived=true", "includeArchived=true&hidden=true"])
        XCTAssertEqual(store.parcels.count, 1)
    }
    @MainActor func testListStartedBeforeDeleteCannotRestoreDeletedParcel() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let parcel = parcel()
        let data = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel]))
        respond(data)
        await store.load()
        let started = expectation(description: "Stale collection request started")
        nonisolated(unsafe) var complete: ((Result<(Int, Data), Error>) -> Void)?
        SessionTestURLProtocol.handler = { request, callback in
            if request.url?.path == "/api/packages", request.httpMethod == "GET" {
                complete = callback
                started.fulfill()
            } else { callback(.success((200, Data("{}".utf8)))) }
        }
        let pending = Task { await store.load() }
        await fulfillment(of: [started], timeout: 2)
        respond(Data("{\"ok\":true}".utf8))
        try await store.permanentlyDelete(parcel)
        complete?(.success((200, data)))
        await pending.value
        XCTAssertTrue(store.parcels.isEmpty)
        offline()
        let relaunchedStore = self.store(session, transport)
        await relaunchedStore.load()
        XCTAssertTrue(relaunchedStore.parcels.isEmpty)
    }
}

extension SessionIsolationTests {
    /// The app back from the background: its first read goes out on a connection iOS closed while it was suspended
    /// and gets no answer. It is asked again a second later, and the list never says Peek is down.
    @MainActor func testARequestLostOnAClosedConnectionIsAskedAgainWithoutSayingPeekIsDown() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let parcel = parcel()
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel]))
        nonisolated(unsafe) var reads = 0
        SessionTestURLProtocol.handler = { request, complete in
            guard request.url?.path == "/api/packages" else { return complete(.success((404, Data(#"{"error":"Not found"}"#.utf8)))) }
            reads += 1
            if reads == 1 { complete(.failure(URLError(.networkConnectionLost))) } else { complete(.success((200, list))) }
        }
        var shown: [MaintenanceNotice?] = []
        let watching = store.$serverDown.sink { shown.append($0) }
        defer { watching.cancel() }

        await store.load()
        XCTAssertNil(store.serverDown)
        XCTAssertNil(store.errorMessage)
        await waitUntil { store.parcels.map(\.id) == [parcel.id] }
        XCTAssertEqual(store.parcels.map(\.id), [parcel.id])
        XCTAssertEqual(reads, 2)
        XCTAssertEqual(shown.compactMap { $0 }, [], "The list said Peek was down for a lost connection")
    }

    /// Still no answer a second later: the list says it can't be reached. The line may be what failed, so no word of a
    /// maintenance, until something answers in the server's place.
    @MainActor func testARequestStillUnansweredASecondLaterSaysPeekCannotBeReached() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        nonisolated(unsafe) var asked: [String] = []
        SessionTestURLProtocol.handler = { request, complete in
            asked.append(request.url?.path ?? "")
            complete(.failure(URLError(.cannotConnectToHost)))
        }

        await store.load()
        XCTAssertNil(store.serverDown)
        XCTAssertNil(store.errorMessage)
        await waitUntil { store.serverDown != nil }
        XCTAssertEqual(store.serverDown, .unanswered)
        XCTAssertNil(store.errorMessage)
        XCTAssertEqual(asked.filter { $0 == "/api/packages" }.count, 2)
        await waitUntil { asked.contains("/maintenance.json") }
        XCTAssertTrue(asked.contains("/maintenance.json"))

        SessionTestURLProtocol.handler = { _, complete in complete(.success((502, Data("Bad gateway".utf8)))) }
        await store.load()
        XCTAssertEqual(store.serverDown, .unannounced)
        // A request lost on its way after that doesn't take the maintenance back.
        SessionTestURLProtocol.handler = { _, complete in complete(.failure(URLError(.timedOut))) }
        await store.load()
        XCTAssertEqual(store.serverDown, .unannounced)
    }

    /// The edge answers `/maintenance.json` without the server: "nothing announced" after a lost request leaves the
    /// notice speaking of the line, and an announced maintenance takes its place. A question lost on the same line is
    /// asked again with the next failure.
    @MainActor func testNothingAnnouncedAfterALostRequestIsNoMaintenance() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        nonisolated(unsafe) var questions = 0
        nonisolated(unsafe) var edge: String?
        nonisolated(unsafe) var list: Data?
        SessionTestURLProtocol.handler = { request, complete in
            if request.url?.path == "/maintenance.json" {
                questions += 1
                if let edge { return complete(.success((200, Data(edge.utf8)))) }
            } else if let list {
                return complete(.success((200, list)))
            }
            complete(.failure(URLError(.cannotConnectToHost)))
        }
        var shown: [MaintenanceNotice?] = []
        let watching = store.$serverDown.sink { shown.append($0) }
        defer { watching.cancel() }

        edge = #"{"planned":false,"mode":null,"since":null,"backAround":null}"#
        await store.load()
        await waitUntil { questions == 1 }
        XCTAssertEqual(questions, 1)
        // The edge's answer is read by the time two more reads failed.
        await store.load()
        await store.load()
        XCTAssertEqual(store.serverDown, .unanswered)
        XCTAssertEqual(shown.compactMap { $0 }.filter { !$0.unanswered }, [], "A lost request was called a maintenance")
        XCTAssertEqual(questions, 1)

        list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel()]))
        await store.load()
        XCTAssertNil(store.serverDown)

        list = nil
        edge = nil
        await store.load()
        await waitUntil { questions == 2 }
        XCTAssertEqual(questions, 2)
        XCTAssertEqual(store.serverDown, .unanswered)
        edge = #"{"planned":true,"mode":"soft","since":null,"backAround":"2026-11-17T15:00:00Z"}"#
        await store.load()
        await waitUntil { store.serverDown?.planned == true }
        XCTAssertEqual(store.serverDown, MaintenanceNotice(planned: true, backAround: DateParser.date("2026-11-17T15:00:00Z")))
        XCTAssertEqual(questions, 3)
    }

    /// A pull to refresh as the app comes back: the check asked for goes out on a closed connection and gets no answer.
    /// It is asked for again a second later, and the refresh goes on without saying Peek is down.
    @MainActor func testARefreshLostOnAClosedConnectionIsAskedForAgainWithoutSayingPeekIsDown() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel()]))
        nonisolated(unsafe) var syncs = 0
        SessionTestURLProtocol.handler = { request, complete in
            switch request.url?.path {
            case "/api/sync":
                syncs += 1
                if syncs == 1 { complete(.failure(URLError(.networkConnectionLost))) }
                else { complete(.success((200, Data(#"{"queued":false,"pending":0,"jobIds":[]}"#.utf8)))) }
            case "/api/packages": complete(.success((200, list)))
            default: complete(.success((404, Data(#"{"error":"Not found"}"#.utf8))))
            }
        }
        var shown: [MaintenanceNotice?] = []
        let watching = store.$serverDown.sink { shown.append($0) }
        defer { watching.cancel() }

        let start = try await store.refreshAll()
        XCTAssertEqual(start, .queued)
        XCTAssertEqual(syncs, 2)
        await waitUntil { !store.refreshing }
        XCTAssertNil(store.serverDown)
        XCTAssertEqual(shown.compactMap { $0 }, [], "The refresh said Peek was down for a lost connection")
    }

    /// A check asked for again that still gets no answer: the list says at once that Peek can't be reached, as the pull
    /// does.
    @MainActor func testARefreshStillUnansweredASecondLaterSaysSoAtOnce() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        nonisolated(unsafe) var asked: [String] = []
        SessionTestURLProtocol.handler = { request, complete in
            asked.append(request.url?.path ?? "")
            complete(.failure(URLError(.cannotConnectToHost)))
        }

        do {
            _ = try await store.refreshAll()
            XCTFail("Expected the server down")
        } catch is ServerDown {}
        XCTAssertEqual(asked.filter { $0 == "/api/sync" }.count, 2)
        XCTAssertEqual(store.serverDown, .unanswered)
        XCTAssertFalse(store.refreshing)
        await waitUntil { asked.contains("/maintenance.json") }
        XCTAssertTrue(asked.contains("/maintenance.json"))
    }

    /// A check that waited in vain on a slow line isn't sent again behind the reader's back: the arrow would turn as long
    /// again.
    @MainActor func testARefreshThatWaitedInVainEndsThere() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        nonisolated(unsafe) var syncs = 0
        nonisolated(unsafe) var askedEdge = false
        SessionTestURLProtocol.handler = { request, complete in
            guard request.url?.path == "/api/sync" else {
                if request.url?.path == "/maintenance.json" { askedEdge = true }
                return complete(.failure(URLError(.timedOut)))
            }
            syncs += 1
            Thread.sleep(forTimeInterval: Maintenance.closedConnection + 0.2)
            complete(.failure(URLError(.timedOut)))
        }

        do {
            _ = try await store.refreshAll()
            XCTFail("Expected no answer")
        } catch let down as ServerDown {
            XCTAssertTrue(down.unanswered)
        }
        XCTAssertEqual(syncs, 1)
        XCTAssertEqual(store.serverDown, .unanswered)
        XCTAssertFalse(store.refreshing)
        await waitUntil { askedEdge }
    }

    @MainActor func testAuthOutageDoesNotForceSignOut() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        try await authorize(session)
        let store = store(session, transport)
        nonisolated(unsafe) var asked: [String] = []
        SessionTestURLProtocol.handler = { request, complete in
            asked.append(request.url?.path ?? "")
            complete(.success((503, Data("{\"error\":\"Authentication temporarily unavailable\"}".utf8))))
        }
        await store.load()
        XCTAssertNotNil(session.user)
        XCTAssertFalse(store.authenticationRequired)
        // The server down, the store asks /maintenance.json on its own: asked on the transport once it is gone, it
        // would stop the whole run.
        await waitUntil { asked.contains("/maintenance.json") }
        XCTAssertTrue(asked.contains("/maintenance.json"))
    }

    /// A parcel added by email or on the web may be newer than the list this device read: its page says it is gone only
    /// once the list has been read without it.
    func testAMissingParcelIsGoneOnlyOnceTheListWasReadWithoutIt() {
        func absence(had: Bool = false, account: Bool = true, asking: Bool = false, read: Bool = false, trouble: String? = nil) -> ParcelAbsence {
            ParcelAbsence(had: had, account: account, asking: asking, read: read, trouble: trouble)
        }
        XCTAssertEqual(absence(asking: true), .asked)
        XCTAssertEqual(absence(asking: true, trouble: "Offline"), .asked)
        XCTAssertEqual(absence(trouble: "Offline"), .unread("Offline"))
        XCTAssertEqual(absence(read: true), .gone)
        XCTAssertEqual(absence(), .asked)
        // It was on this page, or every parcel is on this device: nothing to ask for.
        XCTAssertEqual(absence(had: true, asking: true), .gone)
        XCTAssertEqual(absence(account: false, asking: true), .gone)
    }

    /// At the largest text sizes a word wider than its room, as "Sendungsverlauf" beside an arrow, gets smaller rather than
    /// break; words that fit wrap at the reader's size.
    func testAWordWiderThanItsRoomGetsSmallerRatherThanBreak() {
        func size(_ text: String, in width: CGFloat, _ type: DynamicTypeSize = .accessibility5) -> CGSize {
            UIHostingController(rootView: WholeWords(text).font(.headline).environment(\.dynamicTypeSize, type))
                .sizeThatFits(in: CGSize(width: width, height: 2_000))
        }
        let line = size("Sendungsverlauf", in: 2_000)
        XCTAssertGreaterThan(line.width, 300)
        let smaller = size("Sendungsverlauf", in: 300)
        XCTAssertLessThanOrEqual(smaller.width, 300)
        XCTAssertLessThan(smaller.height, line.height)
        XCTAssertGreaterThan(smaller.height, size("Sendungsverlauf", in: 2_000, .xxxLarge).height)
        XCTAssertEqual(size("Alle Daten", in: 200).height, line.height * 2, accuracy: 2)
        // An order's number too long at any size breaks, as it would by itself.
        let broken = size(String(repeating: "W0", count: 20), in: 300)
        XCTAssertLessThanOrEqual(broken.width, 300)
        XCTAssertGreaterThan(broken.height, line.height * 2)
    }

    /// A tracking number or an address over several lines is only its own characters: no hyphen comes in between its
    /// letters, and VoiceOver reads it as it is, in the text's language.
    @MainActor func testANumberOverSeveralLinesGetsNoHyphen() async throws {
        let turnBack = try turnOnAccessibility()
        defer { turnBack() }
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        final class Drawn { var lines: [Int] = [] }
        for language in [AppLanguage.en, .de] {
            for number in ["DEMO00000000001", "SHEINDEMO0000000001", "DEMO 0000 0000 0001", "add+k7mwqhtr2xvbnp4s@in.parceltracker.example"] {
                for (text, words) in [(NumberText(number), number), (NumberText("DHL: \(number)?", naming: [number]), "DHL: \(number)?")] {
                    let drawn = Drawn()
                    let host = UIHostingController(rootView: text.font(.system(.caption, design: .monospaced))
                        .fixedSize(horizontal: false, vertical: true)
                        .textSelection(.enabled)
                        .frame(width: 200, alignment: .leading)
                        .environment(\.dynamicTypeSize, .accessibility5)
                        .environment(\.locale, language.locale)
                        .onPreferenceChange(Text.LayoutKey.self) { layouts in
                            MainActor.assumeIsolated { drawn.lines = layouts.flatMap { $0.layout.map { line in line.reduce(0) { $0 + $1.count } } } }
                        })
                    let window = UIWindow(windowScene: scene)
                    window.rootViewController = host
                    window.isHidden = false
                    defer { window.isHidden = true }
                    for _ in 0..<100 where drawn.lines.isEmpty || accessibilityElements(host.view).isEmpty { try await Task.sleep(for: .milliseconds(50)) }
                    XCTAssertGreaterThan(drawn.lines.count, 1, words)
                    XCTAssertEqual(drawn.lines.reduce(0, +), words.count, "\(language) \(words): \(drawn.lines)")
                    let heard = try XCTUnwrap(accessibilityElements(host.view).first?.accessibilityAttributedLabel)
                    XCTAssertEqual(heard.string, words)
                    let spoken = heard.attribute(.accessibilitySpeechLanguage, at: words.count / 2, effectiveRange: nil) as? String
                    XCTAssertEqual(spoken?.hasPrefix(language.locale.language.languageCode?.identifier ?? "-"), true, "\(spoken ?? "none")")
                }
            }
        }
    }

    func testAToastsWordsAreMeasuredWhole() {
        XCTAssertEqual(LongestWord.words("Did it go back to its sender? It did").sorted(), ["Did", "It", "back", "did", "go", "it", "its", "sender?", "to"])
        XCTAssertEqual(LongestWord.words("Baden-Württemberg").sorted(), ["Baden-", "Württemberg"])
        // Chinese breaks between any two characters.
        XCTAssertEqual(LongestWord.words("包裹 Peek 已送达"), ["Peek"])
        XCTAssertEqual(LongestWord.words(""), [])

        XCTAssertFalse(ToastLayout.goesUnder(word: 80, room: 80, height: 60, line: 20, lines: 3))
        XCTAssertTrue(ToastLayout.goesUnder(word: 90, room: 80, height: 60, line: 20, lines: 3))
        XCTAssertTrue(ToastLayout.goesUnder(word: 80, room: 80, height: 80, line: 20, lines: 3))
        XCTAssertFalse(ToastLayout.goesUnder(word: 80, room: 80, height: 80, line: 20, lines: nil))
    }

    /// A question's answers go under it on a narrow phone with larger text, and stay beside it where there is room.
    @MainActor func testAQuestionsAnswersGoUnderItWhereItWouldBeCut() {
        func height(_ width: CGFloat, _ size: DynamicTypeSize) -> CGFloat {
            let toast = InlineToast(text: "Did this parcel really go back to its sender?", answers: [
                InlineToast.Answer(title: "Yes") {}, InlineToast.Answer(title: "No") {}
            ]) { Color.clear.frame(width: 34, height: 34) }
            return UIHostingController(rootView: toast.environment(\.dynamicTypeSize, size))
                .sizeThatFits(in: CGSize(width: width, height: 2_000)).height
        }
        XCTAssertLessThan(height(560, .large), 70)
        XCTAssertLessThan(height(361, .large), 80)
        XCTAssertGreaterThan(height(288, .xxxLarge), 120)
        XCTAssertGreaterThan(height(288, .accessibility2), height(288, .xxxLarge))
    }

    func testEqualTimeEventsPreferDeliveryProgressRegardlessOfUUIDOrTimeZone() {
        var value = parcel()
        value.trackingEvents = [
            TrackingEvent(id: UUID(uuidString: "ffffffff-ffff-4fff-8fff-ffffffffffff")!, packageID: value.id, stage: .inTransit, description: "Transit", occurredAt: "2026-09-08T12:00:00+02:00"),
            TrackingEvent(id: UUID(uuidString: "00000000-0000-4000-8000-000000000001")!, packageID: value.id, stage: .delivered, description: "Delivered", occurredAt: "2026-09-08T10:00:00Z")
        ]
        XCTAssertEqual(value.currentStage, .delivered)
    }
}

extension SessionIsolationTests {
    /// After a flight to another time zone, the widgets' days change at the new zone's midnights, not the old one's.
    @MainActor func testANewTimeZoneWordsTheWidgetsForItsMidnights() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let shared = try XCTUnwrap(DeliveryWidgetSharedStore(appGroupIdentifier: configuration.appGroupIdentifier, fallbackToStandard: true))
        let home = TimeZone.current
        // Half an hour off every whole-hour zone, so no midnight of one is a midnight of the other.
        let away = try XCTUnwrap(TimeZone(identifier: home.secondsFromGMT() == 19_800 ? "Pacific/Honolulu" : "Asia/Kolkata"))
        func startsADay(_ date: Date, in zone: TimeZone) -> Bool {
            var calendar = Calendar(identifier: .gregorian)
            calendar.timeZone = zone
            return calendar.startOfDay(for: date) == date
        }
        let now = Date()
        let day = DateFormatter()
        day.locale = Locale(identifier: "en_US_POSIX")
        day.calendar = Calendar(identifier: .gregorian)
        day.dateFormat = "yyyy-MM-dd"
        var expected = parcel()
        expected.trackingEvents = [TrackingEvent(id: UUID(), packageID: expected.id, stage: .inTransit, description: "Transit",
                                                 occurredAt: DateParser.isoString(now.addingTimeInterval(-3_600)))]
        expected.expectedDelivery = day.string(from: now.addingTimeInterval(3 * 86_400))
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [expected])))
        await store.load()
        let before = try XCTUnwrap(shared.snapshot?.parcels.first?.later).map(\.from)
        XCTAssertTrue(before.allSatisfy { startsADay($0, in: home) })

        NSTimeZone.default = away
        defer { NSTimeZone.default = home }
        NotificationCenter.default.post(name: .NSSystemTimeZoneDidChange, object: nil)
        let heard = expectation(description: "the store heard the change")
        DispatchQueue.main.async { heard.fulfill() }
        await fulfillment(of: [heard], timeout: 5)

        let after = try XCTUnwrap(shared.snapshot?.parcels.first?.later).map(\.from)
        XCTAssertFalse(after.isEmpty)
        XCTAssertTrue(after.allSatisfy { startsADay($0, in: away) })
        XCTAssertFalse(after.contains { startsADay($0, in: home) })
    }

    @MainActor func testUnchangedPollKeepsTheListWithoutRepublishing() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel()])))
        await store.load()
        var republished = 0
        let observation = store.$parcels.dropFirst().sink { _ in republished += 1 }
        defer { observation.cancel() }
        await store.load()
        XCTAssertEqual(republished, 0)
        XCTAssertEqual(store.parcels.count, 1)
    }

    @MainActor func testReopenedAccountShowsItsSavedParcelsBeforeTheServerAnswers() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let persistence = MemorySessionPersistence()
        let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
        try await authorize(session)
        let saved = parcel()
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [saved])))
        await store(session, transport).load()

        let relaunched = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
        defer { relaunched.forceSignOut() }
        let relaunchedStore = store(relaunched, transport)
        offline()
        await relaunched.bootstrap()
        XCTAssertEqual(relaunchedStore.parcels.map(\.id), [saved.id])
        XCTAssertFalse(relaunchedStore.loading)
        await relaunchedStore.load()
        XCTAssertEqual(relaunchedStore.parcels.map(\.id), [saved.id])
        XCTAssertTrue(relaunchedStore.usingCachedData)
    }

    @MainActor func testArchivedParcelLeavesTheListBeforeTheServerAnswers() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let parcel = parcel()
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel])))
        await store.load()
        for accepted in [false, true] {
            let started = expectation(description: "Archive request started")
            nonisolated(unsafe) var complete: ((Result<(Int, Data), Error>) -> Void)?
            SessionTestURLProtocol.handler = { request, callback in
                if request.httpMethod == "DELETE" {
                    complete = callback
                    started.fulfill()
                } else { callback(.success((200, Data("{}".utf8)))) }
            }
            let archiving = Task { try await store.archive(parcel) }
            await fulfillment(of: [started], timeout: 2)
            XCTAssertEqual(store.parcels.first?.isArchived, true)
            XCTAssertNil(store.undoParcel)
            if accepted {
                complete?(.success((200, Data("{\"ok\":true}".utf8))))
                try await archiving.value
                XCTAssertEqual(store.parcels.first?.isArchived, true)
                XCTAssertEqual(store.undoParcel?.id, parcel.id)
            } else {
                complete?(.success((500, Data("{\"error\":\"Archive unavailable\"}".utf8))))
                do { try await archiving.value; XCTFail("Expected the refusal") } catch {}
                XCTAssertEqual(store.parcels.first?.isArchived, false)
            }
        }
    }

    @MainActor func testRefreshReturnsOnceQueuedAndReportsCompletion() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let job = UUID()
        let parcel = parcel()
        let queued = try JSONEncoder.deliveryTracker.encode(QueueResponse(queued: true, pending: 1, jobIDs: [job]))
        let jobs = try JSONEncoder.deliveryTracker.encode(SyncJobListResponse(jobs: [
            SyncJobResponse(id: job, status: .succeeded, requestedAt: "2026-09-25T10:00:00Z"),
        ]))
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel]))
        let jobsRequested = expectation(description: "Job status requested")
        nonisolated(unsafe) var completeJobs: ((Result<(Int, Data), Error>) -> Void)?
        SessionTestURLProtocol.handler = { request, callback in
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/api/sync"): callback(.success((202, queued)))
            case ("GET", "/api/sync/jobs"):
                completeJobs = callback
                jobsRequested.fulfill()
            default: callback(.success((200, list)))
            }
        }
        let start = try await store.refreshAll()
        XCTAssertEqual(start, .queued)
        XCTAssertTrue(store.refreshing)
        // The refresh's job is first asked after 2 s.
        await fulfillment(of: [jobsRequested], timeout: 5)
        XCTAssertTrue(store.refreshing)
        let finished = expectation(description: "Refresh finished")
        let observation = store.$refreshOutcome.dropFirst().sink { if $0 != nil { finished.fulfill() } }
        defer { observation.cancel() }
        completeJobs?(.success((200, jobs)))
        await fulfillment(of: [finished], timeout: 2)
        XCTAssertFalse(store.refreshing)
        // The parcel was not on the list before the check.
        XCTAssertEqual(store.refreshOutcome?.result, .updated)
        XCTAssertEqual(store.parcels.map(\.id), [parcel.id])
    }

    /// Starts a check of every parcel and waits for the outcome the store reports once it is done.
    @MainActor private func refreshOutcome(_ store: ParcelStore) async throws -> ParcelStore.RefreshResult? {
        let previous = store.refreshOutcome?.id
        let finished = expectation(description: "Refresh finished")
        finished.assertForOverFulfill = false
        let observation = store.$refreshOutcome.sink { if let outcome = $0, outcome.id != previous { finished.fulfill() } }
        defer { observation.cancel() }
        let start = try await store.refreshAll()
        XCTAssertEqual(start, .queued)
        // A check and its list read took 5.8 s on a busy CI runner; here they take well under a second.
        await fulfillment(of: [finished], timeout: 10)
        return store.refreshOutcome?.result
    }

    /// The checks can succeed just as the connection drops: the list read after them failing is a failed refresh,
    /// not "No new updates" beside the warning.
    @MainActor func testRefreshSaysUnchangedOnlyAfterReadingTheListAndFailsWhenTheReadFails() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let job = UUID()
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel()]))
        respond(list)
        await store.load()
        let queued = try JSONEncoder.deliveryTracker.encode(QueueResponse(queued: true, pending: 1, jobIDs: [job]))
        let jobs = try JSONEncoder.deliveryTracker.encode(SyncJobListResponse(jobs: [
            SyncJobResponse(id: job, status: .succeeded, requestedAt: "2026-09-25T10:00:00Z"),
        ]))
        nonisolated(unsafe) var listAnswer: Result<(Int, Data), Error> = .success((200, list))
        SessionTestURLProtocol.handler = { request, callback in
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/api/sync"): callback(.success((202, queued)))
            case ("GET", "/api/sync/jobs"): callback(.success((200, jobs)))
            default: callback(listAnswer)
            }
        }
        // The same list, read again, has nothing new.
        let unchanged = try await refreshOutcome(store)
        XCTAssertEqual(unchanged, .unchanged)
        XCTAssertNil(store.errorMessage)

        listAnswer = .failure(URLError(.notConnectedToInternet))
        let failed = try await refreshOutcome(store)
        let message = try XCTUnwrap(store.errorMessage)
        XCTAssertEqual(failed, .failed(message))
        XCTAssertFalse(store.refreshing)
    }

    /// A read that lands while the refresh's own is on its way has the list, so the refresh's answer is set aside:
    /// it was not compared, so it is not "No new updates".
    @MainActor func testRefreshWhoseReadIsSetAsideIsStillChecking() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let job = UUID()
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel()]))
        respond(list)
        await store.load()
        let queued = try JSONEncoder.deliveryTracker.encode(QueueResponse(queued: true, pending: 1, jobIDs: [job]))
        let jobs = try JSONEncoder.deliveryTracker.encode(SyncJobListResponse(jobs: [
            SyncJobResponse(id: job, status: .succeeded, requestedAt: "2026-09-25T10:00:00Z"),
        ]))
        let refreshRead = expectation(description: "The refresh read the list")
        nonisolated(unsafe) var completeRefreshRead: ((Result<(Int, Data), Error>) -> Void)?
        nonisolated(unsafe) var reads = 0
        SessionTestURLProtocol.handler = { request, callback in
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/api/sync"): callback(.success((202, queued)))
            case ("GET", "/api/sync/jobs"): callback(.success((200, jobs)))
            default:
                reads += 1
                if reads == 1 {
                    completeRefreshRead = callback
                    refreshRead.fulfill()
                } else { callback(.success((200, list))) }
            }
        }
        let finished = expectation(description: "Refresh finished")
        let observation = store.$refreshOutcome.dropFirst().sink { if $0 != nil { finished.fulfill() } }
        defer { observation.cancel() }
        let start = try await store.refreshAll()
        XCTAssertEqual(start, .queued)
        // The refresh's job is first asked after 2 s, and the list read as it ended.
        await fulfillment(of: [refreshRead], timeout: 5)
        // A poll reads the list meanwhile and lands first.
        await store.load()
        completeRefreshRead?(.success((200, list)))
        await fulfillment(of: [finished], timeout: 2)
        XCTAssertEqual(store.refreshOutcome?.result, .stillChecking)
        XCTAssertFalse(store.refreshing)
        XCTAssertNil(store.errorMessage)
    }

    func testRefreshReportsNewTrackingOnlyWhenTheTimelineStatusOrADateChanged() {
        let checked = parcel()
        var rechecked = checked
        rechecked.lastSyncedAt = "2026-09-25T10:05:00Z"
        rechecked.syncStatus = .ok
        XCTAssertFalse(Parcel.trackingChanged(from: [checked], to: [rechecked]))

        var status = checked
        status.lastStatusText = "Sorted at the depot"
        XCTAssertTrue(Parcel.trackingChanged(from: [checked], to: [status]))
        var delivery = checked
        delivery.expectedDelivery = "2026-09-27"
        XCTAssertTrue(Parcel.trackingChanged(from: [checked], to: [delivery]))
        var scanned = checked
        scanned.trackingEvents.append(TrackingEvent(
            id: UUID(), packageID: checked.id, stage: .inTransit,
            description: "Sorted at the depot", occurredAt: "2026-09-25T10:00:00Z"
        ))
        XCTAssertTrue(Parcel.trackingChanged(from: [checked], to: [scanned]))

        // A last day to collect or a return can come with no new scan; neither ending is news.
        var collect = checked
        collect.pickupDeadline = "2026-09-29"
        XCTAssertTrue(Parcel.trackingChanged(from: [checked], to: [collect]))
        var later = checked
        later.pickupDeadline = "2026-09-30"
        XCTAssertTrue(Parcel.trackingChanged(from: [collect], to: [later]))
        XCTAssertFalse(Parcel.trackingChanged(from: [collect], to: [checked]))
        var returning = checked
        returning.returnScan = UUID()
        XCTAssertTrue(Parcel.trackingChanged(from: [checked], to: [returning]))
        XCTAssertFalse(Parcel.trackingChanged(from: [returning], to: [checked]))

        // A delivery partner's parcel continues the one it replaced.
        var handoff = checked
        handoff.id = UUID()
        handoff.carrierData = CarrierData(originalPackageID: checked.id)
        XCTAssertFalse(Parcel.trackingChanged(from: [checked], to: [handoff]))
    }
}

/** A response held back until the test lets it go. */
private final class LockedCompletion: @unchecked Sendable {
    private let lock = NSLock()
    private var completion: ((Result<(Int, Data), Error>) -> Void)?
    func keep(_ completion: @escaping (Result<(Int, Data), Error>) -> Void) { lock.withLock { self.completion = completion } }
    func complete(_ result: Result<(Int, Data), Error>) { lock.withLock { completion }?(result) }
}

/// What the requests of a test carried, in the order they were made. Locked: a test may read it while one comes in.
private final class RequestLog: @unchecked Sendable {
    private let lock = NSLock()
    private var recorded: [(method: String, path: String, body: [String: Any])] = []
    var requests: [(method: String, path: String, body: [String: Any])] { lock.withLock { recorded } }

    @discardableResult func record(_ request: URLRequest) -> [String: Any] {
        var data = request.httpBody ?? Data()
        if let stream = request.httpBodyStream {
            stream.open()
            defer { stream.close() }
            var bytes = [UInt8](repeating: 0, count: 1024)
            while stream.hasBytesAvailable {
                let count = stream.read(&bytes, maxLength: bytes.count)
                if count <= 0 { break }
                data.append(contentsOf: bytes.prefix(count))
            }
        }
        let body = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] ?? [:]
        lock.withLock { recorded.append((request.httpMethod ?? "", request.url?.path ?? "", body)) }
        return body
    }
}

extension SessionIsolationTests {
    private func respond(_ data: Data, status: Int = 200, recording log: RequestLog) {
        SessionTestURLProtocol.handler = { request, complete in
            log.record(request)
            complete(.success((status, data)))
        }
    }

    /// An account the server can email, which has never chosen.
    /// With the clock and units the test store's app shows, so reading them sends nothing back.
    @MainActor private var emailPreferences: NotificationPreferences {
        let shown = Localizer()
        return NotificationPreferences(
            enabledStages: NotificationPreset.important.stages, quietHoursStart: "22:00", quietHoursEnd: "07:00",
            timezone: "Pacific/Auckland", emailOnDelivery: nil, emailAvailable: true,
            clock: shown.use24HourTime ? .twentyFour : .twelve, distance: shown.distanceUnit == .miles ? .mi : .km
        )
    }

    /// A parcel as the server answers it, with its two mutes.
    private func row(_ parcel: Parcel, muted: Bool, emailMuted: Bool) -> Data {
        Data("""
        {"id":"\(parcel.id.uuidString)","tracking_number":"\(parcel.trackingNumber)","label":"\(parcel.label)",
         "carrier":"\(parcel.carrier.rawValue)","created_at":"\(parcel.createdAt)","sync_status":"ok",
         "notifications_muted":\(muted),"email_muted":\(emailMuted),"tracking_events":[]}
        """.utf8)
    }

    @MainActor func testEmailSwitchSendsOnlyTheChoiceAndShowsTheServersAnswer() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        XCTAssertNil(store.deliveryEmail)
        let saved = emailPreferences
        respond(try JSONEncoder.deliveryTracker.encode(saved))
        await store.loadNotificationPreferences()
        let offered = try XCTUnwrap(store.deliveryEmail)
        XCTAssertEqual(offered.address, "alex@example.com")
        XCTAssertNil(offered.choice)

        var answer = saved
        answer.emailOnDelivery = true
        let log = RequestLog()
        respond(try JSONEncoder.deliveryTracker.encode(answer), recording: log)
        try await store.setEmailOnDelivery(true)
        XCTAssertEqual(log.requests.map(\.method), ["PATCH"])
        XCTAssertEqual(log.requests.first?.path, "/api/push/preferences")
        let sent = try XCTUnwrap(log.requests.first?.body)
        // Only the choice goes: events chosen elsewhere since this device read them stay.
        XCTAssertEqual(Set(sent.keys), ["emailOnDelivery"])
        XCTAssertEqual(sent["emailOnDelivery"] as? Bool, true)
        XCTAssertEqual(store.deliveryEmail?.isOn, true)

        // Saving a preset afterwards sends the events alone and clears the retired quiet hours: an email switched off
        // from its link since this device read it stays off.
        var draft = NotificationPreferencesDraft(preferences: store.notificationPreferences)
        draft.preset = .deliveryDay
        var presetAnswer = draft.preferences(timezone: "Europe/Zurich")
        presetAnswer.emailOnDelivery = true
        presetAnswer.emailAvailable = true
        // The clock and units the app shows, as in `emailPreferences`: other ones would have the app send its own back
        // on its own, and that save, answered meanwhile, would set aside a load the test waits for.
        presetAnswer.clock = saved.clock
        presetAnswer.distance = saved.distance
        respond(try JSONEncoder.deliveryTracker.encode(presetAnswer), recording: log)
        try await store.saveNotificationPreferences(draft.preferences(timezone: "Europe/Zurich"))
        let preset = try XCTUnwrap(log.requests.last?.body)
        XCTAssertEqual(Set(preset.keys), ["enabledStages", "quietHoursStart", "quietHoursEnd"])
        XCTAssertTrue(preset["quietHoursStart"] is NSNull)
        XCTAssertTrue(preset["quietHoursEnd"] is NSNull)
        XCTAssertEqual(store.notificationPreferences?.enabledStages, NotificationPreset.deliveryDay.stages)
        XCTAssertEqual(store.deliveryEmail?.isOn, true)

        // A refusal leaves what was saved.
        respond(Data("{\"error\":\"This account cannot be emailed\"}".utf8), status: 409)
        do { try await store.setEmailOnDelivery(false); XCTFail("Expected the refusal") } catch {}
        XCTAssertEqual(store.deliveryEmail?.isOn, true)

        // The state is the server's answer, whatever was asked.
        presetAnswer.emailOnDelivery = false
        respond(try JSONEncoder.deliveryTracker.encode(presetAnswer))
        try await store.setEmailOnDelivery(true)
        XCTAssertEqual(try XCTUnwrap(store.deliveryEmail).choice, false)

        // Once the server cannot email the account, there is nothing to switch.
        presetAnswer.emailAvailable = false
        respond(try JSONEncoder.deliveryTracker.encode(presetAnswer))
        await store.loadNotificationPreferences()
        XCTAssertNil(store.deliveryEmail)
        let silent = RequestLog()
        respond(Data("{}".utf8), recording: silent)
        try await store.setEmailOnDelivery(true)
        XCTAssertTrue(silent.requests.isEmpty)
    }

    @MainActor func testAReadThatBeganBeforeTheEmailWasSwitchedCannotUndoIt() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        let saved = emailPreferences
        let stale = try JSONEncoder.deliveryTracker.encode(saved)
        respond(stale)
        await store.loadNotificationPreferences()
        var answer = saved
        answer.emailOnDelivery = true
        let answered = try JSONEncoder.deliveryTracker.encode(answer)
        let started = expectation(description: "Read started")
        nonisolated(unsafe) var completeRead: ((Result<(Int, Data), Error>) -> Void)?
        SessionTestURLProtocol.handler = { request, callback in
            if request.httpMethod == "GET" {
                completeRead = callback
                started.fulfill()
            } else { callback(.success((200, answered))) }
        }
        let reading = Task { await store.loadNotificationPreferences() }
        await fulfillment(of: [started], timeout: 2)
        try await store.setEmailOnDelivery(true)
        completeRead?(.success((200, stale)))
        await reading.value
        XCTAssertEqual(store.deliveryEmail?.isOn, true)
    }

    /// A parcel whose latest scan arrived an hour after it was last opened.
    private func scannedParcel() -> Parcel {
        var parcel = parcel()
        parcel.newsAt = "2026-11-15T10:00:00.25+00:00"
        parcel.seenAt = "2026-11-15T09:00:00+00:00"
        return parcel
    }

    @MainActor func testAScanAfterTheLastOpenIsMarkedAndOpeningTheParcelClearsItForTheAccount() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        var scanned = scannedParcel()
        // Opened since its last scan, as every parcel is when the app starts with the parcels it had.
        var quiet = parcel()
        quiet.newsAt = "2026-11-15T08:00:00+00:00"
        quiet.seenAt = "2026-11-15T09:00:00+00:00"
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [scanned, quiet])))
        await store.load()
        XCTAssertEqual(store.parcels.filter(\.hasNewUpdate).map(\.id), [scanned.id])

        // Opening a parcel with no news tells the server nothing.
        let log = RequestLog()
        respond(Data("{\"seen_at\":\"2026-11-15T10:05:00.5+00:00\"}".utf8), recording: log)
        await store.markSeen(quiet.id, newsAt: quiet.newsAt)
        XCTAssertTrue(log.requests.isEmpty)

        await store.markSeen(scanned.id, newsAt: scanned.newsAt)
        XCTAssertEqual(log.requests.map(\.method), ["POST"])
        XCTAssertEqual(log.requests.first?.path, "/api/packages/\(scanned.id.uuidString)/seen")
        XCTAssertEqual(log.requests.first?.body["news_at"] as? String, "2026-11-15T10:00:00.25+00:00",
                       "Seen as of the news its page showed")
        XCTAssertEqual(store.parcels.first { $0.id == scanned.id }?.seenAt, "2026-11-15T10:05:00.5+00:00")
        XCTAssertFalse(store.parcels.contains(where: \.hasNewUpdate))

        // The account's other device reads its list next: the moment the server kept clears the mark there too.
        scanned.seenAt = "2026-11-15T10:05:00.5+00:00"
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [scanned, quiet])))
        let other = self.store(session, transport)
        await other.load()
        XCTAssertEqual(other.parcels.count, 2)
        XCTAssertFalse(other.parcels.contains(where: \.hasNewUpdate))

        // The next scan is news again, on both.
        scanned.newsAt = "2026-11-15T12:00:00+00:00"
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [scanned, quiet])))
        await store.load()
        XCTAssertEqual(store.parcels.filter(\.hasNewUpdate).map(\.id), [scanned.id])
    }

    /// The Parcels widget marks what the list marks: a scan after the last open, until the parcel is opened, and nothing
    /// while Settings has the mark off.
    @MainActor func testTheParcelsWidgetMarksWhatTheListMarks() async throws {
        forgetMarkNewUpdatesChoice()
        defer { forgetMarkNewUpdatesChoice() }
        UserDefaults.standard.set(true, forKey: ParcelStore.markNewUpdatesKey)
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let shared = try XCTUnwrap(DeliveryWidgetSharedStore(appGroupIdentifier: configuration.appGroupIdentifier, fallbackToStandard: true))
        let scanned = scannedParcel()
        var quiet = parcel()
        quiet.newsAt = "2026-11-15T08:00:00+00:00"
        quiet.seenAt = "2026-11-15T09:00:00+00:00"
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [scanned, quiet])))
        await store.load()
        func marked() -> [UUID] { (shared.snapshot?.parcels ?? []).filter { $0.newUpdate == true }.map(\.id) }
        XCTAssertEqual(shared.snapshot?.parcels.count, 2)
        XCTAssertEqual(marked(), [scanned.id])
        XCTAssertTrue(shared.snapshot?.parcels.allSatisfy { $0.newUpdate == true || $0.newUpdate == nil } ?? false)

        // Switched off, the dot leaves the widget at once; what was seen is kept, so switched on again it comes back.
        respond(Data("{}".utf8))
        store.setMarkNewUpdates(false)
        XCTAssertEqual(marked(), [])
        store.setMarkNewUpdates(true)
        XCTAssertEqual(marked(), [scanned.id])

        // Opening the parcel clears it in the widget too.
        respond(Data("{\"seen_at\":\"2026-11-15T10:05:00.5+00:00\"}".utf8))
        await store.markSeen(scanned.id, newsAt: scanned.newsAt)
        XCTAssertEqual(marked(), [])
        XCTAssertEqual(shared.snapshot?.parcels.count, 2)
    }

    @MainActor func testAMarkTheServerCouldNotTakeGoesAtOnceAndComesBackWithTheNextRead() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let scanned = scannedParcel()
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [scanned]))
        respond(list)
        await store.load()

        offline()
        await store.markSeen(scanned.id, newsAt: scanned.newsAt)
        XCTAssertEqual(store.parcels.first?.hasNewUpdate, false, "The reader has seen it, whatever the network says")
        XCTAssertNil(store.errorMessage, "Opening a parcel is nothing to report on")

        respond(list)
        await store.load()
        XCTAssertEqual(store.parcels.first?.hasNewUpdate, true)
    }

    @MainActor func testAReadOfTheListUnderWayWhenTheParcelIsOpenedLandsSeenAsLateAsItWasMarked() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let scanned = scannedParcel()
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [scanned])))
        await store.load()

        // The read under way brings a scan stored after the one the page shows, and the parcel as it was before it opened.
        var newer = scanned
        newer.newsAt = "2026-11-15T10:30:00+00:00"
        let answer = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [newer]))
        let kept = Data("{\"seen_at\":\"2026-11-15T10:00:00.250999+00:00\"}".utf8)
        let started = expectation(description: "Read started")
        nonisolated(unsafe) var completeRead: ((Result<(Int, Data), Error>) -> Void)?
        SessionTestURLProtocol.handler = { request, complete in
            if request.httpMethod == "GET", request.url?.path == "/api/packages" {
                completeRead = complete
                started.fulfill()
            } else { complete(.success((200, kept))) }
        }
        let reading = Task { await store.load() }
        await fulfillment(of: [started], timeout: 2)
        await store.markSeen(scanned.id, newsAt: scanned.newsAt)
        completeRead?(.success((200, answer)))
        await reading.value

        let shown = try XCTUnwrap(store.parcels.first)
        XCTAssertEqual(shown.newsAt, newer.newsAt, "The read landed")
        XCTAssertEqual(shown.seenAt, "2026-11-15T10:00:00.250999+00:00", "Seen as late as this device marked it")
        XCTAssertTrue(shown.hasNewUpdate, "The scan stored since the page showed its news is new")

        // A read that brings the server's mark takes over from this device's.
        var caughtUp = newer
        caughtUp.seenAt = "2026-11-15T10:00:00.250999+00:00"
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [caughtUp])))
        await store.load()
        caughtUp.seenAt = "2026-11-15T09:30:00+00:00"
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [caughtUp])))
        await store.load()
        XCTAssertEqual(store.parcels.first?.seenAt, "2026-11-15T09:30:00+00:00", "Once caught up, the server's word is the list's")
    }

    @MainActor func testTheMarkForNewUpdatesIsOffUntilSwitchedOnAndFollowsTheAccount() async throws {
        forgetMarkNewUpdatesChoice()
        defer { forgetMarkNewUpdatesChoice() }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        let scanned = scannedParcel()
        XCTAssertFalse(store.markNewUpdates)
        XCTAssertFalse(scanned.showsNewUpdate(marking: store.markNewUpdates))

        // Switched on on another device: the account's read brings it here.
        var saved = emailPreferences
        saved.markNewUpdates = true
        respond(try JSONEncoder.deliveryTracker.encode(saved))
        await store.loadNotificationPreferences()
        XCTAssertTrue(store.markNewUpdates)
        XCTAssertTrue(scanned.showsNewUpdate(marking: store.markNewUpdates))

        // Switched off here: gone from the list at once, and saved for the account with the rest as stored.
        var answer = saved
        answer.markNewUpdates = false
        let log = RequestLog()
        respond(try JSONEncoder.deliveryTracker.encode(answer), recording: log)
        store.setMarkNewUpdates(false)
        XCTAssertFalse(store.markNewUpdates)
        XCTAssertFalse(scanned.showsNewUpdate(marking: store.markNewUpdates))
        for _ in 0..<300 where store.notificationPreferences?.markNewUpdates != false { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(store.notificationPreferences?.markNewUpdates, false)
        XCTAssertEqual(log.requests.map(\.method), ["PATCH"])
        XCTAssertEqual(log.requests.first?.path, "/api/push/preferences")
        let sent = try XCTUnwrap(log.requests.first?.body)
        XCTAssertEqual(Set(sent.keys), ["markNewUpdates"])
        XCTAssertEqual(sent["markNewUpdates"] as? Bool, false)
        // The next launch starts from it, before the account's preferences are read.
        XCTAssertFalse(self.store(session, transport).markNewUpdates)

        // Another save says nothing of the mark, so the server keeps the account's choice.
        var emailed = answer
        emailed.emailOnDelivery = true
        respond(try JSONEncoder.deliveryTracker.encode(emailed), recording: log)
        try await store.setEmailOnDelivery(true)
        XCTAssertNil(log.requests.last?.body["markNewUpdates"])
        XCTAssertFalse(store.markNewUpdates)

        // Switched back on from another device: the next read of the preferences brings it here.
        respond(try JSONEncoder.deliveryTracker.encode(saved))
        await store.loadNotificationPreferences()
        XCTAssertTrue(store.markNewUpdates)
        XCTAssertTrue(scanned.showsNewUpdate(marking: store.markNewUpdates))
    }

    @MainActor func testWithoutAnAccountTheMarkSwitchStaysOnThisDevice() async throws {
        forgetMarkNewUpdatesChoice()
        defer { forgetMarkNewUpdatesChoice() }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        let store = store(session, transport)
        let log = RequestLog()
        respond(Data("{}".utf8), recording: log)
        XCTAssertFalse(store.markNewUpdates)

        store.setMarkNewUpdates(true)

        XCTAssertTrue(store.markNewUpdates)
        XCTAssertTrue(self.store(session, transport).markNewUpdates)
        try await Task.sleep(for: .milliseconds(100))
        XCTAssertTrue(log.requests.isEmpty)
        store.setMarkNewUpdates(false)
        XCTAssertFalse(self.store(session, transport).markNewUpdates)
    }

    @MainActor func testAMarkChoiceTheServerCouldNotTakeStandsUntilItIsSaved() async throws {
        forgetMarkNewUpdatesChoice()
        defer { forgetMarkNewUpdatesChoice() }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        var on = emailPreferences
        on.markNewUpdates = true
        respond(try JSONEncoder.deliveryTracker.encode(on))
        await store.loadNotificationPreferences()

        // Switched off while the server cannot take it: the next read, which still says on, leaves it off and saves it.
        offline()
        store.setMarkNewUpdates(false)
        // The failed save has to be over before the server answers again, however slow the simulator.
        for _ in 0..<300 where store.markNewUpdatesSaving > 0 { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(store.markNewUpdatesSaving, 0)
        var off = on
        off.markNewUpdates = false
        let log = RequestLog()
        SessionTestURLProtocol.handler = { request, complete in
            log.record(request)
            complete(.success((200, try! JSONEncoder.deliveryTracker.encode(request.httpMethod == "PATCH" ? off : on))))
        }
        await store.loadNotificationPreferences()
        XCTAssertFalse(store.markNewUpdates)
        for _ in 0..<300 where store.notificationPreferences?.markNewUpdates != false { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(log.requests.map(\.method), ["GET", "PATCH"])
        XCTAssertEqual(log.requests.last?.body["markNewUpdates"] as? Bool, false)
        XCTAssertNil(store.unsaved(.markNewUpdates))

        // Saved, it follows the account again.
        respond(try JSONEncoder.deliveryTracker.encode(on))
        await store.loadNotificationPreferences()
        XCTAssertTrue(store.markNewUpdates)
    }

    @MainActor func testAMarkChoiceWhoseSaveFailsLetsTheReadAlreadyUnderWayLand() async throws {
        forgetMarkNewUpdatesChoice()
        defer { forgetMarkNewUpdatesChoice() }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        // The launch's read is under way when the switch is flipped, and the save's own read of the preferences fails.
        var off = emailPreferences
        off.markNewUpdates = false
        let stored = try JSONEncoder.deliveryTracker.encode(off)
        let held = LockedCompletion()
        let asked = expectation(description: "The launch's read was sent")
        let log = RequestLog()
        SessionTestURLProtocol.handler = { request, complete in
            log.record(request)
            if log.requests.count == 1 { held.keep(complete); asked.fulfill() } else { complete(.failure(URLError(.notConnectedToInternet))) }
        }
        let reading = Task { await store.loadNotificationPreferences() }
        await fulfillment(of: [asked], timeout: 2)
        store.setMarkNewUpdates(true)
        for _ in 0..<300 where log.requests.count < 2 { try await Task.sleep(for: .milliseconds(10)) }
        try await Task.sleep(for: .milliseconds(50))
        held.complete(.success((200, stored)))
        await reading.value
        XCTAssertNotNil(store.notificationPreferences, "The launch's read lands")
        XCTAssertTrue(store.markNewUpdates, "The choice stands until it is saved")
    }

    @MainActor func testTheAccountLearnsHowThisDeviceWritesATimeAndADistanceForTheDeliveryEmail() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let account = UUID()
        try await authorize(session, id: account, email: "alex@example.com")
        AccountTimeZone.forget(account)
        let suite = "units-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let localizer = Localizer(defaults: defaults, systemUses24HourTime: { true }, systemDistanceUnit: { .kilometres })
        let store = ParcelStore(configuration: configuration, session: session, localizer: localizer, transport: transport)

        // Read without any: this device's go to the account, the rest as stored and the email choice left out.
        var none = emailPreferences
        none.clock = nil
        none.distance = nil
        none.emailOnDelivery = true
        var kept = none
        kept.clock = .twentyFour
        kept.distance = .km
        let log = RequestLog()
        SessionTestURLProtocol.handler = { request, complete in
            log.record(request)
            complete(.success((200, try! JSONEncoder.deliveryTracker.encode(request.httpMethod == "PATCH" ? kept : none))))
        }
        await store.loadNotificationPreferences()
        for _ in 0..<300 where store.notificationPreferences?.clock != .twentyFour { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(log.requests.map(\.method), ["GET", "PATCH"])
        let sent = try XCTUnwrap(log.requests.last?.body)
        XCTAssertEqual(Set(sent.keys), ["clock", "distance", "timezone"])
        XCTAssertEqual(sent["clock"] as? String, "24")
        XCTAssertEqual(sent["distance"] as? String, "km")
        XCTAssertEqual(sent["timezone"] as? String, TimeZone.current.identifier)

        // Chosen in Settings: sent at once, both in one save.
        var twelve = kept
        twelve.clock = .twelve
        twelve.distance = .mi
        respond(try JSONEncoder.deliveryTracker.encode(twelve), recording: log)
        localizer.clock = .twelveHour
        localizer.distance = .miles
        for _ in 0..<300 where store.notificationPreferences?.distance != .mi { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(store.notificationPreferences?.clock, .twelve)
        XCTAssertEqual(log.requests.map(\.method), ["GET", "PATCH", "PATCH"])
        XCTAssertEqual(log.requests.last?.body["clock"] as? String, "12")
        XCTAssertEqual(log.requests.last?.body["distance"] as? String, "mi")
        XCTAssertNil(log.requests.last?.body["timezone"], "The account has heard the time zone from this device")

        // Another save leaves them out, so the server keeps the account's.
        var emailed = twelve
        emailed.emailOnDelivery = false
        respond(try JSONEncoder.deliveryTracker.encode(emailed), recording: log)
        try await store.setEmailOnDelivery(false)
        XCTAssertNil(log.requests.last?.body["clock"])
        XCTAssertNil(log.requests.last?.body["distance"])

        // Changed since on another device: the next read brings it, and this device sends its own again.
        SessionTestURLProtocol.handler = { request, complete in
            log.record(request)
            complete(.success((200, try! JSONEncoder.deliveryTracker.encode(request.httpMethod == "PATCH" ? emailed : kept))))
        }
        await store.loadNotificationPreferences()
        for _ in 0..<300 where store.notificationPreferences?.clock != .twelve { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(log.requests.suffix(2).map(\.method), ["GET", "PATCH"])
        XCTAssertEqual(log.requests.last?.body["clock"] as? String, "12")

        // A server that does not keep them is not asked again and again.
        let before = log.requests.count
        respond(try JSONEncoder.deliveryTracker.encode(none), recording: log)
        await store.loadNotificationPreferences()
        try await Task.sleep(for: .milliseconds(300))
        XCTAssertEqual(log.requests.dropFirst(before).map(\.method), ["GET", "PATCH"])
    }

    /// The account's preferences as the server keeps them, the answers to `/api/push/preferences` and to the list.
    private final class PreferencesServer: @unchecked Sendable {
        private let lock = NSLock()
        private var stored: NotificationPreferences
        private var refusing = false
        let log = RequestLog()

        init(_ stored: NotificationPreferences) { self.stored = stored }

        var timezone: String {
            get { lock.withLock { stored.timezone } }
            set { lock.withLock { stored.timezone = newValue } }
        }
        var takesSaves: Bool {
            get { lock.withLock { !refusing } }
            set { lock.withLock { refusing = !newValue } }
        }
        /// What each save sent, in the order they came.
        var saves: [[String: Any]] { log.requests.filter { $0.method == "PATCH" }.map(\.body) }
        var reads: Int { log.requests.filter { $0.method == "GET" && $0.path == "/api/push/preferences" }.count }

        func answer() {
            SessionTestURLProtocol.handler = { [self] request, complete in
                let sent = log.record(request)
                guard request.url?.path == "/api/push/preferences" else {
                    return complete(.success((200, try! JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [])))))
                }
                if request.httpMethod == "PATCH" {
                    guard takesSaves else { return complete(.failure(URLError(.notConnectedToInternet))) }
                    lock.withLock {
                        if let zone = sent["timezone"] as? String { stored.timezone = zone }
                        if let clock = sent["clock"] as? String { stored.clock = clock == "12" ? .twelve : .twentyFour }
                        if let distance = sent["distance"] as? String { stored.distance = distance == "mi" ? .mi : .km }
                        if let email = sent["emailOnDelivery"] as? Bool { stored.emailOnDelivery = email }
                    }
                }
                complete(.success((200, lock.withLock { try! JSONEncoder.deliveryTracker.encode(stored) })))
            }
        }
    }

    /// Away and back, once the preferences have been read again and what the return sends has been answered. A slow
    /// machine is given the time to send it: `saves` is how many the server should have had by then.
    @MainActor private func comesBackToTheFront(_ store: ParcelStore, _ server: PreferencesServer, saves: Int = 0) async throws {
        let reads = server.reads
        store.setActive(false)
        store.setActive(true)
        for _ in 0..<300 where server.reads == reads { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(server.reads, reads + 1)
        for _ in 0..<1_000 where server.saves.count < saves { try await Task.sleep(for: .milliseconds(10)) }
        try await Task.sleep(for: .milliseconds(150))
    }

    @MainActor func testTheAccountHearsThisDevicesTimeZoneOnceAndAgainOnlyOnceTheDeviceHasMoved() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let account = UUID()
        try await authorize(session, id: account, email: "alex@example.com")
        AccountTimeZone.forget(account)
        let store = store(session, transport)
        let here = TimeZone.current.identifier
        let elsewhere = here == "Asia/Tokyo" ? "America/Toronto" : "Asia/Tokyo"
        // The clock and units are the account's already: the time zone goes alone, even where the account has the same
        // one, which may only be the server's own guess.
        let server = PreferencesServer(emailPreferences)
        server.timezone = here
        server.answer()
        await store.loadNotificationPreferences()
        for _ in 0..<300 where AccountTimeZone.isNews(here, for: account) { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(server.saves.map { Set($0.keys) }, [["timezone"]])
        XCTAssertEqual(server.saves.last?["timezone"] as? String, here)

        // Settings opened, a return to the front, the next launch: read, and nothing sent.
        await store.loadNotificationPreferences()
        try await comesBackToTheFront(store, server)
        let relaunched = self.store(session, transport)
        await relaunched.loadNotificationPreferences()
        try await comesBackToTheFront(relaunched, server)
        XCTAssertEqual(server.saves.count, 1)

        // In another zone than the one it told last, while the server can't be told: the next return tells it, though
        // what it reads hasn't changed, and once.
        AccountTimeZone.told(elsewhere, to: account)
        server.takesSaves = false
        try await comesBackToTheFront(relaunched, server, saves: 2)
        XCTAssertEqual(server.saves.count, 2)
        XCTAssertTrue(AccountTimeZone.isNews(here, for: account))
        server.takesSaves = true
        try await comesBackToTheFront(relaunched, server, saves: 3)
        XCTAssertEqual(server.saves.count, 3)
        XCTAssertEqual(server.saves.last as? [String: String], ["timezone": here])
        XCTAssertFalse(AccountTimeZone.isNews(here, for: account))
        try await comesBackToTheFront(relaunched, server)
        XCTAssertEqual(server.saves.count, 3)

        // Signing out forgets it.
        session.forceSignOut()
        XCTAssertTrue(AccountTimeZone.isNews(here, for: account))
    }

    @MainActor func testATimeZoneAnsweredAfterSigningOutIsNotKeptAsTold() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let account = UUID()
        try await authorize(session, id: account, email: "alex@example.com")
        AccountTimeZone.forget(account)
        let store = store(session, transport)
        let stored = try JSONEncoder.deliveryTracker.encode(emailPreferences)
        let held = LockedCompletion()
        let sent = expectation(description: "The time zone was sent")
        SessionTestURLProtocol.handler = { request, complete in
            if request.httpMethod == "PATCH" { held.keep(complete); sent.fulfill() } else { complete(.success((200, stored))) }
        }
        await store.loadNotificationPreferences()
        await fulfillment(of: [sent], timeout: 2)
        session.forceSignOut()
        held.complete(.success((200, stored)))
        try await Task.sleep(for: .milliseconds(150))
        XCTAssertTrue(AccountTimeZone.isNews(TimeZone.current.identifier, for: account))
        XCTAssertNil(store.notificationPreferences)
    }

    @MainActor func testASwitchTappedWhileTheTimeZoneIsBeingToldStaysAsTapped() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let account = UUID()
        try await authorize(session, id: account, email: "alex@example.com")
        AccountTimeZone.forget(account)
        let store = store(session, transport)
        let stored = try JSONEncoder.deliveryTracker.encode(emailPreferences)
        var choice = emailPreferences
        choice.emailOnDelivery = true
        let switched = try JSONEncoder.deliveryTracker.encode(choice)
        let log = RequestLog()
        let held = LockedCompletion()
        let sent = expectation(description: "The time zone was sent")
        SessionTestURLProtocol.handler = { request, complete in
            guard request.httpMethod == "PATCH" else { return complete(.success((200, stored))) }
            if log.record(request)["timezone"] != nil { held.keep(complete); sent.fulfill() } else { complete(.success((200, switched))) }
        }
        await store.loadNotificationPreferences()
        await fulfillment(of: [sent], timeout: 2)
        // The time zone's answer was written before the switch, and comes after the switch's own.
        try await store.setEmailOnDelivery(true)
        XCTAssertEqual(store.notificationPreferences?.emailOnDelivery, true)
        held.complete(.success((200, stored)))
        let here = TimeZone.current.identifier
        for _ in 0..<300 where AccountTimeZone.isNews(here, for: account) { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertFalse(AccountTimeZone.isNews(here, for: account))
        XCTAssertEqual(store.notificationPreferences?.emailOnDelivery, true)
    }

    @MainActor func testADeviceThatStaysPutLeavesTheAccountTheTimeZoneOfTheOneThatMoved() async throws {
        forgetMarkNewUpdatesChoice()
        forgetPeekAiChoice()
        defer { forgetMarkNewUpdatesChoice(); forgetPeekAiChoice() }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        let elsewhere = TimeZone.current.identifier == "Asia/Tokyo" ? "America/Toronto" : "Asia/Tokyo"
        let server = PreferencesServer(emailPreferences)
        server.answer()
        await store.loadNotificationPreferences()

        // The account's other device tells it another zone: opening this one sends nothing.
        server.timezone = elsewhere
        try await comesBackToTheFront(store, server)
        await store.loadNotificationPreferences()
        XCTAssertTrue(server.saves.isEmpty)

        // Nor does anything chosen on it bring its own zone back.
        store.setMarkNewUpdates(!store.markNewUpdates)
        store.setShowPeekAi(false)
        try await store.setEmailOnDelivery(true)
        var draft = NotificationPreferencesDraft(preferences: store.notificationPreferences)
        draft.preset = .deliveryDay
        try await store.saveNotificationPreferences(draft.preferences(timezone: TimeZone.current.identifier))
        try await store.saveDeliveryPostcode(DeliveryPostcode(postcode: "8001", country: "CH"))
        for _ in 0..<300 where server.saves.count < 5 { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(server.saves.count, 5)
        XCTAssertTrue(server.saves.allSatisfy { $0["timezone"] == nil })
        XCTAssertEqual(server.timezone, elsewhere)
    }

    @MainActor func testAMarkChoiceMadeWithoutAnAccountGoesToTheAccountSignedInTo() async throws {
        forgetMarkNewUpdatesChoice()
        defer { forgetMarkNewUpdatesChoice() }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        store(session, transport).setMarkNewUpdates(true)

        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        var off = emailPreferences
        off.markNewUpdates = false
        var on = off
        on.markNewUpdates = true
        let log = RequestLog()
        SessionTestURLProtocol.handler = { request, complete in
            log.record(request)
            complete(.success((200, try! JSONEncoder.deliveryTracker.encode(request.httpMethod == "PATCH" ? on : off))))
        }
        await store.loadNotificationPreferences()
        XCTAssertTrue(store.markNewUpdates)
        for _ in 0..<300 where store.notificationPreferences?.markNewUpdates != true { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(log.requests.last?.method, "PATCH")
        XCTAssertEqual(log.requests.last?.body["markNewUpdates"] as? Bool, true)
    }

    /// A mark choice one account could not save waits for that account: another signed in meanwhile follows its own and
    /// takes nothing, and the first takes it back. One an earlier version left, without saying whose, goes to the next.
    @MainActor func testAMarkChoiceAnAccountCouldNotSaveWaitsForThatAccount() async throws {
        forgetMarkNewUpdatesChoice()
        defer { forgetMarkNewUpdatesChoice() }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let first = UUID()
        try await authorize(session, id: first, email: "alex@example.com")
        let store = store(session, transport)
        var on = emailPreferences
        on.markNewUpdates = true
        respond(try JSONEncoder.deliveryTracker.encode(on))
        await store.loadNotificationPreferences()
        offline()
        store.setMarkNewUpdates(false)
        for _ in 0..<300 where store.markNewUpdatesSaving > 0 { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(store.unsaved(.markNewUpdates), .init(owner: first, enabled: false))

        session.forceSignOut()
        try await authorize(session, email: "sam@example.com")
        let log = RequestLog()
        respond(try JSONEncoder.deliveryTracker.encode(on), recording: log)
        await store.loadNotificationPreferences()
        XCTAssertTrue(store.markNewUpdates)
        try await Task.sleep(for: .milliseconds(100))
        XCTAssertEqual(log.requests.map(\.method), ["GET"])
        XCTAssertEqual(store.unsaved(.markNewUpdates), .init(owner: first, enabled: false))

        session.forceSignOut()
        try await authorize(session, id: first, email: "alex@example.com")
        var off = on
        off.markNewUpdates = false
        let back = RequestLog()
        SessionTestURLProtocol.handler = { request, complete in
            back.record(request)
            complete(.success((200, try! JSONEncoder.deliveryTracker.encode(request.httpMethod == "PATCH" ? off : on))))
        }
        await store.loadNotificationPreferences()
        XCTAssertFalse(store.markNewUpdates)
        for _ in 0..<300 where store.notificationPreferences?.markNewUpdates != false { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(back.requests.map(\.method), ["GET", "PATCH"])
        XCTAssertEqual(back.requests.last?.body["markNewUpdates"] as? Bool, false)
        XCTAssertNil(store.unsaved(.markNewUpdates))

        UserDefaults.standard.set(true, forKey: ParcelStore.DisplayChoice.markNewUpdates.legacyUnsavedKey)
        XCTAssertEqual(store.unsaved(.markNewUpdates), .init(owner: nil, enabled: false))
    }

    private func forgetMarkNewUpdatesChoice() {
        UserDefaults.standard.removeObject(forKey: ParcelStore.markNewUpdatesKey)
        UserDefaults.standard.removeObject(forKey: ParcelStore.markNewUpdatesUnsavedKey)
        UserDefaults.standard.removeObject(forKey: ParcelStore.DisplayChoice.markNewUpdates.legacyUnsavedKey)
    }

    private func forgetPeekAiChoice() {
        UserDefaults.standard.removeObject(forKey: ParcelStore.DisplayChoice.showPeekAi.key)
        UserDefaults.standard.removeObject(forKey: ParcelStore.DisplayChoice.showPeekAi.unsavedKey)
        UserDefaults.standard.removeObject(forKey: ParcelStore.DisplayChoice.showPeekAi.legacyUnsavedKey)
    }

    @MainActor func testPeekAiShowsUntilSwitchedOffAndTheChoiceFollowsTheAccount() async throws {
        forgetPeekAiChoice()
        defer { forgetPeekAiChoice() }
        forgetMarkNewUpdatesChoice()
        defer { forgetMarkNewUpdatesChoice() }
        // The mark for new updates switched on, which switching Peek AI off leaves as it is.
        UserDefaults.standard.set(true, forKey: ParcelStore.markNewUpdatesKey)
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        XCTAssertTrue(store.showPeekAi)

        var saved = emailPreferences
        saved.showPeekAi = true
        respond(try JSONEncoder.deliveryTracker.encode(saved))
        await store.loadNotificationPreferences()
        XCTAssertTrue(store.showPeekAi)

        // Switched off here: hidden at once, and saved for the account alone, the mark for new updates left as it is.
        var answer = saved
        answer.showPeekAi = false
        let log = RequestLog()
        respond(try JSONEncoder.deliveryTracker.encode(answer), recording: log)
        store.setShowPeekAi(false)
        XCTAssertFalse(store.showPeekAi)
        XCTAssertTrue(store.markNewUpdates)
        for _ in 0..<300 where store.notificationPreferences?.showPeekAi != false { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(store.notificationPreferences?.showPeekAi, false)
        XCTAssertEqual(log.requests.map(\.method), ["PATCH"])
        XCTAssertEqual(log.requests.first?.path, "/api/push/preferences")
        let sent = try XCTUnwrap(log.requests.first?.body)
        XCTAssertEqual(Set(sent.keys), ["showPeekAi"])
        XCTAssertEqual(sent["showPeekAi"] as? Bool, false)
        // The next launch starts from it, before the account's preferences are read.
        XCTAssertFalse(self.store(session, transport).showPeekAi)

        // Another save says nothing of it, so the server keeps the account's choice.
        var emailed = answer
        emailed.emailOnDelivery = true
        respond(try JSONEncoder.deliveryTracker.encode(emailed), recording: log)
        try await store.setEmailOnDelivery(true)
        XCTAssertNil(log.requests.last?.body["showPeekAi"])
        XCTAssertFalse(store.showPeekAi)

        // Switched back on from another device: the next read of the preferences brings it here.
        respond(try JSONEncoder.deliveryTracker.encode(saved))
        await store.loadNotificationPreferences()
        XCTAssertTrue(store.showPeekAi)
    }

    @MainActor func testWithoutAnAccountThePeekAiSwitchStaysOnThisDevice() async throws {
        forgetPeekAiChoice()
        defer { forgetPeekAiChoice() }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        let store = store(session, transport)
        let log = RequestLog()
        respond(Data("{}".utf8), recording: log)

        store.setShowPeekAi(false)

        XCTAssertFalse(store.showPeekAi)
        XCTAssertFalse(self.store(session, transport).showPeekAi)
        try await Task.sleep(for: .milliseconds(100))
        XCTAssertTrue(log.requests.isEmpty)
        store.setShowPeekAi(true)
        XCTAssertTrue(self.store(session, transport).showPeekAi)
    }

    @MainActor func testAPeekAiChoiceMadeWithoutAnAccountGoesToTheAccountSignedInTo() async throws {
        forgetPeekAiChoice()
        defer { forgetPeekAiChoice() }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        store(session, transport).setShowPeekAi(false)

        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        var on = emailPreferences
        on.showPeekAi = true
        var off = on
        off.showPeekAi = false
        let log = RequestLog()
        SessionTestURLProtocol.handler = { request, complete in
            log.record(request)
            complete(.success((200, try! JSONEncoder.deliveryTracker.encode(request.httpMethod == "PATCH" ? off : on))))
        }
        await store.loadNotificationPreferences()
        XCTAssertFalse(store.showPeekAi)
        for _ in 0..<300 where store.notificationPreferences?.showPeekAi != false { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(log.requests.last?.method, "PATCH")
        XCTAssertEqual(log.requests.last?.body["showPeekAi"] as? Bool, false)
        XCTAssertNil(log.requests.last?.body["markNewUpdates"])
    }

    /// The Parcels widget shows Peek AI's words where the list does, and none while Settings has it off.
    @MainActor func testTheParcelsWidgetShowsPeekAiWhereTheListDoes() async throws {
        forgetPeekAiChoice()
        defer { forgetPeekAiChoice() }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let shared = try XCTUnwrap(DeliveryWidgetSharedStore(appGroupIdentifier: configuration.appGroupIdentifier, fallbackToStandard: true))
        var guessed = parcel()
        guessed.peekAi = PeekAi(says: .thisWeek, why: .noDate, sure: 0.84)
        let quiet = parcel()
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [guessed, quiet])))
        await store.load()
        func words() -> [UUID: String] {
            Dictionary((shared.snapshot?.parcels ?? []).compactMap { parcel in parcel.peekAi.map { (parcel.id, $0) } }) { first, _ in first }
        }
        // In the app's language, as the store's localizer has it.
        let thisWeek = Localizer().text("peekAi.card.thisWeek")
        XCTAssertEqual(shared.snapshot?.parcels.count, 2)
        XCTAssertEqual(words(), [guessed.id: thisWeek])

        XCTAssertTrue(shared.showsPeekAi)

        // The widget gallery's sample follows the switch too.
        respond(Data("{}".utf8))
        store.setShowPeekAi(false)
        XCTAssertEqual(words(), [:])
        XCTAssertFalse(shared.showsPeekAi)
        store.setShowPeekAi(true)
        XCTAssertEqual(words(), [guessed.id: thisWeek])
        XCTAssertTrue(shared.showsPeekAi)
    }

    @MainActor func testReturningToTheAppReadsTheEmailChoiceAgain() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        var saved = emailPreferences
        saved.emailOnDelivery = true
        respond(try JSONEncoder.deliveryTracker.encode(saved))
        await store.loadNotificationPreferences()
        XCTAssertEqual(store.deliveryEmail?.isOn, true)

        // Meanwhile the email was switched off from a link in an email.
        saved.emailOnDelivery = false
        let switchedOff = try JSONEncoder.deliveryTracker.encode(saved)
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: []))
        let log = RequestLog()
        SessionTestURLProtocol.handler = { request, complete in
            log.record(request)
            complete(.success((200, request.url?.path == "/api/push/preferences" ? switchedOff : list)))
        }
        let read = expectation(description: "Choice read again")
        let observation = store.$notificationPreferences.dropFirst().sink { if $0?.emailOnDelivery == false { read.fulfill() } }
        defer { observation.cancel() }
        // The launch loads the preferences itself: only a return reads them again.
        store.setActive(true)
        store.setActive(false)
        store.setActive(true)
        await fulfillment(of: [read], timeout: 5)
        XCTAssertEqual(try XCTUnwrap(store.deliveryEmail).choice, false)
        XCTAssertEqual(log.requests.filter { $0.path == "/api/push/preferences" }.map(\.method), ["GET"])
    }

    @MainActor func testAParcelsAlertsAreSavedOneFieldAtATimeAndKeptForAnOfflineLaunch() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session, email: "alex@example.com")
        let store = store(session, transport)
        let parcel = parcel()
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [parcel])))
        await store.load()
        XCTAssertNil(store.parcels.first?.emailMuted)

        let log = RequestLog()
        respond(row(parcel, muted: false, emailMuted: true), recording: log)
        try await store.setEmailMuted(parcel, muted: true)
        XCTAssertEqual(log.requests.map(\.method), ["PATCH"])
        XCTAssertEqual(log.requests.first?.path, "/api/packages/\(parcel.id.uuidString)/notifications")
        XCTAssertEqual(log.requests.first?.body as NSDictionary?, ["emailMuted": true])
        XCTAssertEqual(store.parcels.first?.emailMuted, true)
        XCTAssertEqual(store.parcels.first?.notificationsMuted, false)

        respond(row(parcel, muted: true, emailMuted: true), recording: log)
        try await store.setMuted(parcel, muted: true)
        XCTAssertEqual(log.requests.last?.body as NSDictionary?, ["muted": true])
        XCTAssertEqual(store.parcels.first?.allAlertsMuted, true)

        // A refusal leaves the parcel as it was.
        respond(Data("{\"error\":\"Alerts unavailable\"}".utf8), status: 502)
        do { try await store.setEmailMuted(parcel, muted: false); XCTFail("Expected the refusal") } catch {}
        XCTAssertEqual(store.parcels.first?.emailMuted, true)

        offline()
        let relaunchedStore = self.store(session, transport)
        await relaunchedStore.load()
        XCTAssertEqual(relaunchedStore.parcels.first?.emailMuted, true)
        XCTAssertEqual(relaunchedStore.parcels.first?.notificationsMuted, true)
    }

    @MainActor func testDemoHasNoDeliveryEmail() async throws {
        let suite = "demo-email-store-tests-\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: MemorySessionPersistence(), transport: transport)
        session.enterDemo()
        let store = store(session, transport)
        let silent = RequestLog()
        respond(try JSONEncoder.deliveryTracker.encode(emailPreferences), recording: silent)
        await store.loadNotificationPreferences()
        XCTAssertNotNil(store.notificationPreferences)
        XCTAssertNil(store.deliveryEmail)
        try await store.setEmailOnDelivery(true)
        XCTAssertNil(store.notificationPreferences?.emailOnDelivery)
        XCTAssertTrue(silent.requests.isEmpty)
    }
}

extension SessionIsolationTests {
    @MainActor func testRefusedRefreshTokenSignsOutInEitherErrorShape() async throws {
        // Supabase Auth's answer with X-Supabase-Api-Version, and its older one, whose `code` is the HTTP status.
        let answers = [
            #"{"code":"refresh_token_not_found","message":"Invalid Refresh Token: Refresh Token Not Found"}"#,
            #"{"code":400,"error_code":"refresh_token_not_found","msg":"Invalid Refresh Token: Refresh Token Not Found"}"#,
        ]
        for answer in answers {
            let transport = transport()
            defer { transport.invalidateAndCancel() }
            let persistence = MemorySessionPersistence()
            let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
            try await authorize(session, expired: true)
            nonisolated(unsafe) var versions: [String?] = []
            SessionTestURLProtocol.handler = { request, complete in
                versions.append(request.value(forHTTPHeaderField: "X-Supabase-Api-Version"))
                complete(.success((400, Data(answer.utf8))))
            }
            do { _ = try await session.accessToken(); XCTFail("Expected the refusal") } catch AuthenticationError.missingSession {}
            XCTAssertNil(session.user)
            XCTAssertNil(persistence.data)
            XCTAssertEqual(versions, ["2024-01-01"])
        }
    }

    /// A firewall's page in front of the API or of Supabase Auth says nothing about the session: nobody is signed out.
    @MainActor func testAFirewallsForbiddenPageKeepsTheSession() async throws {
        let page = Data("<!doctype html><title>Attention Required! | Cloudflare</title>".utf8)
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let persistence = MemorySessionPersistence()
        let session = SessionStore(configuration: configuration, persistence: persistence, transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        nonisolated(unsafe) var paths: [String] = []
        let forbidden: (URLRequest, @escaping (Result<(Int, Data), Error>) -> Void) -> Void = { request, complete in
            paths.append(request.url?.path ?? "")
            complete(.success((403, page)))
        }
        SessionTestURLProtocol.handler = forbidden

        await store.load()

        XCTAssertNotNil(session.user)
        XCTAssertNotNil(persistence.data)
        XCTAssertFalse(store.authenticationRequired)
        XCTAssertEqual(paths, ["/api/packages"], "Not a refused token, so nothing to refresh")

        let expired = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { expired.forceSignOut() }
        try await authorize(expired, expired: true)
        SessionTestURLProtocol.handler = forbidden
        do { _ = try await expired.accessToken(); XCTFail("Expected the failure") } catch AuthenticationError.requestFailed(let status) {
            XCTAssertEqual(status, 403)
        }
        XCTAssertNotNil(expired.user)
    }

    @MainActor func testAuthErrorInTheOlderShapeKeepsItsMessage() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        respond(Data(#"{"code":403,"error_code":"otp_expired","msg":"Token has expired or is invalid"}"#.utf8), status: 403)
        do {
            try await session.verifyCode(email: "test@example.com", code: "123456")
            XCTFail("Expected the refusal")
        } catch AuthenticationError.server(let message, let status) {
            XCTAssertEqual(message, "Token has expired or is invalid")
            XCTAssertEqual(status, 403)
        }
    }

    @MainActor func testRefreshBegunBeforeTheAccountChangedDoesNotHoldUpLaterOnes() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let id = UUID()
        try await authorize(session, id: id, expired: true)
        let started = expectation(description: "Refresh started")
        nonisolated(unsafe) var complete: ((Result<(Int, Data), Error>) -> Void)?
        SessionTestURLProtocol.handler = { _, callback in
            complete = callback
            started.fulfill()
        }
        let stale = Task { try await session.accessToken() }
        await fulfillment(of: [started], timeout: 2)
        // The account changes while the refresh is under way, without the session being cleared first.
        session.showSignIn()
        try await authorize(session, id: id, expired: true)
        let fresh = AuthSession(accessToken: "fresh", tokenType: "bearer", expiresIn: 3600, expiresAt: Int(Date().timeIntervalSince1970) + 3600,
                                refreshToken: "next", user: AuthUser(id: id, email: "test@example.com", isAnonymous: false))
        let freshData = try JSONEncoder.deliveryTracker.encode(fresh)
        complete?(.success((200, freshData)))
        do { _ = try await stale.value; XCTFail("Expected the stale refresh to give way") } catch is CancellationError {}
        respond(freshData)
        let token = try await session.accessToken()
        XCTAssertEqual(token, "fresh")
    }

    @MainActor func testSigningOutWithAnExpiredTokenRefreshesItForTheServer() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        let id = UUID()
        try await authorize(session, id: id, expired: true)
        let fresh = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "fresh", tokenType: "bearer", expiresIn: 3600, expiresAt: Int(Date().timeIntervalSince1970) + 3600,
            refreshToken: "next", user: AuthUser(id: id, email: "test@example.com", isAnonymous: false)))
        nonisolated(unsafe) var calls: [String] = []
        SessionTestURLProtocol.handler = { request, complete in
            calls.append("\(request.url!.path)?\(request.url!.query ?? "") \(request.value(forHTTPHeaderField: "Authorization") ?? "-")")
            if request.url?.query == "grant_type=refresh_token" { complete(.success((200, fresh))) }
            else { complete(.success((204, Data()))) }
        }
        try await session.signOut()
        XCTAssertNil(session.user)
        XCTAssertEqual(calls, ["/auth/v1/token?grant_type=refresh_token -", "/auth/v1/logout?scope=local Bearer fresh"])
    }

    @MainActor func testASessionWhoseExpiryAnIntCannotHoldIsKept() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        respond(try JSONEncoder.deliveryTracker.encode(AuthSession(accessToken: "access", tokenType: "bearer", expiresIn: .max,
                                                                   expiresAt: nil, refreshToken: "refresh", user: user)))
        try await session.verifyCode(email: "test@example.com", code: "123456")
        XCTAssertEqual(session.user?.id, user.id)
        let token = try await session.accessToken()
        XCTAssertEqual(token, "access")
    }

    @MainActor func testLateNotificationAnswersForThePreviousAccountShowNoError() async throws {
        for path in ["/api/push/preferences", "/api/push/devices"] {
            let transport = transport()
            defer { transport.invalidateAndCancel() }
            let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
            defer { session.forceSignOut() }
            try await authorize(session)
            let store = store(session, transport)
            let started = expectation(description: "The first account's request started")
            nonisolated(unsafe) var complete: ((Result<(Int, Data), Error>) -> Void)?
            SessionTestURLProtocol.handler = { request, callback in
                if request.url?.path == path {
                    complete = callback
                    started.fulfill()
                } else { callback(.success((200, Data("{}".utf8)))) }
            }
            // The token goes only while this device's notifications are on and belong to the account signed in.
            for key in ["sdt.notificationsDeviceOptOut", "sdt.notificationsOwner.v1"] { UserDefaults.standard.removeObject(forKey: key) }
            let pending = Task {
                if path == "/api/push/preferences" { await store.loadNotificationPreferences() }
                else { await store.forwardNativePushToken("synthetic-token", language: .en) }
            }
            await fulfillment(of: [started], timeout: 2)
            session.forceSignOut()
            try await authorize(session, id: UUID())
            complete?(.success((500, Data(#"{"error":"Unavailable"}"#.utf8))))
            await pending.value
            XCTAssertNil(store.notificationError, path)
        }
    }

    @MainActor func testSigningBackInBringsTheDevicesNotificationsBackAndAnotherAccountIsAsked() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let owner = UUID()
        try await authorize(session, id: owner)
        let store = store(session, transport)
        for key in ["sdt.notificationsDeviceOptOut", "sdt.notificationsOwner.v1"] { UserDefaults.standard.removeObject(forKey: key) }
        nonisolated(unsafe) var registrations = 0
        let answer: (URLRequest, @escaping (Result<(Int, Data), Error>) -> Void) -> Void = { request, complete in
            if request.httpMethod == "POST", request.url?.path == "/api/push/devices" { registrations += 1 }
            complete(.success((200, Data(#"{"ok":true,"testSent":false}"#.utf8))))
        }
        SessionTestURLProtocol.handler = answer
        await store.forwardNativePushToken("synthetic-token", language: .en)
        XCTAssertEqual(registrations, 1)
        // Signing out, or a session that ends, takes the token away without saying no for the person.
        session.forceSignOut()
        XCTAssertFalse(UserDefaults.standard.bool(forKey: "sdt.notificationsDeviceOptOut"))
        try await authorize(session)
        SessionTestURLProtocol.handler = answer
        await store.forwardNativePushToken("synthetic-token", language: .en)
        XCTAssertEqual(registrations, 1, "Another account is asked first")
        XCTAssertFalse(store.notificationsEnabledOnDevice)
        session.forceSignOut()
        try await authorize(session, id: owner)
        SessionTestURLProtocol.handler = answer
        await store.forwardNativePushToken("synthetic-token", language: .en)
        XCTAssertEqual(registrations, 2, "The same account gets its notifications back")
        XCTAssertTrue(store.notificationsEnabledOnDevice)
    }

    @MainActor func testATokenTheAccountSigningOutCouldNotRemoveIsTakenOffByTheNextAccount() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let keys = ["sdt.notificationsDeviceOptOut", "sdt.notificationsOwner.v1", "sdt.notificationsRevocationPending.v1"]
        for key in keys { UserDefaults.standard.removeObject(forKey: key) }
        defer { for key in keys { UserDefaults.standard.removeObject(forKey: key) } }
        let owner = UUID()
        nonisolated(unsafe) var calls: [String] = []
        nonisolated(unsafe) var reachable = true
        let answer: (URLRequest, @escaping (Result<(Int, Data), Error>) -> Void) -> Void = { request, complete in
            // A server from before a device could take a token off without an account.
            if request.url?.path == "/api/public/push/devices" { return complete(.success((404, Data()))) }
            guard request.url?.path == "/api/push/devices" else { return complete(.success((200, Data("{}".utf8)))) }
            let bearer = request.value(forHTTPHeaderField: "Authorization") ?? ""
            calls.append("\(request.httpMethod ?? "") \(bearer.hasSuffix(owner.uuidString) ? "owner" : "other")")
            if reachable { complete(.success((200, Data(#"{"ok":true,"testSent":false}"#.utf8)))) }
            else { complete(.failure(URLError(.notConnectedToInternet))) }
        }
        try await authorize(session, id: owner)
        let store = store(session, transport)
        SessionTestURLProtocol.handler = answer
        await store.forwardNativePushToken("synthetic-token", language: .en)
        // The owner signs out offline: its token stays on the service, so the device keeps it to take off.
        reachable = false
        await store.revokeNativePushToken("synthetic-token")
        session.forceSignOut()
        reachable = true
        let registers = await store.settleNativePushRevocation()
        XCTAssertTrue(registers, "The parcels followed here still get their notifications")
        XCTAssertEqual(UserDefaults.standard.string(forKey: NotificationDeviceKeys.revocation), "synthetic-token", "It waits for an account")

        // Another account takes it over, which moves it there, then takes it off; only then may the device register again.
        try await authorize(session)
        SessionTestURLProtocol.handler = answer
        calls = []
        let settled = await store.settleNativePushRevocation()
        XCTAssertTrue(settled)
        XCTAssertEqual(calls, ["POST other", "DELETE other"])
        calls = []
        let again = await store.settleNativePushRevocation()
        XCTAssertTrue(again)
        XCTAssertEqual(calls, [], "Once off, nothing is left to do")

        // The owner signing out offline and in again has its notifications back as its own: nothing to take off.
        session.forceSignOut()
        try await authorize(session, id: owner)
        SessionTestURLProtocol.handler = answer
        reachable = false
        await store.revokeNativePushToken("synthetic-token")
        session.forceSignOut()
        try await authorize(session, id: owner)
        SessionTestURLProtocol.handler = answer
        reachable = true
        calls = []
        let own = await store.settleNativePushRevocation()
        XCTAssertTrue(own)
        XCTAssertEqual(calls, [])
    }

    /// With nobody signed in, the device takes the token an account left on the service off itself. Someone signing in
    /// while that is on its way is given the token only once it ended: a late removal would take it off them.
    @MainActor func testSigningInWaitsForTheRemovalOfATokenAnAccountLeft() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let keys = ["sdt.notificationsDeviceOptOut", "sdt.notificationsOwner.v1", "sdt.notificationsRevocationPending.v1",
                    "sdt.notificationsForwardedToken.v1", "sdt.notificationsNativePushRegistered.v1"]
        for key in keys { UserDefaults.standard.removeObject(forKey: key) }
        defer { for key in keys { UserDefaults.standard.removeObject(forKey: key) } }
        UserDefaults.standard.set(UUID().uuidString, forKey: NotificationDeviceKeys.owner)
        UserDefaults.standard.set("synthetic-token", forKey: NotificationDeviceKeys.revocation)
        let store = accountOnlyStore(session, transport, configuration)
        nonisolated(unsafe) var calls: [String] = []
        nonisolated(unsafe) var answerRemoval: (() -> Void)?
        let removalSent = expectation(description: "The removal is on its way")
        SessionTestURLProtocol.handler = { request, complete in
            calls.append("\(request.httpMethod ?? "") \(request.url?.path ?? "")")
            answerRemoval = { complete(.success((200, Data(#"{"ok":true}"#.utf8)))) }
            removalSent.fulfill()
        }
        let guest = Task { await store.settleNativePushRevocation() }
        await fulfillment(of: [removalSent], timeout: 5)

        try await authorize(session)
        SessionTestURLProtocol.handler = { request, complete in
            calls.append("\(request.httpMethod ?? "") \(request.url?.path ?? "")")
            complete(.success((200, Data(#"{"ok":true,"testSent":false}"#.utf8))))
        }
        nonisolated(unsafe) var ended = false
        let account = Task { let settled = await store.settleNativePushRevocation(); ended = true; return settled }
        for _ in 0..<200 { await Task.yield() }
        XCTAssertFalse(ended, "The account waits for the removal to end")
        answerRemoval?()
        let (guestSettled, accountSettled) = (await guest.value, await account.value)
        XCTAssertTrue(guestSettled)
        XCTAssertTrue(accountSettled)
        XCTAssertEqual(calls, ["DELETE /api/public/push/devices"], "Once off, the account has nothing to take over")
        XCTAssertNil(UserDefaults.standard.string(forKey: NotificationDeviceKeys.revocation))
    }

    @MainActor func testATokenLeftOnTheServiceByAnAccountTheAppSignedOutIsTakenOffByTheNextAccount() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let keys = ["sdt.notificationsDeviceOptOut", "sdt.notificationsOwner.v1", "sdt.notificationsRevocationPending.v1",
                    "sdt.notificationsForwardedToken.v1", "sdt.notificationsNativePushRegistered.v1"]
        for key in keys { UserDefaults.standard.removeObject(forKey: key) }
        defer { for key in keys { UserDefaults.standard.removeObject(forKey: key) } }
        let owner = UUID()
        nonisolated(unsafe) var calls: [String] = []
        let answer: (URLRequest, @escaping (Result<(Int, Data), Error>) -> Void) -> Void = { request, complete in
            guard request.url?.path == "/api/push/devices" else { return complete(.success((200, Data("{}".utf8)))) }
            let bearer = request.value(forHTTPHeaderField: "Authorization") ?? ""
            calls.append("\(request.httpMethod ?? "") \(bearer.hasSuffix(owner.uuidString) ? "owner" : "other")")
            complete(.success((200, Data(#"{"ok":true,"testSent":false}"#.utf8))))
        }
        try await authorize(session, id: owner)
        let store = accountOnlyStore(session, transport, configuration)
        SessionTestURLProtocol.handler = answer
        await store.forwardNativePushToken("synthetic-token", language: .en)

        // Its session refused, the account is signed out by the app, which takes nothing off: the token is kept.
        calls = []
        session.forceSignOut()
        XCTAssertEqual(calls, [])
        XCTAssertEqual(UserDefaults.standard.string(forKey: NotificationDeviceKeys.revocation), "synthetic-token")

        // The next account takes it over and off before the device registers with Apple again.
        try await authorize(session)
        SessionTestURLProtocol.handler = answer
        let settled = await store.settleNativePushRevocation()
        XCTAssertTrue(settled)
        XCTAssertEqual(calls, ["POST other", "DELETE other"])
        session.forceSignOut()

        // A Sign out before Apple gave this launch its token takes off the one the account was given.
        try await authorize(session, id: owner)
        SessionTestURLProtocol.handler = answer
        await store.forwardNativePushToken("synthetic-token", language: .en)
        calls = []
        try await store.signOut()
        XCTAssertEqual(calls, ["DELETE owner"])
        XCTAssertNil(UserDefaults.standard.string(forKey: NotificationDeviceKeys.revocation))
    }

    /// A store whose parcels followed without an account are none, and whose iOS notifications are off, so that only
    /// the account's tokens reach the service.
    @MainActor private func accountOnlyStore(_ session: SessionStore, _ transport: URLSession, _ configuration: AppConfiguration,
                                             clearAccount: @escaping @MainActor () async -> Void = {}) -> ParcelStore {
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: nil, storage: DeviceParcelFiles(suffix: "-none.session.test")),
                                deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil },
                                                                              clearAccount: clearAccount))
        return store
    }

    /// The account's notifications leave the device with it: at Sign out, once the service sends no more, on leaving the
    /// server and once the account is deleted. A session that ends without the person asking leaves them.
    @MainActor func testTheAccountsNotificationsGoWithSignOutAndStayWhenItsSessionEnds() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let keys = ["sdt.notificationsDeviceOptOut", "sdt.notificationsOwner.v1", "sdt.notificationsRevocationPending.v1",
                    "sdt.notificationsForwardedToken.v1", "sdt.notificationsNativePushRegistered.v1"]
        for key in keys { UserDefaults.standard.removeObject(forKey: key) }
        defer { for key in keys { UserDefaults.standard.removeObject(forKey: key) } }
        // An account without Apple deletes without signing in again.
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false, identities: [.init(provider: "email")])
        nonisolated(unsafe) var calls: [String] = []
        nonisolated(unsafe) var refused = false
        nonisolated(unsafe) var deletes = false
        let answer: (URLRequest, @escaping (Result<(Int, Data), Error>) -> Void) -> Void = { request, complete in
            let path = request.url?.path
            if refused, path == "/auth/v1/token" {
                complete(.success((400, Data(#"{"code":"session_not_found","message":"Session not found"}"#.utf8))))
            } else if refused {
                complete(.success((401, Data(#"{"error":"Unauthorized"}"#.utf8))))
            } else if path == "/api/account", !deletes {
                complete(.success((500, Data(#"{"error":"Unavailable"}"#.utf8))))
            } else {
                if path == "/api/push/devices" { calls.append(request.httpMethod ?? "") }
                complete(.success((200, Data(#"{"ok":true,"testSent":false}"#.utf8))))
            }
        }
        func signedIn() async throws -> ParcelStore {
            refused = false
            respond(try JSONEncoder.deliveryTracker.encode(AuthSession(accessToken: "access", tokenType: "bearer", expiresIn: 3600,
                expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user)))
            try await session.verifyCode(email: "test@example.com", code: "123456")
            let store = accountOnlyStore(session, transport, configuration, clearAccount: { calls.append("clear") })
            SessionTestURLProtocol.handler = answer
            await store.forwardNativePushToken("synthetic-token", language: .en)
            calls = []
            return store
        }

        var store = try await signedIn()
        try await store.signOut()
        XCTAssertEqual(calls, ["DELETE", "clear"])

        store = try await signedIn()
        try await store.leaveServer()
        XCTAssertFalse(session.isAuthenticated)
        XCTAssertEqual(calls.filter { $0 == "clear" }, ["clear"])

        // Refused, the session ends on its own.
        store = try await signedIn()
        refused = true
        await store.load()
        XCTAssertNil(session.user)
        XCTAssertEqual(calls, [])

        // Refused as Sign out takes the token off: the person asked for it, so they go all the same.
        store = try await signedIn()
        refused = true
        try? await store.signOut()
        XCTAssertNil(session.user)
        XCTAssertEqual(calls, ["clear"])

        // An account the service fails to delete keeps its notifications.
        store = try await signedIn()
        do { try await store.deleteAccount(confirmation: "test@example.com"); XCTFail("Expected the refusal") } catch {}
        XCTAssertNotNil(session.user)
        XCTAssertEqual(calls, [])
        deletes = true
        try await store.deleteAccount(confirmation: "test@example.com")
        XCTAssertNil(session.user)
        XCTAssertEqual(calls, ["clear"])

        // The demo has none, and leaves those of the parcels the device follows itself.
        calls = []
        session.enterDemo()
        store = accountOnlyStore(session, transport, configuration, clearAccount: { calls.append("clear") })
        try await store.signOut()
        XCTAssertEqual(calls, [])
    }

    /// Leaving the server (`AppStores.switchServer`) takes the device's tokens off the account before signing out: its
    /// own, and one an account before left there. While one can't come off, the app stays signed in on that server,
    /// which would otherwise go on notifying the device.
    @MainActor func testLeavingAServerTakesTheDevicesTokensOffTheAccountOrStays() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let keys = ["sdt.notificationsDeviceOptOut", "sdt.notificationsOwner.v1", "sdt.notificationsRevocationPending.v1",
                    "sdt.notificationsForwardedToken.v1", "sdt.notificationsNativePushRegistered.v1"]
        for key in keys { UserDefaults.standard.removeObject(forKey: key) }
        defer { for key in keys { UserDefaults.standard.removeObject(forKey: key) } }
        let owner = UUID()
        nonisolated(unsafe) var calls: [String] = []
        nonisolated(unsafe) var reachable = true
        let answer: (URLRequest, @escaping (Result<(Int, Data), Error>) -> Void) -> Void = { request, complete in
            guard request.url?.path == "/api/push/devices" else { return complete(.success((200, Data("{}".utf8)))) }
            let bearer = request.value(forHTTPHeaderField: "Authorization") ?? ""
            calls.append("\(request.httpMethod ?? "") \(bearer.hasSuffix(owner.uuidString) ? "owner" : "other")")
            if reachable { complete(.success((200, Data(#"{"ok":true,"testSent":false}"#.utf8)))) }
            else { complete(.failure(URLError(.notConnectedToInternet))) }
        }
        try await authorize(session, id: owner)
        var store = accountOnlyStore(session, transport, configuration)
        SessionTestURLProtocol.handler = answer
        await store.forwardNativePushToken("synthetic-token", language: .en)

        // The account's own token can't come off: the app stays, signed in.
        reachable = false
        calls = []
        do {
            try await store.leaveServer()
            XCTFail("The server would go on notifying the device")
        } catch {}
        XCTAssertTrue(session.isAuthenticated)
        XCTAssertEqual(calls, ["DELETE owner"])
        reachable = true
        calls = []
        try await store.leaveServer()
        XCTAssertFalse(session.isAuthenticated)
        XCTAssertEqual(calls.first, "DELETE owner")
        XCTAssertEqual(Set(calls), ["DELETE owner"])
        XCTAssertNil(UserDefaults.standard.string(forKey: NotificationDeviceKeys.revocation))

        // A token the owner signing out offline left is moved to the account signed in and taken off before it leaves.
        try await authorize(session, id: owner)
        store = accountOnlyStore(session, transport, configuration)
        SessionTestURLProtocol.handler = answer
        await store.forwardNativePushToken("synthetic-token", language: .en)
        reachable = false
        await store.revokeNativePushToken("synthetic-token")
        session.forceSignOut()
        try await authorize(session)
        store = accountOnlyStore(session, transport, configuration)
        SessionTestURLProtocol.handler = answer
        calls = []
        do {
            try await store.leaveServer()
            XCTFail("The token before would go on bringing that account's notifications")
        } catch {}
        XCTAssertTrue(session.isAuthenticated)
        XCTAssertEqual(calls, ["POST other"])
        XCTAssertEqual(UserDefaults.standard.string(forKey: NotificationDeviceKeys.revocation), "synthetic-token")
        reachable = true
        calls = []
        try await store.leaveServer()
        XCTAssertFalse(session.isAuthenticated)
        XCTAssertEqual(calls, ["POST other", "DELETE other"])
        XCTAssertNil(UserDefaults.standard.string(forKey: NotificationDeviceKeys.revocation))
    }

    /// Peek's relay (`PushRelay`) turned off: a token an account before left on the server is first moved to the account
    /// signed in and taken off, as only the relay can move it; while it can't be, the relay stays on.
    @MainActor func testTurningTheRelayOffWaitsForATokenAnAccountBeforeLeft() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        // A signed build makes the relay's keys and asks the relay; an unsigned one, as on CI, has no App Group for them.
        URLProtocol.registerClass(RelayEndpointURLProtocol.self)
        defer { URLProtocol.unregisterClass(RelayEndpointURLProtocol.self) }
        var configuration = self.configuration
        configuration.storageSuffix = "-relay-off.session.test"
        configuration.serverNotifies = false
        configuration.relayKey = "B" + UUID().uuidString
        PushRelay.choose(true, for: configuration.storageSuffix)
        defer { PushRelay.choose(false, for: configuration.storageSuffix) }
        let pending = NotificationDeviceKeys.revocation + configuration.storageSuffix
        let keys = ["sdt.notificationsOwner.v1", "sdt.notificationsForwardedToken.v1", pending]
        for key in keys { UserDefaults.standard.removeObject(forKey: key) }
        defer { for key in keys { UserDefaults.standard.removeObject(forKey: key) } }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        // An account that signed out offline left its token on this server.
        UserDefaults.standard.set(UUID().uuidString, forKey: NotificationDeviceKeys.owner)
        UserDefaults.standard.set("synthetic-token", forKey: pending)
        try await authorize(session)
        let store = accountOnlyStore(session, transport, configuration)
        SessionTestURLProtocol.handler = { _, complete in complete(.failure(URLError(.notConnectedToInternet))) }

        do {
            try await store.usePushRelay(false)
            XCTFail("Off, the relay could no longer move the token")
        } catch {}
        XCTAssertEqual(configuration.pushRelay?.isOn, true)
        XCTAssertEqual(UserDefaults.standard.string(forKey: pending), "synthetic-token")

        // Once it is off the service, the relay turns off.
        UserDefaults.standard.removeObject(forKey: pending)
        try await store.usePushRelay(false)
        XCTAssertEqual(configuration.pushRelay?.isOn, false)

        // Off, a token left since can't be moved: leaving the server doesn't wait for it, which stays for the relay on again.
        UserDefaults.standard.set("synthetic-token", forKey: pending)
        SessionTestURLProtocol.handler = { _, complete in complete(.success((200, Data("{}".utf8)))) }
        try await store.leaveServer()
        XCTAssertFalse(session.isAuthenticated)
        XCTAssertEqual(UserDefaults.standard.string(forKey: pending), "synthetic-token")
    }

    /// A parcel deleted while its check runs takes the check with it: the service leaves that one out, and the others
    /// are still waited for.
    @MainActor func testACheckGoneWithItsParcelHasEndedAndTheOthersAreStillWaitedFor() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let client = DeliveryAPIClient(configuration: configuration, session: session, transport: transport)
        let kept = UUID(), gone = UUID()
        nonisolated(unsafe) var asked: [Set<String>] = []
        SessionTestURLProtocol.handler = { request, complete in
            let ids = URLComponents(url: request.url!, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "ids" }?.value ?? ""
            asked.append(Set(ids.split(separator: ",").map(String.init)))
            let job = SyncJobResponse(id: kept, status: asked.count < 2 ? .running : .succeeded, requestedAt: "2026-12-20T09:00:00Z")
            complete(.success((200, try! JSONEncoder.deliveryTracker.encode(SyncJobListResponse(jobs: [job])))))
        }
        try await client.waitForJobs([kept, gone])
        XCTAssertEqual(asked, [[kept.uuidString, gone.uuidString], [kept.uuidString]])
    }

    /// Undo of a merge on the page opened under the merged parcel: the page finds a parcel at every moment, the kept one
    /// until the other is back. Where the list can't be read after, the kept parcel is one again at once.
    @MainActor func testUndoingAMergeNeverLeavesTheOpenPageWithoutAParcel() async throws {
        for offline in [false, true] {
            let transport = transport()
            defer { transport.invalidateAndCancel() }
            let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
            defer { session.forceSignOut() }
            try await authorize(session)
            let store = store(session, transport)
            let kept = parcel(), other = parcel()
            var merged = kept
            merged.carrierData = CarrierData(mergedPackageID: other.id, mergedTrackingNumber: other.trackingNumber, mergedAt: "2026-12-02T12:00:00Z")
            respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [merged])))
            await store.load()
            var found: [Bool] = []
            let watching = store.$parcels.sink { parcels in
                found.append(parcels.contains { $0.id == other.id || $0.carrierData?.mergedPackageID == other.id })
            }
            defer { watching.cancel() }
            let undone = try JSONEncoder.deliveryTracker.encode(kept)
            let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [kept, other]))
            SessionTestURLProtocol.handler = { request, complete in
                if request.httpMethod == "POST" { complete(.success((200, undone))) }
                else if offline { complete(.success((500, Data(#"{"error":"unavailable"}"#.utf8)))) }
                else { complete(.success((200, list))) }
            }
            try await store.answerSameParcel(merged, .undo)
            if offline {
                XCTAssertNil(store.parcels.first?.carrierData?.mergedPackageID)
            } else {
                XCTAssertEqual(Set(store.parcels.map(\.id)), [kept.id, other.id])
                XCTAssertFalse(found.contains(false), "The page was left without its parcel")
            }
        }
    }

    @MainActor func testFailedAccountDeletionKeepsWatchingTheNextChecks() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        // An account without Apple deletes without signing in again.
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false, identities: [.init(provider: "email")])
        respond(try JSONEncoder.deliveryTracker.encode(AuthSession(accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user)))
        try await session.verifyCode(email: "test@example.com", code: "123456")
        let store = store(session, transport)
        let added = try JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: parcel(), jobIDs: [UUID()]))
        nonisolated(unsafe) var watched: [XCTestExpectation] = []
        SessionTestURLProtocol.handler = { request, callback in
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/api/packages"): callback(.success((201, added)))
            // The checks never finish: only whether they are watched counts.
            case ("GET", "/api/sync/jobs"): if !watched.isEmpty { watched.removeFirst().fulfill() }
            case ("DELETE", "/api/account"): callback(.success((500, Data(#"{"error":"Unavailable"}"#.utf8))))
            default: callback(.success((200, Data("{}".utf8))))
            }
        }
        for attempt in 0..<2 {
            let watching = expectation(description: "Checks watched \(attempt)")
            watched = [watching]
            _ = try await store.add(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil)
            await fulfillment(of: [watching], timeout: 3)
            if attempt == 0 {
                do { try await store.deleteAccount(confirmation: "DELETE"); XCTFail("Expected the refusal") } catch {}
                XCTAssertNotNil(session.user)
            }
        }
    }

    /// A refused add says why in the Add sheet: the day's allowance until tomorrow, any other limit a moment. The list
    /// raises no notice of its own.
    @MainActor func testRefusedAddSaysWhyWithoutAListNotice() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        respond(Data(#"{"error":"Today’s tracking allowance is used up. Try again tomorrow.","scope":"daily"}"#.utf8), status: 429)
        do {
            _ = try await store.add(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil)
            XCTFail("Expected the refusal")
        } catch DeliveryAPIError.allowanceUsed {}
        respond(Data(#"{"error":"Too many requests"}"#.utf8), status: 429)
        do {
            _ = try await store.add(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil)
            XCTFail("Expected the refusal")
        } catch DeliveryAPIError.rateLimited {}
        XCTAssertNil(store.errorMessage)
        XCTAssertNotNil(session.user)
    }

    /// The first check of a parcel just added can fail, as when its carrier can't be reached: the list is read again, so the
    /// parcel says why, and raises no notice of its own.
    @MainActor func testFailedFirstCheckOfAnAddedParcelRereadsTheListWithoutAListNotice() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        let store = store(session, transport)
        let job = UUID()
        let added = parcel()
        let created = try JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: added, jobIDs: [job]))
        let jobs = try JSONEncoder.deliveryTracker.encode(SyncJobListResponse(jobs: [
            SyncJobResponse(id: job, status: .succeeded, requestedAt: "2026-09-25T10:00:00Z", result: SyncSummary(errors: 1)),
        ]))
        var checked = added
        checked.syncStatus = .error
        checked.syncError = "carrier:transport"
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [checked]))
        let reread = expectation(description: "The list was read again after the check")
        reread.assertForOverFulfill = false
        nonisolated(unsafe) var checkAnswered = false
        SessionTestURLProtocol.handler = { request, callback in
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/api/packages"): callback(.success((201, created)))
            case ("GET", "/api/sync/jobs"):
                checkAnswered = true
                callback(.success((200, jobs)))
            case ("GET", "/api/packages"):
                callback(.success((200, list)))
                if checkAnswered { reread.fulfill() }
            default: callback(.success((200, Data("{}".utf8))))
            }
        }
        _ = try await store.add(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil)
        await fulfillment(of: [reread], timeout: 3)
        let deadline = Date().addingTimeInterval(2)
        while store.parcels.first?.syncError == nil, Date() < deadline { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertEqual(store.parcels.map(\.syncError), ["carrier:transport"])
        XCTAssertNil(store.errorMessage)
    }

    /// In an account, a package its shop says arrived is marked delivered as it is added, so the list never shows it on
    /// its way; where the mark can't be kept, it is added all the same.
    @MainActor func testAPackageItsShopSaysArrivedIsMarkedDeliveredAsItIsAdded() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let session = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await authorize(session)
        for kept in [true, false] {
            let store = self.store(session, transport)
            let added = parcel()
            var marked = added
            marked.markedDeliveredAt = "2026-12-26T20:00:00Z"
            let created = try JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: added, jobIDs: []))
            let answer = try JSONEncoder.deliveryTracker.encode(marked)
            nonisolated(unsafe) var asked: [String] = []
            SessionTestURLProtocol.handler = { request, callback in
                asked.append("\(request.httpMethod ?? "") \(request.url?.path ?? "")")
                switch request.httpMethod {
                case "POST": callback(.success((201, created)))
                case "PUT": callback(.success(kept ? (200, answer) : (503, Data("{}".utf8))))
                default: callback(.success((200, Data("{}".utf8))))
                }
            }
            var shown: [Bool] = []
            let watching = store.$parcels.sink { shown += $0.map(\.isMarkedDelivered) }
            defer { watching.cancel() }
            let answered = try await store.add(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, trackingURL: nil,
                                               dpdPostcode: nil, shopSite: "amazon.fr", delivered: true)
            XCTAssertEqual(asked, ["POST /api/packages", "PUT /api/packages/\(added.id.uuidString)/delivered"])
            XCTAssertEqual(answered.isMarkedDelivered, kept)
            XCTAssertEqual(Set(shown), [kept])
        }
    }

    /// In an account, a number added from Add takes the place of its start added from the same sign-in minutes before:
    /// the server deletes that one before it answers (src/server/halfTypedParcels.ts). The list read after the add's
    /// check drops it here, the widget with it, and the account's other device drops it at its next read.
    @MainActor func testAnAddThatReplacesTheNumberHalfTypedDropsItHereAndOnTheAccountsOtherDevice() async throws {
        let transport = transport()
        defer { transport.invalidateAndCancel() }
        let user = UUID()
        let phone = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { phone.forceSignOut() }
        try await authorize(phone, id: user)
        let tablet = SessionStore(configuration: configuration, persistence: MemorySessionPersistence(), transport: transport)
        defer { tablet.forceSignOut() }
        try await authorize(tablet, id: user)
        let store = self.store(phone, transport)
        let other = self.store(tablet, transport)
        let shared = try XCTUnwrap(DeliveryWidgetSharedStore(appGroupIdentifier: configuration.appGroupIdentifier, fallbackToStandard: true))
        let start = Parcel(id: UUID(), trackingNumber: "TESTPARCEL12", label: "", carrier: .dhl, createdAt: "2026-11-24T12:00:00Z",
                           syncStatus: .pending, notificationsMuted: false)
        let whole = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-11-24T12:02:00Z",
                           syncStatus: .pending, notificationsMuted: false)
        respond(try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [start])))
        await other.load()
        await store.load()
        XCTAssertEqual(store.parcels.map(\.id), [start.id])
        XCTAssertEqual(shared.snapshot?.parcels.map(\.id), [start.id])

        let job = UUID()
        let created = try JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: whole, jobIDs: [job]))
        let jobs = try JSONEncoder.deliveryTracker.encode(SyncJobListResponse(jobs: [
            SyncJobResponse(id: job, status: .succeeded, requestedAt: "2026-11-24T12:02:00Z", result: SyncSummary(errors: 0)),
        ]))
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [whole]))
        let reread = expectation(description: "The list was read again after the check")
        reread.assertForOverFulfill = false
        nonisolated(unsafe) var checkAnswered = false
        SessionTestURLProtocol.handler = { request, callback in
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/api/packages"): callback(.success((201, created)))
            case ("GET", "/api/sync/jobs"):
                checkAnswered = true
                callback(.success((200, jobs)))
            case ("GET", "/api/packages"):
                callback(.success((200, list)))
                if checkAnswered { reread.fulfill() }
            default: callback(.success((200, Data("{}".utf8))))
            }
        }
        _ = try await store.add(trackingNumber: whole.trackingNumber, label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil)
        await fulfillment(of: [reread], timeout: 3)
        await waitUntil { store.parcels.map(\.id) == [whole.id] }
        XCTAssertEqual(store.parcels.map(\.id), [whole.id])
        XCTAssertEqual(shared.snapshot?.parcels.map(\.id), [whole.id])

        // The other device still shows it until it reads the list again.
        XCTAssertEqual(other.parcels.map(\.id), [start.id])
        await other.load()
        XCTAssertEqual(other.parcels.map(\.id), [whole.id])
        XCTAssertEqual(shared.snapshot?.parcels.map(\.id), [whole.id])
    }
}

extension ParcelLogicTests {
    func testDeliveryListLayoutFeaturesOneArrivalAndKeepsIssuesOnTheirOwnCards() {
        let now = DateParser.date("2026-09-09T12:00:00Z")!
        let parcels = DemoRepository.seed(now: now)
        let layout = DeliveryListLayout(parcels: parcels, query: "", status: .all, carrier: nil, sort: .standard, featuresNext: true, now: now)
        let next = try? XCTUnwrap(layout.next)
        XCTAssertEqual(next?.label, "New trainers 👟")
        XCTAssertEqual(Set(layout.active.map(\.id)), Set(parcels.filter(\.isActive).map(\.id)))
        XCTAssertEqual(Set(layout.attention.map(\.id) + layout.remaining.map(\.id) + [next?.id].compactMap { $0 }),
                       Set(layout.active.map(\.id)))
        XCTAssertFalse(layout.attention.contains { $0.id == next?.id } || layout.remaining.contains { $0.id == next?.id })
        XCTAssertTrue(layout.attention.allSatisfy { $0.attention(now: now) != nil })
        XCTAssertTrue(layout.remaining.allSatisfy { $0.attention(now: now) == nil })
        XCTAssertEqual(layout.sections.map(\.kind), [.delivered, .archived])
        let searched = DeliveryListLayout(parcels: parcels, query: "trainers", status: .all, carrier: nil, sort: .standard, featuresNext: false, now: now)
        XCTAssertNil(searched.next)
        XCTAssertEqual(searched.visible.map(\.label), ["New trainers 👟"])
    }

    func testLatestEventFollowsAChangedHistory() {
        let now = DateParser.date("2026-09-09T12:00:00Z")!
        var parcel = DemoRepository.seed(now: now).first { $0.label == "New trainers 👟" }!
        let before = parcel.currentStage
        XCTAssertEqual(before, .readyForPickup)
        parcel.trackingEvents.append(TrackingEvent(
            id: UUID(), packageID: parcel.id, stage: .delivered,
            description: "Delivered", occurredAt: DateParser.isoString(now)
        ))
        XCTAssertEqual(parcel.currentStage, .delivered)
        parcel.trackingEvents.removeLast()
        XCTAssertEqual(parcel.currentStage, before)
    }

    @MainActor func testDayKeysAndEstimatesAreStableAcrossRepeatedFormatting() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        localizer.language = .en
        let day = try XCTUnwrap(DateParser.deliveryDate("2026-09-12"))
        XCTAssertEqual(ParcelOrganizer.dayKey(day), "2026-09-12")
        XCTAssertNil(DateParser.date("2026-09-12"))
        XCTAssertEqual(DateParser.deliveryDate("2026-09-12"), day)
        for _ in 0..<3 {
            XCTAssertEqual(localizer.shortDate(day, now: day), "Sat 12 Sep")
            XCTAssertEqual(localizer.dateTime(DateParser.isoString(day), now: day), "Sat 12 Sep, 00:00")
        }
    }
}

extension ParcelLogicTests {
    func testTheDeliveriesStandBesideTheParcelOnlyInAWindowLargeEnoughForBoth() {
        func arrangement(_ width: CGFloat, regularWidth: Bool = true, regularHeight: Bool = true, largeText: Bool = false,
                         from current: DeliveriesArrangement = .stacked) -> DeliveriesArrangement {
            DeliveriesArrangement.resolve(width: width, regularWidth: regularWidth, regularHeight: regularHeight,
                                          largeText: largeText, current: current)
        }
        // An iPad, and an open iPhone Duo held like a book, less its bar.
        XCTAssertEqual(arrangement(1376), .sideBySide)
        XCTAssertEqual(arrangement(887), .sideBySide)
        // An open Duo turned tall is regular both ways, but two columns there would each be narrower than a phone.
        XCTAssertEqual(arrangement(669), .stacked)
        // A phone on its side, a narrow iPad window and the Duo's cover keep the list.
        XCTAssertEqual(arrangement(956, regularHeight: false), .stacked)
        XCTAssertEqual(arrangement(1024, regularWidth: false), .stacked)
        XCTAssertEqual(arrangement(678, regularWidth: false, regularHeight: false), .stacked)
        // A window dragged across the line turns once, past the slack, and not back until past it the other way.
        XCTAssertEqual(arrangement(720), .stacked)
        XCTAssertEqual(arrangement(731), .sideBySide)
        XCTAssertEqual(arrangement(700, from: .sideBySide), .sideBySide)
        XCTAssertEqual(arrangement(689, from: .sideBySide), .stacked)
        // Size classes rule before width: side by side ends at once when the window becomes compact.
        XCTAssertEqual(arrangement(1376, regularWidth: false, from: .sideBySide), .stacked)
        // At the accessibility text sizes each column needs more: the open Duo keeps one column, an iPad still has room for two.
        XCTAssertEqual(arrangement(887, largeText: true), .stacked)
        XCTAssertEqual(arrangement(887, largeText: true, from: .sideBySide), .stacked)
        XCTAssertEqual(arrangement(1032, largeText: true), .sideBySide)
    }

    func testADayReadAgainInAnotherTimeZoneStartsThatDayThere() throws {
        let paris = try XCTUnwrap(TimeZone(identifier: "Europe/Paris"))
        let tokyo = try XCTUnwrap(TimeZone(identifier: "Asia/Tokyo"))
        let parisDay = try XCTUnwrap(DateParser.deliveryDate("2026-09-27", in: paris))
        XCTAssertEqual(parisDay, DateParser.date("2026-09-26T22:00:00Z"))
        XCTAssertEqual(DateParser.deliveryDate("2026-09-27", in: paris), parisDay)
        XCTAssertEqual(DateParser.deliveryDate("2026-09-27", in: tokyo), DateParser.date("2026-09-26T15:00:00Z"))
        XCTAssertEqual(DateParser.deliveryDate("2026-09-27", in: paris), parisDay)
        XCTAssertEqual(DateParser.deliveryDate("2026-09-27"), DateParser.deliveryDate("2026-09-27", in: .current))
        XCTAssertEqual(DateParser.deliveryDate("2026-09-27T08:30:00Z", in: tokyo), DateParser.date("2026-09-27T08:30:00Z"))
        XCTAssertNil(DateParser.deliveryDate("soon", in: paris))
    }

    func testTheRefreshButtonShowsForVoiceOverAndSwitchControlAndBesideAParcel() {
        XCTAssertFalse(DeliveriesArrangement.stacked.showsRefreshButton(voiceOver: false, switchControl: false))
        XCTAssertTrue(DeliveriesArrangement.stacked.showsRefreshButton(voiceOver: true, switchControl: false))
        XCTAssertTrue(DeliveriesArrangement.stacked.showsRefreshButton(voiceOver: false, switchControl: true))
        XCTAssertTrue(DeliveriesArrangement.sideBySide.showsRefreshButton(voiceOver: false, switchControl: false))
    }

    func testAParcelsPageBesideTheListPutsItsHistoryBesideTheCardWhereTwoPhoneWideColumnsFit() {
        func columns(_ width: CGFloat, besideList: Bool = true, largeText: Bool = false, history: Bool = true) -> Bool {
            ParcelPageColumns.fit(width: width, besideList: besideList, largeText: largeText, history: history)
        }
        // Beside the list on a 13-inch iPad on its side, and on an 11-inch one.
        XCTAssertTrue(columns(996))
        XCTAssertTrue(columns(800))
        // The 13-inch upright and an open Duo leave the page a phone's column or a little more.
        XCTAssertFalse(columns(652))
        XCTAssertFalse(columns(507))
        XCTAssertTrue(columns(776))
        XCTAssertFalse(columns(775))
        // Over the list, as on a phone on its side, the page keeps one column whatever its width.
        XCTAssertFalse(columns(956, besideList: false))
        // With nothing to tell yet, the history has no column of its own.
        XCTAssertFalse(columns(996, history: false))
        // At the accessibility text sizes each column needs more: the 13-inch still has room, the 11-inch not.
        XCTAssertTrue(columns(996, largeText: true))
        XCTAssertFalse(columns(800, largeText: true))
    }

    func testThePassportLiesOpenOnTwoPagesWhereAWideAndTallWindowHasRoomForTwoPhoneWidePages() {
        func spread(_ width: CGFloat, regularWidth: Bool = true, regularHeight: Bool = true, largeText: Bool = false) -> Bool {
            PassportSpread.fits(width: width, regularWidth: regularWidth, regularHeight: regularHeight, largeText: largeText)
        }
        // An iPad upright, 13-inch and 11-inch, and an open Duo lying flat, less its bar.
        XCTAssertTrue(spread(1032))
        XCTAssertTrue(spread(820))
        XCTAssertTrue(spread(887))
        XCTAssertTrue(spread(760))
        XCTAssertFalse(spread(759))
        // A phone on its side is wide but short; a narrow iPad window and the Duo's cover are compact.
        XCTAssertFalse(spread(956, regularHeight: false))
        XCTAssertFalse(spread(1024, regularWidth: false))
        XCTAssertFalse(spread(678, regularWidth: false, regularHeight: false))
        // At the accessibility text sizes each page needs more: the 13-inch still has room, the 11-inch not.
        XCTAssertTrue(spread(1032, largeText: true))
        XCTAssertFalse(spread(820, largeText: true))
    }
}

extension ParcelLogicTests {
    func testTheListsCardsRunFromNextUpToThePastDeliveriesWithoutTheArchive() throws {
        let now = DateParser.date("2026-09-09T12:00:00Z")!
        let parcels = DemoRepository.seed(now: now)
        let layout = DeliveryListLayout(parcels: parcels, query: "", status: .all, carrier: nil, sort: .standard, featuresNext: true, now: now)
        let delivered = try XCTUnwrap(layout.sections.first { $0.kind == .delivered })
        XCTAssertEqual(layout.cards, ([layout.next].compactMap { $0 } + layout.attention + layout.remaining + delivered.parcels).map(\.id))
        XCTAssertEqual(layout.cards.first, layout.next?.id)
        XCTAssertEqual(Set(layout.cards), Set(parcels.filter { !$0.isArchived }.map(\.id)))
    }

    func testEveryWayAParcelOpensShowsItAsChosen() {
        let (first, second) = (UUID(), UUID())
        var navigation = DeliveriesNavigation()
        navigation.open(first)
        XCTAssertEqual(navigation.path, [first])
        XCTAssertEqual(navigation.chosen, first)
        // Another opened from beside the list, or from a notification over another, takes its place.
        navigation.open(second)
        XCTAssertEqual(navigation.path, [second])
        // A parcel the app showed by itself becomes the person's once they open it.
        navigation = DeliveriesNavigation()
        navigation.settle(.sideBySide, cards: [first, second])
        XCTAssertTrue(navigation.shownAutomatically)
        navigation.open(first)
        XCTAssertFalse(navigation.shownAutomatically)
        XCTAssertEqual(navigation.chosen, first)
    }

    func testBesideTheListTheFirstCardShowsUntilSomeoneChoosesAnother() {
        let (next, other, later) = (UUID(), UUID(), UUID())
        var navigation = DeliveriesNavigation()
        // Nothing to show while the list shows no card.
        navigation.settle(.sideBySide, cards: [])
        XCTAssertNil(navigation.shown)
        navigation.settle(.sideBySide, cards: [next, other])
        XCTAssertEqual(navigation.shown, next)
        XCTAssertTrue(navigation.shownAutomatically)
        XCTAssertNil(navigation.chosen)
        // It stays while its card stays, wherever the card goes, and gives way to the first once it leaves.
        navigation.settle(.sideBySide, cards: [other, next])
        XCTAssertEqual(navigation.shown, next)
        navigation.settle(.sideBySide, cards: [other, later])
        XCTAssertEqual(navigation.shown, other)
        XCTAssertTrue(navigation.shownAutomatically)
        navigation.settle(.sideBySide, cards: [])
        XCTAssertNil(navigation.shown)
        // A parcel someone chose stays, even once a search hides its card.
        navigation.open(later)
        navigation.settle(.sideBySide, cards: [next])
        XCTAssertEqual(navigation.shown, later)
        XCTAssertEqual(navigation.chosen, later)
        // Over the list, nothing opens by itself.
        var stacked = DeliveriesNavigation()
        stacked.settle(.stacked, cards: [next, other])
        XCTAssertNil(stacked.shown)
    }

    func testAFoldKeepsTheParcelSomeoneChoseAndPutsBackOneShownByItself() {
        let (next, other) = (UUID(), UUID())
        var navigation = DeliveriesNavigation()
        navigation.settle(.sideBySide, cards: [next, other])
        navigation.settle(.stacked, cards: [next, other])
        XCTAssertEqual(navigation.path, [])
        XCTAssertFalse(navigation.shownAutomatically)
        // Unfolded again, the first card shows by itself once more.
        navigation.settle(.sideBySide, cards: [next, other])
        XCTAssertEqual(navigation.shown, next)
        navigation.open(other)
        navigation.settle(.stacked, cards: [next, other])
        XCTAssertEqual(navigation.path, [other])
        navigation.settle(.sideBySide, cards: [next, other])
        XCTAssertEqual(navigation.chosen, other)
    }

    func testTheParcelOpenWhenTheAppWasClosedOpensAgainOnceItIsBack() {
        let (open, other) = (UUID(), UUID())
        var navigation = DeliveriesNavigation()
        // The parcels aren't back yet: it waits.
        XCTAssertFalse(navigation.restore(open, among: []))
        XCTAssertNil(navigation.shown)
        XCTAssertTrue(navigation.restore(open, among: [other, open]))
        XCTAssertEqual(navigation.chosen, open)
        // It takes the place of the one shown by itself beside the list.
        navigation = DeliveriesNavigation()
        navigation.settle(.sideBySide, cards: [other, open])
        XCTAssertTrue(navigation.restore(open, among: [other, open]))
        XCTAssertEqual(navigation.chosen, open)
        // Gone since, it opens nothing.
        navigation = DeliveriesNavigation()
        XCTAssertTrue(navigation.restore(open, among: [other]))
        XCTAssertNil(navigation.shown)
        // A parcel someone opened first, from a notification or a link, stays.
        navigation = DeliveriesNavigation()
        navigation.open(other)
        XCTAssertTrue(navigation.restore(open, among: [other, open]))
        XCTAssertEqual(navigation.chosen, other)
    }

    func testAParcelThatLeavesTheListFromBesideItGivesWayToTheCardAfterIt() {
        let (a, b, c) = (UUID(), UUID(), UUID())
        let cards = [a, b, c]
        var navigation = DeliveriesNavigation()
        navigation.open(b)
        navigation.leave(b, cards: cards)
        XCTAssertEqual(navigation.shown, c)
        // Nobody chose the next one: a fold puts it back into the list, and no parcel view is counted.
        XCTAssertTrue(navigation.shownAutomatically)
        navigation.open(c)
        navigation.leave(c, cards: cards)
        XCTAssertEqual(navigation.shown, b, "the last card gives way to the one before it")
        // One brought back from the archive had no card: the first shows.
        let archived = UUID()
        navigation.open(archived)
        navigation.leave(archived, cards: cards)
        XCTAssertEqual(navigation.shown, a)
        navigation.open(a)
        navigation.leave(a, cards: [a])
        XCTAssertNil(navigation.shown, "the only card leaves nothing to show")
        // A page that is no longer the one shown changes nothing.
        navigation.open(a)
        navigation.leave(b, cards: cards)
        XCTAssertEqual(navigation.chosen, a)
    }

    func testBesideTheListAnArchiveThatShowsItsRowsCountsAsTheListsOwn() throws {
        let onTheWay = makeParcel()
        var older = makeParcel()
        older.archivedAt = "2026-08-09T12:00:00Z"
        var newer = makeParcel()
        newer.archivedAt = "2026-08-10T12:00:00Z"
        let parcels = [onTheWay, older, newer]
        let all = DeliveryListLayout(parcels: parcels, query: "", status: .all, carrier: nil, sort: .standard, featuresNext: true)
        let archive = try XCTUnwrap(all.sections.first { $0.kind == .archived }).parcels.map(\.id)
        XCTAssertEqual(Set(archive), [older.id, newer.id])
        // A closed shelf shows no row; an open one, or a filter, shows them after the cards.
        XCTAssertEqual(all.rows(archiveOpen: false), [onTheWay.id])
        XCTAssertEqual(all.rows(archiveOpen: true), [onTheWay.id] + archive)
        // The Archived filter shows rows and no card: the first row shows beside the list by itself.
        let archived = DeliveryListLayout(parcels: parcels, query: "", status: .archived, carrier: nil, sort: .standard, featuresNext: false)
        XCTAssertEqual(archived.cards, [])
        let rows = archived.rows(archiveOpen: true)
        XCTAssertEqual(Set(rows), [older.id, newer.id])
        var navigation = DeliveriesNavigation()
        navigation.settle(.sideBySide, cards: rows)
        XCTAssertEqual(navigation.shown, rows.first)
        XCTAssertTrue(navigation.shownAutomatically)
        // Leaving the filter, the first card takes its place.
        navigation.settle(.sideBySide, cards: all.rows(archiveOpen: false))
        XCTAssertEqual(navigation.shown, onTheWay.id)
    }

    func testTheArrowKeysGoThroughTheCardsBesideTheList() {
        let (a, b, c, archived) = (UUID(), UUID(), UUID(), UUID())
        let cards = [a, b, c]
        var navigation = DeliveriesNavigation()
        navigation.open(b)
        XCTAssertEqual(navigation.step(1, through: cards), c)
        // It opens, as a tap on its card does: it stays open through a fold, and comes back after a relaunch.
        XCTAssertEqual(navigation.chosen, c)
        XCTAssertEqual(navigation.step(-1, through: cards), b)
        XCTAssertEqual(navigation.step(-1, through: cards), a)
        XCTAssertEqual(navigation.chosen, a)
        // From the first card shown by itself, ↓ opens the second.
        navigation = DeliveriesNavigation()
        navigation.settle(.sideBySide, cards: cards)
        XCTAssertTrue(navigation.shownAutomatically)
        XCTAssertEqual(navigation.step(1, through: cards), b)
        XCTAssertEqual(navigation.chosen, b)
        navigation.open(a)
        // Past either end, the parcel shown stays.
        XCTAssertNil(navigation.step(-1, through: cards))
        XCTAssertEqual(navigation.chosen, a)
        navigation.open(c)
        XCTAssertNil(navigation.step(1, through: cards))
        XCTAssertEqual(navigation.chosen, c)
        // From a parcel with no card, or none, to the first card going down and the last going up.
        navigation.open(archived)
        XCTAssertEqual(navigation.step(1, through: cards), a)
        navigation.open(archived)
        XCTAssertEqual(navigation.step(-1, through: cards), c)
        navigation = DeliveriesNavigation()
        XCTAssertEqual(navigation.step(-1, through: cards), c)
        // No card, nowhere to go.
        navigation = DeliveriesNavigation()
        XCTAssertNil(navigation.step(1, through: []))
        XCTAssertNil(navigation.shown)
    }

    func testTheDeliveriesKeysActOnlyOnWhatIsInFront() {
        let (a, b) = (UUID(), UUID())
        var automatic = DeliveriesNavigation()
        automatic.settle(.sideBySide, cards: [a, b])
        var chosen = DeliveriesNavigation()
        chosen.open(a)
        func keys(
            free: Bool = true, searching: Bool = false, typing: Bool = false,
            _ arrangement: DeliveriesArrangement = .stacked,
            _ navigation: DeliveriesNavigation = DeliveriesNavigation(), cards: [UUID] = [a, b],
            hasParcels: Bool = true, canUndo: Bool = false
        ) -> Set<DeliveriesKey> {
            DeliveriesKey.available(free: free, searching: searching, typing: typing, arrangement: arrangement,
                                    navigation: navigation, cards: cards, hasParcels: hasParcels, canUndo: canUndo)
        }
        // The list by itself: Add and Find, and Undo while an archive's toast shows.
        XCTAssertEqual(keys(), [.add, .find])
        XCTAssertEqual(keys(canUndo: true), [.add, .find, .undo])
        XCTAssertEqual(keys(hasParcels: false), [.add])
        // A parcel open over the list, which has its own keys: the list's toast and search are under it.
        XCTAssertEqual(keys(.stacked, chosen, canUndo: true), [.add])
        // Beside a parcel, the arrows, and Return while it shows by itself.
        XCTAssertEqual(keys(.sideBySide, automatic), [.add, .find, .previous, .next, .open])
        XCTAssertEqual(keys(.sideBySide, chosen), [.add, .find, .previous, .next])
        XCTAssertEqual(keys(.sideBySide, chosen, cards: []), [.add, .find])
        // Typing in the search, the field keeps the keys it edits with; Escape closes the search, typing or not.
        XCTAssertEqual(keys(searching: true, typing: true, .sideBySide, automatic, canUndo: true),
                       [.add, .find, .closeSearch])
        XCTAssertEqual(keys(searching: true), [.add, .find, .closeSearch])
        // A parcel open over the list keeps Escape for going back, though the search under it is open.
        XCTAssertEqual(keys(searching: true, .stacked, chosen), [.add])
        // Another tab, or a sheet, an alert or a question over the deliveries or their parcel: none.
        XCTAssertEqual(keys(free: false, .sideBySide, automatic, canUndo: true), [])
    }

    func testOnlyAParcelSomeoneOpensAndTheListTheyGoBackToCountAsScreens() {
        let (a, b) = (UUID(), UUID())
        let list = DeliveriesNavigation()
        var opened = list
        opened.open(a)
        XCTAssertEqual(opened.screen(after: list), "parcel")
        XCTAssertNil(opened.screen(after: opened))
        XCTAssertEqual(list.screen(after: opened), "deliveries")
        var other = opened
        other.open(b)
        XCTAssertEqual(other.screen(after: opened), "parcel")
        // Shown by itself, beside the list.
        var automatic = list
        automatic.settle(.sideBySide, cards: [a, b])
        XCTAssertNil(automatic.screen(after: list))
        var chosen = automatic
        chosen.open(a)
        XCTAssertEqual(chosen.screen(after: automatic), "parcel")
        // After archiving, the next parcel shows by itself beside the list, which was there all along.
        var next = chosen
        next.leave(a, cards: [a, b])
        XCTAssertNil(next.screen(after: chosen))
        // Folded, it goes back into the list, which was in view already.
        var folded = next
        folded.settle(.stacked, cards: [b])
        XCTAssertNil(folded.screen(after: next))
    }
}

extension ParcelLogicTests {
    func testACardsMenuOffersWhatItsPageDoesAndOpensAndSharesTheParcelToo() {
        let parcel = makeParcel()
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: true), [
            [.open], [.rename, .share, .copyTrackingNumber, .changeCarrier], [.archive], [.delete],
        ])
        // The page has its own share button, and is open already.
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: false), [
            [.rename, .copyTrackingNumber, .changeCarrier], [.archive], [.delete],
        ])
        // An archived parcel is brought back rather than archived again.
        var archived = parcel
        archived.archivedAt = "2026-08-02T10:00:00Z"
        XCTAssertEqual(ParcelMenuItem.menu(for: archived, onCard: true)[2], [.restore])
        XCTAssertEqual(ParcelMenuItem.menu(for: archived, onCard: false)[1], [.restore])
    }

    // As src/components/ParcelDetail.shipment.test.tsx: the page's menu leads to the support of a carrier with a help page.
    @MainActor func testAParcelsPageMenuLeadsToItsCarriersSupportWhenItHasAHelpPage() {
        let parcel = makeParcel()
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: false, help: "DHL"), [
            [.rename, .copyTrackingNumber, .changeCarrier, .contactCarrier("DHL")], [.archive], [.delete],
        ])
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: false, reader: true, help: "DHL")[0].last, .contactCarrier("DHL"))
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let item = ParcelMenuItem.contactCarrier("DHL")
        XCTAssertEqual(localizer.text(item.titleKey, item.titleValues), "Contact DHL support")
        XCTAssertNil(item.shortcut)
    }

    // As ParcelMenuItem.menu on Android: while the question waits for the parcel's next update, the page's menu opens it
    // again, after the carrier's support and before Archive.
    @MainActor func testAParcelsPageMenuReportsAProblemWhileItsQuestionIsHeldBack() {
        let parcel = makeParcel()
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: false, help: "DHL", report: true), [
            [.rename, .copyTrackingNumber, .changeCarrier, .contactCarrier("DHL"), .reportProblem], [.archive], [.delete],
        ])
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: false, reader: true, report: true)[0].last, .reportProblem)
        XCTAssertFalse(ParcelMenuItem.menu(for: parcel, onCard: false).joined().contains(.reportProblem))
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        XCTAssertEqual(localizer.text(ParcelMenuItem.reportProblem.titleKey), "Report a problem")
        XCTAssertNil(ParcelMenuItem.reportProblem.shortcut)
    }

    func testAParcelsMenuShowsMailsKeysForCopyArchiveAndDeleteEachOnce() {
        XCTAssertEqual(ParcelMenuItem.copyTrackingNumber.shortcut, KeyboardShortcut("c", modifiers: [.command, .shift]))
        XCTAssertEqual(ParcelMenuItem.archive.shortcut, KeyboardShortcut("a", modifiers: [.command, .control]))
        XCTAssertEqual(ParcelMenuItem.restore.shortcut, ParcelMenuItem.archive.shortcut)
        XCTAssertEqual(ParcelMenuItem.delete.shortcut, KeyboardShortcut(.delete, modifiers: .command))
        var archived = makeParcel()
        archived.archivedAt = "2026-08-02T10:00:00Z"
        for parcel in [makeParcel(), archived] {
            for onCard in [true, false] {
                let items = ParcelMenuItem.menu(for: parcel, onCard: onCard).joined().filter { $0.shortcut != nil }
                XCTAssertEqual(items, [.copyTrackingNumber, parcel.isArchived ? .restore : .archive, .delete])
            }
        }
    }

    func testTheMenuBarsParcelMenuIsTheCardsWithoutOpenAndDimsTheSameItemsWithoutAParcel() {
        let parcel = makeParcel()
        XCTAssertEqual(ParcelMenu.items(for: parcel, reader: false), [
            [.rename, .share, .copyTrackingNumber, .changeCarrier], [.archive], [.delete],
        ])
        // Where the parcel takes a note, "Add a note" follows its name; the menu without a parcel shows it dimmed.
        XCTAssertEqual(ParcelMenu.items(for: parcel, reader: false, notes: true), [
            [.rename, .note(edit: false), .share, .copyTrackingNumber, .changeCarrier], [.archive], [.delete],
        ])
        XCTAssertEqual(ParcelMenu.placeholder, ParcelMenu.items(for: parcel, reader: false, notes: true))
        // Someone else's parcel, followed through its link: no carrier to change, nothing to copy the link hides.
        var hidden = parcel
        hidden.trackingNumber = ""
        XCTAssertEqual(ParcelMenu.items(for: hidden, reader: true), [[.rename], [.archive], [.delete]])
    }

    func testTheMenuBarListsMailsKeysOnceEachBesideTheParcelsOwn() {
        XCTAssertEqual(MenuKey.account, KeyboardShortcut(",", modifiers: .command))
        XCTAssertEqual(MenuKey.add, KeyboardShortcut("n", modifiers: .command))
        XCTAssertEqual(MenuKey.find, KeyboardShortcut("f", modifiers: .command))
        XCTAssertEqual(MenuKey.refresh, KeyboardShortcut("r", modifiers: .command))
        XCTAssertEqual((0..<3).map { MenuKey.tab($0).key.character }, ["1", "2", "3"])
        let keys = [MenuKey.account, MenuKey.add, MenuKey.find, MenuKey.refresh] + (0..<3).map(MenuKey.tab)
            + ParcelMenu.placeholder.joined().compactMap(\.shortcut)
        XCTAssertEqual(keys.count, 10)
        XCTAssertEqual(Set(keys.map { "\($0.key.character)\($0.modifiers.rawValue)" }).count, keys.count)
        // A phone has no menu bar: its screens' own keys answer, as before.
        if UIDevice.current.userInterfaceIdiom == .phone {
            XCTAssertFalse(MenuBar.shown)
        }
    }

    func testACopiedTrackingNumberIsTheOneItsCarriersSiteTakes() {
        XCTAssertEqual(TrackingNumberCopy.text("1Z999AA10123456784", carrier: .ups), "1Z999AA10123456784")
        // PostLogistics prints its references with a dash, and its site searches for them so.
        XCTAssertEqual(TrackingNumberCopy.text("19999980001", carrier: .postlogistics), "19999980-001")
    }

    func testTextDroppedOnTheDeliveriesOpensAddOnlyWhenItHoldsATrackingOrOrderNumberOrAShopLink() {
        let catalog = CarrierCatalog(cacheURL: nil)
        XCTAssertEqual(FirstParcelRequest.drop([" 1Z999AA10123456784\n"], catalog: catalog), .paste("1Z999AA10123456784"))
        let message = "Your order has shipped: 1Z999AA10123456784"
        XCTAssertEqual(FirstParcelRequest.drop([message], catalog: catalog), .paste(message))
        // A link and the words that came with it are read together, each once, one to a line, as the share extension reads them.
        let link = "https://www.ups.com/track?tracknum=1Z999AA10123456784"
        XCTAssertEqual(FirstParcelRequest.drop([link, "Track your parcel", link], catalog: catalog),
                       .paste("\(link)\nTrack your parcel"))
        // An order number opens Add, which says where to find the tracking number.
        let order = "Order #302-4571983-2294617 is confirmed"
        XCTAssertEqual(FirstParcelRequest.drop([order], catalog: catalog), .paste(order))
        // So does a message's one number whose shape proves no carrier: Add asks the carriers.
        let uncertain = "Your order has shipped!\nTrack it with DHL: 1234567899"
        XCTAssertEqual(FirstParcelRequest.drop([uncertain], catalog: catalog), .paste(uncertain))
        // So does a shop's tracking-page link, which Add reads.
        let shopLink = "https://hm.delivery-status.com/pl/?orderNo=9900000000001"
        XCTAssertEqual(FirstParcelRequest.drop([shopLink], catalog: catalog), .paste(shopLink))
        XCTAssertNil(FirstParcelRequest.drop(["https://hm.delivery-status.com.example.test/pl/"], catalog: catalog))
        // Nothing to track: the drop is refused, and Add stays closed.
        XCTAssertNil(FirstParcelRequest.drop([], catalog: catalog))
        XCTAssertNil(FirstParcelRequest.drop([" ", "\n"], catalog: catalog))
        XCTAssertNil(FirstParcelRequest.drop(["Your shipment arrives Monday"], catalog: catalog))
        // No more than Add takes in from a paste.
        let long = "Your order has shipped: 1Z999AA10123456784. " + String(repeating: "More news follows. ", count: 200)
        guard case .paste(let text)? = FirstParcelRequest.drop([long], catalog: catalog) else {
            return XCTFail("a long message with a number is refused")
        }
        XCTAssertEqual(text.count, FirstParcelRequest.pasteLimit)
    }
}

extension ParcelLogicTests {
    /// 1.1.20 closed on opening any parcel on an iPhone: its page's type nested so deep that resolving it overflowed the
    /// 1 MB stack an iPhone gives its main thread, which the simulator's 8 MB hid. On the simulator the app is linked with
    /// an iPhone's stack, so these tests, which draw every page below, open them as a phone does.
    @MainActor func testTheAppRunsOnAnIPhonesMainThreadStackOnTheSimulator() {
        XCTAssertTrue(Thread.isMainThread)
        XCTAssertLessThanOrEqual(pthread_get_stacksize_np(pthread_self()), 1 << 20)
    }

    /// The deliveries' screens drawn in a window at the widths a phone, an iPad's columns, its narrow windows and its
    /// whole screen give them, at regular type in light and at large type in dark, each picture kept with the test's
    /// results.
    @MainActor func testTheDeliveriesScreensDrawInEveryWidthTheyAreGiven() async throws {
        try await draw(.en, named: "list", in: [CGSize(width: 320, height: 700), CGSize(width: 380, height: 800)]) { _ in
            ParcelListView(selection: .constant(0))
        }
        try await draw(.de, named: "list", in: [CGSize(width: 330, height: 700)]) { _ in
            ParcelListView(selection: .constant(0))
        }
        try await draw(.en, named: "detail", in: [CGSize(width: 390, height: 844), CGSize(width: 640, height: 900)]) { store in
            DetailPage(parcelID: try XCTUnwrap(store.parcels.first(where: \.isActive)).id)
        }
        // Beside the list, the parcel waiting at its pickup point, the fullest page: one column upright on a 13-inch
        // iPad, two on its side and on an 11-inch one.
        try await draw(.en, named: "detail-beside", in: [CGSize(width: 652, height: 1000), CGSize(width: 800, height: 800),
                                                          CGSize(width: 996, height: 1000)]) { store in
            DetailPage(parcelID: try XCTUnwrap(store.parcels.first { $0.currentStage == .readyForPickup }).id, besideList: true)
        }
        try await draw(.de, named: "detail-beside", in: [CGSize(width: 800, height: 800)]) { store in
            DetailPage(parcelID: try XCTUnwrap(store.parcels.first { $0.currentStage == .readyForPickup }).id, besideList: true)
        }
        // Its pickup point's buttons in German, whose "Copy address" is the longest, on a phone.
        try await draw(.de, named: "detail-pickup", in: [CGSize(width: 390, height: 844)]) { store in
            DetailPage(parcelID: try XCTUnwrap(store.parcels.first { $0.currentStage == .readyForPickup }).id)
        }
        // Two pages on an iPad upright, 11-inch and 13-inch; one on a phone on its side.
        try await draw(.en, named: "passport", in: [CGSize(width: 820, height: 1180), CGSize(width: 1032, height: 1376)]) { _ in
            PassportView()
        }
        try await draw(.en, named: "passport-phone", in: [CGSize(width: 956, height: 440)]) { _ in
            PassportView().environment(\.verticalSizeClass, .compact)
        }
        try await draw(.en, named: "first-open", in: [CGSize(width: 466, height: 678), CGSize(width: 678, height: 466),
                                                      CGSize(width: 1032, height: 1376), CGSize(width: 1376, height: 1032)]) { _ in
            FirstOpenView(covered: false) { _ in }
        }
    }

    /// The welcome screen at the largest text size, on the smallest iPhone the app runs on (an iPhone SE), a 6.1-inch
    /// one and an 11-inch iPad either way up: the picture grows, so the masthead, the route and the parcel's name
    /// keep apart and the screen scrolls. Each is drawn once its map has landed, before the next scan comes in.
    @MainActor func testTheWelcomeScreenMakesRoomForTheLargestText() async throws {
        try await draw(.en, named: "first-open-largest", in: [CGSize(width: 375, height: 667), CGSize(width: 390, height: 844),
                                                              CGSize(width: 820, height: 1180), CGSize(width: 1180, height: 820)],
                       largeType: .accessibility5, settle: .seconds(2)) { _ in
            FirstOpenView(covered: false) { _ in }
        }
    }

    /// A guest's first open offers Add's other ways under Paste and track, as Add does: VoiceOver finds "or let Peek add
    /// them", Emails and ChatGPT after Paste and track and before the picture, on an iPhone, the smallest one, the largest
    /// one, one on its side and an iPad either way up.
    @MainActor func testAGuestsFirstOpenOffersAddsOtherWaysUnderPasteAndTrack() async throws {
        let restore = try turnOnAccessibility()
        defer { restore() }
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        let suite = "first-open-ways-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let configuration = AppConfiguration(mode: .api, apiBaseURL: URL(string: "https://render.test")!,
                                             supabaseURL: URL(string: "https://render.test"), supabasePublishableKey: "render",
                                             googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
                                             appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: MemorySessionPersistence())
        await session.bootstrap()
        XCTAssertTrue(session.isGuest)
        let store = ParcelStore(configuration: configuration, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        let links = ParcelLinkStore(defaults: defaults, configuration: configuration)
        let order = [localizer.text("landing.pasteAndTrack"), localizer.text("add.ways.title"), localizer.text("add.ways.emails"),
                     localizer.text("add.ways.chatgpt"), localizer.text("landing.pip.open")]
        for size in [CGSize(width: 390, height: 844), CGSize(width: 375, height: 667), CGSize(width: 440, height: 956),
                     CGSize(width: 844, height: 390), CGSize(width: 1032, height: 1376), CGSize(width: 1376, height: 1032)] {
            let host = UIHostingController(rootView: FirstOpenView(covered: false) { _ in }
                .environmentObject(session)
                .environmentObject(store)
                .environmentObject(localizer)
                .environmentObject(links)
                .environment(\.locale, AppLanguage.en.locale))
            let window = UIWindow(windowScene: scene)
            let container = UIViewController()
            window.rootViewController = container
            container.addChild(host)
            host.view.frame = CGRect(origin: .zero, size: size)
            container.view.addSubview(host.view)
            host.didMove(toParent: container)
            window.isHidden = false
            defer { window.isHidden = true }
            let label = "first-open-ways-\(Int(size.width))x\(Int(size.height))"
            var heard: [String] = []
            for _ in 0..<40 {
                try await Task.sleep(for: .milliseconds(250))
                heard = accessibilityLabels(host.view)
                if order.allSatisfy(heard.contains) { break }
            }
            let at = order.compactMap { heard.firstIndex(of: $0) }
            XCTAssertEqual(at.count, order.count, "\(label): \(heard)")
            XCTAssertEqual(at, at.sorted(), "\(label): \(heard)")
            XCTAssertLessThanOrEqual(host.sizeThatFits(in: size).width, size.width + 0.5, label)
            let image = UIGraphicsImageRenderer(size: size).image { _ in
                host.view.drawHierarchy(in: host.view.bounds, afterScreenUpdates: true)
            }
            let attachment = XCTAttachment(image: image)
            attachment.name = label
            attachment.lifetime = .keepAlways
            add(attachment)
        }
    }

    /// VoiceOver reads the first open from its masthead: the app's name, Settings and Sign in, the question and the ways
    /// to answer it, then the picture, though it starts at the window's top, and the carriers last. That holds on an
    /// iPhone, the smallest one, one on its side, an iPad either way up and a Mac's window, with a server and in the demo.
    /// The carriers' lane rolls by without moving or changing anything VoiceOver finds.
    @MainActor func testVoiceOverReadsTheFirstOpenFromItsMasthead() async throws {
        let restore = try turnOnAccessibility()
        defer { restore() }
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        for mode in [AppConfiguration.Mode.api, .demo] {
            let suite = "first-open-reading-\(UUID().uuidString)"
            let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
            defer { defaults.removePersistentDomain(forName: suite) }
            let configuration = AppConfiguration(mode: mode, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil,
                                                 supabasePublishableKey: "", googleAuthEnabled: false, appleAuthEnabled: false,
                                                 emailOTPEnabled: false, appGroupIdentifier: "render.test")
            let session = SessionStore(configuration: configuration, defaults: defaults, persistence: MemorySessionPersistence())
            let store = ParcelStore(configuration: configuration, session: session, localizer: localizer,
                                    device: DeviceParcels(client: nil, storage: RenderTestStorage()))
            let links = ParcelLinkStore(defaults: defaults, configuration: configuration)
            let answer = localizer.text(mode == .api ? "landing.pasteAndTrack" : "welcome.demo")
            for size in [CGSize(width: 390, height: 844), CGSize(width: 375, height: 667), CGSize(width: 844, height: 390),
                         CGSize(width: 1032, height: 1376), CGSize(width: 1376, height: 1032)] {
                let host = UIHostingController(rootView: FirstOpenView(covered: false) { _ in }
                    .environmentObject(session)
                    .environmentObject(store)
                    .environmentObject(localizer)
                    .environmentObject(links)
                    .environment(\.locale, AppLanguage.en.locale))
                let window = UIWindow(windowScene: scene)
                let container = UIViewController()
                window.rootViewController = container
                container.addChild(host)
                host.view.frame = CGRect(origin: .zero, size: size)
                container.view.addSubview(host.view)
                host.didMove(toParent: container)
                window.isHidden = false
                defer { window.isHidden = true }
                let label = "\(mode)-\(Int(size.width))x\(Int(size.height))"
                let picture = localizer.text("landing.pip.open")
                let order = [localizer.text("settings.title"), localizer.text("arrival.signInTitle"), localizer.text("peek.title"),
                             answer, picture]
                // What VoiceOver finds, in order and where: read once the screen has come in and stands still, which
                // takes a slow machine a few seconds.
                let found = { self.accessibilityElements(host.view).map { "\($0.accessibilityLabel ?? "") \($0.accessibilityFrame)" } }
                var settled: [String] = []
                for _ in 0..<40 {
                    try await Task.sleep(for: .milliseconds(250))
                    let now = found()
                    if now == settled, order.allSatisfy({ word in now.contains { $0.hasPrefix(word + " (") } }) { break }
                    settled = now
                }
                let heard = accessibilityLabels(host.view)
                let at = order.map { word in heard.firstIndex(of: word) }
                XCTAssertEqual(at.compactMap { $0 }.count, order.count, "\(label): \(heard)")
                XCTAssertEqual(at.compactMap { $0 }, at.compactMap { $0 }.sorted(), "\(label): \(heard)")
                // Only the app's name comes before Settings.
                XCTAssertEqual(at.first.flatMap { $0 }, 1, "\(label): \(heard)")
                XCTAssertEqual(heard.first?.hasPrefix(localizer.text("app.title")), true, "\(label): \(heard)")
                // The carriers, where they show, come last.
                if let ribbon = heard.firstIndex(where: { $0.hasPrefix("Works with") }) {
                    XCTAssertEqual(ribbon, heard.count - 1, "\(label): \(heard)")
                }
                // What VoiceOver finds stands still: the same words in the same places.
                try await Task.sleep(for: .milliseconds(600))
                XCTAssertEqual(found(), settled, label)
            }
        }
        // The fleet rolling on its own: VoiceOver finds its caption alone, read as the first five carriers, where it
        // stands, and nothing of the lane moving under it.
        let host = UIHostingController(rootView: CarrierFleet(rolling: true).environmentObject(localizer).frame(width: 390))
        let window = UIWindow(windowScene: scene)
        window.rootViewController = host
        host.view.frame = CGRect(x: 0, y: 0, width: 390, height: 120)
        window.isHidden = false
        defer { window.isHidden = true }
        let fleet = { self.accessibilityElements(host.view).map { "\($0.accessibilityLabel ?? "") \($0.accessibilityFrame)" } }
        var rolled: [String] = []
        for _ in 0..<20 where rolled.isEmpty {
            try await Task.sleep(for: .milliseconds(250))
            rolled = fleet()
        }
        XCTAssertEqual(rolled.count, 1, "\(rolled)")
        XCTAssertEqual(rolled.first?.hasPrefix("Works with Swiss Post, DHL, UPS, DPD Switzerland, GLS and thousands more carriers ("), true, "\(rolled)")
        let frame = try XCTUnwrap(accessibilityElements(host.view).first).accessibilityFrame
        XCTAssertTrue(window.bounds.contains(frame), "\(frame)")
        try await Task.sleep(for: .milliseconds(600))
        XCTAssertEqual(fleet(), rolled)
    }

    /// An iPad's first open leaves room on the main thread's stack. As one large view it took nearly all of it in a debug
    /// build, whose tests then ended without a word: a new part of the screen is a view of its own.
    @MainActor func testTheFirstOpenLeavesRoomOnTheStack() async throws {
        let localizer = Localizer()
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        let suite = "first-open-stack-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let configuration = AppConfiguration(mode: .api, apiBaseURL: URL(string: "https://render.test")!,
                                             supabaseURL: URL(string: "https://render.test"), supabasePublishableKey: "render",
                                             googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
                                             appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: MemorySessionPersistence())
        await session.bootstrap()
        XCTAssertTrue(session.isGuest)
        let host = UIHostingController(rootView: FirstOpenView(covered: false) { _ in }
            .environmentObject(session)
            .environmentObject(ParcelStore(configuration: configuration, session: session, localizer: localizer,
                                           device: DeviceParcels(client: nil, storage: RenderTestStorage())))
            .environmentObject(localizer)
            .environmentObject(ParcelLinkStore(defaults: defaults, configuration: configuration)))
        let window = UIWindow(windowScene: scene)
        let container = UIViewController()
        window.rootViewController = container
        container.addChild(host)
        host.view.frame = CGRect(x: 0, y: 0, width: 1032, height: 1376)
        container.view.addSubview(host.view)
        host.didMove(toParent: container)
        window.isHidden = false
        defer { window.isHidden = true }
        let depth = mainStackDepth { host.view.layoutIfNeeded() }
        // It draws, and in less than 900 of the thread's 1,024 KB.
        XCTAssertGreaterThan(depth, 200 * 1024)
        XCTAssertLessThan(depth, 900 * 1024)
    }

    func testTheWelcomePictureGrowsByWhatItsWordsOutgrow() {
        // At the usual text size it keeps the height the screen leaves it, and the route its place.
        let usual = FirstOpenHeroLayout(fits: 446, top: 62, masthead: 44, caption: 108)
        XCTAssertEqual([usual.height, usual.routeTop, usual.routeBottom, usual.floor], [446, 174, 128, 328])
        let small = FirstOpenHeroLayout(fits: 300, top: 20, masthead: 44, caption: 108)
        XCTAssertEqual([small.height, small.routeTop, small.routeBottom, small.floor], [300, 132, 128, 182])
        // At the largest, on an iPhone SE, the masthead stands taller and the name and status take several lines.
        let largest = FirstOpenHeroLayout(fits: 300, top: 20, masthead: 64, caption: 420)
        XCTAssertGreaterThanOrEqual(largest.routeTop, 20 + 10 + 64 + 12 + 26, "the masthead and its alert end over the route")
        XCTAssertGreaterThanOrEqual(largest.routeBottom, 420, "the route ends over the name")
        XCTAssertLessThanOrEqual(largest.floor, largest.height - 420, "Pip stays over the name")
        XCTAssertEqual(largest.ceiling, 20 + 10 + 64 + 12 + 26, "Pip stays under the masthead and its alert")
        XCTAssertEqual(usual.ceiling, 62 + 10 + 44 + 12 + 26)
        XCTAssertEqual(largest.height - largest.routeTop - largest.routeBottom, 144, "the route keeps 144 points at least")
        // A taller phone's route keeps the room it has at the usual size.
        let tall = FirstOpenHeroLayout(fits: 446, top: 62, masthead: 64, caption: 420)
        XCTAssertEqual(tall.height - tall.routeTop - tall.routeBottom, usual.height - usual.routeTop - usual.routeBottom)
        // Beside a fold, the fold sets its height.
        XCTAssertEqual(FirstOpenHeroLayout(fits: 300, top: 20, masthead: 64, caption: 420, grows: false).height, 300)
    }

    /// Draws a screen over the demo's parcels in a window of each size, and checks it asks for no more width than it has.
    /// Each is drawn at the usual text size in light and at `largeType` in dark, `settle` after it opens.
    @MainActor private func draw<Content: View>(
        _ language: AppLanguage,
        named name: String,
        in sizes: [CGSize],
        largeType largeSize: DynamicTypeSize = .accessibility3,
        settle: Duration = .milliseconds(400),
        @ViewBuilder content: (ParcelStore) throws -> Content
    ) async throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = language
        let suite = "render-tests-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        session.enterDemo()
        let links = ParcelLinkStore(defaults: defaults, configuration: demo)
        // The passport reads the demo's parcels as they come in.
        let news = PassportNews(defaults: defaults)
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        for size in sizes {
            for largeType in [false, true] {
                let host = UIHostingController(rootView: try content(store)
                    .environmentObject(session)
                    .environmentObject(store)
                    .environmentObject(localizer)
                    .environmentObject(FriendInvitationStore(defaults: defaults))
                    .environmentObject(FriendsActivityStore())
                    .environmentObject(links)
                    .environmentObject(news)
                    .onReceive(store.$parcels) { news.update(parcels: $0, scope: "demo", loaded: true) }
                    .environment(\.locale, language.locale)
                    .environment(\.dynamicTypeSize, largeType ? largeSize : .large))
                host.overrideUserInterfaceStyle = largeType ? .dark : .light
                // The window takes the simulator's shape: the screen is a view of the size asked for inside it.
                let window = UIWindow(windowScene: scene)
                let container = UIViewController()
                window.rootViewController = container
                container.addChild(host)
                host.view.frame = CGRect(origin: .zero, size: size)
                container.view.addSubview(host.view)
                host.didMove(toParent: container)
                window.isHidden = false
                defer { window.isHidden = true }
                try await Task.sleep(for: settle)
                let label = "\(name)-\(Int(size.width))x\(Int(size.height))-\(language.rawValue)-\(largeType ? "large-dark" : "regular-light")"
                XCTAssertLessThanOrEqual(host.sizeThatFits(in: size).width, size.width + 0.5, label)
                let image = UIGraphicsImageRenderer(size: size).image { _ in
                    host.view.drawHierarchy(in: host.view.bounds, afterScreenUpdates: true)
                }
                let attachment = XCTAttachment(image: image)
                attachment.name = label
                attachment.lifetime = .keepAlways
                add(attachment)
            }
        }
    }
}

extension ParcelLogicTests {
    /// The demo's vinyl carries the steps its carrier wrote ahead apart from its scans: none of them moves the parcel
    /// on, dates it or counts as an update.
    func testTheDemosPlannedStepsStayApartFromItsScans() throws {
        let now = DateParser.date("2026-09-09T12:00:00Z")!
        let vinyl = try XCTUnwrap(DemoRepository.seed(now: now).first { $0.label == Self.vinyl })
        XCTAssertEqual(vinyl.carrier, .ups)
        XCTAssertEqual(vinyl.trackingEvents.map(\.stage), [.registered, .accepted, .inTransit])
        let planned = try XCTUnwrap(vinyl.plannedEvents)
        XCTAssertEqual(planned.map(\.description), ["Customs cleared", "Arrived at the local delivery centre", "Out for delivery", "Delivered"])
        XCTAssertEqual(planned.map(\.stage), [.customs, .inTransit, .outForDelivery, .delivered])
        XCTAssertEqual(planned.map(\.location), ["Basel, Switzerland", "Zürich, Switzerland", nil, nil])
        // A negative `hoursAgo` is still to come, as every planned step the demo shows.
        XCTAssertEqual(planned.compactMap { DateParser.date($0.occurredAt) },
                       [2.0, 10, 20, 24].map { now.addingTimeInterval($0 * 3_600) })
        XCTAssertEqual(vinyl.currentStage, .inTransit)
        XCTAssertFalse(vinyl.isDelivered)
        XCTAssertNil(vinyl.expectedDelivery)
        XCTAssertEqual(vinyl.journalEntries.count, 3)
        XCTAssertTrue(DemoRepository.seed(now: now).filter { $0.label != Self.vinyl }.allSatisfy { $0.plannedEvents == nil })
    }

    private static let vinyl = "Kind of Blue · vinyl 🎷"

    func testTheDemoTranslatesItsPlannedStepsAndARefreshDropsTheOnesItsScansOvertake() throws {
        let suite = "demo-planned-tests-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        var language = AppLanguage.en
        let repo = DemoRepository(defaults: defaults, language: { language })
        let vinyl = try XCTUnwrap(repo.list().first { $0.label == Self.vinyl })

        language = .fr
        let french = try XCTUnwrap(repo.list().first { $0.id == vinyl.id })
        XCTAssertEqual(french.plannedEvents?.map(\.description), [
            "Dédouané", "Arrivé au centre de distribution local", "En cours de livraison", "Livré",
        ])
        XCTAssertEqual(french.plannedEvents?.map(\.occurredAt), vinyl.plannedEvents?.map(\.occurredAt))
        language = .en
        XCTAssertEqual(try XCTUnwrap(repo.list().first { $0.id == vinyl.id }).plannedEvents, vinyl.plannedEvents)

        // Out for delivery for real: a later step of an earlier stage goes. Customs tells where a parcel is, not how far
        // it has come, so its step stays while its time is ahead.
        let out = try repo.refresh(id: vinyl.id)
        XCTAssertEqual(out.currentStage, .outForDelivery)
        XCTAssertEqual(out.plannedEvents?.map(\.description), ["Customs cleared", "Out for delivery", "Delivered"])
        // Delivered, nothing is planned any more.
        let delivered = try repo.refresh(id: vinyl.id)
        XCTAssertEqual(delivered.currentStage, .delivered)
        XCTAssertNil(delivered.plannedEvents)
        XCTAssertNil(try XCTUnwrap(repo.list().first { $0.id == vinyl.id }).plannedEvents)
    }

    func testAPlannedStepStaysUntilAScanIsAsLateOrHasComeFurther() {
        let id = UUID()
        func step(_ stage: TrackingStage, _ occurredAt: String) -> PlannedTrackingEvent {
            PlannedTrackingEvent(description: "\(stage.rawValue) planned", stage: stage, occurredAt: occurredAt)
        }
        var parcel = makeParcel(id: id, events: [
            event(id, .accepted, "2026-09-01T10:00:00Z"), event(id, .outForDelivery, "2026-09-03T08:00:00Z"),
        ])
        parcel.plannedEvents = [
            step(.inTransit, "2026-09-02T10:00:00Z"),
            step(.inTransit, "2026-09-03T09:00:00Z"),
            step(.customs, "2026-09-03T08:00:00Z"),
            step(.customs, "2026-09-03T10:00:00Z"),
            step(.exception, "2026-09-03T11:00:00Z"),
            step(.outForDelivery, "2026-09-03T12:00:00Z"),
            step(.delivered, "2026-09-03T15:00:00Z"),
        ]
        // Dated before the newest scan, or as late, it is overtaken; so is a step behind the furthest stage scanned. A
        // step outside the stages' order is never behind.
        XCTAssertEqual(DemoRepository.stillPlanned(parcel).plannedEvents?.map(\.occurredAt), [
            "2026-09-03T10:00:00Z", "2026-09-03T11:00:00Z", "2026-09-03T12:00:00Z", "2026-09-03T15:00:00Z",
        ])
        XCTAssertEqual(DemoRepository.stillPlanned(makeParcel(id: id, events: parcel.trackingEvents)), makeParcel(id: id, events: parcel.trackingEvents))
        for ending in [TrackingStage.delivered, .returned] {
            var ended = parcel
            ended.trackingEvents.insert(event(id, ending, "2026-09-02T09:00:00Z"), at: 1)
            XCTAssertNil(DemoRepository.stillPlanned(ended).plannedEvents, "\(ending)")
        }
        // None left: none planned.
        var overtaken = parcel
        overtaken.trackingEvents.append(event(id, .outForDelivery, "2026-09-04T08:00:00Z"))
        XCTAssertNil(DemoRepository.stillPlanned(overtaken).plannedEvents)
    }

    func testAPlannedStepShowsOnlyWhileItsTimeIsAhead() throws {
        func step(_ occurredAt: String, day: String? = nil) -> PlannedTrackingEvent {
            PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: occurredAt, day: day)
        }
        let now = try XCTUnwrap(DateParser.date("2026-11-04T10:00:00Z"))
        XCTAssertTrue(step("2026-11-04T10:01:00Z").isAhead(of: now))
        // The carrier's pre-written "Delivered" whose time has come is no longer planned.
        XCTAssertFalse(step("2026-11-04T10:00:00Z").isAhead(of: now))
        XCTAssertFalse(step("2026-11-04T07:00:00Z").isAhead(of: now))
        // A step dated by its day alone stands through that day, from its start in the carrier's zone.
        XCTAssertTrue(step("2026-11-03T16:00:00Z", day: "2026-11-04").isAhead(of: now))
        XCTAssertFalse(step("2026-11-02T16:00:00Z", day: "2026-11-03").isAhead(of: now))
        XCTAssertFalse(step("not a date").isAhead(of: now))
    }

    func testAPlannedStepSaysWhenItStopsBeingAheadSoAnOpenJournalCanDropIt() throws {
        func step(_ occurredAt: String, day: String? = nil) -> PlannedTrackingEvent {
            PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: occurredAt, day: day)
        }
        let timed = step("2026-11-04T10:00:00Z")
        let until = try XCTUnwrap(timed.aheadUntil)
        XCTAssertEqual(until, DateParser.date("2026-11-04T10:00:00Z"))
        XCTAssertTrue(timed.isAhead(of: until.addingTimeInterval(-1)))
        XCTAssertFalse(timed.isAhead(of: until))
        let daily = step("2026-11-03T23:00:00Z", day: "2026-11-04")
        let end = try XCTUnwrap(daily.aheadUntil)
        XCTAssertEqual(end, DateParser.date("2026-11-04T23:00:00Z"))
        XCTAssertTrue(daily.isAhead(of: end.addingTimeInterval(-1)))
        XCTAssertFalse(daily.isAhead(of: end))
        XCTAssertNil(step("not a date").aheadUntil)
    }

    func testADayOnlyStepEndsAtTheCarriersNextMidnightWhenTheClocksChange() throws {
        // 28 March 2027 lasts 23 hours in Zurich: it starts at 23:00 UTC the day before and ends at 22:00 UTC.
        func step(day: String, from start: String, until end: String?) -> PlannedTrackingEvent {
            PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: start, expiresAt: end, day: day)
        }
        let short = step(day: "2027-03-28", from: "2027-03-27T23:00:00Z", until: "2027-03-28T22:00:00Z")
        XCTAssertTrue(short.isAhead(of: try XCTUnwrap(DateParser.date("2027-03-28T21:30:00Z"))))
        XCTAssertFalse(short.isAhead(of: try XCTUnwrap(DateParser.date("2027-03-28T22:30:00Z"))))
        XCTAssertEqual(short.aheadUntil, DateParser.date("2027-03-28T22:00:00Z"))
        // 31 October 2027 lasts 25 hours there.
        let long = step(day: "2027-10-31", from: "2027-10-30T22:00:00Z", until: "2027-10-31T23:00:00Z")
        XCTAssertTrue(long.isAhead(of: try XCTUnwrap(DateParser.date("2027-10-31T22:30:00Z"))))
        // A step cached before the server said when it ends stands for a day, as before.
        let cached = step(day: "2027-03-28", from: "2027-03-27T23:00:00Z", until: nil)
        XCTAssertEqual(cached.aheadUntil, DateParser.date("2027-03-28T23:00:00Z"))
    }

    @MainActor
    func testAPlannedStepReadsItsDayAsTheJournalDoesAndItsTimeWhenItHasOne() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        let calendar = Calendar.current
        let now = try XCTUnwrap(calendar.date(from: DateComponents(year: 2026, month: 11, day: 4, hour: 12)))
        func at(month: Int, day: Int, year: Int = 2026) throws -> String {
            DateParser.isoString(try XCTUnwrap(calendar.date(from: DateComponents(year: year, month: month, day: day, hour: 7, minute: 54))))
        }
        func step(_ occurredAt: String, day: String? = nil) -> PlannedTrackingEvent {
            PlannedTrackingEvent(description: "Planned", stage: .inTransit, occurredAt: occurredAt, day: day)
        }
        localizer.language = .en
        XCTAssertEqual(localizer.plannedDate(step(try at(month: 11, day: 4)), now: now), "today, 07:54")
        XCTAssertEqual(localizer.plannedDate(step(try at(month: 11, day: 5)), now: now), "tomorrow, 07:54")
        XCTAssertEqual(localizer.plannedDate(step(try at(month: 11, day: 3)), now: now), "yesterday, 07:54")
        XCTAssertEqual(localizer.plannedDate(step(try at(month: 11, day: 6)), now: now), "Fri 6 Nov, 07:54")
        XCTAssertEqual(localizer.plannedDate(step(try at(month: 1, day: 8, year: 2027)), now: now), "Fri 8 Jan 2027, 07:54")
        // Its year only more than 31 days off: a step early in January read late in December has none.
        let lateDecember = try XCTUnwrap(calendar.date(from: DateComponents(year: 2026, month: 12, day: 28, hour: 12)))
        XCTAssertEqual(localizer.plannedDate(step(try at(month: 1, day: 8, year: 2027)), now: lateDecember), "Fri 8 Jan, 07:54")
        // A step the carrier dated by its day alone has no time.
        XCTAssertEqual(localizer.plannedDate(step(try at(month: 11, day: 6), day: "2026-11-06"), now: now), "Fri 6 Nov")
        XCTAssertEqual(localizer.plannedDate(step(try at(month: 11, day: 5), day: "2026-11-05"), now: now), "tomorrow")
        XCTAssertEqual(localizer.plannedDate(step("not a date"), now: now), "")
        localizer.language = .zh
        XCTAssertEqual(localizer.plannedDate(step(try at(month: 11, day: 5)), now: now), "明天 07:54")
    }

    func testALinkCarriesThePlannedStepsItShows() throws {
        let now = DateParser.date("2026-09-09T12:00:00Z")!
        let vinyl = try XCTUnwrap(DemoRepository.seed(now: now).first { $0.label == Self.vinyl })
        let package = PublicPackage(
            id: vinyl.id, trackingNumber: vinyl.trackingNumber, label: "", carrier: vinyl.carrier, createdAt: vinyl.createdAt,
            syncStatus: .ok, carrierData: PublicPackageCarrierData(), notificationsMuted: false,
            trackingEvents: vinyl.trackingEvents, plannedEvents: vinyl.plannedEvents
        )
        XCTAssertEqual(Parcel(shared: package).plannedEvents, vinyl.plannedEvents)
        XCTAssertEqual(Parcel(shared: package).trackingEvents, vinyl.trackingEvents)
    }

    func testALinkCarriesTheStepsItsCarrierWroteAheadApartFromItsScans() throws {
        let now = DateParser.date("2026-09-09T12:00:00Z")!
        let vinyl = try XCTUnwrap(DemoRepository.seed(now: now).first { $0.label == Self.vinyl })
        let written = [PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: "2026-09-08T07:00:00Z")]
        let package = PublicPackage(
            id: vinyl.id, trackingNumber: vinyl.trackingNumber, label: "", carrier: .gzyl, createdAt: vinyl.createdAt,
            syncStatus: .ok, carrierData: PublicPackageCarrierData(), notificationsMuted: false,
            trackingEvents: [], writtenAheadBy: .gzyl, writtenAheadEvents: written
        )
        let parcel = Parcel(shared: package)
        XCTAssertEqual(parcel.writtenAheadEvents, written)
        XCTAssertNil(parcel.plannedEvents)
        XCTAssertTrue(parcel.trackingEvents.isEmpty)
        XCTAssertNotEqual(parcel.currentStage, .delivered)
        XCTAssertEqual(parcel.predictedLine(now: now), .steps(written))
    }

    /// The journal of the demo's vinyl, its planned steps folded behind the line that says they're only predictions, at
    /// regular type in light and at large type in dark, each picture kept with the test's results.
    @MainActor func testTheJournalFoldsThePlannedStepsBehindOneLine() async throws {
        try await draw(.en, named: "journal-predicted", in: [CGSize(width: 390, height: 1000)]) { store in
            let vinyl = try XCTUnwrap(store.parcels.first { $0.label == Self.vinyl })
            ScrollView { ParcelJournal(parcel: vinyl, tint: .orange).padding(16) }
        }
    }

    /// The line starts closed: a journal with steps behind it stands about as tall as one with the line alone, which
    /// stands taller than one with no line at all.
    @MainActor func testThePredictionsLineStartsClosed() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let id = UUID()
        let now = Date()
        let iso = { (hours: Double) in DateParser.isoString(now.addingTimeInterval(hours * 3_600)) }
        // Scanned after the steps written in advance: none goes past the scans, and they stay folded.
        let scan = TrackingEvent(id: UUID(), packageID: id, stage: .accepted, description: "Picked up", location: "Shenzhen, China",
                                 occurredAt: iso(-20))
        func height(_ parcel: Parcel) -> CGFloat {
            let host = UIHostingController(rootView: ParcelJournal(parcel: parcel, tint: .orange).environmentObject(localizer))
            return host.sizeThatFits(in: CGSize(width: 390, height: CGFloat.greatestFiniteMagnitude)).height
        }
        let plain = makeParcel(id: id, events: [scan])
        var alone = plain
        alone.writtenAheadBy = .gzyl
        var folded = alone
        folded.plannedEvents = [PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: iso(50))]
        folded.writtenAheadEvents = [
            PlannedTrackingEvent(description: "Departed the origin facility", stage: .inTransit, location: "Guangzhou, China", occurredAt: iso(-150)),
            PlannedTrackingEvent(description: "Customs cleared", stage: .customs, occurredAt: iso(-30)),
        ]
        XCTAssertEqual(alone.predictedLine(now: now), .note)
        XCTAssertNotNil(folded.predictedLine(now: now))
        XCTAssertGreaterThan(height(alone), height(plain) + 20, "the line shows")
        // The words to open them may take a line of their own; one step shown would take more than that.
        XCTAssertNil(folded.writtenAheadStep)
        XCTAssertLessThan(height(folded), height(alone) + 40, "its steps stay folded")
        // A step written in advance past the scans is named under the status, and the steps show open at first.
        var ahead = folded
        ahead.trackingEvents = [TrackingEvent(id: UUID(), packageID: id, stage: .accepted, description: "Picked up",
                                              location: "Shenzhen, China", occurredAt: iso(-200))]
        XCTAssertEqual(ahead.writtenAheadStep?.stage, .customs)
        XCTAssertGreaterThan(height(ahead), height(folded) + 40, "its steps show open")
    }

    /// A page left open overnight, its parcel the one it was: the morning's read of the list names the history's days
    /// again.
    @MainActor func testTheHistoryNamesItsDaysAgainAfterMidnight() async throws {
        let home = NSTimeZone.default
        defer { NSTimeZone.default = home }
        let localizer = Localizer(systemUses24HourTime: { true })
        let language = localizer.language
        defer { localizer.language = language }
        localizer.language = .en
        /// The zone where it is now `seconds` after midnight.
        func zone(at seconds: Int) throws -> TimeZone {
            var offset = seconds - Int(Date().timeIntervalSince1970) % 86_400
            if offset < -43_200 { offset += 86_400 }
            return try XCTUnwrap(TimeZone(secondsFromGMT: offset))
        }
        let id = UUID()
        let scan = TrackingEvent(id: UUID(), packageID: id, stage: .inTransit, description: "Sorted",
                                 occurredAt: DateParser.isoString(Date().addingTimeInterval(-3_600)))
        let parcel = makeParcel(id: id, events: [scan])
        let reads = ListReads()
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        func open() -> UIWindow {
            let window = UIWindow(windowScene: scene)
            window.rootViewController = UIHostingController(rootView: JournalPage(parcel: parcel)
                .environmentObject(reads).environmentObject(localizer))
            window.isHidden = false
            return window
        }
        func picture(_ window: UIWindow) async throws -> Data {
            try await Task.sleep(for: .milliseconds(500))
            return try XCTUnwrap(UIGraphicsImageRenderer(size: window.bounds.size).image { _ in
                window.drawHierarchy(in: window.bounds, afterScreenUpdates: true)
            }.pngData())
        }
        NSTimeZone.default = try zone(at: 12 * 3_600)
        // SwiftUI draws all of a page at its first few reads, then only what changed: another page takes those reads.
        let first = open()
        for _ in 0..<15 {
            try await Task.sleep(for: .milliseconds(100))
            reads.at = Date()
        }
        first.isHidden = true
        let page = open()
        defer { page.isHidden = true }
        let evening = try await picture(page)

        NSTimeZone.default = try zone(at: 30 * 60)
        reads.at = Date()
        let morning = try await picture(page)
        let fresh = open()
        defer { fresh.isHidden = true }
        let opened = try await picture(fresh)
        XCTAssertNotEqual(evening, opened, "Today, then Yesterday")
        XCTAssertEqual(morning, opened)
    }
}

/// A parcel's page as the list opens it, over itself or beside it, with the transition it comes in by.
private struct DetailPage: View {
    let parcelID: UUID
    var besideList = false
    @Namespace private var transition

    var body: some View {
        NavigationStack { ParcelDetailView(parcelID: parcelID, transition: transition, release: besideList ? {} : nil) }
    }
}

private final class RenderTestStorage: DeviceParcelStorage {
    func load() -> (parcels: [DeviceParcel], keys: [String: String]) { ([], [:]) }
    func save(_ parcels: [DeviceParcel], keys: [String: String]) {}
}

/// The server down for maintenance, told from the app refusing or failing as the web app tells it.
final class MaintenanceTests: XCTestCase {
    private func answer(_ status: Int, _ body: String = "") -> Bool {
        Maintenance.isServerDown(status: status, data: Data(body.utf8))
    }

    func testAProxysOrCloudflaresErrorTheDatabasesAndTheEdgesAreTheServerDown() {
        for status in [502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 527, 530] { XCTAssertTrue(answer(status), "\(status)") }
        XCTAssertTrue(answer(502, #"{"error":"The delivery database is temporarily unavailable"}"#))
        XCTAssertTrue(answer(503, #"{"error":"Peek is down for maintenance","maintenance":{"planned":false,"mode":null,"since":null,"backAround":null}}"#))
        XCTAssertTrue(answer(503, #"{"error":"Supabase authentication is temporarily unavailable"}"#))
        // A 404 the app did not write, as the proxy's while the app starts; never the app's own.
        XCTAssertTrue(answer(404, "404 page not found\n"))
        XCTAssertFalse(answer(404, #"{"error":"Parcel unavailable"}"#))
    }

    func testTheAppRefusingFailingOrNeverSetUpForSomethingIsNot() {
        for status in [400, 401, 403, 409, 410, 429, 500] { XCTAssertFalse(answer(status, #"{"error":"No"}"#), "\(status)") }
        XCTAssertFalse(answer(503, #"{"error":"Push notifications are not configured"}"#))
        XCTAssertFalse(answer(503, #"{"error":"Amazon Shipping could not be checked. Try again."}"#))
        XCTAssertFalse(answer(503, #"{"error":"The carrier could not be asked. Try again later."}"#))
        XCTAssertFalse(answer(503, #"{"error":"Browser verification is temporarily unavailable. Try again shortly."}"#))
    }

    func testARequestWithNoAnswerWhileOnlineIsTheServerDownAndAnOfflineDeviceStaysOffline() {
        XCTAssertTrue(Maintenance.unanswered(URLError(.timedOut)))
        XCTAssertTrue(Maintenance.unanswered(URLError(.cannotConnectToHost)))
        XCTAssertTrue(Maintenance.unanswered(URLError(.networkConnectionLost)))
        XCTAssertFalse(Maintenance.unanswered(URLError(.notConnectedToInternet)))
        XCTAssertFalse(Maintenance.unanswered(URLError(.cancelled)))
        XCTAssertFalse(Maintenance.unanswered(CancellationError()))
        XCTAssertTrue(Maintenance.failure(URLError(.notConnectedToInternet)) is URLError)
        XCTAssertEqual(Maintenance.failure(URLError(.timedOut)) as? ServerDown, ServerDown(unanswered: true))
    }

    func testOnlyAnAnnouncedMaintenanceSaysWhenItEnds() {
        XCTAssertEqual(Maintenance.notice(in: Data(#"{"maintenance":{"planned":true,"backAround":"2026-11-17T09:30:00Z"}}"#.utf8)),
                       MaintenanceNotice(planned: true, backAround: DateParser.date("2026-11-17T09:30:00Z")))
        XCTAssertEqual(Maintenance.notice(in: Data(#"{"maintenance":{"planned":false,"backAround":"2026-11-17T09:30:00Z"}}"#.utf8)), .unannounced)
        XCTAssertEqual(Maintenance.notice(in: Data(#"{"maintenance":{"planned":true,"backAround":"soon"}}"#.utf8)),
                       MaintenanceNotice(planned: true, backAround: nil))
        XCTAssertNil(Maintenance.notice(in: Data(#"{"error":"The delivery database is temporarily unavailable"}"#.utf8)))
    }

    func testItIsAskedAgainAsSoonAsTheServerAsksAndAtLeastOnceAMinute() {
        XCTAssertEqual((0...5).map { Maintenance.retryDelay(attempt: $0) }, [5, 10, 20, 40, 60, 60])
        XCTAssertEqual(Maintenance.retryDelay(attempt: 0, retryAfter: 30), 30)
        XCTAssertEqual(Maintenance.retryDelay(attempt: 0, retryAfter: 900), 60)
    }

    @MainActor func testTheNoticeSaysHowOldTheListIsAndWhenAnAnnouncedMaintenanceEnds() {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let now = Calendar.current.date(bySettingHour: 12, minute: 0, second: 0, of: Date())!
        let readAt = now.addingTimeInterval(-30 * 60), back = now.addingTimeInterval(30 * 60)
        let read = localizer.clockTime(readAt), end = localizer.clockTime(back)
        XCTAssertEqual(localizer.maintenanceText(.unannounced, readAt: readAt, now: now),
                       "Peek is down for a few minutes of maintenance. Your parcels below are from \(read).")
        XCTAssertEqual(localizer.maintenanceText(MaintenanceNotice(planned: true, backAround: back), readAt: readAt, now: now),
                       "Scheduled maintenance, back around \(end). Your parcels below are from \(read).")
        XCTAssertEqual(localizer.maintenanceText(.unannounced, readAt: nil, now: now), "Peek is down for a few minutes of maintenance.")
        XCTAssertEqual(localizer.maintenanceText(.unannounced, readAt: now.addingTimeInterval(-86_400), now: now),
                       "Peek is down for a few minutes of maintenance. Your parcels below are from yesterday, \(localizer.clockTime(now)).")
        XCTAssertEqual(localizer.errorMessage(ServerDown()), "Peek is down for a few minutes of maintenance.")
        // No answer at all: the line may be what failed.
        XCTAssertEqual(localizer.maintenanceText(.unanswered, readAt: readAt, now: now),
                       "Peek can’t reach the tracking service right now. Last checked: \(read)")
        XCTAssertEqual(localizer.errorMessage(ServerDown(unanswered: true)), "Check your internet connection and try again.")
        XCTAssertEqual(localizer.errorMessage(ServerDown(notice: .unannounced, unanswered: true)), "Peek is down for a few minutes of maintenance.")
    }
}

extension ParcelLogicTests {
    /// The passport's new parts over the demo's parcels, as pictures kept with the results: the passport in light, in
    /// dark and at large text, with two stamps new and the year's card offered; the deliveries with every earned stamp
    /// still new, their lines under the delivered cards and the dot on the Passport tab; and the year's card. A run that
    /// sets `PASSPORT_PICTURES` (`TEST_RUNNER_PASSPORT_PICTURES` for xcodebuild) to a folder gets them there as PNGs.
    @MainActor func testThePassportsNewPartsDrawOverTheDemo() async throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let suite = "passport-pictures-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let now = try XCTUnwrap(DateParser.date("2026-12-10T12:00:00Z"))
        let news = PassportNews(defaults: defaults)
        news.update(parcels: DemoRepository.seed(now: now), scope: "picture", loaded: true)
        let earned = news.book.stamps.filter(\.earned)
        XCTAssertGreaterThan(earned.count, 2)
        let fresh = Set(earned.suffix(2).map(\.seenKey))
        for (name, dark, size) in [("passport-light", false, DynamicTypeSize.large), ("passport-dark", true, .large),
                                   ("passport-large-text", false, .accessibility2)] {
            let image = try await windowPicture(PassportView(pictureAt: now, fresh: fresh)
                .environmentObject(localizer)
                .environmentObject(news)
                .environment(\.locale, localizer.language.locale)
                .environment(\.dynamicTypeSize, size), width: 402, dark: dark)
            keepPassportPicture(try XCTUnwrap(image.pngData()), named: name)
        }
        // Each page on a phone, and the book lying open on an iPad, with a country new too.
        let countries = news.book.countries
        XCTAssertGreaterThan(countries.count, 3)
        let freshCountry = fresh.union([try XCTUnwrap(countries.last).seenKey])
        let pages = [("countries", PassportView.countries), ("stamps", PassportView.stamps), ("numbers", PassportView.numbers)]
        for (name, page) in pages {
            for dark in [false, true] {
                let image = try await windowPicture(PassportView(pictureAt: now, fresh: freshCountry, page: page)
                    .environmentObject(localizer)
                    .environmentObject(news)
                    .environment(\.locale, localizer.language.locale), width: 402, dark: dark, safeArea: false)
                keepPassportPicture(try XCTUnwrap(image.pngData()), named: "b-phone-\(name)-\(dark ? "dark" : "light")")
            }
        }
        for (name, page) in pages where page != PassportView.stamps {
            for dark in [false, true] {
                let image = try await windowPicture(PassportView(pictureAt: now, fresh: freshCountry, page: page, open: true)
                    .environmentObject(localizer)
                    .environmentObject(news)
                    .environment(\.locale, localizer.language.locale), width: 1032, dark: dark, safeArea: false)
                keepPassportPicture(try XCTUnwrap(image.pngData()), named: "b-wide-\(name)-\(dark ? "dark" : "light")")
            }
        }

        let year = news.book.year(2026)
        XCTAssertGreaterThan(year.deliveredCount, 0)
        let card = try XCTUnwrap(YearCard.render(year, words: YearCardWords(year: year, localizer: localizer)))
        XCTAssertEqual([card.width, card.height], [1080, 1350])
        keepPassportPicture(try XCTUnwrap(YearCard.png(card)), named: "year-card")

        // The demo's own list, with nothing of its passport seen yet.
        let seenKey = PassportNews.prefix + "demo"
        let previousSeen = UserDefaults.standard.string(forKey: seenKey)
        UserDefaults.standard.set("[]", forKey: seenKey)
        defer { UserDefaults.standard.set(previousSeen, forKey: seenKey) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        session.enterDemo()
        let list = try await windowPicture(ParcelListView(selection: .constant(0))
            .environmentObject(session)
            .environmentObject(store)
            .environmentObject(localizer)
            .environmentObject(FriendInvitationStore(defaults: defaults))
            .environmentObject(FriendsActivityStore())
            .environmentObject(ParcelLinkStore(defaults: defaults, configuration: demo))
            .environment(\.locale, localizer.language.locale), width: 402, height: 2600, dark: false, settle: .milliseconds(1500))
        keepPassportPicture(try XCTUnwrap(list.pngData()), named: "news-line-and-tab-dot")
    }

    /// The passport shown again after deliveries that brought a new country: the cover's count rolls, the new country
    /// makes room in a row of its own as the stamp above it gives way, and on the Numbers page the counts count and a row
    /// cross-fades, while a screen reader hears only the new values. With Reduce Motion everything is simply there, as
    /// the motion leaves it. Frames at known moments are kept with the results (every frame in `PASSPORT_PICTURES`).
    /// It films in real time, so a busy machine misses its moments: it runs when someone looks at the motion, with
    /// `PASSPORT_PICTURES` set; the timings and the landing are checked in PassportTests everywhere.
    @MainActor func testChangedNumbersMoveOnceAndANewCountryMakesRoom() async throws {
        try XCTSkipIf(ProcessInfo.processInfo.environment["PASSPORT_PICTURES"]?.isEmpty ?? true, "Films the motion in real time; set PASSPORT_PICTURES to run it")
        // SwiftUI builds what a screen reader reads only while accessibility is on.
        let accessibility = try turnOnAccessibility()
        defer { accessibility() }
        let moving = try await showChangedPassport(reduceMotion: false)
        let still = try await showChangedPassport(reduceMotion: true)
        XCTAssertEqual(moving.countries, still.countries, "the Countries page ends as Reduce Motion shows it")
        XCTAssertEqual(moving.numbers, still.numbers, "the Numbers page ends as Reduce Motion shows it")
    }

    /// Opens the changed passport and films each page as it shows; returns the last frame of each.
    @MainActor private func showChangedPassport(reduceMotion: Bool) async throws -> (countries: Data, numbers: Data) {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let suite = "passport-motion-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        // Thirteen deliveries through five countries, the fifth reached by the last of them.
        let places = ["Wien, AT", "Tokyo, JP", "Paris, France", "Berlin, Germany"]
        let parcels = (1...13).map { index -> Parcel in
            let id = UUID(uuidString: String(format: "00000000-0000-0000-0000-%012d", index))!
            let at = String(format: "2026-09-%02dT12:00:00Z", index)
            let place = index == 13 ? "Roma, IT" : places[(index - 1) % places.count]
            return PassportTests.parcel(id: id, label: "Order \(index)", carrier: index % 3 == 0 ? .ups : .dhl, events: [
                TrackingEvent(id: UUID(), packageID: id, stage: .inTransit, description: "Sorted", location: place,
                              occurredAt: at.replacingOccurrences(of: "T12", with: "T00")),
                TrackingEvent(id: UUID(), packageID: id, stage: .delivered, description: "Delivered", location: place, occurredAt: at),
            ])
        }
        let book = PassportBook(parcels: parcels)
        XCTAssertEqual(book.countries.map(\.code), ["AT", "JP", "FR", "DE", "IT"])
        // As if Italy came after the passport was last shown here: everything seen but Italy, and the numbers then (the
        // counts made far behind, so that they count).
        let seen = (book.countries.dropLast().map(\.seenKey) + book.stamps.filter(\.earned).map(\.seenKey) + [PassportNews.countriesOn]).sorted()
        defaults.set(String(decoding: try JSONEncoder().encode(seen), as: UTF8.self), forKey: PassportNews.prefix + "test")
        var before = book.coverNumbers.merging(book.pageNumbers) { $1 }
        before["cover"] = .number(12)
        before["delivered"] = .number(2)
        before["countries"] = .number(4)
        before["carriers"] = .text("1 dhl")
        defaults.set(String(decoding: try JSONEncoder().encode(before), as: UTF8.self), forKey: PassportNews.numbersPrefix + "test")
        let news = PassportNews(defaults: defaults)
        news.update(parcels: parcels, scope: "test", loaded: true)
        XCTAssertEqual(news.unseen.map(\.seen), ["country:IT"])

        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        session.enterDemo()
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        func open(_ news: PassportNews) -> (window: UIWindow, view: UIView) {
            let host = UIHostingController(rootView: PassportView()
                .environmentObject(session)
                .environmentObject(store)
                .environmentObject(localizer)
                .environmentObject(FriendInvitationStore(defaults: defaults))
                .environmentObject(FriendsActivityStore())
                .environmentObject(ParcelLinkStore(defaults: defaults, configuration: demo))
                .environmentObject(news)
                .environment(\.locale, localizer.language.locale)
                .environment(\._accessibilityReduceMotion, reduceMotion))
            host.overrideUserInterfaceStyle = .light
            let window = UIWindow(windowScene: scene)
            let container = UIViewController()
            window.rootViewController = container
            container.addChild(host)
            host.view.frame = CGRect(x: 0, y: 0, width: 402, height: 1000)
            container.view.addSubview(host.view)
            host.didMove(toParent: container)
            window.isHidden = false
            return (window, host.view)
        }

        // A first passport over numbers of its own, so that what is drawn for the first time in the run is not timed.
        let warmSuite = "passport-motion-warm-\(UUID().uuidString)"
        let warmDefaults = try XCTUnwrap(UserDefaults(suiteName: warmSuite))
        defer { warmDefaults.removePersistentDomain(forName: warmSuite) }
        let warmNews = PassportNews(defaults: warmDefaults)
        warmNews.update(parcels: parcels, scope: "warm", loaded: true)
        let warm = open(warmNews)
        try await Task.sleep(for: .milliseconds(800))
        warm.view.removeFromSuperview()
        warm.window.isHidden = true

        // The passport opens as it marks its news seen.
        var opened: Date?
        let opening = news.$unseen.dropFirst().sink { _ in if opened == nil { opened = Date() } }
        defer { opening.cancel() }
        let (window, view) = open(news)
        defer { window.isHidden = true }
        for _ in 0..<300 where opened == nil { try await Task.sleep(for: .milliseconds(10)) }

        // The content below the bar, whose glass button shimmers on its own.
        let top: CGFloat = 120
        func frame() -> UIImage {
            let format = UIGraphicsImageRendererFormat()
            format.scale = 2
            return UIGraphicsImageRenderer(size: CGSize(width: 402, height: 1000 - top), format: format).image { _ in
                view.drawHierarchy(in: CGRect(x: 0, y: -top, width: 402, height: 1000), afterScreenUpdates: true)
            }
        }
        /// Frames from `start` until `end` ms, the last after it; those nearest `moments` are kept with the results.
        func film(_ page: String, since start: Date, until end: Int, keeping moments: [Int]) async throws -> [(ms: Int, png: Data)] {
            var frames: [(ms: Int, image: UIImage)] = []
            while frames.last.map({ $0.ms < end }) ?? true {
                if let last = frames.last, last.ms + 40 < end { try await Task.sleep(for: .milliseconds(40)) }
                else if frames.last != nil { try await Task.sleep(for: .milliseconds(max(1, end - frames[frames.count - 1].ms))) }
                frames.append((Int(Date().timeIntervalSince(start) * 1000), frame()))
            }
            let kept = Set(moments.compactMap { moment in frames.indices.min { abs(frames[$0].ms - moment) < abs(frames[$1].ms - moment) } } + [frames.count - 1])
            let name = "passport-motion\(reduceMotion ? "-reduced" : "")-\(page)"
            return try frames.enumerated().map { index, frame in
                let png = try XCTUnwrap(frame.image.pngData())
                keepPassportPicture(png, named: "\(name)-\(String(format: "%04d", frame.ms))ms", attached: kept.contains(index))
                return (frame.ms, png)
            }
        }

        // The Countries page: the count rolls from 180 ms to 460; the page grows from 180 ms to 420, Italy drops from
        // 420 and lands at 654, as France above it gives way until 894.
        let countries = try await film("countries", since: try XCTUnwrap(opened), until: 1500, keeping: reduceMotion ? [] : [300, 520, 700])
        let countriesEnd = try XCTUnwrap(countries.last).png
        XCTAssertEqual(countries.filter { $0.ms < 1100 }.contains { $0.png != countriesEnd }, !reduceMotion, "only Reduce Motion stands still")

        // The Numbers page: after its turn, the counts count from 570 ms to 1070, the carriers' row cross-fades by 770.
        var numbersLabel: NSObject?
        for _ in 0..<100 where numbersLabel == nil {
            numbersLabel = accessibilityElements(view).first { $0.accessibilityLabel == "Numbers" }
            if numbersLabel == nil { try await Task.sleep(for: .milliseconds(30)) }
        }
        XCTAssertTrue(try XCTUnwrap(numbersLabel, "\(accessibilityLabels(view))").accessibilityActivate())
        let chosen = Date()
        let counting = try await film("numbers", since: chosen, until: 850, keeping: reduceMotion ? [] : [700])
        // Mid-count, a screen reader hears where the numbers come to, and nothing they come from.
        let heard = accessibilityLabels(view)
        XCTAssertTrue(heard.contains("13 Delivered"), "\(heard)")
        XCTAssertTrue(heard.contains("5 Countries"), "\(heard)")
        XCTAssertFalse(heard.contains("2 Delivered") || heard.contains("4 Countries"), "\(heard)")
        // The carriers' row, whose old words still lie under the new ones, is heard with the new ones alone.
        let carriers = heard.filter { $0.contains("DHL") }
        XCTAssertEqual(carriers.count, 1, "\(heard)")
        XCTAssertEqual(carriers.first?.components(separatedBy: "DHL").count, 2, "\(heard)")
        XCTAssertEqual(carriers.first.map { $0.contains("2 · most often DHL") }, true, "\(heard)")
        let counted = try await film("numbers-after", since: chosen, until: 1500, keeping: [])
        let numbersEnd = try XCTUnwrap(counted.last).png
        XCTAssertEqual(counting.filter { $0.ms > 500 }.contains { $0.png != numbersEnd }, !reduceMotion, "only Reduce Motion stands still")
        return (countriesEnd, numbersEnd)
    }

    /// Friends' new parts over the demo, as pictures kept with the results: the demo Mila's page, her stamps beside the
    /// demo's and her countries; the sharing form with its Countries switch; and the sample pair before a profile. A run
    /// that sets `PASSPORT_PICTURES` (`TEST_RUNNER_PASSPORT_PICTURES` for xcodebuild) gets them there as PNGs.
    @MainActor func testFriendsNewPartsDrawOverTheDemo() async throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let suite = "friends-pictures-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let url = try XCTUnwrap(Bundle.main.url(forResource: "FriendsDemo", withExtension: "json"))
        let snapshot = try JSONDecoder().decode(FriendsSnapshot.self, from: Data(contentsOf: url))
        let mila = try XCTUnwrap(snapshot.friends.first { $0.nickname == "Mila" })
        let book = PassportBook(parcels: DemoRepository.seed(now: try XCTUnwrap(DateParser.date("2026-12-10T12:00:00Z"))))
        let comparison = FriendPassportComparison(stats: try XCTUnwrap(mila.stats), book: book, language: .en)
        XCTAssertFalse(comparison.groups.isEmpty)
        XCTAssertEqual(comparison.countries.count, 4)

        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        session.enterDemo()
        for dark in [false, true] {
            let theme = dark ? "dark" : "light"
            let page = try await windowPicture(
                FriendDetailView(friend: mila, book: book, busy: false) {}
                    .padding(24).background(Brand.background)
                    .environmentObject(localizer)
                    .environment(\.locale, localizer.language.locale), width: 402, dark: dark, settle: .milliseconds(1600), safeArea: false)
            keepPassportPicture(try XCTUnwrap(page.pngData()), named: "ios-friend-page-\(theme)")
            let form = try await windowPicture(
                FriendsProfileForm(profile: snapshot.profile, busy: false) { _ in }
                    .padding(24).background(Brand.background)
                    .environmentObject(localizer)
                    .environmentObject(store)
                    .environment(\.locale, localizer.language.locale), width: 402, dark: dark, safeArea: false)
            keepPassportPicture(try XCTUnwrap(form.pngData()), named: "ios-friends-sharing-\(theme)")
            let sample = try await windowPicture(
                VStack(spacing: 22) {
                    FriendsSample().padding(.bottom, 4)
                    Text(localizer.text("friends.title")).font(.system(size: 26, weight: .semibold))
                    Text(localizer.text("friends.introSideBySide")).font(.subheadline).foregroundStyle(Brand.secondaryText).multilineTextAlignment(.center)
                }
                .padding(20).frame(maxWidth: .infinity).background(Brand.background)
                .environmentObject(localizer)
                .environment(\.locale, localizer.language.locale), width: 402, dark: dark, settle: .milliseconds(900), safeArea: false)
            keepPassportPicture(try XCTUnwrap(sample.pngData()), named: "ios-friends-sample-\(theme)")
        }
    }

    /// A view drawn in a window `width` wide, as tall as it asks or `height`; with `safeArea` off, from the window's
    /// very top, clear of the status bar's inset.
    @MainActor private func windowPicture(_ view: some View, width: CGFloat, height: CGFloat? = nil, dark: Bool,
                                          settle: Duration = .milliseconds(600), safeArea: Bool = true) async throws -> UIImage {
        let host = UIHostingController(rootView: view)
        if !safeArea { host.safeAreaRegions = [] }
        host.overrideUserInterfaceStyle = dark ? .dark : .light
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        let window = UIWindow(windowScene: scene)
        let container = UIViewController()
        window.rootViewController = container
        container.addChild(host)
        var size = CGSize(width: width, height: height ?? ceil(host.sizeThatFits(in: CGSize(width: width, height: 20_000)).height))
        host.view.frame = CGRect(origin: .zero, size: size)
        container.view.addSubview(host.view)
        host.didMove(toParent: container)
        window.isHidden = false
        defer { window.isHidden = true }
        try await Task.sleep(for: settle)
        // A view that measures itself once drawn, as the passport's pages do, gets the height it then asks for.
        if height == nil {
            let settled = ceil(host.sizeThatFits(in: CGSize(width: width, height: 20_000)).height)
            if settled != size.height {
                size.height = settled
                host.view.frame = CGRect(origin: .zero, size: size)
                try await Task.sleep(for: .milliseconds(300))
            }
        }
        let format = UIGraphicsImageRendererFormat()
        format.scale = 2
        return UIGraphicsImageRenderer(size: size, format: format).image { _ in
            host.view.drawHierarchy(in: host.view.bounds, afterScreenUpdates: true)
        }
    }

    private func keepPassportPicture(_ png: Data, named name: String, attached: Bool = true) {
        if attached {
            let attachment = XCTAttachment(data: png, uniformTypeIdentifier: "public.png")
            attachment.name = name
            attachment.lifetime = .keepAlways
            add(attachment)
        }
        if let folder = ProcessInfo.processInfo.environment["PASSPORT_PICTURES"], !folder.isEmpty {
            XCTAssertNoThrow(try png.write(to: URL(fileURLWithPath: folder).appendingPathComponent("\(name).png")))
        }
    }
}

extension ParcelLogicTests {
    /// Text shared into Peek while Passport or Friends is in front opens Add over the deliveries, which come forward for
    /// it as for a shared parcel link: once the deliveries were shown, before they ever were, and when the app opens on
    /// another tab with the text waiting.
    @MainActor func testSharedTextBringsTheDeliveriesForwardWithAdd() async throws {
        let inbox = try XCTUnwrap(ShareInbox.defaults)
        let key = "sdt.sharedParcelDraft"
        let waiting = inbox.data(forKey: key)
        defer { if let waiting { inbox.set(waiting, forKey: key) } else { inbox.removeObject(forKey: key) } }
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let suite = "shared-text-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        session.enterDemo()
        let links = ParcelLinkStore(defaults: defaults, configuration: demo)
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        // The app's own window under the tests hears a share too, and first: the text arrives once it has heard, as it
        // would have when the app's window is the only one.
        let sharing = SharingText()
        let heard = NotificationCenter.default.addObserver(forName: .didSaveSharedParcelDraft, object: nil, queue: nil) { _ in
            MainActor.assumeIsolated { sharing.arrive() }
        }
        defer { NotificationCenter.default.removeObserver(heard) }
        weak var before: UIViewController?
        for arrival in ["after the deliveries", "before the deliveries", "at launch"] {
            for tab in [1, 2] {
                let label = "shared \(arrival) on tab \(tab)"
                // The last screen's deliveries, gone, no longer hear the share.
                for _ in 0..<100 where before != nil { try await Task.sleep(for: .milliseconds(20)) }
                XCTAssertNil(before, label)
                inbox.removeObject(forKey: key)
                let draft = SharedParcelDraft(trackingInput: "Your parcel ships: 1Z999AA10123456784")
                if arrival == "at launch" { XCTAssertTrue(ShareInbox.save(draft), label) }
                let choice = TabChoice(arrival == "after the deliveries" ? 0 : tab)
                let host = UIHostingController(rootView: ChosenTab(choice: choice)
                    .environmentObject(session)
                    .environmentObject(store)
                    .environmentObject(localizer)
                    .environmentObject(FriendInvitationStore(defaults: defaults))
                    .environmentObject(FriendsActivityStore())
                    .environmentObject(links)
                    .environment(\.locale, AppLanguage.en.locale))
                let window = UIWindow(windowScene: scene)
                window.rootViewController = host
                window.isHidden = false
                // The scene keeps its windows: this one lets its screen go.
                defer { host.presentedViewController?.dismiss(animated: false); window.isHidden = true; window.rootViewController = nil }
                before = host
                try await Task.sleep(for: .milliseconds(400))
                if arrival == "after the deliveries" {
                    choice.tab = tab
                    try await Task.sleep(for: .milliseconds(400))
                }
                if arrival != "at launch" {
                    XCTAssertNil(host.presentedViewController, label)
                    sharing.draft = draft
                    NotificationCenter.default.post(name: .didSaveSharedParcelDraft, object: nil)
                    XCTAssertNil(sharing.draft, label)
                }
                for _ in 0..<100 where choice.tab != 0 || ShareInbox.isPending() || host.presentedViewController == nil {
                    try await Task.sleep(for: .milliseconds(20))
                }
                XCTAssertEqual(choice.tab, 0, label)
                XCTAssertFalse(ShareInbox.isPending(), "\(label): the deliveries took it")
                XCTAssertNotNil(host.presentedViewController, "\(label): Add is open")
            }
        }
    }
}

extension ParcelLogicTests {
    /// The parcel of a notification or of the widget, asked for while Passport or Friends is in front, brings the
    /// deliveries forward with its page, also before they were ever shown.
    @MainActor func testAParcelAskedForFromAnotherTabBringsTheDeliveriesForward() async throws {
        let suite = "asked-parcel-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: Localizer(),
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        session.enterDemo()
        await store.load()
        let parcel = try XCTUnwrap(store.parcels.first)
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        defer { _ = AppDelegate.consumePendingParcelID() }
        for tab in [1, 2] {
            let choice = TabChoice(tab)
            let host = UIHostingController(rootView: ChosenTab(choice: choice)
                .environmentObject(session)
                .environmentObject(store)
                .environmentObject(Localizer())
                .environmentObject(FriendInvitationStore(defaults: defaults))
                .environmentObject(FriendsActivityStore())
                .environmentObject(ParcelLinkStore(defaults: defaults, configuration: demo)))
            let window = UIWindow(windowScene: scene)
            window.rootViewController = host
            window.isHidden = false
            defer { window.isHidden = true; window.rootViewController = nil }
            for _ in 0..<500 where !choice.shown { try await Task.sleep(for: .milliseconds(20)) }
            XCTAssertTrue(choice.shown)
            XCTAssertEqual(choice.tab, tab)
            AppDelegate.openParcel(parcel.id)
            for _ in 0..<100 where choice.tab != 0 { try await Task.sleep(for: .milliseconds(20)) }
            XCTAssertEqual(choice.tab, 0, "Asked for on tab \(tab), the parcel waits out of sight")
        }
    }

    /// A parcel asked for while a shared parcel's sheet is open puts the sheet away, rather than open under it.
    @MainActor func testAParcelAskedForPutsAwayASharedParcelLeftOpen() async throws {
        let suite = "asked-over-link-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: Localizer(),
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        session.enterDemo()
        await store.load()
        let parcel = try XCTUnwrap(store.parcels.first)
        let links = ParcelLinkStore(defaults: defaults, configuration: demo)
        defer { _ = AppDelegate.consumePendingParcelID() }
        let choice = TabChoice(0)
        let (_, window) = try chosenTab(choice, session: session, store: store, localizer: Localizer(), links: links, defaults: defaults)
        defer { window.isHidden = true; window.rootViewController = nil }
        for _ in 0..<500 where !choice.shown { try await Task.sleep(for: .milliseconds(20)) }
        links.open(ParcelLinkRoute(id: "k7Qm2xHd9RtW"))
        try await Task.sleep(for: .milliseconds(200))
        XCTAssertNotNil(links.route)
        AppDelegate.openParcel(parcel.id)
        for _ in 0..<100 where links.route != nil { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertNil(links.route, "The parcel opened under the shared one")
    }

    /// A link's sheet quotes the carrier after a missed delivery or a problem, as the website's page does, and once customs
    /// asks for something; a gift still wrapped, and a parcel simply on its way, quote nothing.
    @MainActor func testALinksSheetQuotesTheCarrierThatWaitsOnTheReader() async throws {
        let restore = try turnOnAccessibility()
        defer { restore() }
        let suite = "link-quote-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        let fixtures = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(contentsOf: XCTUnwrap(
            Bundle.main.url(forResource: "ContractFixtures", withExtension: "json")))) as? [String: Any])
        let words = "Nobody was home"
        for (stage, gift, quoted) in [("failed_attempt", false, true), ("exception", false, true), ("in_transit", false, false), ("failed_attempt", true, false)] {
            var answer = try XCTUnwrap(fixtures["publicParcel"] as? [String: Any])
            var link = try XCTUnwrap(answer["link"] as? [String: Any]), package = try XCTUnwrap(answer["package"] as? [String: Any])
            var scan = try XCTUnwrap((package["tracking_events"] as? [[String: Any]])?.first)
            scan["stage"] = stage
            scan["description"] = words
            package["tracking_events"] = [scan]
            link["gift"] = gift
            answer["link"] = link
            answer["package"] = package
            let response = try JSONDecoder.deliveryTracker.decode(PublicParcelResponse.self, from: JSONSerialization.data(withJSONObject: answer))
            let links = ParcelLinkStore(defaults: defaults, read: { _, _ in response })
            links.open(ParcelLinkRoute(id: "k7Qm2xHd9RtW"))
            await links.load()
            XCTAssertEqual(links.phase, .shown(response))
            let host = UIHostingController(rootView: ParcelLinkSheet().environmentObject(links).environmentObject(session).environmentObject(store)
                .environmentObject(localizer).environmentObject(FriendsActivityStore()))
            let window = UIWindow(windowScene: try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first))
            window.rootViewController = host
            window.isHidden = false
            defer { window.isHidden = true; window.rootViewController = nil }
            let close = localizer.text("common.close")
            for _ in 0..<100 where !accessibilityLabels(host.view).contains(where: { $0.contains(close) }) { try await Task.sleep(for: .milliseconds(20)) }
            try await Task.sleep(for: .milliseconds(300))
            let says = localizer.text("link.carrierSays", ["carrier": "DPD Switzerland"])
            let labels = accessibilityLabels(host.view)
            XCTAssertFalse(labels.isEmpty)
            XCTAssertEqual(labels.contains { $0.contains(says) && $0.contains(words) }, quoted, "\(stage), gift \(gift): \(labels)")
        }
    }

    /// The arrow after a link's words grows with them.
    @MainActor func testTheArrowOutOfPeekGrowsWithItsWords() {
        func height(_ size: DynamicTypeSize) -> CGFloat {
            UIHostingController(rootView: OutwardArrow().environment(\.dynamicTypeSize, size)).sizeThatFits(in: CGSize(width: 200, height: 200)).height
        }
        XCTAssertLessThan(height(.large), 16)
        XCTAssertGreaterThan(height(.accessibility5), height(.large) * 2)
    }

    /// Settings, Add or a parcel's own sheet left open over the deliveries close as a friend's notification brings
    /// Friends forward, as Friends' own do for the deliveries.
    @MainActor func testWhatIsOpenOverTheDeliveriesClosesAsAnotherTabComesForward() async throws {
        try await overTheDemosDeliveries { host, choice, _, open in
            for button in ["native.account", "app.addParcelAria"] {
                try await open(button)
                choice.tab = 2
                try await self.nothingOver(host, "\(button) stays over Friends")
                choice.tab = 0
            }
        }
        try await overTheDemosDeliveries { host, choice, parcels, open in
            NotificationCenter.default.post(name: .didOpenParcelNotification, object: parcels[0].id)
            try await open("link.shareAria")
            choice.tab = 2
            try await self.nothingOver(host, "The parcel's sheet stays over Friends")
        }
    }

    /// A parcel's page gives way with the sheet open over it, whether a notification names another parcel or its own: over
    /// another parcel's page, that sheet would save its postcode, carrier or name for the wrong one.
    @MainActor func testAPagesSheetClosesForTheParcelANotificationOpens() async throws {
        try await overTheDemosDeliveries { host, _, parcels, open in
            NotificationCenter.default.post(name: .didOpenParcelNotification, object: parcels[0].id)
            for next in [parcels[1], parcels[1]] {
                try await open("link.shareAria")
                NotificationCenter.default.post(name: .didOpenParcelNotification, object: next.id)
                try await self.nothingOver(host, "The sheet stays over the parcel the notification opened")
                for _ in 0..<100 where !self.accessibilityLabels(host.view).contains(next.label) { try await Task.sleep(for: .milliseconds(50)) }
                XCTAssertTrue(self.accessibilityLabels(host.view).contains(next.label))
            }
        }
    }

    @MainActor private func nothingOver(_ host: UIViewController, _ message: String) async throws {
        for _ in 0..<150 where host.presentedViewController != nil { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertNil(host.presentedViewController, message)
    }

    /// The demo's deliveries in a window, with its named parcels and a way to open a sheet by its button's label.
    @MainActor private func overTheDemosDeliveries(
        _ then: (UIViewController, TabChoice, [Parcel], (String) async throws -> Void) async throws -> Void
    ) async throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let restore = try turnOnAccessibility()
        defer { restore() }
        let suite = "settings-over-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        session.enterDemo()
        await store.load()
        let choice = TabChoice(0)
        let (host, window) = try chosenTab(choice, session: session, store: store, localizer: localizer,
                                           links: ParcelLinkStore(defaults: defaults, configuration: demo), defaults: defaults)
        defer { host.presentedViewController?.dismiss(animated: false); window.isHidden = true; window.rootViewController = nil }
        for _ in 0..<200 where !choice.shown { try await Task.sleep(for: .milliseconds(50)) }
        try await Task.sleep(for: .seconds(1))
        try await then(host, choice, store.parcels.filter { !$0.isArchived && !$0.label.isEmpty }) { label in
            let button = { self.accessibilityElements(host.view).last { $0.accessibilityLabel == localizer.text(label) } }
            for _ in 0..<200 where button() == nil { try await Task.sleep(for: .milliseconds(50)) }
            // A sheet asked for before the page has settled never opens.
            try await Task.sleep(for: .seconds(1))
            XCTAssertTrue(try XCTUnwrap(button(), "\(self.accessibilityLabels(host.view))").accessibilityActivate())
            for _ in 0..<200 where host.presentedViewController == nil { try await Task.sleep(for: .milliseconds(20)) }
            XCTAssertNotNil(host.presentedViewController, "\(label) opens a sheet")
            try await Task.sleep(for: .seconds(1))
        }
    }

    /// Change carrier's optional fields keep their line at the largest text size, with "Optional" under them.
    @MainActor func testOptionalStandsUnderItsFieldAtTheLargestTextSize() async throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .de
        let suite = "optional-fields-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        session.enterDemo()
        let parcel = Parcel(id: UUID(), trackingNumber: "38000000000000015", label: "Lamp", carrier: CarrierID(rawValue: "trans-o-flex"),
                            createdAt: "2026-12-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        let window = UIWindow(windowScene: try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first))
        // Tall enough for the whole form.
        window.frame = CGRect(x: 0, y: 0, width: 390, height: 4_000)
        window.rootViewController = UIHostingController(rootView: ChangeCarrierView(parcel: parcel).environment(\.dynamicTypeSize, .accessibility5)
            .environmentObject(session).environmentObject(store).environmentObject(localizer))
        window.isHidden = false
        defer { window.isHidden = true; window.rootViewController = nil }
        func fields(_ view: UIView) -> [UITextField] { (view as? UITextField).map { [$0] } ?? view.subviews.flatMap(fields) }
        let named = [localizer.text("add.requirement.dpdPostcode"), localizer.text("add.requirement.houseNumber")]
        let found = { fields(window).filter { $0.placeholder.map(named.contains) == true || $0.attributedPlaceholder.map { named.contains($0.string) } == true } }
        for _ in 0..<100 where found().count < 2 { try await Task.sleep(for: .milliseconds(50)) }
        XCTAssertEqual(found().count, 2)
        for field in found() { XCTAssertGreaterThan(field.bounds.width, 260, "\(field.placeholder ?? "") shares its line") }
    }

    @MainActor private func chosenTab(_ choice: TabChoice, session: SessionStore, store: ParcelStore, localizer: Localizer,
                                      links: ParcelLinkStore, defaults: UserDefaults) throws -> (UIViewController, UIWindow) {
        let host = UIHostingController(rootView: ChosenTab(choice: choice)
            .environmentObject(session)
            .environmentObject(store)
            .environmentObject(localizer)
            .environmentObject(FriendInvitationStore(defaults: defaults))
            .environmentObject(FriendsActivityStore())
            .environmentObject(links)
            .environment(\.locale, AppLanguage.en.locale))
        let window = UIWindow(windowScene: try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first))
        window.rootViewController = host
        window.isHidden = false
        return (host, window)
    }

    /// The bubble of a friend's stamp closes as another tab comes forward, as the deliveries do for a notification,
    /// rather than stay over it.
    @MainActor func testAStampsBubbleClosesAsAnotherTabComesForward() async throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let restore = try turnOnAccessibility()
        defer { restore() }
        let choice = TabChoice(1)
        let friend = FriendCard(id: UUID(), nickname: "Mila", stats: FriendStats(deliveredCount: 0, stamps: []))
        let host = UIHostingController(rootView: StampsTab(choice: choice, friend: friend).environmentObject(localizer))
        let window = UIWindow(windowScene: try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first))
        window.rootViewController = host
        window.isHidden = false
        defer { host.presentedViewController?.dismiss(animated: false); window.isHidden = true; window.rootViewController = nil }
        let stamp = { self.accessibilityElements(host.view).first { $0.accessibilityLabel?.hasPrefix(localizer.text(FriendStamp.first.titleKey)) == true } }
        for _ in 0..<200 where stamp() == nil { try await Task.sleep(for: .milliseconds(50)) }
        // A bubble asked for before the tab has settled never opens.
        try await Task.sleep(for: .seconds(1))
        XCTAssertTrue(try XCTUnwrap(stamp(), "\(accessibilityLabels(host.view))").accessibilityActivate())
        for _ in 0..<200 where host.presentedViewController == nil { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertNotNil(host.presentedViewController, "The bubble is open")
        try await Task.sleep(for: .seconds(1))
        choice.tab = 0
        for _ in 0..<200 where host.presentedViewController != nil { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertNil(host.presentedViewController, "The bubble stayed over the other tab")
    }

    /// Each stamp of a friend's beside the reader's, whoever has it, VoiceOver reads as a button and presses: its bubble
    /// says what the stamp stands for, with the reader's own progress under one only the friend has, and nothing of the
    /// reader's deliveries.
    @MainActor func testAStampBesideTheReadersOpensWhatItStandsFor() async throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let restore = try turnOnAccessibility()
        defer { restore() }
        let id = UUID()
        let book = PassportBook(parcels: [PassportTests.parcel(id: id, label: "Tea", carrier: .dhl, events: [
            TrackingEvent(id: UUID(), packageID: id, stage: .inTransit, description: "Sorted", location: "Bonn, Germany", occurredAt: "2026-09-01T00:00:00Z"),
            TrackingEvent(id: UUID(), packageID: id, stage: .delivered, description: "Delivered", location: "Berlin, Germany", occurredAt: "2026-09-01T12:00:00Z"),
        ])])
        let friend = FriendCard(id: UUID(), nickname: "Mila", stats: FriendStats(deliveredCount: 12, averageDays: 3, stamps: [.first, .ten, .connected, .express]))
        let host = UIHostingController(rootView: ScrollView { FriendDetailView(friend: friend, book: book, busy: false) {} }.environmentObject(localizer))
        let window = UIWindow(windowScene: try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first))
        window.rootViewController = host
        window.isHidden = false
        defer { host.presentedViewController?.dismiss(animated: false); window.isHidden = true; window.rootViewController = nil }
        for (label, title, words) in [
            ("First arrival", "First arrival", "The first parcel delivered. The start of a passport."),
            ("Double digits, You’re at 1 of 10", "Double digits", "Ten delivered parcels, archived ones included.\nYou’re at 1 of 10"),
            ("Right next door", "Right next door", "A parcel first scanned and delivered in the same country."),
        ] {
            let stamp = { self.accessibilityElements(host.view).first { $0.accessibilityLabel == label } }
            for _ in 0..<200 where stamp() == nil { try await Task.sleep(for: .milliseconds(50)) }
            // A bubble asked for before the page has settled never opens.
            try await Task.sleep(for: .seconds(1))
            let button = try XCTUnwrap(stamp(), "\(label): \(accessibilityLabels(host.view))")
            XCTAssertTrue(button.accessibilityTraits.contains(.button), label)
            XCTAssertTrue(button.accessibilityActivate(), label)
            for _ in 0..<200 where host.presentedViewController == nil { try await Task.sleep(for: .milliseconds(20)) }
            let bubble = try XCTUnwrap(host.presentedViewController, "\(label): its bubble is open")
            for _ in 0..<200 where accessibilityLabels(bubble.view).count < 2 { try await Task.sleep(for: .milliseconds(20)) }
            XCTAssertEqual(accessibilityLabels(bubble.view).filter { $0 == title || $0 == words }, [title, words], "\(accessibilityLabels(bubble.view))")
            try await Task.sleep(for: .seconds(1))
            bubble.dismiss(animated: false)
            for _ in 0..<200 where host.presentedViewController != nil { try await Task.sleep(for: .milliseconds(20)) }
            XCTAssertNil(host.presentedViewController, label)
        }
    }

    /// What the passport explains with a bubble, VoiceOver reads as a button by its own label and presses: the cover,
    /// the countries, the stamps and the times. The bubble closes as the deliveries come forward.
    @MainActor func testThePassportsButtonsAreReadAndPressedAsButtons() async throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let restore = try turnOnAccessibility()
        defer { restore() }
        let suite = "passport-buttons-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let parcels = (1...4).map { index -> Parcel in
            let id = UUID()
            let place = index % 2 == 0 ? "Paris, France" : "Berlin, Germany"
            return PassportTests.parcel(id: id, label: "Order \(index)", carrier: .dhl, events: [
                TrackingEvent(id: UUID(), packageID: id, stage: .inTransit, description: "Sorted", location: place, occurredAt: "2026-09-0\(index)T00:00:00Z"),
                TrackingEvent(id: UUID(), packageID: id, stage: .delivered, description: "Delivered", location: place, occurredAt: "2026-09-0\(index)T12:00:00Z"),
            ])
        }
        let news = PassportNews(defaults: defaults)
        news.update(parcels: parcels, scope: "test", loaded: true)
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        let choice = TabChoice(1)
        let host = UIHostingController(rootView: PassportTab(choice: choice)
            .environmentObject(session)
            .environmentObject(store)
            .environmentObject(localizer)
            .environmentObject(FriendInvitationStore(defaults: defaults))
            .environmentObject(FriendsActivityStore())
            .environmentObject(ParcelLinkStore(defaults: defaults, configuration: demo))
            .environmentObject(news)
            .environment(\.locale, localizer.language.locale))
        let window = UIWindow(windowScene: try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first))
        window.rootViewController = host
        window.isHidden = false
        defer { host.presentedViewController?.dismiss(animated: false); window.isHidden = true; window.rootViewController = nil }

        let stamps = PassportStampCopy(localizer: localizer), book = news.book
        let cover = "\(book.stats.deliveredCount) \(localizer.text("passport.delivered", ["count": book.stats.deliveredCount]))"
        let country = stamps.countryName(try XCTUnwrap(book.countries.first).code)
        func element(_ label: String, where fits: @escaping (NSObject) -> Bool = { $0.accessibilityHint != nil }) async throws -> NSObject {
            let find = { self.accessibilityElements(host.view).first { $0.accessibilityLabel?.hasPrefix(label) == true && fits($0) } }
            for _ in 0..<200 where find() == nil { try await Task.sleep(for: .milliseconds(50)) }
            return try XCTUnwrap(find(), "\(label): \(accessibilityLabels(host.view))")
        }
        for (page, labels) in [
            (localizer.text("passport.pages.countries"), [cover, country]),
            (localizer.text("passport.stamps"), book.stamps.map { stamps.accessibilityLabel($0, fresh: false) }.prefix(3).map { $0 }),
            (localizer.text("passport.pages.numbers"), [localizer.text("passport.average"), localizer.text("passport.personalBest")]),
        ] {
            let turn = try await element(page) { $0.accessibilityTraits.contains(.button) }
            _ = turn.accessibilityActivate()
            for label in labels {
                let button = try await element(label)
                XCTAssertTrue(button.accessibilityTraits.contains(.button), label)
                XCTAssertFalse(button.accessibilityTraits.contains(.image), label)
            }
        }

        // A bubble asked for before the tab has settled never opens.
        try await Task.sleep(for: .seconds(1))
        let pressed = try await element(cover)
        XCTAssertTrue(pressed.accessibilityActivate())
        for _ in 0..<200 where host.presentedViewController == nil { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertNotNil(host.presentedViewController, "The bubble is open")
        try await Task.sleep(for: .seconds(1))
        choice.tab = 0
        for _ in 0..<200 where host.presentedViewController != nil { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertNil(host.presentedViewController, "The bubble stayed over the deliveries")
    }

    /// A card of the list is read whole, the first one and the smaller ones after it, with or without the swipe: its
    /// carrier, its parcel's name and its status in one go, after "New update" while it is marked.
    @MainActor func testEveryCardOfTheListIsReadWhole() async throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let restore = try turnOnAccessibility()
        defer { restore() }
        let window = UIWindow(windowScene: try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first))
        window.isHidden = false
        defer { window.isHidden = true; window.rootViewController = nil }
        let id = UUID()
        var parcel = Parcel(id: id, trackingNumber: "TESTPARCEL123789", label: "Desk lamp", carrier: .dhl,
                            createdAt: "2026-12-01T09:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.trackingEvents = [TrackingEvent(id: UUID(), packageID: id, stage: .inTransit, description: "In transit",
                                               occurredAt: "2026-12-02T09:00:00Z")]
        for (kind, swipes) in [(ParcelListCardPicture.Kind.card, true), (.card, false), (.nextUp, true)] {
            window.rootViewController = UIHostingController(rootView: ParcelListCardPicture(parcel: parcel, kind: kind, swipes: swipes)
                .environmentObject(localizer))
            let card = { self.accessibilityElements(window).first { $0.accessibilityLabel?.contains("DHL") == true } }
            for _ in 0..<100 where card() == nil { try await Task.sleep(for: .milliseconds(50)) }
            let heard = accessibilityLabels(window)
            let label = try XCTUnwrap(card()?.accessibilityLabel, "\(kind) \(swipes): \(heard)")
            XCTAssertTrue(label.contains("Desk lamp"), "\(kind) \(swipes): \(heard)")
            XCTAssertTrue(label.contains("In transit"), "\(kind) \(swipes): \(heard)")
            XCTAssertEqual(card()?.accessibilityTraits.contains(.button), true, "\(kind) \(swipes)")
            XCTAssertEqual(heard.filter { $0.contains("Desk lamp") }.count, 1, "\(kind) \(swipes): \(heard)")
        }
    }

    /// A carrier's row in the picker, the row that opens it and a number's row in Add are read as one button and pressed as one.
    @MainActor func testTheCarriersRowsAreReadAndPressedAsButtons() async throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        localizer.language = .en
        let restore = try turnOnAccessibility()
        defer { restore() }
        let window = UIWindow(windowScene: try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first))
        window.isHidden = false
        defer { window.isHidden = true; window.rootViewController = nil }
        func button(_ label: String) async throws -> NSObject {
            let find = { self.accessibilityElements(window).first { $0.accessibilityLabel == label && $0.accessibilityTraits.contains(.button) } }
            for _ in 0..<200 where find() == nil { try await Task.sleep(for: .milliseconds(50)) }
            return try XCTUnwrap(find(), "\(label): \(accessibilityLabels(window))")
        }

        var chosen: CarrierID?
        window.rootViewController = UIHostingController(rootView: NavigationStack {
            CarrierPickerView(selection: .ups, automatic: nil, sections: [.init(id: "often", title: "Often used", carriers: [.dhl, .ups])]) { chosen = $0 }
        }.environmentObject(localizer))
        let ups = try await button(CarrierCatalog.shared.info(for: .ups, language: .en).displayName)
        XCTAssertTrue(ups.accessibilityTraits.contains(.selected))
        let dhl = try await button(CarrierCatalog.shared.info(for: .dhl, language: .en).displayName)
        XCTAssertFalse(dhl.accessibilityTraits.contains(.selected))
        XCTAssertTrue(dhl.accessibilityActivate())
        XCTAssertEqual(chosen, .dhl)

        let suite = "carrier-rows-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: MemorySessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: RenderTestStorage()))
        session.enterDemo()
        func show(_ view: some View) {
            window.rootViewController = UIHostingController(rootView: view.environmentObject(session).environmentObject(store).environmentObject(localizer))
        }

        show(ChangeCarrierView(parcel: PassportTests.parcel(id: UUID(), label: "Lamp", carrier: .ups, events: [])))
        let change = try await button(localizer.text("add.carrier"))
        XCTAssertEqual(change.accessibilityValue, ups.accessibilityLabel)
        XCTAssertTrue(change.accessibilityActivate())

        // Two numbers pasted into Add: each is a switch, on until it is pressed.
        show(AddParcelView(draft: SharedParcelDraft(trackingInput: "1Z999AA10123456784 LF123436785DE")))
        let ending = { (end: String) in self.accessibilityElements(window).first { $0.accessibilityLabel?.hasSuffix(end) == true } }
        for _ in 0..<200 where ending("6785DE") == nil { try await Task.sleep(for: .milliseconds(50)) }
        let post = try XCTUnwrap(ending("6785DE"), "\(accessibilityLabels(window))")
        XCTAssertTrue(post.accessibilityTraits.contains(.toggleButton))
        XCTAssertEqual(post.accessibilityValue, "1")
        XCTAssertTrue(post.accessibilityActivate())
        for _ in 0..<100 where ending("6785DE")?.accessibilityValue != "0" { try await Task.sleep(for: .milliseconds(50)) }
        XCTAssertEqual(ending("6785DE")?.accessibilityValue, "0")
        XCTAssertEqual(ending("6784")?.accessibilityValue, "1", "\(accessibilityLabels(window))")
    }
}

/// A friend's page on the second of two tabs.
private struct StampsTab: View {
    @ObservedObject var choice: TabChoice
    let friend: FriendCard
    var body: some View {
        TabView(selection: $choice.tab) {
            Tab("Deliveries", systemImage: "shippingbox.fill", value: 0) { Text("Deliveries") }
            Tab("Friends", systemImage: "person.2.fill", value: 1) {
                ScrollView { FriendDetailView(friend: friend, book: PassportBook(parcels: []), busy: false) {} }
            }
        }
    }
}

/// The passport on the second of two tabs.
private struct PassportTab: View {
    @ObservedObject var choice: TabChoice
    var body: some View {
        TabView(selection: $choice.tab) {
            Tab("Deliveries", systemImage: "shippingbox.fill", value: 0) { Text("Deliveries") }
            Tab("Passport", systemImage: "book.closed.fill", value: 1) { PassportView(isSelected: choice.tab == 1) }
        }
    }
}

/// Text that the share extension saves once the app's own window has heard of a share.
@MainActor final class SharingText {
    var draft: SharedParcelDraft?
    func arrive() {
        guard let draft else { return }
        ShareInbox.save(draft)
        self.draft = nil
    }
}

/// The tab in front, as the app keeps it, that a test can change.
@MainActor private final class TabChoice: ObservableObject {
    @Published var tab: Int
    /// Whether the app's tabs came up, which hear what is asked of them from then on.
    var shown = false
    init(_ tab: Int) { self.tab = tab }
}

private struct ChosenTab: View {
    @ObservedObject var choice: TabChoice
    var body: some View { ParcelListView(selection: $choice.tab).onAppear { choice.shown = true } }
}

// A delivery its owner marked (`marked_delivered_at`): a delivered step made from the row, never a scan.
extension ParcelLogicTests {
    func testAMarkedRowIsADeliveredParcelWithAMarkedStepThatIsNoScan() throws {
        let id = UUID()
        var parcel = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-02T10:00:00Z")])
        XCTAssertNil(parcel.markedStep)
        XCTAssertEqual(parcel.currentStage, .inTransit)
        let unmarkedUpdate = parcel.feedbackUpdate

        parcel.markedDeliveredAt = "2026-08-09T18:30:00Z"
        let step = try XCTUnwrap(parcel.markedStep)
        XCTAssertEqual(step.stage, .delivered)
        XCTAssertEqual(step.occurredAt, "2026-08-09T18:30:00Z")
        XCTAssertEqual(step.description, "")
        XCTAssertNil(step.location)
        XCTAssertNil(step.place)
        XCTAssertTrue(step.isMarked)
        XCTAssertEqual(parcel.markedStep?.id, step.id, "The same row makes the same step")
        XCTAssertFalse(parcel.trackingEvents.contains(where: \.isMarked))

        // What reads the parcel's state reads it delivered.
        XCTAssertTrue(parcel.isMarkedDelivered)
        XCTAssertEqual(parcel.currentStage, .delivered)
        XCTAssertTrue(parcel.isDelivered)
        XCTAssertFalse(parcel.isActive)
        XCTAssertEqual(parcel.sortedEvents.first, step)
        XCTAssertEqual(parcel.journalEntries.first?.event, step)
        XCTAssertNil(parcel.attention(now: DateParser.date("2026-08-20T10:00:00Z")!), "A marked parcel never reads as quiet")

        // What reads the carrier's scans doesn't see it.
        XCTAssertEqual(parcel.trackingEvents.count, 1)
        XCTAssertEqual(parcel.currentScan?.stage, .inTransit)
        XCTAssertEqual(parcel.feedbackUpdate, unmarkedUpdate, "Marking is no news for the page's question")
        XCTAssertEqual(parcel.quietNoteKey(now: DateParser.date("2026-08-30T10:00:00Z")!), "link.quietLong")

        // Kept as the row: the mark and the carrier's one scan, never the step.
        let stored = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: JSONEncoder.deliveryTracker.encode(parcel))
        XCTAssertEqual(stored.trackingEvents, parcel.trackingEvents)
        XCTAssertEqual(stored.markedDeliveredAt, "2026-08-09T18:30:00Z")

        // A row without the mark has no step.
        parcel.markedDeliveredAt = nil
        XCTAssertNil(parcel.markedStep)
        XCTAssertEqual(parcel.sortedEvents.count, 1)
        XCTAssertEqual(parcel.currentStage, .inTransit)
        // Nor does one whose mark reads as no moment.
        parcel.markedDeliveredAt = "not a date"
        XCTAssertNil(parcel.markedStep)
    }

    func testTheMarkedStepOfAnotherParcelIsAnotherStep() {
        var one = makeParcel()
        var other = makeParcel()
        one.markedDeliveredAt = "2026-08-09T18:30:00Z"
        other.markedDeliveredAt = "2026-08-09T18:30:00Z"
        XCTAssertNotEqual(one.markedStep?.id, other.markedStep?.id)
        XCTAssertNotEqual(one.markedStep?.id, one.id)
        XCTAssertFalse(other.markedStep.map { TrackingEvent.markedID(for: one.id) == $0.id } ?? true)
    }

    func testThePagesMenuMarksTheReadersOwnParcelWithANumberAndTakesTheMarkBack() {
        let id = UUID()
        let parcel = makeParcel(id: id, events: [event(id, .inTransit, "2026-08-02T10:00:00Z")])
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: false, own: true), [
            [.rename, .copyTrackingNumber, .changeCarrier], [.markDelivered, .archive], [.delete],
        ])
        var marked = parcel
        marked.markedDeliveredAt = "2026-08-09T18:30:00Z"
        XCTAssertEqual(ParcelMenuItem.menu(for: marked, onCard: false, own: true)[1], [.unmarkDelivered, .archive])

        // Not someone else's, nor on a card, nor through a viewer's link, nor a copy no longer updated.
        for items in [ParcelMenuItem.menu(for: parcel, onCard: false), ParcelMenuItem.menu(for: parcel, onCard: true, own: true),
                      ParcelMenuItem.menu(for: parcel, onCard: false, reader: true, own: true),
                      ParcelMenuItem.menu(for: parcel, onCard: false, frozen: true, own: true)] {
            XCTAssertFalse(items.joined().contains(.markDelivered))
        }
        // Not an archived one, nor one without a number.
        var archived = parcel
        archived.archivedAt = "2026-08-10T10:00:00Z"
        XCTAssertNil(archived.markDeliveredItem(own: true))
        var numberless = parcel
        numberless.trackingNumber = ""
        XCTAssertNil(numberless.markDeliveredItem(own: true))
        // Nor one whose scans say delivered or returned.
        for stage in [TrackingStage.delivered, .returned] {
            XCTAssertNil(makeParcel(id: id, events: [event(id, stage, "2026-08-02T10:00:00Z")]).markDeliveredItem(own: true), "\(stage)")
        }
        // Any other stage, or no scan yet, may be marked.
        for stage in [TrackingStage.pending, .registered, .outForDelivery, .readyForPickup, .failedAttempt, .exception] {
            XCTAssertEqual(makeParcel(id: id, events: [event(id, stage, "2026-08-02T10:00:00Z")]).markDeliveredItem(own: true), .markDelivered)
        }
        XCTAssertEqual(makeParcel().markDeliveredItem(own: true), .markDelivered)
    }

    @MainActor func testTheMenuItemsReadAsTheirCopy() {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        XCTAssertEqual(localizer.text(ParcelMenuItem.markDelivered.titleKey), "Mark as delivered")
        XCTAssertEqual(localizer.text(ParcelMenuItem.unmarkDelivered.titleKey), "Mark as not delivered")
        XCTAssertEqual(localizer.text("parcel.markedByYou"), "Marked as delivered by you")
    }

    func testAMarkStandsUntilTheLinksRowsOvertakeIt() {
        let id = UUID()
        let mark = "2026-08-09T18:30:00Z"
        XCTAssertTrue(Parcel.markStands(mark, scans: []))
        XCTAssertTrue(Parcel.markStands(mark, scans: [event(id, .inTransit, "2026-08-02T10:00:00Z")]))
        XCTAssertTrue(Parcel.markStands(mark, scans: [event(id, .outForDelivery, "2026-08-09T18:30:00Z")]), "Not newer than the mark")
        // The newest row says delivered or returned.
        XCTAssertFalse(Parcel.markStands(mark, scans: [event(id, .inTransit, "2026-08-01T10:00:00Z"), event(id, .delivered, "2026-08-02T10:00:00Z")]))
        XCTAssertFalse(Parcel.markStands(mark, scans: [event(id, .returned, "2026-08-02T10:00:00Z")]))
        // An older delivery the carrier moved on from doesn't end it.
        XCTAssertTrue(Parcel.markStands(mark, scans: [event(id, .delivered, "2026-08-01T10:00:00Z"), event(id, .inTransit, "2026-08-02T10:00:00Z")]))
        // Any row newer than the mark does.
        XCTAssertFalse(Parcel.markStands(mark, scans: [event(id, .inTransit, "2026-08-10T07:00:00Z")]))
        XCTAssertFalse(Parcel.markStands(mark, scans: [event(id, .pending, "2026-08-10T07:00:00Z")]))
        XCTAssertFalse(Parcel.markStands("not a date", scans: []))
    }

    func testTheMarksCountersAreInTheCatalog() throws {
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        for action in ["parcel-mark-delivered-menu-shown", "parcel-mark-delivered-menu", "parcel-mark-delivered-quiet-shown",
                       "parcel-mark-delivered-quiet", "parcel-mark-delivered-answer-shown", "parcel-mark-delivered-answer",
                       "parcel-mark-delivered-undo"] {
            XCTAssertTrue(catalog.actions.contains(action), action)
        }
        // Counted where they happen, with their outcome: the routes themselves count nothing.
        for method in ["PUT", "DELETE"] {
            XCTAssertNil(catalog.event(path: "/api/packages/43000000-0000-0000-0000-000000000006/delivered", method: method, body: nil))
        }
    }
}

/// The screen as a screen reader finds it.
extension XCTestCase {
    /// Turns the app's accessibility on, as a screen reader does; the result turns it back as it was.
    @MainActor func turnOnAccessibility() throws -> () -> Void {
        let library = try XCTUnwrap(dlopen("/usr/lib/libAccessibility.dylib", RTLD_NOW))
        let get = unsafeBitCast(try XCTUnwrap(dlsym(library, "_AXSApplicationAccessibilityEnabled")), to: (@convention(c) () -> Bool).self)
        let set = unsafeBitCast(try XCTUnwrap(dlsym(library, "_AXSApplicationAccessibilitySetEnabled")), to: (@convention(c) (Bool) -> Void).self)
        let was = get()
        set(true)
        return { set(was) }
    }

    /// How much of the main thread's stack is taken where `work` goes deepest, in bytes.
    @MainActor func mainStackDepth(_ work: () -> Void) -> Int {
        let top = UInt(bitPattern: pthread_get_stackaddr_np(pthread_self()))
        let end = top - UInt(pthread_get_stacksize_np(pthread_self()))
        var mark = 0
        let here = withUnsafeMutablePointer(to: &mark) { UInt(bitPattern: $0) }
        // Nothing uses the stack past this call: it is wiped, and the farthest word written since is the deepest.
        memset(UnsafeMutableRawPointer(bitPattern: end), 0, Int(here - 64 * 1024 - end))
        work()
        var word = end
        while word < here, UnsafePointer<UInt>(bitPattern: word)?.pointee == 0 { word += UInt(MemoryLayout<UInt>.stride) }
        return Int(top - word)
    }

    /// What a screen reader finds in `view`, in order.
    @MainActor func accessibilityElements(_ view: UIView) -> [NSObject] {
        var found: [NSObject] = []
        func visit(_ object: NSObject, depth: Int) {
            guard depth < 80 else { return }
            if object.isAccessibilityElement { found.append(object) }
            if let elements = object.accessibilityElements as? [NSObject] {
                elements.forEach { visit($0, depth: depth + 1) }
            } else if object.accessibilityElementCount() > 0, object.accessibilityElementCount() != NSNotFound {
                (0..<object.accessibilityElementCount()).compactMap { object.accessibilityElement(at: $0) as? NSObject }.forEach { visit($0, depth: depth + 1) }
            } else if let view = object as? UIView {
                view.subviews.forEach { visit($0, depth: depth + 1) }
            }
        }
        visit(view, depth: 0)
        return found
    }

    @MainActor func accessibilityLabels(_ view: UIView) -> [String] {
        accessibilityElements(view).compactMap(\.accessibilityLabel)
    }
}

/// The list read again, which draws the page and not what it gives the same values.
@MainActor private final class ListReads: ObservableObject { @Published var at = Date() }

private struct JournalPage: View {
    @EnvironmentObject private var reads: ListReads
    let parcel: Parcel

    var body: some View {
        let _ = reads.at
        ParcelJournal(parcel: parcel, tint: .orange)
    }
}
