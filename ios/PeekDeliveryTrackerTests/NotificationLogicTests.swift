import SwiftUI
import UserNotifications
import XCTest
@testable import PeekDeliveryTracker

final class NotificationLogicTests: XCTestCase {
    func testPresetsMatchStageSetsRegardlessOfOrder() {
        XCTAssertEqual(NotificationPreset.matching(NotificationPreset.all.stages.reversed()), .all)
        XCTAssertEqual(NotificationPreset.matching(NotificationPreset.important.stages.shuffled()), .important)
        XCTAssertEqual(NotificationPreset.matching(NotificationPreset.deliveryDay.stages.reversed()), .deliveryDay)
    }

    func testUnknownStageCombinationFallsBackToAllPreset() {
        XCTAssertEqual(NotificationPreset.matching([.customs, .delivered]), .all)
    }

    func testSavingPresetClearsRetiredQuietHours() {
        let original = NotificationPreferences(
            enabledStages: NotificationPreset.important.stages,
            quietHoursStart: "23:15", quietHoursEnd: "06:45", timezone: "Europe/Zurich"
        )
        var draft = NotificationPreferencesDraft(preferences: original)
        XCTAssertEqual(draft.preset, .important)
        draft.preset = .deliveryDay
        let saved = draft.preferences(timezone: original.timezone)
        XCTAssertEqual(saved.enabledStages, NotificationPreset.deliveryDay.stages)
        XCTAssertNil(saved.quietHoursStart)
        XCTAssertNil(saved.quietHoursEnd)
        XCTAssertEqual(saved.timezone, original.timezone)
    }

    func testDeviceNotificationStateRequiresPermissionRegistrationAndNoOptOut() {
        XCTAssertTrue(NotificationDevicePolicy.isEnabled(
            isDemo: false,
            status: .authorized,
            optedOut: false,
            nativePushRegistered: true,
            demoNotificationsEnabled: false
        ))
        XCTAssertFalse(NotificationDevicePolicy.isEnabled(
            isDemo: false,
            status: .denied,
            optedOut: false,
            nativePushRegistered: true,
            demoNotificationsEnabled: false
        ))
        XCTAssertFalse(NotificationDevicePolicy.isEnabled(
            isDemo: false,
            status: .authorized,
            optedOut: true,
            nativePushRegistered: true,
            demoNotificationsEnabled: false
        ))
        XCTAssertFalse(NotificationDevicePolicy.isEnabled(
            isDemo: false,
            status: .authorized,
            optedOut: false,
            nativePushRegistered: false,
            demoNotificationsEnabled: false
        ))
    }

    func testDemoNotificationStateDoesNotDependOnAPNS() {
        XCTAssertTrue(NotificationDevicePolicy.isEnabled(
            isDemo: true,
            status: .denied,
            optedOut: true,
            nativePushRegistered: false,
            demoNotificationsEnabled: true
        ))
        XCTAssertFalse(NotificationDevicePolicy.isEnabled(
            isDemo: true,
            status: .authorized,
            optedOut: false,
            nativePushRegistered: true,
            demoNotificationsEnabled: false
        ))
    }

    func testRemoteRegistrationPolicyAcceptsProvisionalPermission() {
        XCTAssertTrue(NotificationDevicePolicy.shouldRegisterForRemoteNotifications(
            status: .provisional,
            optedOut: false
        ))
        XCTAssertFalse(NotificationDevicePolicy.shouldRegisterForRemoteNotifications(
            status: .notDetermined,
            optedOut: false
        ))
        XCTAssertFalse(NotificationDevicePolicy.shouldRegisterForRemoteNotifications(
            status: .authorized,
            optedOut: true
        ))
    }

    func testADevicesNotificationsBelongToTheAccountThatTurnedThemOn() {
        let owner = UUID()
        XCTAssertTrue(NotificationDevicePolicy.belongs(to: owner, owner: owner))
        // A device from before the owner was kept, or one never turned on.
        XCTAssertTrue(NotificationDevicePolicy.belongs(to: owner, owner: nil))
        XCTAssertFalse(NotificationDevicePolicy.belongs(to: UUID(), owner: owner))
        XCTAssertFalse(NotificationDevicePolicy.belongs(to: nil, owner: nil))
    }

    func testAnOffWrittenByASignOutIsTakenBackOnceAndThePersonsOwnBecomesAQuestion() throws {
        func defaults(_ values: [String: Any]) throws -> UserDefaults {
            let name = "notification-repair-\(UUID().uuidString)"
            let defaults = try XCTUnwrap(UserDefaults(suiteName: name))
            defaults.removePersistentDomain(forName: name)
            defaults.setValuesForKeys(values)
            return defaults
        }
        let optOut = NotificationDeviceKeys.optOut, owner = NotificationDeviceKeys.owner, demo = NotificationDeviceKeys.demo
        // A sign-out never touched the demo's switch: notifications come back for whoever signs in.
        for values in [[optOut: true], [optOut: true, demo: true]] as [[String: Any]] {
            let signedOut = try defaults(values)
            NotificationDevicePolicy.repairAccountChangeOptOut(signedOut)
            XCTAssertFalse(signedOut.bool(forKey: optOut))
            XCTAssertNil(signedOut.string(forKey: owner))
        }
        // The person's own off switched the demo's off too: the next account is asked, not signed up.
        let chosen = try defaults([optOut: true, demo: false])
        NotificationDevicePolicy.repairAccountChangeOptOut(chosen)
        XCTAssertFalse(chosen.bool(forKey: optOut))
        XCTAssertFalse(NotificationDevicePolicy.belongs(to: UUID(), owner: chosen.string(forKey: owner).flatMap(UUID.init(uuidString:))))
        // An off made since the owner is kept is the person's, and the repair runs once.
        let kept = try defaults([optOut: true, owner: UUID().uuidString])
        NotificationDevicePolicy.repairAccountChangeOptOut(kept)
        XCTAssertTrue(kept.bool(forKey: optOut))
        let repaired = try defaults([optOut: true])
        NotificationDevicePolicy.repairAccountChangeOptOut(repaired)
        repaired.set(true, forKey: optOut)
        NotificationDevicePolicy.repairAccountChangeOptOut(repaired)
        XCTAssertTrue(repaired.bool(forKey: optOut))
    }

    func testInvitationWaitsForPermissionCheckAndParcelsOutsideTheDemo() {
        XCTAssertTrue(invitation())
        XCTAssertFalse(invitation(status: nil))
        XCTAssertFalse(invitation(isDemo: true))
        XCTAssertFalse(invitation(hasParcels: false))
    }

    func testInvitationRespectsPermissionAndPreviousChoices() {
        XCTAssertFalse(invitation(status: .denied))
        XCTAssertFalse(invitation(status: .ephemeral))
        XCTAssertFalse(invitation(enabled: true))
        XCTAssertFalse(invitation(optedOut: true))
        XCTAssertFalse(invitation(dismissed: true))
        // Permission alone does not mean the server has a working push registration.
        XCTAssertTrue(invitation(status: .authorized))
        XCTAssertTrue(invitation(status: .provisional))
        // A token on its way to this account needs no question.
        XCTAssertFalse(invitation(status: .authorized, registering: true))
    }

