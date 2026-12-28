import XCTest
@testable import PeekDeliveryTracker

final class AnalyticsTests: XCTestCase {
    func testSharedCatalogExcludesPollingAndPrivateInputs() throws {
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertEqual(catalog.event(path: "/api/packages/private-id?token=secret", method: "PATCH", body: nil), "parcel-rename")
        // The shop and note a read of a shop writes on a parcel count as that, not as a rename.
        XCTAssertNil(catalog.event(path: "/api/packages/private-id", method: "PATCH", body: Data("{\"shop\":\"Amazon\",\"note\":\"Kettle\"}".utf8)))
        XCTAssertEqual(catalog.event(path: "/api/packages/private-id", method: "PATCH", body: Data("{\"label\":\"Kettle\",\"shop\":null}".utf8)), "parcel-rename")
        XCTAssertNil(catalog.event(path: "/api/sync/jobs?ids=private", method: "GET", body: nil))
        XCTAssertNil(catalog.event(path: "/api/push/devices", method: "POST", body: Data("{\"token\":\"secret\"}".utf8)))
        XCTAssertEqual(catalog.event(path: "/api/friends", method: "POST", body: Data("{\"action\":\"accept_invite\",\"code\":\"secret\"}".utf8)), "friend-invite-accept")
        XCTAssertNil(catalog.event(path: "/api/friends", method: "POST", body: Data("{\"action\":\"private nickname\"}".utf8)))
        for operation in catalog.operations { XCTAssertTrue(catalog.actions.contains(operation.event)) }
    }

    func testDeliveryEmailNamesAreInTheSharedCatalog() throws {
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        // A name the catalog does not list is never sent.
        for name in ["email-delivery-change", "email-offer-accept", "email-offer-decline", "email-example-open"] {
            XCTAssertTrue(catalog.actions.contains(name), name)
        }
        XCTAssertEqual(catalog.event(path: "/api/packages/private-id/notifications", method: "PATCH", body: Data("{\"emailMuted\":true}".utf8)), "parcel-notifications-change")
        XCTAssertEqual(catalog.event(path: "/api/push/preferences", method: "PATCH", body: Data("{\"emailOnDelivery\":true}".utf8)), "notifications-preferences")
        XCTAssertNil(catalog.event(path: "/api/push/preferences", method: "GET", body: nil))
        // The device's time zone alone is told by the app itself, not chosen in Settings.
        XCTAssertNil(catalog.event(path: "/api/push/preferences", method: "PATCH", body: Data("{\"timezone\":\"Asia/Tokyo\"}".utf8)))
        XCTAssertEqual(catalog.event(path: "/api/push/preferences", method: "PATCH", body: Data("{\"clock\":\"12\",\"timezone\":\"Asia/Tokyo\"}".utf8)),
                       "notifications-preferences")
    }

    func testCarrierLinksCountShownAndFollowedInTheSharedCatalog() throws {
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        // A carrier's claim page under a delivered parcel that never came: as it shows and as it is followed.
        for name in ["parcel-carrier-claim", "parcel-carrier-claim-shown"] {
            XCTAssertTrue(catalog.actions.contains(name), name)
        }
    }

    func testChatGPTsListingCountsShownAndFollowedInTheSharedCatalog() throws {
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        for name in ["chatgpt-listing-shown", "chatgpt-listing-open"] { XCTAssertTrue(catalog.actions.contains(name), name) }
    }

