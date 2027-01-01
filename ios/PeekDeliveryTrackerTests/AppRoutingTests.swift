import XCTest
@testable import PeekDeliveryTracker

final class AppRoutingTests: XCTestCase {
    @MainActor
    func testLeavingDemoReturnsToTheUnopenedWelcome() {
        let preference = "sdt.native.experience.v1"
        let suite = "SessionRoutingTests.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let session = SessionStore(defaults: defaults)
        session.enterDemo()
        session.showWelcome()

        guard case .welcome = session.state else { return XCTFail("Expected the unopened welcome") }
        XCTAssertNil(defaults.object(forKey: preference))
    }

    @MainActor
    func testSigningOutRestartsTheWelcomeForTheNextVisit() async throws {
        let preference = "sdt.native.experience.v1"
        let suite = "SessionRoutingTests.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let session = SessionStore(defaults: defaults)
        session.showSignIn()
        try await session.signOut()

        guard case .welcome = session.state else { return XCTFail("Expected the unopened welcome") }
        XCTAssertNil(defaults.object(forKey: preference))
    }

    func testTheFootOpensTheSitesLandingAtItsOwnAddressBesideThePrivacyNoticeAndTheCode() {
        let configuration = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://peektracker.com")!, supabaseURL: nil, supabasePublishableKey: "",
                                             googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true, appGroupIdentifier: "routing.test")
        // `/` shows someone signed in on the web their deliveries; the landing has an address of its own.
        XCTAssertEqual(configuration.homePageURL.absoluteString, "https://peektracker.com/home")
        XCTAssertEqual(configuration.privacyURL.absoluteString, "https://peektracker.com/privacy.html")
        XCTAssertEqual(AppConfiguration.sourceURL.scheme, "https")
        XCTAssertEqual(AppConfiguration.sourceURL.host(), "github.com")
    }

    func testInvitationLinksKeepTheTokenOutOfHTTPPathsAndQueries() {
        let code = String(repeating: "a", count: 32)
        let base = URL(string: "https://peektracker.com")!
        let url = FriendInvitationLink.url(code: code, baseURL: base)
        XCTAssertEqual(url.path, "/invite")
        XCTAssertEqual(url.query, "preview=3ba3f5f43b92602683c19aee62a20342b084dd5971ddd33808d81a328879a547")
        XCTAssertFalse(url.query!.contains(code))
        XCTAssertEqual(FriendInvitationLink.code(from: base.absoluteString + "/invite#" + code, baseURL: base), code)
        XCTAssertEqual(url.fragment, code)
        XCTAssertEqual(FriendInvitationLink.code(from: url.absoluteString, baseURL: base), code)
        XCTAssertEqual(FriendInvitationLink.code(from: "peekdeliverytracker://invite#" + code), code)
        for text in ["https://evil.example/invite#" + code, "https://peektracker.com/invite?name=Paul#" + code,
                     "https://user@peektracker.com/invite#" + code, "https://peektracker.com/invite#short",
                     "http://peektracker.com/invite#" + code, "peekdeliverytracker://auth-callback#" + code] {
            XCTAssertNil(FriendInvitationLink.code(from: text, baseURL: base))
        }
    }

    func testShortInvitationLinksAndLegacyCompatibility() {
        let code = String(repeating: "a", count: 32)
        let preview = "Ab7kP2mQ9xR4tY6n"
        let base = URL(string: "https://peektracker.com")!
        let url = FriendInvitationLink.url(code: code, previewId: preview, baseURL: base)
        XCTAssertEqual(url.absoluteString, base.absoluteString + "/i/" + preview)
        XCTAssertNil(url.query)
        XCTAssertNil(url.fragment)
        XCTAssertEqual(FriendInvitationLink.code(from: url.absoluteString, baseURL: base), preview)
        XCTAssertEqual(FriendInvitationLink.code(from: url.absoluteString + "#" + code, baseURL: base), preview)
        XCTAssertEqual(FriendInvitationLink.code(from: url.absoluteString + "?fbclid=tracking#ignored", baseURL: base), preview)
        XCTAssertEqual(FriendInvitationLink.code(from: "peekdeliverytracker://invite#" + preview), preview)
        XCTAssertEqual(FriendInvitationLink.code(from: "peekdeliverytracker://invite#" + code), code)
        for invalid in [base.absoluteString + "/i/short#" + code,
                        base.absoluteString + "/i/" + preview + "/extra#" + code,
                        "https://evil.example/i/" + preview + "#" + code] {
            XCTAssertNil(FriendInvitationLink.code(from: invalid, baseURL: base))
        }
    }

    @MainActor
    func testPendingInvitationSurvivesAuthenticationButNotDismissalOrInvalidReplacement() async {
        let suite = "InvitationRoutingTests.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let store = FriendInvitationStore(defaults: defaults)
        let shortKey = "Ab7kP2mQ9xR4tY6n" // gitleaks:allow -- synthetic invitation ID used only in tests
        store.open(URL(string: AppConfiguration.current.apiBaseURL.absoluteString + "/i/" + shortKey)!)
        store.opened = true
        XCTAssertEqual(store.code, shortKey)
        let restored = FriendInvitationStore(defaults: defaults)
        XCTAssertTrue(restored.isPresenting)
        XCTAssertTrue(restored.opened)
        XCTAssertEqual(restored.code, store.code)
        XCTAssertNil(restored.nickname)
        restored.open(OAuthFlow.callbackURL)
        XCTAssertEqual(restored.code, store.code)
        restored.dismiss()
        XCTAssertFalse(FriendInvitationStore(defaults: defaults).isPresenting)
        store.open(URL(string: "peekdeliverytracker://invite#" + String(repeating: "b", count: 32))!)
        store.open(URL(string: "peekdeliverytracker://invite#invalid")!)
        store.clearPreview()
        await store.loadPreview()
        XCTAssertEqual(store.errorKey, "friends.inviteUnavailable")
        XCTAssertFalse(FriendInvitationStore(defaults: defaults).isPresenting)
    }

    @MainActor
    func testReceivedFriendshipCannotRestoreAConsumedInvitation() {
        let suite = "FriendshipReceiptTests.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let store = FriendInvitationStore(defaults: defaults)
        store.open(URL(string: "peekdeliverytracker://invite#" + String(repeating: "a", count: 32))!)
        store.opened = true
        let friend = FriendCard(id: UUID(), nickname: "Paul")
        store.receive(FriendsActionResponse(acceptedFriend: friend))
        XCTAssertTrue(store.isPresenting)
        XCTAssertEqual(store.receipt?.acceptedFriend?.id, friend.id)
        XCTAssertFalse(FriendInvitationStore(defaults: defaults).isPresenting)
        store.finish()
        XCTAssertEqual(store.completed, 1)
        XCTAssertNil(store.receipt)
    }

    func testFriendNotificationsAndLinksOpenOnlyValidProfileIdentifiers() {
        let friendID = UUID()
        XCTAssertEqual(NativeRoute(remoteNotification: ["kind": "friend_accepted", "friend_id": friendID.uuidString]), .friend(friendID))
        XCTAssertEqual(NativeRoute(url: URL(string: "peekdeliverytracker://friend/\(friendID.uuidString)")!), .friend(friendID))
        XCTAssertNil(NativeRoute(remoteNotification: ["kind": "friend_accepted", "friend_id": "invalid"]))
        XCTAssertNil(NativeRoute(remoteNotification: ["friend_id": friendID.uuidString]))
    }

    func testANotificationNamesItsKindForItsTapToBeCounted() {
        let kinds: [(String, PushKind)] = [("delivery", .delivery), ("link", .link), ("email-added", .emailAdded),
                                           ("assistant-added", .assistantAdded), ("friend", .friend),
                                           ("pickup-reminder", .pickupReminder)]
        for (raw, kind) in kinds {
            XCTAssertEqual(PushKind(remoteNotification: ["parcel_id": UUID().uuidString, "push_kind": raw]), kind)
        }
        // The test notification, one from an older server, and a kind this app doesn't know count nothing.
        XCTAssertNil(PushKind(remoteNotification: [:]))
        XCTAssertNil(PushKind(remoteNotification: ["parcel_id": UUID().uuidString]))
        XCTAssertNil(PushKind(remoteNotification: ["kind": "friend_accepted", "friend_id": UUID().uuidString]))
        XCTAssertNil(PushKind(remoteNotification: ["push_kind": "Delivery"]))
    }

    func testParcelLinksOpenFromTheAppsOwnHostAndScheme() {
        let base = URL(string: "https://peektracker.com")!
        let id = "k7Qm2xHd9RtW"
        for text in ["https://peektracker.com/p/" + id,
                     "https://PEEKTRACKER.com/p/" + id,
                     "https://peektracker.com/p/" + id + "?utm_source=chat",
                     "https://peektracker.com/p/" + id + "/",
                     "peekdeliverytracker://p/" + id,
                     "PeekDeliveryTracker://P/" + id] {
            XCTAssertEqual(ParcelLinkRoute(url: URL(string: text)!, baseURL: base), ParcelLinkRoute(id: id), text)
        }
        // Another deployment answers on its own origin only, port included.
        let local = URL(string: "http://localhost:3000")!
        XCTAssertEqual(ParcelLinkRoute(url: URL(string: "http://localhost:3000/p/" + id)!, baseURL: local)?.id, id)
        XCTAssertNil(ParcelLinkRoute(url: URL(string: "http://localhost:4000/p/" + id)!, baseURL: local))
        XCTAssertNil(ParcelLinkRoute(url: URL(string: "https://peektracker.com/p/" + id)!, baseURL: local, linkHosts: []))

        for text in ["https://evil.example/p/" + id,
                     "https://peektracker.com.evil.example/p/" + id,
                     "https://user@peektracker.com/p/" + id,
                     "http://peektracker.com/p/" + id,
                     "https://peektracker.com:8443/p/" + id,
                     "https://peektracker.com/p/" + id + "/extra",
                     "https://peektracker.com/P/" + id,
                     "https://peektracker.com/x/p/" + id,
                     "https://peektracker.com/p/" + id + "%0A",
                     "https://peektracker.com/p/" + String(id.dropLast()),
                     "https://peektracker.com/p/" + id + "2",
                     "https://peektracker.com/p/",
                     "https://peektracker.com/i/" + id,
                     "peekdeliverytracker://parcel/" + id,
                     "peekdeliverytracker://p/" + id + "/extra",
                     "peekdeliverytracker://p",
                     "peekdeliverytracker://user@p/" + id,
                     "otherapp://p/" + id] {
            XCTAssertNil(ParcelLinkRoute(url: URL(string: text)!, baseURL: base), text)
        }
        // Lookalike characters are not in the alphabet, so a mistyped link is never sent.
        for lookalike in ["0", "1", "I", "O", "l", "-", "_", "é"] {
            XCTAssertFalse(ParcelLinkRoute.validID(String(id.dropLast()) + lookalike), lookalike)
        }
        XCTAssertTrue(ParcelLinkRoute.validID("23456789ABCD"))
        XCTAssertTrue(ParcelLinkRoute.validID("HJKLMNPQRSTU"))
        XCTAssertTrue(ParcelLinkRoute.validID("VWXYZabcdefg"))
        XCTAssertTrue(ParcelLinkRoute.validID("hijkmnopqrst"))
        XCTAssertTrue(ParcelLinkRoute.validID("uvwxyz222222"))

        // A parcel link is not an invitation, and the other routes leave it alone.
        let link = URL(string: "peekdeliverytracker://p/" + id)!
        XCTAssertNil(NativeRoute(url: link))
        XCTAssertFalse(FriendInvitationLink.isInvitation(link, baseURL: base))
        XCTAssertFalse(FriendInvitationLink.isInvitation(URL(string: "https://peektracker.com/p/" + id)!, baseURL: base))
    }

    func testLinksFromAHostTheSiteLeftStillOpenAndNothingIsBuiltOnIt() {
        let base = URL(string: "https://peektracker.com")!
        let earlier = ["delivery.plhery.com"]
        let id = "k7Qm2xHd9RtW"
        let preview = "Ab7kP2mQ9xR4tY6n"
        let code = String(repeating: "a", count: 32)

        XCTAssertEqual(ParcelLinkRoute(url: URL(string: "https://delivery.plhery.com/p/" + id + "#n=Moon%20lamp")!, baseURL: base, linkHosts: earlier),
                       ParcelLinkRoute(id: id, name: "Moon lamp"))
        XCTAssertEqual(ParcelLinkRoute(url: URL(string: "https://DELIVERY.plhery.com/p/" + id + "?utm_source=chat")!, baseURL: base, linkHosts: earlier)?.id, id)
        XCTAssertEqual(FriendInvitationLink.code(from: "https://delivery.plhery.com/i/" + preview, baseURL: base, linkHosts: earlier), preview)
        XCTAssertEqual(FriendInvitationLink.code(from: "https://delivery.plhery.com/invite#" + code, baseURL: base, linkHosts: earlier), code)
        XCTAssertTrue(FriendInvitationLink.isInvitation(URL(string: "https://delivery.plhery.com/invite")!, baseURL: base, linkHosts: earlier))
        // The site's own host opens as before.
        XCTAssertEqual(ParcelLinkRoute(url: URL(string: "https://peektracker.com/p/" + id)!, baseURL: base, linkHosts: earlier)?.id, id)
        XCTAssertEqual(FriendInvitationLink.code(from: "https://peektracker.com/i/" + preview, baseURL: base, linkHosts: earlier), preview)

        // Only the hosts named in the configuration, over HTTPS on its own port.
        for text in ["http://delivery.plhery.com", "https://delivery.plhery.com:8443", "https://user@delivery.plhery.com",
                     "https://delivery.plhery.com.evil.example", "https://old.delivery.plhery.com", "https://evil.example"] {
            XCTAssertNil(ParcelLinkRoute(url: URL(string: text + "/p/" + id)!, baseURL: base, linkHosts: earlier), text)
            XCTAssertNil(FriendInvitationLink.code(from: text + "/i/" + preview, baseURL: base, linkHosts: earlier), text)
            XCTAssertFalse(SiteLink.belongs(URL(string: text + "/")!, baseURL: base, linkHosts: earlier), text)
        }
        XCTAssertNil(ParcelLinkRoute(url: URL(string: "https://delivery.plhery.com/p/" + id)!, baseURL: base, linkHosts: []))
        XCTAssertNil(FriendInvitationLink.code(from: "https://delivery.plhery.com/i/" + preview, baseURL: base, linkHosts: []))
        // The same paths and ids as on the site's own host, nothing more.
        XCTAssertNil(ParcelLinkRoute(url: URL(string: "https://delivery.plhery.com/p/" + id + "/extra")!, baseURL: base, linkHosts: earlier))
        XCTAssertNil(FriendInvitationLink.code(from: "https://delivery.plhery.com/i/short", baseURL: base, linkHosts: earlier))
        XCTAssertFalse(FriendInvitationLink.isInvitation(URL(string: "https://delivery.plhery.com/")!, baseURL: base, linkHosts: earlier))

        // A link the app shares is always on the site's own host.
        XCTAssertEqual(FriendInvitationLink.url(code: code, previewId: preview, baseURL: base).absoluteString, "https://peektracker.com/i/" + preview)
        XCTAssertEqual(FriendInvitationLink.url(code: code, baseURL: base).host, "peektracker.com")

        XCTAssertEqual(AppConfiguration.linkHosts(in: " Delivery.plhery.com,old.example.com  third.example.com "),
                       ["delivery.plhery.com", "old.example.com", "third.example.com"])
        XCTAssertEqual(AppConfiguration.linkHosts(in: ""), [])
        XCTAssertEqual(AppConfiguration.linkHosts(in: "https://delivery.plhery.com delivery.plhery.com:443 localhost user@old.example.com *.example.com -a.example.com"), [])
    }

    func testALinkToANumberOpensAddWithItFromTheSitesHostsOnly() {
        let base = URL(string: "https://peektracker.com")!
        let earlier = ["delivery.plhery.com"]
        func route(_ text: String) -> TrackLinkRoute? {
            TrackLinkRoute(url: URL(string: text)!, baseURL: base, linkHosts: earlier)
        }

        // On the site's own host and on a host it answered on before, with or without the closing slash.
        XCTAssertEqual(route("https://peektracker.com/track#TEST0001"), TrackLinkRoute(trackingInput: "TEST0001"))
        XCTAssertEqual(route("https://PEEKTRACKER.com/track#TEST0001")?.trackingInput, "TEST0001")
        XCTAssertEqual(route("https://peektracker.com/track/#TEST0001")?.trackingInput, "TEST0001")
        XCTAssertEqual(route("https://delivery.plhery.com/track#TEST0001")?.trackingInput, "TEST0001")
        XCTAssertNil(TrackLinkRoute(url: URL(string: "https://delivery.plhery.com/track#TEST0001")!, baseURL: base, linkHosts: []))
        // Another deployment answers on its own origin only, port included.
        let local = URL(string: "http://localhost:3000")!
        XCTAssertEqual(TrackLinkRoute(url: URL(string: "http://localhost:3000/track#TEST0001")!, baseURL: local)?.trackingInput, "TEST0001")
        XCTAssertNil(TrackLinkRoute(url: URL(string: "http://localhost:4000/track#TEST0001")!, baseURL: local))

        // Decoded and trimmed, and no longer than a share's text.
        XCTAssertEqual(route("https://peektracker.com/track#1Z999%20AA")?.trackingInput, "1Z999 AA")
        XCTAssertEqual(route("https://peektracker.com/track#%20%0A1Z999%20AA%09")?.trackingInput, "1Z999 AA")
        XCTAssertEqual(route("https://peektracker.com/track#TEST%2B0001%26")?.trackingInput, "TEST+0001&")
        XCTAssertEqual(route("https://peektracker.com/track#TEST0001%")?.trackingInput, "TEST0001%")
        XCTAssertEqual(route("https://peektracker.com/track#" + String(repeating: "7", count: 12_000))?.trackingInput,
                       String(repeating: "7", count: ShareInbox.textLimit))

        // Without a number, Add opens empty.
        for text in ["https://peektracker.com/track", "https://peektracker.com/track/", "https://peektracker.com/track#",
                     "https://peektracker.com/track#%20%20"] {
            XCTAssertEqual(route(text), TrackLinkRoute(trackingInput: ""), text)
        }

        // The number is read after the `#` only: the query is never read, and a query instead of a `#` is not this link.
        XCTAssertEqual(route("https://peektracker.com/track?tracking=TEST0002#TEST0001")?.trackingInput, "TEST0001")
        XCTAssertEqual(route("https://peektracker.com/track?utm_source=chat#")?.trackingInput, "")
        for text in ["https://peektracker.com/track?TEST0001",
                     "https://peektracker.com/track?tracking=TEST0001",
                     "https://peektracker.com/track/?tracking=TEST0001",
                     "https://evil.example/track#TEST0001",
                     "https://peektracker.com.evil.example/track#TEST0001",
                     "https://old.delivery.plhery.com/track#TEST0001",
                     "https://user@peektracker.com/track#TEST0001",
                     "http://peektracker.com/track#TEST0001",
                     "http://delivery.plhery.com/track#TEST0001",
                     "https://peektracker.com:8443/track#TEST0001",
                     "https://peektracker.com/Track#TEST0001",
                     "https://peektracker.com/tracking#TEST0001",
                     "https://peektracker.com/track/TEST0001",
                     "https://peektracker.com/track//#TEST0001",
                     "https://peektracker.com/fr/track#TEST0001",
                     "https://peektracker.com/#TEST0001",
                     "https://peektracker.com/p/k7Qm2xHd9RtW#TEST0001",
                     "peekdeliverytracker://track#TEST0001",
                     "peekdeliverytracker://add?tracking=TEST0001"] {
            XCTAssertNil(route(text), text)
        }

        // It is no other link, and the other routes leave it alone.
        let link = URL(string: "https://peektracker.com/track#TEST0001")!
        XCTAssertNil(NativeRoute(url: link))
        XCTAssertNil(ParcelLinkRoute(url: link, baseURL: base))
        XCTAssertFalse(FriendInvitationLink.isInvitation(link, baseURL: base))
    }

    /// Add filled from a link to a number is counted as it shows the number and as it adds that parcel, at the `add`
    /// spot; Add opened another way, or filled since with something else, counts nothing.
    @MainActor func testAddFilledFromALinkToANumberIsCountedAsItShowsAndAsItAdds() throws {
        var sent: [String] = []
        let send = { (name: String, spot: String) in sent.append("\(name) \(spot)") }
        var count = TrackLinkAdd()
        let linked = SharedParcelDraft(trackingInput: "TEST0001")
        let shared = SharedParcelDraft(trackingInput: "TEST0002")

        count.added(from: nil, send: send)
        count.added(from: shared, send: send)
        XCTAssertEqual(sent, [])

        count.shown(linked, send: send)
        XCTAssertEqual(sent, ["track-link-shown add"])
        count.added(from: shared, send: send)
        count.added(from: nil, send: send)
        XCTAssertEqual(sent, ["track-link-shown add"], "Filled since with something else")
        count.added(from: linked, send: send)
        count.added(from: linked, send: send)
        XCTAssertEqual(sent, ["track-link-shown add", "track-link-add add"], "Once")

        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: ["track-link-shown", "track-link-add"]))
    }

    func testAMailToPeekNamesTheVersionAndNothingElse() {
        XCTAssertEqual(AppConfiguration.feedbackURL(version: "1.0.2").absoluteString,
                       "mailto:hello@peektracker.com?subject=Peek%201.0.2%20feedback")
        XCTAssertFalse(AppConfiguration.version.isEmpty)
    }

    func testATappedWebLinkDeliveredTwiceOpensOnce() {
        let link = URL(string: "https://peektracker.com/p/k7Qm2xHd9RtW")!
        let other = URL(string: "https://peektracker.com/i/Ab7kP2mQ9xR4tY6n")!
        let start = Date(timeIntervalSince1970: 1_800_000_000)
        var deliveries = LinkDeliveries()
        XCTAssertFalse(deliveries.isRepeat(link, now: start))
        XCTAssertTrue(deliveries.isRepeat(link, now: start.addingTimeInterval(0.05)))
        // Another link, or the same one tapped again later, opens.
        XCTAssertFalse(deliveries.isRepeat(other, now: start.addingTimeInterval(0.1)))
        XCTAssertFalse(deliveries.isRepeat(link, now: start.addingTimeInterval(0.2)))
        XCTAssertFalse(deliveries.isRepeat(link, now: start.addingTimeInterval(2)))
    }

    func testAParcelLinkCarriesItsNameOnlyAfterTheHash() {
        let base = URL(string: "https://peektracker.com")!
        let id = "k7Qm2xHd9RtW"
        func name(_ fragment: String) -> String? {
            ParcelLinkRoute(url: URL(string: "https://peektracker.com/p/" + id + fragment)!, baseURL: base)?.name
        }
        XCTAssertEqual(name("#n=New%20sneakers"), "New sneakers")
        XCTAssertEqual(name("#n=Caf%C3%A9%20%E2%98%95"), "Café ☕")
        XCTAssertEqual(name("#x=1&n=Moon%20lamp"), "Moon lamp")
        XCTAssertEqual(name("#n=a+b%26c"), "a+b&c")
        XCTAssertEqual(name("?n=Query#n=Fragment"), "Fragment")
        XCTAssertEqual(ParcelLinkRoute(url: URL(string: "peekdeliverytracker://p/" + id + "#n=Kind%20of%20Blue")!, baseURL: base),
                       ParcelLinkRoute(id: id, name: "Kind of Blue"))
        for fragment in ["", "#", "#n=", "#n=%20%20", "#name=Lamp", "#Lamp", "?n=Query"] {
            XCTAssertNil(name(fragment), fragment)
        }
        // The link opens whatever follows the hash.
        XCTAssertEqual(ParcelLinkRoute(url: URL(string: "https://peektracker.com/p/" + id + "#anything")!, baseURL: base), ParcelLinkRoute(id: id))

        // The name is cleaned to what a parcel's name may hold: one line, 80 characters.
        XCTAssertEqual(ParcelLinkRoute.name(inFragment: "n=%20Line%0Aone%09two%20"), "Line one two")
        XCTAssertEqual(ParcelLinkRoute.name(inFragment: "n=" + String(repeating: "a", count: 100)), String(repeating: "a", count: 80))
        XCTAssertEqual(ParcelLinkRoute.name(inFragment: "n=" + String(repeating: "%F0%9F%93%A6", count: 50))?.utf16.count, 80)
        XCTAssertNil(ParcelLinkRoute.name(inFragment: "n=%ZZ"))
        XCTAssertNil(ParcelLinkRoute.name(inFragment: nil))
    }

    func testAParcelLinkCarriesItsShopAfterItsName() {
        let base = URL(string: "https://peektracker.com")!
        let id = "k7Qm2xHd9RtW"
        func route(_ fragment: String) -> ParcelLinkRoute? {
            ParcelLinkRoute(url: URL(string: "https://peektracker.com/p/" + id + fragment)!, baseURL: base)
        }
        XCTAssertEqual(route("#n=New%20sneakers&s=Amazon"), ParcelLinkRoute(id: id, name: "New sneakers", shop: "Amazon"))
        XCTAssertEqual(route("#s=Corner%20Bookshop"), ParcelLinkRoute(id: id, shop: "Corner Bookshop"))
        // A known shop reads in its own spelling, whatever the link says.
        XCTAssertEqual(route("#s=amazon")?.shop, "Amazon")
        XCTAssertEqual(route("#s=www.temu.com")?.shop, "Temu")
        XCTAssertEqual(route("#s=ALIEXPRESS")?.shop, "AliExpress")
        // Any other is cleaned as a shop's name is stored: one line, at most 40 characters.
        XCTAssertEqual(route("#s=%20Corner%0A%20Bookshop%09")?.shop, "Corner Bookshop")
        XCTAssertEqual(route("#s=" + String(repeating: "a", count: 60))?.shop, String(repeating: "a", count: 40))
        for fragment in ["#s=", "#s=%20%0A", "#shop=Amazon", "?s=Amazon"] {
            XCTAssertNil(route(fragment)?.shop, fragment)
        }
        XCTAssertNil(ParcelLinkWords(fragment: "s=%ZZ").shop)

        // Written after the name, as the site writes it, and read back the same.
        let address = ParcelLinkRoute.address(id: id, words: ParcelLinkWords(name: "Moon lamp", shop: "Corner Bookshop & Co"), baseURL: base)
        XCTAssertEqual(address.absoluteString, "https://peektracker.com/p/k7Qm2xHd9RtW#n=Moon%20lamp&s=Corner%20Bookshop%20%26%20Co")
        XCTAssertEqual(ParcelLinkRoute(url: address, baseURL: base), ParcelLinkRoute(id: id, name: "Moon lamp", shop: "Corner Bookshop & Co"))
        XCTAssertEqual(ParcelLinkRoute.address(id: id, words: ParcelLinkWords(shop: "amazon"), baseURL: base).absoluteString,
                       "https://peektracker.com/p/k7Qm2xHd9RtW#s=Amazon")
        // A gift's words never go in an address.
        XCTAssertEqual(ParcelLinkRoute.address(id: id, words: ParcelLinkWords(shop: "Amazon", note: "Enjoy", from: "Sam"), baseURL: base).absoluteString,
                       "https://peektracker.com/p/k7Qm2xHd9RtW#s=Amazon")
    }

    func testAHandedOverLinkCarriesItsOwnerKeyBesideItsWords() throws {
        let base = URL(string: "https://peektracker.com")!
        let id = "k7Qm2xHd9RtW"
        let key = "Ab3_-" + String(repeating: "x", count: 38)
        func route(_ address: String) -> ParcelLinkRoute? {
            ParcelLinkRoute(url: URL(string: address)!, baseURL: base, linkHosts: ["delivery.plhery.com"])
        }

        // The site opens the app on the host it answered on before, or on the app's own scheme.
        let handed = try XCTUnwrap(route("https://delivery.plhery.com/p/\(id)#k=\(key)"))
        XCTAssertEqual(handed.id, id)
        XCTAssertEqual(handed.key, key)
        XCTAssertEqual(route("peekdeliverytracker://p/\(id)#k=\(key)")?.key, key)

        // The other words stay readable around it, in any order.
        let worded = try XCTUnwrap(route("https://delivery.plhery.com/p/\(id)#n=Moon%20lamp&k=\(key)&g=Enjoy&f=Sam"))
        XCTAssertEqual(worded, ParcelLinkRoute(id: id, name: "Moon lamp", note: "Enjoy", from: "Sam", key: key))
        XCTAssertEqual(route("https://peektracker.com/p/\(id)#k=\(key)&n=Moon%20lamp")?.name, "Moon lamp")

        // Anything that is not a key is no key, and the link still opens.
        for fragment in ["", "#k=", "#k=\(key.dropLast())", "#k=\(key)x", "#k=\(key.dropLast())%2B", "#k=\(key.dropLast())=",
                         "#K=\(key)", "#key=\(key)", "#n=k%3D\(key)", "?k=\(key)"] {
            let opened = route("https://delivery.plhery.com/p/\(id)\(fragment)")
            XCTAssertEqual(opened?.id, id, fragment)
            XCTAssertNil(opened?.key, fragment)
        }
        XCTAssertNil(ParcelLinkRoute(id: id, key: "short").key)
        XCTAssertTrue(ParcelLinkRoute.validKey(key))
        XCTAssertFalse(ParcelLinkRoute.validKey(String(repeating: "é", count: 43)))

        // The key never goes into an address the app builds, nor into what the route says of itself.
        let address = ParcelLinkRoute.address(id: id, words: ParcelLinkWords(name: "Moon lamp"), baseURL: base)
        XCTAssertEqual(address.absoluteString, "https://peektracker.com/p/\(id)#n=Moon%20lamp")
        XCTAssertFalse("\(worded)".contains(key))
        XCTAssertFalse(String(reflecting: worded).contains(key))
    }

    func testParsesParcelDeepLink() {
        let parcelID = UUID()
        let url = URL(string: "peekdeliverytracker://parcel/\(parcelID.uuidString)")!

        XCTAssertEqual(NativeRoute(url: url), .parcel(parcelID))
        XCTAssertEqual(NativeRoute(url: DeliveryWidgetList.link), .parcels)
    }

    func testParsesAddDeepLinkAndDecodesTrackingInput() {
        let url = URL(string: "peekdeliverytracker://add?tracking=1Z999%20AA")!

        XCTAssertEqual(NativeRoute(url: url), .add(trackingInput: "1Z999 AA"))
    }

    func testRejectsMalformedOrUnrelatedDeepLinks() {
        XCTAssertNil(NativeRoute(url: URL(string: "https://parcel/not-ours")!))
        XCTAssertNil(NativeRoute(url: URL(string: "peekdeliverytracker://parcel/not-a-uuid")!))
        XCTAssertNil(NativeRoute(url: OAuthFlow.callbackURL))
    }

    func testParsesParcelNotificationPayload() {
        let parcelID = UUID()

        XCTAssertEqual(
            NativeRoute(remoteNotification: ["parcel_id": parcelID.uuidString]),
            .parcel(parcelID)
        )
        XCTAssertNil(NativeRoute(remoteNotification: ["parcel_id": "not-a-uuid"]))
        XCTAssertNil(NativeRoute(remoteNotification: ["other": parcelID.uuidString]))
    }

    func testANotificationAboutAFollowedLinkOpensThatLink() {
        let payload: [AnyHashable: Any] = ["aps": ["alert": ["title": "Out for delivery"], "thread-id": "link-k7Qm2xHd9RtW"],
                                           "link_id": "k7Qm2xHd9RtW"]
        XCTAssertEqual(NativeRoute(remoteNotification: payload), .link("k7Qm2xHd9RtW"))
        XCTAssertNil(NativeRoute(remoteNotification: ["link_id": "not-a-link"]))
        XCTAssertNil(NativeRoute(remoteNotification: ["link_id": "k7Qm2xHd9RtW0"]))
        XCTAssertNil(NativeRoute(remoteNotification: ["link_id": 12]))
    }

    /// What signing out takes off the device: the account's, and nothing that may be the device's own.
    func testAnAccountsNotificationsAreToldFromTheDevicesOwn() {
        let aps: [AnyHashable: Any] = ["alert": ["title": "Out for delivery"]]
        let id = UUID().uuidString
        for payload: [AnyHashable: Any] in [
            ["aps": aps, "parcel_id": id, "push_kind": "delivery"],
            ["aps": aps, "parcel_id": id, "push_kind": "email-added"],
            ["aps": aps, "kind": "friend_accepted", "friend_id": id, "push_kind": "friend"],
            ["aps": aps],
            ["aps": ["alert": ["title": "Out for delivery"], "thread-id": id] as [AnyHashable: Any]],
        ] { XCTAssertTrue(NativeRoute.isAccounts(remoteNotification: payload), "\(payload)") }
        for payload: [AnyHashable: Any] in [
            ["aps": aps, "link_id": "k7Qm2xHd9RtW", "push_kind": "link"],
            // To a build that can't open a parcel, which the service names no link.
            ["aps": ["alert": ["title": "Out for delivery"], "thread-id": "link-k7Qm2xHd9RtW"] as [AnyHashable: Any]],
            // From a server through Peek's relay, and not opened.
            ["aps": aps, "sealed": "c2VhbGVk"],
        ] { XCTAssertFalse(NativeRoute.isAccounts(remoteNotification: payload), "\(payload)") }
    }

    func testGoogleAuthorizationURLReturnsToNativeAppWithPKCE() throws {
        let url = try XCTUnwrap(OAuthFlow.authorizationURL(
            baseURL: URL(string: "https://example.supabase.co")!,
            provider: "google",
            codeChallenge: "challenge-value"
        ))
        let components = try XCTUnwrap(URLComponents(url: url, resolvingAgainstBaseURL: false))
        let query = Dictionary(uniqueKeysWithValues: (components.queryItems ?? []).map { ($0.name, $0.value) })

        XCTAssertEqual(components.path, "/auth/v1/authorize")
        XCTAssertEqual(query["provider"]!, "google")
        XCTAssertEqual(query["redirect_to"]!, OAuthFlow.callbackURL.absoluteString)
        XCTAssertEqual(query["code_challenge"]!, "challenge-value")
        XCTAssertEqual(query["code_challenge_method"]!, "s256")
    }

    func testOAuthCodeOnlyAcceptsTheExpectedNativeCallback() {
        XCTAssertEqual(
            OAuthFlow.authorizationCode(
                from: URL(string: "peekdeliverytracker://auth-callback?code=valid-code")!
            ),
            "valid-code"
        )
        XCTAssertNil(OAuthFlow.authorizationCode(
            from: URL(string: "peekdeliverytracker://other?code=valid-code")!
        ))
        XCTAssertNil(OAuthFlow.authorizationCode(
            from: URL(string: "https://auth-callback?code=valid-code")!
        ))
        XCTAssertNil(OAuthFlow.authorizationCode(
            from: URL(string: "peekdeliverytracker://auth-callback?code=")!
        ))
    }

    func testCancelOnGooglesPageIsTheReadersOwnNoAndTheServersRefusalIsNot() {
        let answers = [
            "peekdeliverytracker://auth-callback?error=access_denied&error_description=The+user+denied+it": true,
            "PeekDeliveryTracker://AUTH-CALLBACK?error=access_denied": true,
            "peekdeliverytracker://auth-callback?error=access_denied&error_code=user_banned": false,
            "peekdeliverytracker://auth-callback?error=server_error": false,
            "peekdeliverytracker://auth-callback?code=valid-code": false,
            "peekdeliverytracker://auth-callback": false,
            "peekdeliverytracker://other?error=access_denied": false,
            "https://auth-callback?error=access_denied": false,
        ]
        for (address, declined) in answers {
            XCTAssertEqual(OAuthFlow.declined(from: URL(string: address)!), declined, address)
        }
    }

    func testCustomOIDCAuthorizationKeepsTheProviderAndPKCEInSeparateQueryItems() throws {
        let url = try XCTUnwrap(OAuthFlow.authorizationURL(
            baseURL: URL(string: "https://auth.example.com")!,
            provider: "custom:authentik",
            codeChallenge: "challenge+with&reserved=characters"
        ))
        let components = try XCTUnwrap(URLComponents(url: url, resolvingAgainstBaseURL: false))
        let query = Dictionary(uniqueKeysWithValues: (components.queryItems ?? []).map { ($0.name, $0.value) })
        XCTAssertEqual(components.path, "/auth/v1/authorize")
        XCTAssertEqual(query.count, 4)
        XCTAssertEqual(query["provider"]!, "custom:authentik")
        XCTAssertEqual(query["redirect_to"]!, "peekdeliverytracker://auth-callback")
        XCTAssertEqual(query["code_challenge"]!, "challenge+with&reserved=characters")
        XCTAssertEqual(query["code_challenge_method"]!, "s256")
    }

    func testCustomOIDCConfigurationIsOptionalAndCanBeTheOnlySignInMethod() {
        var configuration = AppConfiguration(mode: .api,
            apiBaseURL: URL(string: "https://peek.example.com")!,
            supabaseURL: URL(string: "https://auth.example.com")!, supabasePublishableKey: "public-key",
            googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false,
            appGroupIdentifier: "oidc.test")
        XCTAssertTrue(configuration.authenticationConfigured)
        XCTAssertFalse(configuration.oidcAuthEnabled)

        configuration.oidcProvider = "custom:authentik"
        XCTAssertFalse(configuration.authenticationConfigured)
        configuration.oidcName = "Authentik"
        XCTAssertTrue(configuration.authenticationConfigured)
        XCTAssertTrue(configuration.oidcAuthEnabled)

        configuration.oidcProvider = ""
        XCTAssertFalse(configuration.authenticationConfigured)
        configuration.oidcProvider = "custom:authentik"
        configuration.oidcName = " \n "
        XCTAssertFalse(configuration.authenticationConfigured)
    }

    func testCustomOIDCRejectsInvalidIdentifiersBeforeOpeningAuthorization() {
        for provider in ["custom:", "authentik", "custom:AuthEntik", "custom:a_b", "custom:a.b",
                         "custom:a&redirect_to=https://evil.example", "custom:a\n", " custom:a",
                         "custom:" + String(repeating: "a", count: 44)] {
            XCTAssertFalse(OAuthFlow.validCustomProvider(provider), provider)
            XCTAssertNil(OAuthFlow.authorizationURL(baseURL: URL(string: "https://auth.example.com")!,
                                                    provider: provider, codeChallenge: "challenge"), provider)
        }
        XCTAssertTrue(OAuthFlow.validCustomProvider("custom:" + String(repeating: "a", count: 43)))
        XCTAssertTrue(OAuthFlow.validCustomProvider("custom:my-provider:v2"))
    }
}