    func testInvitationAsksAgainOnceTheTokenFailsToRegister() {
        let user = UUID()
        func registering(owner: UUID?, failed: Bool) -> Bool {
            NotificationDevicePolicy.isRegistering(status: .authorized, user: user, owner: owner, failed: failed)
        }
        XCTAssertTrue(registering(owner: nil, failed: false))
        XCTAssertTrue(registering(owner: user, failed: false))
        XCTAssertFalse(registering(owner: UUID(), failed: false))
        XCTAssertFalse(NotificationDevicePolicy.isRegistering(status: .notDetermined, user: user, owner: user, failed: false))
        // Permission and the account alone do not make a token arrive: once its registration fails, the reader can try.
        XCTAssertFalse(registering(owner: user, failed: true))
        XCTAssertTrue(invitation(status: .authorized, registering: registering(owner: user, failed: true)))
    }

    func testInvitationDismissalPersistsPerAccount() {
        let suite = "NotificationInvitationTests.\(UUID())"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let user = UUID()
        XCTAssertFalse(NotificationInvitationPreference.isDismissed(for: user, defaults: defaults))
        NotificationInvitationPreference.dismiss(for: user, defaults: defaults)
        XCTAssertTrue(NotificationInvitationPreference.isDismissed(
            for: user, defaults: UserDefaults(suiteName: suite)!
        ))
        XCTAssertFalse(NotificationInvitationPreference.isDismissed(for: UUID(), defaults: defaults))
        // Without an account, the parcels on this device have a "Not now" of their own.
        XCTAssertFalse(NotificationInvitationPreference.isDismissed(for: nil, defaults: defaults))
        NotificationInvitationPreference.dismiss(for: nil, defaults: defaults)
        XCTAssertTrue(NotificationInvitationPreference.isDismissed(for: nil, defaults: defaults))
        XCTAssertFalse(NotificationInvitationPreference.isDismissed(for: UUID(), defaults: defaults))
    }

    func testAGuestsPresetShowsImportantStepsUntilOneIsChosen() {
        XCTAssertEqual(NotificationPreset.withoutAccount(nil), .important)
        for preset in NotificationPreset.allCases {
            XCTAssertEqual(NotificationPreset.withoutAccount(preset.alertPreset), preset)
        }
        XCTAssertEqual(NotificationPreset.deliveryDay.alertPreset, .delivery)
    }

    func testInvitationPreservesPreviousOnboardingChoice() {
        let suite = "NotificationInvitationTests.\(UUID())"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        defaults.set(true, forKey: "sdt.notificationOnboardingCompleted.v1")
        XCTAssertTrue(NotificationInvitationPreference.isDismissed(for: UUID(), defaults: defaults))
    }