    func testAFailedAddIsCountedWithOneFixedWord() throws {
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        for event in AddFailure.events { XCTAssertTrue(catalog.actions.contains(event), event) }
        let cases: [(Error, Int?, AddFailure)] = [
            (DeliveryAPIError.duplicateTracking(UUID()), 409, .duplicate),
            (DeliveryAPIError.service("Your delivery box has reached its parcel limit"), 409, .limit),
            (DeliveryAPIError.rateLimited(30), 429, .limit), (DeliveryAPIError.allowanceUsed, 429, .limit), (DeviceLookupsSpent(), nil, .limit),
            // A guest's lookup keeps no status: the service words only what it refuses there.
            (DeliveryAPIError.service("Enter a valid tracking number"), 400, .refused), (DeliveryAPIError.service("Enter a valid tracking number"), nil, .refused),
            (DeliveryAPIError.serviceFailed(404), 404, .refused), (NativeVerificationFailed(), nil, .check),
            (DeliveryAPIError.authenticationExpired, nil, .signedOut),
            (URLError(.notConnectedToInternet), nil, .offline), (ServerDown(unanswered: true), nil, .offline),
            (ServerDown(), 502, .server), (DeliveryAPIError.service("The request could not be completed"), 500, .server),
            (DeliveryAPIError.serviceFailed(500), 500, .server), (DeliveryAPIError.invalidResponse, nil, .server),
            (DeliveryAPIError.labelTooLong, nil, .other),
        ]
        for (error, status, expected) in cases { XCTAssertEqual(AddFailure(error, status: status), expected, "\(error)") }
        XCTAssertEqual(AddFailure.signedOut.rawValue, "signed-out")
    }

    @MainActor func testPayloadContainsOnlyFixedNamesAndDeviceMetadata() throws {
        let configuration = DeliveryAnalytics.Configuration(endpoint: URL(string: "https://analytics.example/api/send")!, hostname: "delivery.example", iosWebsite: UUID().uuidString)
        let payload = DeliveryAnalytics.payload(.init(screen: "parcel", name: "parcel-add", outcome: .success, mode: .account), configuration: configuration)
        XCTAssertEqual(payload["url"] as? String, "/parcel")
        XCTAssertEqual(payload["name"] as? String, "parcel-add")
        XCTAssertEqual((payload["data"] as? [String: String])?["platform"], DeliveryAnalytics.Platform.current.rawValue)
        XCTAssertEqual((payload["data"] as? [String: String])?["store"], "appstore")
        XCTAssertEqual(Set((payload["data"] as? [String: String] ?? [:]).keys), ["platform", "store", "mode", "outcome", "version"])
        // The app's version and build, as Android's events carry them.
        XCTAssertEqual((payload["data"] as? [String: String])?["version"], "\(AppConfiguration.version) (\(AppConfiguration.build))")
        XCTAssertEqual(DeliveryAnalytics.versionLabel("1.42", build: "310"), "1.42 (310)")
        XCTAssertEqual(DeliveryAnalytics.versionLabel("1.42", build: ""), "1.42")
        XCTAssertNil(DeliveryAnalytics.versionLabel("", build: "310"))
        for (platform, device) in [(DeliveryAnalytics.Platform.iphone, "mobile"), (.ipad, "tablet"), (.mac, "desktop")] {
            let payload = DeliveryAnalytics.payload(.init(screen: "parcel", name: nil, outcome: nil, mode: .demo), configuration: configuration, platform: platform)
            XCTAssertEqual((payload["data"] as? [String: String])?["platform"], platform.rawValue)
            XCTAssertEqual(payload["device"] as? String, device)
        }
        for key in ["id", "referrer", "userID", "email", "trackingNumber", "token"] { XCTAssertNil(payload[key]) }
        XCTAssertNil((payload["data"] as? [String: String])?["spot"])
        // A notification opened says what it was about.
        let opened = DeliveryAnalytics.payload(.init(screen: "welcome", name: "notification-open", outcome: nil, mode: .anonymous,
                                                     spot: PushKind.emailAdded.rawValue), configuration: configuration)
        XCTAssertEqual((opened["data"] as? [String: String])?["spot"], "email-added")
        XCTAssertTrue(configuration.valid(for: URL(string: "https://delivery.example")!))
        XCTAssertFalse(configuration.valid(for: URL(string: "https://another.example")!))
    }