final class ShareInboxTests: XCTestCase {
    func testOnlySavedFreshDraftsAreConsumedOnce() {
        let defaults = UserDefaults(suiteName: "share-inbox-tests")!
        defer { defaults.removePersistentDomain(forName: "share-inbox-tests") }
        let now = Date()
        let draft = SharedParcelDraft(trackingInput: "12345678", createdAt: now)
        XCTAssertEqual(ShareInbox.consume(defaults: defaults, now: now), [])
        XCTAssertFalse(ShareInbox.isPending(defaults: defaults, now: now))
        XCTAssertTrue(ShareInbox.save(draft, defaults: defaults))
        // Seen waiting, it stays for the deliveries to take.
        XCTAssertTrue(ShareInbox.isPending(defaults: defaults, now: now))
        XCTAssertTrue(ShareInbox.isPending(defaults: defaults, now: now))
        XCTAssertFalse(ShareInbox.isPending(defaults: defaults, now: now.addingTimeInterval(601)))
        XCTAssertEqual(ShareInbox.consume(defaults: defaults, now: now), [draft])
        XCTAssertFalse(ShareInbox.isPending(defaults: defaults, now: now))
        XCTAssertEqual(ShareInbox.consume(defaults: defaults, now: now), [])
        ShareInbox.save(draft, defaults: defaults)
        XCTAssertEqual(ShareInbox.consume(defaults: defaults, now: now.addingTimeInterval(601)), [])
        XCTAssertNil(defaults.data(forKey: "sdt.sharedParcelDraft"))
    }