    @MainActor func testPopupFitsNarrowScreensInEveryLanguageAndLargeType() throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        let session = SessionStore()
        let store = ParcelStore(session: session, localizer: localizer)
        for language in AppLanguage.allCases {
            localizer.language = language
            for largeType in [false, true] {
                let content = NotificationPromptView()
                    .environmentObject(store)
                    .environmentObject(localizer)
                    .environment(\.dynamicTypeSize, largeType ? .accessibility3 : .large)
                    .environment(\.colorScheme, largeType ? .dark : .light)
                    .frame(width: 343)
                    .padding(16)
                    .background(Brand.cream)
                let renderer = ImageRenderer(content: content)
                renderer.scale = 2
                let image = try XCTUnwrap(renderer.uiImage)
                XCTAssertEqual(image.size.width, 375, accuracy: 1)
                XCTAssertLessThan(image.size.height, 650)
                let attachment = XCTAttachment(image: image)
                attachment.name = "notification-popup-\(language.rawValue)-\(largeType ? "large-dark" : "regular-light")"
                attachment.lifetime = .keepAlways
                add(attachment)
            }
        }
    }

    func testSavingPresetHoldsNoEmailChoice() {
        // The email switch saves on its own, so a preset saved later can't put back a choice made since.
        for choice in [true, false, nil] as [Bool?] {
            let saved = preferences(email: choice)
            var draft = NotificationPreferencesDraft(preferences: saved)
            XCTAssertEqual(draft.preset, .important)
            draft.preset = .deliveryDay
            let next = draft.preferences(timezone: saved.timezone)
            XCTAssertEqual(next.enabledStages, NotificationPreset.deliveryDay.stages)
            XCTAssertNil(next.emailOnDelivery)
            XCTAssertNil(next.emailAvailable)
        }
    }

    func testRequestsLeaveOutWhatTheyDoNotChange() throws {
        func object<T: Encodable>(_ value: T) throws -> [String: Any] {
            try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(value)) as? [String: Any])
        }
        let notifications = try object(PackageNotificationRequest(muted: true))
        XCTAssertEqual(Set(notifications.keys), ["muted"])
        XCTAssertEqual(notifications["muted"] as? Bool, true)
        let email = try object(PackageNotificationRequest(emailMuted: false))
        XCTAssertEqual(Set(email.keys), ["emailMuted"])
        XCTAssertEqual(email["emailMuted"] as? Bool, false)
    }

    func testNothingAboutEmailShowsInTheDemoOrUntilTheServerCanWriteToTheAccount() {
        let address = "alex@example.com"
        let email = DeliveryEmail(isDemo: false, preferences: preferences(email: true), address: " \(address)\n")
        XCTAssertEqual(email?.address, address)
        XCTAssertEqual(email?.isOn, true)
        XCTAssertNil(DeliveryEmail(isDemo: true, preferences: preferences(email: true), address: address))
        XCTAssertNil(DeliveryEmail(isDemo: false, preferences: nil, address: address))
        XCTAssertNil(DeliveryEmail(isDemo: false, preferences: preferences(email: true, available: false), address: address))
        // A server from before the email says nothing about it.
        XCTAssertNil(DeliveryEmail(isDemo: false, preferences: preferences(email: nil, available: nil), address: address))
        XCTAssertNil(DeliveryEmail(isDemo: false, preferences: preferences(email: true), address: nil))
        XCTAssertNil(DeliveryEmail(isDemo: false, preferences: preferences(email: true), address: "  "))
    }

    func testBellOpensAlertsOnlyWhileTheEmailIsOnAndTheParcelIsOnItsWay() throws {
        let on = try email(true), off = try email(false), unchosen = try email(nil)
        for stage in TrackingStage.allCases {
            let parcel = parcel(stage)
            XCTAssertEqual(on.bellOpensAlerts(for: parcel), stage != .delivered && stage != .returned, stage.rawValue)
            XCTAssertFalse(off.bellOpensAlerts(for: parcel), stage.rawValue)
            XCTAssertFalse(unchosen.bellOpensAlerts(for: parcel), stage.rawValue)
        }
        // A parcel no carrier has announced yet is still on its way.
        XCTAssertTrue(on.bellOpensAlerts(for: parcel(nil)))
        // So is a held return, which the carrier still scans on its way back; one that is over is not.
        var held = parcel(.returned)
        held.carrierData = CarrierData(returnHeld: true)
        XCTAssertTrue(on.bellOpensAlerts(for: held))
        XCTAssertFalse(off.bellOpensAlerts(for: held))
        XCTAssertFalse(on.bellOpensAlerts(for: parcel(.returned)))
        // So is a return read lately, which the server follows a while in case the carrier calls it off, until then.
        var followed = parcel(.returned)
        followed.carrierData = CarrierData(returnFollowedUntil: "2999-01-01T00:00:00Z")
        XCTAssertTrue(on.bellOpensAlerts(for: followed))
        XCTAssertFalse(off.bellOpensAlerts(for: followed))
        followed.carrierData = CarrierData(returnFollowedUntil: "2000-01-01T00:00:00Z")
        XCTAssertFalse(on.bellOpensAlerts(for: followed))
    }

    func testEmailIsOfferedOnlyOnADeliveredParcelWhileTheAccountHasNeverChosen() throws {
        let on = try email(true), off = try email(false), unchosen = try email(nil)
        for stage in TrackingStage.allCases {
            let parcel = parcel(stage)
            XCTAssertEqual(unchosen.isOffered(on: parcel), stage == .delivered, stage.rawValue)
            XCTAssertFalse(on.isOffered(on: parcel), stage.rawValue)
            XCTAssertFalse(off.isOffered(on: parcel), stage.rawValue)
        }
        XCTAssertFalse(unchosen.isOffered(on: parcel(nil)))
    }

    func testBellOfAParcelWithAlertsIsStruckThroughOnlyWhenBothAreOff() {
        var parcel = parcel(.inTransit)
        XCTAssertFalse(parcel.allAlertsMuted)
        parcel.notificationsMuted = true
        // No email mute from the server or a saved list counts as not muted.
        XCTAssertNil(parcel.emailMuted)
        XCTAssertFalse(parcel.allAlertsMuted)
        parcel.emailMuted = false
        XCTAssertFalse(parcel.allAlertsMuted)
        parcel.emailMuted = true
        XCTAssertTrue(parcel.allAlertsMuted)
        parcel.notificationsMuted = false
        XCTAssertFalse(parcel.allAlertsMuted)
    }

    func testExampleEmailOpensOnTheSiteInTheAppLanguage() throws {
        let site = try XCTUnwrap(URL(string: "https://peek.example"))
        XCTAssertEqual(DeliveryEmail.exampleURL(site: site, language: .de)?.absoluteString, "https://peek.example/email/example?lang=de")
        XCTAssertEqual(DeliveryEmail.exampleURL(site: try XCTUnwrap(URL(string: "http://localhost:3000/")), language: .en)?.absoluteString,
                       "http://localhost:3000/email/example?lang=en")
        // The in-app browser opens web addresses only.
        for other in ["peek.example", "file:///private/example", "peekdeliverytracker://p/example"] {
            XCTAssertNil(DeliveryEmail.exampleURL(site: try XCTUnwrap(URL(string: other)), language: .en), other)
        }
    }

    func testParcelsSavedBeforeTheEmailKeepDecoding() throws {
        var parcel = parcel(.inTransit)
        let saved = try JSONEncoder.deliveryTracker.encode([parcel])
        XCTAssertFalse(String(decoding: saved, as: UTF8.self).contains("emailMuted"))
        let restored = try XCTUnwrap(JSONDecoder.deliveryTracker.decode([Parcel].self, from: saved).first)
        XCTAssertNil(restored.emailMuted)
        XCTAssertFalse(restored.isEmailMuted)
        XCTAssertEqual(restored, parcel)

        parcel.emailMuted = true
        let muted = try JSONDecoder.deliveryTracker.decode([Parcel].self, from: JSONEncoder.deliveryTracker.encode([parcel]))
        XCTAssertEqual(muted.first?.emailMuted, true)

        let row = """
        {"id":"\(parcel.id.uuidString)","tracking_number":"1Z999AA10123456784","label":"Test parcel","carrier":"ups",
         "created_at":"2026-08-01T10:00:00Z","sync_status":"ok","notifications_muted":false,"email_muted":true}
        """
        XCTAssertTrue(try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data(row.utf8)).isEmailMuted)
    }

    func testDemoParcelsKeepDecodingWithAnEmailMute() throws {
        let suite = "demo-email-tests-\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let repo = DemoRepository(defaults: defaults, language: { .en })
        let parcels = repo.list()
        XCTAssertTrue(parcels.allSatisfy { $0.emailMuted == nil })
        let first = try XCTUnwrap(parcels.first)
        XCTAssertEqual(try repo.setEmailMuted(id: first.id, muted: true).emailMuted, true)
        let reopened = DemoRepository(defaults: defaults, language: { .en }).list()
        XCTAssertEqual(reopened.count, parcels.count)
        XCTAssertEqual(reopened.first { $0.id == first.id }?.emailMuted, true)
        // The demo's preferences say nothing about email, so nothing about it shows there.
        XCTAssertNil(repo.notificationPreferences.emailAvailable)
        XCTAssertNil(repo.notificationPreferences.emailOnDelivery)
    }

    @MainActor func testEmailSettingsFitNarrowScreensInEveryLanguageAndLargeType() throws {
        // At large type the group also says a save failed: the tallest it gets.
        try renderInEveryLanguage(named: "email-settings", width: 327, maximumHeight: (280, 1_160)) { largeType in
            DeliveryEmailSettings(
                address: "alex@example.com", isOn: .constant(true), failed: largeType,
                privacy: URL(string: "https://peek.example/privacy.html")!, showExample: {}
            )
        }
    }

    @MainActor func testParcelAlertsFitNarrowScreensInEveryLanguageAndLargeType() throws {
        let parcel = parcel(.outForDelivery, label: "New sneakers")
        let email = try email(true)
        try renderInEveryLanguage(named: "parcel-alerts", width: 375, padding: 0, maximumHeight: (440, 1_200)) { _ in
            ParcelAlertSwitches(parcel: parcel, email: email, preset: .important) { _, _ in }
        }
    }

    @MainActor func testEmailOfferFitsNarrowScreensInEveryLanguageAndLargeType() throws {
        for (phase, name) in [(DeliveryEmailOffer.Phase.open, "open"), (.saving(true), "saving"), (.failed, "failed"), (.accepted, "accepted")] {
            try renderInEveryLanguage(named: "email-offer-\(name)", width: 307, maximumHeight: (345, 890)) { _ in
                DeliveryEmailOffer(address: "alex@example.com", phase: phase, turnOn: {}, notNow: {})
            }
        }
    }

    /// Renders a view at a phone's content width in every language, at regular type in
    /// light and at large type in dark, and keeps each picture with the test's results.
    @MainActor private func renderInEveryLanguage<Content: View>(
        named name: String,
        width: CGFloat,
        padding: CGFloat = 16,
        maximumHeight: (regular: CGFloat, large: CGFloat),
        @ViewBuilder content: (_ largeType: Bool) -> Content
    ) throws {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        for language in AppLanguage.allCases {
            localizer.language = language
            for largeType in [false, true] {
                let view = content(largeType)
                    .frame(width: width)
                    .padding(padding)
                    .background(Brand.background)
                    .environmentObject(localizer)
                    .environment(\.dynamicTypeSize, largeType ? .accessibility3 : .large)
                    .environment(\.colorScheme, largeType ? .dark : .light)
                let renderer = ImageRenderer(content: view)
                renderer.scale = 2
                let image = try XCTUnwrap(renderer.uiImage)
                XCTAssertEqual(image.size.width, width + 2 * padding, accuracy: 1, "\(name) \(language.rawValue)")
                XCTAssertLessThan(image.size.height, largeType ? maximumHeight.large : maximumHeight.regular,
                                  "\(name) \(language.rawValue) \(largeType ? "large" : "regular")")
                let attachment = XCTAttachment(image: image)
                attachment.name = "\(name)-\(language.rawValue)-\(largeType ? "large-dark" : "regular-light")"
                attachment.lifetime = .keepAlways
                add(attachment)
            }
        }
    }

    private func preferences(email: Bool?, available: Bool? = true) -> NotificationPreferences {
        NotificationPreferences(
            enabledStages: NotificationPreset.important.stages, timezone: "Europe/Zurich",
            emailOnDelivery: email, emailAvailable: available
        )
    }

    func testADeliveryIsToldOnTheDevicesClockWhereverItIs() throws {
        // Delivered at 16:51 in California, which is 01:51 the next morning in Zürich.
        let push: [AnyHashable: Any] = [
            "scan_at": "2026-09-06T23:51:00.000Z",
            "body_same_day": "Kitchen scale · delivered at {{time}}",
            "body_other_day": "Kitchen scale · delivered on {{date}} at {{time}}",
            "date_locale": "en-CH",
        ]
        let california = try XCTUnwrap(TimeZone(identifier: "America/Los_Angeles"))
        let zurich = try XCTUnwrap(TimeZone(identifier: "Europe/Zurich"))
        let evening = try instant("2026-09-07T03:00:00Z")
        XCTAssertEqual(DeviceClock.body(push, now: evening, timeZone: california), "Kitchen scale · delivered at 16:51")
        XCTAssertEqual(DeviceClock.body(push, now: evening, timeZone: zurich), "Kitchen scale · delivered at 01:51")
        XCTAssertEqual(
            DeviceClock.body(push, now: evening, timeZone: california, use24HourTime: false),
            "Kitchen scale · delivered at 4:51 PM"
        )
        XCTAssertEqual(
            DeviceClock.body(push, now: evening, timeZone: zurich, use24HourTime: false),
            "Kitchen scale · delivered at 1:51 AM"
        )
        // English writes its 12-hour clock in capitals, even where the language's region writes "pm".
        var british = push
        british["date_locale"] = "en-GB"
        XCTAssertEqual(
            DeviceClock.body(british, now: evening, timeZone: california, use24HourTime: false),
            "Kitchen scale · delivered at 4:51 PM"
        )
        let twoDaysLater = try instant("2026-09-08T12:00:00Z")
        XCTAssertEqual(
            DeviceClock.body(push, now: twoDaysLater, timeZone: california),
            "Kitchen scale · delivered on 6 September at 16:51"
        )
        var german = push
        german["body_other_day"] = "Kitchen scale · am {{date}} um {{time}} Uhr zugestellt"
        german["date_locale"] = "de-CH"
        german["scan_at"] = "2026-09-06T23:51:00Z"
        XCTAssertEqual(
            DeviceClock.body(german, now: twoDaysLater, timeZone: california),
            "Kitchen scale · am 6. September um 16:51 Uhr zugestellt"
        )
        // "Uhr" goes with the 24-hour clock alone.
        let german12Hour = DeviceClock.body(german, now: twoDaysLater, timeZone: california, use24HourTime: false)
        XCTAssertEqual(german12Hour?.hasPrefix("Kitchen scale · am 6. September um 4:51"), true)
        XCTAssertEqual(german12Hour?.contains("Uhr"), false)

        // The server's own sentence stays: a delivery after this device's clock, or a push without the fields.
        XCTAssertNil(DeviceClock.body(push, now: try instant("2026-09-06T23:00:00Z"), timeZone: california))
        XCTAssertNil(DeviceClock.body(push.filter { $0.key as? String != "scan_at" }, now: evening, timeZone: california))
        XCTAssertNil(DeviceClock.body(push.merging(["scan_at": "yesterday"]) { $1 }, now: evening, timeZone: california))
        XCTAssertNil(DeviceClock.body(["body": "Kitchen scale · in transit"], now: evening, timeZone: california))
        let estimate = ["body": "Arriving at 16:00", "body_12_hour": "Arriving at 4:00 PM"]
        XCTAssertNil(DeviceClock.body(estimate))
        XCTAssertEqual(DeviceClock.body(estimate, use24HourTime: false), "Arriving at 4:00 PM")
        // Without a language for the date, the device's own writes it.
        var unnamed = push
        unnamed["date_locale"] = ""
        XCTAssertNotNil(DeviceClock.body(unnamed, now: twoDaysLater, timeZone: california)?.range(of: "16:51"))
    }

    // The cases of src/server/push.test.ts: 01:10 in Zürich on 1 September.
    func testADeliverysLittleWordsSuitTheTimeAndTheDay() throws {
        let zurich = try XCTUnwrap(TimeZone(identifier: "Europe/Zurich"))
        let cases: [(tag: String, body: String, otherDay: Bool, expected: String, twelveHour: String)] = [
            ("es-ES", "entregado a las {{time}}", false, "entregado a la 01:10", "entregado a la 1:10 a. m."),
            ("pt-PT", "entregue às {{time}}", false, "entregue à 01:10", "entregue à 1:10 "),
            ("it-CH", "consegnato alle {{time}}", false, "consegnato alle 01:10", "consegnato all’1:10 AM"),
            ("fr-CH", "livré le {{date}} à {{time}}", true, "livré le 1er septembre à 01:10", "livré le 1er septembre à 1:10 AM"),
            ("pt-BR", "entregue em {{date}} às {{time}}", true, "entregue em 1º de setembro à 01:10", "entregue em 1º de setembro à 1:10 AM"),
            ("zh-CN", "已于 {{time}} 送达", false, "已于 01:10 送达", "已于上午1:10 送达"),
            ("zh-CN", "已于{{date}} {{time}} 送达", true, "已于9月1日 01:10 送达", "已于9月1日 上午1:10 送达"),
        ]
        for (tag, body, otherDay, expected, twelveHour) in cases {
            let push: [AnyHashable: Any] = [
                "scan_at": "2026-08-31T23:10:00.000Z", "body_same_day": "Coffee beans · \(body)",
                "body_other_day": "Coffee beans · \(body)", "date_locale": tag,
            ]
            let now = try instant(otherDay ? "2026-09-03T12:00:00Z" : "2026-09-01T12:00:00Z")
            XCTAssertEqual(DeviceClock.body(push, now: now, timeZone: zurich), "Coffee beans · \(expected)")
            let written = DeviceClock.body(push, now: now, timeZone: zurich, use24HourTime: false)?
                .replacingOccurrences(of: "[\u{A0}\u{202F}]", with: " ", options: .regularExpression)
            XCTAssertEqual(written?.hasPrefix("Coffee beans · \(twelveHour)"), true, written ?? tag)
        }
        // Ukrainian's "об" goes with eleven.
        let push: [AnyHashable: Any] = [
            "scan_at": "2026-09-07T09:05:00.000Z", "body_same_day": "доставлено о {{time}}", "body_other_day": "", "date_locale": "uk-UA",
        ]
        XCTAssertEqual(DeviceClock.body(push, now: try instant("2026-09-07T12:00:00Z"), timeZone: zurich), "доставлено об 11:05")
    }

    func testADeliveryTimeLeavesTheParcelsNameAndPlaceAsTheyWereWritten() throws {
        let california = try XCTUnwrap(TimeZone(identifier: "America/Los_Angeles"))
        let push: [AnyHashable: Any] = [
            "scan_at": "2026-09-06T23:51:00.000Z",
            "body_same_day": "Clock {{time}} · Mum · delivered at {{time}}\nShop {{date}}",
            "body_other_day": "Clock {{time}} · Mum · delivered on {{date}} at {{time}}\nShop {{date}}",
            "date_locale": "en-CH",
        ]
        XCTAssertEqual(
            DeviceClock.body(push, now: try instant("2026-09-07T03:00:00Z"), timeZone: california),
            "Clock {{time}} · Mum · delivered at 16:51\nShop {{date}}"
        )
        XCTAssertEqual(
            DeviceClock.body(push, now: try instant("2026-09-08T12:00:00Z"), timeZone: california),
            "Clock {{time}} · Mum · delivered on 6 September at 16:51\nShop {{date}}"
        )
        // Without a name, the whole first line is the sentence.
        let unnamed: [AnyHashable: Any] = push.merging([
            "body_same_day": "Delivered at {{time}}\nShop {{date}}", "body_other_day": "Delivered on {{date}} at {{time}}",
        ]) { $1 }
        XCTAssertEqual(
            DeviceClock.body(unnamed, now: try instant("2026-09-07T03:00:00Z"), timeZone: california),
            "Delivered at 16:51\nShop {{date}}"
        )
    }

    func testTheNotificationServiceWritesOnTheClockChosenInTheApp() throws {
        let suite = "device-clock-\(UUID().uuidString)"
        let shared = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { shared.removePersistentDomain(forName: suite) }
        let twelveHour = Locale(identifier: "en_US"), twentyFourHour = Locale(identifier: "en_GB")

        // Automatic, or no choice at all, follows the device.
        XCTAssertFalse(DeviceClock.uses24HourTime(in: nil, locale: twelveHour))
        XCTAssertTrue(DeviceClock.uses24HourTime(in: nil, locale: twentyFourHour))
        XCTAssertFalse(DeviceClock.uses24HourTime(in: shared, locale: twelveHour))
        shared.set("auto", forKey: DeviceClock.preferenceKey)
        XCTAssertFalse(DeviceClock.uses24HourTime(in: shared, locale: twelveHour))
        XCTAssertTrue(DeviceClock.uses24HourTime(in: shared, locale: twentyFourHour))
        shared.set("sometimes", forKey: DeviceClock.preferenceKey)
        XCTAssertTrue(DeviceClock.uses24HourTime(in: shared, locale: twentyFourHour))

        // A choice beats the device, both ways.
        shared.set("24", forKey: DeviceClock.preferenceKey)
        XCTAssertTrue(DeviceClock.uses24HourTime(in: shared, locale: twelveHour))
        shared.set("12", forKey: DeviceClock.preferenceKey)
        XCTAssertFalse(DeviceClock.uses24HourTime(in: shared, locale: twentyFourHour))

        // A 12-hour clock can mark the time of day without "a", and a 24-hour one can quote an "h".
        XCTAssertFalse(DeviceClock.systemUses24HourTime(Locale(identifier: "zh_TW")))
        XCTAssertTrue(DeviceClock.systemUses24HourTime(Locale(identifier: "fr_FR")))
        XCTAssertTrue(DeviceClock.systemUses24HourTime(Locale(identifier: "en_US@hours=h23")))
    }

    private func instant(_ text: String) throws -> Date {
        try XCTUnwrap(ISO8601DateFormatter().date(from: text))
    }

    private func email(_ choice: Bool?) throws -> DeliveryEmail {
        try XCTUnwrap(DeliveryEmail(isDemo: false, preferences: preferences(email: choice), address: "alex@example.com"))
    }

    /// A made-up parcel whose latest scan is at the given stage, or with no scan at all.
    private func parcel(_ stage: TrackingStage?, label: String = "Test parcel") -> Parcel {
        let id = UUID()
        let events = stage.map { [TrackingEvent(id: UUID(), packageID: id, stage: $0, description: "Update", occurredAt: "2026-09-06T10:00:00Z")] } ?? []
        return Parcel(
            id: id, trackingNumber: "1Z999AA10123456784", label: label, carrier: .ups,
            createdAt: "2026-08-01T10:00:00Z", syncStatus: .ok, notificationsMuted: false, trackingEvents: events
        )
    }

    private func invitation(
        isDemo: Bool = false,
        hasParcels: Bool = true,
        status: UNAuthorizationStatus? = .notDetermined,
        enabled: Bool = false,
        optedOut: Bool = false,
        dismissed: Bool = false,
        registering: Bool = false
    ) -> Bool {
        NotificationInvitationPolicy.shouldPresent(
            isDemo: isDemo, hasParcels: hasParcels,
            status: status, enabled: enabled, optedOut: optedOut, dismissed: dismissed, registering: registering
        )
    }
}