    /// As the web counts its Windows widget: a widget's tap by its spot, placements by the change, the days it drew once each.
    @MainActor func testTheWidgetsCountTheirTapsPlacementsAndDays() throws {
        let id = UUID()
        let parcel = try XCTUnwrap(URL(string: "peekdeliverytracker://parcel/\(id.uuidString)?\(DeliveryWidgetList.marker)"))
        XCTAssertEqual(WidgetCounting.spot(of: parcel), "parcel")
        XCTAssertEqual(NativeRoute(url: parcel), .parcel(id), "The marker leaves the route as it was")
        XCTAssertEqual(WidgetCounting.spot(of: DeliveryWidgetList.link), "home")
        XCTAssertNil(WidgetCounting.spot(of: try XCTUnwrap(URL(string: "peekdeliverytracker://parcel/\(id.uuidString)"))))
        XCTAssertNil(WidgetCounting.spot(of: try XCTUnwrap(URL(string: "peekdeliverytracker://parcels?from=widgets"))))

        XCTAssertEqual(WidgetCounting.changes(placed: 2, before: nil), [], "The first count only learns how many there are")
        XCTAssertEqual(WidgetCounting.changes(placed: 2, before: 0), ["widget-place", "widget-place"])
        XCTAssertEqual(WidgetCounting.changes(placed: 0, before: 9), Array(repeating: "widget-remove", count: 5))
        XCTAssertEqual(WidgetCounting.changes(placed: 1, before: 1), [])

        let suite = "widget-days-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let store = DeliveryWidgetSharedStore(defaults: defaults)
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = try XCTUnwrap(TimeZone(identifier: "Europe/Paris"))
        let first = try XCTUnwrap(ISO8601DateFormatter().date(from: "2026-12-17T10:00:00Z"))
        let day: TimeInterval = 86_400
        store.noteShown(at: first, calendar: calendar)
        store.noteShown(at: first + 3_600, calendar: calendar)
        store.noteShown(at: first + day, calendar: calendar)
        XCTAssertEqual(store.takeShownDays(before: first + day, calendar: calendar), ["2026-12-17"], "Today's waits until it is over")
        XCTAssertEqual(store.takeShownDays(before: first + day, calendar: calendar), [])
        XCTAssertEqual(store.takeShownDays(before: first + 2 * day, calendar: calendar), ["2026-12-18"])
        for offset in 0..<20 { store.noteShown(at: first + Double(offset) * day, calendar: calendar) }
        XCTAssertEqual(store.takeShownDays(before: first + 30 * day, calendar: calendar).count, 14)
    }

    @MainActor func testConfigurationRejectsCredentialsAndUnencryptedCollection() {
        for endpoint in ["http://analytics.example/api/send", "https://secret@analytics.example/api/send", "https://analytics.example/api/send?token=secret"] {
            let configuration = DeliveryAnalytics.Configuration(endpoint: URL(string: endpoint)!, hostname: "delivery.example", iosWebsite: UUID().uuidString)
            XCTAssertFalse(configuration.valid(for: URL(string: "https://delivery.example")!))
        }
    }

    // MARK: - The counting id

    private let firstID = "00000000-0000-4000-8000-000000000001"
    private let secondID = "00000000-0000-4000-8000-000000000002"

    private func date(_ text: String) -> Date {
        ISO8601DateFormatter().date(from: text)!
    }

    /// A store of its own, so that the tests write nothing to the app's.
    private func defaults() -> (UserDefaults, String) {
        let suite = "AnalyticsTests.\(UUID().uuidString)"
        return (UserDefaults(suiteName: suite)!, suite)
    }

    func testCountsOnceADayAndAgainOnSigningIn() throws {
        let morning = date("2026-11-19T08:00:00Z")
        let first = try XCTUnwrap(CountingID.due(nil, now: morning, signedIn: false, newID: { self.firstID }))
        XCTAssertEqual(first, CountingID(id: firstID, made: "2026-11-19"))
        let counted = first.counted(now: morning, signedIn: false)
        XCTAssertEqual(counted.sent, "2026-11-19")
        XCTAssertEqual(counted.signedIn, false)

        let evening = date("2026-11-19T23:59:59Z")
        XCTAssertNil(CountingID.due(counted, now: evening, signedIn: false))
        // Signing in counts the same day again, with the same id; signing out after it does not.
        let signedIn = try XCTUnwrap(CountingID.due(counted, now: evening, signedIn: true))
        XCTAssertEqual(signedIn.id, firstID)
        let countedSignedIn = signedIn.counted(now: evening, signedIn: true)
        XCTAssertNil(CountingID.due(countedSignedIn, now: evening, signedIn: true))
        XCTAssertNil(CountingID.due(countedSignedIn, now: evening, signedIn: false))

        // The next UTC day counts again, signed in or not.
        let nextDay = date("2026-11-20T00:00:00Z")
        XCTAssertEqual(CountingID.due(countedSignedIn, now: nextDay, signedIn: false)?.id, firstID)
        XCTAssertEqual(CountingID.due(counted, now: nextDay, signedIn: true)?.id, firstID)
    }