    func testDraftsSavedOneAfterTheOtherAllWait() {
        let defaults = UserDefaults(suiteName: "share-inbox-several-tests")!
        defer { defaults.removePersistentDomain(forName: "share-inbox-several-tests") }
        let now = Date()
        func draft(_ text: String, _ age: TimeInterval) -> SharedParcelDraft {
            SharedParcelDraft(trackingInput: text, createdAt: now.addingTimeInterval(-age))
        }
        let (old, first, again, second) = (draft("11111111", 700), draft("12345678", 30), draft("12345678", 20), draft("87654321", 10))
        for shared in [old, first, second, again] { XCTAssertTrue(ShareInbox.save(shared, defaults: defaults)) }
        XCTAssertEqual(ShareInbox.consume(defaults: defaults, now: now), [second, again], "The one shared twice waits once")
        XCTAssertFalse(ShareInbox.isPending(defaults: defaults, now: now))
        for number in 0..<14 { ShareInbox.save(draft("\(number)", 0), defaults: defaults) }
        XCTAssertEqual(ShareInbox.consume(defaults: defaults, now: now).map(\.trackingInput), (4..<14).map(String.init))
    }

    func testDiscardLegacyUnconfirmedAndMalformedDrafts() {
        let defaults = UserDefaults(suiteName: "share-inbox-legacy-tests")!
        defer { defaults.removePersistentDomain(forName: "share-inbox-legacy-tests") }
        for data in [Data("broken".utf8), Data("{\"id\":\"00000000-0000-4000-8000-000000000001\",\"label\":\"\",\"trackingInput\":\"12345678\"}".utf8)] {
            defaults.set(data, forKey: "sdt.sharedParcelDraft")
            XCTAssertEqual(ShareInbox.consume(defaults: defaults), [])
            XCTAssertNil(defaults.data(forKey: "sdt.sharedParcelDraft"))
        }
    }
}