/// A notice another server sends through Peek's relay, as `web-push` (the servers' own library) encrypts it.
final class SealedPushTests: XCTestCase {
    private let keys = SealedPush.Keys(
        privateKey: SealedPush.data(base64URL: "842tPQw2lnvLadPh8BZlNbXnEaCLwjFGpHw1PFSjCEw")!,
        auth: SealedPush.data(base64URL: "ymdUbB3ZMp7zrRZ1MAKJ2A")!
    )
    private let message = "TjzmHgZwZ3AeSw8LwKAVCAAAEABBBDY89Ho4laqb2MoS1Uu_q6IkYzMSbMwM-jp5s7TP-OMwQKWQgSSiH8LGFgB4R0WqwCim5KhIA2CdNP5sbratPz7rVMbdJ_2UqSkBqBM80XOe0-sk353MWUZrwbFr1d3rZeNT6Pe1GpsUIsvV48P7syLEulF_V7LQFl3HQquVmMQCNBIaV6_lPUmEKP_S2JyJfg8xJ94ysN7HRooXktysjsuGr4DG1ti31re49HGElX8M3UzlObjJ8tTwh-Qnqru5Vhde0nbi7DzUGr6mH86le3vvF7-3"

    func testOnlyThisDevicesKeysOpenWhatTheServerSealed() throws {
        XCTAssertEqual(keys.p256dh, "BDytcCdeNF20c6qKh9yUtjG2bdxSshZJ3n98xHDR0hNa29qSypZaFQSP9ZTTVHX7Ce16afT2fP__aPurgXNVJ2g")
        let sealed = try XCTUnwrap(SealedPush.data(base64URL: message))
        let plain = try XCTUnwrap(SealedPush.open(sealed, with: keys))
        XCTAssertEqual(String(decoding: plain, as: UTF8.self),
                       #"{"title":"Delivered","body":"Left at the door","parcel_id":"11111111-2222-4333-8444-555555555555","scan_at":"2026-12-03T09:15:00Z"}"#)
        XCTAssertNil(SealedPush.open(sealed, with: .make()), "Another device's keys")
        XCTAssertNil(SealedPush.open(sealed, with: SealedPush.Keys(privateKey: keys.privateKey, auth: Data(count: 16))))
        var changed = sealed
        changed[changed.count - 20] ^= 1
        XCTAssertNil(SealedPush.open(changed, with: keys))
        XCTAssertNil(SealedPush.open(sealed.prefix(80), with: keys))
    }

    func testTheNoticeShowsItsOwnWordsAndOpensItsParcelOrTheRelaysLineWhenItCant() {
        let content = UNMutableNotificationContent()
        content.title = "Parcel update"
        content.body = "Tap to see what’s new"
        content.userInfo = ["aps": ["mutable-content": 1], "sealed": message]
        SealedPush.reveal(content, keys: [.make(), keys])
        XCTAssertEqual(content.title, "Delivered")
        XCTAssertEqual(content.body, "Left at the door")
        XCTAssertEqual(content.threadIdentifier, "11111111-2222-4333-8444-555555555555")
        XCTAssertEqual(content.userInfo["parcel_id"] as? String, "11111111-2222-4333-8444-555555555555")
        XCTAssertEqual(content.userInfo["scan_at"] as? String, "2026-12-03T09:15:00Z")
        XCTAssertNil(content.userInfo["sealed"])

        let unopened = UNMutableNotificationContent()
        unopened.body = "Tap to see what’s new"
        unopened.userInfo = ["sealed": message]
        SealedPush.reveal(unopened, keys: [SealedPush.Keys.make()])
        XCTAssertEqual(unopened.body, "Tap to see what’s new")
        XCTAssertNotNil(unopened.userInfo["sealed"])
    }

    func testEachServersKeysAreKeptApartAndForgotten() throws {
        let file = FileManager.default.temporaryDirectory.appending(path: "relay-keys-\(UUID().uuidString).json")
        defer { try? FileManager.default.removeItem(at: file) }
        let made = SealedPush.Keys.make()
        XCTAssertEqual(made.p256dh?.count, 87)
        XCTAssertEqual(made.authString.count, 22)
        try SealedPush.save(made, for: "-parcels.example", in: file)
        try SealedPush.save(keys, for: "-other.example", in: file)
        XCTAssertEqual(SealedPush.storedKeys(in: file), ["-parcels.example": made, "-other.example": keys])
        try SealedPush.save(nil, for: "-parcels.example", in: file)
        XCTAssertEqual(SealedPush.storedKeys(in: file), ["-other.example": keys])
        try SealedPush.save(nil, for: "-other.example", in: file)
        XCTAssertFalse(FileManager.default.fileExists(atPath: file.path))
        XCTAssertEqual(SealedPush.storedKeys(in: nil), [:])
    }
}

/// A link's notification led by the name this device gave its parcel (`PushNames`), which the service never learns.
/// Synthetic ids only.
final class PushNamesTests: XCTestCase {
    private func push(_ body: String = "One step closer\nExample Town", link: String = "33333333333A") -> UNMutableNotificationContent {
        let content = UNMutableNotificationContent()
        content.title = "On its way"
        content.body = body
        content.userInfo = ["aps": ["mutable-content": 1], "link_id": link, "push_kind": "link", "after_name": "lowercase"]
        return content
    }

