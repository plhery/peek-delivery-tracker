import Combine
import UserNotifications
import XCTest
@testable import PeekDeliveryTracker

/// Parcels followed on the iPhone without an account.
@MainActor
final class DeviceParcelTests: XCTestCase {
    private final class Memory: DeviceParcelStorage {
        var parcels: [DeviceParcel] = []
        var keys: [String: String] = [:]
        var forgetting: [String: String] = [:]
        var unqueued: Set<String> = []
        func loadUnqueuedForgetIDs() -> Set<String> { unqueued }
        func saveUnqueuedForgetIDs(_ ids: Set<String>) throws { unqueued = ids }
        var failQueueWrite = false
        func load() -> (parcels: [DeviceParcel], keys: [String: String]) { (parcels, keys) }
        func save(_ parcels: [DeviceParcel], keys: [String: String]) { self.parcels = parcels; self.keys = keys }
        func loadForgetting() -> [String: String] { forgetting }
        func saveForgetting(_ links: [String: String]) throws {
            if failQueueWrite { throw AuthenticationError.sessionSaveFailed }
            forgetting = links
        }
    }

    /// What the service was asked, in order.
    private final class Calls: @unchecked Sendable {
        private let lock = NSLock()
        private var log: [String] = []
        private var countryHints: [String?] = []
        private var detectHints: [String?] = []
        private var postcodes: [String?] = []
        private var languages: [String?] = []
        private var digits: [String?] = []
        private var namedBy: [PublicLookupRequestCarrierFrom?] = []
        func add(_ call: String) { lock.withLock { log.append(call) } }
        func lookupCarrierFrom(_ from: PublicLookupRequestCarrierFrom?) { lock.withLock { namedBy.append(from) } }
        var lookupCarrierFroms: [PublicLookupRequestCarrierFrom?] { lock.withLock { namedBy } }
        func lookupCountry(_ hint: String?) { lock.withLock { countryHints.append(hint) } }
        func detectCountry(_ hint: String?) { lock.withLock { detectHints.append(hint) } }
        func lookupPostcode(_ postcode: String?) { lock.withLock { postcodes.append(postcode) } }
        func lookupLanguage(_ language: String?) { lock.withLock { languages.append(language) } }
        func lookupPhoneDigits(_ phoneDigits: String?) { lock.withLock { digits.append(phoneDigits) } }
        var all: [String] { lock.withLock { log } }
        var lookupCountries: [String?] { lock.withLock { countryHints } }
        var detectCountries: [String?] { lock.withLock { detectHints } }
        var lookupPostcodes: [String?] { lock.withLock { postcodes } }
        var lookupLanguages: [String?] { lock.withLock { languages } }
        var lookupPhoneDigits: [String?] { lock.withLock { digits } }
    }

    private let key = String(repeating: "k", count: 43)

    /// A postcode given before, as this iPhone remembers it: with its country, the home one too where the carrier's
    /// lookup reads it.
    private func given(_ carrier: CarrierID, _ postcode: String, _ country: String? = nil) -> GivenPostcode {
        let catalog = CarrierCatalog.shared
        return GivenPostcode(carrier: carrier, postcode: postcode,
                             country: country ?? (catalog.readsPostcodeCountry(carrier) ? catalog.homeCountry(of: carrier) : nil))
    }

    /// The carrier's postcode field for a number of that shape.
    private func postcodeField(_ carrier: CarrierID, _ number: String) throws -> CarrierRequirement {
        try XCTUnwrap(CarrierCatalog.shared.requirements(for: carrier, trackingNumber: number).first { $0.field == .dpdPostcode })
    }

    private func defaults() -> (UserDefaults, String) {
        let suite = "DeviceParcelTests.\(UUID().uuidString)"
        return (UserDefaults(suiteName: suite)!, suite)
    }

    private func package(_ id: UUID, number: String = "TESTPARCEL123789", carrier: CarrierID = .dhl,
                         stage: TrackingStage? = .inTransit, sync: SyncStatus = .ok) -> PublicPackage {
        PublicPackage(
            id: id, trackingNumber: number, label: "", carrier: carrier, createdAt: "2026-10-01T08:00:00Z",
            syncStatus: sync, carrierData: PublicPackageCarrierData(), notificationsMuted: false,
            trackingEvents: stage.map { [TrackingEvent(id: UUID(), packageID: id, stage: $0, description: "", occurredAt: "2026-10-02T08:00:00Z")] } ?? []
        )
    }

    private func link(_ id: String, shared: Bool = true, createdAt: String = "2026-10-01T08:00:00Z") -> ParcelLink {
        ParcelLink(id: id, role: .owner, kind: .lookup, createdAt: createdAt, numberShown: true, canKeep: true,
                   showNumber: false, gift: false, shared: shared)
    }

    private func client(_ calls: Calls, lookup: PublicLookupResponse? = nil,
                        detect: CarrierDetectionResponse? = nil,
                        read: @escaping @Sendable (String) throws -> PublicParcelResponse? = { _ in nil },
                        alert: @escaping @Sendable (String) throws -> DeviceAlertAnswer = { _ in .on },
                        unalert: @escaping @Sendable (String) throws -> Void = { _ in },
                        forget: @escaping @Sendable (String) throws -> Void = { _ in },
                        move: @escaping @Sendable (String) throws -> PublicPackage? = { _ in nil },
                        postcode: (@Sendable (String, ParcelLinkPostcodeRequest) throws -> PublicParcelResponse?)? = nil) -> DeviceParcelClient {
        var client = DeviceParcelClient(
            lookup: { request in
                calls.add("lookup \(request.trackingNumber) \(request.carrier?.rawValue ?? "-")")
                calls.lookupCountry(request.lookupCountryHint)
                calls.lookupPostcode(request.dpdPostcode)
                calls.lookupLanguage(request.language)
                calls.lookupPhoneDigits(request.phoneDigits)
                calls.lookupCarrierFrom(request.carrierFrom)
                guard let lookup else { throw DeviceLookupsSpent() }
                return lookup
            },
            read: { linkID, key, mode in
                calls.add("read \(linkID) \((key ?? "-").prefix(1))\(mode == .hidden ? " hidden" : mode == .byHand ? " by hand" : "")")
                return try read(linkID)
            },
            forget: { linkID, _ in
                calls.add("forget \(linkID)")
                try forget(linkID)
            },
            changeCarrier: { linkID, key, change in
                calls.add("carrier \(linkID) \(key.prefix(1)) \(change.carrier.rawValue)")
                calls.lookupCountry(change.lookupCountryHint)
                calls.lookupPostcode(change.dpdPostcode)
                calls.lookupLanguage(change.language)
                calls.lookupPhoneDigits(change.phoneDigits)
                return try move(linkID).map {
                    PublicParcelResponse(link: ParcelLink(id: linkID, role: .owner, kind: .lookup, createdAt: "2026-10-01T08:00:00Z",
                                                          numberShown: true, canKeep: true, showNumber: false, gift: false, shared: true),
                                         package: $0)
                }
            },
            update: { linkID, _, change in
                calls.add("update \(linkID) shared=\(change.shared.map(String.init) ?? "-")")
                return PublicParcelResponse(link: ParcelLink(id: linkID, role: .owner, kind: .lookup, createdAt: "2026-10-01T08:00:00Z",
                                                             numberShown: true, canKeep: true, showNumber: change.showNumber ?? false,
                                                             gift: change.gift ?? false, shared: change.shared ?? true),
                                            package: PublicPackage(id: UUID(), label: "", carrier: .dhl, createdAt: "2026-10-01T08:00:00Z", syncStatus: .ok,
                                                                   carrierData: PublicPackageCarrierData(), notificationsMuted: false, trackingEvents: []))
            },
            detect: { request in
                calls.add("detect \(request.trackingNumber)\(request.typedNumber.map { " as \($0)" } ?? "")\(request.prefixOfSaved == true ? " prefix" : "")")
                calls.detectCountry(request.lookupCountryHint)
                guard let detect else { throw DeliveryAPIError.serviceFailed(503) }
                return detect
            },
            setAlert: { linkID, key, request in
                calls.add("alert \(linkID) \((key ?? "-").prefix(1)) \(request.preset.rawValue) \(request.token) \(request.locale.rawValue) \(request.environment.rawValue)")
                return try alert(linkID)
            },
            removeAlert: { linkID, request in calls.add("unalert \(linkID) \(request.token)"); try unalert(linkID) }
        )
        if let postcode {
            client.addPostcode = { linkID, key, request in
                calls.add("postcode \(linkID) \(key.prefix(1)) \(request.carrier.rawValue) \(request.postcode) \(request.postcodeCountry ?? "-")")
                return try postcode(linkID, request)
            }
        }
        return client
    }

    private func reader(_ id: String, canKeep: Bool = true) -> ParcelLink {
        ParcelLink(id: id, role: .viewer, kind: .shared, createdAt: "2026-10-01T08:00:00Z", numberShown: false, canKeep: canKeep)
    }

    /// iOS as a test sees it: no notifications, and nothing asked.
    private func quietNotifications() -> DeviceNotificationAccess {
        DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil })
    }

    func testALookupIsKeptWithItsKeyUnderTheNameGivenHere() async throws {
        let id = UUID()
        let storage = Memory()
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, lookup: PublicLookupResponse(link: link("22222222222A"), key: key, package: package(id))), storage: storage)

        let parcel = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", label: "New sneakers", carrier: .dhl))

        XCTAssertEqual(parcel.id, id)
        XCTAssertEqual(parcel.label, "New sneakers")
        XCTAssertEqual(device.list().map(\.label), ["New sneakers"])
        XCTAssertEqual(storage.keys, ["22222222222A": key])
        // The service never learns the name: it stays beside the parcel on the device.
        XCTAssertEqual(storage.parcels.first?.parcel.label, "")
        XCTAssertEqual(device.claims, [ClaimParcelLink(id: "22222222222A", key: key, label: "New sneakers")])
        XCTAssertEqual(calls.all, ["lookup TESTPARCEL123789 dhl"])
        XCTAssertEqual(calls.lookupCountries, [nil])
    }

    func testCountryHintUsesTheDeviceRegionRatherThanItsLanguage() {
        XCTAssertEqual(ParcelLookupCountry.hint(locale: Locale(identifier: "en_CH")), "CH")
        XCTAssertEqual(ParcelLookupCountry.hint(locale: Locale(identifier: "fr_US")), "US")
        XCTAssertEqual(ParcelLookupCountry.hint(locale: Locale(identifier: "de_GB")), "GB")
        XCTAssertEqual(ParcelLookupCountry.hint(locale: Locale(identifier: "en_UK")), "GB")
        for identifier in ["en", "en_001", "es_419", "en_EU", "en_UN", "en_ZZ", "en_AA"] {
            XCTAssertNil(ParcelLookupCountry.hint(locale: Locale(identifier: identifier)), identifier)
        }
    }

    func testANewGuestLookupForwardsItsCountryHint() async throws {
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, lookup: PublicLookupResponse(
            link: link("22222222222A"), key: key, package: package(UUID())
        )), storage: Memory())

        _ = try await device.add(CreatePackageRequest(
            trackingNumber: "TESTPARCEL123789", carrier: .dhl, lookupCountryHint: "CH", carrierFrom: .recognized
        ))

        XCTAssertEqual(calls.lookupCountries, ["CH"])
        // A carrier that words its scans in several languages answers the parcel in the app's.
        XCTAssertEqual(calls.lookupLanguages, [AppLanguage.current.rawValue])
        XCTAssertEqual(calls.all, ["lookup TESTPARCEL123789 dhl"])
        // Who named the carrier goes with it, to be counted.
        XCTAssertEqual(calls.lookupCarrierFroms, [.recognized])
    }

    func testChangingCarrierMovesTheSameLinkWithTheDeviceCountryAndKeepsItsNameArchiveAndNotifications() async throws {
        let previousID = UUID(), nextID = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        var kept = DeviceParcel(
            linkID: "22222222222A", label: "Moon lamp", archivedAt: "2026-10-03T08:00:00Z",
            parcel: Parcel(shared: package(previousID)), checkedAt: Date()
        )
        kept.alertToken = "token1"
        kept.alertPreset = .all
        storage.parcels = [kept]
        let calls = Calls()
        let moved = package(nextID, carrier: .dpd)
        let device = DeviceParcels(client: client(calls, move: { _ in moved }), storage: storage)

        let parcel = try await device.changeCarrier(id: previousID, carrier: .dpd, trackingURL: nil, dpdPostcode: nil)

        XCTAssertEqual(parcel.id, nextID)
        XCTAssertEqual(parcel.label, "Moon lamp")
        XCTAssertEqual(parcel.archivedAt, "2026-10-03T08:00:00Z")
        XCTAssertEqual(parcel.carrier, .dpd)
        XCTAssertEqual(calls.lookupCountries, [ParcelLookupCountry.hint()])
        XCTAssertEqual(calls.lookupLanguages, [AppLanguage.current.rawValue])
        // One link, which keeps its sharing and notifications: no second lookup, nothing forgotten or turned off.
        XCTAssertEqual(calls.all, ["carrier 22222222222A k dpd"])
        XCTAssertEqual(storage.parcels.map(\.linkID), ["22222222222A"])
        XCTAssertEqual(storage.parcels.map(\.replaced), [previousID])
        XCTAssertEqual(storage.parcels.map(\.alertToken), ["token1"])
        XCTAssertEqual(storage.keys, ["22222222222A": key])
        XCTAssertEqual(storage.forgetting, [:])
        XCTAssertEqual(device.claims, [ClaimParcelLink(id: "22222222222A", key: key, label: "Moon lamp", archived: true)])
    }

    func testALinkTheServiceNoLongerHasIsLookedUpAgainUnderItsName() async throws {
        let previousID = UUID(), nextID = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(
            linkID: "22222222222A", label: "Moon lamp", archivedAt: nil,
            parcel: Parcel(shared: package(previousID)), checkedAt: Date()
        )]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, lookup: PublicLookupResponse(
            link: link("22222222222B"), key: key, package: package(nextID, carrier: .dpd)
        )), storage: storage)

        let parcel = try await device.changeCarrier(id: previousID, carrier: .dpd, trackingURL: nil, dpdPostcode: nil)

        XCTAssertEqual(parcel.id, nextID)
        XCTAssertEqual(parcel.label, "Moon lamp")
        XCTAssertEqual(calls.all, ["carrier 22222222222A k dpd", "lookup TESTPARCEL123789 dpd", "forget 22222222222A"])
        XCTAssertEqual(calls.lookupCountries, [ParcelLookupCountry.hint(), ParcelLookupCountry.hint()])
        // Not a new add: nobody is said to have named the carrier.
        XCTAssertEqual(calls.lookupCarrierFroms, [nil])
        XCTAssertEqual(storage.parcels.map(\.replaced), [previousID])
        XCTAssertEqual(storage.keys, ["22222222222B": key])
    }

    func testAMovedLinkTakesTheForgottenCopysPlaceAndName() async throws {
        let previousID = UUID(), copyID = UUID(), nextID = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        var copy = DeviceParcel(linkID: "22222222222C", label: "Moon lamp", archivedAt: nil,
                                parcel: Parcel(shared: package(copyID, carrier: .dpd)), checkedAt: Date())
        copy.frozen = "2026-11-01T08:00:00Z"
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(previousID)), checkedAt: Date()),
            copy,
        ]
        let calls = Calls()
        let moved = package(nextID, carrier: .dpd)
        let device = DeviceParcels(client: client(calls, move: { _ in moved }), storage: storage)

        // The copy no longer updated is no parcel followed twice.
        let parcel = try await device.changeCarrier(id: previousID, carrier: .dpd, trackingURL: nil, dpdPostcode: nil)

        XCTAssertEqual(parcel.label, "Moon lamp")
        XCTAssertEqual(device.list().map(\.id), [nextID])
        XCTAssertEqual(calls.all, ["carrier 22222222222A k dpd"])
    }

    /// The link can move onto a parcel followed here already, through someone else's link that hides the number: one
    /// parcel stays followed once, under the link of this iPhone's own, and the other link's notifications go off.
    func testAMovedLinkOntoAParcelFollowedHereThroughAnotherLinkLeavesOneEntry() async throws {
        let previousID = UUID(), friendsID = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        var friends = DeviceParcel(linkID: "33333333333A", label: "Lamp", archivedAt: nil,
                                   parcel: Parcel(shared: package(friendsID, number: "", carrier: .dpd)), checkedAt: Date())
        friends.viewer = true
        friends.alertToken = "token1"
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(previousID)), checkedAt: Date()),
            friends,
        ]
        let calls = Calls()
        let moved = package(friendsID, carrier: .dpd)
        let device = DeviceParcels(client: client(calls, move: { _ in moved }), storage: storage)

        let parcel = try await device.changeCarrier(id: previousID, carrier: .dpd, trackingURL: nil, dpdPostcode: nil)

        XCTAssertEqual(parcel.id, friendsID)
        XCTAssertEqual(parcel.label, "Lamp")
        XCTAssertEqual(device.list().map(\.id), [friendsID])
        XCTAssertEqual(storage.parcels.map(\.linkID), ["22222222222A"])
        XCTAssertEqual(storage.keys, ["22222222222A": key])
        for _ in 0..<200 where calls.all.count < 2 { await Task.yield() }
        XCTAssertEqual(calls.all, ["carrier 22222222222A k dpd", "unalert 33333333333A token1"])
    }

    func testANewPostcodeForTheSameCarrierMovesTheLinkToTheParcelWithIt() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let previousID = UUID(), nextID = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(
            linkID: "22222222222A", label: "Moon lamp", archivedAt: nil,
            parcel: Parcel(shared: package(previousID, carrier: .dpd)), checkedAt: Date()
        )]
        let calls = Calls()
        let memory = PostcodeMemory(defaults: defaults)
        let moved = package(nextID, carrier: .dpd)
        let device = DeviceParcels(client: client(calls, move: { _ in moved }), storage: storage, postcodes: memory)

        let parcel = try await device.changeCarrier(id: previousID, carrier: .dpd, trackingURL: nil, dpdPostcode: "75002")

        XCTAssertEqual(parcel.id, nextID)
        XCTAssertEqual(parcel.label, "Moon lamp")
        XCTAssertEqual(parcel.carrierData?.originalPackageID, previousID)
        XCTAssertEqual(calls.all, ["carrier 22222222222A k dpd"])
        XCTAssertEqual(calls.lookupPostcodes, ["75002"])
        XCTAssertEqual(device.list().map(\.id), [nextID])
        XCTAssertEqual(storage.parcels.map(\.replaced), [previousID])
        XCTAssertEqual(storage.parcels.map(\.postcodeGiven), [true])
        XCTAssertEqual(storage.keys, ["22222222222A": key])
        XCTAssertEqual(memory.entries, [given(.dpd, "75002")])
    }

    /// An emptied field says so to the service, which otherwise keeps the postcode of a carrier that lists none (DHL).
    func testAnEmptiedPostcodeIsSentAndNoneIsLeftOut() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let id = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil,
                                        parcel: Parcel(shared: package(id)), checkedAt: Date())]
        let calls = Calls()
        let memory = PostcodeMemory(defaults: defaults)
        let same = package(id)
        let device = DeviceParcels(client: client(calls, move: { _ in same }), storage: storage, postcodes: memory)

        _ = try await device.changeCarrier(id: id, carrier: .dhl, trackingURL: nil, dpdPostcode: "")
        _ = try await device.changeCarrier(id: id, carrier: .dhl, trackingURL: nil, dpdPostcode: nil)

        XCTAssertEqual(calls.lookupPostcodes, ["", nil])
        XCTAssertEqual(storage.parcels.map(\.postcodeGiven), [false])
        XCTAssertEqual(memory.entries, [])
    }

    /// The carrier a lookup's number points to that can't be asked without the postcode shows on the parcel, as an
    /// account's suggestion does; its postcode goes to the link (`POST …/postcode`), so the carrier is asked before
    /// anything moves. A viewer is offered nothing.
    func testTheCarrierALinkSuggestsShowsOnTheParcelAndItsPostcodeGoesToTheLink() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let id = UUID(), filedID = UUID()
        let calls = Calls()
        // Synthetic: eight digits, as Mondial Relay's shipment numbers, which it tracks only with the delivery postcode.
        let number = "99999990"
        let suggested = ParcelLinkInputSuggested(carrier: .mondialRelay, field: .dpdPostcode)
        var suggesting = link("22222222222A")
        suggesting.inputSuggested = suggested
        let memory = PostcodeMemory(defaults: defaults)
        let filed = PublicParcelResponse(link: link("22222222222A"), package: package(filedID, number: number, carrier: .mondialRelay))
        let device = DeviceParcels(client: client(
            calls, lookup: PublicLookupResponse(link: suggesting, key: key, package: package(id, number: number, carrier: .unknown, stage: nil)),
            postcode: { _, _ in filed }
        ), storage: Memory(), postcodes: memory)
        _ = try await device.add(CreatePackageRequest(trackingNumber: number, label: ""))
        XCTAssertEqual(device.list().first?.inputSuggestedPrompt, CarrierInputSuggested(carrier: .mondialRelay, field: .dpdPostcode))
        XCTAssertNil(device.list().first?.inputNeededPrompt)

        let parcel = try await device.changeCarrier(id: id, carrier: .mondialRelay, trackingURL: nil, dpdPostcode: " 75001 ",
                                                    dpdPostcodeCountry: "FR")

        XCTAssertEqual(calls.all, ["lookup \(number) -", "postcode 22222222222A k mondial-relay 75001 FR"])
        XCTAssertEqual(parcel.carrier, .mondialRelay)
        XCTAssertNil(parcel.inputSuggestedPrompt)
        XCTAssertEqual(device.postcodeGiven(id: filedID), true)
        XCTAssertEqual(memory.entries, [given(.mondialRelay, "75001", "FR")])
        var viewer = reader("22222222222B")
        viewer.inputSuggested = suggested
        XCTAssertNil(Parcel(shared: package(id, number: number, carrier: .unknown, stage: nil), link: viewer).inputSuggestedPrompt)
    }

    /// A postcode its carrier couldn't be asked about is kept for the parcel's next checks: the change says so, and the
    /// page names the carrier. One the carrier accepted says nothing.
    func testAPostcodeKeptForACarrierThatCannotBeReachedIsSaid() async throws {
        for kept in [true, nil] as [Bool?] {
            let id = UUID()
            // Synthetic: eight digits, as Mondial Relay's shipment numbers.
            let number = "99999990"
            var asking = link("22222222222A")
            asking.inputNeeded = ParcelLinkInputNeeded(carrier: .mondialRelay, field: .dpdPostcode)
            var filed = PublicParcelResponse(link: link("22222222222A"), package: package(id, number: number, carrier: .mondialRelay, stage: nil))
            filed.postcodeKept = kept
            let device = DeviceParcels(client: client(
                Calls(), lookup: PublicLookupResponse(link: asking, key: key, package: package(id, number: number, carrier: .unknown, stage: nil)),
                postcode: { [filed] _, _ in filed }
            ), storage: Memory())
            _ = try await device.add(CreatePackageRequest(trackingNumber: number, label: ""))

            var said = 0
            _ = try await device.changeCarrier(id: id, carrier: .mondialRelay, trackingURL: nil, dpdPostcode: "75001",
                                               postcodeKept: { said += 1 })

            XCTAssertEqual(said, kept == true ? 1 : 0)
        }
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        XCTAssertEqual(localizer.waitingForCarrier(.mondialRelay), "Mondial Relay couldn’t be reached yet. Peek keeps trying.")
    }

    /// The carrier a lookup's number points to that shows it only with the last 4 digits of a phone (J&T China's JT
    /// numbers) shows on the parcel, as an account's suggestion does; the digits move the link to that carrier
    /// (`PATCH …/carrier`), as any change of carrier does, never to the postcode's route. The number is synthetic.
    func testTheCarrierALinkSuggestsForThePhonesDigitsShowsOnTheParcelAndTheDigitsMoveTheLink() async throws {
        let id = UUID(), filedID = UUID()
        let calls = Calls()
        let number = "JT0805136742918"
        var suggesting = link("22222222222A")
        suggesting.inputSuggested = ParcelLinkInputSuggested(carrier: .jAndTCn, field: .phoneDigits)
        let moved = package(filedID, number: number, carrier: .jAndTCn, stage: nil)
        let device = DeviceParcels(client: client(
            calls, lookup: PublicLookupResponse(link: suggesting, key: key, package: package(id, number: number, carrier: .unknown, stage: nil)),
            move: { _ in moved }, postcode: { _, _ in nil }
        ), storage: Memory())
        _ = try await device.add(CreatePackageRequest(trackingNumber: number, label: ""))
        XCTAssertEqual(device.list().first?.inputSuggestedPrompt, CarrierInputSuggested(carrier: .jAndTCn, field: .phoneDigits))
        XCTAssertNil(device.list().first?.inputNeededPrompt)

        let parcel = try await device.changeCarrier(id: id, carrier: .jAndTCn, trackingURL: nil, dpdPostcode: nil, phoneDigits: "0123")

        XCTAssertEqual(calls.all, ["lookup \(number) -", "carrier 22222222222A k j-and-t-cn"])
        XCTAssertEqual(calls.lookupPhoneDigits, [nil, "0123"])
        XCTAssertEqual(parcel.id, filedID)
        XCTAssertEqual(parcel.carrier, .jAndTCn)
        XCTAssertNil(parcel.inputSuggestedPrompt)
        XCTAssertEqual(device.postcodeGiven(id: filedID), false)
    }

    /// A suggestion the service no longer makes: its postcode files nothing, and the carrier the owner picked moves the
    /// link as any other change, with the postcode.
    func testAPostcodeForASuggestionNoLongerMadeMovesTheLinkToThePickedCarrier() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let id = UUID()
        let number = "99999990"
        var suggesting = link("22222222222A")
        suggesting.inputSuggested = ParcelLinkInputSuggested(carrier: .mondialRelay, field: .dpdPostcode)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil,
                                        parcel: Parcel(shared: package(id, number: number, carrier: .unknown, stage: nil), link: suggesting),
                                        checkedAt: Date())]
        // The service no longer suggests anything: the parcel stands under no carrier.
        let current = try JSONEncoder.deliveryTracker.encode(PublicParcelResponse(
            link: link("22222222222A"), package: package(id, number: number, carrier: .unknown, stage: nil)))
        let moved = try JSONEncoder.deliveryTracker.encode(PublicParcelResponse(
            link: link("22222222222A"), package: package(id, number: number, carrier: .mondialRelay, stage: nil)))
        nonisolated(unsafe) var sent: [String] = []
        nonisolated(unsafe) var change: [String: Any] = [:]
        PostcodeTestURLProtocol.handler = { request in
            sent.append("\(request.httpMethod ?? "-") \(request.url?.path ?? "")")
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/api/public/parcels/22222222222A/postcode"):
                return (409, Data(#"{"error":"No postcode is asked for this parcel"}"#.utf8))
            case ("GET", "/api/public/parcels/22222222222A"): return (200, current)
            case ("PATCH", "/api/public/parcels/22222222222A/carrier"):
                change = (try? JSONSerialization.jsonObject(with: PostcodeTestURLProtocol.body(of: request)) as? [String: Any]) ?? [:]
                return (200, moved)
            default: return (404, Data(#"{"error":"Parcel not found"}"#.utf8))
            }
        }
        let device = DeviceParcels(client: DeviceParcelClient.api(configuration: PostcodeTestURLProtocol.configuration, transport: transport),
                                   storage: storage, postcodes: PostcodeMemory(defaults: defaults))

        let parcel = try await device.changeCarrier(id: id, carrier: .mondialRelay, trackingURL: nil, dpdPostcode: "75001",
                                                    dpdPostcodeCountry: "FR")
        XCTAssertEqual(parcel.carrier, .mondialRelay)
        XCTAssertEqual(sent.last, "PATCH /api/public/parcels/22222222222A/carrier")
        XCTAssertEqual(change["carrier"] as? String, "mondial-relay")
        XCTAssertEqual(change["dpdPostcode"] as? String, "75001")
    }

    /// The postcode a carrier asks the owner's link for goes to the link; one the carrier refuses changes nothing and
    /// says so. Another carrier, or that carrier with a link, moves the link as before.
    func testThePostcodeALinkAsksForGoesToTheLinkAndARefusedOneChangesNothing() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let id = UUID()
        let calls = Calls()
        var asking = link("22222222222A")
        asking.inputNeeded = ParcelLinkInputNeeded(carrier: .dhl, field: .dpdPostcode)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "Moon lamp", archivedAt: nil,
                                        parcel: Parcel(shared: package(id, carrier: .unknown, stage: nil), link: asking), checkedAt: Date())]
        let moved = package(id, carrier: .ups)
        let device = DeviceParcels(client: client(
            calls, move: { _ in moved },
            postcode: { _, request in throw DevicePostcodeRefusal.refused(request.carrier) }
        ), storage: storage, postcodes: PostcodeMemory(defaults: defaults))
        XCTAssertEqual(device.list().first?.inputNeededPrompt, CarrierInputNeeded(carrier: .dhl, field: .dpdPostcode))

        do {
            _ = try await device.changeCarrier(id: id, carrier: .dhl, trackingURL: nil, dpdPostcode: "99999")
            XCTFail("A refused postcode filed the parcel")
        } catch {
            XCTAssertEqual(error as? DevicePostcodeRefusal, .refused(.dhl))
            XCTAssertEqual(Localizer().errorMessage(error),
                           Localizer().text("link.postcode.refused", ["carrier": CarrierCatalog.shared.info(for: .dhl, language: Localizer().language).displayName]))
        }
        XCTAssertEqual(device.list().map(\.carrier), [.unknown])
        XCTAssertEqual(storage.parcels.map(\.label), ["Moon lamp"])

        _ = try await device.changeCarrier(id: id, carrier: .ups, trackingURL: nil, dpdPostcode: "99999")
        XCTAssertEqual(calls.all, ["postcode 22222222222A k dhl 99999 -", "carrier 22222222222A k ups"])
        XCTAssertEqual(device.list().map(\.carrier), [.ups])
    }

    func testAPostcodeRefusalSaysWhenToTryAgainOrThatTheCarrierCouldNotBeAsked() {
        let localizer = Localizer()
        let until = Date(timeIntervalSince1970: 1_800_000_000)
        XCTAssertEqual(localizer.errorMessage(DevicePostcodeRefusal.tries(.mondialRelay, until: until)),
                       localizer.text("link.postcode.tries", ["time": localizer.clockTime(until)]))
        XCTAssertEqual(localizer.errorMessage(DevicePostcodeRefusal.unreachable(.mondialRelay)),
                       localizer.text("link.postcode.unreachable", ["carrier": "Mondial Relay"]))
    }

    /// The phone digits its carrier refused show on the owner's parcel, and others move the link with them. A viewer's
    /// link shows none.
    func testRefusedPhoneDigitsShowOnTheOwnersParcelAndOthersReplaceThem() async throws {
        let id = UUID()
        let calls = Calls()
        var refusing = link("22222222222A")
        refusing.refusedPhoneDigits = "0472"
        var found = package(id, carrier: .jAndTCn)
        found.lastSyncedAt = "2026-12-02T10:00:00Z"
        let checked = found
        let device = DeviceParcels(client: client(
            calls, lookup: PublicLookupResponse(link: refusing, key: key, package: checked),
            move: { _ in checked }
        ), storage: Memory())
        _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", label: "", carrier: .jAndTCn, phoneDigits: "0472"))
        let shown = try XCTUnwrap(device.list().first)
        XCTAssertEqual(shown.refusedPhoneDigits, "0472")

        let parcel = try await device.changeCarrier(id: id, carrier: .jAndTCn, trackingURL: nil, dpdPostcode: nil, phoneDigits: "0473")

        XCTAssertNil(parcel.refusedPhoneDigits)
        XCTAssertNil(parcel.phoneDigits)
        var viewer = reader("22222222222B")
        viewer.refusedPhoneDigits = "0472"
        XCTAssertNil(Parcel(shared: checked, link: viewer).phoneDigits)
    }

    /// The postcode the owner's parcel was given shows on its page with its carrier's refusal, and another for that
    /// carrier goes to the link (`POST …/postcode`), not as a move. A viewer's link shows none.
    func testARefusedPostcodeShowsOnTheOwnersParcelAndAnotherGoesToTheLink() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let id = UUID()
        let calls = Calls()
        var refusing = link("22222222222A")
        refusing.postcode = ParcelLinkPostcode(postcode: "75001", country: "FR", refused: true)
        var filedLink = link("22222222222A")
        filedLink.postcode = ParcelLinkPostcode(postcode: "75002", country: "FR")
        let found = package(id, carrier: .dpd)
        let filed = PublicParcelResponse(link: filedLink, package: found)
        let device = DeviceParcels(client: client(
            calls, lookup: PublicLookupResponse(link: refusing, key: key, package: found),
            move: { _ in found },
            postcode: { _, _ in filed }
        ), storage: Memory(), postcodes: PostcodeMemory(defaults: defaults))
        _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dpd))
        let shown = try XCTUnwrap(device.list().first)
        XCTAssertEqual(shown.refusedPostcode, "75001")
        XCTAssertEqual(shown.carrierData?.postcodeCountry, PostcodeCountry(postcode: "75001", country: "FR"))
        XCTAssertEqual(shown.postcodeAsk, "refused")

        let parcel = try await device.changeCarrier(id: id, carrier: .dpd, trackingURL: nil, dpdPostcode: "75002", dpdPostcodeCountry: "FR")

        XCTAssertEqual(calls.all, ["lookup TESTPARCEL123789 dpd", "postcode 22222222222A k dpd 75002 FR"])
        XCTAssertEqual(parcel.dpdPostcode, "75002")
        XCTAssertNil(parcel.refusedPostcode)
        XCTAssertNil(parcel.postcodeAsk)
        var viewer = reader("22222222222B")
        viewer.postcode = ParcelLinkPostcode(postcode: "75001", refused: true, verified: false)
        let read = Parcel(shared: package(id, carrier: .dpd), link: viewer)
        XCTAssertNil(read.dpdPostcode)
        XCTAssertNil(read.carrierData?.dpdPostcodeVerified)
        XCTAssertNil(read.postcodeAsk)
    }

    /// A tracking service's ask shows on the owner's parcel, and the postcode given for it in its own field goes to the
    /// link under the parcel's carrier. A postcode given with phone digits moves the link as before.
    func testATrackingServicesAskShowsOnTheOwnersParcelAndItsAnswerGoesToTheLink() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let id = UUID()
        let calls = Calls()
        var asking = link("22222222222A")
        asking.providerInputNeeded = ParcelLinkProviderInputNeeded(provider: "17track", field: .dpdPostcode)
        let found = package(id)
        let filed = PublicParcelResponse(link: link("22222222222A"), package: found)
        let device = DeviceParcels(client: client(
            calls, lookup: PublicLookupResponse(link: asking, key: key, package: found),
            move: { _ in found },
            postcode: { _, _ in filed }
        ), storage: Memory(), postcodes: PostcodeMemory(defaults: defaults))
        _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl))
        XCTAssertEqual(device.list().first?.carrierData?.routing?.providerInputNeeded,
                       ProviderInputNeeded(provider: "17track", field: .dpdPostcode))
        XCTAssertEqual(device.list().first?.postcodeAsk, "provider")

        _ = try await device.changeCarrier(id: id, carrier: .dhl, trackingURL: nil, dpdPostcode: nil, providerPostcode: " 75002 ")
        _ = try await device.changeCarrier(id: id, carrier: .dhl, trackingURL: nil, dpdPostcode: nil, phoneDigits: "1234",
                                           providerPostcode: "75002")

        XCTAssertEqual(calls.all, ["lookup TESTPARCEL123789 dhl", "postcode 22222222222A k dhl 75002 -", "carrier 22222222222A k dhl"])
    }

    /// Whether phone digits went with the lookup stays beside the parcel, as whether a postcode did, and a change of
    /// carrier notes it again; never the digits themselves.
    func testWhetherPhoneDigitsWentWithTheLookupIsNoted() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let id = try XCTUnwrap(UUID(uuidString: "00000000-0000-4000-8000-000000000001"))
        let now = try XCTUnwrap(ISO8601DateFormatter().date(from: "2026-10-02T09:00:00Z"))
        let storage = Memory()
        let found = package(id)
        let device = DeviceParcels(client: client(
            Calls(), lookup: PublicLookupResponse(link: link("22222222222A"), key: key, package: found), move: { _ in found }
        ), storage: storage, postcodes: PostcodeMemory(defaults: defaults), now: { now })
        _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl))
        XCTAssertEqual(device.phoneDigitsGiven(id: id), false)

        _ = try await device.changeCarrier(id: id, carrier: .dhl, trackingURL: nil, dpdPostcode: nil, phoneDigits: "0472")

        XCTAssertEqual(device.phoneDigitsGiven(id: id), true)
        XCTAssertEqual(storage.parcels.first?.phoneDigitsGiven, true)
        XCTAssertFalse(String(decoding: try JSONEncoder.deliveryTracker.encode(storage.parcels), as: UTF8.self).contains("0472"))
    }

    /// The delivery postcode a guest keeps in Settings stays on the iPhone, and its lookups and the requests with a
    /// link's owner key carry it (`X-Peek-Postcode`), `none` once forgotten; a reader's requests never do.
    func testTheDevicePostcodeGoesWithTheOwnersRequestsOnly() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let memory = PostcodeMemory(defaults: defaults)
        XCTAssertNil(memory.delivery)
        XCTAssertNil(PostcodeMemory.deliveryHeader(defaults))
        memory.keepDelivery(DeliveryPostcode(postcode: "SW1A 1AA", country: "GB"))
        XCTAssertEqual(memory.delivery, DeliveryPostcode(postcode: "SW1A 1AA", country: "GB"))
        XCTAssertEqual(PostcodeMemory.deliveryHeader(defaults), "GB SW1A 1AA")

        let body = try JSONEncoder.deliveryTracker.encode(PublicParcelResponse(link: link("22222222222A"), package: package(UUID())))
        nonisolated(unsafe) var sent: [String?] = []
        PostcodeTestURLProtocol.handler = { request in
            sent.append(request.value(forHTTPHeaderField: "X-Peek-Postcode"))
            return (200, body)
        }
        defer { PostcodeTestURLProtocol.handler = nil }
        let client = DeviceParcelClient.api(configuration: PostcodeTestURLProtocol.configuration, transport: PostcodeTestURLProtocol.transport(),
                                            postcode: { PostcodeMemory.deliveryHeader(defaults) })

        _ = try await client.read("22222222222A", key, .shown)
        _ = try await client.read("22222222222A", nil, .shown)
        memory.keepDelivery(nil)
        _ = try await client.read("22222222222A", key, .shown)

        XCTAssertEqual(sent, ["GB SW1A 1AA", nil, "none"])
        XCTAssertNil(memory.delivery)
    }

    func testTheSameDetailsGivenAgainKeepWhatTheDeviceKnowsOfTheParcel() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let id = UUID(), earlierID = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(
            linkID: "22222222222A", label: "Moon lamp", archivedAt: "2026-10-03T08:00:00Z",
            parcel: Parcel(shared: package(id, carrier: .dpd)), checkedAt: Date(), replaced: earlierID
        )]
        let calls = Calls()
        // The parcel already has these details: the service answers it as it stands.
        let moved = package(id, carrier: .dpd, stage: .outForDelivery)
        let device = DeviceParcels(client: client(calls, move: { _ in moved }),
                                   storage: storage, postcodes: PostcodeMemory(defaults: defaults))

        let parcel = try await device.changeCarrier(id: id, carrier: .dpd, trackingURL: nil, dpdPostcode: "75001")

        XCTAssertEqual(parcel.id, id)
        XCTAssertEqual(parcel.label, "Moon lamp")
        XCTAssertEqual(parcel.archivedAt, "2026-10-03T08:00:00Z")
        XCTAssertEqual(parcel.carrierData?.originalPackageID, earlierID)
        XCTAssertEqual(parcel.currentStage, .outForDelivery)
        XCTAssertEqual(device.list(), [parcel])
        XCTAssertEqual(storage.parcels.map(\.linkID), ["22222222222A"])
        XCTAssertEqual(storage.keys, ["22222222222A": key])
        XCTAssertEqual(calls.all, ["carrier 22222222222A k dpd"])
    }

    /// The list was being read as the reader changed the carrier: that read, sent before, answers last with the carrier
    /// before, which would stay on the card for five minutes.
    func testAReadOnItsWayAsTheCarrierChangesLeavesTheNewCarrier() async throws {
        let id = UUID(), moved = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "Moon lamp", archivedAt: nil,
                                        parcel: Parcel(shared: package(id, carrier: .dhl)), checkedAt: .distantPast)]
        let gate = AlertGate()
        let before = PublicParcelResponse(link: link("22222222222A"), package: package(id, carrier: .dhl))
        let after = package(moved, carrier: .ups)
        var gated = client(Calls(), move: { _ in after })
        gated.read = { _, _, _ in
            await gate.pass("read")
            return before
        }
        let device = DeviceParcels(client: gated, storage: storage)
        let reading = Task { try await device.refresh() }
        await gate.arrived("read")
        _ = try await device.changeCarrier(id: id, carrier: .ups, trackingURL: nil, dpdPostcode: nil)
        await gate.release("read")
        _ = try await reading.value
        XCTAssertEqual(device.list().map(\.carrier), [.ups])
        XCTAssertEqual(device.list().map(\.id), [moved])
    }

    /// The same with a postcode given for the carrier the parcel has: the read sent before would ask for it again.
    func testAReadOnItsWayAsAPostcodeIsGivenLeavesItGiven() async throws {
        let id = UUID()
        var asking = link("22222222222A")
        asking.providerInputNeeded = ParcelLinkProviderInputNeeded(provider: "17track", field: .dpdPostcode)
        let before = PublicParcelResponse(link: asking, package: package(id, carrier: .dhl))
        let filed = PublicParcelResponse(link: link("22222222222A"), package: package(id, carrier: .dhl))
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "Moon lamp", archivedAt: nil,
                                        parcel: Parcel(shared: before.package, link: before.link), checkedAt: .distantPast)]
        let gate = AlertGate()
        var gated = client(Calls(), postcode: { _, _ in filed })
        gated.read = { _, _, _ in
            await gate.pass("read")
            return before
        }
        let device = DeviceParcels(client: gated, storage: storage)
        let reading = Task { try await device.refresh() }
        await gate.arrived("read")
        _ = try await device.changeCarrier(id: id, carrier: .dhl, trackingURL: nil, dpdPostcode: nil, providerPostcode: "75002")
        XCTAssertNil(device.list().first?.carrierData?.routing?.providerInputNeeded)
        await gate.release("read")
        _ = try await reading.value
        XCTAssertNil(device.list().first?.carrierData?.routing?.providerInputNeeded)
    }

    func testChangingToTheNumberAndCarrierOfAnotherParcelIsRefused() async throws {
        let changing = UUID(), other = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(changing, carrier: .dhl)), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222B", label: "", archivedAt: nil, parcel: Parcel(shared: package(other, carrier: .dpd)), checkedAt: Date()),
        ]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, lookup: PublicLookupResponse(
            link: link("22222222222C"), key: key, package: package(UUID(), carrier: .dpd)
        )), storage: storage)

        do {
            _ = try await device.changeCarrier(id: changing, carrier: .dpd, trackingURL: nil, dpdPostcode: nil)
            XCTFail("A second lookup went out")
        } catch DeliveryAPIError.duplicateTracking(let existing) {
            XCTAssertEqual(existing, other)
        }
        XCTAssertEqual(calls.all, [])
        XCTAssertEqual(device.list().map(\.id), [changing, other])
    }

    func testTheCountryHintIsOptionalInDetectionAndAddRequests() throws {
        func body<T: Encodable>(_ request: T) throws -> [String: String] {
            try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(request)) as? [String: String])
        }
        XCTAssertNil(try body(CarrierDetectionRequest(trackingNumber: "SYNTHETIC"))["lookupCountryHint"])
        XCTAssertEqual(try body(CarrierDetectionRequest(trackingNumber: "SYNTHETIC", lookupCountryHint: "CH"))["lookupCountryHint"], "CH")
        XCTAssertEqual(try body(CreatePackageRequest(trackingNumber: "SYNTHETIC", lookupCountryHint: "US"))["lookupCountryHint"], "US")
        XCTAssertEqual(try body(PublicLookupRequest(trackingNumber: "SYNTHETIC", lookupCountryHint: "GB"))["lookupCountryHint"], "GB")
    }

    func testPhoneDigitsGoInARequestOnlyWhenGiven() throws {
        func body<T: Encodable>(_ request: T) throws -> [String: Any] {
            try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(request)) as? [String: Any])
        }
        XCTAssertNil(try body(CreatePackageRequest(trackingNumber: "JMX000000000001", carrier: .jAndTMx))["phoneDigits"])
        XCTAssertEqual(try body(CreatePackageRequest(trackingNumber: "JMX000000000001", carrier: .jAndTMx, phoneDigits: "0472"))["phoneDigits"] as? String, "0472")
        XCTAssertNil(try body(ChangePackageCarrierRequest(carrier: .jAndTMx))["phoneDigits"])
        XCTAssertEqual(try body(ChangePackageCarrierRequest(carrier: .jAndTMx, phoneDigits: "0472"))["phoneDigits"] as? String, "0472")
        XCTAssertNil(try body(PublicLookupRequest(trackingNumber: "JMX000000000001", carrier: .jAndTMx))["phoneDigits"])
        XCTAssertEqual(try body(PublicLookupRequest(trackingNumber: "JMX000000000001", carrier: .jAndTMx, phoneDigits: "0472"))["phoneDigits"] as? String, "0472")
    }

    func testALookupGivesItsCarrierThePhoneDigitsAndTheIPhoneKeepsNone() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let memory = PostcodeMemory(defaults: defaults)
        let storage = Memory()
        let calls = Calls()
        // A set clock, a set id and no events: the file then holds only what the test chose, where a date or a random id
        // could hold the digits by chance.
        let id = try XCTUnwrap(UUID(uuidString: "00000000-0000-4000-8000-000000000001"))
        let found = PublicLookupResponse(
            link: link("22222222222A"), key: key, package: package(id, number: "JMX000000000001", carrier: .jAndTMx, stage: nil)
        )
        let now = try XCTUnwrap(ISO8601DateFormatter().date(from: "2026-10-02T09:00:00Z"))
        let device = DeviceParcels(client: client(calls, lookup: found), storage: storage, postcodes: memory, now: { now })

        let parcel = try await device.add(CreatePackageRequest(trackingNumber: "JMX000000000001", carrier: .jAndTMx, phoneDigits: "0472"))

        XCTAssertEqual(calls.lookupPhoneDigits, ["0472"])
        // The link never shows them, and the iPhone keeps none: not with the parcel, nor for the next one's field.
        XCTAssertNil(parcel.phoneDigits)
        XCTAssertFalse(String(decoding: try JSONEncoder.deliveryTracker.encode(storage.parcels), as: UTF8.self).contains("0472"))
        XCTAssertEqual(memory.entries, [])
    }

    func testChangingTheCarrierOfAParcelFollowedHereSendsTheDigitsGivenForIt() async throws {
        let previousID = UUID(), nextID = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(
            linkID: "22222222222A", label: "Moon lamp", archivedAt: nil,
            parcel: Parcel(shared: package(previousID, number: "JMX000000000001")), checkedAt: Date()
        )]
        let calls = Calls()
        let moved = package(nextID, number: "JMX000000000001", carrier: .jAndTMx)
        let device = DeviceParcels(client: client(calls, move: { _ in moved }),
                                   storage: storage)

        let parcel = try await device.changeCarrier(id: previousID, carrier: .jAndTMx, trackingURL: nil, dpdPostcode: nil, phoneDigits: "0472")

        XCTAssertEqual(parcel.id, nextID)
        XCTAssertEqual(parcel.label, "Moon lamp")
        XCTAssertEqual(calls.lookupPhoneDigits, ["0472"])
        XCTAssertEqual(calls.all, ["carrier 22222222222A k j-and-t-mx"])
    }

    func testDetectionSendsTheNumberAsTypedWhenItSpellsTheNumberDifferently() async throws {
        XCTAssertEqual(CarrierDetectionRequest.typedNumber(" test-1234-5 ", for: "TEST12345"), "test-1234-5")
        XCTAssertEqual(CarrierDetectionRequest.typedNumber("TEST 1234 5", for: "TEST12345"), "TEST 1234 5")
        XCTAssertNil(CarrierDetectionRequest.typedNumber("TEST12345", for: "TEST12345"))
        XCTAssertNil(CarrierDetectionRequest.typedNumber("TEST-1234-6", for: "TEST12345"), "Another number is not this one as typed")
        XCTAssertNil(CarrierDetectionRequest.typedNumber(nil, for: "TEST12345"))
        XCTAssertNil(CarrierDetectionRequest.typedNumber(String(repeating: "1-", count: 41), for: String(repeating: "1", count: 41)))

        let body = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(
            CarrierDetectionRequest(trackingNumber: "TEST12345", typedNumber: "TEST-1234-5")
        )) as? [String: Any])
        XCTAssertEqual(body["trackingNumber"] as? String, "TEST12345")
        XCTAssertEqual(body["typedNumber"] as? String, "TEST-1234-5")
        let bare = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(
            CarrierDetectionRequest(trackingNumber: "TEST12345")
        )) as? [String: Any])
        XCTAssertNil(bare["typedNumber"])

        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: Memory())
        _ = try? await device.detect(trackingNumber: "TEST12345", typedNumber: "TEST-1234-5")
        _ = try? await device.detect(trackingNumber: "TEST12345")
        XCTAssertEqual(calls.all, ["detect TEST12345 as TEST-1234-5", "detect TEST12345"])
    }

    func testTheStartOfANumberThisIPhoneFollowsSaysSoWhenAsked() async throws {
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, lookup: PublicLookupResponse(link: link("22222222222A"), key: key, package: package(UUID()))), storage: Memory())
        _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", carrier: .dhl))

        _ = try? await device.detect(trackingNumber: "TESTPARCEL12")
        _ = try? await device.detect(trackingNumber: "TESTPARCEL123789")
        _ = try? await device.detect(trackingNumber: "OTHERPARCEL1")

        XCTAssertEqual(calls.all, ["lookup TESTPARCEL123789 dhl", "detect TESTPARCEL12 prefix", "detect TESTPARCEL123789", "detect OTHERPARCEL1"])
    }

    /// An ID no carrier's rule recognises goes as typed, its case kept, a guest's lookup and an account's alike; any other
    /// number goes as the carrier keeps it.
    func testAnIDNoCarrierRecognizesIsSentAsTyped() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        nonisolated(unsafe) var sent: [String] = []
        PostcodeTestURLProtocol.handler = { request in
            let body = (try? JSONSerialization.jsonObject(with: PostcodeTestURLProtocol.body(of: request))) as? [String: Any]
            let number = body?["trackingNumber"] as? String ?? "-"
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/auth/v1/verify"): return (200, signedIn)
            case ("POST", "/api/packages"):
                sent.append(number)
                let parcel = Parcel(id: UUID(), trackingNumber: number, label: "", carrier: .unknown, createdAt: "2026-10-02T08:00:00Z",
                                    syncStatus: .pending, notificationsMuted: false)
                return (201, (try? JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: parcel, jobIDs: []))) ?? Data())
            default: return (404, Data())
            }
        }
        let calls = Calls()
        let found = PublicLookupResponse(link: link("22222222222A"), key: key, package: package(UUID()))
        let device = DeviceParcels(client: client(calls, lookup: found), storage: Memory())
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: quietNotifications())

        try await store.add(trackingNumber: " QvRmTzLpKw ", label: "", carrier: .unknown, trackingURL: nil, dpdPostcode: nil, asTyped: true)
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("lookup") }, ["lookup QvRmTzLpKw unknown"])

        try await session.verifyCode(email: "test@example.com", code: "123456")
        try await store.add(trackingNumber: "QvRmTzLpKwHx", label: "", carrier: .unknown, trackingURL: nil, dpdPostcode: nil, asTyped: true)
        try await store.add(trackingNumber: "testparcel456", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil)
        XCTAssertEqual(sent, ["QvRmTzLpKwHx", "TESTPARCEL456"])
    }

    /// A country picked in the Add sheet for one number goes with its carrier check and with the parcel added from there,
    /// without an account and with one; otherwise the device's region goes, as it always did.
    func testACountryPickedForANumberGoesWithItsCheckAndItsParcel() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let accountParcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL999", label: "", carrier: .dhl, createdAt: "2026-10-02T08:00:00Z",
                                   syncStatus: .pending, notificationsMuted: false)
        let added = try JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: accountParcel, jobIDs: []))
        let answer = CarrierDetectionResponse(trackingNumber: "TESTPARCEL999", carrier: .unknown, asked: [.dhl], lookupCountry: "DE")
        let detected = try JSONEncoder.deliveryTracker.encode(answer)
        nonisolated(unsafe) var sent: [String] = []
        PostcodeTestURLProtocol.handler = { request in
            let body = (try? JSONSerialization.jsonObject(with: PostcodeTestURLProtocol.body(of: request))) as? [String: Any]
            let country = body?["lookupCountryHint"] as? String ?? "-"
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/auth/v1/verify"): return (200, signedIn)
            case ("POST", "/api/carriers/detect"): sent.append("detect \(country)"); return (200, detected)
            case ("POST", "/api/packages"): sent.append("add \(country)"); return (201, added)
            default: return (404, Data())
            }
        }
        let calls = Calls()
        let found = PublicLookupResponse(link: link("22222222222A"), key: key, package: package(UUID()))
        let device = DeviceParcels(client: client(calls, lookup: found, detect: answer), storage: Memory())
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: quietNotifications())
        let region = ParcelLookupCountry.hint()

        // Without an account.
        _ = try await store.detectCarrier(trackingNumber: "TESTPARCEL123789", lookupCountry: "DE")
        _ = try await store.detectCarrier(trackingNumber: "TESTPARCEL123789")
        XCTAssertEqual(calls.detectCountries, ["DE", region])
        try await store.add(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil,
                            lookupCountry: "DE")
        XCTAssertEqual(calls.lookupCountries, ["DE"])

        // With one.
        try await session.verifyCode(email: "test@example.com", code: "123456")
        let checked = try await store.detectCarrier(trackingNumber: "TESTPARCEL999", lookupCountry: "DE")
        XCTAssertEqual(checked.lookupCountry, "DE")
        _ = try await store.detectCarrier(trackingNumber: "TESTPARCEL999")
        try await store.add(trackingNumber: "TESTPARCEL999", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil, lookupCountry: "DE")
        XCTAssertEqual(sent, ["detect DE", "detect \(region ?? "-")", "add DE"])
    }

    func testTheSameNumberIsNotLookedUpTwice() async throws {
        let id = UUID()
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, lookup: PublicLookupResponse(link: link("22222222222A"), key: key, package: package(id))), storage: Memory())
        _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", carrier: .dhl))

        do {
            _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", carrier: .dhl))
            XCTFail("A second lookup went out")
        } catch DeliveryAPIError.duplicateTracking(let existing) {
            XCTAssertEqual(existing, id)
        }
        XCTAssertEqual(calls.all.count, 1)
    }

    func testASpentAllowanceIsToldApart() async {
        let device = DeviceParcels(client: client(Calls()), storage: Memory())
        do {
            _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", carrier: .dhl))
            XCTFail("The lookup went through")
        } catch {
            XCTAssertTrue(error is DeviceLookupsSpent)
        }
        XCTAssertTrue(device.isEmpty)
    }

    func testOnlyStaleParcelsAreReadAgainAndAForgottenLookupStaysNoLongerUpdated() async throws {
        let moving = UUID(), arrived = UUID(), gone = UUID(), held = UUID(), followed = UUID(), lapsed = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key, "22222222222C": key, "22222222222D": key,
                        "22222222222E": key, "22222222222F": key]
        // A return the server still follows, as the scans after it carry the parcel back, is read as one on its way.
        var heldReturn = package(held, stage: .returned)
        heldReturn.carrierData.returnHeld = true
        // So is one read lately, until the time the server follows it to; then it rests as one that arrived.
        var followedReturn = package(followed, stage: .returned)
        followedReturn.carrierData.returnFollowedUntil = "2027-01-18T08:00:00Z"
        var lapsedReturn = package(lapsed, stage: .returned)
        lapsedReturn.carrierData.returnFollowedUntil = "2027-01-15T07:00:00Z"
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "Moving", archivedAt: nil, parcel: Parcel(shared: package(moving)), checkedAt: now),
            DeviceParcel(linkID: "22222222222B", label: "Arrived", archivedAt: nil, parcel: Parcel(shared: package(arrived, stage: .delivered)), checkedAt: now),
            DeviceParcel(linkID: "22222222222C", label: "Gone", archivedAt: nil, parcel: Parcel(shared: package(gone)), checkedAt: now),
            DeviceParcel(linkID: "22222222222D", label: "Held", archivedAt: nil, parcel: Parcel(shared: heldReturn), checkedAt: now),
            DeviceParcel(linkID: "22222222222E", label: "Followed", archivedAt: nil, parcel: Parcel(shared: followedReturn), checkedAt: now),
            DeviceParcel(linkID: "22222222222F", label: "Lapsed", archivedAt: nil, parcel: Parcel(shared: lapsedReturn), checkedAt: now),
        ]
        let calls = Calls()
        let answers: [String: PublicParcelResponse] = [
            "22222222222A": PublicParcelResponse(link: link("22222222222A"), package: package(moving, stage: .outForDelivery)),
            "22222222222D": PublicParcelResponse(link: link("22222222222D"), package: heldReturn),
            "22222222222E": PublicParcelResponse(link: link("22222222222E"), package: followedReturn),
        ]
        let device = DeviceParcels(client: client(calls, read: { answers[$0] }), storage: storage, now: { now })

        try await device.refresh()
        XCTAssertEqual(calls.all, [], "Fresh answers are not asked for again")

        now += DeviceParcels.fresh + 1
        try await device.refresh()
        // A parcel that arrived rests for hours; the lookup the service forgot stays as it was, without its key.
        XCTAssertEqual(calls.all.sorted(), ["read 22222222222A k", "read 22222222222C k", "read 22222222222D k", "read 22222222222E k"])
        XCTAssertEqual(device.list().map(\.label), ["Moving", "Arrived", "Gone", "Held", "Followed", "Lapsed"])
        XCTAssertEqual(device.list().first?.currentStage, .outForDelivery)
        XCTAssertNil(storage.keys["22222222222C"])
        XCTAssertTrue(device.isFrozen(id: gone))
        XCTAssertFalse(device.isFrozen(id: moving))

        // It is never read again.
        now += DeviceParcels.fresh + 1
        try await device.refresh(all: true)
        XCTAssertFalse(calls.all.dropFirst(4).contains { $0.contains("22222222222C") })
        try await device.refresh(only: gone)
        XCTAssertFalse(calls.all.dropFirst(4).contains { $0.contains("22222222222C") })
    }

    /// Ten parcels on their way, saved long before, with their links and names in the list's order, and what the service
    /// answers of each: out for delivery.
    private func tenParcels() -> (storage: Memory, links: [String], names: [String], answers: [String: PublicParcelResponse]) {
        let links = Array("ABCDEFGHJK").map { "22222222222\($0)" }
        let storage = Memory()
        storage.keys = Dictionary(uniqueKeysWithValues: links.map { ($0, key) })
        storage.parcels = links.map {
            DeviceParcel(linkID: $0, label: "Parcel \($0.suffix(1))", archivedAt: nil, parcel: Parcel(shared: package(UUID())), checkedAt: .distantPast)
        }
        let answers = storage.parcels.map {
            ($0.linkID, PublicParcelResponse(link: link($0.linkID), package: package($0.parcel.id, stage: .outForDelivery)))
        }
        return (storage, links, storage.parcels.map(\.label), Dictionary(uniqueKeysWithValues: answers))
    }

    /// Parcels are read four at once, whichever answers first, and the list keeps its order.
    func testARoundReadsFourParcelsAtOnceAndKeepsTheListsOrder() async throws {
        let (storage, links, names, answers) = tenParcels()
        let ids = storage.parcels.map(\.parcel.id)
        let gate = ReadGate()
        var reading = client(Calls())
        reading.read = { linkID, _, _ in await gate.pass(linkID); return answers[linkID] }
        let device = DeviceParcels(client: reading, storage: storage)

        let round = Task { try await device.refresh() }
        await eventually("four are read") { gate.held.count == 4 }
        XCTAssertEqual(Set(gate.held), Set(links.prefix(4)), "The list's first ones go first")
        // The last of them answers first, and the next one is read in its place.
        gate.release(links[3])
        await eventually("the fifth is read") { gate.held.count == 4 }
        XCTAssertEqual(Set(gate.held), Set(links.prefix(3) + [links[4]]))
        await eventually("all are read") { gate.held.last.map(gate.release); return gate.asked.count == 10 && gate.held.isEmpty }

        let answered = try await round.value
        XCTAssertTrue(answered)
        XCTAssertEqual(gate.asked.sorted(), links, "Each is read once")
        XCTAssertLessThanOrEqual(gate.most, 4)
        XCTAssertEqual(device.list().map(\.label), names)
        XCTAssertEqual(device.list().map(\.id), ids)
        XCTAssertTrue(device.list().allSatisfy { $0.currentStage == .outForDelivery })
    }

    /// One parcel the service fails on doesn't hold the others back; the round still says what went wrong.
    func testOneParcelThatCantBeReadDoesntHoldTheOthers() async throws {
        let (storage, links, names, answers) = tenParcels()
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, read: { linkID in
            if linkID == links[1] { throw DeliveryAPIError.serviceFailed(500) }
            return answers[linkID]
        }), storage: storage)

        for round in 1...2 {
            do { try await device.refresh(all: true); XCTFail("The trouble was swallowed") } catch {
                guard case DeliveryAPIError.serviceFailed(500) = error else { return XCTFail("\(error)") }
            }
            XCTAssertEqual(calls.all.count, 10 * round)
        }
        XCTAssertEqual(device.list().map(\.label), names)
        XCTAssertEqual(device.list().map { $0.currentStage == .outForDelivery }, links.map { $0 != links[1] })
    }

    /// A service that is down is asked for the round's first parcels only, and for one each time the app tries again. Once
    /// it answers, all are read.
    func testAServiceThatIsDownIsAskedForAFewParcelsOnly() async throws {
        let (storage, links, _, answers) = tenParcels()
        nonisolated(unsafe) var down = true
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, read: { linkID in
            if down { throw ServerDown() }
            return answers[linkID]
        }), storage: storage)

        await XCTAssertThrowsErrorAsync(try await device.refresh())
        XCTAssertLessThanOrEqual(calls.all.count, 4)
        let first = calls.all.count
        await XCTAssertThrowsErrorAsync(try await device.refresh(all: true))
        XCTAssertEqual(calls.all.count - first, 1)

        down = false
        try await device.refresh(all: true)
        XCTAssertEqual(calls.all.suffix(10).sorted(), links.map { "read \($0) k" })
    }

    /// Parcels deleted here, or moved to an account signed in to, while their reads are on their way don't come back.
    func testParcelsGoneWhileTheyAreReadStayGone() async throws {
        let (storage, links, names, answers) = tenParcels()
        let first = try XCTUnwrap(storage.parcels.first).parcel.id
        let gate = ReadGate()
        var reading = client(Calls())
        reading.read = { linkID, _, _ in await gate.pass(linkID); return answers[linkID] }
        let device = DeviceParcels(client: reading, storage: storage)
        let round = Task { try await device.refresh() }
        await eventually("four are read") { gate.held.count == 4 }

        _ = await device.forget(id: first)
        device.release(Set(links[1...8]))
        await eventually("the last is read") { gate.held.first.map(gate.release); return gate.asked.count == 5 && gate.held.isEmpty }
        _ = try await round.value
        XCTAssertEqual(gate.asked.sorted(), Array(links.prefix(4)) + [links[9]], "Those gone before their turn are not read")
        XCTAssertEqual(device.list().map(\.label), [names[9]])
        XCTAssertEqual(storage.parcels.map(\.linkID), [links[9]])
    }

    /// The server's notice comes with a parcel's read: the last read that answered says which shows, or that none does,
    /// and a round that reads nothing says nothing of it.
    func testAGuestsReadsCarryTheServersNotice() async throws {
        let id = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [ownLookup("22222222222A", id, checkedAt: now)]
        let notice = AppNotice(id: UUID(), texts: [AppNoticeText(language: "en", text: "An update is on its way.")], button: "update")
        final class Served: @unchecked Sendable { var answer: PublicParcelResponse? }
        let served = Served()
        served.answer = PublicParcelResponse(link: link("22222222222A"), package: package(id), notice: notice)
        let device = DeviceParcels(client: client(Calls(), read: { _ in served.answer }), storage: storage, now: { now })
        var heard: [AppNotice?] = []
        device.heard = { heard.append($0) }

        try await device.refresh()
        XCTAssertTrue(heard.isEmpty, "Nothing was due")
        now += DeviceParcels.fresh + 1
        try await device.refresh()
        XCTAssertEqual(heard, [notice])
        served.answer = PublicParcelResponse(link: link("22222222222A"), package: package(id))
        now += DeviceParcels.fresh + 1
        try await device.refresh()
        XCTAssertEqual(heard, [notice, nil])
    }

    // MARK: - A lookup the service forgot

    /// A lookup of this iPhone's own, on file with its key and its notifications on.
    private func ownLookup(_ linkID: String, _ id: UUID, label: String = "", number: String = "TESTPARCEL123789",
                           stage: TrackingStage? = .inTransit, checkedAt: Date) -> DeviceParcel {
        var entry = DeviceParcel(linkID: linkID, label: label, archivedAt: nil,
                                 parcel: Parcel(shared: package(id, number: number, stage: stage)), checkedAt: checkedAt)
        entry.alertToken = "token1"
        entry.alertPreset = .important
        return entry
    }

    func testAForgottenLookupKeepsItsLastAnswerAndLosesItsKeyAndNotificationsWhileSomeoneElsesLinkGoes() async throws {
        let own = UUID(), theirs = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        var shared = DeviceParcel(linkID: "33333333333A", label: "Ana's books", archivedAt: nil,
                                  parcel: Parcel(shared: package(theirs)), checkedAt: now)
        shared.viewer = true
        storage.parcels = [ownLookup("22222222222A", own, label: "Trainers", checkedAt: now), shared]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: storage, now: { now })
        XCTAssertTrue(device.hasParcelsOnTheirWay)

        now += DeviceParcels.fresh + 1
        try await device.refresh()
        // The 404 doesn't say why someone else's link ended: it goes. This iPhone's own lookup stays as last shown.
        XCTAssertEqual(device.list().map(\.label), ["Trainers"])
        XCTAssertEqual(device.list().first?.currentStage, .inTransit)
        XCTAssertTrue(device.isFrozen(id: own))
        XCTAssertTrue(storage.keys.isEmpty)
        let kept = try XCTUnwrap(storage.parcels.first)
        XCTAssertEqual(kept.frozen, DateParser.isoString(now))
        XCTAssertNil(kept.alertToken, "Its notifications went with the link")
        XCTAssertNil(kept.alertPreset)
        // Nothing is left to keep in an account, ask notifications for or wait on.
        XCTAssertEqual(device.claims, [])
        XCTAssertFalse(device.hasParcelsOnTheirWay)
        XCTAssertFalse(device.hasAlertsOn)
        await device.registerAlerts(token: "token2", locale: .en)
        XCTAssertFalse(calls.all.contains { $0.hasPrefix("alert") })
        await XCTAssertThrowsErrorAsync(try await device.changeCarrier(id: own, carrier: .ups, trackingURL: nil, dpdPostcode: nil))
        await XCTAssertThrowsErrorAsync(try await device.share(id: own))

        // It stays through a relaunch, with no key on file, and a rename or the archive stay on the device.
        let again = DeviceParcels(client: client(calls), storage: storage, now: { now })
        XCTAssertTrue(again.isFrozen(id: own))
        XCTAssertEqual(try again.rename(id: own, label: "Old trainers").label, "Old trainers")
        XCTAssertNotNil(try again.setArchived(id: own, true).archivedAt)

        // Removed here, it is gone without the service being asked.
        let before = calls.all
        let answered = await again.forget(id: own)
        XCTAssertFalse(answered)
        XCTAssertEqual(calls.all, before)
        XCTAssertTrue(again.isEmpty)
        XCTAssertTrue(storage.parcels.isEmpty)
    }

    func testANewLookupOfTheSameNumberTakesTheForgottenCopysPlaceAndName() async throws {
        let old = UUID(), new = UUID()
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        var copy = ownLookup("22222222222A", old, label: "Trainers", checkedAt: now)
        copy.frozen = DateParser.isoString(now)
        copy.alertToken = nil
        storage.parcels = [copy]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, lookup: PublicLookupResponse(link: link("22222222222B"), key: key, package: package(new))),
                                   storage: storage, now: { now })
        XCTAssertTrue(device.isFrozen(id: old))
        XCTAssertFalse(device.isWaiting)

        // Not refused as a parcel already followed: the copy gives way.
        let added = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", carrier: .dhl))
        XCTAssertEqual(added.id, new)
        XCTAssertEqual(added.label, "Trainers")
        XCTAssertEqual(device.list().map(\.id), [new])
        XCTAssertFalse(device.isFrozen(id: new))
        XCTAssertEqual(storage.keys, ["22222222222B": key])
        XCTAssertFalse(calls.all.contains { $0.hasPrefix("forget") || $0.hasPrefix("unalert") })
    }

    func testALinkToTheSameParcelTakesTheForgottenCopysPlace() throws {
        let id = UUID()
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        var copy = ownLookup("22222222222A", id, label: "Trainers", checkedAt: now)
        copy.frozen = DateParser.isoString(now)
        storage.parcels = [copy]
        let device = DeviceParcels(client: client(Calls()), storage: storage, now: { now })

        let followed = try device.follow(PublicParcelResponse(link: reader("33333333333A"), package: package(id, stage: .delivered)),
                                         key: nil, label: nil)
        XCTAssertTrue(followed.added)
        XCTAssertEqual(device.list().map(\.label), ["Trainers"])
        XCTAssertEqual(device.list().first?.currentStage, .delivered)
        XCTAssertFalse(device.isFrozen(id: id))
        XCTAssertEqual(device.viewerLink(id: id), "33333333333A")
    }

    func testTheMacMenuBarLeavesOutAForgottenCopyOnItsWay() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let frozenID = UUID(), liveID = UUID()
        let now = Date()
        let storage = Memory()
        var copy = ownLookup("22222222222A", frozenID, label: "Trainers", checkedAt: now)
        copy.frozen = DateParser.isoString(now)
        copy.alertToken = nil
        copy.alertPreset = nil
        storage.keys = ["22222222222B": key]
        storage.parcels = [copy, ownLookup("22222222222B", liveID, label: "Books", number: "TESTPARCEL999", checkedAt: now)]
        let device = DeviceParcels(client: client(Calls()), storage: storage)
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: quietNotifications())
        session.showWelcome()

        XCTAssertTrue(store.isGuest)
        XCTAssertEqual(store.frozenOnTheirWay, [frozenID])
        // What a Mac's menu bar lists under "On the way", as the list and the widget show it.
        XCTAssertEqual(store.nextDeliveries.map(\.id), [liveID])
    }

    /// A link's notification that reaches the running app, or is tapped, has its parcel read at once, though its answer is
    /// a minute old: the list shows the delivery the notification told of. A plain read, no check asked for; the same
    /// notification heard again moments later reads nothing more, and one about a link not followed here reads nothing.
    func testALinkNotificationReadsItsParcelAtOnce() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let id = UUID(), other = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        storage.parcels = [ownLookup("22222222222A", id, label: "Trainers", checkedAt: Date().addingTimeInterval(-60)),
                           ownLookup("22222222222B", other, number: "TESTPARCEL999", checkedAt: Date().addingTimeInterval(-60))]
        let calls = Calls()
        let delivered = PublicParcelResponse(link: link("22222222222A"), package: package(id, stage: .delivered))
        let device = DeviceParcels(client: client(calls, read: { $0 == "22222222222A" ? delivered : nil }), storage: storage)
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: quietNotifications())
        session.showWelcome()
        XCTAssertEqual(store.parcels.first { $0.id == id }?.trackingEvents.last?.stage, .inTransit)

        // Shown over the app: posted as AppDelegate posts it.
        NotificationCenter.default.post(name: .didReceiveLinkNotification, object: "22222222222A")
        for _ in 0..<200 where !calls.all.contains("read 22222222222A k") { await Task.yield() }
        for _ in 0..<200 where store.parcels.first(where: { $0.id == id })?.trackingEvents.last?.stage != .delivered { await Task.yield() }
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("read") }, ["read 22222222222A k"])
        XCTAssertEqual(store.parcels.first { $0.id == id }?.label, "Trainers")
        XCTAssertEqual(store.parcels.first { $0.id == id }?.trackingEvents.last?.stage, .delivered)

        // Then tapped: read once already.
        await store.readNotifiedLink("22222222222A", opened: true)
        await store.readNotifiedLink("33333333333A")
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("read") }, ["read 22222222222A k"])
    }

    private final class Counted {
        var events: [String] = []
        var reasons: [CheckingReason?] = []
    }

    /// Waits for what the store does in its own time: at once on a free machine, seconds on a busy one.
    private func eventually(_ what: String, file: StaticString = #filePath, line: UInt = #line, _ done: () -> Bool) async {
        let deadline = Date().addingTimeInterval(120)
        while !done() {
            if Date() > deadline { return XCTFail("Never happened: \(what)", file: file, line: line) }
            try? await Task.sleep(for: .milliseconds(5))
        }
    }

    /// Without an account, a parcel shows the check its read says is under way (`checking_since`) as an account's list
    /// does: its words shimmer, it is read again soon, and the check ends with its news. The copy on file marks none.
    func testAGuestsParcelShowsTheCheckItsReadSaysIsUnderWay() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let id = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [ownLookup("22222222222A", id, label: "Trainers", checkedAt: Date().addingTimeInterval(-60))]
        let calls = Calls()
        let since = DateParser.isoString(Date())
        var underWay = package(id)
        underWay.checkingSince = since
        underWay.checkingReason = .opened
        var answered = package(id, stage: .outForDelivery)
        answered.checkedAt = DateParser.isoString(Date().addingTimeInterval(1))
        answered.newsAt = answered.checkedAt
        let first = PublicParcelResponse(link: link("22222222222A"), package: underWay)
        let then = PublicParcelResponse(link: link("22222222222A"), package: answered)
        let device = DeviceParcels(
            client: client(calls, read: { _ in calls.all.filter { $0.hasPrefix("read") }.count < 2 ? first : then }), storage: storage
        )
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let counted = Counted()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: quietNotifications(), checks: ParcelChecks { counted.events.append($0); counted.reasons.append($1) })
        XCTAssertNil(store.parcelChecks[id])

        await store.readNotifiedLink("22222222222A", opened: true)
        XCTAssertEqual(store.parcels.first { $0.id == id }?.checkingSince, since)
        XCTAssertEqual(store.parcels.first { $0.id == id }?.checkingReason, .opened)
        XCTAssertNil(storage.parcels.first?.parcel.checkingSince)
        XCTAssertNil(storage.parcels.first?.parcel.checkingReason)
        XCTAssertTrue(device.isWaiting)
        // On screen without it before, it shows a moment later.
        await eventually("the check shows") { store.parcelChecks[id] == .checking }
        XCTAssertEqual(counted.events, ["parcel-checking-shown"])

        try await store.refresh(try XCTUnwrap(store.parcels.first { $0.id == id }))
        XCTAssertNil(store.parcels.first { $0.id == id }?.checkingSince)
        XCTAssertNil(store.parcels.first { $0.id == id }?.checkingReason)
        XCTAssertFalse(device.isWaiting)
        await eventually("the check ends with news") { counted.events == ["parcel-checking-shown", "parcel-checking-news"] }
        // Each counted with what started the check, as its read said.
        XCTAssertEqual(counted.reasons, [.opened, .opened])
        await eventually("the mark goes") { store.parcelChecks[id] == nil }
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("read") }, ["read 22222222222A k", "read 22222222222A k by hand"])
    }

    /// The first parcel added has iOS ask about notifications over the app, which is then not in front: its first answer is
    /// read all the same, soon after the add. With the app gone from the screen nothing is read, and soon again once back.
    func testAGuestsFirstAnswerIsReadWhileIOSAsksSomethingOverTheApp() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let id = UUID()
        let calls = Calls()
        let waiting = PublicParcelResponse(link: link("22222222222A"), package: package(id, stage: nil, sync: .pending))
        let answered = PublicParcelResponse(link: link("22222222222A"), package: package(id))
        let reads = { calls.all.filter { $0.hasPrefix("read") }.count }
        let device = DeviceParcels(
            client: client(calls, lookup: PublicLookupResponse(link: link("22222222222A"), key: key, package: waiting.package),
                           read: { _ in calls.all.filter { $0.hasPrefix("read") }.count < 2 ? waiting : answered }),
            storage: Memory()
        )
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: quietNotifications())

        _ = try await store.add(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil)
        XCTAssertTrue(device.isWaiting)
        store.setActive(false, onScreen: true)
        await eventually("read with iOS's question over the app") { reads() == 1 }

        store.setActive(false, onScreen: false)
        try await Task.sleep(for: .seconds(2))
        XCTAssertEqual(reads(), 1)

        // Coming back, on screen a moment before it is in front.
        store.setActive(false, onScreen: true)
        await eventually("read once back") { reads() == 2 && !device.isWaiting }
        XCTAssertEqual(store.parcels.first { $0.id == id }?.currentStage, .inTransit)
        XCTAssertFalse(calls.all.contains { $0.hasSuffix(" hidden") })
    }

    /// A guest's refresh of one parcel whose check is still to land is not done: its page says the check takes longer,
    /// rather than "no new update". Another parcel's check doesn't count.
    func testAGuestsRefreshOfAParcelSaysItsCheckIsStillToLand() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let slow = UUID(), quick = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        storage.parcels = [ownLookup("22222222222A", slow, label: "Lamp", checkedAt: Date()),
                           ownLookup("22222222222B", quick, label: "Trainers", number: "TESTPARCEL999", checkedAt: Date())]
        let answers = ["22222222222A": PublicParcelResponse(link: link("22222222222A"), package: package(slow)),
                       "22222222222B": PublicParcelResponse(link: link("22222222222B"), package: package(quick))]
        var lines = client(Calls())
        lines.read = { linkID, _, mode in
            // The connection goes while the check is followed, so the test doesn't wait its minute out.
            guard mode == .byHand else { throw URLError(.notConnectedToInternet) }
            var answer = answers[linkID]
            if linkID == "22222222222A" { answer?.checkQueued = true }
            return answer
        }
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: lines, storage: storage), deviceNotifications: quietNotifications())
        await store.load()

        do {
            try await store.refresh(try XCTUnwrap(store.parcels.first { $0.id == slow }))
            XCTFail("Its check is still to land")
        } catch DeliveryAPIError.refreshTimeout {}
        try await store.refresh(try XCTUnwrap(store.parcels.first { $0.id == quick }))
    }

    /// A guest's file is the web's: each parcel as shown, with its link, its shop, its note and its files' names, then the
    /// orders kept here under the names an account's file gives them. No owner key and no check under way goes in.
    func testAGuestsFileListsEachParcelWithItsLinkAndTheOrdersKeptHereWithoutAKey() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let root = FileManager.default.temporaryDirectory.appending(path: "GuestFileTests-\(UUID().uuidString)", directoryHint: .isDirectory)
        defer { try? FileManager.default.removeItem(at: root) }
        let id = UUID(), other = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        var trainers = ownLookup("22222222222A", id, label: "Trainers", checkedAt: Date())
        trainers.note = "Size 42"
        trainers.shop = "Amazon"
        var lamp = ownLookup("22222222222B", other, label: "Lamp", number: "TESTPARCEL999", checkedAt: Date())
        lamp.archivedAt = "2026-12-02T09:00:00Z"
        storage.parcels = [trainers, lamp]
        let files = LocalNoteFiles(space: "guest-file-\(root.lastPathComponent)", root: root)
        var pdf = Data("%PDF-1.4\n".utf8)
        pdf.append(Data(repeating: 0x20, count: 600))
        let added = try files.add(PreparedNoteFile(data: pdf, name: "Receipt.pdf", type: .applicationPdf), to: "22222222222A")
        var underWay = package(id)
        underWay.checkingSince = DateParser.isoString(Date())
        underWay.checkingReason = .opened
        underWay.carrierData = PublicPackageCarrierData(receiverName: "Rosa Example", receiverAddress: "1 Example Lane\n75001 Paris",
                                                        signedBy: "S. Example", signedByRecipient: true)
        let answer = PublicParcelResponse(link: link("22222222222A"), package: underWay)
        let device = DeviceParcels(client: client(Calls(), read: { $0 == "22222222222A" ? answer : nil }), storage: storage, noteFiles: files)
        let orders = DeviceOrders(defaults: defaults)
        orders.save([
            ParcelOrder(id: UUID(), label: "Rain jacket", createdAt: "2026-12-03T08:00:00Z",
                        details: ShopOrderDetails(shop: "amazon.fr", orderedOn: "2026-12-01", stage: .shipped)),
            ParcelOrder(id: UUID(), label: "Tent", note: "Green", createdAt: "2026-12-04T08:00:00Z"),
        ])
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceOrders: orders, deviceNotifications: quietNotifications())
        session.showWelcome()
        XCTAssertEqual(store.parcels.count, 2)
        XCTAssertEqual(store.orders.count, 2)
        await store.readNotifiedLink("22222222222A", opened: true)
        XCTAssertNotNil(store.parcels.first { $0.id == id }?.checkingSince)
        XCTAssertEqual(store.parcels.first { $0.id == id }?.carrierData?.receiverName, "Rosa Example")

        let data = try JSONEncoder.deliveryTracker.encode(store.deviceExport(now: Date(timeIntervalSince1970: 1_796_000_000)))
        let file = try XCTUnwrap(JSONSerialization.jsonObject(with: data) as? [String: Any])
        XCTAssertEqual(file["mode"] as? String, "device")
        XCTAssertEqual(file["exportedAt"] as? String, DateParser.isoString(Date(timeIntervalSince1970: 1_796_000_000)))
        let packages = try XCTUnwrap(file["packages"] as? [[String: Any]])
        let first = try XCTUnwrap(packages.first { $0["id"] as? String == id.uuidString })
        XCTAssertEqual(first["label"] as? String, "Trainers")
        XCTAssertEqual(first["link"] as? String, "https://postcodes.test/p/22222222222A")
        XCTAssertEqual(first["note"] as? String, "Size 42")
        XCTAssertEqual(first["fromShop"] as? [String: String], ["id": "amazon", "name": "Amazon"])
        XCTAssertNil(first["checkingSince"])
        XCTAssertNil(first["checkingReason"])
        let listed = try XCTUnwrap(first["files"] as? [[String: Any]])
        XCTAssertEqual(listed.count, 1)
        XCTAssertEqual(listed.first?["name"] as? String, "Receipt.pdf")
        XCTAssertEqual(listed.first?["type"] as? String, "application/pdf")
        XCTAssertEqual(listed.first?["size"] as? Int, added.size)
        XCTAssertEqual(Set(listed.first?.keys.map { $0 } ?? []), ["name", "type", "size", "added"])
        let second = try XCTUnwrap(packages.first { $0["id"] as? String == other.uuidString })
        XCTAssertEqual(second["link"] as? String, "https://postcodes.test/p/22222222222B")
        XCTAssertEqual(second["archivedAt"] as? String, "2026-12-02T09:00:00Z")
        XCTAssertNil(second["files"])
        XCTAssertEqual(file["orders"] as? [NSDictionary], [
            ["label": "Rain jacket", "note": NSNull(), "created_at": "2026-12-03T08:00:00Z", "from_shop": ["id": "amazon", "name": "Amazon"],
             "ordered_on": "2026-12-01", "stage": "shipped", "stage_at": "2026-12-03T08:00:00Z"],
            ["label": "Tent", "note": "Green", "created_at": "2026-12-04T08:00:00Z"],
        ] as [NSDictionary])
        let text = String(decoding: data, as: UTF8.self)
        XCTAssertFalse(text.contains(key), "No owner key goes in the file")
        for told in ["Rosa", "Example Lane", "S. Example", "receiverName", "receiverAddress", "signedBy"] {
            XCTAssertFalse(text.contains(told), "The page alone says who the parcel is for, where it was addressed to and who took it")
        }
        XCTAssertFalse(text.contains("alertToken"))
    }

    func testAForgottenCopyNeedsNoKeyOnFileAndOneBesideItOpensNothing() throws {
        var copy = DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID())), checkedAt: Date())
        copy.frozen = "2026-11-20T08:00:00Z"
        let loaded = DeviceParcelFiles.matched([copy], keys: ["22222222222A": key])
        XCTAssertEqual(loaded.parcels, [copy])
        XCTAssertEqual(loaded.keys, [:])
        let saved = try JSONDecoder.deliveryTracker.decode([DeviceParcel].self, from: JSONEncoder.deliveryTracker.encode([copy]))
        XCTAssertEqual(saved, [copy])
    }

    /// This iPhone's own lookup of the start of a number, with no scan yet, whose link the service made at `made`.
    private func halfTyped(_ number: String = "1234567", carrier: CarrierID = .dhl, stage: TrackingStage? = .pending,
                           made: Date?) -> DeviceParcel {
        var entry = DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil,
                                 parcel: Parcel(shared: package(UUID(), number: number, carrier: carrier, stage: stage, sync: .pending)),
                                 checkedAt: made ?? Date(timeIntervalSince1970: 1_800_000_000))
        entry.linkCreatedAt = made.map { DateParser.isoString($0) }
        return entry
    }

    func testALookupTakesThePlaceOfTheStartOfItsNumberLookedUpHereAMinuteBefore() async throws {
        let start = UUID(), whole = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let startKey = String(repeating: "s", count: 43)
        let first = PublicLookupResponse(link: link("22222222222A", createdAt: DateParser.isoString(now)), key: startKey,
                                         package: package(start, number: "1234567", stage: .pending, sync: .pending))
        let second = PublicLookupResponse(link: link("22222222222B", createdAt: DateParser.isoString(now + 60)), key: key,
                                          package: package(whole, number: "1234567899", stage: .pending, sync: .pending))
        let storage = Memory()
        let calls = Calls()
        var service = client(calls)
        service.lookup = { request in
            calls.add("lookup \(request.trackingNumber)")
            return request.trackingNumber == "1234567" ? first : second
        }
        service.forget = { linkID, key in calls.add("forget \(linkID) \(key.prefix(1))") }
        let device = DeviceParcels(client: service, storage: storage, now: { now })
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: quietNotifications())

        try await store.add(trackingNumber: "1234567", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil)
        await device.registerAlerts(token: "token1", locale: .en)
        XCTAssertEqual(store.parcels.map(\.id), [start])

        // The whole number a minute later: the start leaves the list at once, and the service forgets it with its key.
        now += 60
        try await store.add(trackingNumber: "1234567899", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil)
        XCTAssertEqual(store.parcels.map(\.id), [whole])
        XCTAssertEqual(device.list().map(\.id), [whole])
        XCTAssertEqual(storage.parcels.map(\.linkID), ["22222222222B"])
        XCTAssertEqual(storage.keys, ["22222222222B": key])
        for _ in 0..<200 where storage.forgetting != [:] || !calls.all.contains(where: { $0.hasPrefix("forget") }) { await Task.yield() }
        XCTAssertEqual(Array(calls.all.suffix(3)), ["lookup 1234567899", "unalert 22222222222A token1", "forget 22222222222A s"])
        XCTAssertEqual(storage.forgetting, [:])
    }

    /// Whether a lookup of `number` takes `entry`'s place on a device that holds it, with its key unless it is someone
    /// else's or a copy no longer updated. The service forgets the entry's link exactly when it gives way.
    private func givesWay(_ entry: DeviceParcel, to number: String, now: Date) async throws -> Bool {
        let storage = Memory()
        storage.parcels = [entry]
        if !entry.isViewer, !entry.isFrozen { storage.keys = [entry.linkID: key] }
        let calls = Calls()
        let found = PublicLookupResponse(link: link("22222222222B", createdAt: DateParser.isoString(now)), key: key,
                                         package: package(UUID(), number: number, stage: .pending, sync: .pending))
        let device = DeviceParcels(client: client(calls, lookup: found), storage: storage, now: { now })
        _ = try await device.add(CreatePackageRequest(trackingNumber: number, carrier: .dhl))
        let gone = !device.list().contains { $0.id == entry.parcel.id }
        for _ in 0..<200 where gone && !calls.all.contains("forget \(entry.linkID)") { await Task.yield() }
        XCTAssertEqual(calls.all.contains("forget \(entry.linkID)"), gone)
        return gone
    }

    func testOnlyTheStartOfTheNumberLookedUpHereMinutesBeforeWithNoScanYetGivesWay() async throws {
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let minuteAgo = now - 60
        let tenMinutes = try await givesWay(halfTyped(made: now - DeviceParcels.halfTypedFor), to: "1234567899", now: now)
        XCTAssertTrue(tenMinutes)
        // Capitals and spaces are the number's spelling, not another number.
        let spelled = try await givesWay(halfTyped("abc 1234", made: minuteAgo), to: "ABC1234567", now: now)
        XCTAssertTrue(spelled)

        var named = halfTyped(made: minuteAgo)
        named.label = "Shoes"
        var archived = halfTyped(made: minuteAgo)
        archived.archivedAt = DateParser.isoString(minuteAgo)
        var noted = halfTyped(made: minuteAgo)
        noted.note = "Size 42"
        var frozen = halfTyped(made: minuteAgo)
        frozen.frozen = DateParser.isoString(minuteAgo)
        var theirs = halfTyped(made: minuteAgo)
        theirs.viewer = true
        let stays: [(String, DeviceParcel, String)] = [
            ("Older", halfTyped(made: now - DeviceParcels.halfTypedFor - 1), "1234567899"),
            ("Kept before the time of its link was noted", halfTyped(made: nil), "1234567899"),
            ("With a scan", halfTyped(stage: .inTransit, made: minuteAgo), "1234567899"),
            ("Named here", named, "1234567899"),
            ("Archived here", archived, "1234567899"),
            ("Noted here", noted, "1234567899"),
            ("No longer updated", frozen, "1234567899"),
            ("Someone else's", theirs, "1234567899"),
            ("The same number", halfTyped("1234567899", carrier: .ups, made: minuteAgo), "1234567899"),
            ("Not its start", halfTyped("1234568", made: minuteAgo), "1234567899"),
            ("Longer", halfTyped("1234567899", made: minuteAgo), "1234567"),
        ]
        for (why, entry, number) in stays {
            let gone = try await givesWay(entry, to: number, now: now)
            XCTAssertFalse(gone, why)
        }
    }

    /// While the server restarts, its proxy answers "404 page not found" as text: the server failing, and nothing on
    /// this iPhone goes. Only the service's own 404, with its JSON error, takes a parcel's key, and leaves its copy no
    /// longer updated.
    func testAProxysNotFoundWhileTheServerRestartsForgetsNothing() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var answer = (404, Data("404 page not found\n".utf8))
        PostcodeTestURLProtocol.handler = { _ in answer }
        let configuration = PostcodeTestURLProtocol.configuration
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "Running shoes", archivedAt: nil,
                                        parcel: Parcel(shared: package(UUID())), checkedAt: .distantPast)]
        storage.forgetting = ["22222222222C": key]
        let device = DeviceParcels(client: DeviceParcelClient.api(configuration: configuration, transport: transport), storage: storage)

        do {
            try await device.refresh()
            XCTFail("Expected the server down")
        } catch let down as ServerDown {
            XCTAssertEqual(down, ServerDown())
        }
        XCTAssertEqual(device.list().map(\.label), ["Running shoes"])
        XCTAssertEqual(storage.keys, ["22222222222A": key, "22222222222B": key], "A key went for a proxy's 404")
        XCTAssertEqual(storage.forgetting, ["22222222222C": key], "A forget counted as told for a proxy's 404")
        do {
            _ = try await DeliveryAPIClient.publicParcel(linkID: "22222222222A", configuration: configuration, transport: transport)
            XCTFail("A link sheet would say the parcel was forgotten")
        } catch let down as ServerDown {
            XCTAssertEqual(down, ServerDown())
        }

        answer = (404, Data(#"{"error":"route unavailable"}"#.utf8))
        try? await device.refresh()
        XCTAssertEqual(storage.keys.count, 2)
        XCTAssertEqual(storage.forgetting.count, 1)

        answer = (404, Data(#"{"error":"Parcel unavailable"}"#.utf8))
        try await device.refresh()
        XCTAssertEqual(device.list().map(\.label), ["Running shoes"])
        XCTAssertEqual(storage.parcels.map(\.isFrozen), [true])
        XCTAssertEqual(storage.keys, [:])
        XCTAssertEqual(storage.forgetting, [:])
        let gone = try await DeliveryAPIClient.publicParcel(linkID: "22222222222A", configuration: configuration, transport: transport)
        XCTAssertNil(gone)
    }

    /// A database being upgraded, a host restarting or the edge answering for them: the server down, which keeps every
    /// parcel. The app's own 503 about one part it was never set up for is that part failing.
    func testTheServerDownForMaintenanceIsToldFromTheAppsOwnTrouble() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = PostcodeTestURLProtocol.configuration
        let client = DeviceParcelClient.api(configuration: configuration, transport: transport)
        let answers: [(Int, String, ServerDown?)] = [
            (502, #"{"error":"The delivery database is temporarily unavailable"}"#, ServerDown()),
            (530, "error code: 1033", ServerDown()),
            (503, #"{"error":"Peek is down for maintenance","maintenance":{"planned":true,"mode":"soft","since":null,"backAround":"2026-11-17T15:00:00Z"}}"#,
             ServerDown(notice: MaintenanceNotice(planned: true, backAround: DateParser.date("2026-11-17T15:00:00Z")))),
            (503, #"{"error":"Push notifications are not configured"}"#, nil),
        ]
        for (status, body, expected) in answers {
            PostcodeTestURLProtocol.handler = { _ in (status, Data(body.utf8)) }
            do {
                _ = try await client.read("22222222222A", key, .shown)
                XCTFail("Expected a failure for \(status)")
            } catch let down as ServerDown {
                XCTAssertEqual(down, expected, "\(status) \(body)")
            } catch DeliveryAPIError.serviceFailed(let failed) {
                XCTAssertNil(expected, "\(status) \(body)")
                XCTAssertEqual(failed, status)
            }
        }
    }

    /// Waits for work the store starts on its own, such as asking `/maintenance.json`, for up to two seconds. A test
    /// whose store found the server down waits for that before its transport goes: a request made on a transport
    /// already gone stops the whole run.
    @MainActor private func waitUntil(_ condition: () -> Bool) async {
        for _ in 0..<100 where !condition() { try? await Task.sleep(for: .milliseconds(20)) }
    }

    /// Without an account, the list keeps the device's parcels through the server down and says how old they are; the
    /// next round that reads one takes the notice away.
    @MainActor func testAGuestsListKeepsItsParcelsThroughTheServerDownAndSaysSo() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        // /maintenance.json is the app's own 404 page before the edge is in front.
        nonisolated(unsafe) var asked: [String] = []
        PostcodeTestURLProtocol.handler = { request in
            asked.append(request.url?.path ?? "")
            return (404, Data("<!doctype html><title>Not found</title>".utf8))
        }
        let id = UUID()
        let checkedAt = Date().addingTimeInterval(-5)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "Running shoes", archivedAt: nil,
                                        parcel: Parcel(shared: package(id)), checkedAt: checkedAt)]
        nonisolated(unsafe) var down = true
        let answered = PublicParcelResponse(link: link("22222222222A"), package: package(id))
        let device = DeviceParcels(client: client(Calls(), read: { _ in
            if down { throw ServerDown() }
            return answered
        }), storage: storage)
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device)
        session.showWelcome()

        try await store.refreshAll()
        await store.load()
        XCTAssertEqual(store.parcels.map(\.label), ["Running shoes"])
        XCTAssertEqual(store.serverDown, .unannounced)
        XCTAssertNil(store.errorMessage)
        XCTAssertEqual(store.listReadAt, checkedAt)
        XCTAssertEqual(storage.keys, ["22222222222A": key])
        await waitUntil { asked.contains("/maintenance.json") }
        XCTAssertTrue(asked.contains("/maintenance.json"))

        down = false
        await store.load()
        XCTAssertNil(store.serverDown)
        XCTAssertEqual(store.parcels.map(\.label), ["Running shoes"])
        XCTAssertGreaterThan(try XCTUnwrap(store.listReadAt), checkedAt)
    }

    /// A guest who removes their last parcel while the server is down has nothing left to read: the service forgetting
    /// it once it is back takes the notice away, and the list invites them to add one.
    @MainActor func testAGuestWhoRemovedTheirLastParcelLosesTheNoticeOnceTheServiceForgetsIt() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var asked: [String] = []
        PostcodeTestURLProtocol.handler = { request in
            asked.append(request.url?.path ?? "")
            return (404, Data("<!doctype html><title>Not found</title>".utf8))
        }
        let id = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "Running shoes", archivedAt: nil,
                                        parcel: Parcel(shared: package(id)), checkedAt: Date().addingTimeInterval(-5))]
        nonisolated(unsafe) var down = true
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, read: { _ in throw ServerDown() }, forget: { _ in
            if down { throw ServerDown() }
        }), storage: storage)
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device)
        session.showWelcome()

        try await store.refreshAll()
        await store.load()
        XCTAssertEqual(store.serverDown, .unannounced)
        await waitUntil { asked.contains("/maintenance.json") }
        XCTAssertTrue(asked.contains("/maintenance.json"))
        try await store.permanentlyDelete(XCTUnwrap(store.parcels.first))
        XCTAssertTrue(store.parcels.isEmpty)
        XCTAssertEqual(store.serverDown, .unannounced)

        down = false
        await store.load()
        XCTAssertNil(store.serverDown)
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("forget") }, ["forget 22222222222A", "forget 22222222222A"])
    }

    func testAParcelWaitingForItsCarrierIsAskedAboutAtOnce() async throws {
        let id = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil,
                                        parcel: Parcel(shared: package(id, stage: nil, sync: .pending)), checkedAt: now)]
        let calls = Calls()
        let answered = PublicParcelResponse(link: link("22222222222A"), package: package(id))
        let device = DeviceParcels(client: client(calls, read: { _ in answered }), storage: storage, now: { now })
        XCTAssertTrue(device.isWaiting)

        now += 1
        try await device.refresh()

        XCTAssertEqual(calls.all, ["read 22222222222A k"])
        XCTAssertFalse(device.isWaiting)
    }

    func testAReadWithNothingOnScreenSaysSo() async throws {
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        let followed = UUID()
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(followed)), checkedAt: .now)]
        let calls = Calls()
        let answers = ["22222222222A": PublicParcelResponse(link: link("22222222222A"), package: package(followed)),
                       "22222222222B": PublicParcelResponse(link: link("22222222222B"), package: package(UUID()))]
        let device = DeviceParcels(client: client(calls, read: { answers[$0] }), storage: storage)

        try await device.refresh(all: true, read: .hidden)
        try await device.refresh(all: true)

        // The lost one comes back from a hidden read too.
        XCTAssertEqual(calls.all, ["read 22222222222A k hidden", "read 22222222222B k hidden", "read 22222222222A k", "read 22222222222B k"])
    }

    /// A refresh by hand asks the service to check this iPhone's own lookups before they are due; someone else's parcel
    /// is read as on screen. A check the service queued is read again as soon as a parcel waiting for its first answer.
    func testARefreshByHandAsksToCheckTheIPhonesOwnLookupsAndFollowsTheCheck() async throws {
        let own = UUID(), shared = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(own)), checkedAt: now),
            DeviceParcel(linkID: "33333333333A", label: "", archivedAt: nil, parcel: Parcel(shared: package(shared)), checkedAt: now, viewer: true),
        ]
        let calls = Calls()
        nonisolated(unsafe) var queued = true
        let ownAnswer = PublicParcelResponse(link: link("22222222222A"), package: package(own, stage: .outForDelivery))
        let sharedAnswer = PublicParcelResponse(link: reader("33333333333A"), package: package(shared))
        let device = DeviceParcels(client: client(calls, read: { linkID in
            guard linkID == "22222222222A" else { return sharedAnswer }
            var answer = ownAnswer
            answer.checkQueued = queued ? true : nil
            return answer
        }), storage: storage, now: { now })

        try await device.refresh(all: true, read: .byHand)

        XCTAssertEqual(calls.all.sorted(), ["read 22222222222A k by hand", "read 33333333333A -"])
        XCTAssertTrue(device.isChecking)
        XCTAssertTrue(device.isWaiting)

        // The check lands: one more read of that parcel alone, and nothing is waited for any more.
        queued = false
        now += 2
        try await device.refresh()
        XCTAssertEqual(Array(calls.all.dropFirst(2)), ["read 22222222222A k"])
        XCTAssertFalse(device.isChecking)
        XCTAssertFalse(device.isWaiting)
        now += 2
        try await device.refresh()
        XCTAssertEqual(calls.all.count, 3)
    }

    /// Only the owner's read asks for a check: without the key, a refresh by hand reads as on screen.
    @MainActor func testARefreshByHandGoesWithTheKeyAlone() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let body = try JSONEncoder.deliveryTracker.encode(PublicParcelResponse(link: link("22222222222A"), package: package(UUID())))
        nonisolated(unsafe) var urls: [String] = []
        PostcodeTestURLProtocol.handler = { request in urls.append(request.url?.absoluteString ?? ""); return (200, body) }
        let client = DeviceParcelClient.api(configuration: PostcodeTestURLProtocol.configuration, transport: transport)

        _ = try await client.read("22222222222A", key, .byHand)
        _ = try await client.read("22222222222A", nil, .byHand)

        XCTAssertEqual(urls.map { $0.hasSuffix("/api/public/parcels/22222222222A?refresh=true") }, [true, false])
        XCTAssertTrue(urls.last?.hasSuffix("/api/public/parcels/22222222222A") == true)
    }

    private func news(_ package: PublicPackage, at newsAt: String?) -> PublicPackage {
        var copy = package
        copy.newsAt = newsAt
        return copy
    }

    /// The package once its first check has landed.
    private func checked(_ package: PublicPackage) -> PublicPackage {
        var copy = package
        copy.lastSyncedAt = "2026-11-15T08:00:00Z"
        return copy
    }

    func testAScanAfterTheParcelWasLastOpenedHereIsMarkedAndOpeningClearsItOnThisIPhone() async throws {
        let id = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        // Followed with a version that kept no news, as every parcel kept before the mark was.
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil,
                                        parcel: Parcel(shared: checked(package(id))), checkedAt: now)]
        let first = PublicParcelResponse(link: link("22222222222A"), package: checked(news(package(id), at: "2026-11-15T09:00:00.12+00:00")))
        let updated = DeviceParcels(client: client(Calls(), read: { _ in first }), storage: storage, now: { now })
        XCTAssertFalse(updated.list()[0].hasNewUpdate)
        now += DeviceParcels.fresh
        try await updated.refresh()
        XCTAssertFalse(updated.list()[0].hasNewUpdate, "The parcels already here start as seen with their next answer: nobody opens the app to a wall of dots")

        let calls = Calls()
        let later = PublicParcelResponse(link: link("22222222222A"), package: checked(news(package(id), at: "2026-11-15T10:00:00.5+00:00")))
        let device = DeviceParcels(client: client(calls, read: { _ in later }), storage: storage, now: { now })
        XCTAssertFalse(device.list()[0].hasNewUpdate)

        now += DeviceParcels.fresh
        try await device.refresh()
        XCTAssertTrue(device.list()[0].hasNewUpdate)
        XCTAssertTrue(DeviceParcels(client: nil, storage: storage).list()[0].hasNewUpdate, "The mark waits for the next launch")

        XCTAssertTrue(try device.markSeen(id: id, newsAt: "2026-11-15T09:59:59Z").hasNewUpdate)
        XCTAssertFalse(try device.markSeen(id: id, newsAt: XCTUnwrap(device.list()[0].newsAt)).hasNewUpdate)
        XCTAssertFalse(device.list()[0].hasNewUpdate)
        XCTAssertEqual(calls.all, ["read 22222222222A k"], "What was seen without an account stays on the device")
        XCTAssertFalse(DeviceParcels(client: nil, storage: storage).list()[0].hasNewUpdate)

        // The same answer again is no news, and the next scan is.
        now += DeviceParcels.fresh
        try await device.refresh()
        XCTAssertFalse(device.list()[0].hasNewUpdate)
        let newer = PublicParcelResponse(link: link("22222222222A"), package: checked(news(package(id), at: "2026-11-15T11:00:00+00:00")))
        let reopened = DeviceParcels(client: client(Calls(), read: { _ in newer }), storage: storage, now: { now })
        now += DeviceParcels.fresh
        try await reopened.refresh()
        XCTAssertTrue(reopened.list()[0].hasNewUpdate)
    }

    func testAParcelNotedWhileItsLinkToldNoNewsStartsAsSeenWithItsNextAnswer() throws {
        let id = UUID()
        let saved = DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: checked(package(id))),
                                 checkedAt: Date(timeIntervalSince1970: 1_800_000_000))
        var file = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode([saved])) as? [[String: Any]])
        // As the version that read links without their news noted it: seen before any news, which every scan follows.
        file[0]["seenNews"] = DeviceParcel.seenBeforeAnyNews
        var kept = try XCTUnwrap(try JSONDecoder.deliveryTracker.decode([DeviceParcel].self,
                                                                       from: JSONSerialization.data(withJSONObject: file)).first)
        XCTAssertNil(kept.openedNews)
        kept.take(Parcel(shared: checked(news(package(id), at: "2026-11-15T09:00:00Z"))))
        XCTAssertEqual(kept.openedNews, "2026-11-15T09:00:00Z", "Its scans so far are no news")
    }

    func testANewScanReadWhileTheServiceWasCheckingTheParcelIsStillNews() async throws {
        let id = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        // Kept here and seen, then read in the middle of one of the service's checks.
        var kept = DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil,
                                parcel: Parcel(shared: checked(news(package(id, sync: .syncing), at: "2026-11-15T09:00:00Z"))), checkedAt: now)
        kept.startSeen()
        storage.parcels = [kept]
        let scanned = PublicParcelResponse(link: link("22222222222A"), package: checked(news(package(id), at: "2026-11-15T10:00:00Z")))
        let device = DeviceParcels(client: client(Calls(), read: { _ in scanned }), storage: storage, now: { now })
        now += DeviceParcels.fresh
        try await device.refresh()
        XCTAssertTrue(device.list()[0].hasNewUpdate)
    }

    func testAParcelFollowedHereStartsAsSeenAndSoDoesItsFirstAnswer() async throws {
        let id = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        let calls = Calls()
        // The lookup answers before the carrier has: the parcel waits.
        let waiting = PublicLookupResponse(link: link("22222222222A"), key: key, package: package(id, stage: nil, sync: .pending))
        let first = PublicParcelResponse(link: link("22222222222A"), package: checked(news(package(id), at: "2026-11-15T09:00:00+00:00")))
        let device = DeviceParcels(client: client(calls, lookup: waiting, read: { _ in first }), storage: storage, now: { now })
        let added = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", label: "Lamp", carrier: .dhl))
        XCTAssertFalse(added.hasNewUpdate)

        now += 2
        try await device.refresh()
        XCTAssertEqual(device.list()[0].newsAt, "2026-11-15T09:00:00+00:00")
        XCTAssertFalse(device.list()[0].hasNewUpdate, "A parcel's first history is not news")

        // A lookup that comes back with its history starts as seen too.
        let other = UUID()
        let answered = PublicLookupResponse(link: link("33333333333B"), key: key,
                                            package: news(package(other, number: "TESTPARCEL123790"), at: "2026-11-15T09:30:00+00:00"))
        let second = DeviceParcels(client: client(Calls(), lookup: answered), storage: Memory(), now: { now })
        let scanned = try await second.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123790", carrier: .dhl))
        XCTAssertFalse(scanned.hasNewUpdate)
    }

    func testTheFirstScanOfAParcelItsCarrierKnewNothingAboutIsNews() async throws {
        let id = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        // The carrier answered, with nothing to tell yet, and the parcel was listed here like that.
        var kept = DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil,
                                parcel: Parcel(shared: checked(package(id, stage: nil))), checkedAt: now)
        kept.startSeen()
        storage.parcels = [kept]
        let scanned = PublicParcelResponse(link: link("22222222222A"), package: checked(news(package(id), at: "2026-11-15T09:00:00+00:00")))
        let device = DeviceParcels(client: client(Calls(), read: { _ in scanned }), storage: storage, now: { now })
        XCTAssertFalse(device.list()[0].hasNewUpdate)

        now += DeviceParcels.fresh
        try await device.refresh()
        XCTAssertTrue(device.list()[0].hasNewUpdate)
        XCTAssertFalse(try device.markSeen(id: id, newsAt: XCTUnwrap(device.list()[0].newsAt)).hasNewUpdate)
    }

    func testTroubleKeepsWhatTheDeviceHas() async {
        let id = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "Kept", archivedAt: nil, parcel: Parcel(shared: package(id)),
                                        checkedAt: .distantPast)]
        let device = DeviceParcels(client: client(Calls(), read: { _ in throw URLError(.notConnectedToInternet) }), storage: storage)

        do { try await device.refresh(); XCTFail("The trouble was swallowed") } catch { XCTAssertTrue(error is URLError) }

        XCTAssertEqual(device.list().map(\.label), ["Kept"])
        XCTAssertEqual(storage.keys.count, 1)
    }

    func testNamesAndTheArchiveStayOnTheDeviceAndForgettingTellsTheService() async throws {
        let id = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(id)), checkedAt: Date())]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: storage)

        XCTAssertEqual(try device.rename(id: id, label: "Moon lamp").label, "Moon lamp")
        XCTAssertNotNil(try device.setArchived(id: id, true).archivedAt)
        XCTAssertTrue(device.isArchived(linkID: "22222222222A"))
        XCTAssertNil(try device.setArchived(id: id, false).archivedAt)
        XCTAssertEqual(calls.all, [], "Neither a name nor the archive is the service's to know")

        await device.forget(id: id)
        XCTAssertEqual(calls.all, ["forget 22222222222A"])
        XCTAssertTrue(device.isEmpty)
        XCTAssertTrue(storage.parcels.isEmpty)
        XCTAssertTrue(storage.keys.isEmpty)
    }

    func testTheLastFivePostcodesAreRememberedNewestFirst() {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let memory = PostcodeMemory(defaults: defaults)
        XCTAssertEqual(memory.entries, [])

        memory.remember("75001", for: .dpd)
        memory.remember(" 8000 ", for: .glsCh)
        memory.remember("75001", for: .mondialRelay)
        memory.remember("  ", for: .dpd)
        XCTAssertEqual(memory.entries, [given(.mondialRelay, "75001"), given(.glsCh, "8000"), given(.dpd, "75001")])

        // Given again, a pair moves to the front rather than coming twice.
        memory.remember("75001", for: .dpd)
        XCTAssertEqual(memory.entries, [given(.dpd, "75001"), given(.mondialRelay, "75001"), given(.glsCh, "8000")])

        memory.remember("1012 AB", for: .dpd)
        memory.remember("3000", for: .glsCh)
        memory.remember("75002", for: .heppner)
        let kept = [given(.heppner, "75002"), given(.glsCh, "3000"), given(.dpd, "1012 AB"), given(.dpd, "75001"), given(.mondialRelay, "75001")]
        XCTAssertEqual(memory.entries, kept, "The oldest leaves")
        XCTAssertEqual(PostcodeMemory(defaults: defaults).entries, kept, "Kept on the device")

        // Forgetting a postcode forgets it for every carrier, however its spaces were written.
        memory.forget("75001")
        memory.forget("1012ab")
        XCTAssertEqual(memory.entries, [given(.heppner, "75002"), given(.glsCh, "3000")])
        memory.forget("75002")
        memory.forget("3000")
        XCTAssertEqual(memory.entries, [])
        XCTAssertEqual(defaults.persistentDomain(forName: suite)?.isEmpty ?? true, true, "Nothing is left behind")
    }

    /// A postcode remembered for Mondial Relay without its country, as this iPhone kept them before it kept the home
    /// country too, may be another country's (a Spanish one sent as Spanish): it is no longer offered as French. One
    /// remembered now keeps its country, France included.
    func testAPostcodeRememberedWithoutItsCountryForACarrierThatReadsItIsNotOffered() throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        defaults.set(Data(#"[{"carrier":"mondial-relay","postcode":"28001"}]"#.utf8), forKey: "sdt.postcodeMemory.v1")
        let memory = PostcodeMemory(defaults: defaults)
        let mondialRelay = try postcodeField(.mondialRelay, "76434219")
        XCTAssertEqual(memory.entries, [GivenPostcode(carrier: .mondialRelay, postcode: "28001")])
        XCTAssertNil(CarrierCatalog.shared.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay, among: memory.entries))

        memory.remember("75002", for: .mondialRelay)
        XCTAssertEqual(memory.entries.first, GivenPostcode(carrier: .mondialRelay, postcode: "75002", country: "FR"))
        XCTAssertEqual(CarrierCatalog.shared.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay, among: memory.entries),
                       GivenPostcode(carrier: .mondialRelay, postcode: "75002", country: "FR"))
        memory.remember("28001", for: .mondialRelay, country: "ES")
        XCTAssertEqual(memory.entries.first, GivenPostcode(carrier: .mondialRelay, postcode: "28001", country: "ES"))
        // A carrier that reads the postcode alone keeps none.
        memory.remember("75001", for: .dpd)
        XCTAssertEqual(memory.entries.first, GivenPostcode(carrier: .dpd, postcode: "75001"))
    }

    func testAGuestLookupRemembersItsPostcodeApartFromTheParcel() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let memory = PostcodeMemory(defaults: defaults)
        let id = UUID()
        let storage = Memory()
        let calls = Calls()
        let found = PublicLookupResponse(link: link("22222222222A"), key: key, package: package(id, carrier: .dpd))
        let moved = package(UUID(), carrier: .mondialRelay)
        let device = DeviceParcels(client: client(calls, lookup: found, move: { _ in moved }),
                                   storage: storage, postcodes: memory)

        let parcel = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", carrier: .dpd, dpdPostcode: "75001 "))

        XCTAssertEqual(calls.lookupPostcodes, ["75001 "])
        XCTAssertEqual(memory.entries, [given(.dpd, "75001")])
        XCTAssertNil(parcel.dpdPostcode)
        XCTAssertNil(storage.parcels.first?.parcel.dpdPostcode)

        // A carrier changed asks with its postcode, which comes first.
        _ = try await device.changeCarrier(id: id, carrier: .mondialRelay, trackingURL: nil, dpdPostcode: "75002")
        XCTAssertEqual(memory.entries, [given(.mondialRelay, "75002"), given(.dpd, "75001")])
        _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL999", carrier: .heppner))
        XCTAssertEqual(memory.entries.count, 2, "A lookup without a postcode leaves the memory alone")

        let failed = DeviceParcels(client: client(Calls()), storage: Memory(), postcodes: memory)
        _ = try? await failed.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", carrier: .glsCh, dpdPostcode: "8000"))
        XCTAssertEqual(memory.entries.count, 2, "Only a lookup that went through is remembered")
    }

    func testForgettingParcelsKeepsTheirPostcodes() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let memory = PostcodeMemory(defaults: defaults)
        memory.remember("8000", for: .glsCh)
        memory.remember("75001", for: .dpd)
        let first = UUID(), second = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(first, carrier: .dpd)), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222B", label: "", archivedAt: nil, parcel: Parcel(shared: package(second, number: "TESTPARCEL999", carrier: .glsCh)),
                         checkedAt: Date()),
        ]
        let device = DeviceParcels(client: client(Calls()), storage: storage, postcodes: memory)

        await device.forget(id: first)
        XCTAssertEqual(memory.entries, [given(.dpd, "75001"), given(.glsCh, "8000")])
        await device.forgetAll()
        XCTAssertTrue(storage.parcels.isEmpty)
        XCTAssertEqual(memory.entries, [given(.dpd, "75001"), given(.glsCh, "8000")])
    }

    func testOnlyALookupWithoutAnAccountIsRememberedAndSigningOutKeepsIt() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let memory = PostcodeMemory(defaults: defaults)
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let accountParcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL999", label: "", carrier: .glsCh, createdAt: "2026-10-02T08:00:00Z",
                                   syncStatus: .pending, dpdPostcode: "3000", notificationsMuted: false)
        let added = try JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: accountParcel, jobIDs: []))
        PostcodeTestURLProtocol.handler = { request in
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/auth/v1/verify"): return (200, signedIn)
            case ("POST", "/api/packages"): return (201, added)
            default: return (404, Data())
            }
        }
        let id = UUID()
        let found = PublicLookupResponse(link: link("22222222222A"), key: key, package: package(id, carrier: .dpd))
        let answered = PublicParcelResponse(link: link("22222222222A"), package: package(id, carrier: .dpd))
        let device = DeviceParcels(client: client(Calls(), lookup: found, read: { _ in answered }), storage: Memory(), postcodes: memory)
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: quietNotifications())

        try await store.add(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dpd, trackingURL: nil, dpdPostcode: " 75001 ")
        XCTAssertEqual(memory.entries, [given(.dpd, "75001")])
        XCTAssertEqual(store.givenPostcodes, [given(.dpd, "75001")])
        XCTAssertTrue(store.postcodeGiven(for: try XCTUnwrap(store.parcels.first { $0.id == id })))

        // An account's postcode stays on its parcel, and the account's parcels come first.
        try await session.verifyCode(email: "test@example.com", code: "123456")
        try await store.add(trackingNumber: "TESTPARCEL999", label: "", carrier: .glsCh, trackingURL: nil, dpdPostcode: "3000")
        XCTAssertEqual(memory.entries, [given(.dpd, "75001")])
        XCTAssertEqual(store.givenPostcodes, [given(.glsCh, "3000"), given(.dpd, "75001")])
        XCTAssertFalse(store.postcodeGiven(for: accountParcel), "An account's parcel holds its own postcode")

        session.forceSignOut()
        XCTAssertEqual(memory.entries, [given(.dpd, "75001")])
        store.forgetPostcode("75001")
        XCTAssertEqual(memory.entries, [])
    }

    func testAForgottenPostcodeLeavesTheFieldUntilItsDetailsArePreparedAgain() {
        var fill = PostcodeFill()
        XCTAssertEqual(fill.offering("75001"), "75001")
        let field = fill.fill("75001")
        XCTAssertTrue(fill.holds(field))
        XCTAssertFalse(fill.holds("75002"), "Typed over, it is the user's own")
        XCTAssertNil(fill.forget("75002"))

        XCTAssertEqual(fill.forget(field), "75001")
        XCTAssertFalse(fill.holds(""))
        XCTAssertFalse(fill.holds(field))
        XCTAssertNil(fill.offering("8000"), "No other postcode fills the field straight away")

        fill.prepare()
        XCTAssertEqual(fill.offering("8000"), "8000")
    }

    func testEachCarrierKeepsTheAddSheetsPostcodeGivenForItAndAnOptionalOneIsOnlyOffered() throws {
        func requirement(_ carrier: CarrierID, _ number: String) throws -> CarrierRequirement {
            try XCTUnwrap(CarrierCatalog.shared.requirements(for: carrier, trackingNumber: number).first { $0.field == .dpdPostcode })
        }
        // Mondial Relay's 8-digit numbers need the postcode; PostNL's 3S labels only show more with it.
        let mondialRelay = try requirement(.mondialRelay, "12345678")
        let postNL = try requirement(.springGDS, "3SABCD826405193")
        XCTAssertFalse(mondialRelay.isOptional)
        XCTAssertTrue(postNL.isOptional)
        let earlier = [given(.springGDS, "1234 AB")]
        var postcodes = CarrierPostcodes()

        // The field writes back what it shows as it appears, which leaves a required one to be filled.
        postcodes[.mondialRelay] = mondialRelay.typedValue(postcodes[.mondialRelay])
        postcodes.prepare(.mondialRelay, requirement: mondialRelay, among: earlier)
        XCTAssertEqual(postcodes[.mondialRelay], "1234 AB")
        XCTAssertNil(postcodes.offering(.mondialRelay, requirement: mondialRelay, among: earlier))
        postcodes[.mondialRelay] = "75001"

        // PostNL's field shows neither the postcode typed for Mondial Relay nor the one given before, which
        // is only offered: the field, sent as it is, stays empty.
        postcodes.prepare(.springGDS, requirement: postNL, among: earlier)
        XCTAssertEqual(postcodes[.springGDS], "")
        XCTAssertEqual(postcodes.offering(.springGDS, requirement: postNL, among: earlier)?.postcode, "1234 AB")
        XCTAssertTrue(postNL.isSatisfied(by: postcodes[.springGDS]))
        postcodes.use("1234 AB", for: .springGDS)
        XCTAssertEqual(postcodes[.springGDS], "1234 AB")
        XCTAssertNil(postcodes.offering(.springGDS, requirement: postNL, among: earlier))

        // Switching back shows each carrier's own.
        postcodes.prepare(.mondialRelay, requirement: mondialRelay, among: earlier)
        XCTAssertEqual(postcodes[.mondialRelay], "75001")
        postcodes.prepare(.springGDS, requirement: postNL, among: earlier)
        XCTAssertEqual(postcodes[.springGDS], "1234 AB")

        // A postcode forgotten in one field leaves the others it filled, which fill again from what is left.
        var filled = CarrierPostcodes()
        filled.prepare(.mondialRelay, requirement: mondialRelay, among: earlier)
        filled.prepare(.springGDS, requirement: postNL, among: earlier)
        filled.use("1234 AB", for: .springGDS)
        XCTAssertTrue(filled.holdsFill(.springGDS))
        XCTAssertEqual(filled.forget(.springGDS), "1234 AB")
        XCTAssertEqual(filled[.springGDS], "")
        XCTAssertNil(filled.offering(.springGDS, requirement: postNL, among: earlier), "Not offered again straight away")
        XCTAssertEqual(filled[.mondialRelay], "")
        filled.prepare(.mondialRelay, requirement: mondialRelay, among: [given(.mondialRelay, "75002")])
        XCTAssertEqual(filled[.mondialRelay], "75002")
    }

    /// The postcode a pasted link of the carrier's own holds fills its field, an optional one too, ahead of the one a
    /// required field started from, until the reader types there. The numbers and postcodes are made up.
    func testAPastedLinksPostcodeFillsTheFieldUntilOneIsTyped() throws {
        let catalog = CarrierCatalog.shared
        func requirement(_ carrier: CarrierID, _ number: String) throws -> CarrierRequirement {
            try XCTUnwrap(catalog.requirements(for: carrier, trackingNumber: number).first { $0.field == .dpdPostcode })
        }
        let packs = try requirement(.packs, "40283715")
        XCTAssertFalse(packs.isOptional)
        let link = catalog.parse("https://www.packs.nl/tracktrace?zendingnr=40283715&postcode=1234AB")
        let linked = link.linkedPostcode(for: .packs, requirement: packs)
        XCTAssertEqual(linked, "1234AB")

        var postcodes = CarrierPostcodes()
        func shown() -> String { postcodes.shown(.packs, linked: linked, requirement: packs) }
        XCTAssertEqual(shown(), "1234AB")
        postcodes.prepare(.packs, requirement: packs, among: [given(.dpd, "1011 CD")])
        XCTAssertEqual(postcodes[.packs], "1011 CD")
        XCTAssertEqual(shown(), "1234AB")
        // The field writes back what it shows as it appears, which changes nothing.
        postcodes.type(shown(), for: .packs, shown: shown())
        XCTAssertEqual(postcodes[.packs], "1011 CD")

        // Typed over, even with the postcode the field had started from, it is the reader's own.
        var retyped = postcodes
        retyped.type("1011 CD", for: .packs, shown: shown())
        XCTAssertEqual(retyped.shown(.packs, linked: linked, requirement: packs), "1011 CD")
        XCTAssertFalse(retyped.holdsFill(.packs))
        postcodes.type("", for: .packs, shown: shown())
        XCTAssertEqual(shown(), "")

        // An optional field starts from it as well.
        let trunkrs = try requirement(.trunkrs, "400000001")
        XCTAssertTrue(trunkrs.isOptional)
        let optional = catalog.parse("https://parcel.trunkrs.nl/400000001/5678EF").linkedPostcode(for: .trunkrs, requirement: trunkrs)
        XCTAssertEqual(CarrierPostcodes().shown(.trunkrs, linked: optional, requirement: trunkrs), "5678EF")

        // Another carrier's field takes nothing from the link, and nor does a number with a postcode beside it.
        XCTAssertNil(link.linkedPostcode(for: .mondialRelay, requirement: try requirement(.mondialRelay, "40283715")))
        XCTAssertNil(catalog.parse("Trunkrs 400000001 5678EF").linkedPostcode(for: .trunkrs, requirement: trunkrs))
    }

    /// An 8-digit number nobody knew, whose check says Mondial Relay may have it, as Mondial Relay cannot be asked
    /// without the postcode: Add shows Mondial Relay's postcode field, optional, with the countries it takes beside it,
    /// and offers a postcode given before without filling it in. The number is synthetic.
    func testANumberNobodyKnewShowsTheSuggestedCarriersPostcodeFieldOptional() throws {
        let catalog = CarrierCatalog.shared
        let number = "76434219"
        let input = catalog.read(number)
        XCTAssertEqual(input.carrier, .unknown)
        let applies = CarrierRecognition.applies(to: input, amazon: false, demo: false)
        XCTAssertTrue(applies)
        let hint = CarrierDetectionInputSuggested(carrier: .mondialRelay, field: .dpdPostcode)
        var recognition = CarrierRecognition(settledNumber: number)
        func suggestion() -> SuggestedCarrier? {
            SuggestedCarrier(picked: nil, shape: input.carrier, recognition: recognition, number: number, applies: applies)
        }

        // Nothing while the check is asking.
        XCTAssertNil(suggestion())

        // Nobody knew it, nobody could be asked, or nobody answered: the suggested carrier's field shows.
        for answer in [
            CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], inputSuggested: hint),
            CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, inputSuggested: hint),
            CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], unanswered: [.glsDe], inputSuggested: hint),
        ] {
            recognition.answer = answer
            let suggested = try XCTUnwrap(suggestion())
            XCTAssertEqual(suggested.carrier, .mondialRelay)
            XCTAssertEqual(suggested.requirement.field, .dpdPostcode)
            XCTAssertTrue(suggested.requirement.isOptional)
            XCTAssertTrue(suggested.requirement.isSatisfied(by: ""), "It never holds the parcel back")
        }

        // Its own field for the number, which reads the country: the menu beside it lists Mondial Relay's.
        let suggested = try XCTUnwrap(suggestion())
        XCTAssertFalse(try postcodeField(.mondialRelay, number).isOptional)
        XCTAssertEqual(suggested.requirement.readsCountry, true)
        XCTAssertGreaterThan(catalog.postcodeCountries(for: .mondialRelay, requirement: suggested.requirement).count, 1)

        // A postcode given before is offered, not filled in.
        let earlier = [given(.mondialRelay, "75002")]
        var postcodes = CarrierPostcodes()
        postcodes.prepare(.mondialRelay, requirement: suggested.requirement, among: earlier)
        XCTAssertEqual(postcodes[.mondialRelay], "")
        XCTAssertEqual(postcodes.offering(.mondialRelay, requirement: suggested.requirement, among: earlier)?.postcode, "75002")
    }

    /// With a postcode its field takes, the parcel is added to the suggested carrier with the postcode and its country,
    /// as if the carrier had been picked and its field filled; without one, or with one the field doesn't take, it is
    /// added automatically and nothing else goes with it.
    func testTheSuggestedCarrierIsSentOnlyWithItsPostcode() throws {
        let catalog = CarrierCatalog.shared
        let number = "76434219"
        var recognition = CarrierRecognition(settledNumber: number)
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe],
                                                      inputSuggested: CarrierDetectionInputSuggested(carrier: .mondialRelay, field: .dpdPostcode))
        let suggested = try XCTUnwrap(SuggestedCarrier(picked: nil, shape: .unknown, recognition: recognition, number: number, applies: true))

        XCTAssertEqual(suggested.added(postcode: "1000", country: "BE", otherwise: .unknown),
                       SuggestedCarrier.Added(carrier: .mondialRelay, postcode: "1000", country: "BE"))
        // Its home country's postcode goes alone, as for a carrier picked by hand.
        XCTAssertEqual(suggested.added(postcode: " 75002 ", country: "FR", otherwise: .unknown),
                       SuggestedCarrier.Added(carrier: .mondialRelay, postcode: "75002"))
        XCTAssertEqual(catalog.homeCountry(of: .mondialRelay), "FR")

        XCTAssertEqual(suggested.added(postcode: "", country: "FR", otherwise: .unknown), SuggestedCarrier.Added(carrier: .unknown))
        XCTAssertEqual(suggested.added(postcode: "  ", country: "BE", otherwise: .unknown), SuggestedCarrier.Added(carrier: .unknown))
        XCTAssertEqual(suggested.added(postcode: "AB", country: "FR", otherwise: .unknown), SuggestedCarrier.Added(carrier: .unknown))
    }

    /// Who named the carrier a parcel is added with, as the web's Add counts it (AddParcelSheet.providers.test.tsx): the
    /// check that found it, the number's shape, the reader, or nobody for a parcel added without one. The numbers are
    /// synthetic.
    func testAddSaysWhoNamedTheCarrier() throws {
        typealias From = CreatePackageRequestCarrierFrom
        func named(_ added: CarrierID, picked: CarrierID? = nil, suggestion: SuggestedCarrier? = nil,
                   status: CarrierRecognition.Status = .idle, amazon: Bool = false, confirmed: Bool = false) -> From {
            From.naming(added, picked: picked, suggestion: suggestion, status: status, amazon: amazon, shippingConfirmed: confirmed)
        }
        // Found by the check, left automatic.
        XCTAssertEqual(named(.dpdDe, status: .recognized(.dpdDe)), .recognized)
        // The shape alone: nothing asked, nobody knew it, the check failed or several knew it.
        XCTAssertEqual(named(.swissPost), .format)
        XCTAssertEqual(named(.swissPost, status: .notFound([.dpdDe])), .format)
        XCTAssertEqual(named(.swissPost, status: .failed([.dpdDe])), .format)
        XCTAssertEqual(named(.swissPost, status: .several([.dpdDe, .glsDe])), .format)
        // Added without a carrier, whoever was asked.
        XCTAssertEqual(named(.unknown), From.none)
        XCTAssertEqual(named(.unknown, picked: .unknown, status: .recognized(.dpdDe)), From.none)
        // A carrier picked over the one the check found, or with no check: the reader's.
        XCTAssertEqual(named(.glsDe, picked: .glsDe, status: .recognized(.dpdDe)), .reader)
        XCTAssertEqual(named(.glsDe, picked: .glsDe), .reader)
        // "Use DPD Germany": the carrier the check found, taken by hand, is the check's.
        XCTAssertEqual(named(.dpdDe, picked: .dpdDe, status: .recognized(.dpdDe)), .recognized)
        // An Amazon number: the check's once it confirmed Amazon Shipping, otherwise the shape's.
        XCTAssertEqual(named(.amazonShipping, amazon: true, confirmed: true), .recognized)
        XCTAssertEqual(named(.amazonLogistics, amazon: true), .format)

        // A carrier the check suggested for the delivery postcode, added with it: the check's.
        let number = "76434219"
        var recognition = CarrierRecognition(settledNumber: number)
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe],
                                                      inputSuggested: CarrierDetectionInputSuggested(carrier: .mondialRelay, field: .dpdPostcode))
        let postcode = try XCTUnwrap(SuggestedCarrier(picked: nil, shape: .unknown, recognition: recognition, number: number, applies: true))
        XCTAssertTrue(postcode.found)
        let status = recognition.status(for: number, applies: true)
        XCTAssertEqual(named(.mondialRelay, suggestion: postcode, status: status), .recognized)
        // Without the postcode it goes in without a carrier.
        XCTAssertEqual(named(.unknown, suggestion: postcode, status: status), From.none)

        // J&T China for a phone's digits: the check's when its answer named it, the shape's when the shape alone did.
        let jt = "JT0805136742918"
        let input = CarrierCatalog.shared.read(jt)
        var asked = CarrierRecognition(settledNumber: jt)
        asked.answer = CarrierDetectionResponse(trackingNumber: jt, carrier: .unknown, asked: [.jAndT])
        let shaped = try XCTUnwrap(SuggestedCarrier(picked: nil, shape: input.carrier, candidates: input.candidates,
                                                    recognition: asked, number: jt, applies: true))
        XCTAssertEqual(shaped.carrier, .jAndTCn)
        XCTAssertFalse(shaped.found)
        XCTAssertEqual(named(.jAndTCn, suggestion: shaped, status: asked.status(for: jt, applies: true)), .format)
        asked.answer?.inputSuggested = CarrierDetectionInputSuggested(carrier: .jAndTCn, field: .phoneDigits)
        let checked = try XCTUnwrap(SuggestedCarrier(picked: nil, shape: input.carrier, candidates: input.candidates,
                                                     recognition: asked, number: jt, applies: true))
        XCTAssertTrue(checked.found)
        XCTAssertEqual(named(.jAndTCn, suggestion: checked, status: asked.status(for: jt, applies: true)), .recognized)
    }

    /// A carrier picked by hand, a carrier that knew the number, several that did, Amazon's numbers, an answer with no
    /// suggestion, or one for another number or spelling: the add sheet stays as it was.
    func testNoSuggestedPostcodeFieldOnceACarrierIsPickedOrFound() {
        let number = "76434219"
        let hint = CarrierDetectionInputSuggested(carrier: .mondialRelay, field: .dpdPostcode)
        func suggestion(_ answer: CarrierDetectionResponse, picked: CarrierID? = nil, shape: CarrierID = .unknown,
                        spelling: String? = nil, applies: Bool = true) -> SuggestedCarrier? {
            var recognition = CarrierRecognition(settledNumber: number)
            recognition.answer = answer
            return SuggestedCarrier(picked: picked, shape: shape, recognition: recognition, number: number,
                                    spelling: spelling, applies: applies)
        }
        let nobody = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], inputSuggested: hint)
        XCTAssertNotNil(suggestion(nobody))

        XCTAssertNil(suggestion(nobody, picked: .mondialRelay))
        XCTAssertNil(suggestion(nobody, picked: .glsDe))
        XCTAssertNil(suggestion(CarrierDetectionResponse(trackingNumber: number, carrier: .glsDe, asked: [.glsDe], inputSuggested: hint)))
        XCTAssertNil(suggestion(CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, recognized: [.dpd, .hermesDe],
                                                         inputSuggested: hint)))
        // Amazon's numbers, like the demo's, are never checked.
        XCTAssertNil(suggestion(nobody, applies: false))
        // A shape that names a carrier leaves it to that carrier.
        XCTAssertNil(suggestion(nobody, shape: .internationalPost))
        XCTAssertNil(suggestion(CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe])))
        XCTAssertNil(suggestion(CarrierDetectionResponse(trackingNumber: "76434218", carrier: .unknown, asked: [.glsDe], inputSuggested: hint)))
        XCTAssertNil(suggestion(nobody, spelling: "7643-4219"))
    }

    /// An 8-digit number filed by hand under InPost, which issues no number like it, while the check says Mondial
    /// Relay may have it: Add offers Mondial Relay instead, whose own field then asks for the postcode. A carrier picked
    /// by hand that may issue the number gets nothing new. The number is synthetic.
    func testACarrierPickedByHandThatRefusesTheNumberIsOfferedTheSuggestedOneInstead() throws {
        let number = "30517294"
        XCTAssertEqual(CarrierCatalog.shared.read(number).carrier, .unknown)
        XCTAssertNotNil(NumberRefusals.question(carrier: .inpost, trackingNumber: number, demo: false), "InPost is asked")
        let hint = CarrierDetectionInputSuggested(carrier: .mondialRelay, field: .dpdPostcode)
        func instead(_ answer: CarrierDetectionResponse?, picked: CarrierID? = .inpost, refused: Bool = true,
                     spelling: String? = nil, applies: Bool = true) -> CarrierID? {
            var recognition = CarrierRecognition(settledNumber: number)
            recognition.answer = answer
            return SuggestedCarrier.instead(of: picked, refused: refused, recognition: recognition, number: number,
                                            spelling: spelling, applies: applies)
        }

        // Nobody knew it, nobody could be asked, or nobody answered.
        for answer in [
            CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], inputSuggested: hint),
            CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, inputSuggested: hint),
            CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], unanswered: [.glsDe], inputSuggested: hint),
        ] {
            XCTAssertEqual(instead(answer), .mondialRelay)
        }
        let nobody = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], inputSuggested: hint)

        // Picked, Mondial Relay asks for the postcode, required for this number, and nothing is offered instead.
        XCTAssertNil(instead(nobody, picked: .mondialRelay))
        XCTAssertFalse(try postcodeField(.mondialRelay, number).isOptional)
        var recognition = CarrierRecognition(settledNumber: number)
        recognition.answer = nobody
        XCTAssertNil(SuggestedCarrier(picked: .mondialRelay, shape: .unknown, recognition: recognition, number: number, applies: true))

        // A carrier that may issue the number, or whose answer is not in, gets nothing new; nor does a carrier left automatic.
        XCTAssertNil(instead(nobody, picked: .colisweb, refused: false))
        XCTAssertNil(instead(nobody, refused: false))
        XCTAssertNil(instead(nobody, picked: nil))
        // Nor while the check asks, once a carrier knows the number or several do, without a suggestion, for another
        // spelling, or for Amazon's numbers, which are never checked.
        XCTAssertNil(instead(nil))
        XCTAssertNil(instead(CarrierDetectionResponse(trackingNumber: number, carrier: .glsDe, asked: [.glsDe], inputSuggested: hint)))
        XCTAssertNil(instead(CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, recognized: [.dpd, .hermesDe],
                                                      inputSuggested: hint)))
        XCTAssertNil(instead(CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe])))
        XCTAssertNil(instead(nobody, spelling: "3051-7294"))
        XCTAssertNil(instead(nobody, applies: false))
    }

    /// JT and 13 digits fit J&T and J&T China, whose tracker cannot confirm a number without the last 4 digits of a
    /// phone. Once nobody knew such a number, Add shows J&T China's field for them, optional. The number is synthetic.
    func testAJTNumberNobodyKnewShowsJTChinasPhoneDigitsFieldOptional() throws {
        let catalog = CarrierCatalog.shared
        let number = "JT0805136742918"
        let input = catalog.read(number)
        XCTAssertEqual(input.carrier, .unknown)
        XCTAssertTrue(input.candidates.contains(.jAndT))
        XCTAssertTrue(input.candidates.contains(.jAndTCn))
        XCTAssertEqual(catalog.phoneDigitsCandidate(input.candidates, trackingNumber: number), .jAndTCn)
        let applies = CarrierRecognition.applies(to: input, amazon: false, demo: false)
        XCTAssertTrue(applies)
        var recognition = CarrierRecognition(settledNumber: number)
        func suggestion() -> SuggestedCarrier? {
            SuggestedCarrier(picked: nil, shape: input.carrier, candidates: input.candidates, recognition: recognition,
                             number: number, applies: applies)
        }

        // Nothing while the check is asking.
        XCTAssertNil(suggestion())

        // Nobody knew it, nobody could be asked, or the check failed: J&T China's field shows, optional.
        for answer in [
            CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.jAndT]),
            CarrierDetectionResponse(trackingNumber: number, carrier: .unknown),
            CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.jAndT], unanswered: [.jAndT]),
        ] {
            recognition.answer = answer
            let suggested = try XCTUnwrap(suggestion())
            XCTAssertEqual(suggested.carrier, .jAndTCn)
            XCTAssertEqual(suggested.requirement.field, .phoneDigits)
            XCTAssertTrue(suggested.requirement.isOptional)
            XCTAssertTrue(suggested.requirement.isSatisfied(by: ""), "It never holds the parcel back")
            XCTAssertFalse(suggested.requirement.isSatisfied(by: "01"))
        }
        recognition.answer = nil
        recognition.failedNumber = number
        XCTAssertEqual(suggestion()?.carrier, .jAndTCn)

        // The digits typed are kept for J&T China, the carrier the field is for.
        var phone = ParcelPhoneInput()
        phone[number, .jAndTCn] = "0123"
        XCTAssertEqual(phone[number, .jAndTCn], "0123")
        XCTAssertEqual(phone[number, .unknown], "")
    }

    /// With digits its field takes, the parcel is added to J&T China with them; without, it is added as before, the
    /// carrier unknown and no digits.
    func testJTChinaIsSentOnlyWithThePhonesDigits() throws {
        let number = "JT0805136742918"
        var recognition = CarrierRecognition(settledNumber: number)
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.jAndT])
        let suggested = try XCTUnwrap(SuggestedCarrier(picked: nil, shape: .unknown, candidates: [.jAndT, .jAndTCn],
                                                       recognition: recognition, number: number, applies: true))

        XCTAssertEqual(suggested.added(phoneDigits: "0123", otherwise: .unknown),
                       SuggestedCarrier.Added(carrier: .jAndTCn, phoneDigits: "0123"))
        XCTAssertEqual(suggested.added(phoneDigits: " 0123 ", otherwise: .unknown),
                       SuggestedCarrier.Added(carrier: .jAndTCn, phoneDigits: "0123"))
        // A postcode in another carrier's field does not go with them.
        XCTAssertEqual(suggested.added(postcode: "75002", country: "FR", phoneDigits: "0123", otherwise: .unknown),
                       SuggestedCarrier.Added(carrier: .jAndTCn, phoneDigits: "0123"))
        XCTAssertEqual(suggested.added(phoneDigits: "", otherwise: .unknown), SuggestedCarrier.Added(carrier: .unknown))
        XCTAssertEqual(suggested.added(phoneDigits: "01", otherwise: .unknown), SuggestedCarrier.Added(carrier: .unknown))
    }

    /// trans-o-flex's barcode carries its postcode: while nobody knows the number, Add offers the house number's field, and
    /// the parcel goes under trans-o-flex only with one. The number is made up.
    func testTheHouseNumberOfABarcodeNobodyKnowsIsOfferedAndSentOnlyOnceTyped() throws {
        let number = "123456789012345674910115"
        var recognition = CarrierRecognition(settledNumber: number)
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.dhl])
        let catalog = CarrierCatalog(cacheURL: nil)
        let suggested = try XCTUnwrap(SuggestedCarrier(picked: nil, shape: .unknown, candidates: [.transOFlex, .inpost],
                                                       recognition: recognition, number: number, applies: true, catalog: catalog))
        XCTAssertEqual(suggested.carrier, .transOFlex)
        XCTAssertEqual(suggested.requirement.field, .houseNumber)

        XCTAssertEqual(suggested.added(houseNumber: " 12a ", otherwise: .unknown),
                       SuggestedCarrier.Added(carrier: .transOFlex, deliveryAddress: DeliveryAddress(houseNumber: "12a")))
        XCTAssertEqual(suggested.added(postcode: "10115", houseNumber: "", otherwise: .unknown), SuggestedCarrier.Added(carrier: .unknown))
        XCTAssertEqual(suggested.added(houseNumber: "Musterweg", otherwise: .unknown), SuggestedCarrier.Added(carrier: .unknown))
        XCTAssertNil(SuggestedCarrier(picked: .transOFlex, shape: .unknown, candidates: [.transOFlex, .inpost],
                                      recognition: recognition, number: number, applies: true, catalog: catalog))
    }

    /// What was typed of an address stays with its carrier, and apart beside a pasted link that may bring its own.
    func testATypedAddressStaysWithItsCarrierAndItsLink() {
        var input = ParcelAddressInput()
        input[.transOFlex, nil].postcode = "10115"
        input[.transOFlex, nil].houseNumber = "12a"
        XCTAssertEqual(input[.transOFlex, nil], TypedAddress(postcode: "10115", houseNumber: "12a"))
        XCTAssertEqual(input[.transOFlex, "https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=9000000001"], TypedAddress())
        XCTAssertEqual(input[.dhl, nil], TypedAddress())
    }

    /// A carrier that knew the number, several that did, one picked by hand, a postcode suggestion, or a number no single
    /// carrier shows with the phone's digits alone: no phone field is offered.
    func testNoPhoneDigitsFieldOnceACarrierKnowsTheNumberOrIsPicked() {
        let number = "JT0805136742918"
        let candidates = CarrierCatalog.shared.read(number).candidates
        func suggestion(_ answer: CarrierDetectionResponse, picked: CarrierID? = nil,
                        candidates: [CarrierID] = candidates) -> SuggestedCarrier? {
            var recognition = CarrierRecognition(settledNumber: number)
            recognition.answer = answer
            return SuggestedCarrier(picked: picked, shape: .unknown, candidates: candidates, recognition: recognition,
                                    number: number, applies: true)
        }
        let nobody = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.jAndT])
        XCTAssertEqual(suggestion(nobody)?.carrier, .jAndTCn)

        XCTAssertNil(suggestion(CarrierDetectionResponse(trackingNumber: number, carrier: .jAndT, asked: [.jAndT])))
        XCTAssertNil(suggestion(CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, recognized: [.jAndT, .dpd])))
        XCTAssertNil(suggestion(nobody, picked: .jAndT))
        XCTAssertNil(suggestion(nobody, picked: .jAndTCn))
        // Two carriers that ask for the digits alone, or none: nobody to name.
        XCTAssertNil(suggestion(nobody, candidates: [.jAndTCn, .jAndTMx]))
        XCTAssertNil(suggestion(nobody, candidates: [.jAndT]))
        // The check's suggestion with the postcode speaks instead, here for a carrier with no field for the number.
        let postcode = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.jAndT],
                                                inputSuggested: CarrierDetectionInputSuggested(carrier: .mondialRelay, field: .dpdPostcode))
        XCTAssertNil(suggestion(postcode))
    }

    /// The check names the carrier that shows a number nobody knew only with the last 4 digits of a phone: Add shows that
    /// carrier's field, optional, whatever the number's candidates say. The candidate the shape points to stays for a
    /// check that names none, failed, or names a carrier with no such field here. The number is synthetic.
    func testAddPrefersTheCarrierTheCheckNamesForThePhonesDigits() throws {
        let number = "JT0805136742918"
        let shape = CarrierCatalog.shared.read(number).candidates
        func suggestion(_ answer: CarrierDetectionResponse?, picked: CarrierID? = nil, candidates: [CarrierID] = shape,
                        failed: Bool = false) -> SuggestedCarrier? {
            var recognition = CarrierRecognition(settledNumber: number)
            recognition.answer = answer
            if failed { recognition.failedNumber = number }
            return SuggestedCarrier(picked: picked, shape: .unknown, candidates: candidates, recognition: recognition,
                                    number: number, applies: true)
        }
        func naming(_ carrier: CarrierID, found: CarrierID = .unknown) -> CarrierDetectionResponse {
            CarrierDetectionResponse(trackingNumber: number, carrier: found, asked: [.jAndT],
                                     inputSuggested: CarrierDetectionInputSuggested(carrier: carrier, field: .phoneDigits))
        }

        // The check's carrier, even where the shape names none, several or another.
        for candidates in [shape, [], [.jAndTCn, .jAndTMx], [.jAndT]] as [[CarrierID]] {
            let suggested = try XCTUnwrap(suggestion(naming(.jAndTCn), candidates: candidates))
            XCTAssertEqual(suggested.carrier, .jAndTCn)
            XCTAssertEqual(suggested.requirement.field, .phoneDigits)
            XCTAssertTrue(suggested.requirement.isOptional)
            XCTAssertTrue(suggested.requirement.isSatisfied(by: ""), "It never holds the parcel back")
            XCTAssertEqual(suggested.added(phoneDigits: "0123", otherwise: .unknown),
                           SuggestedCarrier.Added(carrier: .jAndTCn, phoneDigits: "0123"))
            XCTAssertEqual(suggested.added(phoneDigits: "", otherwise: .unknown), SuggestedCarrier.Added(carrier: .unknown))
        }
        XCTAssertEqual(CarrierCatalog.shared.phoneDigitsCandidate(shape, trackingNumber: number), .jAndTCn)
        XCTAssertEqual(suggestion(naming(.jAndTMx))?.carrier, .jAndTMx, "The check's carrier comes before the shape's")

        // No carrier named, a check that failed, or one named with no field for the digits here: the shape's candidate.
        XCTAssertEqual(suggestion(CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.jAndT]))?.carrier, .jAndTCn)
        XCTAssertEqual(suggestion(nil, failed: true)?.carrier, .jAndTCn)
        XCTAssertEqual(suggestion(naming(.dhl))?.carrier, .jAndTCn)
        XCTAssertNil(suggestion(naming(.dhl), candidates: [.jAndT]))

        // A carrier picked by hand, or one that knew the number: no field is offered.
        XCTAssertNil(suggestion(naming(.jAndTCn), picked: .jAndT))
        XCTAssertNil(suggestion(naming(.jAndTCn, found: .jAndT)))
    }

    func testAForgottenPostcodeEmptiesEveryOtherCarriersFieldHoldingItWhateverItsCapitalsAndSpaces() throws {
        let mondialRelay = try postcodeField(.mondialRelay, "12345678")
        let glsSpain = try postcodeField(.glsEs, "12345678901")
        let postNL = try postcodeField(.springGDS, "3SABCD826405193")
        XCTAssertFalse(mondialRelay.isOptional)
        XCTAssertFalse(glsSpain.isOptional)
        XCTAssertTrue(postNL.isOptional)
        let earlier = [given(.mondialRelay, "1234ab"), given(.springGDS, "1234 AB"), given(.dpd, "75002")]
        var postcodes = CarrierPostcodes()

        // Mondial Relay's field is filled with the postcode as it was given to it, GLS's typed in other capitals and
        // spaces, DPD's typed with another one.
        postcodes.prepare(.mondialRelay, requirement: mondialRelay, among: earlier)
        XCTAssertEqual(postcodes[.mondialRelay], "1234AB")
        postcodes[.glsEs] = "1234ab"
        postcodes[.dpd] = "75002"
        postcodes.prepare(.springGDS, requirement: postNL, among: earlier)
        postcodes.use(try XCTUnwrap(postcodes.offering(.springGDS, requirement: postNL, among: earlier)).postcode, for: .springGDS)
        XCTAssertEqual(postcodes[.springGDS], "1234 AB")

        XCTAssertEqual(postcodes.forget(.springGDS), "1234 AB")
        XCTAssertEqual(postcodes[.springGDS], "")
        XCTAssertNil(postcodes.offering(.springGDS, requirement: postNL, among: earlier), "Not offered again straight away")
        XCTAssertEqual(postcodes[.mondialRelay], "", "Filled with it")
        XCTAssertEqual(postcodes[.glsEs], "", "Typed with it")
        XCTAssertEqual(postcodes[.dpd], "75002", "Another postcode stays")

        // Each fills again from what is left when its carrier comes up.
        let left = [given(.mondialRelay, "75002")]
        postcodes.prepare(.mondialRelay, requirement: mondialRelay, among: left)
        XCTAssertEqual(postcodes[.mondialRelay], "75002")
        postcodes.prepare(.glsEs, requirement: glsSpain, among: left)
        XCTAssertEqual(postcodes[.glsEs], "75002")
    }

    func testEachCarrierKeepsTheCountryChosenBesideItsPostcode() throws {
        let catalog = CarrierCatalog.shared
        let postNL = try postcodeField(.springGDS, "3SABCD826405193")
        let mondialRelay = try postcodeField(.mondialRelay, "12345678")
        let dpd = try postcodeField(.dpd, "06080000000001")
        var postcodes = CarrierPostcodes()

        // Both take any country's postcode, and start on the iPhone's.
        XCTAssertEqual(postcodes.country(.springGDS, requirement: postNL, region: "FR"), "FR")
        XCTAssertEqual(postcodes.country(.mondialRelay, requirement: mondialRelay, region: "FR"), "FR")

        // A country chosen for one carrier's field leaves the other's where it starts, and stays when switching back.
        postcodes.choose("LU", for: .springGDS)
        XCTAssertEqual(postcodes.country(.mondialRelay, requirement: mondialRelay, region: "FR"), "FR")
        XCTAssertEqual(postcodes.country(.springGDS, requirement: postNL, region: "FR"), "LU")
        postcodes.choose("BE", for: .mondialRelay)
        XCTAssertEqual(postcodes.country(.springGDS, requirement: postNL, region: "FR"), "LU")
        XCTAssertEqual(postcodes.country(.mondialRelay, requirement: mondialRelay, region: "FR"), "BE")

        // The country sent with the postcode is the shown carrier's own.
        let sent = catalog.sentPostcodeCountry(postcodes.country(.springGDS, requirement: postNL, region: "FR"),
                                               postcode: "L-1009", for: .springGDS)
        XCTAssertEqual(sent, "LU")

        // A country the field doesn't take leaves it where it starts.
        postcodes.choose("FR", for: .dpd)
        XCTAssertEqual(postcodes.country(.dpd, requirement: dpd, region: "FR"), "CH")

        // Change carrier starts each carrier picked afresh: the parcel's own postcode keeps the country saved with it,
        // another carrier's field starts on the parcel's destination.
        let parcel = Parcel(id: UUID(), trackingNumber: "3SABCD826405193", label: "", carrier: .springGDS, createdAt: "2026-10-01T08:00:00Z",
                            syncStatus: .ok, dpdPostcode: "1000",
                            carrierData: CarrierData(postcodeCountry: PostcodeCountry(postcode: "1000", country: "BE"), destinationCountry: "LU"),
                            notificationsMuted: false)
        var picked = CarrierPostcodes(parcel: parcel)
        XCTAssertEqual(picked.country(.springGDS, requirement: postNL, parcel: parcel, region: "FR"), "BE")
        picked.choose("ES", for: .springGDS)
        XCTAssertEqual(picked.country(.springGDS, requirement: postNL, parcel: parcel, region: "FR"), "ES")
        picked = CarrierPostcodes(parcel: parcel)
        XCTAssertEqual(picked.country(.mondialRelay, requirement: mondialRelay, parcel: parcel, region: "FR"), "LU")
        XCTAssertEqual(picked.country(.springGDS, requirement: postNL, parcel: parcel, region: "FR"), "BE")
    }

    func testAPostcodeGivenBeforeBringsTheCountryItWasGivenFrom() throws {
        let mondialRelay = try postcodeField(.mondialRelay, "12345678")
        let postNL = try postcodeField(.springGDS, "3SABCD826405193")
        // A Belgian postcode given to PostNL fills Mondial Relay's field as a Belgian one on a French iPhone.
        let belgian = [GivenPostcode(carrier: .springGDS, postcode: "1000", country: "BE")]
        var postcodes = CarrierPostcodes()
        postcodes.prepare(.mondialRelay, requirement: mondialRelay, among: belgian)
        XCTAssertEqual(postcodes[.mondialRelay], "1000")
        XCTAssertEqual(postcodes.country(.mondialRelay, requirement: mondialRelay, region: "FR"), "BE")

        // Offered to an optional field, it goes there with its country once used.
        let offered = try XCTUnwrap(postcodes.offering(.springGDS, requirement: postNL, among: belgian))
        XCTAssertEqual(offered, GivenPostcode(carrier: .springGDS, postcode: "1000", country: "BE"))
        postcodes.use(offered.postcode, for: .springGDS, country: offered.country)
        XCTAssertEqual(postcodes.country(.springGDS, requirement: postNL, region: "FR"), "BE")

        // Once the reader names a country, only a postcode given from it fills the field.
        var chosen = CarrierPostcodes()
        chosen.choose("LU", for: .mondialRelay)
        chosen.prepare(.mondialRelay, requirement: mondialRelay, among: belgian)
        XCTAssertEqual(chosen[.mondialRelay], "")
        chosen.prepare(.mondialRelay, requirement: mondialRelay,
                       among: belgian + [GivenPostcode(carrier: .mondialRelay, postcode: "1009", country: "LU")])
        XCTAssertEqual(chosen[.mondialRelay], "1009")
    }

    func testAPostcodeGivenToACarrierThatTakesAnyCountrysPostcodeBringsNoCountry() throws {
        let mondialRelay = try postcodeField(.mondialRelay, "12345678")
        let postNL = try postcodeField(.springGDS, "3SABCD826405193")
        let glsSwitzerland = try postcodeField(.glsCh, "999999999916")
        let dpdGermany = CarrierID(rawValue: "dpd-de")
        // DPD Switzerland and DHL Germany read the postcode alone, from any country: a French one given them is neither
        // Swiss nor German, so a field that reads the country neither takes nor offers it.
        for carrier in [CarrierID.dpd, .dhl] {
            let french = [given(carrier, "75001")]
            var postcodes = CarrierPostcodes()
            postcodes.prepare(.mondialRelay, requirement: mondialRelay, among: french)
            XCTAssertEqual(postcodes[.mondialRelay], "", "\(carrier.rawValue)")
            XCTAssertEqual(postcodes.country(.mondialRelay, requirement: mondialRelay, region: "FR"), "FR")
            postcodes.prepare(.springGDS, requirement: postNL, among: french)
            XCTAssertNil(postcodes.offering(.springGDS, requirement: postNL, among: french), "\(carrier.rawValue)")
        }
        // Changing a DPD parcel's carrier to Mondial Relay leaves its French postcode out too.
        let parcel = Parcel(id: UUID(), trackingNumber: "06080000000001", label: "", carrier: .dpd, createdAt: "2026-10-01T08:00:00Z",
                            syncStatus: .ok, dpdPostcode: "75001", notificationsMuted: false)
        var change = CarrierPostcodes(parcel: parcel)
        change.prepare(.mondialRelay, requirement: mondialRelay, among: GivenPostcode.candidates(parcels: [parcel], remembered: []))
        XCTAssertEqual(change[.mondialRelay], "")

        // DPD Germany takes German postcodes only: one given to it is German.
        let german = [given(dpdGermany, "10115")]
        var postcodes = CarrierPostcodes()
        postcodes.prepare(.mondialRelay, requirement: mondialRelay, among: german)
        XCTAssertEqual(postcodes[.mondialRelay], "10115")
        XCTAssertEqual(postcodes.country(.mondialRelay, requirement: mondialRelay, region: "FR"), "DE")
        XCTAssertEqual(postcodes.offering(.springGDS, requirement: postNL, among: german),
                       GivenPostcode(carrier: dpdGermany, postcode: "10115", country: "DE"))
        // A country recorded with it still wins.
        var recorded = CarrierPostcodes()
        recorded.prepare(.mondialRelay, requirement: mondialRelay, among: [GivenPostcode(carrier: .dpd, postcode: "75001", country: "FR")])
        XCTAssertEqual(recorded[.mondialRelay], "75001")
        XCTAssertEqual(recorded.country(.mondialRelay, requirement: mondialRelay, region: "BE"), "FR")
        // A field that reads the postcode alone takes it as before.
        var gls = CarrierPostcodes()
        gls.prepare(.glsCh, requirement: glsSwitzerland, among: [given(.dpd, "8004")])
        XCTAssertEqual(gls[.glsCh], "8004")
    }

    func testTheChangeCarrierSheetFillsOrOffersAPostcodeGivenBeforeAndKeepsTheParcelsOwn() throws {
        let mondialRelay = try postcodeField(.mondialRelay, "12345678")
        let postNL = try postcodeField(.springGDS, "3SABCD826405193")
        let earlier = [given(.springGDS, "1234 AB")]
        func parcel(_ carrier: CarrierID, _ number: String, postcode: String?) -> Parcel {
            Parcel(id: UUID(), trackingNumber: number, label: "", carrier: carrier, createdAt: "2026-10-01T08:00:00Z",
                   syncStatus: .ok, dpdPostcode: postcode, notificationsMuted: false)
        }

        // Another carrier's required field starts from the last postcode given that fits, not the parcel's own for
        // its carrier; what is typed wins.
        var other = CarrierPostcodes(parcel: parcel(.dpd, "12345678", postcode: "8000"))
        other.prepare(.mondialRelay, requirement: mondialRelay, among: earlier)
        XCTAssertEqual(other[.mondialRelay], "1234 AB")
        XCTAssertNil(other.offering(.mondialRelay, requirement: mondialRelay, among: earlier))
        other[.mondialRelay] = ""
        XCTAssertEqual(other[.mondialRelay], "")
        XCTAssertNil(other.offering(.mondialRelay, requirement: mondialRelay, among: earlier))

        // The parcel's own postcode stays in its own carrier's field, required or optional, and nothing is offered.
        var ownRequired = CarrierPostcodes(parcel: parcel(.mondialRelay, "12345678", postcode: "75001"))
        ownRequired.prepare(.mondialRelay, requirement: mondialRelay, among: earlier)
        XCTAssertEqual(ownRequired[.mondialRelay], "75001")
        var ownOptional = CarrierPostcodes(parcel: parcel(.springGDS, "3SABCD826405193", postcode: "1012 AB"))
        ownOptional.prepare(.springGDS, requirement: postNL, among: earlier)
        XCTAssertEqual(ownOptional[.springGDS], "1012 AB")
        XCTAssertNil(ownOptional.offering(.springGDS, requirement: postNL, among: earlier))

        // The parcel's own carrier without a postcode: a required field is filled, an optional one only offered it.
        var unsetRequired = CarrierPostcodes(parcel: parcel(.mondialRelay, "12345678", postcode: nil))
        unsetRequired.prepare(.mondialRelay, requirement: mondialRelay, among: earlier)
        XCTAssertEqual(unsetRequired[.mondialRelay], "1234 AB")
        var unsetOptional = CarrierPostcodes(parcel: parcel(.springGDS, "3SABCD826405193", postcode: nil))
        unsetOptional.prepare(.springGDS, requirement: postNL, among: earlier)
        XCTAssertEqual(unsetOptional[.springGDS], "")
        XCTAssertTrue(postNL.isSatisfied(by: unsetOptional[.springGDS]))
        XCTAssertEqual(unsetOptional.offering(.springGDS, requirement: postNL, among: earlier)?.postcode, "1234 AB")
        unsetOptional.use("1234 AB", for: .springGDS)
        XCTAssertEqual(unsetOptional[.springGDS], "1234 AB")
        XCTAssertNil(unsetOptional.offering(.springGDS, requirement: postNL, among: earlier))
    }

    func testAFileWithAPostcodeOnItsParcelsStillOpens() throws {
        let saved = DeviceParcel(linkID: "22222222222A", label: "Moon lamp", archivedAt: nil, parcel: Parcel(shared: package(UUID())),
                                 checkedAt: Date(timeIntervalSince1970: 1_800_000_000))
        var file = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode([saved])) as? [[String: Any]])
        file[0]["postcode"] = "75001"

        let parcels = try JSONDecoder.deliveryTracker.decode([DeviceParcel].self, from: JSONSerialization.data(withJSONObject: file))

        XCTAssertEqual(parcels, [saved])
    }

    // MARK: - Whether a lookup had a postcode

    /// A DPD parcel its carrier has answered for: DPD shows more with the delivery postcode.
    private func checkedDPD(_ id: UUID) -> PublicPackage {
        var checked = package(id, number: "06080000000002", carrier: .dpd)
        checked.lastSyncedAt = "2026-10-02T08:00:00Z"
        return checked
    }

    func testALookupWithAPostcodeNotesOnlyThatItHadOneAndAsksForNone() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let catalog = CarrierCatalog(cacheURL: nil)
        let id = UUID()
        let storage = Memory()
        let found = PublicLookupResponse(link: link("22222222222A"), key: key, package: checkedDPD(id))
        let device = DeviceParcels(client: client(Calls(), lookup: found), storage: storage, postcodes: PostcodeMemory(defaults: defaults))

        let parcel = try await device.add(CreatePackageRequest(trackingNumber: "06080000000002", carrier: .dpd, dpdPostcode: " QX7 7QX "))

        XCTAssertEqual(storage.parcels.map(\.postcodeGiven), [true])
        XCTAssertEqual(device.postcodeGiven(id: id), true)
        // Yes or no only: the postcode stays off the parcel and its row.
        XCTAssertNil(parcel.dpdPostcode)
        XCTAssertFalse(String(decoding: try JSONEncoder.deliveryTracker.encode(storage.parcels), as: UTF8.self).contains("QX7"))
        XCTAssertTrue(parcel.showsMoreWithPostcode(catalog), "The parcel alone can't tell")
        XCTAssertFalse(parcel.showsMoreWithPostcode(catalog, postcodeGiven: true))
    }

    func testALookupWithoutAPostcodeStillAsksForOneItsCarrierShowsMoreWith() async throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let catalog = CarrierCatalog(cacheURL: nil)
        for postcode in [nil, " "] as [String?] {
            let id = UUID()
            let storage = Memory()
            let found = PublicLookupResponse(link: link("22222222222A"), key: key, package: checkedDPD(id))
            let device = DeviceParcels(client: client(Calls(), lookup: found), storage: storage, postcodes: PostcodeMemory(defaults: defaults))

            let parcel = try await device.add(CreatePackageRequest(trackingNumber: "06080000000002", carrier: .dpd, dpdPostcode: postcode))

            XCTAssertEqual(storage.parcels.map(\.postcodeGiven), [false], String(describing: postcode))
            XCTAssertTrue(parcel.showsMoreWithPostcode(catalog, postcodeGiven: device.postcodeGiven(id: id) == true), String(describing: postcode))
        }
    }

    func testChangingTheCarrierWithoutAPostcodeNotesThatItWentWithNone() async throws {
        let catalog = CarrierCatalog(cacheURL: nil)
        let previousID = UUID(), nextID = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(
            linkID: "22222222222A", label: "Moon lamp", archivedAt: nil,
            parcel: Parcel(shared: package(previousID, number: "06080000000002", carrier: .glsCh)), checkedAt: Date(), postcodeGiven: true
        )]
        let calls = Calls()
        let moved = checkedDPD(nextID)
        let device = DeviceParcels(client: client(calls, move: { _ in moved }), storage: storage)

        let parcel = try await device.changeCarrier(id: previousID, carrier: .dpd, trackingURL: nil, dpdPostcode: nil)

        XCTAssertEqual(parcel.id, nextID)
        XCTAssertEqual(calls.lookupPostcodes, [nil])
        XCTAssertEqual(storage.parcels.map(\.linkID), ["22222222222A"])
        XCTAssertEqual(storage.parcels.map(\.postcodeGiven), [false])
        XCTAssertEqual(device.postcodeGiven(id: nextID), false)
        XCTAssertTrue(parcel.showsMoreWithPostcode(catalog, postcodeGiven: device.postcodeGiven(id: nextID) == true))
    }

    func testAnEntryKeptBeforeLookupsNotedTheirPostcodeStillAsksForOne() throws {
        let catalog = CarrierCatalog(cacheURL: nil)
        let id = UUID()
        let noted = DeviceParcel(linkID: "22222222222A", label: "Moon lamp", archivedAt: nil, parcel: Parcel(shared: checkedDPD(id)),
                                 checkedAt: Date(timeIntervalSince1970: 1_800_000_000), postcodeGiven: true)
        let older = try file([noted]) { rows in
            XCTAssertEqual(rows[0]["postcodeGiven"] as? Bool, true)
            rows[0].removeValue(forKey: "postcodeGiven")
        }

        let opened = DeviceParcelFiles.opened(older, keys: ["22222222222A": key])

        XCTAssertEqual(opened.parcels.map(\.linkID), ["22222222222A"])
        XCTAssertEqual(opened.parcels.map(\.postcodeGiven), [nil])
        let storage = Memory()
        storage.parcels = opened.parcels
        storage.keys = opened.keys
        let device = DeviceParcels(client: client(Calls()), storage: storage)
        XCTAssertNil(device.postcodeGiven(id: id))
        // Unknown, as before: the note still shows.
        let parcel = try XCTUnwrap(device.list().first)
        XCTAssertTrue(parcel.showsMoreWithPostcode(catalog, postcodeGiven: device.postcodeGiven(id: id) == true))
    }

    func testAnAccountTakesTheParcelsOverAndTheDeviceLetsGo() {
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "Kept", archivedAt: nil, parcel: Parcel(shared: package(UUID())), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222B", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID(), number: "TESTPARCEL999")), checkedAt: Date()),
        ]
        let device = DeviceParcels(client: client(Calls()), storage: storage)
        XCTAssertEqual(device.claims, [ClaimParcelLink(id: "22222222222A", key: key, label: "Kept"), ClaimParcelLink(id: "22222222222B", key: key)])

        device.release(["22222222222A"])

        XCTAssertEqual(device.claims.map(\.id), ["22222222222B"])
        XCTAssertEqual(storage.keys.keys.sorted(), ["22222222222B"])
    }

    /// An account with room for `room` more parcels. Each claim is answered for the links it sends, in their order:
    /// `unavailable` for an `expired` link, kept while there is room, `quota` once there is none.
    private final class AccountRoom: @unchecked Sendable {
        private let lock = NSLock()
        private var left: Int
        private let expired: Set<String>
        private var sent: [[String]] = []
        init(_ room: Int, expired: Set<String> = []) {
            left = room
            self.expired = expired
        }
        var room: Int {
            get { lock.withLock { left } }
            set { lock.withLock { left = newValue } }
        }
        var claims: [[String]] { lock.withLock { sent } }
        func answer(_ request: ClaimParcelsRequest) -> ClaimParcelsResponse {
            lock.withLock {
                sent.append(request.links.map(\.id))
                return ClaimParcelsResponse(results: request.links.map { link in
                    if expired.contains(link.id) { return ClaimParcelResult(id: link.id, outcome: .unavailable) }
                    guard left > 0 else { return ClaimParcelResult(id: link.id, outcome: .quota) }
                    left -= 1
                    return ClaimParcelResult(id: link.id, outcome: .kept, packageID: UUID())
                })
            }
        }
    }

    /// This iPhone following `links` as its own, a store on it and a session that signs into `account`, whose list is
    /// empty. The session's saved sign-in is `persistence`'s, for a relaunch to reopen.
    private func signingIn(_ links: [String], into account: AccountRoom, storage: Memory = Memory(), calls: Calls = Calls(),
                           archived: Set<String> = [], muted: Set<String> = [], notes: [String: String] = [:],
                           noteFiles: LocalNoteFiles? = nil, client: DeviceParcelClient? = nil)
        throws -> (store: ParcelStore, session: SessionStore, device: DeviceParcels, persistence: PostcodeTestSessionPersistence) {
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: []))
        PostcodeTestURLProtocol.handler = { request in
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/auth/v1/verify"): return (200, signedIn)
            case ("POST", "/api/packages/claim"):
                guard let claim = try? JSONDecoder.deliveryTracker.decode(ClaimParcelsRequest.self, from: PostcodeTestURLProtocol.body(of: request)),
                      let answer = try? JSONEncoder.deliveryTracker.encode(account.answer(claim)) else { return (400, Data()) }
                return (200, answer)
            case ("GET", "/api/packages"): return (200, list)
            default: return (404, Data())
            }
        }
        storage.keys = Dictionary(uniqueKeysWithValues: links.map { ($0, key) })
        storage.parcels = links.enumerated().map { index, link in
            var entry = DeviceParcel(linkID: link, label: "", archivedAt: archived.contains(link) ? "2026-11-01T08:00:00Z" : nil,
                                     parcel: Parcel(shared: package(UUID(), number: "TESTPARCEL12300\(index)")), checkedAt: Date())
            if muted.contains(link) { entry.muted = true }
            entry.note = notes[link]
            return entry
        }
        let device = DeviceParcels(client: client ?? self.client(calls), storage: storage, noteFiles: noteFiles ?? self.noteFiles())
        let persistence = PostcodeTestSessionPersistence()
        let session = SessionStore(configuration: PostcodeTestURLProtocol.configuration, persistence: persistence,
                                   transport: PostcodeTestURLProtocol.shared)
        session.showWelcome()
        let store = ParcelStore(configuration: PostcodeTestURLProtocol.configuration, session: session, localizer: Localizer(),
                                transport: PostcodeTestURLProtocol.shared, device: device, deviceNotifications: quietNotifications())
        return (store, session, device, persistence)
    }

    /// A link this iPhone forgot offline before signing in reaches the service once signed in, as a guest's refresh sends
    /// it, rather than wait for a sign-out with its parcel and its pushes.
    func testSignedInALinkForgottenOfflineBeforeSigningInIsToldWithoutASignOut() async throws {
        let storage = Memory()
        storage.forgetting = ["22222222222D": key]
        let calls = Calls()
        let (store, session, _, _) = try signingIn([], into: AccountRoom(0), storage: storage, calls: calls)
        defer { session.forceSignOut() }

        try await session.verifyCode(email: "test@example.com", code: "123456")
        XCTAssertEqual(calls.all, [])
        // A load, not the store's start, which goes on to the system's notification settings and to polling: in CI's
        // simulator the start never returned.
        await store.load(showSpinner: false)
        XCTAssertEqual(calls.all, ["forget 22222222222D"])
        XCTAssertEqual(storage.forgetting, [:])
        // Nothing waits any more: the next load tells nothing.
        await store.load(showSpinner: false)
        XCTAssertEqual(calls.all, ["forget 22222222222D"])
    }

    /// The app comes to the front while a guest's parcels move into the account: the list asked for then may lack them,
    /// and the launch asks for it again once they have moved, whatever became of that one.
    func testAListAskedForWhileAGuestsParcelsMoveIntoTheAccountIsAskedForAgain() async throws {
        let account = AccountRoom(1)
        let (store, session, device, _) = try signingIn(["22222222222A"], into: account)
        defer { session.forceSignOut() }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        let moved = Parcel(shared: package(UUID(), number: "TESTPARCEL123000"))
        let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [moved]))
        let answers = try XCTUnwrap(PostcodeTestURLProtocol.handler)
        let lists = Calls()
        PostcodeTestURLProtocol.handler = { request in
            guard request.httpMethod == "GET", request.url?.path == "/api/packages" else { return answers(request) }
            lists.add("list after \(account.claims.count) claims")
            return (200, list)
        }
        PostcodeTestURLProtocol.held = { request in
            guard request.httpMethod == "GET", request.url?.path == "/api/packages", lists.all.isEmpty else { return false }
            lists.add("list after \(account.claims.count) claims")
            return true
        }
        let claim = LateAnswer()
        PostcodeTestURLProtocol.later = { request, answer in
            guard request.url?.path == "/api/packages/claim" else { return false }
            claim.hold(answer)
            return true
        }
        defer { PostcodeTestURLProtocol.held = nil; PostcodeTestURLProtocol.later = nil }

        let launch = Task { await store.start() }
        defer { launch.cancel() }
        await eventually("the claim was sent") { claim.isHeld }
        store.setActive(true)
        await eventually("the list was asked for") { lists.all.count == 1 }
        let given = ContinuousClock.now
        claim.give()
        await eventually("the moved parcel shows") { store.parcels.map(\.id) == [moved.id] }
        XCTAssertLessThan(given.duration(to: .now), .seconds(20), "The list is asked for at once, not 30 seconds later as every open list is")
        XCTAssertEqual(lists.all, ["list after 0 claims", "list after 1 claims"])
        XCTAssertTrue(device.isEmpty)
    }

    /// Without an account, the launch and the app coming to the front both ask for the list, at about the same moment: each
    /// parcel is read once for both. Those left to read as someone signs in are read no more: they go to the account.
    func testALaunchReadsAGuestsParcelsOnceAndASignInEndsTheRound() async throws {
        let (storage, links, _, answers) = tenParcels()
        let gate = ReadGate()
        var reading = client(Calls())
        reading.read = { linkID, _, _ in await gate.pass(linkID); return answers[linkID] }
        let (_, session, _, _) = try signingIn([], into: AccountRoom(10))
        defer { session.forceSignOut() }
        let device = DeviceParcels(client: reading, storage: storage, noteFiles: noteFiles())
        let store = ParcelStore(configuration: PostcodeTestURLProtocol.configuration, session: session, localizer: Localizer(),
                                transport: PostcodeTestURLProtocol.shared, device: device, deviceNotifications: quietNotifications())
        XCTAssertTrue(store.isGuest)

        store.setActive(true)
        let launch = Task { await store.start() }
        defer { launch.cancel() }
        await eventually("four are read") { gate.held.count == 4 }
        try await Task.sleep(for: .milliseconds(300))
        XCTAssertEqual(gate.asked.sorted(), Array(links.prefix(4)))
        gate.release(links[0])
        await eventually("the fifth is read") { gate.held.count == 4 }

        try await session.verifyCode(email: "test@example.com", code: "123456")
        let list = store.parcels
        for link in gate.held { gate.release(link) }
        try await Task.sleep(for: .milliseconds(300))
        XCTAssertEqual(gate.asked.sorted(), Array(links.prefix(5)), "No parcel is read twice, nor once they are the account's")
        XCTAssertEqual(store.parcels.map(\.id), list.map(\.id))
    }

    /// A start asks for the first parcels before the main thread goes on to draw the list, which can take it a while.
    func testALaunchAsksForAGuestsParcelsBeforeTheListIsDrawn() async throws {
        guard #available(iOS 26, *) else { throw XCTSkip("Before iOS 26 a task begins on the main thread's next turn") }
        let (storage, _, _, answers) = tenParcels()
        let asked = DispatchSemaphore(value: 0)
        var reading = client(Calls())
        reading.read = { linkID, _, _ in asked.signal(); return answers[linkID] }
        let (_, session, _, _) = try signingIn([], into: AccountRoom(10))
        defer { session.forceSignOut() }
        let device = DeviceParcels(client: reading, storage: storage, noteFiles: noteFiles())
        let store = ParcelStore(configuration: PostcodeTestURLProtocol.configuration, session: session, localizer: Localizer(),
                                transport: PostcodeTestURLProtocol.shared, device: device, deviceNotifications: quietNotifications())
        XCTAssertTrue(store.isGuest)

        // The main thread's next turn holds it until the four are asked for.
        let drawing = Task { (0..<4).allSatisfy { _ in asked.wait(timeout: .now() + 2) == .success } }
        let launch = Task.immediate { await store.start() }
        defer { launch.cancel() }
        let askedFirst = await drawing.value
        XCTAssertTrue(askedFirst)
    }

    /// So does a signed-in start for the account's list.
    func testALaunchAsksForTheAccountsListBeforeItIsDrawn() async throws {
        guard #available(iOS 26, *) else { throw XCTSkip("Before iOS 26 a task begins on the main thread's next turn") }
        let (store, session, _, _) = try signingIn([], into: AccountRoom(10))
        defer { session.forceSignOut() }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        let asked = DispatchSemaphore(value: 0)
        let answer = PostcodeTestURLProtocol.handler
        PostcodeTestURLProtocol.handler = { request in
            if request.httpMethod == "GET", request.url?.path == "/api/packages" { asked.signal() }
            return answer?(request) ?? (404, Data())
        }

        let drawing = Task { asked.wait(timeout: .now() + 2) == .success }
        let launch = Task.immediate { await store.start() }
        defer { launch.cancel() }
        let askedFirst = await drawing.value
        XCTAssertTrue(askedFirst)
    }

    /// A launch starts the store twice, the first one cancelled at once, as the session it opens changes what the window's
    /// task is for: the list, the waits for shops and the orders are each asked for once.
    func testALaunchThatStartsTwiceAsksForEachThingOnce() async throws {
        guard #available(iOS 26, *) else { throw XCTSkip("Before iOS 26 a task begins on the main thread's next turn") }
        let (store, session, _, _) = try signingIn([], into: AccountRoom(10))
        defer { session.forceSignOut() }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        nonisolated(unsafe) var asked: [String] = []
        let answer = PostcodeTestURLProtocol.handler
        PostcodeTestURLProtocol.handler = { request in
            asked.append("\(request.httpMethod ?? "") \(request.url?.path ?? "")")
            return answer?(request) ?? (404, Data())
        }

        let first = Task.immediate { await store.start() }
        first.cancel()
        await store.start()
        await first.value
        try await Task.sleep(for: .milliseconds(300))
        for path in ["/api/packages", "/api/shop-waits", "/api/orders"] {
            XCTAssertEqual(asked.filter { $0 == "GET \(path)" }.count, 1, path)
        }
    }

    /// A line lost as a guest signs in answers no claim: the parcels followed here join the account once its list has been
    /// read, not at the next launch, and the list then shows them. A claim the service refused isn't sent again.
    func testParcelsALostLineHeldBackAtSignInJoinTheAccountOnceTheListIsRead() async throws {
        for goesAgain in [true, false] {
            let account = AccountRoom(2)
            let (store, session, device, _) = try signingIn(["22222222222A", "22222222222B"], into: account)
            defer { session.forceSignOut() }
            let moved = Parcel(shared: package(UUID(), number: "TESTPARCEL123000"))
            let list = try JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [moved]))
            let answers = try XCTUnwrap(PostcodeTestURLProtocol.handler)
            nonisolated(unsafe) var lost = false
            nonisolated(unsafe) var claims = 0
            PostcodeTestURLProtocol.unanswered = { _ in lost && goesAgain }
            defer { PostcodeTestURLProtocol.unanswered = nil }
            PostcodeTestURLProtocol.handler = { request in
                if request.url?.path == "/api/packages/claim" { claims += 1 }
                if lost { return (400, Data(#"{"error":"No"}"#.utf8)) }
                let listed = request.httpMethod == "GET" && request.url?.path == "/api/packages"
                return listed && !account.claims.isEmpty ? (200, list) : answers(request)
            }
            try await session.verifyCode(email: "test@example.com", code: "123456")
            lost = true
            await store.claimDeviceParcels()
            XCTAssertEqual(device.claims.count, 2)
            // The line is still lost: the list isn't read, and it is asked for again by itself a moment later.
            await store.load(showSpinner: false)
            XCTAssertEqual(account.claims, [])
            lost = false
            claims = 0
            if goesAgain {
                await eventually("the moved parcel shows") { store.parcels.map(\.id) == [moved.id] }
            } else {
                await store.load(showSpinner: false)
            }
            XCTAssertEqual(account.claims, goesAgain ? [["22222222222A", "22222222222B"]] : [])
            XCTAssertEqual(device.claims.count, goesAgain ? 0 : 2)
            // Once is enough.
            await store.load(showSpinner: false)
            XCTAssertEqual(claims, goesAgain ? 1 : 0)
        }
    }

    /// An answer that waits for the test to give it.
    private final class LateAnswer: @unchecked Sendable {
        private let lock = NSLock()
        private var answer: (() -> Void)?
        var isHeld: Bool { lock.withLock { answer != nil } }
        func hold(_ answer: @escaping () -> Void) { lock.withLock { self.answer = answer } }
        func give() { lock.withLock { answer }?() }
    }

    /// An account without parcels, opened while the service is still told of a link forgotten here: the read of the list
    /// is over then, and the launch, which takes the list it brought, shows no spinner.
    func testNoSpinnerStaysOnAnEmptyAccountWhileAForgottenLinkIsTold() async throws {
        let gate = AlertGate()
        var telling = client(Calls())
        telling.forget = { linkID, _ in await gate.pass(linkID) }
        let storage = Memory()
        storage.forgetting = ["22222222222D": key]
        let (store, session, _, _) = try signingIn([], into: AccountRoom(0), storage: storage, client: telling)
        defer { session.forceSignOut() }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        let answers = try XCTUnwrap(PostcodeTestURLProtocol.handler)
        let lists = Calls()
        PostcodeTestURLProtocol.handler = { request in
            if request.httpMethod == "GET", request.url?.path == "/api/packages" { lists.add("list") }
            return answers(request)
        }

        store.setActive(true)
        await gate.arrived("22222222222D")
        var spun = false
        let loading = store.$loading.sink { spun = spun || $0 }
        defer { loading.cancel() }
        let launch = Task { await store.start() }
        defer { launch.cancel() }
        await gate.release("22222222222D")
        await launch.value
        XCTAssertFalse(spun)
        XCTAssertEqual(lists.all.count, 1)
        XCTAssertNotNil(store.listReadAt)
    }

    func testClosingNotificationsBeforeTheirSettingsArriveSaysNothingWentWrong() async throws {
        let (store, session, _, _) = try signingIn([], into: AccountRoom(0))
        defer { session.forceSignOut() }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        let asked = expectation(description: "The settings were asked for")
        PostcodeTestURLProtocol.held = { request in
            guard request.url?.path == "/api/push/preferences" else { return false }
            asked.fulfill()
            return true
        }
        defer { PostcodeTestURLProtocol.held = nil }

        // Settings › Notifications reads them in its task, which closing the page cancels: URLSession ends the request
        // with URLError.cancelled rather than CancellationError.
        let reading = Task { await store.loadNotificationPreferences() }
        await fulfillment(of: [asked], timeout: 2)
        reading.cancel()
        await reading.value
        XCTAssertNil(store.notificationError)
        XCTAssertNil(store.notificationPreferences)
    }

    func testAParcelAFullAccountRefusesStaysHereAndTheListIsToldOnceASignIn() async throws {
        let account = AccountRoom(1)
        let (store, session, device, _) = try signingIn(["22222222222A", "22222222222B", "22222222222C"], into: account)
        defer { session.forceSignOut() }

        // Signing in brings this iPhone's parcels along: the account takes one, and the two it has no room for stay.
        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.claimDeviceParcels()
        XCTAssertEqual(account.claims, [["22222222222A", "22222222222B", "22222222222C"]])
        XCTAssertEqual(device.claims.map(\.id), ["22222222222B", "22222222222C"])
        XCTAssertEqual(store.leftOnDevice?.count, 2)
        // The list says it, and lets the news go.
        store.leftOnDevice = nil

        // Room for one more: bringing them along again takes it, and the one that stays is news.
        account.room = 1
        await store.claimDeviceParcels()
        XCTAssertEqual(account.claims.last, ["22222222222B", "22222222222C"])
        XCTAssertEqual(device.claims.map(\.id), ["22222222222C"])
        XCTAssertEqual(store.leftOnDevice?.count, 1)
        store.leftOnDevice = nil

        // The next sign-in is told again.
        session.forceSignOut()
        XCTAssertNil(store.leftOnDevice)
        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.claimDeviceParcels()
        XCTAssertEqual(device.claims.map(\.id), ["22222222222C"])
        XCTAssertEqual(store.leftOnDevice?.count, 1)
        store.leftOnDevice = nil

        // Once the account takes the last, nothing stays and nothing is said.
        account.room = 1
        await store.claimDeviceParcels()
        XCTAssertEqual(device.claims, [])
        XCTAssertNil(store.leftOnDevice)
    }

    func testSigningInKeepsAParcelArchivedHereArchivedAndOneTurnedOffHereQuiet() async throws {
        let account = AccountRoom(3)
        let (store, session, device, _) = try signingIn(["22222222222A", "22222222222B", "22222222222C"], into: account,
                                                        archived: ["22222222222A"], muted: ["22222222222B"])
        defer { session.forceSignOut() }
        let answer = PostcodeTestURLProtocol.handler
        let sent = Calls()
        let claimed = Calls()
        PostcodeTestURLProtocol.handler = { request in
            if let path = request.url?.path, path == "/api/packages/claim",
               let links = try? JSONDecoder().decode(ClaimParcelsRequest.self, from: PostcodeTestURLProtocol.body(of: request)).links {
                for link in links { claimed.add("\(link.id) muted \(link.muted == true) archived \(link.archived == true)") }
            } else if let path = request.url?.path, path.hasPrefix("/api/packages/") {
                sent.add("\(request.httpMethod ?? "") \(path)")
                return (200, Data())
            }
            return answer?(request) ?? (404, Data())
        }

        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.claimDeviceParcels()

        XCTAssertEqual(device.claims, [])
        // The claim itself says the archived one is archived and the one turned off with its bell is quiet, and the third
        // is left as it comes: no later request can leave either out.
        XCTAssertEqual(claimed.all.sorted(), [
            "22222222222A muted false archived true", "22222222222B muted true archived false", "22222222222C muted false archived false",
        ])
        XCTAssertEqual(sent.all, [])
    }

    func testARefreshOrARelaunchWhileTheAccountIsStillFullSaysNothingAgain() async throws {
        let account = AccountRoom(0)
        let (store, session, device, persistence) = try signingIn(["22222222222A"], into: account)
        defer { session.forceSignOut() }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.claimDeviceParcels()
        XCTAssertEqual(store.leftOnDevice?.count, 1)
        store.leftOnDevice = nil

        // A refresh reads the account's list and brings nothing along.
        await store.load(showSpinner: false)
        XCTAssertEqual(account.claims.count, 1)
        XCTAssertNil(store.leftOnDevice)
        // Bringing them along again, as the list does when an invitation comes or goes, hears the same.
        await store.claimDeviceParcels()
        XCTAssertEqual(account.claims.count, 2)
        XCTAssertEqual(device.claims.map(\.id), ["22222222222A"])
        XCTAssertNil(store.leftOnDevice)

        // A relaunch reopens the account and asks again: still nothing new.
        let reopened = SessionStore(configuration: PostcodeTestURLProtocol.configuration, persistence: persistence,
                                    transport: PostcodeTestURLProtocol.shared)
        let relaunched = ParcelStore(configuration: PostcodeTestURLProtocol.configuration, session: reopened, localizer: Localizer(),
                                     transport: PostcodeTestURLProtocol.shared, device: device, deviceNotifications: quietNotifications())
        await reopened.bootstrap()
        XCTAssertEqual(reopened.user?.id, session.user?.id)
        await relaunched.claimDeviceParcels()
        XCTAssertEqual(account.claims.count, 3)
        XCTAssertEqual(device.claims.map(\.id), ["22222222222A"])
        XCTAssertNil(relaunched.leftOnDevice)
        reopened.forceSignOut()
    }

    func testALinkIsSharedUntilItsSharingIsStopped() async throws {
        let id = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(id)), checkedAt: Date())]
        let calls = Calls()
        let shown = PublicParcelResponse(link: link("22222222222A"), package: package(id))
        let device = DeviceParcels(client: client(calls, read: { _ in shown }), storage: storage)

        let current = try await device.share(id: id)
        XCTAssertEqual(current?.id, "22222222222A")
        let changed = try await device.setShare(id: id, showNumber: true, gift: false)
        XCTAssertEqual(changed?.showNumber, true)
        let stopped = try await device.setShare(id: id, showNumber: false, gift: false, shared: false)
        XCTAssertNil(stopped)
        XCTAssertEqual(calls.all, ["read 22222222222A k", "update 22222222222A shared=true", "update 22222222222A shared=false"])
    }

    // MARK: - Following a link

    func testAParcelFollowedHereKeepsTheShopItsLinkNames() throws {
        let device = DeviceParcels(client: client(Calls()), storage: Memory(), now: { Date(timeIntervalSince1970: 1_800_000_000) })
        let id = UUID()
        _ = try device.follow(PublicParcelResponse(link: reader("33333333333A"), package: package(id)), key: nil, label: "Lamp", shop: "amazon")
        XCTAssertEqual(device.list().first?.badgeShop, FromShop(id: .amazon, name: "Amazon"), "Its card wears the shop's pill")
        XCTAssertEqual(device.claims, [ClaimParcelLink(id: "33333333333A", label: "Lamp", shop: "Amazon")], "An account keeps it with its shop")

        // Followed again, it keeps what it had; a link that names no shop gives none.
        XCTAssertFalse(try device.follow(PublicParcelResponse(link: reader("33333333333A"), package: package(id)), key: nil, label: nil,
                                         shop: "Corner Bookshop").added)
        XCTAssertEqual(device.list().first?.badgeShop?.name, "Amazon")
        _ = try device.follow(PublicParcelResponse(link: reader("33333333333B"), package: package(UUID())), key: nil, label: "Books")
        XCTAssertNil(device.list().first { $0.label == "Books" }?.badgeShop)
    }

    func testAParcelFollowedThroughSomeoneElsesLinkNeedsNoKeyAndIsForgottenHereAlone() async throws {
        let id = UUID()
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        let calls = Calls()
        let shown = PublicParcelResponse(link: reader("33333333333A"), package: package(id))
        let device = DeviceParcels(client: client(calls), storage: storage, now: { now })

        let followed = try device.follow(shown, key: nil, label: "Books for Ana")
        XCTAssertEqual(followed.id, id)
        XCTAssertTrue(followed.added)
        XCTAssertFalse(try device.follow(shown, key: nil, label: "Again").added, "Followed once")
        XCTAssertEqual(device.list().map(\.label), ["Books for Ana"])
        XCTAssertTrue(storage.keys.isEmpty)
        XCTAssertEqual(storage.parcels.map(\.isViewer), [true])
        XCTAssertEqual(device.viewerLink(id: id), "33333333333A")
        XCTAssertEqual(device.parcelID(linkID: "33333333333A"), id)
        // An account may keep it as the link allows, with no key.
        XCTAssertEqual(device.claims, [ClaimParcelLink(id: "33333333333A", label: "Books for Ana")])
        XCTAssertThrowsError(try device.follow(PublicParcelResponse(link: reader("not-a-link"), package: package(UUID())), key: nil, label: nil))

        // After a restart it is read as anyone with the link may, and the link says whether an account may keep it.
        let moved = PublicParcelResponse(link: reader("33333333333A", canKeep: false), package: package(id, stage: .outForDelivery))
        let again = DeviceParcels(client: client(calls, read: { _ in moved }), storage: storage, now: { now })
        XCTAssertEqual(again.list().map(\.label), ["Books for Ana"])
        now += DeviceParcels.fresh + 1
        try await again.refresh()
        XCTAssertEqual(calls.all, ["read 33333333333A -"])
        XCTAssertEqual(again.list().first?.currentStage, .outForDelivery)
        XCTAssertEqual(again.claims, [], "Its link no longer lets an account keep it")
        _ = try again.rename(id: id, label: "Ana's books")
        await XCTAssertThrowsErrorAsync(try await again.changeCarrier(id: id, carrier: .ups, trackingURL: nil, dpdPostcode: nil))

        // Forgotten here alone: the link is not this iPhone's to forget.
        await again.forget(id: id)
        XCTAssertEqual(calls.all, ["read 33333333333A -"])
        XCTAssertTrue(again.isEmpty)
        XCTAssertTrue(storage.parcels.isEmpty)
    }

    func testOnlyParcelsOfThisIPhonesOwnNeedTheirKeysOnFile() throws {
        let own = DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID())), checkedAt: Date())
        let lost = DeviceParcel(linkID: "22222222222B", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID())), checkedAt: Date())
        var followed = DeviceParcel(linkID: "33333333333A", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID())), checkedAt: Date())
        followed.viewer = true
        let loaded = DeviceParcelFiles.matched([own, lost, followed], keys: ["22222222222A": key, "33333333333A": key, "22222222222C": key])
        XCTAssertEqual(loaded.parcels.map(\.linkID), ["22222222222A", "33333333333A"])
        XCTAssertEqual(loaded.keys, ["22222222222A": key, "22222222222C": key],
                       "A key beside someone else's parcel opens nothing; one beside none is its parcel's to read again")
        XCTAssertEqual(DeviceParcelFiles.matched([followed], keys: [:]).parcels, [followed])

        // A file written before parcels could be followed this way still opens, every parcel its own.
        let file = try JSONEncoder.deliveryTracker.encode([own])
        XCTAssertFalse(String(decoding: file, as: UTF8.self).contains("viewer"))
        XCTAssertEqual(try JSONDecoder.deliveryTracker.decode([DeviceParcel].self, from: file).map(\.isViewer), [false])
        let saved = try JSONDecoder.deliveryTracker.decode([DeviceParcel].self, from: JSONEncoder.deliveryTracker.encode([followed]))
        XCTAssertEqual(saved, [followed])
    }

    // MARK: - A list this build can't read

    /// The parcel behind a link of this iPhone's own, as the service answers it with the key.
    private func answer(_ linkID: String, _ id: UUID, number: String = "TESTPARCEL123789") -> PublicParcelResponse {
        PublicParcelResponse(link: link(linkID), package: package(id, number: number))
    }

    /// The list on file as JSON rows, changed as another build might have written it.
    private func file(_ parcels: [DeviceParcel], _ change: (inout [[String: Any]]) -> Void = { _ in }) throws -> Data {
        var rows = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(parcels)) as? [[String: Any]])
        change(&rows)
        return try JSONSerialization.data(withJSONObject: rows)
    }

    func testARowThisBuildCannotReadLeavesTheOthersAndForgetsNothing() async throws {
        let first = UUID(), second = UUID(), third = UUID()
        let parcels = [
            DeviceParcel(linkID: "22222222222A", label: "Lamp", archivedAt: nil, parcel: Parcel(shared: package(first)), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222B", label: "Books", archivedAt: nil, parcel: Parcel(shared: package(second, number: "TESTPARCEL456")), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222C", label: "Shoes", archivedAt: nil, parcel: Parcel(shared: package(third, number: "TESTPARCEL999")), checkedAt: Date()),
        ]
        let keys = ["22222222222A": key, "22222222222B": key, "22222222222C": key]

        let opened = DeviceParcelFiles.opened(try file(parcels) { $0[1]["linkID"] = 42 }, keys: keys)

        XCTAssertEqual(opened.parcels, [parcels[0], parcels[2]])
        XCTAssertEqual(opened.keys, keys, "The unread row's key stays")
        let storage = Memory()
        storage.parcels = opened.parcels
        storage.keys = opened.keys
        let calls = Calls()
        let shown = answer("22222222222B", second, number: "TESTPARCEL456")
        let device = DeviceParcels(client: client(calls, read: { $0 == "22222222222B" ? shown : nil }), storage: storage)
        XCTAssertEqual(device.list().map(\.label), ["Lamp", "Shoes"])
        XCTAssertEqual(device.unlisted, 1, "Forget all counts it")
        // Its key goes to an account like the others, before it is read again.
        XCTAssertEqual(device.claims.map(\.id), ["22222222222A", "22222222222C", "22222222222B"])
        XCTAssertEqual(device.claims.last, ClaimParcelLink(id: "22222222222B", key: key))

        try await device.refresh()

        XCTAssertEqual(calls.all, ["read 22222222222B k"], "Read again with its key, and nothing forgotten")
        XCTAssertEqual(device.list().map(\.id), [first, third, second])
        XCTAssertEqual(device.unlisted, 0)
        XCTAssertEqual(storage.keys, keys)
    }

    func testRecoveryUpgradesViewerWithOwnerLink() async throws {
        let id = UUID(), owner = "22222222222A", viewer = "22222222222B"
        let storage = Memory()
        storage.keys = [owner: key]
        let owned = answer(owner, id)
        let device = DeviceParcels(client: client(Calls(), read: { _ in owned }), storage: storage)
        _ = try device.follow(PublicParcelResponse(link: reader(viewer), package: package(id)), key: nil, label: "Lamp")

        try await device.refresh()

        let reopened = DeviceParcels(client: nil, storage: storage)
        XCTAssertEqual(reopened.list().map(\.label), ["Lamp"])
        XCTAssertNil(reopened.viewerLink(id: id))
        XCTAssertEqual(storage.parcels.map(\.linkID), [owner])
        XCTAssertEqual(storage.keys, [owner: key])
    }

    func testAFileThatCannotBeReadAtAllIsReadAgainWithItsKeys() async throws {
        let first = UUID(), second = UUID()
        let keys = ["22222222222A": key, "22222222222B": key]
        let opened = DeviceParcelFiles.opened(Data("not a list".utf8), keys: keys)
        XCTAssertTrue(opened.parcels.isEmpty)
        XCTAssertEqual(opened.keys, keys)
        XCTAssertEqual(DeviceParcelFiles.opened(Data("{}".utf8), keys: keys).keys, keys)
        XCTAssertEqual(DeviceParcelFiles.opened(nil, keys: keys).keys, [:], "No file, no parcels to read again")

        let storage = Memory()
        storage.keys = opened.keys
        let calls = Calls()
        let answers = ["22222222222A": answer("22222222222A", first), "22222222222B": answer("22222222222B", second, number: "TESTPARCEL999")]
        let device = DeviceParcels(client: client(calls, read: { answers[$0] }), storage: storage)
        XCTAssertTrue(device.isEmpty)

        try await device.refresh()

        XCTAssertEqual(Set(calls.all), ["read 22222222222A k", "read 22222222222B k"])
        XCTAssertEqual(Set(device.list().map(\.id)), [first, second])
        XCTAssertEqual(device.list().map(\.label), ["", ""], "The names lived only in the list")
        XCTAssertEqual(Set(device.claims), [ClaimParcelLink(id: "22222222222A", key: key), ClaimParcelLink(id: "22222222222B", key: key)])
        XCTAssertEqual(Set(storage.parcels.map(\.linkID)), ["22222222222A", "22222222222B"])
        XCTAssertEqual(storage.keys, keys)
        try await device.refresh()
        XCTAssertEqual(calls.all.count, 2, "Back on the list, they are fresh")
    }

    func testAnEntryWrittenBeforeAFieldWasRequiredIsReadAgainWithItsKey() async throws {
        let kept = UUID(), upgraded = UUID()
        let parcels = [
            DeviceParcel(linkID: "22222222222A", label: "Lamp", archivedAt: nil, parcel: Parcel(shared: package(kept)), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222B", label: "Books", archivedAt: nil, parcel: Parcel(shared: package(upgraded, number: "TESTPARCEL999")), checkedAt: Date()),
        ]
        let keys = ["22222222222A": key, "22222222222B": key]
        // An older build wrote no `notificationsMuted`, which this one requires.
        let older = try file(parcels) { rows in
            var parcel = rows[1]["parcel"] as? [String: Any]
            parcel?.removeValue(forKey: "notificationsMuted")
            rows[1]["parcel"] = parcel
        }

        let opened = DeviceParcelFiles.opened(older, keys: keys)

        XCTAssertEqual(opened.parcels.map(\.linkID), ["22222222222A"])
        let storage = Memory()
        storage.parcels = opened.parcels
        storage.keys = opened.keys
        let calls = Calls()
        let shown = answer("22222222222B", upgraded, number: "TESTPARCEL999")
        let device = DeviceParcels(client: client(calls, read: { $0 == "22222222222B" ? shown : nil }), storage: storage)
        try await device.refresh()
        XCTAssertEqual(calls.all, ["read 22222222222B k"])
        XCTAssertEqual(device.list().map(\.id), [kept, upgraded])
        XCTAssertEqual(device.list().map(\.label), ["Lamp", ""])
        XCTAssertEqual(storage.keys, keys)
    }

    func testAKeyWhoseLinkIsGoneLetsGoWithoutForgettingAnything() async throws {
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        let calls = Calls()
        // Out of reach, the keys wait for the next refresh.
        let offline = DeviceParcels(client: client(calls, read: { _ in throw URLError(.notConnectedToInternet) }), storage: storage)
        await XCTAssertThrowsErrorAsync(try await offline.refresh())
        XCTAssertEqual(storage.keys.count, 2)

        // Gone, or no longer the key's to own: the key lets go, and the link is left as it is.
        let notOwned = PublicParcelResponse(link: reader("22222222222B"), package: package(UUID()))
        let device = DeviceParcels(client: client(calls, read: { $0 == "22222222222B" ? notOwned : nil }), storage: storage)
        try await device.refresh()
        XCTAssertTrue(device.isEmpty)
        XCTAssertEqual(storage.keys, [:])
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("forget") }, [])
        XCTAssertEqual(calls.all.count, 3)
    }

    func testAParcelForgottenOfflineIsForgottenOnTheServiceLaterAndDoesNotComeBack() async throws {
        let id = UUID()
        let saved = DeviceParcel(linkID: "22222222222A", label: "Lamp", archivedAt: nil, parcel: Parcel(shared: package(id)), checkedAt: .distantPast)
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [saved]
        let calls = Calls()
        let shown = answer("22222222222A", id)
        var offline = client(calls, read: { _ in shown })
        offline.forget = { linkID, _ in calls.add("forget \(linkID)"); throw URLError(.notConnectedToInternet) }
        let device = DeviceParcels(client: offline, storage: storage)

        await device.forget(id: id)

        XCTAssertTrue(device.isEmpty, "It leaves the list at once")
        XCTAssertEqual(storage.keys, [:])
        XCTAssertEqual(storage.forgetting, ["22222222222A": key])
        try await device.refresh(all: true)
        XCTAssertEqual(calls.all, ["forget 22222222222A", "forget 22222222222A"], "Told again, never read back")
        XCTAssertTrue(device.isEmpty)

        // After a restart, with the service in reach, it is forgotten for good.
        let relaunched = DeviceParcels(client: client(calls, read: { _ in shown }), storage: storage)
        XCTAssertTrue(relaunched.isEmpty)
        try await relaunched.refresh(all: true)
        try await relaunched.refresh(all: true)
        XCTAssertEqual(Array(calls.all.dropFirst(2)), ["forget 22222222222A"])
        XCTAssertTrue(relaunched.isEmpty)
        XCTAssertEqual(storage.forgetting, [:])
        XCTAssertTrue(storage.parcels.isEmpty)

        // A list saved before the forget was leaves the parcel out all the same.
        let early = Memory()
        early.parcels = [saved]
        early.keys = ["22222222222A": key]
        early.forgetting = ["22222222222A": key]
        let earlyCalls = Calls()
        let reopened = DeviceParcels(client: client(earlyCalls, read: { _ in shown }), storage: early)
        XCTAssertTrue(reopened.isEmpty)
        try await reopened.refresh(all: true)
        XCTAssertEqual(earlyCalls.all, ["forget 22222222222A"])
        XCTAssertEqual(early.keys, [:])
    }

    func testFailedForgetQueueWriteKeepsActiveKeyUntilRetry() async throws {
        let storage = Memory()
        let id = UUID(), linkID = "22222222222A"
        var offline = client(Calls())
        offline.forget = { _, _ in throw URLError(.notConnectedToInternet) }
        let device = DeviceParcels(client: offline, storage: storage)
        _ = try device.follow(answer(linkID, id), key: key, label: nil)
        storage.failQueueWrite = true

        await device.forget(id: id)

        XCTAssertTrue(storage.forgetting.isEmpty)
        XCTAssertEqual(storage.keys, [linkID: key])
        XCTAssertEqual(storage.unqueued, [linkID])
        let restarted = DeviceParcels(client: offline, storage: storage)
        XCTAssertTrue(restarted.isEmpty)
        storage.failQueueWrite = false
        try await restarted.refresh()
        XCTAssertTrue(storage.unqueued.isEmpty)
        XCTAssertEqual(storage.forgetting, [linkID: key])
        XCTAssertTrue(storage.keys.isEmpty)

        let calls = Calls()
        let reopened = DeviceParcels(client: client(calls), storage: storage)
        await reopened.tellForgotten()
        XCTAssertEqual(calls.all, ["forget \(linkID)"])
        XCTAssertTrue(storage.forgetting.isEmpty)
    }

    func testAuthenticatedFollowCancelsUnqueuedForgetAfterRestart() async throws {
        let storage = Memory()
        let id = UUID(), linkID = "22222222222A"
        let owner = answer(linkID, id)
        let device = DeviceParcels(client: nil, storage: storage)
        _ = try device.follow(owner, key: key, label: nil)
        storage.failQueueWrite = true
        await device.forget(id: id)

        let reopened = DeviceParcels(client: nil, storage: storage)
        _ = try reopened.follow(owner, key: key, label: nil)
        let calls = Calls()
        let restored = DeviceParcels(client: client(calls), storage: storage)
        await restored.tellForgotten()

        XCTAssertTrue(calls.all.isEmpty)
        XCTAssertEqual(restored.list().map(\.id), [id])
        XCTAssertEqual(storage.keys, [linkID: key])
        XCTAssertTrue(storage.unqueued.isEmpty)
    }

    func testViewerFollowKeepsRevocationUntilOwnershipIsRestored() async throws {
        let id = UUID(), linkID = "22222222222A"
        let shown = PublicParcelResponse(link: reader(linkID), package: package(id))
        for restoreOwner in [false, true] {
            let storage = Memory()
            storage.forgetting = [linkID: key]
            let calls = Calls()
            let device = DeviceParcels(client: client(calls), storage: storage)
            _ = try device.follow(shown, key: nil, label: "Lamp")
            XCTAssertEqual(storage.forgetting, [linkID: key])
            let reopened = DeviceParcels(client: client(calls), storage: storage)
            XCTAssertEqual(reopened.viewerLink(id: id), linkID)
            if restoreOwner {
                XCTAssertFalse(try reopened.follow(answer(linkID, id), key: key, label: nil).added)
                XCTAssertEqual(storage.keys, [linkID: key])
            }
            await reopened.tellForgotten()
            XCTAssertEqual(calls.all, restoreOwner ? [] : ["forget \(linkID)"])
            XCTAssertTrue(storage.forgetting.isEmpty)
        }
    }

    func testALinkFollowedAgainBeforeTheServiceForgotItStays() async throws {
        let id = UUID()
        let storage = Memory()
        storage.forgetting = ["22222222222A": key]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: storage)

        _ = try device.follow(answer("22222222222A", id), key: key, label: "Lamp")
        try await device.refresh()

        XCTAssertEqual(storage.forgetting, [:])
        XCTAssertEqual(calls.all, [])
        XCTAssertEqual(device.list().map(\.id), [id])
    }

    func testALinkFollowedAgainWhileTheServiceIsToldOfAnotherStays() async throws {
        let storage = Memory()
        storage.forgetting = ["22222222222A": key, "22222222222B": key]
        let calls = Calls()
        let gate = AlertGate()
        var gated = client(calls)
        gated.forget = { linkID, _ in
            calls.add("forget \(linkID)")
            await gate.pass("forget")
        }
        let device = DeviceParcels(client: gated, storage: storage)

        let refreshing = Task { try await device.refresh() }
        await gate.arrived("forget")
        let told = try XCTUnwrap(calls.all.first?.split(separator: " ").last.map(String.init))
        let other = told == "22222222222A" ? "22222222222B" : "22222222222A"
        _ = try device.follow(answer(other, UUID()), key: key, label: "Lamp")
        await gate.release("forget")
        try await refreshing.value

        XCTAssertEqual(calls.all.filter { $0.hasPrefix("forget") }, ["forget \(told)"], "The link followed again is not forgotten at the service")
        XCTAssertEqual(storage.forgetting, [:])
        XCTAssertEqual(device.list().count, 1)
    }

    func testForgettingEveryParcelForgetsTheOnesStillToBeReadAgain() async {
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: storage)
        XCTAssertTrue(device.isEmpty)
        XCTAssertEqual(device.unlisted, 1, "Nothing listed, one parcel to forget")

        await device.forgetAll()

        XCTAssertEqual(calls.all, ["forget 22222222222A"])
        XCTAssertEqual(device.unlisted, 0)
        XCTAssertEqual(storage.keys, [:])
        XCTAssertEqual(storage.forgetting, [:])
    }

    /// Signed out, the poll can come round while Forget all turns a parcel's notifications off: it no longer reads
    /// again the parcel whose saved copy was lost, so nothing is left, listed or with its key, after Forget all.
    func testForgetAllLeavesNothingWhenARefreshComesRoundMeanwhile() async throws {
        let storage = Memory()
        var listed = DeviceParcel(linkID: "22222222222A", label: "Lamp", archivedAt: nil,
                                  parcel: Parcel(shared: package(UUID())), checkedAt: Date())
        listed.alertToken = "token-1"
        storage.parcels = [listed]
        storage.keys = ["22222222222A": key, "22222222222C": key]
        let lost = PublicParcelResponse(link: link("22222222222C"), package: package(UUID()))
        let calls = Calls()
        let gate = AlertGate()
        var gated = client(calls, read: { linkID in linkID == "22222222222C" ? lost : nil })
        gated.removeAlert = { linkID, request in
            calls.add("unalert \(linkID) \(request.token)")
            await gate.pass(request.token)
        }
        let device = DeviceParcels(client: gated, storage: storage)

        let forgetting = Task { await device.forgetAll() }
        await gate.arrived("token-1")
        try await device.refresh()
        await gate.release("token-1")
        await forgetting.value

        XCTAssertEqual(device.list().map(\.id), [], "The lost parcel read again by the refresh is still listed")
        XCTAssertEqual(storage.keys, [:], "A key stays on the iPhone after Forget all")
        XCTAssertEqual(storage.forgetting, [:])
        XCTAssertFalse(calls.all.contains("read 22222222222C k"), "The refresh read the lost parcel again")
    }

    /// Signed out, Settings offers Forget all for parcels kept by their key alone, and its question counts them.
    func testSignedOutForgetAllCountsTheParcelsStillToBeReadAgain() async {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: storage)
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device)
        session.showWelcome()

        XCTAssertTrue(store.parcels.isEmpty)
        XCTAssertEqual(store.unlistedDeviceParcels, 2)

        await store.forgetDeviceParcels()

        XCTAssertEqual(Set(calls.all), ["forget 22222222222A", "forget 22222222222B"])
        XCTAssertEqual(store.unlistedDeviceParcels, 0)
    }

    /// Signed out with orders alone, Settings offers Forget all for them, as the web's list does, and its question counts them.
    func testSignedOutForgetAllCountsTheOrdersKeptHere() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: client(Calls()), storage: storage), deviceOrders: DeviceOrders(defaults: defaults),
                                deviceNotifications: quietNotifications())
        XCTAssertEqual(store.forgottenByForgetAll, 0, "Nobody is a guest yet")
        session.showWelcome()
        XCTAssertEqual(store.forgottenByForgetAll, 1)
        try await store.keepOrder(label: "Rain jacket")
        try await store.keepOrder(label: "Tent")
        XCTAssertTrue(store.parcels.isEmpty)
        XCTAssertEqual(store.forgottenByForgetAll, 3)

        await store.forgetDeviceParcels()

        XCTAssertEqual(store.forgottenByForgetAll, 0)
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), [])
    }

    func testARoundEndingLeavesAnotherUnderWayMarked() async throws {
        let calls = Calls()
        let gate = AlertGate()
        var held = client(calls, lookup: PublicLookupResponse(link: link("22222222222A"), key: key, package: package(UUID())))
        held.setAlert = { linkID, _, request in
            calls.add("alert \(linkID) \(request.token)")
            await gate.pass(request.token)
            return .on
        }
        let device = DeviceParcels(client: held, storage: Memory())
        _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl))
        let first = Task { await device.registerAlerts(token: "old-token", locale: .en) }
        await gate.arrived("old-token")
        let second = Task { await device.registerAlerts(token: "new-token", locale: .en) }
        await gate.arrived("new-token")
        await gate.release("old-token")
        await first.value
        // The second round is still under way: the same round does not start again beside it.
        await device.registerAlerts(token: "new-token", locale: .en)
        await gate.release("new-token")
        await second.value
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("alert") }, ["alert 22222222222A old-token", "alert 22222222222A new-token"])
    }

    func testAHandedOverKeyMakesTheParcelThisIPhonesOwn() async throws {
        let id = UUID()
        let storage = Memory()
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: storage)
        _ = try device.follow(PublicParcelResponse(link: reader("33333333333A"), package: package(id)), key: nil, label: nil)

        // A key the service does not own the link with, or that is no key at all, changes nothing.
        XCTAssertFalse(try device.follow(PublicParcelResponse(link: reader("33333333333A"), package: package(id)), key: key, label: nil).added)
        XCTAssertFalse(try device.follow(PublicParcelResponse(link: link("33333333333A"), package: package(id)), key: "short", label: nil).added)
        XCTAssertTrue(storage.keys.isEmpty)
        XCTAssertTrue(device.isViewer(linkID: "33333333333A"))

        let owned = try device.follow(PublicParcelResponse(link: link("33333333333A"), package: package(id)), key: key, label: nil)
        XCTAssertEqual(owned.id, id)
        XCTAssertFalse(owned.added)
        XCTAssertEqual(storage.keys, ["33333333333A": key])
        XCTAssertFalse(device.isViewer(linkID: "33333333333A"))
        XCTAssertNil(device.viewerLink(id: id))
        XCTAssertEqual(device.claims, [ClaimParcelLink(id: "33333333333A", key: key)])

        // A key handed over for a parcel not here yet makes it this iPhone's own from the start.
        let other = UUID()
        XCTAssertTrue(try device.follow(PublicParcelResponse(link: link("22222222222B"), package: package(other, number: "TESTPARCEL999")), key: key, label: "Lamp").added)
        XCTAssertEqual(storage.keys["22222222222B"], key)
        await device.forget(id: other)
        XCTAssertEqual(calls.all, ["forget 22222222222B"])
    }

    // MARK: - Notifications

    func testNotificationsAreAskedForOnceForEveryParcelOnItsWayWithTheKeyOnlyForThisIPhonesOwn() async throws {
        let mine = UUID(), theirs = UUID(), arrived = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222C": key]
        var followed = DeviceParcel(linkID: "33333333333B", label: "", archivedAt: nil, parcel: Parcel(shared: package(theirs, stage: .registered)), checkedAt: Date())
        followed.viewer = true
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(mine)), checkedAt: Date()),
            followed,
            DeviceParcel(linkID: "22222222222C", label: "", archivedAt: nil, parcel: Parcel(shared: package(arrived, stage: .delivered)), checkedAt: Date()),
        ]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: storage)
        XCTAssertTrue(device.hasParcelsOnTheirWay)

        await device.registerAlerts(token: "token1", locale: .fr, environment: .development)
        // Every scan while nothing has moved yet, the steps that matter after; nothing for a parcel that arrived.
        XCTAssertEqual(calls.all, ["alert 22222222222A k important token1 fr development", "alert 33333333333B - all token1 fr development"])
        XCTAssertEqual(storage.parcels.map(\.alertToken), ["token1", "token1", nil])
        XCTAssertEqual(storage.parcels.map(\.alertPreset), [.important, .all, nil])

        await device.registerAlerts(token: "token1", locale: .fr, environment: .development)
        XCTAssertEqual(calls.all.count, 2, "Asked once a launch")

        // A new token takes the old one's place, and the preset first chosen stays.
        await device.registerAlerts(token: "token2", locale: .fr, environment: .development)
        XCTAssertEqual(Array(calls.all.dropFirst(2)), [
            "alert 22222222222A k important token2 fr development", "unalert 22222222222A token1",
            "alert 33333333333B - all token2 fr development", "unalert 33333333333B token1",
        ])
        // Another language asks again.
        await device.registerAlerts(token: "token2", locale: .de, environment: .development)
        XCTAssertEqual(calls.all.count, 8)

        // A launch asks again, in case the service lost them.
        let relaunched = DeviceParcels(client: client(calls), storage: storage)
        await relaunched.registerAlerts(token: "token2", locale: .de, environment: .development)
        XCTAssertEqual(calls.all.count, 10)
        XCTAssertFalse(calls.all.contains("unalert 22222222222A token2"))

        // Forgetting a parcel, or letting an account take it over, stops its notifications here.
        await relaunched.forget(id: theirs)
        XCTAssertEqual(calls.all.last, "unalert 33333333333B token2")
        relaunched.release(["22222222222A"])
        for _ in 0..<50 where calls.all.last != "unalert 22222222222A token2" { await Task.yield() }
        XCTAssertEqual(calls.all.last, "unalert 22222222222A token2")
    }

    func testAHeldReturnIsSignedUpForNotificationsAsAParcelOnItsWay() async throws {
        let held = UUID(), returned = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        // The carrier still scans the return on its way back: the server keeps checking it and sends its scans.
        var heldReturn = package(held, stage: .returned)
        heldReturn.carrierData.returnHeld = true
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: heldReturn), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222B", label: "", archivedAt: nil, parcel: Parcel(shared: package(returned, stage: .returned)), checkedAt: Date()),
        ]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: storage)
        XCTAssertTrue(device.hasParcelsOnTheirWay)

        await device.registerAlerts(token: "token1", locale: .fr, environment: .development)
        XCTAssertEqual(calls.all, ["alert 22222222222A k important token1 fr development"])
        XCTAssertEqual(storage.parcels.map(\.alertToken), ["token1", nil])
    }

    func testADeliveryOnlyATrackingServiceReportedIsSignedUpForNotificationsUntilItsCheckEnds() async throws {
        let unconfirmed = UUID(), lapsed = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        // The server checks it daily a while, in case the carrier disputes the delivery, and tells what it finds.
        var said = package(unconfirmed, stage: .delivered)
        said.carrierData.unconfirmedDeliveryUntil = "2999-01-01T00:00:00Z"
        var over = package(lapsed, stage: .delivered)
        over.carrierData.unconfirmedDeliveryUntil = "2000-01-01T00:00:00Z"
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: said), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222B", label: "", archivedAt: nil, parcel: Parcel(shared: over), checkedAt: Date()),
        ]
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: storage)
        XCTAssertTrue(device.hasParcelsOnTheirWay)

        await device.registerAlerts(token: "token1", locale: .fr, environment: .development)
        XCTAssertEqual(calls.all, ["alert 22222222222A k important token1 fr development"])
        XCTAssertEqual(storage.parcels.map(\.alertToken), ["token1", nil])
    }

    func testSomeoneElsesParcelLeavesTheListAtOnceAndItsNotificationsStopWhenTheServiceCanBeTold() async throws {
        let id = UUID()
        let storage = Memory()
        let calls = Calls()
        let shown = PublicParcelResponse(link: reader("33333333333B"), package: package(id))
        let offline = DeviceParcels(client: client(calls, unalert: { _ in throw DeliveryAPIError.serviceFailed(503) }), storage: storage)
        _ = try offline.follow(shown, key: nil, label: "Books for Ana")
        await offline.registerAlerts(token: "token1", locale: .fr, environment: .development)

        // The service can't turn its notifications off yet: the parcel leaves the list all the same,
        // an account can't take it over, and each refresh asks again.
        await offline.forget(id: id)
        XCTAssertTrue(offline.list().isEmpty)
        XCTAssertEqual(offline.claims, [])
        XCTAssertNil(offline.parcelID(linkID: "33333333333B"))
        XCTAssertFalse(offline.hasParcelsOnTheirWay)
        try await offline.refresh(all: true)
        // Followed again meanwhile, it keeps the notifications it still has, and forgetting it asks again.
        XCTAssertTrue(try offline.follow(shown, key: nil, label: "Books for Ana").added)
        await offline.forget(id: id)
        XCTAssertEqual(calls.all, ["alert 33333333333B - important token1 fr development",
                                   "unalert 33333333333B token1", "unalert 33333333333B token1", "unalert 33333333333B token1"])

        // After a restart it is still gone, and the next refresh turns them off for good.
        let relaunched = DeviceParcels(client: client(calls), storage: storage)
        XCTAssertTrue(relaunched.list().isEmpty)
        try await relaunched.refresh()
        try await relaunched.refresh()
        XCTAssertEqual(calls.all.count, 5)
        XCTAssertEqual(calls.all.last, "unalert 33333333333B token1")
        XCTAssertTrue(storage.parcels.isEmpty)
    }

    /// The launch's round works from the parcels listed when it began. Someone else's parcel forgotten before the round
    /// reaches it isn't signed up; one forgotten while it is being signed up is turned off again, and when the service
    /// can't be told, a refresh tells it.
    func testAParcelForgottenDuringTheRoundHearsNothingMore() async throws {
        let first = UUID(), second = UUID()
        let storage = Memory()
        storage.parcels = [(first, "33333333333A"), (second, "33333333333B")].map { id, linkID in
            var entry = DeviceParcel(linkID: linkID, label: "", archivedAt: nil,
                                     parcel: Parcel(shared: package(id, number: "TESTPARCEL\(linkID.suffix(1))")), checkedAt: Date())
            entry.viewer = true
            return entry
        }
        let calls = Calls()
        let gate = AlertGate()
        var gated = client(calls, unalert: { _ in throw DeliveryAPIError.serviceFailed(503) })
        gated.setAlert = { linkID, _, request in
            calls.add("alert \(linkID) \(request.token)")
            if linkID == "33333333333A" { await gate.pass(linkID) }
            return .on
        }
        let device = DeviceParcels(client: gated, storage: storage)
        let round = Task { await device.registerAlerts(token: "token1", locale: .en) }
        await gate.arrived("33333333333A")
        // Both leave the list while the service is asked about the first; neither had notifications yet.
        await device.forget(id: second)
        await device.forget(id: first)
        await gate.release("33333333333A")
        await round.value
        XCTAssertEqual(calls.all, ["alert 33333333333A token1", "unalert 33333333333A token1"])
        XCTAssertTrue(device.list().isEmpty)

        let relaunched = DeviceParcels(client: client(calls), storage: storage)
        XCTAssertTrue(relaunched.list().isEmpty)
        try await relaunched.refresh()
        XCTAssertEqual(calls.all.last, "unalert 33333333333A token1")
        XCTAssertTrue(storage.parcels.isEmpty)
    }

    /// The owner's link taking a reader link's place while the round signs the reader link up: the reader link's
    /// notifications stop, so each scan doesn't arrive twice.
    func testAReaderLinkReplacedByTheOwnersDuringTheRoundHearsNothingMore() async throws {
        let id = UUID()
        let calls = Calls()
        let gate = AlertGate()
        var gated = client(calls)
        gated.setAlert = { linkID, _, request in
            calls.add("alert \(linkID) \(request.token)")
            await gate.pass(linkID)
            return .on
        }
        let device = DeviceParcels(client: gated, storage: Memory())
        _ = try device.follow(PublicParcelResponse(link: reader("33333333333A"), package: package(id)), key: nil, label: nil)
        let round = Task { await device.registerAlerts(token: "token1", locale: .en) }
        await gate.arrived("33333333333A")
        _ = try device.follow(PublicParcelResponse(link: link("22222222222A"), package: package(id)), key: key, label: nil)
        await gate.release("33333333333A")
        await round.value
        XCTAssertEqual(calls.all, ["alert 33333333333A token1", "unalert 33333333333A token1"])
    }

    /// The service words a parcel's notifications in the device's time zone, which each round sends: another zone asks again.
    func testNotificationRequestsCarryTheDeviceTimeZone() async throws {
        let calls = Calls()
        var zoned = client(calls)
        zoned.setAlert = { linkID, _, request in
            calls.add("alert \(linkID) \(request.timezone ?? "-")")
            return .on
        }
        let device = DeviceParcels(client: zoned, storage: Memory())
        _ = try device.follow(PublicParcelResponse(link: reader("33333333333A"), package: package(UUID())), key: nil, label: nil)
        await device.registerAlerts(token: "token1", locale: .en, environment: .development)
        await device.registerAlerts(token: "token1", locale: .en, environment: .development, timeZone: "Pacific/Chatham")
        await device.registerAlerts(token: "token1", locale: .en, environment: .development, timeZone: "Pacific/Chatham")
        XCTAssertEqual(calls.all, ["alert 33333333333A \(TimeZone.current.identifier)", "alert 33333333333A Pacific/Chatham"])
    }

    /// Forgotten and followed again in the same run, a parcel is signed up again.
    func testAParcelFollowedAgainAfterBeingForgottenIsSignedUpAgain() async throws {
        let id = UUID()
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: Memory())
        let shown = PublicParcelResponse(link: reader("33333333333A"), package: package(id))
        _ = try device.follow(shown, key: nil, label: nil)
        await device.registerAlerts(token: "token1", locale: .en, environment: .development)
        await device.forget(id: id)
        _ = try device.follow(shown, key: nil, label: nil)
        await device.registerAlerts(token: "token1", locale: .en, environment: .development)
        XCTAssertEqual(calls.all, ["alert 33333333333A - important token1 en development", "unalert 33333333333A token1",
                                   "alert 33333333333A - important token1 en development"])
    }

    func testARoundOfNotificationRequestsEndsQuietlyWhenTheServiceWantsAPause() async {
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID())), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222B", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID(), number: "TESTPARCEL999")), checkedAt: Date()),
        ]
        let calls = Calls()
        let off = DeviceParcels(client: client(calls, alert: { _ in .unavailable }), storage: storage)
        await off.registerAlerts(token: "token1", locale: .en)
        XCTAssertEqual(calls.all.count, 1, "A server without notifications for iPhones is asked once")
        let busy = DeviceParcels(client: client(calls, alert: { _ in throw DeliveryAPIError.rateLimited(60) }), storage: storage)
        await busy.registerAlerts(token: "token1", locale: .en)
        XCTAssertEqual(calls.all.count, 2)
        XCTAssertEqual(storage.parcels.compactMap(\.alertToken), [])

        // A link with no room, or no longer shared, is left alone until the next launch.
        let full = DeviceParcels(client: client(calls, alert: { $0 == "22222222222A" ? .full : .stopped }), storage: storage)
        await full.registerAlerts(token: "token1", locale: .en)
        await full.registerAlerts(token: "token1", locale: .en)
        XCTAssertEqual(calls.all.count, 4)
        XCTAssertEqual(storage.parcels.compactMap(\.alertToken), [])
    }

    /// A round cut short by an outage or a pause is tried again: a minute later, then twice as long each time it
    /// fails again, never before a pause the service asked for runs out, and the parcels it signed up aren't asked again.
    func testARoundCutShortIsTriedAgainLater() async {
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID())), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222B", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID(), number: "TESTPARCEL999")), checkedAt: Date()),
        ]
        let calls = Calls()
        let start = Date(timeIntervalSince1970: 1_800_000_000)
        var now = start
        let device = DeviceParcels(client: client(calls, alert: { linkID in
            switch calls.all.count {
            case 2: return .unavailable
            case 3: throw DeliveryAPIError.serviceFailed(502)
            case 4: throw DeliveryAPIError.rateLimited(600)
            default: return .on
            }
        }), storage: storage, now: { now })
        func asked() -> [String] { calls.all.map { String($0.split(separator: " ")[1]) } }

        await device.registerAlerts(token: "token1", locale: .en)
        XCTAssertEqual(asked(), ["22222222222A", "22222222222B"])
        for (seconds, expected) in [(59.0, 2), (60, 3), (179, 3), (180, 4), (779, 4), (780, 5), (10_000, 5)] {
            now = start.addingTimeInterval(seconds)
            await device.retryAlerts()
            XCTAssertEqual(calls.all.count, expected, "\(seconds) s after the first round")
        }
        XCTAssertEqual(asked(), ["22222222222A", "22222222222B", "22222222222B", "22222222222B", "22222222222B"])
        XCTAssertEqual(storage.parcels.compactMap(\.alertToken), ["token1", "token1"])
    }

    /// More parcels than a round asks for: the rest are asked for as soon as the list refreshes, as on Android, rather
    /// than at the next launch.
    func testParcelsBeyondOneRoundAreAskedForAtTheNextRefresh() async {
        let symbols = Array("23456789ABCDEFGHJKLMNPQRSTUVWXYZ")
        let links = (0..<(DeviceParcels.alertsPerRound + 2)).map { "2222222222A" + String(symbols[$0]) }
        let storage = Memory()
        storage.keys = Dictionary(uniqueKeysWithValues: links.map { ($0, key) })
        storage.parcels = links.enumerated().map { index, link in
            DeviceParcel(linkID: link, label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID(), number: "TESTPARCEL\(100 + index)")),
                         checkedAt: Date())
        }
        let calls = Calls()
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let device = DeviceParcels(client: client(calls), storage: storage, now: { now })

        await device.registerAlerts(token: "token1", locale: .en)
        XCTAssertEqual(calls.all.count, DeviceParcels.alertsPerRound)
        XCTAssertEqual(device.alertsRetryAt, now)
        await device.retryAlerts()
        XCTAssertEqual(calls.all.count, links.count)
        XCTAssertNil(device.alertsRetryAt)
        await device.retryAlerts()
        XCTAssertEqual(calls.all.count, links.count, "Once every parcel was asked for, nothing is asked again")
        XCTAssertEqual(storage.parcels.compactMap(\.alertToken).count, links.count)
    }

    /// A parcel followed while a round asks for another's notifications, whose own round found that one under way, is
    /// asked for at the next refresh, as on Android, rather than at the next launch.
    func testAParcelFollowedDuringARoundIsAskedForAtTheNextRefresh() async throws {
        let calls = Calls()
        let gate = AlertGate()
        var gated = client(calls)
        gated.setAlert = { linkID, _, request in
            calls.add("alert \(linkID) \(request.token)")
            if linkID == "33333333333A" { await gate.pass(linkID) }
            return .on
        }
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let device = DeviceParcels(client: gated, storage: Memory(), now: { now })
        _ = try device.follow(PublicParcelResponse(link: reader("33333333333A"), package: package(UUID())), key: nil, label: nil)
        let round = Task { await device.registerAlerts(token: "token1", locale: .en) }
        await gate.arrived("33333333333A")
        _ = try device.follow(PublicParcelResponse(link: reader("33333333333B"), package: package(UUID(), number: "TESTPARCEL999")),
                              key: nil, label: nil)
        await device.registerAlerts(token: "token1", locale: .en)
        await gate.release("33333333333A")
        await round.value
        XCTAssertEqual(calls.all, ["alert 33333333333A token1"])
        XCTAssertEqual(device.alertsRetryAt, now)
        await device.retryAlerts()
        XCTAssertEqual(calls.all, ["alert 33333333333A token1", "alert 33333333333B token1"])
        XCTAssertNil(device.alertsRetryAt)
    }

    /// The guest list's refresh is what tries a round cut short again.
    func testTheGuestListsRefreshTriesNotificationsAgainAfterAnOutage() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let shown = PublicParcelResponse(link: reader("33333333333A"), package: package(UUID(), stage: .registered))
        let calls = Calls()
        var now = Date()
        let device = DeviceParcels(client: client(calls, read: { _ in shown }, alert: { _ in
            calls.all.count { $0.hasPrefix("alert") } == 1 ? .unavailable : .on
        }), storage: Memory(), now: { now })
        let notifications = DeviceNotificationAccess(status: { .authorized }, request: {}, register: {}, token: { "token1" })
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: notifications)
        func alerts() -> Int { calls.all.count { $0.hasPrefix("alert") } }

        _ = try await store.follow(ParcelLinkRoute(id: "33333333333A", name: "Books"), shown)
        for _ in 0..<200 where device.alertsRetryAt == nil { await Task.yield() }
        XCTAssertEqual(alerts(), 1)
        XCTAssertEqual(device.alertsRetryAt, now.addingTimeInterval(DeviceParcels.alertRetryFirst))
        await store.load()
        XCTAssertEqual(alerts(), 1, "Not before its time")
        now = now.addingTimeInterval(DeviceParcels.alertRetryFirst)
        await store.load()
        XCTAssertEqual(alerts(), 2)
        await store.load()
        XCTAssertEqual(alerts(), 2, "Once it went through, nothing is asked again")
        XCTAssertNil(device.alertsRetryAt)
    }

    /// The token an account signed out of here left on the service: without an account, the device takes it off before
    /// it registers with Apple again, so that account's notifications don't come in. The notifications of the parcels
    /// followed here wait with it while the service can't be told, and are left alone by the removal.
    func testATokenAnAccountLeftIsTakenOffBeforeAGuestsDeviceRegistersAgain() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var status = 503
        nonisolated(unsafe) var removals: [URLRequest] = []
        PostcodeTestURLProtocol.handler = { request in
            guard request.url?.path == "/api/public/push/devices" else { return (404, Data()) }
            removals.append(request)
            return (status, Data(status == 200 ? #"{"ok":true}"#.utf8 : #"{"error":"x"}"#.utf8))
        }
        var configuration = PostcodeTestURLProtocol.configuration
        configuration.storageSuffix = "-left-token.test"
        let pending = NotificationDeviceKeys.revocation + configuration.storageSuffix
        UserDefaults.standard.set("left-token", forKey: pending)
        defer { UserDefaults.standard.removeObject(forKey: pending) }
        let shown = PublicParcelResponse(link: reader("33333333333A"), package: package(UUID(), stage: .registered))
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, read: { _ in shown }, alert: { _ in .on }), storage: Memory())
        var registered = 0
        let notifications = DeviceNotificationAccess(status: { .authorized }, request: {}, register: { registered += 1 }, token: { "token1" })
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: notifications)
        func alerts() -> [String] { calls.all.filter { $0.hasPrefix("alert") || $0.hasPrefix("unalert") } }

        _ = try await store.follow(ParcelLinkRoute(id: "33333333333A", name: "Books"), shown)
        await store.askForDeviceAlerts(language: .en)
        await store.refreshNotificationState()
        status = 403
        await store.refreshNotificationState()
        XCTAssertGreaterThan(removals.count, 1)
        XCTAssertEqual(registered, 0, "Down, or its guard in the way, the service would go on sending the account's notifications")
        XCTAssertEqual(alerts(), [])
        XCTAssertEqual(UserDefaults.standard.string(forKey: pending), "left-token")

        // The service is back: the next return to the app takes the token off, then registers.
        status = 200
        removals = []
        await store.refreshNotificationState()
        XCTAssertEqual(removals.count, 1)
        let removal = try XCTUnwrap(removals.first)
        XCTAssertEqual(removal.httpMethod, "DELETE")
        XCTAssertNil(removal.value(forHTTPHeaderField: "Authorization"))
        let body = try JSONSerialization.jsonObject(with: PostcodeTestURLProtocol.body(of: removal)) as? [String: String]
        XCTAssertEqual(body?["token"], "left-token")
        XCTAssertEqual(registered, 1)
        XCTAssertNil(UserDefaults.standard.string(forKey: pending))
        await store.registerDeviceAlerts(token: "token1", language: .en)
        XCTAssertEqual(alerts().count, 1)
        XCTAssertTrue(device.hasAlertsOn)
        await store.refreshNotificationState()
        XCTAssertEqual(removals.count, 1, "Once off, nothing is left to do")

        // A server from before this has no such answer: the parcels followed here get their notifications, and the
        // token waits for the next account.
        status = 404
        UserDefaults.standard.set("left-token", forKey: pending)
        registered = 0
        await store.refreshNotificationState()
        XCTAssertEqual(registered, 1)
        XCTAssertEqual(UserDefaults.standard.string(forKey: pending), "left-token")
    }

    /// A device waiting to take such a token off tries again once the list hears from the service, the app still open.
    func testAGuestsListHearingFromTheServiceTakesTheTokenAnAccountLeftOff() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var status = 503
        PostcodeTestURLProtocol.handler = { request in
            request.url?.path == "/api/public/push/devices" ? (status, Data(#"{"ok":true}"#.utf8)) : (404, Data())
        }
        var configuration = PostcodeTestURLProtocol.configuration
        configuration.storageSuffix = "-left-token-list.test"
        let pending = NotificationDeviceKeys.revocation + configuration.storageSuffix
        UserDefaults.standard.set("left-token", forKey: pending)
        defer { UserDefaults.standard.removeObject(forKey: pending) }
        let shown = PublicParcelResponse(link: reader("33333333333A"), package: package(UUID(), stage: .registered))
        var now = Date()
        let device = DeviceParcels(client: client(Calls(), read: { _ in shown }, alert: { _ in .on }), storage: Memory(), now: { now })
        var registered = 0
        let notifications = DeviceNotificationAccess(status: { .authorized }, request: {}, register: { registered += 1 }, token: { nil })
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: notifications)
        session.showWelcome()
        _ = try await store.follow(ParcelLinkRoute(id: "33333333333A", name: "Books"), shown)
        await store.refreshNotificationState()
        XCTAssertEqual(registered, 0)

        status = 200
        now = now.addingTimeInterval(24 * 3600)
        await store.load()
        for _ in 0..<500 where registered == 0 { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertGreaterThan(registered, 0)
        XCTAssertNil(UserDefaults.standard.string(forKey: pending))
    }

    /// A server that can't notify the app (`AppConfiguration.appNotifications`) is given no token, and iOS isn't asked.
    func testAServerThatCantNotifyTheAppGetsNoTokenForTheParcelsFollowedHere() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let shown = PublicParcelResponse(link: reader("33333333333A"), package: package(UUID(), stage: .registered))
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, read: { _ in shown }, alert: { _ in .on }), storage: Memory())
        var registered = 0
        let notifications = DeviceNotificationAccess(status: { .authorized }, request: {}, register: { registered += 1 }, token: { "token1" })
        var configuration = PostcodeTestURLProtocol.configuration
        configuration.serverNotifies = false
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: notifications)

        _ = try await store.follow(ParcelLinkRoute(id: "33333333333A", name: "Books"), shown)
        for _ in 0..<200 { await Task.yield() }
        await store.refreshNotificationState()
        await store.registerDeviceAlerts(token: "token1", language: .en)
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("alert") }, [])
        XCTAssertEqual(registered, 0)
        XCTAssertFalse(store.shouldInviteNotifications)
    }

    /// Peek's relay (`PushRelay`) on a server that can't notify the app: turned on, the parcels followed here sign up;
    /// turned off, they are taken off first, and while the server can't be told the relay stays on.
    func testPeeksRelayLetsAServerNotifyTheAppAndTellsItBeforeTurningOff() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        final class Refusing: @unchecked Sendable { var on = false }
        let refusing = Refusing()
        let shown = PublicParcelResponse(link: reader("33333333333A"), package: package(UUID(), stage: .registered))
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, read: { _ in shown }, alert: { _ in .on }, unalert: { _ in
            if refusing.on { throw DeliveryAPIError.serviceFailed(503) }
        }), storage: Memory())
        var registered = 0
        let notifications = DeviceNotificationAccess(status: { .authorized }, request: {}, register: { registered += 1 }, token: { "token1" })
        var configuration = PostcodeTestURLProtocol.configuration
        configuration.storageSuffix = "-relay.test"
        configuration.serverNotifies = false
        configuration.relayKey = "BKey"
        PushRelay.choose(false, for: configuration.storageSuffix)
        defer { PushRelay.choose(false, for: configuration.storageSuffix) }
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceNotifications: notifications)
        func alerts() -> [String] { calls.all.filter { $0.hasPrefix("alert") || $0.hasPrefix("unalert") } }

        _ = try await store.follow(ParcelLinkRoute(id: "33333333333A", name: "Books"), shown)
        for _ in 0..<200 { await Task.yield() }
        XCTAssertFalse(configuration.appNotifications)
        XCTAssertEqual(registered, 0)

        try await store.usePushRelay(true)
        XCTAssertTrue(configuration.appNotifications)
        XCTAssertEqual(configuration.pushRelay?.serverKey, "BKey")
        XCTAssertEqual(registered, 1, "Allowed and on: iOS is asked for the token")
        await store.registerDeviceAlerts(token: "token1", language: .en)
        XCTAssertEqual(alerts().count, 1)
        XCTAssertTrue(device.hasAlertsOn)

        refusing.on = true
        do {
            try await store.usePushRelay(false)
            XCTFail("A server that can't be told keeps sending")
        } catch {}
        XCTAssertEqual(configuration.pushRelay?.isOn, true)
        XCTAssertTrue(device.hasAlertsOn)

        refusing.on = false
        try await store.usePushRelay(false)
        XCTAssertEqual(configuration.pushRelay?.isOn, false, "Off, removals still go through the relay")
        XCTAssertFalse(configuration.appNotifications)
        XCTAssertEqual(alerts().last, "unalert 33333333333A token1")
        XCTAssertFalse(device.hasAlertsOn)
        XCTAssertFalse(store.notificationsEnabledOnDevice)
    }

    /// Leaving the server (`AppStores.switchServer`): the parcels followed here are taken off its notifications first,
    /// and while it can't be told, the app stays on it, signed up again as before.
    func testLeavingAServerStaysWhileItCantBeToldToStopNotifyingTheParcelsFollowedHere() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        final class Refusing: @unchecked Sendable { var on = false }
        let refusing = Refusing()
        let shown = PublicParcelResponse(link: reader("33333333333A"), package: package(UUID(), stage: .registered))
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, read: { _ in shown }, alert: { _ in .on }, unalert: { _ in
            if refusing.on { throw DeliveryAPIError.serviceFailed(503) }
        }), storage: Memory())
        var registered = 0
        let notifications = DeviceNotificationAccess(status: { .authorized }, request: {}, register: { registered += 1 }, token: { "token1" })
        let session = SessionStore(configuration: PostcodeTestURLProtocol.configuration, persistence: PostcodeTestSessionPersistence(),
                                   transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: PostcodeTestURLProtocol.configuration, session: session, localizer: Localizer(),
                                transport: transport, device: device, deviceNotifications: notifications)

        _ = try await store.follow(ParcelLinkRoute(id: "33333333333A", name: "Books"), shown)
        for _ in 0..<200 { await Task.yield() }
        await store.registerDeviceAlerts(token: "token1", language: .en)
        XCTAssertTrue(device.hasAlertsOn)

        refusing.on = true
        registered = 0
        do {
            try await store.leaveServer()
            XCTFail("The server would go on notifying the parcels followed here")
        } catch {}
        XCTAssertTrue(device.hasAlertsOn)
        XCTAssertEqual(registered, 1, "Signed up again as before")

        refusing.on = false
        try await store.leaveServer()
        XCTAssertFalse(device.hasAlertsOn)
        XCTAssertEqual(calls.all.last, "unalert 33333333333A token1")
    }

    /// Leaving the server while it is slow to answer: the read of the list it was asked for, ending once the app is on
    /// another server, leaves the widget to that one.
    func testAServerLeftWhileItAnswersNoLongerFillsTheWidget() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let configuration = PostcodeTestURLProtocol.configuration
        let shown = PublicParcelResponse(link: link("22222222222A"), package: package(UUID()))
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [DeviceParcel(linkID: "22222222222A", label: "Moon lamp", archivedAt: nil,
                                        parcel: Parcel(shared: shown.package), checkedAt: .distantPast)]
        let gate = AlertGate()
        var slow = client(Calls())
        slow.read = { _, _, _ in
            await gate.pass("read")
            return shown
        }
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: slow, storage: storage), deviceNotifications: quietNotifications())
        let widget = try XCTUnwrap(DeliveryWidgetSharedStore(appGroupIdentifier: configuration.appGroupIdentifier, fallbackToStandard: true))
        defer { widget.clearSnapshot() }
        session.showWelcome()
        let reading = Task { await store.load() }
        await gate.arrived("read")

        try await store.leaveServer()
        XCTAssertNil(widget.snapshot)
        await gate.release("read")
        await reading.value
        XCTAssertNil(widget.snapshot, "The widget shows a parcel of the server the app has left")
    }

    /// The switch and the preset on a guest's Notifications page in Settings.
    func testAGuestsSwitchTurnsEveryParcelOffAndBackOnWithThePresetChosen() async throws {
        let defaults = UserDefaults.standard
        let kept = [NotificationDeviceKeys.deviceAlertsOff, NotificationDeviceKeys.deviceAlertPreset, "sdt.notificationInvitationDismissed.v1.device"]
        for key in kept { defaults.removeObject(forKey: key) }
        defer { for key in kept { defaults.removeObject(forKey: key) } }
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let books = PublicParcelResponse(link: reader("33333333333A"), package: package(UUID()))
        let shoes = PublicParcelResponse(link: reader("33333333333B"), package: package(UUID(), number: "TESTPARCEL999"))
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: Memory())
        let notifications = DeviceNotificationAccess(status: { .authorized }, request: {}, register: {}, token: { "token1" })
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let localizer = Localizer()
        let store = ParcelStore(configuration: configuration, session: session, localizer: localizer, transport: transport, device: device,
                                deviceNotifications: notifications)
        let tail = "token1 \(NativePushLocale(localizer.language).rawValue) \(NativePushEnvironment.current.rawValue)"
        func alerts() -> [String] { calls.all.filter { $0.hasPrefix("alert") || $0.hasPrefix("unalert") } }

        _ = try await store.follow(ParcelLinkRoute(id: "33333333333A", name: "Books"), books)
        for _ in 0..<200 where !device.hasAlertsOn { await Task.yield() }
        XCTAssertEqual(alerts(), ["alert 33333333333A - important \(tail)"])
        XCTAssertTrue(store.notificationsEnabledOnDevice, "Allowed and not turned off: on for the parcels here")

        try await store.disableNotifications()
        XCTAssertFalse(store.notificationsEnabledOnDevice)
        XCTAssertTrue(store.deviceAlertsOff)
        XCTAssertEqual(alerts().last, "unalert 33333333333A token1")
        // Off, a parcel followed next asks nothing.
        _ = try await store.follow(ParcelLinkRoute(id: "33333333333B", name: "Shoes"), shoes)
        for _ in 0..<50 { await Task.yield() }
        XCTAssertEqual(alerts().count, 2)

        let welcomed = try await store.enableNotifications(language: localizer.language)
        XCTAssertTrue(welcomed, "No welcome notification goes out without an account, so none failed to")
        XCTAssertTrue(store.notificationsEnabledOnDevice)
        XCTAssertFalse(store.deviceAlertsOff)
        XCTAssertEqual(Array(alerts().suffix(2)), ["alert 33333333333A - important \(tail)", "alert 33333333333B - important \(tail)"])

        await store.saveDeviceAlertPreset(.delivery)
        XCTAssertEqual(store.deviceAlertPreset, .delivery)
        XCTAssertEqual(Array(alerts().suffix(2)), ["alert 33333333333A - delivery \(tail)", "alert 33333333333B - delivery \(tail)"])
    }

    func testAParcelsNotificationsTellEveryScanUntilItsCarrierHasNews() {
        func preset(_ stage: TrackingStage?) -> ParcelAlertPreset { DeviceParcels.alertPreset(for: Parcel(shared: package(UUID(), stage: stage))) }
        XCTAssertEqual(preset(nil), .all)
        XCTAssertEqual(preset(.pending), .all)
        XCTAssertEqual(preset(.registered), .all)
        XCTAssertEqual(preset(.accepted), .important)
        XCTAssertEqual(preset(.inTransit), .important)
    }

    func testFollowingALinkWithoutAnAccountAsksForNotificationsOnce() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let id = UUID()
        let shown = PublicParcelResponse(link: reader("33333333333A"), package: package(id, stage: .registered))
        let calls = Calls()
        let device = DeviceParcels(client: client(calls, read: { _ in shown }), storage: Memory())
        var status = UNAuthorizationStatus.notDetermined
        var asked: [String] = []
        let notifications = DeviceNotificationAccess(
            status: { asked.append("status"); return status },
            request: { asked.append("request"); status = .authorized },
            register: { asked.append("register") },
            token: { "token1" }
        )
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let localizer = Localizer()
        let store = ParcelStore(configuration: configuration, session: session, localizer: localizer, transport: transport, device: device,
                                deviceNotifications: notifications)
        XCTAssertNil(store.followedHere(shown))

        let claim = try await store.follow(ParcelLinkRoute(id: "33333333333A", name: "Books"), shown)

        XCTAssertEqual(claim, .added(id))
        XCTAssertTrue(session.isGuest, "The sign-in screen gives way to the parcels on this iPhone")
        XCTAssertEqual(store.parcels.map(\.label), ["Books"])
        XCTAssertEqual(store.followedHere(shown), id)
        XCTAssertEqual(store.followedHere(linkID: "33333333333A"), id)
        XCTAssertEqual(store.viewerLink(for: try XCTUnwrap(store.parcels.first)), "33333333333A")
        let alert = "alert 33333333333A - all token1 \(NativePushLocale(localizer.language).rawValue) \(NativePushEnvironment.current.rawValue)"
        for _ in 0..<200 where !calls.all.contains(alert) { await Task.yield() }
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("alert") }, [alert])
        XCTAssertEqual(asked, ["status", "request", "status", "register"])
        let again = try await store.follow(ParcelLinkRoute(id: "33333333333A"), shown)
        XCTAssertEqual(again, .already(id))
    }

    /// Two parcels of this iPhone's own, on their way.
    private func twoOwnParcels() -> Memory {
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        storage.parcels = [
            DeviceParcel(linkID: "22222222222A", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID())), checkedAt: Date()),
            DeviceParcel(linkID: "22222222222B", label: "", archivedAt: nil, parcel: Parcel(shared: package(UUID(), number: "TESTPARCEL999")), checkedAt: Date()),
        ]
        return storage
    }

    func testAPresetChosenForEveryParcelAsksAgainForThoseAlreadyOn() async {
        let storage = twoOwnParcels()
        let calls = Calls()
        let device = DeviceParcels(client: client(calls), storage: storage)
        await device.alertsAgain(preset: .delivery)
        XCTAssertEqual(calls.all, [], "Before a first round there is no token to ask on: the round takes the preset")

        await device.registerAlerts(token: "token1", locale: .en, environment: .development)
        await device.alertsAgain(preset: .delivery)
        await device.alertsAgain(preset: .delivery)
        XCTAssertEqual(calls.all, [
            "alert 22222222222A k important token1 en development", "alert 22222222222B k important token1 en development",
            "alert 22222222222A k delivery token1 en development", "alert 22222222222B k delivery token1 en development",
        ])
        XCTAssertEqual(storage.parcels.compactMap(\.alertPreset), [.delivery, .delivery])
        // A new token keeps the choice.
        await device.registerAlerts(token: "token2", locale: .en, environment: .development, preset: .delivery)
        XCTAssertEqual(Array(calls.all.suffix(4)), [
            "alert 22222222222A k delivery token2 en development", "unalert 22222222222A token1",
            "alert 22222222222B k delivery token2 en development", "unalert 22222222222B token1",
        ])
        XCTAssertEqual(storage.parcels.compactMap(\.alertToken), ["token2", "token2"])
    }

    func testTurningEveryParcelOffTellsTheServiceAndNothingSignsThemUpAgainUntilItIsBackOn() async {
        let storage = twoOwnParcels()
        let calls = Calls()
        let failing = Calls()
        let device = DeviceParcels(client: client(calls, unalert: { linkID in
            if linkID == "22222222222A", failing.all.isEmpty {
                failing.add("down")
                throw DeliveryAPIError.serviceFailed(503)
            }
        }), storage: storage)
        await device.registerAlerts(token: "token1", locale: .en, environment: .development)
        XCTAssertTrue(device.hasAlertsOn)

        // The service can't be told about the first link: the call ends there, and its token is kept for the next.
        await device.alertsOff()
        XCTAssertEqual(calls.all.suffix(1), ["unalert 22222222222A token1"])
        XCTAssertEqual(storage.parcels.compactMap(\.alertToken), ["token1", "token1"])
        await device.alertsOff()
        XCTAssertEqual(calls.all.suffix(2), ["unalert 22222222222A token1", "unalert 22222222222B token1"])
        XCTAssertEqual(storage.parcels.compactMap(\.alertToken), [])
        XCTAssertFalse(device.hasAlertsOn)

        let before = calls.all.count
        await device.alertsAgain(preset: .all)
        await device.retryAlerts()
        XCTAssertEqual(calls.all.count, before, "Off, nothing signs a parcel up again")
        await device.registerAlerts(token: "token1", locale: .en, environment: .development)
        XCTAssertEqual(calls.all.suffix(2), ["alert 22222222222A k important token1 en development", "alert 22222222222B k important token1 en development"])
    }

    func testABellTurnsOneParcelOffUntilItIsTurnedOnThereAgain() async throws {
        let storage = twoOwnParcels()
        let calls = Calls()
        let offline = Calls()
        let device = DeviceParcels(client: client(calls, unalert: { _ in
            if offline.all.isEmpty { return }
            throw DeliveryAPIError.serviceFailed(503)
        }), storage: storage)
        let first = try XCTUnwrap(device.list().first?.id)
        await device.registerAlerts(token: "token1", locale: .en, environment: .development)

        let muted = try await device.setMuted(id: first, muted: true)
        XCTAssertTrue(muted.notificationsMuted)
        XCTAssertEqual(device.list().map(\.notificationsMuted), [true, false])
        XCTAssertEqual(calls.all.last, "unalert 22222222222A token1")
        XCTAssertEqual(storage.parcels.map(\.alertToken), [nil, "token1"])

        // A new language asks again for the other parcel only.
        await device.registerAlerts(token: "token1", locale: .fr, environment: .development)
        XCTAssertEqual(calls.all.last, "alert 22222222222B k important token1 fr development")

        let unmuted = try await device.setMuted(id: first, muted: false)
        XCTAssertFalse(unmuted.notificationsMuted)
        XCTAssertEqual(calls.all.last, "alert 22222222222A k important token1 fr development")
        XCTAssertEqual(storage.parcels.map(\.alertToken), ["token1", "token1"])

        // Turned off while the service can't be told: it is told by the next refresh.
        offline.add("down")
        _ = try await device.setMuted(id: first, muted: true)
        XCTAssertEqual(storage.parcels.map(\.alertToken), ["token1", "token1"])
        XCTAssertEqual(storage.parcels.map(\.muted), [true, nil])
        let tries = calls.all.count { $0 == "unalert 22222222222A token1" }
        let back = DeviceParcels(client: client(calls), storage: storage)
        try await back.refresh()
        XCTAssertEqual(calls.all.count { $0 == "unalert 22222222222A token1" }, tries + 1)
        XCTAssertEqual(storage.parcels.map(\.alertToken), [nil, "token1"])
        XCTAssertEqual(back.list().map(\.notificationsMuted), [true, false], "Kept across launches")
    }

    func testTheSampleJourneyAddsOneScanAtATime() {
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let stages = (1...FirstOpenJourney.steps).map { FirstOpenJourney.parcel(step: $0, name: "New sneakers", now: now).currentStage }
        XCTAssertEqual(stages, [.accepted, .inTransit, .inTransit, .outForDelivery, .delivered])
        let first = FirstOpenJourney.parcel(step: 1, name: "New sneakers", now: now)
        let last = FirstOpenJourney.parcel(step: 9, name: "New sneakers", now: now)
        XCTAssertEqual(first.id, last.id, "The same parcel all along, so its map flies rather than starts over")
        XCTAssertEqual(last.trackingEvents.count, FirstOpenJourney.steps)
        XCTAssertEqual(last.stampOrigin, "CN")
    }

    func testTheSampleJourneysAlertsTellTheHoursOnTheReadersClock() {
        let suite = "PeekDeliveryTracker.SampleClock.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        var system = true
        let localizer = Localizer(defaults: defaults, systemUses24HourTime: { system })
        XCTAssertEqual(FirstOpenJourney.ping(step: 4, localizer: localizer), "Out for delivery · today, 13:00–17:00")
        XCTAssertEqual(FirstOpenJourney.ping(step: 5, localizer: localizer), "Delivered · Kiosk im Hauptbahnhof, 18:05")
        system = false
        localizer.systemChanged()
        XCTAssertEqual(FirstOpenJourney.ping(step: 4, localizer: localizer), "Out for delivery · today, 1:00 PM–5:00 PM")
        XCTAssertEqual(FirstOpenJourney.ping(step: 5, localizer: localizer), "Delivered · Kiosk im Hauptbahnhof, 6:05 PM")
    }

    func testTheSampleOpensOnItsWholeStory() {
        let localizer = Localizer()
        let delivered = FirstOpenJourney.delivered(localizer: localizer, now: Date(timeIntervalSince1970: 1_800_000_000))
        // The page a tap opens shows the same parcel the picture follows, picked up.
        XCTAssertEqual(delivered.id, FirstOpenJourney.parcel(step: 1, name: "", now: Date()).id)
        XCTAssertEqual(delivered.id, FirstOpenJourney.parcelID)
        XCTAssertEqual(delivered.currentStage, .delivered)
        XCTAssertEqual(delivered.trackingNumber, "123EXAMPLE")
        XCTAssertEqual(PickupPoint(delivered.carrierData?.pickupPoint)?.name, "Kiosk im Hauptbahnhof")
        XCTAssertNotNil(delivered.carrierData?.senderName)
        XCTAssertEqual(delivered.stampOrigin, "CN")
        // Every scan has its own words, and every placed one a country the history flags.
        for event in delivered.trackingEvents {
            XCTAssertFalse(event.description.isEmpty)
            XCTAssertFalse(event.description.hasPrefix("sample."), event.description)
            if let location = event.location { XCTAssertNotNil(TrackingLocation.place(location).country, location) }
        }
        XCTAssertEqual(Set(delivered.trackingEvents.compactMap(\.location).compactMap { TrackingLocation.place($0).country }), ["CN", "DE", "CH"])
    }

    // MARK: - Notes without an account

    /// A file store of the test's own, in a folder it deletes.
    private func noteFiles(root: URL? = nil) -> LocalNoteFiles {
        let root = root ?? FileManager.default.temporaryDirectory.appending(path: "DeviceNoteFiles-\(UUID().uuidString)", directoryHint: .isDirectory)
        addTeardownBlock { try? FileManager.default.removeItem(at: root) }
        return LocalNoteFiles(space: "device-\(root.lastPathComponent)", root: root)
    }

    private func receipt(_ name: String = "Receipt.pdf") -> PreparedNoteFile {
        PreparedNoteFile(data: Data("%PDF-1.4\n\(name)\n".utf8), name: name, type: .applicationPdf)
    }

    func testAGuestsNoteAndItsFilesStayOnThisIPhoneAcrossARelaunch() throws {
        let id = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [ownLookup("22222222222A", id, checkedAt: Date())]
        let root = FileManager.default.temporaryDirectory.appending(path: "DeviceNoteFiles-\(UUID().uuidString)", directoryHint: .isDirectory)
        let files = noteFiles(root: root)
        let device = DeviceParcels(client: client(Calls()), storage: storage, noteFiles: files)

        XCTAssertTrue(device.takesNote(id: id))
        XCTAssertEqual(try device.setNote(id: id, note: "  Size 42, gift for Sam \n").note, "Size 42, gift for Sam")
        let filed = try device.addFile(id: id, receipt())
        XCTAssertEqual(filed.files?.map(\.name), ["Receipt.pdf"])
        XCTAssertEqual(storage.parcels.first?.note, "Size 42, gift for Sam")

        // A relaunch reads both back: the words from the device's parcels, the files from Application Support.
        let again = DeviceParcels(client: client(Calls()), storage: storage, noteFiles: LocalNoteFiles(space: files.space, root: root))
        let shown = try XCTUnwrap(again.list().first)
        XCTAssertEqual(shown.note, "Size 42, gift for Sam")
        XCTAssertEqual(shown.files?.map(\.name), ["Receipt.pdf"])
        XCTAssertTrue(shown.hasNote)

        // Blank words remove them; the file stays until it is removed.
        XCTAssertNil(try again.setNote(id: id, note: "   ").note)
        let fileID = try XCTUnwrap(shown.files?.first?.id)
        XCTAssertNil(try again.removeFile(id: id, fileID: fileID).files)
        XCTAssertFalse(try XCTUnwrap(again.list().first).hasNote)
    }

    func testSomeoneElsesParcelFollowedThroughTheirLinkTakesNoNote() throws {
        let id = UUID()
        let storage = Memory()
        let device = DeviceParcels(client: client(Calls()), storage: storage, noteFiles: noteFiles())
        _ = try device.follow(PublicParcelResponse(link: reader("33333333333A"), package: package(id)), key: nil, label: nil)
        XCTAssertFalse(device.takesNote(id: id))
        XCTAssertThrowsError(try device.setNote(id: id, note: "Mine"))
        XCTAssertThrowsError(try device.addFile(id: id, receipt()))
    }

    func testForgettingAParcelDeletesItsNoteAndFilesAndForgetAllDeletesEveryOne() async throws {
        let first = UUID(), second = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        storage.parcels = [ownLookup("22222222222A", first, checkedAt: Date()),
                           ownLookup("22222222222B", second, number: "TESTPARCEL999", checkedAt: Date())]
        let files = noteFiles()
        let device = DeviceParcels(client: client(Calls()), storage: storage, noteFiles: files)
        _ = try device.setNote(id: first, note: "Door code 4521")
        _ = try device.addFile(id: first, receipt())
        _ = try device.addFile(id: second, receipt("Label.pdf"))

        await device.forget(id: first)
        XCTAssertEqual(files.all.map(\.key), ["22222222222B"])
        XCTAssertFalse(storage.parcels.contains { $0.note != nil })

        await device.forgetAll()
        XCTAssertEqual(files.all, [])
    }

    func testAFrozenCopyKeepsItsNoteAndANewLookupOfItsNumberTakesItAlong() async throws {
        let old = UUID(), new = UUID()
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let storage = Memory()
        var copy = ownLookup("22222222222A", old, label: "Trainers", checkedAt: now)
        copy.frozen = DateParser.isoString(now)
        copy.note = "Return by 24 Dec"
        storage.parcels = [copy]
        let files = noteFiles()
        try files.add(receipt(), to: "22222222222A")
        let found = PublicLookupResponse(link: link("22222222222B"), key: key, package: package(new))
        let device = DeviceParcels(client: client(Calls(), lookup: found), storage: storage, noteFiles: files, now: { now })

        // The copy no longer updated still shows its note, and still takes one.
        XCTAssertEqual(device.list().first?.note, "Return by 24 Dec")
        XCTAssertTrue(device.takesNote(id: old))

        _ = try await device.add(CreatePackageRequest(trackingNumber: "TESTPARCEL123789", carrier: .dhl))
        let shown = try XCTUnwrap(device.list().first)
        XCTAssertEqual(device.list().count, 1)
        XCTAssertEqual(shown.id, new)
        XCTAssertEqual(shown.label, "Trainers")
        XCTAssertEqual(shown.note, "Return by 24 Dec")
        XCTAssertEqual(shown.files?.map(\.name), ["Receipt.pdf"])
        XCTAssertEqual(files.all.map(\.key), ["22222222222B"])
    }

    func testAHalfTypedLookupWithAFileStays() async throws {
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let entry = halfTyped(made: now - 60)
        let storage = Memory()
        storage.parcels = [entry]
        storage.keys = [entry.linkID: key]
        let files = noteFiles()
        try files.add(receipt(), to: entry.linkID)
        let found = PublicLookupResponse(link: link("22222222222B", createdAt: DateParser.isoString(now)), key: key,
                                         package: package(UUID(), number: "1234567899", stage: .pending, sync: .pending))
        let device = DeviceParcels(client: client(Calls(), lookup: found), storage: storage, noteFiles: files, now: { now })
        _ = try await device.add(CreatePackageRequest(trackingNumber: "1234567899", carrier: .dhl))
        XCTAssertTrue(device.list().contains { $0.id == entry.parcel.id })
        XCTAssertEqual(files.all.map(\.key), [entry.linkID])
    }

    /// Signing in keeps a guest's parcel in the account with its note in the claim; its files follow one by one to the
    /// account's parcel, and one that fails stays on this iPhone until the next start sends it.
    func testSigningInSendsTheNoteWithTheClaimThenTheFilesAndKeepsOneThatFailed() async throws {
        let files = noteFiles()
        let (store, session, device, _) = try signingIn(["22222222222A"], into: AccountRoom(1), notes: ["22222222222A": "Size 42"],
                                                        noteFiles: files)
        defer { session.forceSignOut() }
        let parcelID = try XCTUnwrap(device.list().first?.id)
        _ = try device.addFile(id: parcelID, receipt())
        _ = try device.addFile(id: parcelID, receipt("Label.pdf"))

        let answer = PostcodeTestURLProtocol.handler
        let sent = Calls()
        let failing = Calls()
        failing.add("Label.pdf")
        PostcodeTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            if path == "/api/packages/claim" {
                let claim = try? JSONDecoder.deliveryTracker.decode(ClaimParcelsRequest.self, from: PostcodeTestURLProtocol.body(of: request))
                sent.add("claim \(claim?.links.map { "\($0.id) \($0.note ?? "-")" }.joined(separator: ",") ?? "")")
            }
            if request.httpMethod == "POST", path.hasPrefix("/api/packages/"), path.hasSuffix("/files") {
                let name = request.value(forHTTPHeaderField: "X-File-Name") ?? ""
                let type = request.value(forHTTPHeaderField: "Content-Type") ?? ""
                let body = PostcodeTestURLProtocol.body(of: request)
                sent.add("file \(name) \(type) \(body.starts(with: Array("%PDF".utf8)))")
                if failing.all.contains(name) { return (500, Data()) }
                let packageID = UUID(uuidString: path.split(separator: "/")[2].description) ?? UUID()
                let file = PackageFile(id: UUID(), name: name, contentType: .applicationPdf, size: body.count, createdAt: "2026-11-26T08:00:00Z",
                                       url: "/api/files/x", expiresAt: "2026-11-26T09:00:00Z")
                let parcel = Parcel(id: packageID, trackingNumber: "TESTPARCEL1230", label: "", carrier: .dhl, createdAt: "2026-11-26T08:00:00Z",
                                    syncStatus: .ok, notificationsMuted: false)
                return (201, (try? JSONEncoder.deliveryTracker.encode(AddPackageFileResponse(file: file, package: parcel))) ?? Data())
            }
            return answer?(request) ?? (404, Data())
        }

        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.claimDeviceParcels()
        XCTAssertEqual(sent.all, ["claim 22222222222A Size 42", "file Receipt.pdf application/pdf true", "file Label.pdf application/pdf true"])
        XCTAssertEqual(device.claims, [])
        // The one that arrived left the device; the other waits, kept for the account's parcel even with its link let go.
        XCTAssertEqual(files.all.map(\.name), ["Label.pdf"])
        XCTAssertNotNil(files.all.first?.packageID)

        // The next start sends it.
        failing.add("none")
        let passed = Calls()
        PostcodeTestURLProtocol.handler = { request in
            if request.httpMethod == "POST", request.url?.path.hasSuffix("/files") == true { passed.add(request.value(forHTTPHeaderField: "X-File-Name") ?? "") }
            let path = request.url?.path ?? ""
            if request.httpMethod == "POST", path.hasSuffix("/files") {
                let file = PackageFile(id: UUID(), name: "Label.pdf", contentType: .applicationPdf, size: 1, createdAt: "2026-11-26T08:00:00Z",
                                       url: "/api/files/x", expiresAt: "2026-11-26T09:00:00Z")
                let parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL1230", label: "", carrier: .dhl, createdAt: "2026-11-26T08:00:00Z",
                                    syncStatus: .ok, notificationsMuted: false)
                return (201, (try? JSONEncoder.deliveryTracker.encode(AddPackageFileResponse(file: file, package: parcel))) ?? Data())
            }
            return answer?(request) ?? (404, Data())
        }
        await store.claimDeviceParcels()
        XCTAssertEqual(passed.all, ["Label.pdf"])
        XCTAssertEqual(files.all, [])
    }

    /// A guest's parcel whose link expired before they signed in stays on this iPhone as it was last shown, no longer
    /// updated, with its note and its files, as the web keeps it; the reader deletes it as any other.
    func testSigningInKeepsAParcelWhoseLinkExpiredHereWithItsNoteAndFilesNoLongerUpdated() async throws {
        let files = noteFiles()
        let storage = Memory()
        let calls = Calls()
        let account = AccountRoom(1, expired: ["22222222222B"])
        let (store, session, device, _) = try signingIn(["22222222222A", "22222222222B"], into: account, storage: storage, calls: calls,
                                                        notes: ["22222222222B": "Size 42"], noteFiles: files)
        defer { session.forceSignOut() }
        let expiredID = try XCTUnwrap(device.parcelID(linkID: "22222222222B"))
        _ = try device.addFile(id: expiredID, receipt())

        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.claimDeviceParcels()
        XCTAssertEqual(account.claims, [["22222222222A", "22222222222B"]])
        // The kept one left the iPhone; the expired one stays without its key, and isn't offered to the account again.
        XCTAssertNil(device.parcelID(linkID: "22222222222A"))
        XCTAssertEqual(device.parcelID(linkID: "22222222222B"), expiredID)
        XCTAssertTrue(device.isFrozen(id: expiredID))
        XCTAssertEqual(storage.keys, [:])
        XCTAssertEqual(device.claims, [])
        XCTAssertNil(store.leftOnDevice)
        let kept = try XCTUnwrap(device.list().first { $0.id == expiredID })
        XCTAssertEqual(kept.note, "Size 42")
        XCTAssertEqual(kept.files?.map(\.name), ["Receipt.pdf"])
        XCTAssertEqual(files.all.map(\.name), ["Receipt.pdf"])
        await store.claimDeviceParcels()
        XCTAssertEqual(account.claims.count, 1)

        // Deleting it forgets it here, files and all, and asks the service nothing: it has nothing left of it.
        await device.forget(id: expiredID)
        XCTAssertEqual(device.list(), [])
        XCTAssertEqual(files.all, [])
        XCTAssertEqual(calls.all, [])
    }

    func testAKeptFileWhoseParcelLeftTheAccountIsLetGo() async throws {
        let files = noteFiles()
        let (store, session, _, _) = try signingIn([], into: AccountRoom(0), noteFiles: files)
        defer { session.forceSignOut() }
        try files.add(receipt(), to: "22222222222A")
        files.handOver("22222222222A", to: UUID())
        let answer = PostcodeTestURLProtocol.handler
        PostcodeTestURLProtocol.handler = { request in
            if request.url?.path.hasSuffix("/files") == true { return (404, Data(#"{"error":"Parcel unavailable"}"#.utf8)) }
            return answer?(request) ?? (404, Data())
        }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.claimDeviceParcels()
        XCTAssertEqual(files.all, [])
    }

    /// An account's note goes through the parcel's `PATCH`, its files through their own routes, and a refusal says why.
    func testAnAccountsNoteAndFilesGoToTheService() async throws {
        let (store, session, _, _) = try signingIn([], into: AccountRoom(0))
        defer { session.forceSignOut() }
        let id = UUID(), fileID = UUID()
        let file = PackageFile(id: fileID, name: "Receipt.pdf", contentType: .applicationPdf, size: 20, createdAt: "2026-11-26T08:00:00Z",
                               url: "/api/files/\(fileID.uuidString)?v=full&e=1&s=x", expiresAt: "2099-01-01T00:00:00Z")
        var row = Parcel(id: id, trackingNumber: "TESTPARCEL1230", label: "Records", carrier: .dhl, createdAt: "2026-11-26T08:00:00Z",
                         syncStatus: .ok, notificationsMuted: false)
        let answer = PostcodeTestURLProtocol.handler
        let sent = Calls()
        let rows = Calls()
        PostcodeTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            let body = String(decoding: PostcodeTestURLProtocol.body(of: request), as: UTF8.self)
            switch (request.httpMethod ?? "", path) {
            case ("GET", "/api/packages"):
                return (200, (try? JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [row]))) ?? Data())
            case ("PATCH", "/api/packages/\(id.uuidString)"):
                sent.add("PATCH \(body)")
                var noted = row
                noted.note = rows.all.contains("deleted") ? nil : "Door code 4521"
                return (200, (try? JSONEncoder.deliveryTracker.encode(noted)) ?? Data())
            case ("POST", "/api/packages/\(id.uuidString)/files"):
                let name = request.value(forHTTPHeaderField: "X-File-Name") ?? ""
                sent.add("POST \(name)")
                if name == "Big.pdf" { return (413, Data(#"{"error":"Too big","code":"file_too_big"}"#.utf8)) }
                var filed = row
                filed.files = [file]
                return (201, (try? JSONEncoder.deliveryTracker.encode(AddPackageFileResponse(file: file, package: filed))) ?? Data())
            case ("DELETE", "/api/packages/\(id.uuidString)/files/\(fileID.uuidString)"):
                sent.add("DELETE")
                return (200, Data(#"{"ok":true}"#.utf8))
            default:
                return answer?(request) ?? (404, Data())
            }
        }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.load(showSpinner: false)
        XCTAssertTrue(store.takesNote(row))

        try await store.saveNote(row, text: " Door code 4521 ")
        XCTAssertEqual(store.parcels.first?.note, "Door code 4521")
        try await store.addNoteFile(row, receipt())
        XCTAssertEqual(store.parcels.first?.files?.map(\.name), ["Receipt.pdf"])
        do {
            try await store.addNoteFile(row, receipt("Big.pdf"))
            XCTFail("A file the service refuses says why")
        } catch let error as NoteFileError {
            XCTAssertEqual(error.problem, .tooBig)
            XCTAssertEqual(error.status, 413)
        }
        try await store.removeNoteFile(row, fileID: fileID)
        XCTAssertNil(store.parcels.first?.files)
        rows.add("deleted")
        row.note = "Door code 4521"
        try await store.saveNote(row, text: "  ")
        XCTAssertNil(store.parcels.first?.note)
        XCTAssertEqual(sent.all, [#"PATCH {"note":"Door code 4521"}"#, "POST Receipt.pdf", "POST Big.pdf", "DELETE", #"PATCH {"note":null}"#])
        XCTAssertEqual(store.noteFileURL(file.url)?.absoluteString, "https://postcodes.test/api/files/\(fileID.uuidString)?v=full&e=1&s=x")
    }

    /// What a shop's email listed is an account parcel's alone: Remove and Keep in my note go in the parcel's one
    /// `PATCH`, Keep with the note beside `remove_email_note`, Remove without touching the note, and the row the server
    /// answers has none left.
    func testWhatTheEmailSaidGoesInTheParcelsPatchOfAnAccountOnly() async throws {
        let (store, session, _, _) = try signingIn([], into: AccountRoom(0))
        defer { session.forceSignOut() }
        let id = UUID()
        var row = Parcel(id: id, trackingNumber: "TESTPARCEL1230", label: "Socks", note: "Gift for Sam", carrier: .dhl,
                         createdAt: "2026-11-26T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        row.emailNote = EmailNote(items: [EmailNoteItemsItem(name: "Example wool socks", quantity: 2, variant: "Forest Green")],
                                  order: "EX-1042")
        let answer = PostcodeTestURLProtocol.handler
        let sent = Calls()
        PostcodeTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            let data = PostcodeTestURLProtocol.body(of: request)
            switch (request.httpMethod ?? "", path) {
            case ("GET", "/api/packages"):
                return (200, (try? JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [row]))) ?? Data())
            case ("PATCH", "/api/packages/\(id.uuidString)"):
                sent.add("PATCH \(String(decoding: data, as: UTF8.self))")
                let body = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any]
                var changed = row
                changed.emailNote = nil
                if let note = body?["note"] as? String { changed.note = note }
                return (200, (try? JSONEncoder.deliveryTracker.encode(changed)) ?? Data())
            default:
                return answer?(request) ?? (404, Data())
            }
        }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.load(showSpinner: false)
        XCTAssertTrue(store.takesEmailNote(row))
        XCTAssertEqual(store.parcels.first?.emailNote, row.emailNote, "The list's row carries it")

        try await store.removeEmailNote(row, keeping: "Gift for Sam\n\n2 × Example wool socks, Forest Green\nOrder EX-1042")
        XCTAssertNil(store.parcels.first?.emailNote)
        XCTAssertEqual(store.parcels.first?.note, "Gift for Sam\n\n2 × Example wool socks, Forest Green\nOrder EX-1042")
        try await store.removeEmailNote(row, keeping: nil)
        XCTAssertEqual(store.parcels.first?.note, "Gift for Sam", "Remove leaves the note as it is")
        XCTAssertEqual(sent.all, [
            #"PATCH {"note":"Gift for Sam\n\n2 × Example wool socks, Forest Green\nOrder EX-1042","remove_email_note":true}"#,
            #"PATCH {"remove_email_note":true}"#,
        ])
    }

    /// A guest's parcel never shows what an email said, and asks the service nothing about it.
    func testAGuestsParcelTakesNoEmailNote() async throws {
        let (store, parcel) = try await guestNoteStore(note: "Door code 4521")
        var listed = parcel
        listed.emailNote = EmailNote(items: [EmailNoteItemsItem(name: "Example lamp", quantity: 1)])
        XCTAssertTrue(store.takesNote(listed))
        XCTAssertFalse(store.takesEmailNote(listed))
        try await store.removeEmailNote(listed, keeping: "Door code 4521\n\n1 × Example lamp")
        XCTAssertEqual(store.parcels.first?.note, "Door code 4521")
    }

    // MARK: - The note's sheet

    /// A guest's store with one of this iPhone's own lookups, its files in a folder of the test's.
    private func guestNoteStore(note: String? = nil) async throws -> (store: ParcelStore, parcel: Parcel) {
        let id = UUID()
        let storage = Memory()
        storage.keys = ["44444444444A": key]
        var entry = ownLookup("44444444444A", id, label: "Birthday gift", checkedAt: Date())
        entry.note = note
        storage.parcels = [entry]
        let device = DeviceParcels(client: client(Calls()), storage: storage, noteFiles: noteFiles())
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(),
                                   transport: PostcodeTestURLProtocol.shared)
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: PostcodeTestURLProtocol.shared,
                                device: device, deviceNotifications: quietNotifications())
        session.showWelcome()
        await store.load()
        return (store, try XCTUnwrap(store.parcels.first { $0.id == id }))
    }

    private func settled(_ done: @escaping () -> Bool) async throws {
        for _ in 0..<200 where !done() { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertTrue(done())
    }

    private func pick(_ name: String, _ data: Data) -> ParcelNoteModel.Pick {
        ParcelNoteModel.Pick(name: name, pdf: name.hasSuffix(".pdf")) { data }
    }

    func testTheSheetSavesTheWordsAndAnEmptyNoteIsDeletedOnlyOnceItsUndoHasGone() async throws {
        let (store, parcel) = try await guestNoteStore()
        let model = ParcelNoteModel()
        XCTAssertTrue(store.takesNote(parcel))
        let saved1 = try await model.save("  Door code 4521 ", of: parcel, in: store)
        XCTAssertEqual(saved1, .saved)
        var noted = try XCTUnwrap(store.parcels.first)
        XCTAssertEqual(noted.note, "Door code 4521")
        let saved2 = try await model.save("Door code 4521", of: noted, in: store)
        XCTAssertEqual(saved2, .unchanged)

        // Emptied with no files, the note is deleted, but only once the toast has gone: Undo brings it back untouched.
        let saved3 = try await model.save("   ", of: noted, in: store)
        XCTAssertEqual(saved3, .deleted)
        XCTAssertEqual(model.toast?.kind, .note)
        XCTAssertFalse(model.shown(noted))
        XCTAssertEqual(store.parcels.first?.note, "Door code 4521")
        model.undo()
        XCTAssertNil(model.toast)
        XCTAssertTrue(model.shown(noted))

        // Deleted again, it goes when the page does.
        model.deleteNote(noted, in: store)
        model.commitNow()
        XCTAssertNil(model.toast)
        try await settled { store.parcels.first?.note == nil }
        noted = try XCTUnwrap(store.parcels.first)
        XCTAssertFalse(model.shown(noted))
        XCTAssertFalse(model.hidesText)
    }

    func testAChosenFileIsAddedAtOnceAndItsRemovalWaitsForItsUndo() async throws {
        let (store, parcel) = try await guestNoteStore(note: "Gift")
        let model = ParcelNoteModel()
        model.add([pick("Receipt.pdf", Data("%PDF-1.4\nreceipt\n".utf8))], to: parcel, in: store)
        XCTAssertEqual(model.uploads.map(\.name), ["Receipt.pdf"])
        XCTAssertEqual(model.room(in: parcel), 4)
        try await settled { model.uploads.isEmpty && store.parcels.first?.files?.count == 1 }
        let filed = try XCTUnwrap(store.parcels.first)
        let file = try XCTUnwrap(filed.files?.first)

        model.removeFile(file, of: filed, in: store)
        XCTAssertEqual(model.toast?.kind, .file("Receipt"))
        XCTAssertTrue(model.files(of: filed).isEmpty)
        XCTAssertEqual(store.parcels.first?.files?.count, 1)
        model.undo()
        XCTAssertEqual(model.files(of: filed).map(\.id), [file.id])

        model.removeFile(file, of: filed, in: store)
        model.commitNow()
        try await settled { store.parcels.first?.files == nil }
        XCTAssertTrue(model.hiddenFiles.isEmpty)
        XCTAssertEqual(store.parcels.first?.note, "Gift")
    }

    func testANoteTakesFiveFilesAndSaysWhatStoppedTheOthers() async throws {
        let (store, parcel) = try await guestNoteStore()
        let model = ParcelNoteModel()
        // Another kind of file, and one that cannot be read, each leave a line and no file.
        model.add([pick("notes.txt", Data("hello".utf8)),
                   ParcelNoteModel.Pick(name: "Photo", pdf: false) { throw CocoaError(.fileReadUnknown) }], to: parcel, in: store)
        try await settled { model.uploads.isEmpty }
        XCTAssertEqual(Set(model.lines.map(\.problem)), [.type, .unreadable])
        XCTAssertNil(store.parcels.first?.files)

        // Six chosen: five go, and the line says a parcel holds five.
        model.add((1...6).map { pick("Page \($0).pdf", Data("%PDF-1.4\n\($0)\n".utf8)) }, to: parcel, in: store)
        XCTAssertEqual(model.uploads.count, 5)
        XCTAssertEqual(model.lines.map(\.problem), [.parcelFull])
        try await settled { model.uploads.isEmpty && store.parcels.first?.files?.count == 5 }
        let full = try XCTUnwrap(store.parcels.first)
        XCTAssertEqual(model.room(in: full), 0)
        model.dismiss(try XCTUnwrap(model.lines.first).id)
        XCTAssertTrue(model.lines.isEmpty)
        model.refuseFull()
        XCTAssertEqual(model.lines.map(\.problem), [.parcelFull])

        // A note with files and no words is no empty note: saving blank words keeps it.
        let saved4 = try await model.save("", of: full, in: store)
        XCTAssertEqual(saved4, .unchanged)
        XCTAssertNil(model.toast)
    }

    func testAnUploadThatFailedOnTheWayStaysWithItsRetryAndOfflineIsSaidSo() {
        XCTAssertEqual(ParcelNoteModel.problem(of: URLError(.notConnectedToInternet)), .offline)
        XCTAssertEqual(ParcelNoteModel.problem(of: URLError(.timedOut)), .failed)
        XCTAssertEqual(ParcelNoteModel.problem(of: NoteFileError(problem: .accountFull, status: 409)), .accountFull)
        XCTAssertTrue(NoteFileProblem.offline.retriable)
        XCTAssertFalse(NoteFileProblem.accountFull.retriable)
    }

    /// A file added without a line goes by itself once the device is back online, though its page was left since.
    func testAFileAddedOfflineGoesOnceTheDeviceIsBackOnline() async throws {
        let (store, session, _, _) = try signingIn([], into: AccountRoom(0))
        defer { PostcodeTestURLProtocol.offline = false; session.forceSignOut() }
        let id = UUID(), fileID = UUID()
        let file = PackageFile(id: fileID, name: "Receipt.pdf", contentType: .applicationPdf, size: 20, createdAt: "2026-11-26T08:00:00Z",
                               url: "/api/files/\(fileID.uuidString)?v=full&e=1&s=x", expiresAt: "2099-01-01T00:00:00Z")
        let row = Parcel(id: id, trackingNumber: "TESTPARCEL1230", label: "Records", carrier: .dhl, createdAt: "2026-11-26T08:00:00Z",
                         syncStatus: .ok, notificationsMuted: false)
        let answer = PostcodeTestURLProtocol.handler
        let sent = Calls()
        PostcodeTestURLProtocol.handler = { request in
            switch (request.httpMethod ?? "", request.url?.path ?? "") {
            case ("GET", "/api/packages"):
                return (200, (try? JSONEncoder.deliveryTracker.encode(PackageListResponse(packages: [row]))) ?? Data())
            case ("POST", "/api/packages/\(id.uuidString)/files"):
                sent.add("POST")
                var filed = row
                filed.files = [file]
                return (201, (try? JSONEncoder.deliveryTracker.encode(AddPackageFileResponse(file: file, package: filed))) ?? Data())
            default:
                return answer?(request) ?? (404, Data())
            }
        }
        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.load(showSpinner: false)

        let (line, back) = AsyncStream.makeStream(of: Void.self)
        var model: ParcelNoteModel? = ParcelNoteModel()
        model?.online = { for await _ in line { return } }
        model?.pause = .zero
        PostcodeTestURLProtocol.offline = true
        model?.add([pick("Receipt.pdf", Data("%PDF-1.4\nreceipt\n".utf8))], to: row, in: store)
        for _ in 0..<200 where model?.uploads.first?.problem == nil { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertEqual(model?.uploads.first?.problem, .offline)

        weak let left = model
        model = nil
        PostcodeTestURLProtocol.offline = false
        XCTAssertEqual(sent.all, [])
        back.yield()
        try await settled { store.parcels.first?.files?.map(\.name) == ["Receipt.pdf"] }
        XCTAssertEqual(sent.all, ["POST"])
        try await settled { left == nil }
    }

    // MARK: - A guest's orders without a number

    /// A guest keeps orders on this iPhone as an account keeps its own, named as the web's front door names one, and
    /// changes, removes and numbers them here, never on the service. The number is the guest's lookup, whose parcel takes
    /// the order's name and note; a number followed here already takes them the same way, keeping a note it has; a failed
    /// lookup keeps the order. They take the device's room with its parcels, and Forget all forgets them.
    func testAGuestKeepsChangesRemovesAndNumbersOrdersOnThisIPhone() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var asked: [String] = []
        PostcodeTestURLProtocol.handler = { request in
            asked.append("\(request.httpMethod ?? "GET") \(request.url?.path ?? "")")
            return (404, Data())
        }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let calls = Calls()
        let parcelID = UUID()
        let device = DeviceParcels(client: client(calls, lookup: PublicLookupResponse(link: link("22222222222A"), key: key, package: package(parcelID))),
                                   storage: Memory())
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceOrders: DeviceOrders(defaults: defaults), deviceNotifications: quietNotifications())

        XCTAssertTrue(store.keepsOrders)
        try await store.keepOrder(label: "  Rain   jacket ")
        try await store.keepOrder(label: "Desk lamp")
        try await store.keepOrder(label: "Tent")
        XCTAssertEqual(store.orders.map(\.label), ["Rain jacket", "Desk lamp", "Tent"])
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), store.orders, "On this iPhone, oldest first")
        XCTAssertEqual(DeviceOrders(suffix: "-other", defaults: defaults).load(), [], "Another server's are its own")
        // A link, more than one line, a name too long for an account or no name keeps nothing.
        for refused in ["https://shop.example/orders/1", "www.shop.example", "Rain\njacket", String(repeating: "a", count: 81), "  "] {
            do { try await store.keepOrder(label: refused); XCTFail(refused) } catch {}
        }
        XCTAssertEqual(store.orders.count, 3)

        let jacket = try XCTUnwrap(store.orders.first)
        try await store.changeOrder(jacket.id, label: "Rain jacket, blue", note: "  Size M  ")
        XCTAssertEqual(store.orders.first?.label, "Rain jacket, blue")
        XCTAssertEqual(store.orders.first?.note, "Size M")
        try await store.changeOrder(jacket.id, label: "Rain jacket, blue", note: " ")
        XCTAssertNil(store.orders.first?.note, "A blank note deletes it")
        do { try await store.changeOrder(jacket.id, label: "https://shop.example", note: nil); XCTFail("A link names no order") } catch {}
        try await store.changeOrder(jacket.id, label: "Rain jacket, blue", note: "Size M")
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), store.orders)

        let tent = store.orders[2]
        await store.removeOrder(tent.id)
        XCTAssertEqual(store.orders.map(\.label), ["Rain jacket, blue", "Desk lamp"])
        XCTAssertEqual(DeviceOrders(defaults: defaults).load().map(\.label), ["Rain jacket, blue", "Desk lamp"])

        // The number: the guest's lookup, whose parcel takes the order's name and note, and the order goes.
        let parcel = try await store.add(trackingNumber: "TESTPARCEL123789", label: "Rain jacket, blue", carrier: .dhl, trackingURL: nil,
                                         dpdPostcode: nil, orderID: jacket.id)
        XCTAssertEqual(parcel.id, parcelID)
        XCTAssertEqual(parcel.label, "Rain jacket, blue")
        XCTAssertEqual(parcel.note, "Size M")
        XCTAssertEqual(store.orders.map(\.label), ["Desk lamp"])
        XCTAssertEqual(DeviceOrders(defaults: defaults).load().map(\.label), ["Desk lamp"])
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("lookup") }, ["lookup TESTPARCEL123789 dhl"])

        // A number followed here already: that parcel takes the order's place, keeping its name, with the order's note
        // below its own and no lookup.
        let lamp = try XCTUnwrap(store.orders.first)
        try await store.changeOrder(lamp.id, label: "Desk lamp", note: "Nordic store")
        let same = try await store.add(trackingNumber: "TESTPARCEL123789", label: "Desk lamp", carrier: .dhl, trackingURL: nil,
                                       dpdPostcode: nil, orderID: lamp.id)
        XCTAssertEqual(same.id, parcelID)
        XCTAssertEqual(same.label, "Rain jacket, blue")
        XCTAssertEqual(same.note, "Size M\n\nNordic store")
        XCTAssertEqual(store.parcels.map(\.label), ["Rain jacket, blue"])
        XCTAssertEqual(store.orders, [])
        XCTAssertEqual(calls.all.filter { $0.hasPrefix("lookup") }.count, 1)
        // Two notes too long for one keep the order, and the parcel as it was.
        let long = ParcelOrder(id: UUID(), label: "Tent", note: String(repeating: "x", count: ParcelNoteLimits.maxLength),
                               createdAt: "2026-12-11T09:00:00Z")
        DeviceOrders(defaults: defaults).save([long])
        await store.loadOrders()
        do {
            _ = try await store.add(trackingNumber: "TESTPARCEL123789", label: "Tent", carrier: .dhl, trackingURL: nil, dpdPostcode: nil,
                                    orderID: long.id)
            XCTFail("No room for its note")
        } catch DeliveryAPIError.duplicateTracking(let id) { XCTAssertEqual(id, parcelID) }
        XCTAssertEqual(store.orders, [long])
        XCTAssertEqual(store.parcels.first?.note, "Size M\n\nNordic store")
        await store.removeOrder(long.id)
        // Without an order, the same number is still one followed already.
        do {
            _ = try await store.add(trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, trackingURL: nil, dpdPostcode: nil)
            XCTFail("Followed already")
        } catch DeliveryAPIError.duplicateTracking(let id) { XCTAssertEqual(id, parcelID) }

        // The device's room: a hundred parcels and orders in all, after which Add keeps no order.
        DeviceOrders(defaults: defaults).save((1...99).map {
            ParcelOrder(id: UUID(), label: "Order \($0)", createdAt: "2026-12-11T09:00:00Z")
        })
        await store.loadOrders()
        XCTAssertEqual(store.orders.count, 99)
        XCTAssertFalse(store.keepsOrders)
        do { try await store.keepOrder(label: "One more"); XCTFail("No room") } catch {}
        await store.removeOrder(store.orders[0].id)
        XCTAssertTrue(store.keepsOrders)

        // Forget all: the orders are this iPhone's alone.
        await store.forgetDeviceParcels()
        XCTAssertEqual(store.orders, [])
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), [])
        XCTAssertFalse(asked.contains { $0.contains("/api/orders") }, "\(asked)")

        // A lookup that fails keeps the order.
        let kept = ParcelOrder(id: UUID(), label: "Sneakers", note: "Gift", createdAt: "2026-12-11T09:00:00Z")
        DeviceOrders(defaults: defaults).save([kept])
        let spent = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: client(calls), storage: Memory()), deviceOrders: DeviceOrders(defaults: defaults),
                                deviceNotifications: quietNotifications())
        await spent.loadOrders()
        do {
            _ = try await spent.add(trackingNumber: "TESTPARCEL456789", label: "Sneakers", carrier: .dhl, trackingURL: nil, dpdPostcode: nil,
                                    orderID: kept.id)
            XCTFail("The lookups are spent")
        } catch is DeviceLookupsSpent {}
        XCTAssertEqual(spent.orders, [kept])
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), [kept])
    }

    /// A guest archives, restores and deletes an order on this iPhone, as an account does on the service: archived, it is
    /// kept here with the moment it was, in the archive and off the list, and still takes the device's room; Undo and
    /// Restore bring it back. Nothing is asked of the service.
    func testAGuestArchivesRestoresAndDeletesOrdersOnThisIPhone() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var asked: [String] = []
        PostcodeTestURLProtocol.handler = { request in
            asked.append("\(request.httpMethod ?? "GET") \(request.url?.path ?? "")")
            return (404, Data())
        }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: client(Calls()), storage: Memory()),
                                deviceOrders: DeviceOrders(defaults: defaults), deviceNotifications: quietNotifications())
        try await store.keepOrder(label: "Rain jacket")
        try await store.keepOrder(label: "Desk lamp")
        let jacket = store.orders[0], lamp = store.orders[1]

        try await store.archiveOrder(jacket.id)
        let archived = try XCTUnwrap(store.orders.first { $0.id == jacket.id })
        XCTAssertTrue(archived.isArchived)
        XCTAssertEqual(store.undoOrder, jacket, "Undo brings back the order as it was")
        XCTAssertEqual(ParcelOrders.sorted(store.orders).map(\.id), [lamp.id])
        XCTAssertEqual(ParcelOrders.archived(store.orders).map(\.id), [jacket.id])
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), store.orders, "Kept on this iPhone, archived")
        // Archived already, it stays as it was.
        try await store.archiveOrder(jacket.id)
        XCTAssertEqual(store.orders.first { $0.id == jacket.id }?.archivedAt, archived.archivedAt)
        // Read again from this iPhone, it is still in the archive.
        await store.loadOrders()
        XCTAssertEqual(store.orders.first { $0.id == jacket.id }?.archivedAt, archived.archivedAt)

        // Undo or Restore brings it back to the list.
        try await store.restoreOrder(jacket.id)
        XCTAssertNil(store.undoOrder)
        XCTAssertEqual(ParcelOrders.sorted(store.orders).map(\.id), [jacket.id, lamp.id])
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), store.orders)

        // Deleted for good from the archive, its Undo with it.
        try await store.archiveOrder(lamp.id)
        let deleted = await store.removeOrder(lamp.id)
        XCTAssertTrue(deleted)
        XCTAssertNil(store.undoOrder)
        XCTAssertEqual(store.orders.map(\.id), [jacket.id])
        XCTAssertEqual(DeviceOrders(defaults: defaults).load().map(\.id), [jacket.id])

        // Archived ones still take the device's room.
        DeviceOrders(defaults: defaults).save((1...100).map {
            ParcelOrder(id: UUID(), label: "Order \($0)", createdAt: "2026-12-11T09:00:00Z", archivedAt: "2026-12-12T09:00:00Z")
        })
        await store.loadOrders()
        XCTAssertEqual(ParcelOrders.archived(store.orders).count, 100)
        XCTAssertFalse(store.keepsOrders)
        XCTAssertFalse(asked.contains { $0.contains("/api/orders") }, "\(asked)")
    }

    /// A guest's order keeps what a shop's import knows of it, as an account's does: its shop by the name the service
    /// would store, its day, and its stage dated as it was kept. Its number gives the guest's parcel that shop, kept on
    /// this iPhone with the parcel's name, its card says "From Amazon" as an account's parcel's does, and the claim that
    /// signing in sends takes it along.
    func testAGuestsOrderKeepsItsShopDayAndStageAndItsNumberGivesTheParcelItsShop() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let calls = Calls()
        let parcelID = UUID()
        let storage = Memory()
        let device = DeviceParcels(client: client(calls, lookup: PublicLookupResponse(link: link("22222222222A"), key: key, package: package(parcelID))),
                                   storage: storage)
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceOrders: DeviceOrders(defaults: defaults), deviceNotifications: quietNotifications())

        let lamp = try await store.keepOrder(label: "Desk lamp", details: ShopOrderDetails(shop: "amazon.fr", orderedOn: "2026-12-08", stage: .preparing))
        XCTAssertEqual(lamp.fromShop, FromShop(id: .amazon, name: "Amazon"), "Named as the service stores it")
        XCTAssertEqual(lamp.orderedOn, "2026-12-08")
        XCTAssertEqual(lamp.stage, .preparing)
        XCTAssertEqual(lamp.stageAt, lamp.createdAt)
        let rug = try await store.keepOrder(label: "Rug", details: ShopOrderDetails(shop: "  Nordic   Rugs ", orderedOn: nil, stage: .ordered))
        XCTAssertEqual(rug.fromShop, FromShop(id: nil, name: "Nordic Rugs"))
        XCTAssertNil(rug.orderedOn)
        try await store.keepOrder(label: "Tent")
        XCTAssertEqual(store.orders.map(\.fromShop?.name), ["Amazon", "Nordic Rugs", nil])
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), store.orders, "Kept on this iPhone with all they hold")

        // Renamed, it keeps its shop, day and stage.
        try await store.changeOrder(lamp.id, label: "Desk lamp, green", note: "Spare bulb")
        XCTAssertEqual(DeviceOrders(defaults: defaults).load().first?.fromShop?.name, "Amazon")
        XCTAssertEqual(DeviceOrders(defaults: defaults).load().first?.stage, .preparing)

        // Its number: the parcel takes the order's shop with its name and note.
        let parcel = try await store.add(trackingNumber: "TESTPARCEL123789", label: "Desk lamp, green", carrier: .dhl, trackingURL: nil,
                                         dpdPostcode: nil, orderID: lamp.id)
        XCTAssertEqual(parcel.fromShop, FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(store.parcels.first?.fromShop, FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(parcel.badgeShop, FromShop(id: .amazon, name: "Amazon"), "Its card wears Amazon's pill")
        XCTAssertEqual(storage.parcels.first?.shop, "Amazon", "Kept on this iPhone with the parcel's name")
        XCTAssertEqual(DeviceParcels(client: client(calls), storage: storage).list().first?.fromShop?.name, "Amazon", "And read again")
        XCTAssertEqual(store.orders.map(\.label), ["Rug", "Tent"])
        // Signing in, the claim takes the shop along with the name and note.
        XCTAssertEqual(device.claims, [ClaimParcelLink(id: "22222222222A", key: key, label: "Desk lamp, green", note: "Spare bulb",
                                                       shop: "Amazon")])

        // Another shop's order joining it leaves it the shop it has.
        let again = try await store.add(trackingNumber: "TESTPARCEL123789", label: "Rug", carrier: .dhl, trackingURL: nil,
                                        dpdPostcode: nil, orderID: rug.id)
        XCTAssertEqual(again.fromShop, FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(again.label, "Desk lamp, green")
        XCTAssertEqual(store.orders.map(\.label), ["Tent"])

        // An order without a shop names none.
        _ = try device.setShop(id: parcelID, shop: nil)
        XCTAssertNil(device.list().first?.fromShop)
        XCTAssertNil(device.claims.first?.shop)
        XCTAssertEqual(String(decoding: try JSONEncoder.deliveryTracker.encode(ClaimParcelLink(id: "22222222222A", shop: "Amazon")), as: UTF8.self),
                       #"{"id":"22222222222A","shop":"Amazon"}"#)
    }

    /// The new lookup of a parcel followed here, whose copy was no longer updated or had another number, loses nothing either:
    /// its name, shop and note come first, and with no room for the order's note below, the order stays.
    func testALookupInPlaceOfAFrozenCopyLosesNothingOfAGuestsOrder() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let lamp = ParcelOrder(id: UUID(), label: "Desk lamp", note: "Nordic store", createdAt: "2026-12-10T10:00:00Z",
                               fromShop: FromShop(id: nil, name: "Nordic Lamps"))
        let long = ParcelOrder(id: UUID(), label: "Tent", note: String(repeating: "x", count: ParcelNoteLimits.maxLength),
                               createdAt: "2026-12-10T11:00:00Z")
        DeviceOrders(defaults: defaults).save([lamp, long])
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let parcel = UUID()
        var copy = ownLookup("22222222222B", UUID(), label: "Lamp", checkedAt: Date())
        copy.frozen = DateParser.isoString(Date())
        var noted = copy
        noted.note = "Ring twice"
        noted.shop = "Amazon"
        // The same parcel, followed under another number.
        var twin = ownLookup("22222222222B", parcel, label: "Lamp", checkedAt: Date())
        twin.parcel.trackingNumber = "TESTPARCEL987321"
        func number(_ order: ParcelOrder, in place: DeviceParcel) async throws -> (store: ParcelStore, joined: Parcel?) {
            DeviceOrders(defaults: defaults).save([lamp, long])
            let storage = Memory()
            storage.parcels = [place]
            let found = PublicLookupResponse(link: link("22222222222A"), key: key, package: package(parcel))
            let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                    device: DeviceParcels(client: client(Calls(), lookup: found), storage: storage),
                                    deviceOrders: DeviceOrders(defaults: defaults), deviceNotifications: quietNotifications())
            await store.loadOrders()
            do {
                // Under the order's name, as Add starts from it.
                return (store, try await store.add(trackingNumber: "TESTPARCEL123789", label: order.label, carrier: .dhl, trackingURL: nil,
                                                   dpdPostcode: nil, orderID: order.id))
            } catch DeliveryAPIError.duplicateTracking { return (store, nil) }
        }

        let full = try await number(long, in: noted)
        XCTAssertNil(full.joined)
        XCTAssertEqual(full.store.orders, [lamp, long])
        XCTAssertEqual(full.store.parcels.map(\.note), ["Ring twice"])

        let joined = try await number(lamp, in: noted)
        XCTAssertEqual(joined.joined?.label, "Lamp")
        XCTAssertEqual(joined.joined?.note, "Ring twice\n\nNordic store")
        XCTAssertEqual(joined.joined?.fromShop, FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(joined.store.orders, [long])

        for place in [copy, twin] {
            let named = try await number(lamp, in: place)
            XCTAssertEqual(named.store.parcels.map(\.label), ["Lamp"])
            XCTAssertEqual(named.joined?.note, "Nordic store")
            XCTAssertEqual(named.joined?.fromShop?.name, "Nordic Lamps")
            XCTAssertEqual(named.store.orders, [long])
        }
    }

    /// The order whose package a guest's parcel is already gives it its place on this iPhone, asking nothing of the service:
    /// the parcel keeps its name, and takes the order's shop and note. A copy no longer updated can't take one, nor a
    /// parcel gone meanwhile, nor someone else's, which keeps no note here, where the order has one: the order stays.
    func testAGuestsParcelTakesAnOrdersPlaceWithoutALookup() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var asked: [String] = []
        PostcodeTestURLProtocol.handler = { request in
            asked.append(request.url?.path ?? "")
            return (404, Data())
        }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let shoes = ParcelOrder(id: UUID(), label: "Running shoes", note: "Size 42", createdAt: "2026-12-10T09:00:00Z",
                                fromShop: FromShop(id: .amazon, name: "Amazon"))
        let lamp = ParcelOrder(id: UUID(), label: "Desk lamp", createdAt: "2026-12-10T10:00:00Z")
        let tent = ParcelOrder(id: UUID(), label: "Tent", note: "Green", createdAt: "2026-12-10T11:00:00Z")
        DeviceOrders(defaults: defaults).save([shoes, lamp, tent])
        let mine = UUID(), frozen = UUID(), theirs = UUID(), calls = Calls(), storage = Memory()
        var copy = ownLookup("22222222222B", frozen, label: "Lamp", number: "TESTPARCEL999999", checkedAt: Date())
        copy.frozen = DateParser.isoString(Date())
        var shared = ownLookup("33333333333A", theirs, label: "Ana's tent", number: "TESTPARCEL555555", checkedAt: Date())
        shared.viewer = true
        storage.parcels = [ownLookup("22222222222A", mine, label: "Trainers", checkedAt: Date()), copy, shared]
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: client(calls), storage: storage), deviceOrders: DeviceOrders(defaults: defaults),
                                deviceNotifications: quietNotifications())
        await store.loadOrders()
        func parcel(_ id: UUID) -> Parcel {
            Parcel(id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-12-10T09:00:00Z", syncStatus: .ok,
                   notificationsMuted: false)
        }

        let joined = try await store.join(parcel(mine), shoes, shopSite: "amazon.fr")
        XCTAssertEqual(joined.id, mine)
        XCTAssertEqual(joined.label, "Trainers")
        XCTAssertEqual(joined.note, "Size 42")
        XCTAssertEqual(joined.fromShop, FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(store.parcels.first { $0.id == mine }?.note, "Size 42")
        XCTAssertEqual(store.orders, [lamp, tent])
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), [lamp, tent])

        XCTAssertTrue(store.joins(parcel(theirs), lamp))
        for (id, order) in [(frozen, lamp), (UUID(), lamp), (theirs, tent)] {
            XCTAssertFalse(store.joins(parcel(id), order))
            do {
                _ = try await store.join(parcel(id), order, shopSite: "amazon.fr")
                XCTFail("The order stays")
            } catch DeliveryAPIError.duplicateTracking(let refused) { XCTAssertEqual(refused, id) }
        }
        XCTAssertEqual(store.orders, [lamp, tent])
        XCTAssertEqual(calls.all, [])
        XCTAssertEqual(asked, [])
    }

    /// An account's goes through the service, told the number, carrier, link and postcode its parcel is followed by; one no
    /// longer in Peek, deleted meanwhile, isn't brought back.
    func testAnAccountsParcelTakesAnOrdersPlaceThroughTheService() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let mine = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "Trainers", carrier: .dpd, createdAt: "2026-12-11T09:00:00Z",
                          syncStatus: .ok, trackingURL: "https://example.com/follow/synthetic", dpdPostcode: "75001", notificationsMuted: false)
        let created = try JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: mine, jobIDs: []))
        let order = ParcelOrder(id: UUID(), label: "Running shoes", createdAt: "2026-12-10T09:00:00Z")
        let listed = try JSONEncoder.deliveryTracker.encode(ParcelOrdersResponse(orders: [order]))
        nonisolated(unsafe) var sent: [(path: String, body: Data)] = []
        PostcodeTestURLProtocol.handler = { request in
            switch (request.httpMethod, request.url?.path ?? "") {
            case ("POST", "/auth/v1/verify"): return (200, signedIn)
            case ("GET", "/api/orders"): return (200, listed)
            case ("POST", "/api/packages"): return (201, created)
            case ("POST", let path) where path.hasSuffix("/number"):
                sent.append((path, PostcodeTestURLProtocol.body(of: request)))
                return (201, created)
            default: return (404, Data())
            }
        }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: client(Calls()), storage: Memory()), deviceOrders: DeviceOrders(defaults: defaults),
                                deviceNotifications: quietNotifications(), shopImportDefaults: defaults)
        try await session.verifyCode(email: "test@example.com", code: "123456")

        await store.loadOrders()
        XCTAssertEqual(store.orders.map(\.id), [order.id])

        do {
            _ = try await store.join(mine, order, shopSite: "amazon.fr")
            XCTFail("The parcel isn't in Peek")
        } catch DeliveryAPIError.duplicateTracking {}
        XCTAssertTrue(sent.isEmpty)

        try await store.add(trackingNumber: mine.trackingNumber, label: mine.label, carrier: mine.carrier, trackingURL: nil, dpdPostcode: nil)
        let joined = try await store.join(mine, order, shopSite: "amazon.fr")
        XCTAssertEqual(joined.id, mine.id)
        XCTAssertEqual(sent.map(\.path), ["/api/orders/\(order.id.uuidString.lowercased())/number"])
        let body = try XCTUnwrap(try JSONSerialization.jsonObject(with: XCTUnwrap(sent.first?.body)) as? [String: Any])
        XCTAssertEqual(body["trackingNumber"] as? String, mine.trackingNumber)
        XCTAssertEqual(body["carrier"] as? String, "dpd")
        XCTAssertEqual(body["trackingUrl"] as? String, mine.trackingURL)
        XCTAssertEqual(body["dpdPostcode"] as? String, "75001")
        XCTAssertEqual(body["shopSite"] as? String, "amazon.fr")
    }

    // MARK: - Import from shops without an account

    /// Import from shops for a guest: the stores are the guest's own, kept on this iPhone; a package of a shop's site is
    /// looked up as from the shop, with its site, and keeps its shop; an order not shipped yet is kept here with its shop,
    /// day and stage; what a Track page said goes to the link's own route with its owner key; a read that ends signed out
    /// pauses the site's parcels here, as the service pauses an account's, and the next read that reaches the orders
    /// clears it. No page is offered to send.
    func testAGuestImportsFromAShopThroughTheParcelsLinks() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let parcelID = UUID()
        var shopped = package(parcelID, sync: .unsupported)
        shopped.shop = ParcelShop(site: "amazon.fr")
        let found = shopped
        nonisolated(unsafe) var lookups: [PublicLookupRequest] = []
        nonisolated(unsafe) var readings: [(link: String, key: String, value: ShopReadingRequest)] = []
        nonisolated(unsafe) var reads: [ShopReadResultRequest] = []
        var links = client(Calls(), lookup: PublicLookupResponse(link: link("22222222222A"), key: key, package: found))
        let lookup = links.lookup
        links.lookup = { request in
            lookups.append(request)
            return try await lookup(request)
        }
        let owned = link("22222222222A")
        links.shopReading = { linkID, key, value in
            readings.append((linkID, key, value))
            var read = found
            read.lastStatusText = "Delivered"
            return PublicParcelResponse(link: owned, package: read)
        }
        links.shopRead = { reads.append($0) }
        let storage = Memory()
        let device = DeviceParcels(client: links, storage: storage)
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport, device: device,
                                deviceOrders: DeviceOrders(defaults: defaults), deviceNotifications: quietNotifications(),
                                shopImportDefaults: defaults)
        XCTAssertNil(store.shopImportOwner, "Signed out, nobody's")
        XCTAssertNil(store.shopImportClient())
        session.showWelcome()

        // The guest's own owner keys the stores, made once and kept.
        let owner = try XCTUnwrap(store.shopImportOwner)
        XCTAssertEqual(store.shopImportOwner, owner)
        XCTAssertEqual(ShopImportGuest.existing(defaults), owner)
        let client = try XCTUnwrap(store.shopImportClient())
        XCTAssertNil(client.sample, "A guest's read offers no page to send")
        XCTAssertFalse(store.sendsShopPages)
        let rules = ShopImportRules(shop: "amazon", name: "Amazon", schema: 1, version: "test.1", enabled: true, samples: true,
                                    codes: [:], sites: [ShopImportSite(site: "amazon.fr", hosts: ["www.amazon.fr"], enabled: true)])
        let imports = ShopImports(defaults: defaults)
        let read = ShopRead(rules: rules, site: rules.sites[0], account: owner, served: "{}", reader: "", imports: imports,
                            sendsPages: store.sendsShopPages)
        XCTAssertEqual(read.store, shopDataStore(account: owner, site: "amazon.fr"))
        XCTAssertFalse(read.takesSamples)

        // A package of the site: looked up as from the shop, and the shop's.
        let adder = ShopRead.adder(store, client: client, account: owner,
                                   pace: ShopLookupPace(sleep: { _ in XCTFail("No wait for one") }))
        let parcel = try await adder.add("TESTPARCEL123789", "Desk lamp", .dhl, "amazon.fr", nil, nil, false)
        XCTAssertEqual(lookups.map(\.addedBy), [.shop])
        XCTAssertEqual(lookups.map(\.shopSite), ["amazon.fr"])
        XCTAssertEqual(parcel.id, parcelID)
        XCTAssertEqual(parcel.fromShop, FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(store.parcels.first?.shop?.site, "amazon.fr")
        XCTAssertEqual(store.parcels.first?.fromShop?.name, "Amazon")
        XCTAssertEqual(device.claims.first?.shop, "Amazon", "Signing in, the claim takes the shop along")
        XCTAssertEqual(ShopRead.holding(store, account: owner, site: "amazon.fr", imports: imports).followed.values.first, parcelID,
                       "The phone follows it from the site")

        // An order not shipped yet: kept here with its shop, day and stage.
        let order = try await adder.keepOrder("Rug", ShopOrderDetails(shop: "Amazon", orderedOn: "2026-12-08", stage: .preparing))
        XCTAssertEqual(store.orders, [order])
        XCTAssertEqual(order.fromShop, FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(order.orderedOn, "2026-12-08")
        XCTAssertEqual(order.stage, .preparing)
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), [order])

        // What its Track page said: to the link's own route, with its key, and the parcel takes the answer.
        try await adder.reading(parcelID, ShopReadingRequest(site: "amazon.fr", rulesVersion: "test.1"))
        XCTAssertEqual(readings.map(\.link), ["22222222222A"])
        XCTAssertEqual(readings.map(\.key), [key])
        XCTAssertEqual(readings.map(\.value.site), ["amazon.fr"])
        XCTAssertEqual(store.parcels.first?.lastStatusText, "Delivered")

        // Signed out of the shop: the site's parcels are paused here until a read reaches the orders again.
        try await client.result(ShopReadResultRequest(site: "amazon.fr", outcome: .signedOut))
        XCTAssertEqual(store.parcels.first?.shop?.paused, .signedOut)
        try await client.result(ShopReadResultRequest(site: "amazon.fr", outcome: .failed))
        try await client.result(ShopReadResultRequest(site: "amazon.de", outcome: .read))
        XCTAssertEqual(store.parcels.first?.shop?.paused, .signedOut, "A failed read, or another site's, leaves it")
        XCTAssertEqual(DeviceParcels(client: links, storage: storage).list().first?.shop?.paused, .signedOut, "Kept on this iPhone")
        try await client.result(ShopReadResultRequest(site: "amazon.fr", outcome: .nothing))
        XCTAssertNil(store.parcels.first?.shop?.paused)
        XCTAssertEqual(reads.map(\.outcome), [.signedOut, .failed, .read, .nothing], "Each counted")
    }

    /// A guest's parcel from a shop whose site this iPhone stopped reading says its updates stopped while only the
    /// phone's reads follow it, by why, as an account's does from the service: not one a carrier follows, nor one
    /// archived (which the pause passes over), nor once delivered; the next good read clears it.
    func testAGuestsShopParcelSaysItsUpdatesStoppedWhileThePhoneAloneFollowsIt() {
        func kept(_ linkID: String, _ package: PublicPackage, archived: String? = nil) -> DeviceParcel {
            var package = package
            package.shop = ParcelShop(site: "amazon.fr")
            return DeviceParcel(linkID: linkID, label: "Desk lamp", archivedAt: archived, parcel: Parcel(shared: package), checkedAt: Date(),
                                shop: "Amazon")
        }
        let phone = UUID(), carried = UUID(), archived = UUID(), delivered = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key, "22222222222C": key, "22222222222D": key]
        storage.parcels = [
            kept("22222222222A", package(phone, number: "TBA312345678901", carrier: .amazonLogistics, sync: .unsupported)),
            kept("22222222222B", package(carried)),
            kept("22222222222C", package(archived, number: "TBA312345678902", carrier: .amazonLogistics, sync: .unsupported),
                 archived: "2026-12-12T09:00:00Z"),
            kept("22222222222D", package(delivered, number: "TBA312345678903", carrier: .amazonLogistics, stage: .delivered, sync: .unsupported)),
        ]
        let device = DeviceParcels(client: client(Calls()), storage: storage)
        func stopped() -> [UUID: ShopPause] {
            Dictionary(uniqueKeysWithValues: device.list().compactMap { parcel in parcel.shopStopped.map { (parcel.id, $0) } })
        }
        XCTAssertEqual(stopped(), [:], "Read")

        for pause in ShopPause.allCases {
            device.pauseShop(site: "amazon.fr", pause)
            XCTAssertEqual(stopped(), [phone: pause])
            XCTAssertEqual(device.list().first { $0.id == phone }?.shopStoppedName, "Amazon")
        }
        XCTAssertEqual(device.list().first { $0.id == carried }?.shop?.paused, .disconnected, "Paused, a carrier follows it on")
        XCTAssertNil(device.list().first { $0.id == archived }?.shop?.paused)
        XCTAssertEqual(DeviceParcels(client: client(Calls()), storage: storage).list().first { $0.id == phone }?.shopStopped,
                       .disconnected, "Kept on this iPhone")
        device.pauseShop(site: "amazon.fr", nil)
        XCTAssertEqual(stopped(), [:], "Read again")
    }

    /// The guest routes: the rules with the last tag, 404 closed (a proxy's while the server restarts is no answer); a
    /// Track page's reading to the link's route with its owner key; a read's outcome to the reads route.
    func testAGuestsShopImportGoesToTheGuestRoutes() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var asked: [URLRequest] = []
        nonisolated(unsafe) var bodies: [String] = []
        nonisolated(unsafe) var answer: (Int, Data) = (404, Data(#"{"error":"Not found"}"#.utf8))
        PostcodeTestURLProtocol.handler = { request in
            asked.append(request)
            bodies.append(String(decoding: PostcodeTestURLProtocol.body(of: request), as: UTF8.self))
            return answer
        }
        let links = DeviceParcelClient.api(configuration: PostcodeTestURLProtocol.configuration, transport: transport)

        let closed = try await links.shopImport(nil)
        XCTAssertEqual(closed, .closed)
        XCTAssertEqual(asked.last?.url?.path, "/api/public/shop-import")
        XCTAssertEqual(asked.last?.url?.query, "schema=1")
        XCTAssertNil(asked.last?.value(forHTTPHeaderField: "If-None-Match"))
        answer = (304, Data())
        let unchanged = try await links.shopImport(#""tag-1""#)
        XCTAssertEqual(unchanged, .unchanged)
        XCTAssertEqual(asked.last?.value(forHTTPHeaderField: "If-None-Match"), #""tag-1""#)
        answer = (200, Data(#"{"schema":1,"shops":[]}"#.utf8))
        let rules = try await links.shopImport(nil)
        XCTAssertEqual(rules, .rules(ShopImportResponse(schema: 1, shops: []), tag: nil, served: [:]))
        answer = (404, Data("Not found".utf8))
        do {
            _ = try await links.shopImport(nil)
            XCTFail("A proxy's 404")
        } catch {}

        let id = UUID()
        answer = (200, try JSONEncoder.deliveryTracker.encode(PublicParcelResponse(link: link("22222222222A"), package: package(id))))
        let reading = try await links.shopReading("22222222222A", key, ShopReadingRequest(site: "amazon.fr", rulesVersion: "test.1"))
        XCTAssertEqual(reading?.package.id, id)
        XCTAssertEqual(asked.last?.httpMethod, "POST")
        XCTAssertEqual(asked.last?.url?.path, "/api/public/parcels/22222222222A/shop-reading")
        XCTAssertEqual(asked.last?.value(forHTTPHeaderField: "X-Parcel-Key"), key)
        XCTAssertTrue(bodies.last?.contains(#""site":"amazon.fr""#) == true)
        answer = (404, Data(#"{"error":"Parcel unavailable"}"#.utf8))
        let gone = try await links.shopReading("22222222222A", key, ShopReadingRequest(site: "amazon.fr", rulesVersion: "test.1"))
        XCTAssertNil(gone)

        answer = (200, Data(#"{"parcels":0}"#.utf8))
        try await links.shopRead(ShopReadResultRequest(site: "amazon.fr", outcome: .signedOut))
        XCTAssertEqual(asked.last?.url?.path, "/api/public/shop-import/reads")
        XCTAssertNil(asked.last?.value(forHTTPHeaderField: "X-Parcel-Key"))
        XCTAssertTrue(bodies.last?.contains(#""outcome":"signed_out""#) == true)
    }

    /// A page of a shop's site that is always its sign-in.
    @MainActor
    private final class SignInShopPage: ShopWebPage {
        weak var owner: ShopRead?
        var loads: [URL] = []
        func load(_ url: URL) {
            loads.append(url)
            Task { @MainActor [weak self] in self?.owner?.finished(url) }
        }
        func reload() {}
        func evaluate(_ script: String) async -> String? { #"{"schema":1,"page":"signIn","understood":true}"# }
    }

    /// Peek in the Mac's menu bar reads Import from shops' sites due every hour, by the rule it reads them by on
    /// opening: not before the site's last read is half an hour old, nor while the reader is in a read or sign-in of
    /// their own; each in a page of its own the menu bar gives it.
    func testTheMacsMenuBarReadsTheSitesDueEveryHourUnlessTheReaderIsInOne() async throws {
        XCTAssertEqual(ShopFinds.menuBarGap, .seconds(60 * 60))
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let rules = ShopImportRules(
            shop: "amazon", name: "Amazon", schema: 1, version: "test.1", enabled: true,
            paths: ShopImportRulesPaths(signIn: ["/ap/signin"], checks: [], orders: "/your-orders/orders",
                                        track: "/progress-tracker/package", share: "/progress-tracker/package/share"),
            codes: [:], sites: [ShopImportSite(site: "amazon.fr", hosts: ["www.amazon.fr"], enabled: true)])
        nonisolated(unsafe) var reads: [ShopReadResultRequest] = []
        var links = client(Calls())
        links.shopImport = { _ in .rules(ShopImportResponse(schema: 1, shops: [rules]), tag: nil, served: ["amazon": "{}"]) }
        links.shopRead = { reads.append($0) }
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: links, storage: Memory()), deviceOrders: DeviceOrders(defaults: defaults),
                                deviceNotifications: quietNotifications(), shopImportDefaults: defaults)
        let owner = try XCTUnwrap(store.shopImportOwner)
        var clock = Date(timeIntervalSince1970: 1_800_000_000)
        let connections = ShopConnections(defaults: defaults, now: { clock })
        connections.connected(owner, shop: "amazon", site: "amazon.fr")
        let finds = ShopFinds(now: { clock })
        let page = SignInShopPage()
        var sleeps: [Duration] = []
        var attached: [ShopRead] = []

        await finds.readFromMenuBar(
            store, store: ShopImportStore(), connections: connections, imports: ShopImports(defaults: defaults),
            sleep: { gap in
                sleeps.append(gap)
                switch sleeps.count {
                // Signed in 10 minutes before: not due yet.
                case 1: clock += 10 * 60
                // Due, with the reader in a read of their own.
                case 2:
                    clock += 60 * 60
                    finds.importing = true
                    XCTAssertFalse(finds.readsFromMenuBar)
                case 3:
                    finds.importing = false
                    XCTAssertTrue(finds.readsFromMenuBar)
                default: throw CancellationError()
                }
            },
            attach: { read in
                attached.append(read)
                page.owner = read
                read.page = page
            }
        )

        XCTAssertEqual(sleeps, Array(repeating: ShopFinds.menuBarGap, count: 4))
        XCTAssertEqual(attached.count, 1, "Read once due, with the reader in none")
        XCTAssertEqual(attached.first?.account, owner)
        XCTAssertEqual(page.loads.first?.host, "www.amazon.fr")
        XCTAssertFalse(attached.first?.takesSamples ?? true)
        XCTAssertEqual(connections.connections(owner).first?.state, .signedOut)
        for _ in 0..<50 where reads.isEmpty { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertEqual(reads.map(\.outcome), [.signedOut])
        XCTAssertNil(finds.going)
    }

    /// A page the shop refuses (403).
    @MainActor
    private final class RefusedShopPage: ShopWebPage {
        weak var owner: ShopRead?
        let failure: ShopReadFailure? = ShopReadFailure(reason: .http, status: 403)
        func load(_ url: URL) {
            Task { @MainActor [weak self] in self?.owner?.at(url, error: true) }
        }
        func reload() {}
        func evaluate(_ script: String) async -> String? { #"{"schema":1,"page":"other","understood":true}"# }
    }

    /// Orders a shop refuses while the Mac's menu bar reads them, where no page can show, are a read that failed: the
    /// site stays connected and is read again as Peek next comes to the front, however soon, where the refusal is the
    /// shop's check and waits for the reader.
    func testOrdersRefusedInTheMenuBarAreReadAgainAsPeekComesToTheFront() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let rules = ShopImportRules(
            shop: "amazon", name: "Amazon", schema: 1, version: "test.1", enabled: true,
            paths: ShopImportRulesPaths(signIn: ["/ap/signin"], checks: [], orders: "/your-orders/orders",
                                        track: "/progress-tracker/package", share: "/progress-tracker/package/share"),
            codes: [:], sites: [ShopImportSite(site: "amazon.fr", hosts: ["www.amazon.fr"], enabled: true)])
        nonisolated(unsafe) var reads: [ShopReadResultRequest] = []
        var links = client(Calls())
        links.shopImport = { _ in .rules(ShopImportResponse(schema: 1, shops: [rules]), tag: nil, served: ["amazon": "{}"]) }
        links.shopRead = { reads.append($0) }
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: links, storage: Memory()), deviceOrders: DeviceOrders(defaults: defaults),
                                deviceNotifications: quietNotifications(), shopImportDefaults: defaults)
        let owner = try XCTUnwrap(store.shopImportOwner)
        var clock = Date(timeIntervalSince1970: 1_800_000_000)
        let connections = ShopConnections(defaults: defaults, now: { clock })
        connections.connected(owner, shop: "amazon", site: "amazon.fr")
        clock += 60 * 60
        let finds = ShopFinds(now: { clock })
        let page = RefusedShopPage()
        let give = { (read: ShopRead) in
            page.owner = read
            read.page = page
        }
        let rulesStore = ShopImportStore(), imports = ShopImports(defaults: defaults)

        await finds.readDueFromMenuBar(store, store: rulesStore, connections: connections, imports: imports, attach: give)
        XCTAssertEqual(connections.connections(owner).first?.state, .connected)

        let screen = finds.$going.sink { read in read.map(give) }
        defer { screen.cancel() }
        await finds.readDue(owner, parcels: store, store: rulesStore, connections: connections, imports: imports)
        XCTAssertEqual(connections.connections(owner).first?.state, .check)
        for _ in 0..<50 where reads.count < 2 { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertEqual(reads.map(\.outcome), [.failed, .check])
        XCTAssertEqual(reads.map(\.failure?.status), [403, nil])
        XCTAssertNil(finds.going)
    }

    /// The orders page of a shop's site with one order not shipped yet, then its Track page: `opened` hears each address.
    @MainActor
    private final class UnshippedShopPage: ShopWebPage {
        weak var owner: ShopRead?
        let opened: (URL) -> Void
        private var current: URL?
        init(_ opened: @escaping (URL) -> Void) { self.opened = opened }
        func load(_ url: URL) {
            current = url
            opened(url)
            Task { @MainActor [weak self] in self?.owner?.finished(url) }
        }
        func reload() {}
        func evaluate(_ script: String) async -> String? {
            guard let current, let host = current.host else { return nil }
            guard current.path == "/your-orders/orders" else { return ShopReadingTests.notShipped }
            return """
            {"schema":1,"page":"orders","understood":true,"orders":[
              {"order":"402-0000000-0000002","placed":"2026-12-12","items":["Lampe de bureau LED"],"nothing":false,
               "packages":[{"order":"402-0000000-0000002","shipment":"SynthShip03","item":null,"index":"0",
                 "track":"https://\(host)/progress-tracker/package?orderId=402-0000000-0000002&shipmentId=SynthShip03&packageIndex=0",
                 "items":["Lampe de bureau LED"],"status":"Expédition prévue demain"}]}]}
            """
        }
    }

    /// Someone signs in on this device, or signs out, while a site is read in the menu bar: what the read found is kept
    /// for no one, no line tells of it, the service doesn't hear how it ended, and the sites left aren't read. Otherwise
    /// the round reads both.
    func testAShopsReadStopsOnceWhomItIsForIsSignedOut() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
        let rules = ShopImportRules(
            shop: "amazon", name: "Amazon", schema: 1, version: "test.1", enabled: true,
            paths: ShopImportRulesPaths(signIn: ["/ap/signin"], checks: [], orders: "/your-orders/orders",
                                        track: "/progress-tracker/package", share: "/progress-tracker/package/share"),
            codes: [:], sites: ["amazon.fr", "amazon.de"].map { ShopImportSite(site: $0, hosts: ["www.\($0)"], enabled: true) })
        for leaves in [false, true] {
            let (defaults, suite) = defaults()
            defer { defaults.removePersistentDomain(forName: suite) }
            nonisolated(unsafe) var reads: [ShopReadResultRequest] = []
            var links = client(Calls())
            links.shopImport = { _ in .rules(ShopImportResponse(schema: 1, shops: [rules]), tag: nil, served: ["amazon": "{}"]) }
            links.shopRead = { reads.append($0) }
            let configuration = PostcodeTestURLProtocol.configuration
            let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
            defer { session.forceSignOut() }
            session.showWelcome()
            let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                    device: DeviceParcels(client: links, storage: Memory()), deviceOrders: DeviceOrders(defaults: defaults),
                                    deviceNotifications: quietNotifications(), shopImportDefaults: defaults)
            let owner = try XCTUnwrap(store.shopImportOwner)
            var clock = Date(timeIntervalSince1970: 1_800_000_000)
            let connections = ShopConnections(defaults: defaults, now: { clock })
            for site in rules.sites { connections.connected(owner, shop: "amazon", site: site.site) }
            clock += 60 * 60
            let finds = ShopFinds(now: { clock })
            let page = UnshippedShopPage { url in
                if leaves, url.path != "/your-orders/orders" { session.forceSignOut() }
            }
            var attached: [String] = []
            await finds.readDueFromMenuBar(store, store: ShopImportStore(), connections: connections, imports: ShopImports(defaults: defaults)) { read in
                attached.append(read.site.site)
                page.owner = read
                read.page = page
            }
            XCTAssertNil(finds.going)
            if leaves {
                XCTAssertEqual(attached.count, 1)
                XCTAssertTrue(DeviceOrders(defaults: defaults).load().isEmpty)
                XCTAssertTrue(finds.found.isEmpty)
                try await Task.sleep(for: .milliseconds(100))
                XCTAssertTrue(reads.isEmpty)
            } else {
                XCTAssertEqual(Set(attached), ["amazon.fr", "amazon.de"])
                XCTAssertEqual(DeviceOrders(defaults: defaults).load().map(\.label), ["Lampe de bureau LED", "Lampe de bureau LED"])
                XCTAssertEqual(finds.found.map(\.added), [1, 1])
            }
        }
    }

    /// What a read adds is for whom it began: once someone else is signed in, or no one, each of its calls gives up
    /// before the service or this device is told anything, a guest's after its wait for room too; signed in again, the
    /// same reader's go on.
    func testAReadsFindsReachOnlyWhomItBeganFor() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var signedIn = Data()
        nonisolated(unsafe) var asked: [String] = []
        PostcodeTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            if path == "/auth/v1/verify" { return (200, signedIn) }
            if path.hasPrefix("/api/"), request.httpMethod != "GET" { asked.append("\(request.httpMethod ?? "") \(path)") }
            return (404, Data(#"{"error":"Not found"}"#.utf8))
        }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        nonisolated(unsafe) var lookups = 0
        var links = client(Calls())
        links.lookup = { _ in
            lookups += 1
            throw DeliveryAPIError.invalidResponse
        }
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: links, storage: Memory()), deviceOrders: DeviceOrders(defaults: defaults),
                                deviceNotifications: quietNotifications(), shopImportDefaults: defaults)
        let first = AuthUser(id: UUID(), email: "first@example.com", isAnonymous: false)
        let second = AuthUser(id: UUID(), email: "second@example.com", isAnonymous: false)
        func signIn(_ user: AuthUser) async throws {
            signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
                accessToken: "access", tokenType: "bearer", expiresIn: 3600,
                expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
            ))
            try await session.verifyCode(email: user.email ?? "", code: "123456")
        }
        func givesUp(_ what: String, _ call: () async throws -> Void) async {
            do {
                try await call()
                XCTFail("\(what) went on")
            } catch {
                XCTAssertTrue(error is CancellationError, "\(what): \(error)")
            }
        }
        let parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "Desk lamp", carrier: .dhl, createdAt: "2026-12-11T09:00:00Z",
                            syncStatus: .ok, dpdPostcode: nil, notificationsMuted: false)

        // A guest's lookup waits for room in the minute; someone signs in meanwhile.
        let guest = try XCTUnwrap(store.shopImportOwner)
        var clock = Date(timeIntervalSince1970: 1_800_000_000)
        let pace = ShopLookupPace(now: { clock }, sleep: { wait in
            clock += wait
            try await signIn(first)
        })
        for _ in 0..<ShopLookupPace.perMinute { try await pace.run {} }
        let guests = ShopRead.adder(store, client: store.shopImportClient(), account: guest, pace: pace)
        await givesUp("The guest's Add") { _ = try await guests.add("TESTPARCEL123789", "Desk lamp", .dhl, "amazon.fr", nil, nil, false) }
        XCTAssertEqual(store.shopImportOwner, first.id)
        XCTAssertEqual(lookups, 0)

        // An account's read, which it signs out of, then someone else signs in.
        let adder = ShopRead.adder(store, client: store.shopImportClient(), account: first.id)
        for next in [nil, second] {
            session.forceSignOut()
            session.showWelcome()
            if let next { try await signIn(next) }
            asked = []
            await givesUp("Add") { _ = try await adder.add("TESTPARCEL123789", "Desk lamp", .dhl, "amazon.fr", nil, nil, false) }
            await givesUp("An order") { _ = try await adder.keepOrder("Rug", ShopOrderDetails(shop: "Amazon", orderedOn: nil, stage: .preparing)) }
            await givesUp("A reading") { try await adder.reading(parcel.id, ShopReadingRequest(site: "amazon.fr", rulesVersion: "test.1")) }
            await givesUp("A share link given") { try await adder.follow(parcel, .amazonOrder, "https://www.amazon.fr/progress-tracker/share/synthetic") }
            await givesUp("The shop's name") { try await adder.describe(parcel, ShopDescription(shop: "Amazon")) }
            let link = await adder.link("https://www.amazon.fr/progress-tracker/share/synthetic")
            XCTAssertNil(link)
            XCTAssertEqual(asked, [])
            XCTAssertEqual(lookups, 0)
            XCTAssertTrue(store.orders.isEmpty)
        }

        // The reader signs in again: the service is asked.
        session.forceSignOut()
        session.showWelcome()
        try await signIn(first)
        asked = []
        _ = try? await adder.keepOrder("Rug", ShopOrderDetails(shop: "Amazon", orderedOn: nil, stage: .preparing))
        XCTAssertEqual(asked, ["POST /api/orders"])
    }

    /// Orders stored before they had a shop, day or stage still read, and a stage this version doesn't know is left out
    /// with its date; the rest of the order stays.
    func testOrdersStoredWithoutAShopOrWithAnUnknownStageStillRead() throws {
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let first = UUID(), second = UUID(), third = UUID()
        let stored = """
        [{"id":"\(first.uuidString)","name":"Rain jacket","note":"Size M","createdAt":"2026-12-10T09:00:00Z"},
         {"id":"\(second.uuidString)","name":"Desk lamp","note":null,"createdAt":"2026-12-10T10:00:00Z","shop":"Temu",
          "orderedOn":"2026-12-08","stage":"lost_at_sea","stageAt":"2026-12-10T10:00:00Z"},
         {"id":"\(third.uuidString)","name":"Tent","createdAt":"2026-12-10T11:00:00Z","shop":"Nordic Tents","stage":"shipped",
          "stageAt":"2026-12-11T08:00:00Z"},
         {"name":"No id"}]
        """
        defaults.set(Data(stored.utf8), forKey: "sdt.deviceOrders.v1")
        XCTAssertEqual(DeviceOrders(defaults: defaults).load(), [
            ParcelOrder(id: first, label: "Rain jacket", note: "Size M", createdAt: "2026-12-10T09:00:00Z"),
            ParcelOrder(id: second, label: "Desk lamp", createdAt: "2026-12-10T10:00:00Z", fromShop: FromShop(id: .temu, name: "Temu"),
                        orderedOn: "2026-12-08"),
            ParcelOrder(id: third, label: "Tent", createdAt: "2026-12-10T11:00:00Z", fromShop: FromShop(id: nil, name: "Nordic Tents"),
                        stage: .shipped, stageAt: "2026-12-11T08:00:00Z"),
        ])
    }

    /// Each start of an account brings the orders a guest kept on this iPhone into it, oldest first and as moved: one kept
    /// leaves the device, one the account has no room for stays for a later start, and any other failure stops until
    /// then. Moved, they are no new orders for the counts. Signing out leaves the account's on the service.
    /// Add open for a guest's order adds its number right after the sign-in, before the order has joined the account: it
    /// joins first, once, and its number turns it into the parcel. Where it can't join, the parcel takes its note.
    func testANumberGivenRightAfterSigningInLeavesNoOrderBeside() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "Tent", carrier: .dhl, createdAt: "2026-12-11T09:00:00Z",
                            syncStatus: .ok, dpdPostcode: nil, notificationsMuted: false)
        let created = try JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: parcel, jobIDs: []))
        let described = try JSONEncoder.deliveryTracker.encode(parcel)
        for joins in [true, false] {
            let account = UUID()
            nonisolated(unsafe) var asked: [String] = []
            PostcodeTestURLProtocol.handler = { request in
                let path = request.url?.path ?? ""
                if path == "/auth/v1/verify" { return (200, signedIn) }
                if request.httpMethod != "GET" { asked.append("\(request.httpMethod ?? "") \(path)") }
                switch (request.httpMethod, path) {
                case ("POST", "/api/orders"):
                    let json = #"{"id":"\#(account.uuidString.lowercased())","label":"Tent","note":null,"created_at":"2026-12-11T09:00:00.000Z"}"#
                    return joins ? (201, Data(json.utf8)) : (500, Data(#"{"error":"Unavailable"}"#.utf8))
                case ("POST", _) where path.hasSuffix("/number"):
                    return joins ? (201, created) : (404, Data(#"{"error":"Order not found"}"#.utf8))
                case ("POST", "/api/packages"): return (201, created)
                case ("PATCH", _): return (200, described)
                default: return (404, Data())
                }
            }
            let (defaults, suite) = defaults()
            defer { defaults.removePersistentDomain(forName: suite) }
            let orders = DeviceOrders(defaults: defaults)
            let order = ParcelOrder(id: UUID(), label: "Tent", note: "Green", createdAt: "2026-12-10T11:00:00Z")
            orders.save([order])
            let configuration = PostcodeTestURLProtocol.configuration
            let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
            defer { session.forceSignOut() }
            session.showWelcome()
            let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                    device: DeviceParcels(client: client(Calls()), storage: Memory()), deviceOrders: orders,
                                    deviceNotifications: quietNotifications(), shopImportDefaults: defaults)
            await store.loadOrders()
            try await session.verifyCode(email: "test@example.com", code: "123456")
            if joins {
                async let start: Void = store.bringDeviceOrdersAlong()
                try await store.add(trackingNumber: "TESTPARCEL123789", label: "Tent", carrier: .dhl, trackingURL: nil, dpdPostcode: nil, orderID: order.id)
                await start
                XCTAssertEqual(asked, ["POST /api/orders", "POST /api/orders/\(account.uuidString.lowercased())/number"])
            } else {
                try await store.add(trackingNumber: "TESTPARCEL123789", label: "Tent", carrier: .dhl, trackingURL: nil, dpdPostcode: nil, orderID: order.id)
                XCTAssertEqual(asked, ["POST /api/orders", "POST /api/orders/\(order.id.uuidString.lowercased())/number", "POST /api/packages",
                                       "PATCH /api/packages/\(parcel.id.uuidString)"])
            }
            XCTAssertEqual(orders.load(), [])
        }
    }

    func testSigningInBringsTheOrdersKeptOnThisIPhoneIntoTheAccount() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        nonisolated(unsafe) var moved: [String] = []
        nonisolated(unsafe) var ids: [String: UUID] = [:]
        nonisolated(unsafe) var answers: [String: Int] = ["Rain jacket": 201, "Desk lamp": 409, "Tent": 201]
        nonisolated(unsafe) var numbered: [String] = []
        PostcodeTestURLProtocol.handler = { request in
            switch (request.httpMethod, request.url?.path) {
            case ("POST", "/auth/v1/verify"): return (200, signedIn)
            case ("POST", let path?) where path.hasSuffix("/number"):
                numbered.append(path)
                return (500, Data())
            case ("POST", "/api/orders"):
                let body = (try? JSONSerialization.jsonObject(with: PostcodeTestURLProtocol.body(of: request))) as? [String: Any] ?? [:]
                let label = body["label"] as? String ?? "-"
                let shop = [body["shop"], body["ordered_on"], body["stage"]].compactMap { $0 as? String }.joined(separator: " ")
                moved.append("\(label) \(body["note"] as? String ?? "-") \(body["from_device"] as? Bool == true ? "from device" : "kept")"
                             + (shop.isEmpty ? "" : " \(shop)") + (body["stage_at"] == nil ? "" : " stage_at"))
                let status = answers[label] ?? 500
                let id = UUID()
                if status == 201 { ids[label] = id }
                let json = #"{"id":"\#(id.uuidString.lowercased())","label":"\#(label)","note":null,"created_at":"2026-12-11T09:00:00.000Z"}"#
                return (status, Data(status == 201 ? json.utf8 : #"{"error":"No room"}"#.utf8))
            default: return (404, Data())
            }
        }
        let (defaults, suite) = defaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        let orders = DeviceOrders(defaults: defaults)
        // A day the service takes: within the last two years.
        let days = DateFormatter()
        days.locale = Locale(identifier: "en_US_POSIX")
        days.timeZone = TimeZone(identifier: "UTC")
        days.dateFormat = "yyyy-MM-dd"
        let recent = days.string(from: Date().addingTimeInterval(-6 * 86_400))
        let kept = [ParcelOrder(id: UUID(), label: "Rain jacket", note: "Size M", createdAt: "2026-12-10T09:00:00Z"),
                    ParcelOrder(id: UUID(), label: "Desk lamp", createdAt: "2026-12-10T10:00:00Z"),
                    ParcelOrder(id: UUID(), label: "Tent", createdAt: "2026-12-10T11:00:00Z", fromShop: FromShop(id: .temu, name: "Temu"),
                                orderedOn: recent, stage: .shipped, stageAt: "2026-12-10T11:00:00Z")]
        orders.save(kept)
        // The Tent was kept from a line of a shop's pick list, which moved into the account as the guest signed in.
        ShopImports(defaults: defaults).order(user.id, site: "temu.com", key: "tent", id: kept[2].id)
        let configuration = PostcodeTestURLProtocol.configuration
        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        session.showWelcome()
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: client(Calls()), storage: Memory()), deviceOrders: orders,
                                deviceNotifications: quietNotifications(), shopImportDefaults: defaults)
        await store.loadOrders()
        XCTAssertEqual(store.orders, kept)

        try await session.verifyCode(email: "test@example.com", code: "123456")
        XCTAssertEqual(store.orders, [], "An account's orders are its own, read from the service")
        await store.bringDeviceOrdersAlong()
        // Each with its shop, day and stage, as an account keeps them; the service dates the stage.
        XCTAssertEqual(moved, ["Rain jacket Size M from device", "Desk lamp - from device", "Tent - from device Temu \(recent) shipped"])
        XCTAssertEqual(orders.load(), [kept[1]], "The one the account had no room for stays")
        // The line follows its order to the id the account gave it: its number still turns it into a parcel.
        let tent = try XCTUnwrap(ids["Tent"])
        XCTAssertEqual(ShopImports(defaults: defaults).of(user.id, site: "temu.com")["tent"]?.order, tent)
        // So does its number, from Add open for the order since before the guest signed in.
        _ = try? await store.add(trackingNumber: "TESTPARCEL123789", label: "Tent", carrier: .dhl, trackingURL: nil, dpdPostcode: nil,
                                 orderID: kept[2].id)
        XCTAssertEqual(numbered, ["/api/orders/\(tent.uuidString.lowercased())/number"])

        // Any other failure stops until the next start.
        answers = [:]
        moved = []
        orders.save(kept)
        await store.bringDeviceOrdersAlong()
        XCTAssertEqual(moved, ["Rain jacket Size M from device"])
        XCTAssertEqual(orders.load(), kept)

        // Moved, they are no new orders for the counts.
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertNil(catalog.event(path: "/api/orders", method: "POST",
                                   body: try JSONEncoder.deliveryTracker.encode(ParcelOrderKeep(moving: kept[2]))))
        XCTAssertEqual(catalog.event(path: "/api/orders", method: "POST", body: Data(#"{"label":"Tent"}"#.utf8)), "order-add")
        XCTAssertEqual(catalog.event(path: "/api/orders", method: "POST", body: Data(#"{"label":"Tent","from_device":false}"#.utf8)), "order-add")

        // Signed out, this iPhone shows its own orders again, and none of the account's.
        session.forceSignOut()
        XCTAssertEqual(store.orders, [])
        session.showWelcome()
        XCTAssertEqual(store.orders, kept)
        XCTAssertTrue(store.keepsOrders)
    }

    // MARK: - Marked delivered here

    /// The link's answer with one scan at `at` in `stage`.
    private func scanned(_ id: UUID, _ stage: TrackingStage, at: String) -> PublicPackage {
        var answer = package(id)
        answer.trackingEvents = [TrackingEvent(id: UUID(), packageID: id, stage: stage, description: "", occurredAt: at)]
        return answer
    }

    /// A guest's mark stays on this iPhone beside the link: the board shows the parcel delivered, the link is read without
    /// a look while it stands (by hand, it is checked), and the service learns nothing of it.
    func testAGuestsMarkIsKeptHereAndItsLinkIsReadWithoutALook() async throws {
        let id = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key, "22222222222B": key]
        let other = UUID()
        storage.parcels = [ownLookup("22222222222A", id, checkedAt: .now), ownLookup("22222222222B", other, checkedAt: .now)]
        let calls = Calls()
        let answers = ["22222222222A": PublicParcelResponse(link: link("22222222222A"), package: package(id)),
                       "22222222222B": PublicParcelResponse(link: link("22222222222B"), package: package(other))]
        var clock = DateParser.date("2026-10-05T08:00:00Z")!
        let device = DeviceParcels(client: client(calls, read: { answers[$0] }), storage: storage, now: { clock })

        XCTAssertTrue(device.ownsDelivery(id: id))
        let marked = try device.setMarkedDelivered(id: id, true)
        XCTAssertEqual(marked.markedDeliveredAt, "2026-10-05T08:00:00Z")
        XCTAssertTrue(marked.isDelivered)
        XCTAssertEqual(marked.trackingEvents.count, 1, "The mark is no scan")
        XCTAssertEqual(device.list().first { $0.id == id }?.currentStage, .delivered)
        XCTAssertEqual(storage.parcels.first { $0.linkID == "22222222222A" }?.markedDeliveredAt, marked.markedDeliveredAt)
        XCTAssertEqual(device.markedDeliveredAt(linkID: "22222222222A"), marked.markedDeliveredAt)
        // Marked again, it keeps its first moment.
        clock += 3_600
        XCTAssertEqual(try device.setMarkedDelivered(id: id, true).markedDeliveredAt, marked.markedDeliveredAt)
        XCTAssertEqual(calls.all, [], "The mark is this iPhone's alone")

        try await device.refresh(all: true)
        XCTAssertEqual(calls.all.sorted(), ["read 22222222222A k hidden", "read 22222222222B k"])
        try await device.refresh(all: true, read: .byHand)
        XCTAssertEqual(calls.all.dropFirst(2).sorted(), ["read 22222222222A k by hand", "read 22222222222B k by hand"])
        // A read that doesn't overtake it keeps it.
        XCTAssertEqual(device.markedDeliveredAt(linkID: "22222222222A"), marked.markedDeliveredAt)

        // Taken back, the parcel is on its way again and its link is read as before.
        XCTAssertNil(try device.setMarkedDelivered(id: id, false).markedDeliveredAt)
        XCTAssertEqual(device.list().first { $0.id == id }?.currentStage, .inTransit)
        try await device.refresh(all: true, only: id)
        XCTAssertEqual(calls.all.last, "read 22222222222A k")
    }

    /// A package its shop says arrived is a guest's marked delivered from the first list that holds it; one whose carrier
    /// says how it ended, or that only this iPhone follows, is added as it is.
    func testAPackageItsShopSaysArrivedIsAddedMarkedHere() async throws {
        for (stage, sync, marked) in [(nil, .ok, true), (.inTransit, .ok, true), (.returned, .ok, false), (nil, .unsupported, false)]
            as [(TrackingStage?, SyncStatus, Bool)] {
            let transport = PostcodeTestURLProtocol.transport()
            defer { transport.invalidateAndCancel() }
            PostcodeTestURLProtocol.handler = { _ in (404, Data()) }
            let id = UUID()
            let answer = PublicLookupResponse(link: link("22222222222A"), key: key, package: package(id, stage: stage, sync: sync))
            let device = DeviceParcels(client: client(Calls(), lookup: answer), storage: Memory())
            let configuration = PostcodeTestURLProtocol.configuration
            let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
            defer { session.forceSignOut() }
            session.showWelcome()
            let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                    device: device, deviceNotifications: quietNotifications())
            var shown: [Bool] = []
            let watching = store.$parcels.sink { shown += $0.map(\.isMarkedDelivered) }
            defer { watching.cancel() }

            let parcel = try await store.add(trackingNumber: "TESTPARCEL123789", label: "Kettle", carrier: .dhl, trackingURL: nil,
                                             dpdPostcode: nil, shopSite: "amazon.fr", delivered: true)
            XCTAssertEqual(parcel.isMarkedDelivered, marked)
            XCTAssertEqual(Set(shown), [marked], "The list never shows it otherwise")
            XCTAssertEqual(device.markedDeliveredAt(linkID: "22222222222A") != nil, marked)
        }
    }

    func testOnlyTheIPhonesOwnUpdatedLookupIsMarkedHere() throws {
        let own = UUID()
        let followed = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [ownLookup("22222222222A", own, checkedAt: .now),
                           DeviceParcel(linkID: "22222222222B", label: "", archivedAt: nil, parcel: Parcel(shared: package(followed)),
                                        checkedAt: .now, viewer: true)]
        let device = DeviceParcels(client: client(Calls()), storage: storage)
        XCTAssertTrue(device.ownsDelivery(id: own))
        XCTAssertFalse(device.ownsDelivery(id: followed), "Someone else's parcel is theirs to mark")
        XCTAssertThrowsError(try device.setMarkedDelivered(id: followed, true))
        XCTAssertFalse(device.ownsDelivery(id: UUID()))
    }

    /// The mark goes once the link's scans say delivered or returned, or show one newer than it.
    func testAGuestsMarkGoesOnceTheLinksScansOvertakeIt() async throws {
        for (stage, at) in [(TrackingStage.delivered, "2026-10-03T08:00:00Z"), (.returned, "2026-10-03T08:00:00Z"),
                            (.inTransit, "2026-10-06T08:00:00Z")] {
            let id = UUID()
            let storage = Memory()
            storage.keys = ["22222222222A": key]
            storage.parcels = [ownLookup("22222222222A", id, checkedAt: .now)]
            let answer = PublicParcelResponse(link: link("22222222222A"), package: scanned(id, stage, at: at))
            let device = DeviceParcels(client: client(Calls(), read: { _ in answer }), storage: storage,
                                       now: { DateParser.date("2026-10-05T08:00:00Z")! })
            _ = try device.setMarkedDelivered(id: id, true)

            try await device.refresh(all: true)

            XCTAssertNil(device.markedDeliveredAt(linkID: "22222222222A"), "\(stage)")
            XCTAssertNil(storage.parcels.first?.markedDeliveredAt, "\(stage)")
            XCTAssertNil(device.list().first?.markedStep, "\(stage)")
            XCTAssertEqual(device.list().first?.currentStage, stage)
        }
    }

    /// A scan the carrier dated ahead was there as its reader marked the parcel: it doesn't take the mark back.
    func testAGuestsMarkStandsOverAScanDatedAheadBeforeIt() async throws {
        let id = UUID()
        let storage = Memory()
        storage.keys = ["22222222222A": key]
        storage.parcels = [ownLookup("22222222222A", id, checkedAt: .now)]
        var answer = PublicParcelResponse(link: link("22222222222A"), package: scanned(id, .outForDelivery, at: "2026-10-05T14:00:00Z"))
        let device = DeviceParcels(client: client(Calls(), read: { _ in answer }), storage: storage,
                                   now: { DateParser.date("2026-10-05T08:00:00Z")! })
        try await device.refresh(all: true)
        _ = try device.setMarkedDelivered(id: id, true)

        try await device.refresh(all: true)
        XCTAssertNotNil(device.markedDeliveredAt(linkID: "22222222222A"))
        XCTAssertEqual(device.list().first?.currentStage, .delivered)

        // What the carrier says after that does.
        XCTAssertNotNil(device.markedDeliveredAt(linkID: "22222222222A", under: Parcel(shared: answer.package).trackingEvents))
        answer = PublicParcelResponse(link: link("22222222222A"), package: scanned(id, .failedAttempt, at: "2026-10-05T15:00:00Z"))
        XCTAssertNil(device.markedDeliveredAt(linkID: "22222222222A", under: Parcel(shared: answer.package).trackingEvents))
        try await device.refresh(all: true)
        XCTAssertNil(device.markedDeliveredAt(linkID: "22222222222A"))
        XCTAssertEqual(device.list().first?.currentStage, .failedAttempt)
    }

    /// Signing in, a link marked here is marked on the account's parcel the claim made of it.
    func testAMarkMadeHereIsMarkedOnTheAccountThatTakesTheParcel() async throws {
        let (store, session, device, _) = try signingIn(["22222222222A", "22222222222B"], into: AccountRoom(2))
        defer { session.forceSignOut() }
        let marked = try XCTUnwrap(device.list().first { $0.trackingNumber == "TESTPARCEL123000" }, "Link A's parcel")
        _ = try device.setMarkedDelivered(id: marked.id, true)
        let asked = Calls()
        let answer = PostcodeTestURLProtocol.handler
        PostcodeTestURLProtocol.handler = { request in
            if request.httpMethod == "PUT" || request.httpMethod == "DELETE" {
                asked.add("\(request.httpMethod ?? "") \(request.url?.path ?? "")")
            }
            return answer?(request) ?? (404, Data())
        }

        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.claimDeviceParcels()

        XCTAssertEqual(asked.all.count, 1)
        let call = try XCTUnwrap(asked.all.first)
        XCTAssertTrue(call.hasPrefix("PUT /api/packages/") && call.hasSuffix("/delivered"), call)
        XCTAssertFalse(call.contains(marked.id.uuidString), "The account's parcel, not the link's")
        XCTAssertEqual(device.claims, [])
    }
}

private final class PostcodeTestSessionPersistence: SessionPersistence {
    var data: Data?
    func save<T: Encodable>(_ value: T) throws { data = try JSONEncoder.deliveryTracker.encode(value) }
    func load<T: Decodable>() -> T? { data.flatMap { try? JSONDecoder.deliveryTracker.decode(T.self, from: $0) } }
    func delete() { data = nil }
}

private final class PostcodeTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var handler: ((URLRequest) -> (Int, Data))?
    /// True for a request that gets no answer, which only cancelling it ends.
    nonisolated(unsafe) static var held: ((URLRequest) -> Bool)?
    /// True for a request answered once the test calls what this is given.
    nonisolated(unsafe) static var later: ((URLRequest, @escaping () -> Void) -> Bool)?
    /// True for a request whose connection is lost before an answer.
    nonisolated(unsafe) static var unanswered: ((URLRequest) -> Bool)?
    /// The device has no line: every request fails at once.
    nonisolated(unsafe) static var offline = false

    @MainActor static var configuration: AppConfiguration {
        AppConfiguration(mode: .api, apiBaseURL: URL(string: "https://postcodes.test")!, supabaseURL: URL(string: "https://postcodes.test")!,
                         supabasePublishableKey: "public", googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
                         appGroupIdentifier: "postcodes.test")
    }

    static func transport() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [PostcodeTestURLProtocol.self]
        return URLSession(configuration: configuration)
    }

    /// One transport for tests that build several stores on it, as a relaunch does.
    static let shared = transport()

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

    override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "postcodes.test" }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        if Self.held?(request) == true { return }
        if Self.offline || Self.unanswered?(request) == true {
            client?.urlProtocol(self, didFailWithError: URLError(Self.offline ? .notConnectedToInternet : .networkConnectionLost))
            return
        }
        if Self.later?(request, { self.answer() }) == true { return }
        answer()
    }
    private func answer() {
        let (status, data) = Self.handler?(request) ?? (500, Data())
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil,
                                                              headerFields: ["Content-Type": "application/json"])!, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: data)
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}

/// XCTAssertThrowsError for an expression that awaits.
@MainActor
private func XCTAssertThrowsErrorAsync<T>(_ expression: @autoclosure () async throws -> T, file: StaticString = #filePath, line: UInt = #line) async {
    do { _ = try await expression(); XCTFail("No error was thrown", file: file, line: line) } catch {}
}

/// Holds each read of a parcel until it is let go.
private final class ReadGate: @unchecked Sendable {
    private let lock = NSLock()
    private var waiting: [(link: String, go: CheckedContinuation<Void, Never>)] = []
    private var links: [String] = []
    private var peak = 0

    var held: [String] { lock.withLock { waiting.map(\.link) } }
    var asked: [String] { lock.withLock { links } }
    /// The most held at one time.
    var most: Int { lock.withLock { peak } }

    func pass(_ link: String) async {
        await withCheckedContinuation { go in
            lock.withLock {
                links.append(link)
                waiting.append((link, go))
                peak = max(peak, waiting.count)
            }
        }
    }

    func release(_ link: String) {
        lock.withLock { waiting.firstIndex { $0.link == link }.map { waiting.remove(at: $0) } }?.go.resume()
    }
}

/// Holds the first notification request on each token until it is released; later ones go through.
private actor AlertGate {
    private var seen: Set<String> = []
    private var held: [String: CheckedContinuation<Void, Never>] = [:]
    private var arrivals: [String: [CheckedContinuation<Void, Never>]] = [:]

    func pass(_ token: String) async {
        guard seen.insert(token).inserted else { return }
        arrivals.removeValue(forKey: token)?.forEach { $0.resume() }
        await withCheckedContinuation { held[token] = $0 }
    }

    /// Returns once the first request on the token is held.
    func arrived(_ token: String) async {
        guard !seen.contains(token) else { return }
        await withCheckedContinuation { arrivals[token, default: []].append($0) }
    }

    func release(_ token: String) { held.removeValue(forKey: token)?.resume() }
}
