import XCTest
@testable import PeekDeliveryTracker

final class ParcelLinkTests: XCTestCase {
    private let linkID = "k7Qm2xHd9RtW"

    private struct Fixture: Decodable {
        let publicParcel: PublicParcelResponse
        let publicLookup: PublicLookupResponse
    }

    private func fixture() throws -> Fixture {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "ContractFixtures", withExtension: "json"))
        return try JSONDecoder.deliveryTracker.decode(Fixture.self, from: Data(contentsOf: url))
    }

    private func defaults() -> (UserDefaults, String) {
        let suite = "ParcelLinkTests.\(UUID().uuidString)"
        return (UserDefaults(suiteName: suite)!, suite)
    }

    // MARK: - Contract

    func testDecodesThePublicParcelFixtures() throws {
        let fixture = try fixture()

        let viewed = fixture.publicParcel
        XCTAssertEqual(viewed.link.id, linkID)
        XCTAssertEqual(viewed.link.role, .viewer)
        XCTAssertEqual(viewed.link.kind, .lookup)
        XCTAssertFalse(viewed.link.numberShown)
        XCTAssertFalse(viewed.link.canKeep)
        XCTAssertNotNil(viewed.link.forgetAt)
        XCTAssertNil(viewed.package.trackingNumber)
        XCTAssertEqual(viewed.package.numberHint, ParcelNumberHint(head: "", tail: "3456"))
        XCTAssertEqual(viewed.package.carrier, .dpd)
        XCTAssertNil(viewed.package.carrierData.senderName)
        XCTAssertEqual(viewed.package.carrierData.weightKg, 1.2)
        XCTAssertEqual(viewed.package.trackingEvents.first?.stage, .inTransit)

        let looked = fixture.publicLookup
        XCTAssertEqual(looked.link.role, .owner)
        XCTAssertTrue(looked.link.numberShown)
        XCTAssertTrue(looked.link.canKeep)
        XCTAssertEqual(looked.key.count, 43)
        XCTAssertEqual(looked.package.trackingNumber, "TESTPARCEL983456")
        XCTAssertNil(looked.package.numberHint)
        XCTAssertEqual(looked.package.carrierData, PublicPackageCarrierData())
    }

    /// A link's suggestion of the last 4 digits of a phone, and a carrier check's, decode; one for an input this app
    /// doesn't know, from a newer service, is left out, and the rest of the answer still decodes.
    func testAnInputSuggestedDecodesAndOneThisAppDoesNotKnowIsLeftOut() throws {
        func link(_ field: String) throws -> ParcelLink {
            try JSONDecoder.deliveryTracker.decode(ParcelLink.self, from: Data("""
            {"id":"\(linkID)","role":"owner","kind":"lookup","createdAt":"2026-10-01T08:00:00Z","numberShown":true,
             "canKeep":true,"inputSuggested":{"carrier":"j-and-t-cn","field":"\(field)"}}
            """.utf8))
        }
        XCTAssertEqual(try link("phoneDigits").inputSuggested, ParcelLinkInputSuggested(carrier: .jAndTCn, field: .phoneDigits))
        XCTAssertEqual(try link("dpdPostcode").inputSuggested?.field, .dpdPostcode)
        let unknown = try link("somethingNew")
        XCTAssertNil(unknown.inputSuggested)
        XCTAssertEqual(unknown.id, linkID)
        XCTAssertEqual(unknown.role, .owner)
        XCTAssertTrue(unknown.canKeep)

        func answer(_ field: String) throws -> CarrierDetectionResponse {
            try JSONDecoder.deliveryTracker.decode(CarrierDetectionResponse.self, from: Data("""
            {"trackingNumber":"JT0805136742918","carrier":"unknown","asked":["j-and-t"],
             "inputSuggested":{"carrier":"j-and-t-cn","field":"\(field)"}}
            """.utf8))
        }
        XCTAssertEqual(try answer("phoneDigits").inputSuggested, CarrierDetectionInputSuggested(carrier: .jAndTCn, field: .phoneDigits))
        let unknownAnswer = try answer("somethingNew")
        XCTAssertNil(unknownAnswer.inputSuggested)
        XCTAssertEqual(unknownAnswer.trackingNumber, "JT0805136742918")
        XCTAssertEqual(unknownAnswer.carrier, .unknown)
        XCTAssertEqual(unknownAnswer.asked, [.jAndT])

        // The owner's parcel behind the link carries it as an account's does; a viewer's carries none.
        let package = PublicPackage(id: UUID(), trackingNumber: "JT0805136742918", label: "", carrier: .unknown,
                                    createdAt: "2026-10-01T08:00:00Z", syncStatus: .ok, carrierData: PublicPackageCarrierData(),
                                    notificationsMuted: false, trackingEvents: [])
        XCTAssertEqual(Parcel(shared: package, link: try link("phoneDigits")).inputSuggestedPrompt,
                       CarrierInputSuggested(carrier: .jAndTCn, field: .phoneDigits))
        XCTAssertNil(Parcel(shared: package, link: unknown).carrierData?.routing)
        var viewer = try link("phoneDigits")
        viewer.role = .viewer
        XCTAssertNil(Parcel(shared: package, link: viewer).inputSuggestedPrompt)

        // So do the carriers its owner may say deliver it, alone or beside a suggested input.
        let question = CarrierQuestion(kind: .guess, choices: [CarrierQuestionChoicesItem(carriers: [.jAndT])])
        var asking = unknown
        asking.carrierQuestion = question
        XCTAssertEqual(Parcel(shared: package, link: asking).carrierAsk, question)
        asking.role = .viewer
        XCTAssertNil(Parcel(shared: package, link: asking).carrierAsk)
        var both = try link("phoneDigits")
        both.carrierQuestion = question
        XCTAssertEqual(Parcel(shared: package, link: both).carrierAsk, question)
        XCTAssertEqual(Parcel(shared: package, link: both).inputSuggestedPrompt?.carrier, .jAndTCn)
    }

    func testClaimRequestSendsOnlyTheLinkAndItsSuggestedName() throws {
        let named = try JSONEncoder.deliveryTracker.encode(ClaimParcelsRequest(links: [ClaimParcelLink(id: linkID, label: "Moon lamp")]))
        XCTAssertEqual(String(decoding: named, as: UTF8.self), #"{"links":[{"id":"k7Qm2xHd9RtW","label":"Moon lamp"}]}"#)
        let plain = try JSONEncoder.deliveryTracker.encode(ClaimParcelsRequest(links: [ClaimParcelLink(id: linkID)]))
        XCTAssertEqual(String(decoding: plain, as: UTF8.self), #"{"links":[{"id":"k7Qm2xHd9RtW"}]}"#)
        let bought = try JSONEncoder.deliveryTracker.encode(ClaimParcelsRequest(links: [ClaimParcelLink(id: linkID, shop: "Amazon")]))
        XCTAssertEqual(String(decoding: bought, as: UTF8.self), #"{"links":[{"id":"k7Qm2xHd9RtW","shop":"Amazon"}]}"#, "The shop its link names")
    }

    // MARK: - The app's parcel

    func testAHiddenNumberStaysHiddenOnTheAppsParcel() throws {
        let package = try fixture().publicParcel.package
        let parcel = Parcel(shared: package)

        XCTAssertEqual(parcel.id, package.id)
        XCTAssertEqual(parcel.trackingNumber, "")
        XCTAssertEqual(package.numberHint?.masked, "••• 3456")
        XCTAssertEqual(parcel.label, "")
        XCTAssertEqual(parcel.carrier, .dpd)
        XCTAssertEqual(parcel.expectedDelivery, "2026-10-03")
        XCTAssertEqual(parcel.lastSyncedAt, "2026-10-02T08:05:00+00:00")
        XCTAssertEqual(parcel.syncStatus, .ok)
        XCTAssertNil(parcel.trackingURL)
        XCTAssertNil(parcel.dpdPostcode)
        XCTAssertFalse(parcel.isArchived)
        XCTAssertFalse(parcel.notificationsMuted)
        XCTAssertNil(parcel.carrierData?.senderName)
        XCTAssertEqual(parcel.carrierData?.weightKg, 1.2)
        XCTAssertEqual(parcel.carrierData?.destinationCountry, "CH")
        XCTAssertEqual(parcel.trackingEvents, package.trackingEvents)
        XCTAssertEqual(parcel.currentStage, .inTransit)
        XCTAssertEqual(parcel.displayStatus.key, "stage.in_transit")
    }

    func testAShownNumberIsTheAppsParcelNumber() throws {
        let parcel = Parcel(shared: try fixture().publicLookup.package)

        XCTAssertEqual(parcel.trackingNumber, "TESTPARCEL983456")
        XCTAssertEqual(parcel.trackingNumbers.map(\.number), ["TESTPARCEL983456"])
        XCTAssertEqual(parcel.currentStage, .pending)
        XCTAssertTrue(parcel.displayStatus.syncing)
    }

    func testPlacesAndTheSharedCarrierDataReachTheAppsParcel() throws {
        let json = """
        {
          "id": "43000000-0000-0000-0000-000000000005",
          "tracking_number": "TESTPARCEL654321",
          "number_hint": null,
          "label": "",
          "carrier": "asendia",
          "created_at": "2026-10-01T08:00:00+00:00",
          "expected_delivery": "2026-10-04",
          "last_status_text": "Out for delivery",
          "last_synced_at": "2026-10-02T08:05:00+00:00",
          "sync_status": "ok",
          "sync_error": null,
          "tracking_url": null,
          "dpd_postcode": null,
          "carrier_data": {
            "active_tracking_carrier": "swiss-post",
            "active_tracking_number": "990000000000000001",
            "original_carrier": "asendia",
            "original_tracking_number": "TESTPARCEL654321",
            "tracking_provider": "17TRACK",
            "carrier_answered": true,
            "auto_changed_from": "unknown",
            "auto_changed_to": "asendia",
            "auto_changed_at": "2026-10-01T09:00:00+00:00",
            "sender_name": "Example Shop",
            "swiss_post_ready": true,
            "expected_delivery_from": "2026-10-03",
            "pickup_point": "Example Kiosk\\nBahnhofstrasse 1, 8000 Zürich",
            "dimensions_text": "30 × 20 × 10 cm",
            "weight_kg": 0.8,
            "import_charges": { "currency": "EUR", "customs": 23.41, "carrier_fee": 11, "carrier_fee_online": 8.09 },
            "destination_country": "CH",
            "receiver_name": "Never shared",
            "receiver_address": "Never shared",
            "signed_by": "Never shared",
            "signed_by_recipient": true,
            "routing": { "input_needed": { "carrier": "dpd", "field": "dpdPostcode" } }
          },
          "archived_at": null,
          "notifications_muted": false,
          "tracking_events": [{
            "id": "44000000-0000-0000-0000-000000000005",
            "package_id": "43000000-0000-0000-0000-000000000005",
            "stage": "out_for_delivery",
            "description": "Out for delivery",
            "location": "Zürich, CH",
            "occurred_at": "2026-10-02T08:05:00+00:00",
            "place": { "latitude": 47.37, "longitude": 8.54, "precision": "city", "country": "CH", "name": "Zürich" }
          }]
        }
        """
        let package = try JSONDecoder.deliveryTracker.decode(PublicPackage.self, from: Data(json.utf8))
        let parcel = Parcel(shared: package)
        let data = try XCTUnwrap(parcel.carrierData)

        XCTAssertEqual(parcel.trackingEvents.first?.place, EventPlace(latitude: 47.37, longitude: 8.54, precision: .city, country: "CH", name: "Zürich"))
        XCTAssertEqual(parcel.currentStage, .outForDelivery)
        XCTAssertEqual(parcel.activeTrackingCarrier, .swissPost)
        XCTAssertEqual(parcel.displayedCarrier, CarrierID(rawValue: "asendia"))
        XCTAssertEqual(parcel.trackingNumbers.map(\.number), ["990000000000000001", "TESTPARCEL654321"])
        XCTAssertEqual(data.trackingProvider, "17TRACK")
        XCTAssertEqual(data.carrierAnswered, true)
        XCTAssertEqual(data.autoChangedFrom, .unknown)
        XCTAssertEqual(data.autoChangedTo, CarrierID(rawValue: "asendia"))
        XCTAssertEqual(data.autoChangedAt, "2026-10-01T09:00:00+00:00")
        XCTAssertEqual(data.senderName, "Example Shop")
        XCTAssertEqual(data.swissPostReady, true)
        XCTAssertEqual(data.expectedDeliveryFrom, "2026-10-03")
        XCTAssertEqual(PickupPoint(data.pickupPoint)?.name, "Example Kiosk")
        XCTAssertEqual(data.dimensionsText, "30 × 20 × 10 cm")
        XCTAssertEqual(data.weightKg, 0.8)
        XCTAssertEqual(data.importCharges, ImportCharges(currency: "EUR", customs: 23.41, carrierFee: 11, carrierFeeOnline: 8.09))
        XCTAssertEqual(data.destinationCountry, "CH")
        // Whatever else a response carried, the parcel shows only what a link shares.
        XCTAssertNil(data.receiverName)
        XCTAssertNil(data.receiverAddress)
        XCTAssertNil(data.signedBy)
        XCTAssertNil(data.signedByRecipient)
        XCTAssertNil(data.routing)
        XCTAssertNil(data.originalPackageID)
        XCTAssertNil(data.originalTrackingURL)
        XCTAssertNil(data.dpdPostcodeVerified)
        XCTAssertNil(parcel.inputNeededPrompt)
    }

    /// The point a parcel waits at: its name and address while the parcel waits there, and none before, after or where the
    /// carrier names none.
    func testAParcelWaitsAtThePointItsCarrierNamesWhileItIsReadyForPickup() {
        func waitingAt(_ stage: TrackingStage, _ point: String?) -> PickupPoint? {
            let id = UUID()
            let scan = TrackingEvent(id: UUID(), packageID: id, stage: stage, description: "Example", location: nil, occurredAt: "2026-10-02T08:05:00Z")
            return Parcel(shared: PublicPackage(id: id, trackingNumber: "TESTPARCEL654321", label: "", carrier: .dpd,
                                                createdAt: "2026-10-01T08:00:00Z", syncStatus: .ok,
                                                carrierData: PublicPackageCarrierData(pickupPoint: point),
                                                notificationsMuted: false, trackingEvents: [scan])).waitingAt
        }
        let point = waitingAt(.readyForPickup, "Example Kiosk\nBahnhofstrasse 1, 8000 Zürich")
        XCTAssertEqual(point?.name, "Example Kiosk")
        XCTAssertEqual(point?.address, "Bahnhofstrasse 1, 8000 Zürich")
        XCTAssertEqual(point?.query, "Example Kiosk, Bahnhofstrasse 1, 8000 Zürich")
        for stage in [TrackingStage.outForDelivery, .delivered, .returned] {
            XCTAssertNil(waitingAt(stage, "Example Kiosk\nBahnhofstrasse 1, 8000 Zürich"))
        }
        XCTAssertNil(waitingAt(.readyForPickup, nil))
        XCTAssertNil(waitingAt(.readyForPickup, " \n "))
    }

    /// Who the parcel is for, who took it and where it was addressed to: the server sends them to the link's owner alone,
    /// and a viewer's parcel would not take them.
    @MainActor func testTheOwnersParcelNamesItsRecipientAndAViewersDoesNot() {
        let id = UUID()
        let package = PublicPackage(
            id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-10-01T08:00:00Z", syncStatus: .ok,
            carrierData: PublicPackageCarrierData(receiverName: "Alex Example", receiverAddress: "1 Sample Street\n9999 Sampletown",
                                                  signedBy: "N. Example", signedByRecipient: true),
            notificationsMuted: false,
            trackingEvents: [TrackingEvent(id: UUID(), packageID: id, stage: .delivered, description: "", occurredAt: "2026-10-02T08:00:00Z")]
        )
        func parcel(_ role: ParcelLinkRole) -> Parcel {
            Parcel(shared: package, link: ParcelLink(id: "22222222222A", role: role, kind: .lookup, createdAt: "2026-10-01T08:00:00Z",
                                                     numberShown: true, canKeep: true))
        }
        let own = parcel(.owner), viewed = parcel(.viewer)
        XCTAssertEqual(own.carrierData?.receiverName, "Alex Example")
        XCTAssertEqual(Localizer().receivedBy(own), "N. Example")
        XCTAssertEqual(own.deliveryAddress, "1 Sample Street\n9999 Sampletown")
        XCTAssertEqual(own.carrierData?.signedByRecipient, true)
        XCTAssertNil(viewed.carrierData?.receiverName)
        XCTAssertNil(Localizer().receivedBy(viewed))
        XCTAssertNil(viewed.deliveryAddress)
    }

    // MARK: - Keeping

    func testClaimOutcomesNameWhatTheSheetDoesNext() throws {
        let kept = UUID()
        let json = """
        {"results":[
          {"id":"\(linkID)","outcome":"kept","packageId":"\(kept.uuidString)"},
          {"id":"22222222222A","outcome":"already","packageId":"\(kept.uuidString)"},
          {"id":"22222222222B","outcome":"quota"},
          {"id":"22222222222C","outcome":"unavailable"}
        ]}
        """
        let response = try JSONDecoder.deliveryTracker.decode(ClaimParcelsResponse.self, from: Data(json.utf8))

        XCTAssertEqual(ParcelLinkClaim(response: response, linkID: linkID), .added(kept))
        XCTAssertEqual(ParcelLinkClaim(response: response, linkID: "22222222222A"), .already(kept))
        XCTAssertEqual(ParcelLinkClaim(response: response, linkID: "22222222222B"), .full)
        XCTAssertEqual(ParcelLinkClaim(response: response, linkID: "22222222222C"), .unavailable)
        XCTAssertNil(ParcelLinkClaim(response: response, linkID: "22222222222D"))
        XCTAssertNil(ParcelLinkClaim(response: ClaimParcelsResponse(results: []), linkID: linkID))
    }

    @MainActor func testAnAddedParcelClosesTheSheetAndReachesTheListOnceItHasGone() throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let store = ParcelLinkStore(defaults: defaults, read: { _, _ in nil })
        let kept = UUID()
        store.open(ParcelLinkRoute(id: linkID, name: "Moon lamp"))

        store.resolve(.added(kept))
        XCTAssertNil(store.route)
        XCTAssertNil(store.arrival, "The list waits for the sheet to leave the screen")
        store.dismissed()
        XCTAssertEqual(store.arrival, .added(kept))
        store.consumeArrival()
        XCTAssertNil(store.arrival)
        store.dismissed()
        XCTAssertNil(store.arrival, "An arrival is announced once")
    }

    @MainActor func testGiftWordsArriveFromTheServiceAfterDelivery() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        var answer = try fixture().publicParcel
        answer.link.gift = true
        let store = ParcelLinkStore(defaults: defaults, read: { _, _ in answer })
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        XCTAssertNil(store.route?.name)
        XCTAssertNil(store.route?.note)
        XCTAssertNil(store.route?.from)
        answer.package.trackingEvents[0].stage = .delivered
        answer.link.giftWords = GiftWords(name: "Trail shoes", note: "Happy birthday!", from: "Sam", shop: "amazon")
        await store.load()
        XCTAssertEqual(store.route?.name, "Trail shoes")
        XCTAssertEqual(store.route?.note, "Happy birthday!")
        XCTAssertEqual(store.route?.from, "Sam")
        XCTAssertEqual(store.route?.shop, "Amazon", "The shop its sender chose to show, as a shop's name is stored")
    }

    @MainActor func testOtherOutcomesStayOnTheSheet() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let shown = try fixture().publicParcel
        let store = ParcelLinkStore(defaults: defaults, read: { _, _ in shown })
        let existing = UUID()
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        XCTAssertEqual(store.phase, .shown(shown))

        store.resolve(.full)
        XCTAssertEqual(store.claim, .full)
        XCTAssertNotNil(store.route)

        store.resolve(.already(existing))
        XCTAssertEqual(store.claim, .already(existing))
        XCTAssertNotNil(store.route)
        store.openExisting(existing)
        XCTAssertNil(store.route)
        store.dismissed()
        XCTAssertEqual(store.arrival, .open(existing))
        store.consumeArrival()

        store.open(ParcelLinkRoute(id: linkID))
        XCTAssertNil(store.claim, "A link opened again starts afresh")
        store.resolve(.unavailable)
        XCTAssertEqual(store.phase, .unavailable)
        XCTAssertNotNil(store.route)
        store.close()
        store.dismissed()
        XCTAssertNil(store.arrival)
    }

    // MARK: - Reading

    @MainActor func testReadingALinkShowsItOrSaysWhyNot() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let shown = try fixture().publicParcel
        var answer: Result<PublicParcelResponse?, Error> = .success(shown)
        var asked: [String] = []
        let store = ParcelLinkStore(defaults: defaults, read: { id, _ in asked.append(id); return try answer.get() })

        await store.load()
        XCTAssertTrue(asked.isEmpty, "Nothing is read until a link opens")

        store.open(ParcelLinkRoute(id: linkID, name: "Moon lamp"))
        XCTAssertEqual(store.phase, .loading)
        await store.load()
        XCTAssertEqual(store.phase, .shown(shown))
        XCTAssertEqual(asked, [linkID], "Only the id is sent, never the name")

        // A failed refresh keeps the parcel on screen.
        answer = .failure(URLError(.notConnectedToInternet))
        await store.load()
        XCTAssertEqual(store.phase, .shown(shown))
        XCTAssertEqual(store.refreshFailure, .offline)
        answer = .success(shown)
        await store.load()
        XCTAssertNil(store.refreshFailure)

        // A link that stops leading anywhere replaces it.
        answer = .success(nil)
        await store.load()
        XCTAssertEqual(store.phase, .unavailable)

        for (error, failure) in [
            (URLError(.timedOut) as Error, ParcelLinkFailure.offline),
            (ServerDown(unanswered: true), .offline),
            (ServerDown(), .service),
            (DeliveryAPIError.rateLimited(30), .rateLimited),
            (DeliveryAPIError.serviceFailed(502), .service),
            (DeliveryAPIError.invalidResponse, .service),
        ] {
            store.open(ParcelLinkRoute(id: linkID))
            answer = .failure(error)
            await store.load()
            XCTAssertEqual(store.phase, .failed(failure))
        }
        XCTAssertEqual(ParcelLinkFailure.offline.messageKey, "error.connection")
        XCTAssertEqual(ParcelLinkFailure.rateLimited.messageKey, "error.rateLimited")
        XCTAssertNil(ParcelLinkFailure(CancellationError()))
        XCTAssertNil(ParcelLinkFailure(URLError(.cancelled)))
    }

    @MainActor func testTheSheetReadsAgainUntilTheCheckItWaitsForLands() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        var checked = try fixture().publicParcel
        checked.package.syncStatus = .ok
        checked.checkQueued = nil
        var queued = checked
        queued.checkQueued = true
        var first = checked
        first.package.syncStatus = .pending

        // A check queued on opening: read again after 1 s, then 1.5 s, until an answer no longer waits for it.
        var answers = [queued, queued, checked]
        var reads = 0
        let store = ParcelLinkStore(defaults: defaults, read: { _, _ in reads += 1; return answers.isEmpty ? checked : answers.removeFirst() })
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        var waits: [Duration] = []
        await store.followCheck(sleep: { waits.append($0) })
        XCTAssertEqual(waits, [.seconds(1), .seconds(1.5)])
        XCTAssertEqual(reads, 3)
        XCTAssertEqual(store.phase, .shown(checked))

        // Nothing on its way: nothing read again.
        waits = []
        await store.followCheck(sleep: { waits.append($0) })
        XCTAssertEqual(waits, [])
        XCTAssertEqual(reads, 3)

        // A first check that never lands is read for about three minutes, ten seconds apart at most.
        answers = Array(repeating: first, count: 30)
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        await store.followCheck(sleep: { waits.append($0) })
        XCTAssertEqual(waits.count, 22)
        XCTAssertEqual(waits.last, .seconds(10))
        XCTAssertLessThan(waits.dropLast().reduce(Duration.zero, +), .seconds(180))
        XCTAssertGreaterThanOrEqual(waits.reduce(Duration.zero, +), .seconds(180))

        // The link opened again, or the service asking for a pause, ends the reads.
        answers = Array(repeating: queued, count: 30)
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        reads = 0
        await store.followCheck(sleep: { _ in store.open(ParcelLinkRoute(id: self.linkID)) })
        XCTAssertEqual(reads, 0)
        var paused = false
        let limited = ParcelLinkStore(defaults: defaults, read: { _, _ in
            if paused { throw DeliveryAPIError.rateLimited(30) }
            paused = true
            return queued
        })
        limited.open(ParcelLinkRoute(id: linkID))
        await limited.load()
        waits = []
        await limited.followCheck(sleep: { waits.append($0) })
        XCTAssertEqual(waits, [.seconds(1)])
        XCTAssertEqual(limited.refreshFailure, .rateLimited)
        XCTAssertEqual(limited.phase, .shown(queued))
    }

    /// The app gone from the screen reads nothing more, however long the check takes; back on it, the sheet reads at once
    /// and goes on as before.
    @MainActor func testTheSheetReadsNothingWhileTheAppIsAway() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        var checked = try fixture().publicParcel
        checked.package.syncStatus = .ok
        checked.checkQueued = nil
        var queued = checked
        queued.checkQueued = true
        var reads = 0
        let store = ParcelLinkStore(defaults: defaults, read: { _, _ in reads += 1; return reads < 3 ? queued : checked })
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()

        var waits: [Duration] = []
        let following = Task { await store.followCheck(sleep: { waits.append($0); if waits.count == 1 { store.setOnScreen(false) } }) }
        while waits.isEmpty { try await Task.sleep(for: .milliseconds(5)) }
        try await Task.sleep(for: .milliseconds(200))
        XCTAssertEqual(waits, [.seconds(1)])
        XCTAssertEqual(reads, 1)
        XCTAssertTrue(store.catchingUp)

        store.setOnScreen(true)
        await following.value
        XCTAssertEqual(waits, [.seconds(1), .seconds(1.5)])
        XCTAssertEqual(reads, 3)
        XCTAssertFalse(store.catchingUp)

        // The sheet closed while the app is away: its reads end there.
        reads = 0
        waits = []
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        let closed = Task { await store.followCheck(sleep: { waits.append($0); store.setOnScreen(false) }) }
        try await Task.sleep(for: .milliseconds(50))
        closed.cancel()
        await closed.value
        XCTAssertEqual(reads, 1)
    }

    @MainActor func testALinksParcelCheckedWithItsCarrierAsItOpensShimmersSaysSoAndCountsTheCheck() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let start = DateParser.date("2026-12-13T09:30:00Z")!
        let at = { (seconds: TimeInterval) in DateParser.isoString(start.addingTimeInterval(seconds)) }
        // A lookup last checked two hours ago, which opening its link checks with its carrier again.
        var settled = try fixture().publicParcel
        settled.checkQueued = nil
        settled.package.syncStatus = .ok
        settled.package.lastSyncedAt = at(-7_200)
        settled.package.checkedAt = at(-7_200)
        settled.package.newsAt = at(-10_800)
        var checking = settled
        checking.checkQueued = true
        checking.package.checkingSince = at(0)
        checking.package.checkingReason = .opened
        var answered = settled
        answered.package.lastSyncedAt = at(4)
        answered.package.checkedAt = at(4)
        answered.package.newsAt = at(4)

        let clock = LinkCheckClock(start)
        var counted: [String] = []
        var reasons: [CheckingReason?] = []
        var answer = checking
        // Time moves only as the link is read: the store's own waits never end.
        let store = ParcelLinkStore(defaults: defaults, read: { _, _ in answer },
                                    checks: ParcelChecks { counted.append($0); reasons.append($1) },
                                    checkClock: ParcelCheckClock(now: { clock.now }, sleep: { _ in throw CancellationError() }))

        // Shown on the first read, at once, and still at it from 10 s.
        store.open(ParcelLinkRoute(id: linkID))
        XCTAssertNil(store.check)
        await store.load()
        XCTAssertEqual(store.check, .checking)
        XCTAssertEqual(counted, ["parcel-checking-shown"])
        clock.now = start.addingTimeInterval(11)
        await store.load()
        XCTAssertEqual(store.check, .slow)

        // The carrier answered with a scan: the card reads as before, and the news is counted once.
        answer = answered
        clock.now = start.addingTimeInterval(12)
        await store.load()
        XCTAssertNil(store.check)
        await store.load()
        XCTAssertEqual(counted, ["parcel-checking-shown", "parcel-checking-news"])
        // Each with what started the check, as the read said.
        XCTAssertEqual(reasons, [.opened, .opened])

        // Opened again, a check its carrier never answers gives up at 45 s and says so until a later check answers.
        answer = checking
        counted = []
        clock.now = start.addingTimeInterval(20)
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        XCTAssertEqual(store.check, .checking)
        clock.now = start.addingTimeInterval(66)
        await store.load()
        XCTAssertEqual(store.check, .failed)
        XCTAssertEqual(counted, ["parcel-checking-shown", "parcel-checking-no-answer"])
        answer = settled
        await store.load()
        XCTAssertEqual(store.check, .failed)
        answer.package.checkedAt = at(70)
        answer.package.lastSyncedAt = at(70)
        await store.load()
        XCTAssertNil(store.check)

        // Closing the sheet forgets a check under way, and counts nothing more of it.
        answer = checking
        counted = []
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        XCTAssertEqual(store.check, .checking)
        store.close()
        XCTAssertNil(store.check)
        XCTAssertEqual(counted, ["parcel-checking-shown"])

        // The card reads the mark; the copy this iPhone keeps of a followed link never does.
        XCTAssertEqual(Parcel(shared: checking.package).checkingSince, at(0))
        XCTAssertEqual(Parcel(shared: checking.package).checkedAt, at(-7_200))
        XCTAssertNil(Parcel(shared: checking.package, link: checking.link).checkingSince)
        XCTAssertEqual(Parcel(shared: checking.package).checkingReason, .opened)
        XCTAssertNil(Parcel(shared: checking.package, link: checking.link).checkingReason)
    }

    @MainActor func testTheSheetIsCatchingUpWhileTheCheckOpeningTheLinkQueuedIsOnItsWay() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        var checked = try fixture().publicParcel
        checked.package.syncStatus = .ok
        checked.checkQueued = nil
        var queued = checked
        queued.checkQueued = true

        // Opening the link queued a check: catching up from the first answer until the check lands.
        var answers = [queued, queued, checked]
        let store = ParcelLinkStore(defaults: defaults, read: { _, _ in answers.isEmpty ? checked : answers.removeFirst() })
        store.open(ParcelLinkRoute(id: linkID))
        XCTAssertFalse(store.catchingUp)
        await store.load()
        XCTAssertTrue(store.catchingUp)
        var seen: [Bool] = []
        await store.followCheck(sleep: { _ in seen.append(store.catchingUp) })
        XCTAssertEqual(seen, [true, true])
        XCTAssertFalse(store.catchingUp)

        // A check that has not landed once the quick reads end holds nothing back, nor does a later answer about it.
        answers = Array(repeating: queued, count: 30)
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        XCTAssertTrue(store.catchingUp)
        await store.followCheck(sleep: { _ in })
        XCTAssertFalse(store.catchingUp)
        await store.load()
        XCTAssertFalse(store.catchingUp)

        // Opening a link again starts over.
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        XCTAssertTrue(store.catchingUp)
    }

    @MainActor func testABuildWithoutAServerNeverReadsALink() async {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://links.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true, appGroupIdentifier: "links.test")
        let store = ParcelLinkStore(defaults: defaults, configuration: demo)
        store.open(ParcelLinkRoute(id: linkID))
        await store.load()
        // A request to this host would fail, and read as trouble rather than as a link that leads nowhere.
        XCTAssertEqual(store.phase, .unavailable)
    }

    @MainActor func testTheLinkIsReadWithoutSignInCookiesOrAnOwnerKey() async throws {
        let transport = LinkTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = LinkTestURLProtocol.configuration
        let body = try JSONEncoder.deliveryTracker.encode(try fixture().publicParcel)
        nonisolated(unsafe) var requests: [URLRequest] = []
        nonisolated(unsafe) var answer: (Int, [String: String], Data) = (200, [:], body)
        LinkTestURLProtocol.handler = { request in requests.append(request); return answer }

        let shown = try await DeliveryAPIClient.publicParcel(linkID: linkID, configuration: configuration, transport: transport)
        XCTAssertEqual(shown?.link.id, linkID)
        XCTAssertEqual(shown?.package.numberHint?.masked, "••• 3456")
        let request = try XCTUnwrap(requests.first)
        XCTAssertEqual(request.httpMethod, "GET")
        XCTAssertEqual(request.url?.absoluteString, "https://links.test/api/public/parcels/\(linkID)")
        XCTAssertFalse(request.httpShouldHandleCookies)
        for header in ["Authorization", "Cookie", "X-Parcel-Key"] {
            XCTAssertNil(request.value(forHTTPHeaderField: header), header)
        }

        answer = (404, [:], Data(#"{"error":"Parcel unavailable"}"#.utf8))
        let gone = try await DeliveryAPIClient.publicParcel(linkID: linkID, configuration: configuration, transport: transport)
        XCTAssertNil(gone)

        answer = (429, ["Retry-After": "12"], Data(#"{"error":"Too many requests. Try again shortly."}"#.utf8))
        do {
            _ = try await DeliveryAPIClient.publicParcel(linkID: linkID, configuration: configuration, transport: transport)
            XCTFail("Expected a rate limit")
        } catch DeliveryAPIError.rateLimited(let seconds) {
            XCTAssertEqual(seconds, 12)
        }

        for (status, data) in [(503, Data()), (200, Data("{}".utf8))] {
            answer = (status, [:], data)
            do {
                _ = try await DeliveryAPIClient.publicParcel(linkID: linkID, configuration: configuration, transport: transport)
                XCTFail("Expected a failure")
            } catch {
                XCTAssertEqual(ParcelLinkFailure(error), .service)
            }
        }
    }

    @MainActor func testARefusalIsAskedWithoutSignInOrCookies() async throws {
        let transport = LinkTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var requests: [URLRequest] = []
        nonisolated(unsafe) var answer: (Int, [String: String], Data) = (200, [:], Data(#"{"refused":true}"#.utf8))
        LinkTestURLProtocol.handler = { request in requests.append(request); return answer }
        let question = NumberRefusalRequest(trackingNumber: "SYNTHREFUSAL01", carrier: .nzCouriers)

        let refused = try await DeliveryAPIClient.numberRefusal(question, configuration: LinkTestURLProtocol.configuration, transport: transport)
        XCTAssertTrue(refused)
        let request = try XCTUnwrap(requests.first)
        XCTAssertEqual(request.httpMethod, "POST")
        XCTAssertEqual(request.url?.absoluteString, "https://links.test/api/public/refusal")
        XCTAssertFalse(request.httpShouldHandleCookies)
        for header in ["Authorization", "Cookie", "X-Parcel-Key"] {
            XCTAssertNil(request.value(forHTTPHeaderField: header), header)
        }
        let body = try XCTUnwrap(JSONSerialization.jsonObject(with: LinkTestURLProtocol.body(of: request)) as? [String: String])
        XCTAssertEqual(body, ["carrier": "nz-couriers", "trackingNumber": "SYNTHREFUSAL01"])

        for (status, data) in [(429, Data()), (200, Data("{}".utf8))] {
            answer = (status, [:], data)
            do {
                _ = try await DeliveryAPIClient.numberRefusal(question, configuration: LinkTestURLProtocol.configuration, transport: transport)
                XCTFail("Expected a failure")
            } catch {}
        }
    }

    @MainActor func testKeepingSendsTheSuggestedNameUnderTheAccountAndReloadsTheList() async throws {
        let transport = LinkTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = LinkTestURLProtocol.configuration
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let kept = Parcel(id: UUID(), trackingNumber: "TESTPARCEL983456", label: "Moon lamp", carrier: .dpd,
                          createdAt: "2026-10-02T08:00:00Z", syncStatus: .pending, notificationsMuted: false)
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [kept]))
        nonisolated(unsafe) var claims: [(authorization: String?, body: String)] = []
        nonisolated(unsafe) var outcome = "kept"
        LinkTestURLProtocol.handler = { request in
            switch request.url?.path {
            case "/auth/v1/verify": return (200, [:], signedIn)
            case "/api/packages/claim":
                claims.append((request.value(forHTTPHeaderField: "Authorization"), String(decoding: LinkTestURLProtocol.body(of: request), as: UTF8.self)))
                let id = outcome == "quota" ? "" : #","packageId":"\#(kept.id.uuidString)""#
                return (200, [:], Data(#"{"results":[{"id":"k7Qm2xHd9RtW","outcome":"\#(outcome)"\#(id)}]}"#.utf8))
            case "/api/packages": return (200, [:], list)
            default: return (404, [:], Data())
            }
        }
        let session = SessionStore(configuration: configuration, persistence: LinkTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport)

        do {
            _ = try await store.keep(ParcelLinkRoute(id: linkID))
            XCTFail("Keeping needs an account")
        } catch {
            XCTAssertTrue(claims.isEmpty)
        }

        try await session.verifyCode(email: "test@example.com", code: "123456")
        let claim = try await store.keep(ParcelLinkRoute(id: linkID, name: "Moon lamp"))
        XCTAssertEqual(claim, .added(kept.id))
        XCTAssertEqual(claims.last?.authorization, "Bearer access")
        XCTAssertEqual(claims.last?.body, #"{"links":[{"id":"k7Qm2xHd9RtW","label":"Moon lamp"}]}"#)
        XCTAssertEqual(store.parcels.map(\.id), [kept.id], "The kept parcel is on the list before the sheet closes")

        outcome = "quota"
        let full = try await store.keep(ParcelLinkRoute(id: linkID))
        XCTAssertEqual(full, .full)
        XCTAssertEqual(claims.last?.body, #"{"links":[{"id":"k7Qm2xHd9RtW"}]}"#)
    }

    // MARK: - Across sign-in

    @MainActor func testALinkOpenedBeforeSigningInComesBackOnceForSevenDays() {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        var now = Date(timeIntervalSince1970: 1_790_000_000)
        let link = ParcelLinkRoute(id: linkID, name: "Moon lamp", shop: "amazon.fr")
        let store = ParcelLinkStore(defaults: defaults, now: { now }, read: { _, _ in nil })

        store.open(link)
        store.resume()
        XCTAssertNil(store.remembered, "Looking at a link does not remember it")

        store.rememberForSignIn()
        XCTAssertEqual(store.route, link, "Sign-in happens over the sheet")
        XCTAssertEqual(store.remembered, link)

        // The app may be relaunched by the sign-in round trip.
        now += 6 * 86_400
        let relaunched = ParcelLinkStore(defaults: defaults, now: { now }, read: { _, _ in nil })
        XCTAssertNil(relaunched.route, "Nothing reopens until someone is signed in")
        relaunched.resume()
        XCTAssertEqual(relaunched.route, link)
        XCTAssertEqual(relaunched.phase, .loading)

        // Added: the link is settled.
        relaunched.resolve(.added(UUID()))
        XCTAssertNil(relaunched.remembered)
        relaunched.resume()
        XCTAssertNil(relaunched.route)
    }

    /// A notification's parcel, or a friend's page, shows in front of a link left open. One whose parcel is being kept
    /// stays until it is.
    @MainActor func testALinkLeftOpenMakesWayUnlessItsParcelIsBeingKept() {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let link = ParcelLinkRoute(id: linkID)
        let store = ParcelLinkStore(defaults: defaults, read: { _, _ in nil })
        store.open(link)
        store.adding = true
        store.makeWay()
        XCTAssertEqual(store.route, link)
        store.adding = false
        store.makeWay()
        XCTAssertNil(store.route)
    }

    @MainActor func testARememberedLinkExpiresAndIsDroppedOnceSettled() {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        var now = Date(timeIntervalSince1970: 1_790_000_000)
        let link = ParcelLinkRoute(id: linkID)
        let other = ParcelLinkRoute(id: "22222222222A")
        let store = ParcelLinkStore(defaults: defaults, now: { now }, read: { _, _ in nil })
        func remember() {
            store.open(link)
            store.rememberForSignIn()
            XCTAssertEqual(store.remembered, link)
        }

        remember()
        now += 7 * 86_400
        XCTAssertNil(store.remembered, "Seven days on, the link is forgotten")
        store.close()
        store.resume()
        XCTAssertNil(store.route)
        XCTAssertNil(defaults.object(forKey: "sdt.pendingParcelLink.v1"))

        // A clock set back does not keep a link alive.
        remember()
        now -= 60
        XCTAssertNil(store.remembered)
        now += 60

        // Closing another link leaves the remembered one alone; closing it forgets it.
        remember()
        store.open(other)
        store.close()
        XCTAssertEqual(store.remembered, link)
        store.resume()
        XCTAssertEqual(store.route, link)
        store.close()
        XCTAssertNil(store.remembered)

        // So does an answer that settles it.
        for claim in [ParcelLinkClaim.already(UUID()), .unavailable] {
            remember()
            store.resume()
            store.resolve(claim)
            XCTAssertNil(store.remembered)
            store.close()
        }
        // No room yet: the link stays for another try.
        remember()
        store.resume()
        store.resolve(.full)
        XCTAssertEqual(store.remembered, link)

        // Only a well-formed link is ever restored.
        defaults.set(Data(#"{"id":"not-a-link","receivedAt":0}"#.utf8), forKey: "sdt.pendingParcelLink.v1")
        XCTAssertNil(store.remembered)
        XCTAssertNil(defaults.object(forKey: "sdt.pendingParcelLink.v1"))
    }

    // MARK: - Following on this iPhone

    @MainActor func testAHandedOverLinkIsReadWithItsKeyWhichIsNeverRemembered() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let key = String(repeating: "K", count: 43)
        var answer = try fixture().publicParcel
        answer.link.role = .owner
        var sent: [String?] = []
        let store = ParcelLinkStore(defaults: defaults, read: { _, key in sent.append(key); return answer })

        store.open(ParcelLinkRoute(id: linkID, name: "Moon lamp", key: key))
        await store.load()
        XCTAssertEqual(sent, [key])
        XCTAssertEqual(store.route?.key, key, "The owner's link keeps its key, for the parcel to come along")

        // Kept for after sign-in, the link goes without its key.
        store.rememberForSignIn()
        XCTAssertEqual(store.remembered?.name, "Moon lamp")
        XCTAssertNil(store.remembered?.key)
        let pending = try XCTUnwrap(defaults.data(forKey: "sdt.pendingParcelLink.v1"))
        XCTAssertFalse(String(decoding: pending, as: UTF8.self).contains(key))

        // A key the link does not answer to as its owner's is dropped, and is not sent again.
        answer.link.role = .viewer
        store.open(ParcelLinkRoute(id: linkID, key: key))
        await store.load()
        XCTAssertNil(store.route?.key)
        await store.load()
        XCTAssertEqual(sent, [key, key, nil])
    }

    @MainActor func testAHandedOverLinkSendsItsKeyInAHeaderAlone() async throws {
        let transport = LinkTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let body = try JSONEncoder.deliveryTracker.encode(try fixture().publicParcel)
        nonisolated(unsafe) var requests: [URLRequest] = []
        LinkTestURLProtocol.handler = { request in requests.append(request); return (200, [:], body) }
        let key = String(repeating: "K", count: 43)

        _ = try await DeliveryAPIClient.publicParcel(linkID: linkID, key: key, configuration: LinkTestURLProtocol.configuration, transport: transport)

        let request = try XCTUnwrap(requests.first)
        XCTAssertEqual(request.url?.absoluteString, "https://links.test/api/public/parcels/\(linkID)")
        XCTAssertEqual(request.value(forHTTPHeaderField: "X-Parcel-Key"), key)
        XCTAssertFalse(request.httpShouldHandleCookies)
        XCTAssertNil(request.value(forHTTPHeaderField: "Authorization"))
    }

    /// Every request to the service names the inputs this app can ask a reader for (`X-Peek-Inputs`), without an
    /// account or signed in: the service suggests the last 4 digits of a phone only to apps that name them.
    @MainActor func testEveryRequestToTheServiceNamesTheInputsThisAppCanAskFor() async throws {
        let transport = LinkTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = LinkTestURLProtocol.configuration
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let parcel = try JSONEncoder.deliveryTracker.encode(try fixture().publicParcel)
        let lookup = try JSONEncoder.deliveryTracker.encode(try fixture().publicLookup)
        let detection = Data(#"{"trackingNumber":"JT0805136742918","carrier":"unknown","inputSuggested":{"carrier":"j-and-t-cn","field":"phoneDigits"}}"#.utf8)
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: []))
        nonisolated(unsafe) var requests: [URLRequest] = []
        LinkTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            guard path.hasPrefix("/api/") else { return (200, [:], signedIn) }
            requests.append(request)
            switch (request.httpMethod ?? "GET", path) {
            case (_, "/api/carriers/detect"), (_, "/api/public/detect"): return (200, [:], detection)
            case ("GET", "/api/packages"): return (200, [:], list)
            case ("POST", "/api/public/parcels"): return (201, [:], lookup)
            default: return (200, [:], parcel)
            }
        }
        let client = DeviceParcelClient.api(configuration: configuration, transport: transport)
        let key = String(repeating: "K", count: 43)

        _ = try await DeliveryAPIClient.publicParcel(linkID: linkID, configuration: configuration, transport: transport)
        _ = try await client.lookup(PublicLookupRequest(trackingNumber: "JT0805136742918"))
        _ = try await client.read(linkID, key, .shown)
        let answer = try await client.detect(CarrierDetectionRequest(trackingNumber: "JT0805136742918"))
        XCTAssertEqual(answer.inputSuggested, CarrierDetectionInputSuggested(carrier: .jAndTCn, field: .phoneDigits))
        _ = try await client.changeCarrier(linkID, key, ParcelLinkCarrierRequest(carrier: .jAndTCn, phoneDigits: "0123"))

        let session = SessionStore(configuration: configuration, persistence: LinkTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        let api = DeliveryAPIClient(configuration: configuration, session: session, transport: transport)
        _ = try await api.listPackages()
        let signedInAnswer = try await api.detectCarrier(trackingNumber: "JT0805136742918")
        XCTAssertEqual(signedInAnswer.inputSuggested?.field, .phoneDigits)

        XCTAssertEqual(requests.map { "\($0.httpMethod ?? "") \($0.url?.path ?? "")" }, [
            "GET /api/public/parcels/\(linkID)",
            "POST /api/public/parcels",
            "GET /api/public/parcels/\(linkID)",
            "POST /api/public/detect",
            "PATCH /api/public/parcels/\(linkID)/carrier",
            "GET /api/packages",
            "POST /api/carriers/detect",
        ])
        for request in requests {
            XCTAssertEqual(request.value(forHTTPHeaderField: "X-Peek-Inputs"), "phoneDigits, carrierQuestion", request.url?.path ?? "")
            // And the app, which the server serves its notice to.
            let app = request.value(forHTTPHeaderField: "X-Peek-App") ?? ""
            XCTAssertNotNil(app.range(of: #"^(iphone|ipad|mac) \d+(\.\d+)+ \d+$"#, options: .regularExpression), request.url?.path ?? "")
        }
        XCTAssertEqual(URLRequest.peekInputs, "phoneDigits, carrierQuestion")
    }

    @MainActor func testALinkReadWithNothingOnScreenSaysSo() async throws {
        let transport = LinkTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let body = try JSONEncoder.deliveryTracker.encode(try fixture().publicParcel)
        nonisolated(unsafe) var requests: [URLRequest] = []
        LinkTestURLProtocol.handler = { request in requests.append(request); return (200, [:], body) }
        let client = DeviceParcelClient.api(configuration: LinkTestURLProtocol.configuration, transport: transport)

        _ = try await client.read(linkID, nil, .shown)
        _ = try await client.read(linkID, nil, .hidden)

        XCTAssertEqual(requests.map { $0.url?.absoluteString }, ["https://links.test/api/public/parcels/\(linkID)",
                                                                 "https://links.test/api/public/parcels/\(linkID)?hidden=true"])
    }

    /// A change of carrier goes to the same link with its key, and with the proof a lookup takes: it asks a carrier as
    /// one does. The service's 404 says the link is gone; a day's lookups spent are told as for a lookup.
    @MainActor func testACarrierChangeMovesTheSameLinkWithItsKey() async throws {
        let transport = LinkTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let moved = try JSONEncoder.deliveryTracker.encode(try fixture().publicParcel)
        nonisolated(unsafe) var requests: [URLRequest] = []
        nonisolated(unsafe) var answer = (200, moved)
        LinkTestURLProtocol.handler = { request in requests.append(request); return (answer.0, [:], answer.1) }
        let client = DeviceParcelClient.api(configuration: LinkTestURLProtocol.configuration, transport: transport)
        let key = String(repeating: "K", count: 43)
        let change = ParcelLinkCarrierRequest(carrier: .dpd, trackingURL: "https://example.com/track", dpdPostcode: "75001",
                                              lookupCountryHint: "FR", language: "fr")

        let response = try await client.changeCarrier(linkID, key, change)

        XCTAssertNotNil(response)
        let request = try XCTUnwrap(requests.first)
        XCTAssertEqual(request.httpMethod, "PATCH")
        XCTAssertEqual(request.url?.absoluteString, "https://links.test/api/public/parcels/\(linkID)/carrier")
        XCTAssertEqual(request.value(forHTTPHeaderField: "X-Parcel-Key"), key)
        XCTAssertEqual(request.value(forHTTPHeaderField: "X-Native-Verification"), "1")
        XCTAssertFalse(request.httpShouldHandleCookies)
        XCTAssertNil(request.value(forHTTPHeaderField: "Authorization"))
        let body = try XCTUnwrap(JSONSerialization.jsonObject(with: LinkTestURLProtocol.body(of: request)) as? [String: String])
        XCTAssertEqual(body, ["carrier": "dpd", "trackingUrl": "https://example.com/track", "dpdPostcode": "75001",
                              "lookupCountryHint": "FR", "language": "fr"])

        answer = (404, Data(#"{"error":"Parcel unavailable"}"#.utf8))
        let gone = try await client.changeCarrier(linkID, key, change)
        XCTAssertNil(gone)

        answer = (429, Data(#"{"error":"Too many lookups","scope":"daily"}"#.utf8))
        do {
            _ = try await client.changeCarrier(linkID, key, change)
            XCTFail("Expected the day's lookups spent")
        } catch is DeviceLookupsSpent {}
    }

    /// A delivery address goes as the two values typed: the service writes the carrier's link.
    @MainActor func testADeliveryAddressGoesWithACarrierChange() async throws {
        let transport = LinkTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let moved = try JSONEncoder.deliveryTracker.encode(try fixture().publicParcel)
        nonisolated(unsafe) var requests: [URLRequest] = []
        LinkTestURLProtocol.handler = { request in requests.append(request); return (200, [:], moved) }
        let client = DeviceParcelClient.api(configuration: LinkTestURLProtocol.configuration, transport: transport)

        _ = try await client.changeCarrier(linkID, String(repeating: "K", count: 43),
                                           ParcelLinkCarrierRequest(carrier: .transOFlex, deliveryAddress: DeliveryAddress(postcode: "10115", houseNumber: "12a")))

        let body = try XCTUnwrap(JSONSerialization.jsonObject(with: LinkTestURLProtocol.body(of: try XCTUnwrap(requests.first))) as? [String: Any])
        XCTAssertEqual(Set(body.keys), ["carrier", "deliveryAddress"])
        XCTAssertEqual(body["deliveryAddress"] as? [String: String], ["postcode": "10115", "houseNumber": "12a"])
    }

    /// The postcode's own route answers no ask an address goes with: it moves the link, as any other change.
    func testAnAddressIsNoAnswerToAPostcodesAsk() throws {
        var parcel = Parcel(shared: try fixture().publicLookup.package)
        parcel.carrierData = CarrierData(routing: CarrierDataRouting(providerInputNeeded: ProviderInputNeeded(provider: "17TRACK", field: .dpdPostcode)))
        XCTAssertEqual(parcel.linkPostcodeAnswer(carrier: parcel.carrier, trackingURL: nil, dpdPostcode: nil, phoneDigits: nil,
                                                 providerPostcode: "10115")?.ask, "provider")
        XCTAssertNil(parcel.linkPostcodeAnswer(carrier: parcel.carrier, trackingURL: nil, deliveryAddress: DeliveryAddress(postcode: "10115", houseNumber: "12a"),
                                               dpdPostcode: nil, phoneDigits: nil, providerPostcode: "10115"))
    }

    @MainActor func testAppAlertsGoWithTheKeyOnlyForTheOwnerAndStopWithTheTokenAlone() async throws {
        let transport = LinkTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var requests: [URLRequest] = []
        nonisolated(unsafe) var status = 204
        nonisolated(unsafe) var notFound = Data(#"{"error":"Parcel unavailable"}"#.utf8)
        LinkTestURLProtocol.handler = { request in requests.append(request); return (status, [:], status == 404 ? notFound : Data()) }
        let client = DeviceParcelClient.api(configuration: LinkTestURLProtocol.configuration, transport: transport)
        let key = String(repeating: "K", count: 43)
        let alert = ParcelAppAlertRequest(token: "a1b2c3d4", environment: .production, preset: .all, locale: .fr, timezone: "America/Toronto")

        let owned = try await client.setAlert(linkID, key, alert)
        let read = try await client.setAlert(linkID, nil, alert)

        XCTAssertEqual([owned, read], [.on, .on])
        XCTAssertEqual(requests.map(\.httpMethod), ["PUT", "PUT"])
        XCTAssertEqual(Set(requests.map { $0.url?.absoluteString }), ["https://links.test/api/public/parcels/\(linkID)/app-alerts"])
        XCTAssertEqual(requests.map { $0.value(forHTTPHeaderField: "X-Parcel-Key") }, [key, nil])
        for request in requests {
            XCTAssertFalse(request.httpShouldHandleCookies)
            XCTAssertNil(request.value(forHTTPHeaderField: "Authorization"))
            let body = try XCTUnwrap(JSONSerialization.jsonObject(with: LinkTestURLProtocol.body(of: request)) as? [String: String])
            XCTAssertEqual(body, ["token": "a1b2c3d4", "environment": "production", "preset": "all", "locale": "fr", "timezone": "America/Toronto"])
        }

        for (code, expected) in [(404, DeviceAlertAnswer.gone), (409, .full), (410, .stopped), (503, .unavailable)] {
            status = code
            let answer = try await client.setAlert(linkID, nil, alert)
            XCTAssertEqual(answer, expected, "\(code)")
        }
        // A proxy's 404 while the server restarts says nothing of the link: the server is down.
        status = 404
        notFound = Data("404 page not found\n".utf8)
        do {
            _ = try await client.setAlert(linkID, nil, alert)
            XCTFail("Expected the server down")
        } catch let down as ServerDown {
            XCTAssertEqual(down, ServerDown())
        }
        status = 429
        do {
            _ = try await client.setAlert(linkID, nil, alert)
            XCTFail("Expected a rate limit")
        } catch DeliveryAPIError.rateLimited {}

        requests = []
        status = 204
        try await client.removeAlert(linkID, DeleteParcelAppAlertRequest(token: "a1b2c3d4"))
        let removal = try XCTUnwrap(requests.first)
        XCTAssertEqual(removal.httpMethod, "DELETE")
        XCTAssertEqual(removal.url?.absoluteString, "https://links.test/api/public/parcels/\(linkID)/app-alerts")
        XCTAssertNil(removal.value(forHTTPHeaderField: "X-Parcel-Key"))
        XCTAssertEqual(try JSONSerialization.jsonObject(with: LinkTestURLProtocol.body(of: removal)) as? [String: String], ["token": "a1b2c3d4"])
    }
}

/// The moment the link store's checks read, moved by hand.
@MainActor private final class LinkCheckClock {
    var now: Date
    init(_ now: Date) { self.now = now }
}

private final class LinkTestSessionPersistence: SessionPersistence {
    var data: Data?
    func save<T: Encodable>(_ value: T) throws { data = try JSONEncoder.deliveryTracker.encode(value) }
    func load<T: Decodable>() -> T? { data.flatMap { try? JSONDecoder.deliveryTracker.decode(T.self, from: $0) } }
    func delete() { data = nil }
}

private final class LinkTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var handler: ((URLRequest) -> (Int, [String: String], Data))?

    @MainActor static var configuration: AppConfiguration {
        AppConfiguration(mode: .api, apiBaseURL: URL(string: "https://links.test")!, supabaseURL: URL(string: "https://links.test")!,
                         supabasePublishableKey: "public", googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
                         appGroupIdentifier: "links.test")
    }

    static func transport() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [LinkTestURLProtocol.self]
        return URLSession(configuration: configuration)
    }

    /// A request's body reaches a URL protocol as a stream.
    static func body(of request: URLRequest) -> Data {
        var data = request.httpBody ?? Data()
        guard let stream = request.httpBodyStream else { return data }
        stream.open()
        defer { stream.close() }
        var bytes = [UInt8](repeating: 0, count: 1024)
        while stream.hasBytesAvailable {
            let count = stream.read(&bytes, maxLength: bytes.count)
            if count <= 0 { break }
            data.append(contentsOf: bytes.prefix(count))
        }
        return data
    }

    override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "links.test" }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        let (status, headers, data) = Self.handler?(request) ?? (500, [:], Data())
        let fields = headers.merging(["Content-Type": "application/json"]) { given, _ in given }
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil, headerFields: fields)!, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: data)
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}