    func testALinksLineLeadsWithTheNameThisDeviceGaveItsParcel() {
        let names = ["": ["33333333333A": "Birthday gift"], "-parcels.example": ["44444444444B": "Shoes"]]
        let content = push()
        PushNames.lead(content, names: names)
        XCTAssertEqual(content.title, "On its way")
        XCTAssertEqual(content.body, "Birthday gift · one step closer\nExample Town")
        // Another server's link, the name it was given there.
        let other = push("Almost there", link: "44444444444B")
        PushNames.lead(other, names: names)
        XCTAssertEqual(other.body, "Shoes · almost there")
        // A link without a name here, and a parcel's own notification, which already names it.
        let unnamed = push(link: "55555555555C")
        PushNames.lead(unnamed, names: names)
        XCTAssertEqual(unnamed.body, "One step closer\nExample Town")
        let parcel = UNMutableNotificationContent()
        parcel.body = "Books · almost there"
        parcel.userInfo = ["parcel_id": "11111111-2222-4333-8444-555555555555"]
        PushNames.lead(parcel, names: names)
        XCTAssertEqual(parcel.body, "Books · almost there")
    }

    func testANameLeadsTheLineAsTheServiceLeadsAnAccountsWith() {
        XCTAssertEqual(PushNames.named("One step closer\nExample Town", name: " Shoes ", lowercase: true), "Shoes · one step closer\nExample Town")
        // A line whose first word keeps its capital anywhere, and a gift's step leading the line, keep it.
        XCTAssertEqual(PushNames.named("Peek is keeping an eye on it", name: "Shoes", lowercase: false), "Shoes · Peek is keeping an eye on it")
        XCTAssertEqual(PushNames.named("Out for delivery · almost there", name: "Shoes", lowercase: false),
                       "Shoes · Out for delivery · almost there")
        XCTAssertEqual(PushNames.named("Delivered at 16:51", name: "Mum's \n  boots", lowercase: true), "Mum's boots · delivered at 16:51")
        XCTAssertEqual(PushNames.named("Almost there", name: String(repeating: "A", count: 81), lowercase: true),
                       String(repeating: "A", count: 79) + "… · almost there")
        XCTAssertEqual(PushNames.named("Almost there", name: "  ", lowercase: true), "Almost there")
        XCTAssertEqual(PushNames.named("", name: "Shoes", lowercase: true), "")
    }