final class ServerSettingTests: XCTestCase {
    private let answer = Data("""
    {"apiVersion":1,"name":"Parcels","auth":{"supabaseUrl":"https://supabase.parcels.example","publishableKey":"sb_publishable_example",
    "email":false,"google":true,"apple":true,"oidc":{"provider":"custom:company","name":"Company"}},
    "push":{"vapidPublicKey":"BKey","apnsBundleId":null,"fcmProjectId":null}}
    """.utf8)
    private let builtIn = AppConfiguration(
        mode: .api, apiBaseURL: URL(string: "https://peektracker.com")!, supabaseURL: URL(string: "https://supabase.peek.example"),
        supabasePublishableKey: "sb_publishable_peek", googleAuthEnabled: true, appleAuthEnabled: true, emailOTPEnabled: true,
        appGroupIdentifier: "group.example", linkHosts: ["delivery.plhery.com"]
    )

    func testATypedAddressNamesAnHTTPSOrigin() {
        XCTAssertEqual(ServerSetting.origin(from: " parcels.example.com "), URL(string: "https://parcels.example.com"))
        XCTAssertEqual(ServerSetting.origin(from: "https://Parcels.Example.com/app?x=1#top"), URL(string: "https://parcels.example.com"))
        XCTAssertEqual(ServerSetting.origin(from: "https://parcels.example.com:443"), URL(string: "https://parcels.example.com"))
        XCTAssertEqual(ServerSetting.origin(from: "parcels.example.com:8443/"), URL(string: "https://parcels.example.com:8443"))
        for refused in ["", "http://parcels.example.com", "https://user:secret@parcels.example.com", "parcels example", "ftp://parcels.example.com"] {
            XCTAssertNil(ServerSetting.origin(from: refused), refused)
        }
    }