    func testReplacesTheIDAfterThirteenMonths() throws {
        let stored = CountingID(id: firstID, made: "2025-10-19", sent: "2026-11-17", signedIn: true)
        XCTAssertEqual(CountingID.due(stored, now: date("2026-11-18T23:59:59Z"), signedIn: false, newID: { self.secondID })?.id, firstID)
        let replaced = try XCTUnwrap(CountingID.due(stored, now: date("2026-11-19T00:00:00Z"), signedIn: false, newID: { self.secondID }))
        XCTAssertEqual(replaced, CountingID(id: secondID, made: "2026-11-19"))
    }

    func testKeepsTheIDAsJSONAndDropsAnUnreadableOne() throws {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        CountingID(id: firstID, made: "2026-11-19").save(in: store)
        let saved = try XCTUnwrap(store.data(forKey: CountingID.storageKey))
        let object = try XCTUnwrap(JSONSerialization.jsonObject(with: saved) as? [String: Any])
        XCTAssertEqual(Set(object.keys), ["id", "made"])
        CountingID(id: firstID, made: "2026-11-19").counted(now: date("2026-11-19T12:00:00Z"), signedIn: true).save(in: store)
        XCTAssertEqual(CountingID.stored(in: store), CountingID(id: firstID, made: "2026-11-19", sent: "2026-11-19", signedIn: true))
        for broken in [#"{"id":"not-a-uuid","made":"2026-11-19"}"#, #"{"id":"\#(firstID)","made":"2026-13-40"}"#, "[]"] {
            store.set(Data(broken.utf8), forKey: CountingID.storageKey)
            XCTAssertNil(CountingID.stored(in: store), broken)
        }
    }

    @MainActor func testSightingCarriesOnlyTheFourFieldsWithoutCredentials() throws {
        for (platform, sent) in [(DeliveryAnalytics.Platform.iphone, InstallSightingPlatform.iphone), (.ipad, .ipad), (.mac, .mac)] {
            XCTAssertEqual(platform.sighting, sent)
        }
        let sighting = InstallSighting(id: firstID, platform: .ipad, signedIn: false, parcels: 3)
        let request = try DeliveryAnalytics.sightingRequest(sighting, origin: URL(string: "https://delivery.example")!)
        XCTAssertEqual(request.url?.absoluteString, "https://delivery.example/api/public/seen")
        XCTAssertEqual(request.httpMethod, "POST")
        XCTAssertEqual(request.timeoutInterval, 5)
        XCTAssertFalse(request.httpShouldHandleCookies)
        XCTAssertEqual(request.allHTTPHeaderFields, ["Content-Type": "application/json"])
        let body = try XCTUnwrap(JSONSerialization.jsonObject(with: XCTUnwrap(request.httpBody)) as? [String: Any])
        XCTAssertEqual(Set(body.keys), ["id", "platform", "signedIn", "parcels"])
        XCTAssertEqual(body["id"] as? String, firstID)
        XCTAssertEqual(body["platform"] as? String, "ipad")
        XCTAssertEqual(body["signedIn"] as? Bool, false)
        XCTAssertEqual(body["parcels"] as? Int, 3)
    }

    @MainActor func testAnInstallWhoseReaderTurnedStatisticsOffStaysOff() {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        XCTAssertTrue(DeliveryAnalytics(defaults: store).enabled)
        store.set(false, forKey: DeliveryAnalytics.preferenceKey)
        XCTAssertFalse(DeliveryAnalytics(defaults: store).enabled)
    }

    /// Settings has no Usage statistics row: the app's copy holds no words for one.
    func testSettingsHasNoUsageStatisticsRow() throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "Localization", withExtension: "json"))
        let dictionaries = try JSONDecoder().decode([String: [String: String]].self, from: Data(contentsOf: url))
        for (language, values) in dictionaries {
            XCTAssertEqual(values.keys.filter { $0.hasPrefix("settings.usageStatistics") }, [], language)
        }
    }
}