    func testEachServersNamesAreKeptApartAndTheFileGoesWithTheLast() throws {
        let file = FileManager.default.temporaryDirectory.appending(path: "parcel-names-\(UUID().uuidString).json")
        defer { try? FileManager.default.removeItem(at: file) }
        PushNames.save(["33333333333A": "Birthday gift"], for: "", in: file)
        PushNames.save(["44444444444B": "Shoes"], for: "-parcels.example", in: file)
        XCTAssertEqual(PushNames.stored(in: file), ["": ["33333333333A": "Birthday gift"], "-parcels.example": ["44444444444B": "Shoes"]])
        PushNames.save([:], for: "", in: file)
        XCTAssertEqual(PushNames.stored(in: file), ["-parcels.example": ["44444444444B": "Shoes"]])
        PushNames.save([:], for: "-parcels.example", in: file)
        XCTAssertFalse(FileManager.default.fileExists(atPath: file.path))
        XCTAssertEqual(PushNames.stored(in: nil), [:])
    }

    func testTheNamesOfTheDevicesParcelsByLink() {
        func parcel(_ link: String, _ label: String) -> DeviceParcel {
            let id = UUID()
            return DeviceParcel(linkID: link, label: label, archivedAt: nil, parcel: Parcel(shared: PublicPackage(
                id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: .dhl, createdAt: "2026-12-01T08:00:00Z",
                syncStatus: .ok, carrierData: PublicPackageCarrierData(), notificationsMuted: false, trackingEvents: []
            )), checkedAt: Date())
        }
        XCTAssertEqual(
            DeviceParcelFiles.names([parcel("33333333333A", " Birthday gift "), parcel("44444444444B", ""), parcel("33333333333A", "Later")]),
            ["33333333333A": "Birthday gift"]
        )
    }
}

/// Peek's relay (`PushRelay`): what another server is told of this device, and what Peek's server is asked.
final class PushRelayTests: XCTestCase {
    private final class RelayProtocol: URLProtocol {
        nonisolated(unsafe) static var asked: [[String: String]] = []