    func testTheServersAnswerSaysWhetherTheAppCanUseIt() throws {
        let instance = try ServerSetting.instance(from: answer, status: 200).get()
        XCTAssertEqual(instance.name, "Parcels")
        XCTAssertEqual(ServerSetting.instance(from: answer, status: 503), .failure(.unreachable))
        XCTAssertEqual(ServerSetting.instance(from: answer, status: 429), .failure(.unreachable))
        XCTAssertEqual(ServerSetting.instance(from: Data("<html>".utf8), status: 404), .failure(.notPeek))
        XCTAssertEqual(ServerSetting.instance(from: Data("<html>".utf8), status: 200), .failure(.notPeek))
        let older = Data(String(decoding: answer, as: UTF8.self).replacingOccurrences(of: "\"apiVersion\":1", with: "\"apiVersion\":0").utf8)
        XCTAssertEqual(ServerSetting.instance(from: older, status: 200), .failure(.tooOld))
        XCTAssertEqual(ServerSetting.Failure.tooOld.messageKey, "server.tooOld")
        XCTAssertEqual(ServerSetting.Failure.localNetwork.messageKey, "server.localNetwork")
    }

    func testAnotherServerSignsInItsOwnWayButNeverWithApple() throws {
        let instance = try ServerSetting.instance(from: answer, status: 200).get()
        let other = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://parcels.example")!, instance: instance))
        XCTAssertEqual(other.apiBaseURL, URL(string: "https://parcels.example"))
        XCTAssertEqual(other.supabaseURL, URL(string: "https://supabase.parcels.example"))
        XCTAssertEqual(other.supabasePublishableKey, "sb_publishable_example")
        XCTAssertTrue(other.googleAuthEnabled)
        XCTAssertFalse(other.appleAuthEnabled)
        XCTAssertFalse(other.emailOTPEnabled)
        XCTAssertTrue(other.oidcAuthEnabled)
        XCTAssertEqual(other.oidcName, "Company")
        XCTAssertEqual(other.linkHosts, [])
        XCTAssertEqual(other.appGroupIdentifier, "group.example")
        // A server without sign-in follows parcels without an account; the build's own server needs no choice.
        var withoutSignIn = instance
        withoutSignIn.auth = nil
        XCTAssertFalse(ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://parcels.example")!,
                                                                                  instance: withoutSignIn)).authenticationConfigured)
        let own = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://peektracker.com")!, instance: instance))
        XCTAssertTrue(own.appleAuthEnabled)
        XCTAssertEqual(own.linkHosts, ["delivery.plhery.com"])
    }

    /// Peek's own server asks about parcels and reminds guests of accounts as it always did; another does what it says,
    /// and one that says nothing, older than the question, does neither.
    func testAnotherServerAsksAboutParcelsAndRemindsOfAccountsOnlyWhereItSaysSo() throws {
        XCTAssertTrue(builtIn.asksParcelFeedback)
        XCTAssertTrue(builtIn.remindsOfAccount)
        var instance = try ServerSetting.instance(from: answer, status: 200).get()
        XCTAssertNil(instance.parcelFeedback)
        let origin = URL(string: "https://parcels.example")!
        let silent = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: origin, instance: instance))
        XCTAssertFalse(silent.asksParcelFeedback)
        XCTAssertFalse(silent.remindsOfAccount)
        instance.parcelFeedback = true
        instance.accountReminders = false
        let asking = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: origin, instance: instance))
        XCTAssertTrue(asking.asksParcelFeedback)
        XCTAssertFalse(asking.remindsOfAccount)
        instance.parcelFeedback = false
        instance.accountReminders = true
        let reminding = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: origin, instance: instance))
        XCTAssertFalse(reminding.asksParcelFeedback)
        XCTAssertTrue(reminding.remindsOfAccount)
        // Peek's own server, even with an answer that says otherwise, keeps what it always did.
        let own = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://peektracker.com")!, instance: instance))
        XCTAssertTrue(own.asksParcelFeedback)
        XCTAssertTrue(own.remindsOfAccount)
    }

    /// Peek AI's switches show on any server but one that says it has no model; an older server, which says nothing,
    /// keeps them, and so does Peek's own server whatever its answer says.
    func testOnlyAServerWithNoModelHidesPeekAisSwitches() throws {
        XCTAssertTrue(builtIn.offersPeekAi)
        var instance = try ServerSetting.instance(from: answer, status: 200).get()
        XCTAssertNil(instance.peekAi)
        let origin = URL(string: "https://parcels.example")!
        XCTAssertTrue(ServerSetting.configuration(builtIn, choice: ServerChoice(origin: origin, instance: instance)).offersPeekAi)
        let none = try ServerSetting.instance(from: Data(String(decoding: answer, as: UTF8.self)
            .replacingOccurrences(of: "\"name\":\"Parcels\",", with: "\"name\":\"Parcels\",\"peekAi\":false,").utf8), status: 200).get()
        XCTAssertEqual(none.peekAi, false)
        XCTAssertFalse(ServerSetting.configuration(builtIn, choice: ServerChoice(origin: origin, instance: none)).offersPeekAi)
        instance.peekAi = true
        XCTAssertTrue(ServerSetting.configuration(builtIn, choice: ServerChoice(origin: origin, instance: instance)).offersPeekAi)
        XCTAssertTrue(ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://peektracker.com")!, instance: none)).offersPeekAi)
    }

    func testOnlyAServerHoldingTheAppsKeyNotifiesTheApp() throws {
        var instance = try ServerSetting.instance(from: answer, status: 200).get()
        XCTAssertFalse(ServerSetting.sendsAppNotifications(instance, bundleID: "com.plhery.PeekDeliveryTracker"))
        let silent = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://parcels.example")!, instance: instance))
        XCTAssertFalse(silent.appNotifications, "The app asks for no notifications a server can't send")
        XCTAssertTrue(builtIn.appNotifications)
        instance.push.apnsBundleID = "com.plhery.PeekDeliveryTracker"
        XCTAssertTrue(ServerSetting.sendsAppNotifications(instance, bundleID: "com.plhery.PeekDeliveryTracker"))
        let notifying = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://parcels.example")!,
                                                                                  instance: instance))
        XCTAssertEqual(notifying.appNotifications, ServerSetting.sendsAppNotifications(instance))
        XCTAssertFalse(ServerSetting.sendsAppNotifications(instance, bundleID: "com.example.other"))
    }

    /// Peek's relay serves a server that can't notify the app, once the reader turns it on for that server.
    func testPeeksRelayServesOnlyAServerThatCantNotifyTheAppOnceTurnedOn() throws {
        var instance = try ServerSetting.instance(from: answer, status: 200).get()
        let origin = URL(string: "https://parcels.example")!
        let suffix = ServerSetting.storageSuffix(for: origin)
        PushRelay.choose(false, for: suffix)
        defer { PushRelay.choose(false, for: suffix) }
        let silent = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: origin, instance: instance))
        XCTAssertEqual(silent.relayKey, "BKey")
        XCTAssertEqual(silent.pushRelay?.isOn, false, "Off, the relay only takes tokens off: the server never gets an APNs token")
        XCTAssertEqual(silent.pushRelay?.suffix, suffix)
        XCTAssertFalse(silent.appNotifications)
        PushRelay.choose(true, for: suffix)
        XCTAssertEqual(silent.pushRelay?.serverKey, "BKey")
        XCTAssertTrue(silent.appNotifications)
        XCTAssertEqual(ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://other.example")!, instance: instance))
            .pushRelay?.isOn, false, "Each server is turned on by itself")
        XCTAssertNil(builtIn.relayKey)
        XCTAssertNil(builtIn.pushRelay)
        instance.push.apnsBundleID = Bundle.main.bundleIdentifier
        let notifying = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: origin, instance: instance))
        XCTAssertNil(notifying.relayKey, "A server that notifies the app needs no relay")
        XCTAssertNil(notifying.pushRelay)
        instance.push.apnsBundleID = nil
        instance.push.vapidPublicKey = nil
        let withoutWebPush = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: origin, instance: instance))
        XCTAssertEqual(withoutWebPush.pushRelay?.isOn, false)
        XCTAssertFalse(withoutWebPush.appNotifications)
    }

    @MainActor
    func testEachServerKeepsItsOwnParcelsAndIdsWhilePeeksStayWhereTheyWere() throws {
        let instance = try ServerSetting.instance(from: answer, status: 200).get()
        let other = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://parcels.example:8443")!,
                                                                              instance: instance))
        XCTAssertEqual(other.storageSuffix, "-parcels.example:8443")
        XCTAssertEqual(ServerSetting.storageSuffix(for: URL(string: "https://Parcels.Example")!), "-parcels.example")
        XCTAssertEqual(ServerSetting.configuration(builtIn, choice: nil).storageSuffix, "")
        XCTAssertEqual(ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://peektracker.com")!,
                                                                                 instance: instance)).storageSuffix, "")

        // Peek's server reads what it always did.
        let peek = DeviceParcelFiles()
        XCTAssertEqual(peek.folder, "DeviceParcels")
        XCTAssertEqual(peek.keychainService, "com.plhery.PeekDeliveryTracker.deviceParcels")
        XCTAssertEqual(peek.forgettingService, "com.plhery.PeekDeliveryTracker.deviceParcels.forgetting")
        XCTAssertEqual(CarrierCatalog.defaultCacheURL()?.lastPathComponent, "carrier-catalog-v11.json")
        XCTAssertEqual(CarrierCatalog.defaultCacheURL(suffix: other.storageSuffix)?.lastPathComponent,
                       "carrier-catalog-v11-parcels.example:8443.json")

        // Two servers' files stay apart. Their keys are apart by the services' names above: the Keychain needs a signed
        // build, which CI doesn't make.
        let first = DeviceParcelFiles(suffix: "-first-\(UUID().uuidString).example")
        let second = DeviceParcelFiles(suffix: "-second-\(UUID().uuidString).example")
        let support = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        defer {
            for files in [first, second] {
                let folder = support.appending(path: files.folder, directoryHint: .isDirectory)
                if FileManager.default.fileExists(atPath: folder.path) { try? FileManager.default.removeItem(at: folder) }
            }
        }
        try first.saveUnqueuedForgetIDs(["first-link"])
        XCTAssertEqual(first.loadUnqueuedForgetIDs(), ["first-link"])
        XCTAssertEqual(second.loadUnqueuedForgetIDs(), [])
        XCTAssertNotEqual(first.forgettingService, second.forgettingService)

        // Each server knows this device by its own ids, and Peek's are the ones it already had.
        let suite = "ServerSettingTests-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let peekID = ParcelStore.installationIdentifier(defaults: defaults)
        XCTAssertEqual(defaults.string(forKey: "sdt.installationID.v1"), peekID.uuidString)
        let otherID = ParcelStore.installationIdentifier(key: ParcelStore.installationIDKey + other.storageSuffix, defaults: defaults)
        XCTAssertNotEqual(otherID, peekID)
        XCTAssertEqual(ParcelStore.installationIdentifier(defaults: defaults), peekID, "Switching back finds Peek's id")
        CountingID(id: UUID().uuidString, made: "2026-12-02").save(in: defaults)
        XCTAssertNotNil(defaults.data(forKey: "sdt.counting.v1"))
        XCTAssertNil(CountingID.stored(in: defaults, suffix: other.storageSuffix))
        CountingID(id: UUID().uuidString, made: "2026-12-02").save(in: defaults, suffix: other.storageSuffix)
        XCTAssertNotEqual(CountingID.stored(in: defaults), CountingID.stored(in: defaults, suffix: other.storageSuffix))
    }

    func testTheChoiceIsKeptForTheNextLaunchAndPeeksOwnServerKeepsNothing() throws {
        let instance = try ServerSetting.instance(from: answer, status: 200).get()
        let (defaults, suite) = try scratchDefaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        XCTAssertNil(ServerSetting.storedChoice(in: defaults, builtIn: builtIn))
        let choice = ServerChoice(origin: URL(string: "https://parcels.example")!, instance: instance)
        ServerSetting.save(choice, in: defaults, builtIn: builtIn)
        XCTAssertEqual(ServerSetting.storedChoice(in: defaults, builtIn: builtIn), choice)
        ServerSetting.save(ServerChoice(origin: URL(string: "https://peektracker.com")!, instance: instance), in: defaults, builtIn: builtIn)
        XCTAssertNil(defaults.object(forKey: ServerSetting.choiceKey), "Peek's own server is no choice")
        ServerSetting.save(choice, in: defaults, builtIn: builtIn)
        ServerSetting.save(nil, in: defaults, builtIn: builtIn)
        XCTAssertNil(defaults.object(forKey: ServerSetting.choiceKey))
        defaults.set(Data("{}".utf8), forKey: ServerSetting.choiceKey)
        XCTAssertNil(ServerSetting.storedChoice(in: defaults, builtIn: builtIn), "An unreadable choice falls back to Peek's server")
    }

    func testALaunchKeepsTheServersNewAnswerAndAnUnreachableServersLast() async throws {
        let instance = try ServerSetting.instance(from: answer, status: 200).get()
        let choice = ServerChoice(origin: URL(string: "https://server.test")!, instance: instance)
        let (defaults, suite) = try scratchDefaults()
        defer { defaults.removePersistentDomain(forName: suite); ServerTestURLProtocol.handler = nil }
        ServerSetting.save(choice, in: defaults)
        let renamed = Data(String(decoding: answer, as: UTF8.self).replacingOccurrences(of: "\"Parcels\"", with: "\"Renamed\"").utf8)

        ServerTestURLProtocol.handler = { _ in (503, Data()) }
        var tooOld = await ServerSetting.recheck(session: ServerTestURLProtocol.transport(), defaults: defaults)
        XCTAssertFalse(tooOld)
        XCTAssertEqual(ServerSetting.storedChoice(in: defaults), choice, "An unreachable server keeps its last answer")

        ServerTestURLProtocol.handler = { request in
            XCTAssertEqual(request.url?.absoluteString, "https://server.test/api/public/instance")
            return (200, renamed)
        }
        tooOld = await ServerSetting.recheck(session: ServerTestURLProtocol.transport(), defaults: defaults)
        XCTAssertFalse(tooOld)
        XCTAssertEqual(ServerSetting.storedChoice(in: defaults)?.instance.name, "Renamed")

        let older = Data(String(decoding: answer, as: UTF8.self).replacingOccurrences(of: "\"apiVersion\":1", with: "\"apiVersion\":0").utf8)
        ServerTestURLProtocol.handler = { _ in (200, older) }
        tooOld = await ServerSetting.recheck(session: ServerTestURLProtocol.transport(), defaults: defaults)
        XCTAssertTrue(tooOld)
        XCTAssertEqual(ServerSetting.storedChoice(in: defaults)?.instance.name, "Renamed")

        // A switch made while the server answered wins over its answer.
        let switched = ServerChoice(origin: URL(string: "https://elsewhere.example")!, instance: instance)
        ServerTestURLProtocol.handler = { _ in
            ServerSetting.save(switched, in: defaults)
            return (200, self.answer)
        }
        _ = await ServerSetting.recheck(session: ServerTestURLProtocol.transport(), defaults: defaults)
        XCTAssertEqual(ServerSetting.storedChoice(in: defaults), switched)
    }

    /// Peek's own build, and the demo, ask about parcels and remind guests of accounts as always, and ask their server
    /// nothing at launch, whatever was kept.
    func testPeeksOwnBuildAsksAndRemindsAsAlwaysAndAsksTheServerNothing() async throws {
        let (defaults, suite) = try scratchDefaults()
        defer { defaults.removePersistentDomain(forName: suite); ServerTestURLProtocol.handler = nil; ServerTestURLProtocol.requested = [] }
        ServerTestURLProtocol.requested = []
        await ServerSetting.recheckOwn(session: ServerTestURLProtocol.transport(), defaults: defaults, builtIn: builtIn)
        XCTAssertEqual(ServerTestURLProtocol.requested, [], "Peek's own build asks nothing at launch")
        XCTAssertNil(defaults.data(forKey: ServerSetting.ownAnswerKey))
        XCTAssertTrue(ServerSetting.isPeeks(builtIn))
        // Even with an answer kept that says otherwise.
        var instance = try ServerSetting.instance(from: answer, status: 200).get()
        instance.parcelFeedback = false
        instance.accountReminders = false
        defaults.set(try JSONEncoder().encode(ServerChoice(origin: builtIn.apiBaseURL, instance: instance)), forKey: ServerSetting.ownAnswerKey)
        let own = ServerSetting.ownConfiguration(builtIn, defaults: defaults)
        XCTAssertTrue(own.asksParcelFeedback)
        XCTAssertTrue(own.remindsOfAccount)
        XCTAssertEqual(own.apiBaseURL, builtIn.apiBaseURL)
        XCTAssertEqual(own.storageSuffix, "")
        // The demo, which has no server, keeps them too.
        let demo = AppConfiguration(
            mode: .demo, apiBaseURL: URL(string: "https://server.test")!, supabaseURL: nil, supabasePublishableKey: "",
            googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true, appGroupIdentifier: "group.example"
        )
        XCTAssertTrue(ServerSetting.ownConfiguration(demo, defaults: defaults).asksParcelFeedback)
        await ServerSetting.recheckOwn(session: ServerTestURLProtocol.transport(), defaults: defaults, builtIn: demo)
        XCTAssertEqual(ServerTestURLProtocol.requested, [])
    }

    /// A build made for another server, such as a self-hoster's, asks about parcels and reminds guests of accounts as
    /// that server last said, and does neither until it has answered.
    func testABuildMadeForAnotherServerFollowsWhatThatServerLastSaid() async throws {
        let selfBuilt = AppConfiguration(
            mode: .api, apiBaseURL: URL(string: "https://server.test")!, supabaseURL: URL(string: "https://supabase.server.test"),
            supabasePublishableKey: "sb_publishable_self", googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
            appGroupIdentifier: "group.example"
        )
        let (defaults, suite) = try scratchDefaults()
        defer { defaults.removePersistentDomain(forName: suite); ServerTestURLProtocol.handler = nil; ServerTestURLProtocol.requested = [] }
        XCTAssertFalse(ServerSetting.isPeeks(selfBuilt))
        let before = ServerSetting.ownConfiguration(selfBuilt, defaults: defaults)
        XCTAssertFalse(before.asksParcelFeedback, "Nothing is asked until the server has answered")
        XCTAssertFalse(before.remindsOfAccount)
        XCTAssertTrue(before.offersPeekAi, "Peek AI's switches show until the server says it has no model")
        XCTAssertEqual(before.apiBaseURL, selfBuilt.apiBaseURL)
        XCTAssertEqual(before.supabasePublishableKey, selfBuilt.supabasePublishableKey)
        XCTAssertEqual(before.storageSuffix, "", "The build's own server keeps its data where it was")

        let saying = Data(String(decoding: answer, as: UTF8.self)
            .replacingOccurrences(of: "\"name\":\"Parcels\",", with: "\"name\":\"Parcels\",\"parcelFeedback\":true,\"accountReminders\":true,").utf8)
        ServerTestURLProtocol.handler = { request in
            XCTAssertEqual(request.url?.absoluteString, "https://server.test/api/public/instance")
            return (200, saying)
        }
        await ServerSetting.recheckOwn(session: ServerTestURLProtocol.transport(), defaults: defaults, builtIn: selfBuilt)
        let asking = ServerSetting.ownConfiguration(selfBuilt, defaults: defaults)
        XCTAssertTrue(asking.asksParcelFeedback)
        XCTAssertTrue(asking.remindsOfAccount)

        ServerTestURLProtocol.handler = { _ in (503, Data()) }
        await ServerSetting.recheckOwn(session: ServerTestURLProtocol.transport(), defaults: defaults, builtIn: selfBuilt)
        XCTAssertTrue(ServerSetting.ownConfiguration(selfBuilt, defaults: defaults).asksParcelFeedback, "An unreachable server keeps its last answer")

        ServerTestURLProtocol.handler = { _ in (200, self.answer) }
        await ServerSetting.recheckOwn(session: ServerTestURLProtocol.transport(), defaults: defaults, builtIn: selfBuilt)
        let silent = ServerSetting.ownConfiguration(selfBuilt, defaults: defaults)
        XCTAssertFalse(silent.asksParcelFeedback, "A server that leaves them out asks nothing")
        XCTAssertFalse(silent.remindsOfAccount)
        XCTAssertTrue(silent.offersPeekAi, "and still shows Peek AI's switches")

        ServerTestURLProtocol.handler = { _ in (200, Data(String(decoding: self.answer, as: UTF8.self)
            .replacingOccurrences(of: "\"name\":\"Parcels\",", with: "\"name\":\"Parcels\",\"peekAi\":false,").utf8)) }
        await ServerSetting.recheckOwn(session: ServerTestURLProtocol.transport(), defaults: defaults, builtIn: selfBuilt)
        XCTAssertFalse(ServerSetting.ownConfiguration(selfBuilt, defaults: defaults).offersPeekAi, "A server with no model hides them")

        // An answer kept by a build made for another server doesn't count for this one.
        ServerTestURLProtocol.handler = { _ in (200, saying) }
        await ServerSetting.recheckOwn(session: ServerTestURLProtocol.transport(), defaults: defaults, builtIn: selfBuilt)
        let rebuilt = AppConfiguration(
            mode: .api, apiBaseURL: URL(string: "https://elsewhere.example")!, supabaseURL: nil, supabasePublishableKey: "",
            googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true, appGroupIdentifier: "group.example"
        )
        XCTAssertFalse(ServerSetting.ownConfiguration(rebuilt, defaults: defaults).asksParcelFeedback)
        defaults.set(Data("{}".utf8), forKey: ServerSetting.ownAnswerKey)
        XCTAssertFalse(ServerSetting.ownConfiguration(selfBuilt, defaults: defaults).asksParcelFeedback, "An unreadable answer is none")

        // A server chosen in Settings still goes by its own answer, and none chosen keeps the build's own.
        let chosen = ServerSetting.configuration(asking, choice: ServerChoice(origin: URL(string: "https://other.example")!,
                                                                              instance: try ServerSetting.instance(from: answer, status: 200).get()))
        XCTAssertFalse(chosen.asksParcelFeedback)
        XCTAssertTrue(ServerSetting.configuration(asking, choice: nil).asksParcelFeedback)
    }

    func testCrashesFromAnotherServerReachPeekOnlyOnceTheReaderAgrees() throws {
        let instance = try ServerSetting.instance(from: answer, status: 200).get()
        let other = ServerSetting.configuration(builtIn, choice: ServerChoice(origin: URL(string: "https://parcels.example")!, instance: instance))
        let (defaults, suite) = try scratchDefaults()
        defer { defaults.removePersistentDomain(forName: suite) }
        XCTAssertTrue(ServerSetting.reportsCrashes(builtIn, builtIn: builtIn, defaults: defaults))
        XCTAssertFalse(ServerSetting.reportsCrashes(other, builtIn: builtIn, defaults: defaults))
        defaults.set(true, forKey: ServerSetting.crashReportsKey)
        XCTAssertTrue(ServerSetting.reportsCrashes(other, builtIn: builtIn, defaults: defaults))
        let dsn = "https://public@o1.ingest.sentry.io/2"
        XCTAssertNil(CrashReports.dsn(infoValue: dsn, debugBuild: false, optedIn: false, underTests: false, serverAllows: false))
        XCTAssertEqual(CrashReports.dsn(infoValue: dsn, debugBuild: false, optedIn: false, underTests: false, serverAllows: true), dsn)
    }

    private func scratchDefaults() throws -> (UserDefaults, String) {
        let suite = "ServerSettingTests-\(UUID().uuidString)"
        return (try XCTUnwrap(UserDefaults(suiteName: suite)), suite)
    }

    /// Asks recorded in order, each answered when the test says so.
    @MainActor private final class Asker {
        var asked: [URL] = []
        var answers: [URL: Result<InstanceResponse, ServerSetting.Failure>] = [:]
        var hold: CheckedContinuation<Void, Never>?
        var holding = false

        func ask(_ origin: URL) async -> Result<InstanceResponse, ServerSetting.Failure> {
            asked.append(origin)
            if holding { await withCheckedContinuation { hold = $0 } }
            return answers[origin] ?? .failure(.unreachable)
        }
    }

    @MainActor private func settle(_ check: ServerCheck, until done: @escaping () -> Bool) async throws {
        for _ in 0..<200 where !done() { try await Task.sleep(for: .milliseconds(5)) }
        XCTAssertTrue(done(), "\(check.phase)")
    }

    @MainActor
    func testTheSheetChecksAnAddressOnceTypingPausesAndOnlyTheLastOne() async throws {
        let instance = try ServerSetting.instance(from: answer, status: 200).get()
        let asker = Asker()
        let parcels = URL(string: "https://parcels.example")!
        asker.answers[parcels] = .success(instance)
        let check = ServerCheck(pause: .milliseconds(60)) { await asker.ask($0) }
        check.edit("p")
        check.edit("parcels.exa")
        check.edit("parcels.example")
        check.edit(" parcels.example ")
        XCTAssertEqual(check.phase, .idle, "Nothing is asked while typing")
        try await settle(check) { check.phase == .found(ServerChoice(origin: parcels, instance: instance)) }
        XCTAssertEqual(asker.asked, [parcels], "Only the address typing paused on is asked, once")
        check.edit("")
        XCTAssertEqual(check.phase, .idle)
        XCTAssertNil(check.origin)
    }

    @MainActor
    func testGoChecksAtOnceAndANewerAddressDropsAnOlderAnswer() async throws {
        let instance = try ServerSetting.instance(from: answer, status: 200).get()
        let asker = Asker()
        let first = URL(string: "https://first.example")!
        let second = URL(string: "https://second.example")!
        asker.answers[first] = .success(instance)
        asker.answers[second] = .failure(.notPeek)
        let check = ServerCheck(pause: .seconds(30)) { await asker.ask($0) }
        asker.holding = true
        check.edit("first.example")
        check.submit()
        try await settle(check) { check.phase == .checking(first) }
        check.submit()
        check.edit("second.example")
        asker.holding = false
        check.submit()
        asker.hold?.resume()
        try await settle(check) { check.phase == .refused(second, .notPeek) }
        try await Task.sleep(for: .milliseconds(30))
        XCTAssertEqual(check.phase, .refused(second, .notPeek), "The first answer came late and is dropped")
        XCTAssertEqual(asker.asked, [first, second], "Go asks at once, and once")
    }

    @MainActor
    func testEachAnswerOfTheServerShowsAsItsOwnPhaseAndRetryAsksAgain() async throws {
        let parcels = URL(string: "https://parcels.example")!
        for failure in [ServerSetting.Failure.unreachable, .notPeek, .tooOld, .localNetwork] {
            let asker = Asker()
            asker.answers[parcels] = .failure(failure)
            let check = ServerCheck(pause: .milliseconds(10)) { await asker.ask($0) }
            check.edit("parcels.example")
            try await settle(check) { check.phase == .refused(parcels, failure) }
            check.submitAgain()
            try await settle(check) { asker.asked.count == 2 && check.phase == .refused(parcels, failure) }
        }
    }

    /// The system fails the first request to a local server before the reader has answered its question.
    func testALocalServerIsAskedAgainOnceTheReaderAllowsTheLocalNetwork() async throws {
        let home = URL(string: "https://home.test")!
        let transport = HeldBackURLProtocol.transport()
        HeldBackURLProtocol.answer = nil
        HeldBackURLProtocol.asked = 0
        func ask(_ answer: LocalNetworkPrivacy.Answer?) async -> Result<InstanceResponse, ServerSetting.Failure> {
            await ServerSetting.ask(home, session: transport, localNetwork: answer.map { answer in
                LocalNetworkPrivacy { server in
                    XCTAssertEqual(server, home)
                    if answer == .allowed { HeldBackURLProtocol.answer = self.answer }
                    return answer
                }
            })
        }
        let refused = await ask(.refused)
        XCTAssertEqual(refused, .failure(.localNetwork))
        let down = await ask(.open)
        XCTAssertEqual(down, .failure(.unreachable))
        let atLaunch = await ask(nil)
        XCTAssertEqual(atLaunch, .failure(.unreachable), "The check at launch asks nothing of the reader")
        XCTAssertEqual(HeldBackURLProtocol.asked, 3)
        let allowed = await ask(.allowed)
        XCTAssertEqual(allowed, try .success(ServerSetting.instance(from: answer, status: 200).get()))
        XCTAssertEqual(HeldBackURLProtocol.asked, 5)
        // It answers now: nothing is looked at, whatever would be said.
        let again = await ask(.refused)
        XCTAssertEqual(again, allowed)
    }

    /// Allowed in the system's question or in Settings, or merely back: what didn't answer is asked again, nothing else is.
    @MainActor
    func testBackInTheAppAServerThatDidNotAnswerIsAskedAgain() async throws {
        let instance = try ServerSetting.instance(from: answer, status: 200).get()
        let home = URL(string: "https://home.example")!
        for failure in [ServerSetting.Failure.localNetwork, .unreachable] {
            let asker = Asker()
            asker.answers[home] = .failure(failure)
            let check = ServerCheck(pause: .milliseconds(10)) { await asker.ask($0) }
            check.returned()
            check.edit("home.example")
            try await settle(check) { check.phase == .refused(home, failure) }
            check.returned()
            try await settle(check) { asker.asked.count == 2 && check.phase == .refused(home, failure) }
            asker.answers[home] = .success(instance)
            check.returned()
            try await settle(check) { check.phase == .found(ServerChoice(origin: home, instance: instance)) }
            check.returned()
            XCTAssertEqual(check.phase, .found(ServerChoice(origin: home, instance: instance)))
            XCTAssertEqual(asker.asked, [home, home, home])
        }

        let asker = Asker()
        asker.answers[home] = .failure(.notPeek)
        let check = ServerCheck(pause: .milliseconds(10)) { await asker.ask($0) }
        check.edit("home.example")
        try await settle(check) { check.phase == .refused(home, .notPeek) }
        check.returned()
        XCTAssertEqual(check.phase, .refused(home, .notPeek))
        XCTAssertEqual(asker.asked, [home])
    }

    /// The simulator holds nothing back: a server that is simply down, or whose name leads nowhere, is only that, said soon.
    func testAServerThatIsDownIsNotHeldBack() async {
        for down in ["https://127.0.0.1:1", "https://home.invalid"] {
            let start = ContinuousClock.now
            let answer = await LocalNetworkPrivacy.system.answer(URL(string: down)!)
            XCTAssertEqual(answer, .open, down)
            XCTAssertLessThan(ContinuousClock.now - start, .seconds(8), down)
        }
    }
}

/// A server the system lets no request through to, until it has an answer.
private final class HeldBackURLProtocol: URLProtocol {
    nonisolated(unsafe) static var answer: Data?
    nonisolated(unsafe) static var asked = 0

    static func transport() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [HeldBackURLProtocol.self]
        return URLSession(configuration: configuration)
    }

    override class func canInit(with request: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        Self.asked += 1
        guard let answer = Self.answer else {
            client?.urlProtocol(self, didFailWithError: URLError(.notConnectedToInternet))
            return
        }
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: nil)!,
                            cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: answer)
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}

private final class ServerTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var handler: ((URLRequest) -> (Int, Data))?
    /// Every address the transport was asked for, answered here or not.
    nonisolated(unsafe) static var requested: [URL] = []

    static func transport() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [ServerTestURLProtocol.self]
        return URLSession(configuration: configuration)
    }

    override class func canInit(with request: URLRequest) -> Bool {
        if let url = request.url, !requested.contains(url) { requested.append(url) }
        return request.url?.host == "server.test"
    }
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