        override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "relay.test" }
        override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
        override func startLoading() {
            var body = request.httpBody ?? Data()
            if let stream = request.httpBodyStream {
                stream.open()
                var bytes = [UInt8](repeating: 0, count: 1024)
                while stream.hasBytesAvailable {
                    let count = stream.read(&bytes, maxLength: bytes.count)
                    if count <= 0 { break }
                    body.append(contentsOf: bytes.prefix(count))
                }
                stream.close()
            }
            var asked = (try? JSONDecoder().decode([String: String].self, from: body)) ?? [:]
            asked["path"] = request.url?.path
            Self.asked.append(asked)
            let answer = Data(#"{"endpoint":"https://relay.test/api/public/relay/a\#(Self.asked.count)"}"#.utf8)
            client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: nil)!,
                                cacheStoragePolicy: .notAllowed)
            client?.urlProtocol(self, didLoad: answer)
            client?.urlProtocolDidFinishLoading(self)
        }
        override func stopLoading() {}
    }

    private let apnsToken = String(repeating: "ab", count: 32)

    func testTheServerIsToldOfTheRelaysEndpointAndKeysNeverOfTheAPNsToken() async throws {
        let folder = FileManager.default.temporaryDirectory.appending(path: UUID().uuidString, directoryHint: .isDirectory)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: folder) }
        let file = folder.appending(path: "relay-keys.json")
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [RelayProtocol.self]
        let transport = URLSession(configuration: configuration)
        defer { transport.invalidateAndCancel() }
        RelayProtocol.asked = []
        let suffix = "-\(UUID().uuidString.lowercased()).example"
        // A key of its own for each run: the endpoints the relay made are kept while the app runs.
        let serverKey = "B" + UUID().uuidString
        let relay = PushRelay(serverKey: serverKey, suffix: suffix, keysFile: file, relay: URL(string: "https://relay.test")!, transport: transport)

        let alert = try await relay.relayed(ParcelAppAlertRequest(token: apnsToken, environment: .development, preset: .important, locale: .fr,
                                                                  timezone: "Asia/Tokyo"))
        XCTAssertEqual(RelayProtocol.asked, [["path": "/api/public/relay", "transport": "apns", "token": apnsToken, "environment": "development",
                                              "serverKey": serverKey, "locale": "fr"]])
        XCTAssertEqual(alert.transport, .unifiedpush)
        XCTAssertEqual(alert.endpoint, "https://relay.test/api/public/relay/a1")
        XCTAssertEqual(alert.environment, .production)
        XCTAssertEqual(alert.preset, .important)
        XCTAssertEqual(alert.locale, .fr)
        XCTAssertEqual(alert.timezone, "Asia/Tokyo", "The server words the alert on the device's clock")
        XCTAssertNotNil(alert.token.range(of: "^[A-Za-z0-9_-]{43}$", options: .regularExpression), "An installation token, as the server takes")
        XCTAssertFalse(alert.token.contains(apnsToken))
        // The keys the server encrypts to are those the notification service opens with.
        let kept = try XCTUnwrap(SealedPush.storedKeys(in: file)[suffix])
        XCTAssertEqual(alert.keys, PushSubscriptionKeys(p256dh: try XCTUnwrap(kept.p256dh), auth: kept.authString))

        // The same token in the same language asks the relay nothing more, and the account knows the device by the same token.
        let device = try await relay.relayed(NativePushDeviceRequest(token: apnsToken, installationID: UUID(), environment: .development,
                                                                     locale: .fr, deviceName: "iPhone", sendTest: true))
        XCTAssertEqual(RelayProtocol.asked.count, 1)
        XCTAssertEqual(device.token, alert.token)
        XCTAssertEqual(device.endpoint, alert.endpoint)
        XCTAssertEqual(device.keys, alert.keys)
        XCTAssertEqual(device.transport, .unifiedpush)
        XCTAssertEqual(device.deviceName, "iPhone")
        XCTAssertEqual(device.sendTest, true)

        // A removal needs no relay; another APNs token is another device, as it is with APNs.
        XCTAssertEqual(try relay.relayed(DeleteParcelAppAlertRequest(token: apnsToken)), DeleteParcelAppAlertRequest(token: alert.token, transport: .unifiedpush))
        XCTAssertEqual(try relay.relayed(DeleteNativePushDeviceRequest(token: apnsToken)), DeleteNativePushDeviceRequest(token: alert.token, transport: .unifiedpush))
        XCTAssertNotEqual(try relay.relayed(DeleteParcelAppAlertRequest(token: String(repeating: "cd", count: 32)))?.token, alert.token)

        // Another server has its own keys, and knows the device by another token.
        let other = PushRelay(serverKey: serverKey + "2", suffix: suffix + "2", keysFile: file, relay: URL(string: "https://relay.test")!, transport: transport)
        let elsewhere = try await other.relayed(ParcelAppAlertRequest(token: apnsToken, environment: .development, preset: .important, locale: .fr))
        XCTAssertEqual(RelayProtocol.asked.count, 2)
        XCTAssertNotEqual(elsewhere.token, alert.token)
        XCTAssertNotEqual(elsewhere.keys, alert.keys)

        // Off, the relay signs nothing up, and still takes off what it did: the server never gets the APNs token.
        let off = PushRelay(serverKey: nil, suffix: suffix, keysFile: file, relay: URL(string: "https://relay.test")!, transport: transport)
        do {
            _ = try await off.relayed(ParcelAppAlertRequest(token: apnsToken, environment: .development, preset: .important, locale: .fr))
            XCTFail("Off, nothing is signed up")
        } catch is PushRelay.Off {}
        XCTAssertEqual(try off.relayed(DeleteParcelAppAlertRequest(token: apnsToken))?.token, alert.token)
        XCTAssertNil(try PushRelay(serverKey: nil, suffix: "-never.example", keysFile: file).relayed(DeleteParcelAppAlertRequest(token: apnsToken)),
                     "Never turned on: nothing to take off")

        // A file there but unreadable, as before the first unlock, is neither written over nor read as no keys.
        try Data("locked".utf8).write(to: file)
        XCTAssertThrowsError(try off.relayed(DeleteNativePushDeviceRequest(token: apnsToken)))
        do {
            _ = try await PushRelay(serverKey: serverKey, suffix: suffix + "3", keysFile: file, relay: URL(string: "https://relay.test")!,
                                    transport: transport).relayed(ParcelAppAlertRequest(token: apnsToken, environment: .development,
                                                                                        preset: .important, locale: .fr))
            XCTFail("No keys are made over a file that can't be read")
        } catch {}
        XCTAssertEqual(try Data(contentsOf: file), Data("locked".utf8))
    }
}

/// The delivery postcode an account saves in Settings: its shape, how its save is sent, and the copy the app reads.
@MainActor
final class DeliveryPostcodeTests: XCTestCase {
    func testTheShapeIsCheckedAsTheServerChecksIt() {
        for postcode in ["8001", "75001", "10115", "sw1a 1aa", " SW1A   1AA ", "1234-567", "K1A 0B1", "110 00"] {
            XCTAssertTrue(DeliveryPostcode.fits(postcode), postcode)
        }
        for postcode in ["", "12", "ABCDE", "SW1A--1AA", "1234567890123", "8001!", "-8001"] {
            XCTAssertFalse(DeliveryPostcode.fits(postcode), postcode)
        }
        XCTAssertEqual(DeliveryPostcode.printed("  sw1a \t 1aa "), "SW1A 1AA")
        XCTAssertEqual(DeliveryPostcode.example(for: "FR", device: nil), "75001")
        // A country without an example shows the device's.
        XCTAssertEqual(DeliveryPostcode.example(for: "XK", device: "ch"), CarrierCatalog.postcodeExamples["CH"])
    }

    func testASaveSendsThePostcodeOrNullAndOtherSavesLeaveItOut() throws {
        func sent(_ body: some Encodable) throws -> [String: Any] {
            try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(body)) as? [String: Any])
        }
        let saved = try sent(DeliveryPostcodePatch(deliveryPostcode: DeliveryPostcode(postcode: "8001", country: "CH")))
        XCTAssertEqual(saved["deliveryPostcode"] as? [String: String], ["postcode": "8001", "country": "CH"])
        // Null clears it.
        let cleared = try sent(DeliveryPostcodePatch(deliveryPostcode: nil))
        XCTAssertTrue(cleared.keys.contains("deliveryPostcode"))
        XCTAssertTrue(cleared["deliveryPostcode"] is NSNull)

        // The preferences read it, or none.
        let read = try JSONDecoder.deliveryTracker.decode(NotificationPreferences.self, from: Data(
            #"{"enabledStages":[],"timezone":"Europe/Zurich","deliveryPostcode":{"postcode":"75001","country":"FR"}}"#.utf8))
        XCTAssertEqual(read.deliveryPostcode, DeliveryPostcode(postcode: "75001", country: "FR"))
        let none = try JSONDecoder.deliveryTracker.decode(NotificationPreferences.self, from: Data(
            #"{"enabledStages":[],"timezone":"Europe/Zurich","deliveryPostcode":null}"#.utf8))
        XCTAssertNil(none.deliveryPostcode)
    }

    func testTheServersAnswerBecomesThePreferencesAndAGuestKeepsItsOwnOnThisIPhone() async throws {
        let transport = PostcodeTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = PostcodeTestURLProtocol.configuration
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        nonisolated(unsafe) var stored: [String: String]? = ["postcode": "8001", "country": "CH"]
        nonisolated(unsafe) var patches: [[String: Any]] = []
        PostcodeTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            if path == "/auth/v1/verify" { return (200, signedIn) }
            guard path == "/api/push/preferences" else { return (404, Data(#"{"error":"Not found"}"#.utf8)) }
            if request.httpMethod == "PATCH" {
                let body = (try? JSONSerialization.jsonObject(with: PostcodeTestURLProtocol.body(of: request)) as? [String: Any]) ?? [:]
                patches.append(body)
                if let value = body["deliveryPostcode"] { stored = value as? [String: String] }
            }
            var answer: [String: Any] = ["enabledStages": ["delivered"], "timezone": "Europe/Zurich"]
            answer["deliveryPostcode"] = stored ?? NSNull()
            return (200, try! JSONSerialization.data(withJSONObject: answer))
        }

        // A guest's Settings postcode stays on this iPhone, and the service is sent none.
        let suite = "PeekDeliveryTrackerTests.guestPostcode.\(UUID().uuidString)"
        let guestDefaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { guestDefaults.removePersistentDomain(forName: suite) }
        let guestSession = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        let guest = ParcelStore(configuration: configuration, session: guestSession, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: PostcodeTestStorage(),
                                                      postcodes: PostcodeMemory(defaults: guestDefaults)))
        guestSession.showWelcome()
        XCTAssertTrue(guest.isGuest)
        await guest.loadNotificationPreferences()
        XCTAssertTrue(guest.offersSettingsPostcode)
        XCTAssertNil(guest.settingsPostcode)
        try await guest.saveDeliveryPostcode(DeliveryPostcode(postcode: "10115", country: "DE"))
        XCTAssertEqual(guest.settingsPostcode, DeliveryPostcode(postcode: "10115", country: "DE"))
        XCTAssertTrue(patches.isEmpty)

        let session = SessionStore(configuration: configuration, persistence: PostcodeTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: PostcodeTestStorage()))
        try await session.verifyCode(email: "test@example.com", code: "123456")
        await store.loadNotificationPreferences()
        XCTAssertTrue(store.offersSettingsPostcode)
        XCTAssertEqual(store.settingsPostcode, DeliveryPostcode(postcode: "8001", country: "CH"))

        // The display units this device sends on their own leave the postcode out.
        func postcodeSaves() -> [[String: Any]] { patches.filter { $0.keys.contains("deliveryPostcode") } }
        try await store.saveDeliveryPostcode(DeliveryPostcode(postcode: "10115", country: "DE"))
        XCTAssertEqual(postcodeSaves().count, 1)
        XCTAssertEqual(postcodeSaves().last?["deliveryPostcode"] as? [String: String], ["postcode": "10115", "country": "DE"])
        XCTAssertEqual(store.notificationPreferences?.deliveryPostcode, DeliveryPostcode(postcode: "10115", country: "DE"))
        XCTAssertEqual(store.settingsPostcode, DeliveryPostcode(postcode: "10115", country: "DE"))

        try await store.saveDeliveryPostcode(nil)
        XCTAssertEqual(postcodeSaves().count, 2)
        XCTAssertTrue(postcodeSaves().last?["deliveryPostcode"] is NSNull)
        XCTAssertNil(store.settingsPostcode)
        XCTAssertTrue(store.offersSettingsPostcode, "The row stays, to save another")
    }
}

private final class PostcodeTestStorage: DeviceParcelStorage {
    var parcels: [DeviceParcel] = []
    var keys: [String: String] = [:]
    func load() -> (parcels: [DeviceParcel], keys: [String: String]) { (parcels, keys) }
    func save(_ parcels: [DeviceParcel], keys: [String: String]) { self.parcels = parcels; self.keys = keys }
}

private final class PostcodeTestSessionPersistence: SessionPersistence {
    var data: Data?
    func save<T: Encodable>(_ value: T) throws { data = try JSONEncoder.deliveryTracker.encode(value) }
    func load<T: Decodable>() -> T? { data.flatMap { try? JSONDecoder.deliveryTracker.decode(T.self, from: $0) } }
    func delete() { data = nil }
}

private final class PostcodeTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var handler: ((URLRequest) -> (Int, Data))?

    @MainActor static var configuration: AppConfiguration {
        AppConfiguration(mode: .api, apiBaseURL: URL(string: "https://postcode.test")!, supabaseURL: URL(string: "https://postcode.test")!,
                         supabasePublishableKey: "public", googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
                         appGroupIdentifier: "postcode.test")
    }

    static func transport() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [PostcodeTestURLProtocol.self]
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

    override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "postcode.test" }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        let (status, data) = Self.handler?(request) ?? (500, Data())
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil,
                                                              headerFields: ["Content-Type": "application/json"])!, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: data)
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}
