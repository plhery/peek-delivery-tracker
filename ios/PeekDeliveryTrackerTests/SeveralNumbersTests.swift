import Combine
import SwiftUI
import XCTest
@testable import PeekDeliveryTracker

/// Add given a text with several tracking numbers, a number that arrives while Add is open for an order, and Add opened
/// from the first screen. Every number here is fictional.
@MainActor final class SeveralNumbersTests: XCTestCase {
    private static let ups = "1ZDEMO202600000001"
    private static let post = "LF123436785DE"
    private static let plain = "00000000000001"
    private static let other = "LF123436794DE"
    private static let message = "Two parcels are on their way: \(ups) and \(post)."

    private var defaults: UserDefaults!
    private var suite = ""
    private var localizer: Localizer!
    private var previousLanguage: AppLanguage!
    private var window: UIWindow!
    private var restoreAccessibility: (() -> Void)?

    override func setUp() async throws {
        suite = "several-numbers-\(UUID().uuidString)"
        defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        localizer = Localizer()
        previousLanguage = localizer.language
        localizer.language = .en
        window = UIWindow(windowScene: try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first))
        window.isHidden = false
        restoreAccessibility = try turnOnAccessibility()
    }

    override func tearDown() async throws {
        window.rootViewController?.dismiss(animated: false)
        window.isHidden = true
        window.rootViewController = nil
        restoreAccessibility?()
        localizer.language = previousLanguage
        defaults.removePersistentDomain(forName: suite)
        ParcelOrderTestURLProtocol.handler = nil
    }

    // MARK: - The choice

    func testEachNumberIsPickedUntilLeftOutHeldOrAdded() {
        let numbers = CarrierCatalog.shared.severalNumbers(in: Self.message)
        XCTAssertEqual(numbers.map(\.normalized), [Self.ups, Self.post])
        let ups = numbers[0], post = numbers[1]
        var choice = SeveralChoice()
        XCTAssertEqual(choice.picked(of: numbers), numbers)
        choice.toggle(ups)
        XCTAssertEqual(choice.standing(of: ups), .leftOut)
        XCTAssertEqual(choice.picked(of: numbers).map(\.normalized), [Self.post])
        choice.toggle(ups)
        XCTAssertEqual(choice.picked(of: numbers), numbers)
        choice.hold([Self.ups])
        XCTAssertEqual(choice.standing(of: ups), .held)
        choice.add(Self.post)
        XCTAssertEqual(choice.standing(of: post), .added)
        XCTAssertEqual(choice.picked(of: numbers), [])
    }

    func testANumberPrintedInTwoHalvesGoesWholeOrAsItsHalves() {
        let numbers = CarrierCatalog.shared.severalNumbers(in: "384756102938 384756102949")
        XCTAssertEqual(numbers.map(\.normalized), ["384756102938384756102949", "384756102938", "384756102949"])
        var choice = SeveralChoice()
        XCTAssertEqual(choice.picked(of: numbers), [])
        choice.toggle(numbers[1])
        choice.toggle(numbers[2])
        XCTAssertEqual(choice.picked(of: numbers), Array(numbers[1...]))
        choice.toggle(numbers[0])
        XCTAssertEqual(choice.picked(of: numbers), [numbers[0]])
        choice.toggle(numbers[2])
        XCTAssertEqual(choice.picked(of: numbers), [numbers[2]])
        choice.toggle(numbers[2])
        XCTAssertEqual(choice.picked(of: numbers), [])
    }

    func testOneRefusedStaysPickedAndGoesLast() {
        let numbers = CarrierCatalog.shared.severalNumbers(in: Self.message)
        var choice = SeveralChoice()
        choice.refuse(Self.ups)
        XCTAssertEqual(choice.standing(of: numbers[0]), .picked)
        XCTAssertEqual(choice.picked(of: numbers).map(\.normalized), [Self.post, Self.ups])
        XCTAssertTrue(DeliveryAPIError.service("This is a placeholder, not a real tracking number").refusesNumber)
        for error in [DeliveryAPIError.service("This account has reached its parcel limit"), .service("Parcel name must be 80 characters or fewer"),
                      .allowanceUsed, .rateLimited(60), .serviceFailed(502), .authenticationExpired] {
            XCTAssertFalse(error.refusesNumber, "\(error)")
        }
    }

    /// `oneOfSeveral` in src/lib/severalNumbers.test.ts.
    func testANumberNamesItsCarrierOnlyWhereItNeedsNothingMore() {
        let catalog = CarrierCatalog.shared
        func number(_ trackingNumber: String, _ carrier: CarrierID, _ confidence: CarrierMatch.Confidence = .high) -> NumberInText {
            NumberInText(normalized: trackingNumber, match: TrackingInputMatch(trackingNumber: trackingNumber, carrier: carrier, confidence: confidence,
                                                                              candidates: [], trackingURL: nil, source: .text))
        }
        // Each goes with the postcode its own link holds, ahead of one given before.
        let links = catalog.severalNumbers(in: "https://parcel.trunkrs.nl/400000001/1234AB\nhttps://parcel.trunkrs.nl/400000002/5678CD", country: "NL")
        let given = [GivenPostcode(carrier: .trunkrs, postcode: "1011 EF")]
        XCTAssertEqual(links.map { catalog.oneOfSeveral($0, given: given, settings: nil, region: "NL") }, [
            OneOfSeveral(trackingNumber: "400000001", carrier: .trunkrs, postcode: "1234AB", carrierFrom: .format),
            OneOfSeveral(trackingNumber: "400000002", carrier: .trunkrs, postcode: "5678CD", carrierFrom: .format),
        ])
        XCTAssertEqual(catalog.oneOfSeveral(number(Self.ups, .ups), given: [], settings: nil, region: "CH"),
                       OneOfSeveral(trackingNumber: Self.ups, carrier: .ups, carrierFrom: .format))
        for unnamed in [number(Self.ups, .ups, .low), number(Self.plain, .unknown), number("01234567890", .glsDe)] {
            XCTAssertEqual(catalog.oneOfSeveral(unnamed, given: [], settings: nil, region: "DE"), OneOfSeveral(trackingNumber: unnamed.normalized))
        }
        XCTAssertEqual(catalog.oneOfSeveral(number("01234567890", .glsDe), given: [GivenPostcode(carrier: .glsDe, postcode: "10115", country: "DE")],
                                            settings: nil, region: "DE"),
                       OneOfSeveral(trackingNumber: "01234567890", carrier: .glsDe, postcode: "10115", carrierFrom: .format))
    }

    /// Planzer's private page (src/server/carrierLink.test.ts), its number printed before or after its link; synthetic.
    func testANumberPrintedBeforeItsLinkIsSentWithTheLink() throws {
        let catalog = CarrierCatalog.shared
        let planzer = "91346097000049361725"
        let link = "https://tracking.app.planzer.ch/delivery/info?deliveryNumber=\(planzer)&system=1&t=synthetic-token-0"
        for text in ["\(link)\n\(planzer)\nUPS \(Self.ups)", "Sendungsnummer: \(planzer)\n\(link)\nUPS \(Self.ups)"] {
            let numbers = catalog.severalNumbers(in: text, country: "CH")
            XCTAssertEqual(numbers.map(\.normalized), [planzer, Self.ups], text)
            let sent = catalog.oneOfSeveral(try XCTUnwrap(numbers.first), given: [], settings: nil, region: "CH")
            XCTAssertEqual(sent.carrier, .planzer, text)
            XCTAssertTrue(sent.trackingURL?.contains("synthetic-token-0") == true, text)
        }
    }

    // MARK: - Add

    func testOneTapAddsThemAllUnderTheNameGiven() async throws {
        let add = try await open(Self.message)
        try await press("Add 2 parcels")
        try await wait("Add stayed open") { add.closed }
        XCTAssertEqual(add.sent.map(\.path), ["/api/packages", "/api/packages"])
        XCTAssertEqual(add.sent.map(\.number), [Self.ups, Self.post])
        XCTAssertEqual(add.sent.map(\.label), ["Shoes", "Shoes"])
        XCTAssertEqual(add.sent.first?.carrier, "ups")
        XCTAssertEqual(add.added, [add.ids[Self.ups]], "The list shows the first")
    }

    func testTheOneLeftIsAddedAsOneTypedAlone() async throws {
        let add = try await open(Self.message)
        try await press(ending: Self.post)
        try await press("Add parcel")
        try await wait("Add stayed open") { add.closed }
        XCTAssertEqual(add.sent.map(\.number), [Self.ups])
    }

    func testNothingIsAddedWithEveryNumberLeftOut() async throws {
        _ = try await open(Self.message)
        for number in [Self.ups, Self.post] { try await press(ending: number) }
        try await wait("The button stayed on") { self.element("Add parcel")?.accessibilityTraits.contains(.notEnabled) == true }
        XCTAssertNil(element(localizer.text("add.notFound")))
        for number in [Self.ups, Self.post] { try await press(ending: number) }
        try await wait("The button stayed off") { self.element("Add 2 parcels")?.accessibilityTraits.contains(.notEnabled) == false }
    }

    func testOneFollowedAlreadySaysSoAndIsPassedOver() async throws {
        let add = try await open(Self.message)
        add.refusals[Self.ups] = (409, #"{"error":"Already tracked","packageId":"\#(UUID().uuidString)"}"#)
        try await press("Add 2 parcels")
        try await wait("Add stayed open") { add.closed }
        XCTAssertEqual(add.added, [add.ids[Self.post]])

        // Read again, its row can't be picked.
        let again = try await open(Self.message, over: add)
        try await wait("The number followed can be picked") { self.element(ending: Self.post)?.accessibilityValue == self.localizer.text("add.alreadyExists") }
        XCTAssertEqual(element(ending: Self.post)?.accessibilityTraits.contains(.toggleButton), false)
        XCTAssertEqual(element("Add parcel")?.accessibilityTraits.contains(.notEnabled), false)
        XCTAssertTrue(again.sent.isEmpty)
    }

    func testTheDaysLimitSaysWhichWereAddedAndKeepsTheRest() async throws {
        let add = try await open([Self.ups, Self.post, Self.plain].joined(separator: "\n"))
        add.refusals[Self.post] = (429, #"{"error":"Today’s allowance is used up","scope":"daily"}"#)
        try await press("Add 3 parcels")
        let limit = localizer.errorMessage(DeliveryAPIError.allowanceUsed)
        try await wait("What was added isn't told") { self.element(containing: "Added 1 of 3. \(limit)") != nil }
        XCTAssertFalse(add.closed)
        XCTAssertEqual(element(ending: Self.ups)?.accessibilityValue, "Added")
        XCTAssertEqual(element(ending: Self.post)?.accessibilityValue, "1", "Still picked")
        XCTAssertEqual(add.sent.map(\.number), [Self.ups, Self.post], "Nothing is asked for past the limit")

        // Tried again, no parcel is added twice.
        add.refusals = [:]
        try await press("Add 2 parcels")
        try await wait("Add stayed open") { add.closed }
        XCTAssertEqual(add.sent.map(\.number), [Self.ups, Self.post, Self.post, Self.plain])
    }

    func testOneRefusedIsNamedAndTheOthersGoFirstInANewTry() async throws {
        let add = try await open([Self.ups, Self.post, Self.plain].joined(separator: "\n"))
        add.refusals[Self.ups] = (400, #"{"error":"This is a placeholder, not a real tracking number"}"#)
        try await press("Add 3 parcels")
        let refusal = "\(Self.ups): \(localizer.text("tracking.failure.placeholderNumber"))"
        try await wait("The number refused isn't named") { self.element(containing: refusal) != nil }
        try await press("Add 3 parcels")
        try await wait("What was added isn't told") { self.element(containing: "Added 2 of 3. \(refusal)") != nil }
        XCTAssertEqual(add.sent.map(\.number), [Self.ups, Self.post, Self.plain, Self.ups])
        XCTAssertFalse(add.closed)
    }

    func testNumbersPastTheMostOfferedStayInTheFieldForAnotherTap() async throws {
        let many = [Self.ups] + (1...11).map { "0000000000\(1040 + $0)" }
        let add = try await open(many.joined(separator: "\n"))
        try await press("Add 10 parcels")
        try await wait("The rest isn't offered") { self.element("Add 2 parcels") != nil }
        XCTAssertFalse(add.closed)
        XCTAssertEqual(add.sent.map(\.number), Array(many.prefix(10)))
        XCTAssertNil(element(ending: Self.ups), "A number just added is offered no more")
        try await press("Add 2 parcels")
        try await wait("Add stayed open") { add.closed }
        XCTAssertEqual(add.sent.map(\.number), many)
        XCTAssertEqual(Set(add.sent.map(\.label)), ["Shoes"])
        XCTAssertEqual(add.added, [add.ids[many[0]], add.ids[many[10]]])
    }

    /// The ten offered followed already, as those of a list pasted once more: the button goes on with the numbers past them.
    func testTheNumbersPastTheMostOfferedAreReachedWhereTheTenAreFollowed() async throws {
        let many = [Self.ups] + (1...11).map { "0000000000\(1040 + $0)" }
        let add = try await open(many.prefix(10).joined(separator: "\n"))
        try await press("Add 10 parcels")
        try await wait("Add stayed open") { add.closed }

        let again = try await open(many.joined(separator: "\n"), over: add)
        try await wait("The ten can be picked") { self.element(ending: Self.ups)?.accessibilityValue == self.localizer.text("add.alreadyExists") }
        try await press("Add parcel")
        try await wait("The rest isn't offered") { self.element("Add 2 parcels") != nil }
        XCTAssertFalse(again.closed)
        XCTAssertTrue(again.sent.isEmpty)
        try await press("Add 2 parcels")
        try await wait("Add stayed open") { again.closed }
        XCTAssertEqual(again.sent.map(\.number), Array(many.suffix(2)))
    }

    func testTheDaysLimitKeepsTheNumbersPastTheMostOffered() async throws {
        let many = [Self.ups] + (1...11).map { "0000000000\(1040 + $0)" }
        let add = try await open(many.joined(separator: "\n"))
        add.refusals[many[1]] = (429, #"{"error":"Today’s allowance is used up","scope":"daily"}"#)
        try await press("Add 10 parcels")
        let limit = localizer.errorMessage(DeliveryAPIError.allowanceUsed)
        try await wait("What was added isn't told") { self.element(containing: "Added 1 of 10. \(limit)") != nil }
        XCTAssertFalse(add.closed)
        add.refusals = [:]
        try await press("Add 9 parcels")
        try await wait("The rest isn't offered") { self.element("Add 2 parcels") != nil }
    }

    func testAnOrderTakesTheFirstNumberAndTheOthersStandBesideIt() async throws {
        let order = ParcelOrder(id: UUID(), label: "Desk lamp", note: nil, createdAt: "2026-12-01T09:00:00.000Z")
        let add = try await open(Self.message, order: order)
        add.refusals[Self.post] = (500, #"{"error":"Unavailable"}"#)
        try await press("Add 2 parcels")
        try await wait("The failure isn't told") { self.element(containing: "Added 1 of 2.") != nil }
        add.refusals = [:]
        try await press("Add parcel")
        try await wait("Add stayed open") { add.closed }
        let ofOrder = "/api/orders/\(order.id.uuidString.lowercased())/number"
        XCTAssertEqual(add.sent.map(\.path), [ofOrder, "/api/packages", "/api/packages"])
        XCTAssertEqual(add.sent.map(\.number), [Self.ups, Self.post, Self.post])
        XCTAssertEqual(add.sent.last?.label, "Desk lamp")
    }

    /// The order took the first number, but the answer was lost on the way. Tried again, the order is gone: that number is
    /// followed already, and the other is added all the same.
    func testAnOrderThatTookItsNumberUnheardHoldsNoneOfTheOthersBack() async throws {
        let order = ParcelOrder(id: UUID(), label: "Desk lamp", note: nil, createdAt: "2026-12-01T09:00:00.000Z")
        let add = try await open(Self.message, order: order)
        add.orderGone = true
        add.refusals[Self.ups] = (409, #"{"error":"Already tracked","packageId":"\#(UUID().uuidString)"}"#)
        try await press("Add 2 parcels")
        try await wait("Add stayed open") { add.closed }
        XCTAssertEqual(add.sent.filter { $0.path == "/api/packages" }.map(\.number), [Self.ups, Self.post])
        XCTAssertEqual(add.sent.last?.label, "Desk lamp")
        XCTAssertEqual(add.added, [add.ids[Self.post]])
    }

    // MARK: - A number for the order, or for another parcel

    func testTheQuestionShowsTheNumberThatArrived() {
        func number(_ text: String) -> String? { ArrivingNumber(draft: SharedParcelDraft(trackingInput: text)).number }
        XCTAssertEqual(number(" \(Self.ups) "), Self.ups)
        XCTAssertEqual(number("Your parcel \(Self.ups) is on its way"), Self.ups)
        XCTAssertNil(number(Self.message))
        XCTAssertNil(number("Hello"))
    }

    func testANumberThatArrivesForAnOrderAsksWhichParcelItIsFor() async throws {
        let order = ParcelOrder(id: UUID(), label: "Desk lamp", note: nil, createdAt: "2026-12-01T09:00:00.000Z")
        for (press, forOrder) in [("Desk lamp", true), ("Another parcel", false)] {
            var answered: Bool?
            window.rootViewController = UIHostingController(rootView: Color.clear
                .modifier(ArrivingNumberQuestion(arriving: ArrivingNumber(draft: SharedParcelDraft(trackingInput: Self.ups)), order: order) { answered = $0 })
                .environmentObject(localizer))
            func alert() -> UIAlertController? { window.rootViewController?.presentedViewController as? UIAlertController }
            try await wait("Nothing was asked") { alert()?.isBeingPresented == false && alert()?.view.window != nil }
            let shown = try XCTUnwrap(alert())
            XCTAssertEqual(shown.title, "Which parcel is this number for?")
            XCTAssertEqual(shown.message, Self.ups)
            XCTAssertEqual(shown.actions.map(\.title), ["Desk lamp", "Another parcel"], "No way out that leaves it unanswered")
            try answer(shown, press)
            try await wait("The answer was lost") { answered == forOrder }
            window.rootViewController?.dismiss(animated: false)
            window.rootViewController = nil
        }
    }

    /// The carrier picker, which stands over Add, gives way to the question.
    func testTheCarrierPickerGivesWayToTheQuestion() async throws {
        let add = try await open(Self.message, order: ParcelOrder(id: UUID(), label: "Desk lamp", note: nil, createdAt: "2026-12-01T09:00:00.000Z"))
        try await press(ending: Self.post)
        try await press { self.element { $0.hasPrefix("UPS, ") && !$0.hasSuffix(Self.ups) } }
        func over() -> UIViewController? { window.rootViewController?.presentedViewController?.presentedViewController }
        try await wait("The picker didn't open") { over()?.isBeingPresented == false && over()?.view.window != nil }
        add.arriving = ArrivingNumber(draft: SharedParcelDraft(trackingInput: Self.plain))
        try await wait("Nothing was asked") { over() is UIAlertController && over()?.isBeingPresented == false }
        try answer(try XCTUnwrap(over() as? UIAlertController), "Desk lamp")
        try await wait("The answer was lost") { add.answers == [true] }
    }

    /// Without an account, a number's check and its adding take turns, and a slow line holds the check for half a minute:
    /// adding the parcel ends the check.
    func testAGuestsParcelIsAddedWithoutWaitingForItsCheck() async throws {
        let opened = account()
        try serve(opened)
        await opened.session.bootstrap()
        XCTAssertTrue(opened.session.isGuest)
        let answers = try XCTUnwrap(ParcelOrderTestURLProtocol.handler)
        nonisolated(unsafe) var checks = 0
        ParcelOrderTestURLProtocol.handler = { request in
            guard request.url?.path == "/api/public/detect" else { return answers(request) }
            checks += 1
            return (0, Data())
        }
        let add = { arriving in
            AddParcelView(draft: SharedParcelDraft(label: "Shoes", trackingInput: Self.plain), arriving: arriving, onAdded: { opened.added.append($0) })
        }
        window.rootViewController = UIHostingController(rootView: Host(add: add, opened: opened)
            .environmentObject(opened.session).environmentObject(opened.store).environmentObject(localizer))
        try await wait("The number isn't checked") { checks == 1 }
        try await press(localizer.text("app.addParcel"))
        try await wait("The parcel waits for the check") { opened.added.count == 1 }
        XCTAssertEqual(checks, 1)
    }

    /// A number that arrives while Add saves waits, then is asked about only where the order still waits for its own.
    func testANumberThatArrivesWhileAddSavesWaits() async throws {
        let order = ParcelOrder(id: UUID(), label: "Desk lamp", note: nil, createdAt: "2026-12-01T09:00:00.000Z")
        for (refused, asked) in [(Self.ups, true), (Self.post, false)] {
            let add = try await open(Self.message, order: order)
            add.refusals[refused] = (500, #"{"error":"Unavailable"}"#)
            let held = DispatchSemaphore(value: 0)
            add.held = held
            try await press("Add 2 parcels")
            add.arriving = ArrivingNumber(draft: SharedParcelDraft(trackingInput: Self.plain))
            func alert() -> UIAlertController? { window.rootViewController?.presentedViewController?.presentedViewController as? UIAlertController }
            try await Task.sleep(for: .milliseconds(400))
            XCTAssertNil(alert(), "Asked while Add saves")
            held.signal()
            held.signal()
            if asked {
                try await wait("Nothing was asked") { alert()?.isBeingPresented == false }
                XCTAssertEqual(add.answers, [])
                try answer(try XCTUnwrap(alert()), "Another parcel")
                try await wait("The answer was lost") { add.answers == [false] && alert() == nil }
            } else {
                try await wait("It isn't another parcel's") { add.answers == [false] }
                XCTAssertNil(alert())
            }
        }
    }

    /// Over the deliveries, Add keeps what it is adding as other numbers are shared, then opens again with each of them.
    func testNumbersSharedWhileAddSavesOpenAddAgain() async throws {
        try await overDeliveries { opened, share in
            share("\(Self.post)\n\(Self.plain)")
            try await wait("Add didn't open") { self.element(ending: Self.post) != nil }
            let held = DispatchSemaphore(value: 0)
            opened.held = held
            try await press("Add 2 parcels")
            try await wait("Nothing is being added") { opened.sent.count == 1 }
            share("Your parcel \(Self.ups) is on its way")
            share(Self.other)
            try await Task.sleep(for: .milliseconds(400))
            XCTAssertNotNil(element(ending: Self.post), "Add lost what it was adding")
            for _ in 0..<4 { held.signal() }
            try await press("Add parcel")
            try await wait("The first number shared wasn't added") { opened.sent.count == 3 }
            try await press("Add parcel")
            try await wait("The second number shared wasn't added") { opened.sent.count == 4 }
            XCTAssertEqual(opened.sent.map(\.number), [Self.post, Self.plain, Self.ups, Self.other])
        }
    }

    /// A number that arrives as Add closes, its parcel added, waits for an Add of its own: the one on its way down would
    /// come back still adding, its Close greyed out.
    func testANumberSharedAsAddClosesOpensANewAdd() async throws {
        try await overDeliveries { opened, share in
            // Right after Add has asked to close, before the screen has heard: the turn after its parcel joins the list.
            let added = opened.store.$parcels.first { $0.contains { $0.trackingNumber == Self.post } }.sink { _ in
                DispatchQueue.main.async { MainActor.assumeIsolated { share(Self.ups) } }
            }
            defer { added.cancel() }
            share(Self.post)
            try await press("Add parcel")
            try await wait("The first number wasn't added") { opened.sent.count == 1 }
            try await newAdd("shared as it asked to close")

            // On its way down, soon after the other: what waited for the first Add to go doesn't hurry this one.
            try await press("Add parcel")
            try await wait("Add didn't close", every: 5) {
                self.window.rootViewController?.presentedViewController?.isBeingDismissed ?? true
            }
            share(Self.other)
            try await newAdd("shared on its way down")
            try await press("Add parcel")
            try await wait("The number shared last wasn't added") { opened.sent.count == 3 }
            XCTAssertEqual(opened.sent.map(\.number), [Self.post, Self.ups, Self.other])
        }
    }

    private func newAdd(_ moment: String) async throws {
        try await wait("Add came back as it was with a number \(moment)") {
            self.element("Close")?.accessibilityTraits.contains(.notEnabled) == false && self.element("Add parcel") != nil
        }
    }

    /// The deliveries of an account, and a way to share text into Peek over them.
    private func overDeliveries(
        _ body: @MainActor (_ opened: Opened, _ share: @escaping @MainActor (String) -> Void) async throws -> Void
    ) async throws {
        let inbox = try XCTUnwrap(ShareInbox.defaults)
        let key = "sdt.sharedParcelDraft"
        let waiting = inbox.data(forKey: key)
        defer { if let waiting { inbox.set(waiting, forKey: key) } else { inbox.removeObject(forKey: key) } }
        inbox.removeObject(forKey: key)
        // The app's own window under the tests hears a share too, and first: the text arrives once it has heard.
        let sharing = SharingText()
        let heard = NotificationCenter.default.addObserver(forName: .didSaveSharedParcelDraft, object: nil, queue: nil) { _ in
            MainActor.assumeIsolated { sharing.arrive() }
        }
        defer { NotificationCenter.default.removeObserver(heard) }
        let opened = account()
        try serve(opened)
        try await opened.session.verifyCode(email: "test@example.test", code: "123456")
        window.rootViewController = UIHostingController(rootView: ParcelListView(selection: .constant(0))
            .environmentObject(opened.session).environmentObject(opened.store).environmentObject(localizer)
            .environmentObject(FriendInvitationStore(defaults: defaults)).environmentObject(FriendsActivityStore())
            .environmentObject(ParcelLinkStore(defaults: defaults, configuration: ParcelOrderTestURLProtocol.configuration)))
        try await Task.sleep(for: .milliseconds(400))
        try await body(opened) { text in
            sharing.draft = SharedParcelDraft(trackingInput: text)
            NotificationCenter.default.post(name: .didSaveSharedParcelDraft, object: nil)
        }
    }

    // MARK: - From the first screen

    /// Its field opens Add, whichever tab the demo was left from, or the window came back on for a guest.
    func testTheFirstScreensFieldOpensAddFromAnyTab() async throws {
        for tab in 0...2 {
            for demo in [true, false] {
                let opened = account()
                try serve(opened)
                if demo { opened.session.enterDemo() } else { opened.session.showWelcome() }
                try await showTabs(opened, on: tab)
                if demo { opened.session.showWelcome() }
                let field = localizer.text("add.tracking")
                try await press { self.onScreen { $0 == field } }
                try await wait("Add didn't open on tab \(tab), \(demo ? "after the demo" : "on a launch")") { self.element("Close") != nil }
                window.rootViewController?.dismiss(animated: false)
                window.rootViewController = nil
            }
        }
    }

    private enum WayBack: CaseIterable { case exitDemo, signOut, forgetAll, deleteAccount }

    /// Its field and Paste and track open Add after each way back to it taken in Settings, opened from another tab.
    func testTheFirstScreenOpensAddAfterEveryWayBackToIt() async throws {
        for tab in 1...2 {
            for way in WayBack.allCases {
                let taken = "\(way) on tab \(tab)"
                let opened = account()
                try serve(opened)
                switch way {
                case .exitDemo: opened.session.enterDemo()
                case .signOut, .deleteAccount: try await opened.session.verifyCode(email: "test@example.test", code: "123456")
                case .forgetAll:
                    opened.session.showWelcome()
                    _ = try await opened.store.keepOrder(label: "Tent")
                }
                try await showTabs(opened, on: tab)
                try await press { self.onScreen { $0 == self.localizer.text("native.account") } }
                try await press(localizer.text(way == .exitDemo ? "settings.demoData" : way == .forgetAll ? "peek.onThisDevice" : "settings.accountData"))
                switch way {
                case .exitDemo: try await press(localizer.text("native.exitDemo"))
                case .signOut: try await press(localizer.text("account.signOut"))
                case .forgetAll:
                    try await press(localizer.text("door.recents.forgetAll"))
                    try await answerQuestion(localizer.text("door.recents.forget.yes"))
                case .deleteAccount:
                    try await press(localizer.text("account.delete"))
                    try await answerQuestion(localizer.text("account.deletePermanent"), typing: "test@example.test")
                    try await wait("The account stayed: \(taken)") { if case .signedOut = opened.session.state { true } else { false } }
                    try await Task.sleep(for: .milliseconds(700))
                    opened.session.showWelcome()
                }
                try await wait("Settings stayed open: \(taken)") { self.window.rootViewController?.presentedViewController == nil }
                var buttons = [localizer.text("add.tracking")]
                // Another app's words on the clipboard would have the system ask first.
                if !UIPasteboard.general.hasStrings { buttons.append(localizer.text("landing.pasteAndTrack")) }
                for button in buttons {
                    try await press { self.onScreen { $0 == button } }
                    try await wait("\(button) didn't open Add: \(taken)") { self.element("Close") != nil }
                    try await press("Close")
                    try await wait("Add stayed open: \(taken)") { self.window.rootViewController?.presentedViewController == nil }
                }
                window.rootViewController = nil
            }
        }
    }

    /// The picture behind Settings and Sign in took the taps near their edges: each button answers over all of what it
    /// draws, and the picture only under them.
    func testTheFirstScreensButtonsAnswerOverAllOfThem() async throws {
        let opened = account()
        try serve(opened)
        opened.session.showWelcome()
        try await showTabs(opened, on: 0)
        for label in [localizer.text("settings.title"), localizer.text("arrival.signInTitle")] {
            try await wait("No \(label)") { self.onScreen { $0 == label } != nil }
            XCTAssertGreaterThanOrEqual(try XCTUnwrap(onScreen { $0 == label }).accessibilityFrame.height, 44, label)
        }
        let picture = FirstOpenPictureTaps(top: 100).path(in: CGRect(x: 0, y: 20, width: 400, height: 600))
        XCTAssertFalse(picture.contains(CGPoint(x: 200, y: 119)))
        XCTAssertTrue(picture.contains(CGPoint(x: 200, y: 121)))
        XCTAssertTrue(picture.contains(CGPoint(x: 200, y: 619)))
        XCTAssertTrue(FirstOpenPictureTaps(top: 100).path(in: CGRect(x: 0, y: 0, width: 400, height: 60)).boundingRect.height == 0)
    }

    /// The first parcel added shows on the list, not under a page of the demo's that has no parcel left. An iPad shows
    /// the page beside the list, where no stack counts it.
    func testTheDemosOpenParcelClosesWithTheDemo() async throws {
        try XCTSkipIf(UIDevice.current.userInterfaceIdiom == .pad)
        let opened = account()
        try serve(opened)
        opened.session.enterDemo()
        try await showTabs(opened, on: 0)
        let names = opened.store.parcels.compactMap(\.label.nonEmpty)
        try await press { self.onScreen { card in names.contains { card.contains($0) } } }
        try await wait("The parcel's page didn't open") { self.pagesDeep == 2 }
        opened.session.showWelcome()
        try await wait("The demo's parcel is still open") { self.pagesDeep == 1 }
    }

    /// The list a first parcel lands on has its bar, with Add and the account, after the demo was left from a parcel's
    /// page. An iPad shows the page beside the list, under the same bar.
    func testTheListHasItsBarAfterTheDemoIsLeftFromAParcelsPage() async throws {
        let opened = account()
        try serve(opened)
        opened.session.showWelcome()
        try await showTabs(opened, on: 0)
        // Lost about every other time, so left three times.
        for _ in 0..<3 {
            opened.session.enterDemo()
            try await Task.sleep(for: .seconds(1))
            // On an iPad the page stands beside the list.
            if UIDevice.current.userInterfaceIdiom != .pad {
                let names = opened.store.parcels.compactMap(\.label.nonEmpty)
                // Pressed again where a slow Mac was still drawing the list, or lost the page on its way in.
                for _ in 0..<10 where self.pagesDeep < 2 {
                    try await press { self.onScreen { card in names.contains { card.contains($0) } } }
                    try await Task.sleep(for: .seconds(1))
                }
                XCTAssertEqual(pagesDeep, 2, "The parcel's page didn't open")
                // Its zoom has ended.
                try await Task.sleep(for: .seconds(2))
            }
            try await tap { self.onScreen { $0.hasSuffix(self.localizer.text("native.exitDemo")) } }
            try await wait("The first screen didn't come") { self.onScreen { $0 == self.localizer.text("add.tracking") } != nil }
            try await Task.sleep(for: .seconds(1))
            XCTAssertFalse(stacks.contains { $0.isNavigationBarHidden }, "A bar was lost")
        }
        try await press { self.onScreen { $0 == self.localizer.text("add.tracking") } }
        try await wait("Add didn't open") { self.typed != nil }
        typed?.insertText(Self.ups)
        try await press("Add parcel")
        try await wait("Add stayed open") { self.window.rootViewController?.presentedViewController == nil }
        try await Task.sleep(for: .seconds(1))
        XCTAssertEqual(opened.store.parcels.map(\.trackingNumber), [Self.ups])
        for button in ["app.addParcelAria", "native.account"].map({ localizer.text($0) }) {
            XCTAssertNotNil(onScreen { $0 == button }, "The list's bar has no \(button): \(accessibilityLabels(window))")
        }
    }

    /// Presses as a finger does: on the screen's own beat, where all that the press changes is drawn in one go.
    private func tap(_ find: @escaping () -> NSObject?) async throws {
        try await wait("Nothing to tap: \(accessibilityLabels(window))") { find() != nil }
        await withCheckedContinuation { tapped in
            Beat {
                XCTAssertEqual(find()?.accessibilityActivate(), true)
                tapped.resume()
            }.wait()
        }
    }

    private final class Beat: NSObject {
        private let act: () -> Void

        init(_ act: @escaping () -> Void) { self.act = act }

        func wait() { CADisplayLink(target: self, selector: #selector(come)).add(to: .main, forMode: .common) }

        @objc private func come(_ link: CADisplayLink) {
            link.invalidate()
            act()
        }
    }

    /// The field that takes a number in the sheet open now.
    private var typed: (UIView & UIKeyInput)? {
        func field(_ view: UIView) -> (UIView & UIKeyInput)? {
            if view is UITextField || view is UITextView { return view as? UIView & UIKeyInput }
            return view.subviews.lazy.compactMap(field).first
        }
        return window.rootViewController?.presentedViewController.flatMap { field($0.view) }
    }

    private struct Tabs: View {
        @State var tab: Int
        @EnvironmentObject private var session: SessionStore

        /// The app shows its sign-in screen in place of the tabs once an account is deleted.
        var body: some View {
            if case .signedOut = session.state { Color.clear } else { ParcelListView(selection: $tab) }
        }
    }

    private func showTabs(_ opened: Opened, on tab: Int) async throws {
        window.rootViewController = UIHostingController(rootView: Tabs(tab: tab)
            .environmentObject(opened.session).environmentObject(opened.store).environmentObject(localizer)
            .environmentObject(FriendInvitationStore(defaults: defaults)).environmentObject(FriendsActivityStore())
            .environmentObject(ParcelLinkStore(defaults: defaults, configuration: ParcelOrderTestURLProtocol.configuration)))
        try await Task.sleep(for: .milliseconds(400))
    }

    /// Under any sheet, as `element` looks only in the one open.
    private func onScreen(where matches: (String) -> Bool) -> NSObject? {
        guard let view = window.rootViewController?.view else { return nil }
        return accessibilityElements(view).first { $0.accessibilityLabel.map(matches) == true }
    }

    /// How many pages the deepest stack on screen holds, its first included.
    private var pagesDeep: Int { stacks.map(\.viewControllers.count).max() ?? 0 }

    private var stacks: [UINavigationController] {
        func all(_ controller: UIViewController) -> [UINavigationController] {
            (controller as? UINavigationController).map { [$0] + $0.children.flatMap(all) } ?? controller.children.flatMap(all)
        }
        return window.rootViewController.map(all) ?? []
    }

    // MARK: - Add over a stubbed service

    /// What Add sent and reported.
    private final class Opened: ObservableObject {
        struct Sent { let path, number, label, carrier: String }

        let session: SessionStore
        let store: ParcelStore
        var added: [UUID] = []
        var closed = false
        /// A number that arrived while Add is open, and what the reader said of it.
        @Published var arriving: ArrivingNumber?
        var answers: [Bool] = []
        /// Holds each request until signalled.
        nonisolated(unsafe) var held: DispatchSemaphore?
        nonisolated(unsafe) var sent: [Sent] = []
        nonisolated(unsafe) var refusals: [String: (Int, String)] = [:]
        /// The account holds no order.
        nonisolated(unsafe) var orderGone = false
        nonisolated(unsafe) var ids: [String: UUID] = [:]

        init(session: SessionStore, store: ParcelStore) {
            self.session = session
            self.store = store
        }
    }

    private struct Host: View {
        let add: (ArrivingNumber?) -> AddParcelView
        @ObservedObject var opened: Opened
        @State private var showing = true

        var body: some View {
            Color.clear.sheet(isPresented: $showing, onDismiss: { opened.closed = true }) { add(opened.arriving) }
        }
    }

    /// Add as it opens filled with `text`, over an account: a new one, or the one of `before`.
    private func open(_ text: String, order: ParcelOrder? = nil, over before: Opened? = nil) async throws -> Opened {
        let opened = before.map { Opened(session: $0.session, store: $0.store) } ?? account()
        try serve(opened)
        if before == nil { try await opened.session.verifyCode(email: "test@example.test", code: "123456") }
        let draft = SharedParcelDraft(label: order == nil ? "Shoes" : "", trackingInput: text)
        let add = { arriving in
            AddParcelView(draft: draft, order: order, arriving: arriving, onAdded: { opened.added.append($0) }, onArriving: {
                opened.answers.append($0)
                opened.arriving = nil
            })
        }
        window.rootViewController?.dismiss(animated: false)
        window.rootViewController = UIHostingController(rootView: Host(add: add, opened: opened)
            .environmentObject(opened.session).environmentObject(opened.store).environmentObject(localizer))
        try await wait("Add didn't open") { self.element(ending: Self.ups) != nil }
        return opened
    }

    /// The service answers for `opened`.
    private func serve(_ opened: Opened) throws {
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600, expiresAt: Int(Date().timeIntervalSince1970) + 3600,
            refreshToken: "refresh", user: AuthUser(id: UUID(), email: "test@example.test", isAnonymous: false)
        ))
        let followed = try JSONEncoder.deliveryTracker.encode(PublicLookupResponse(
            link: ParcelLink(id: "22222222222A", role: .owner, kind: .lookup, createdAt: "2026-12-05T10:00:00Z", numberShown: true, canKeep: true,
                             showNumber: false, gift: false, shared: true),
            key: "key",
            package: PublicPackage(id: UUID(), trackingNumber: Self.ups, label: "", carrier: .ups, createdAt: "2026-12-05T10:00:00Z", syncStatus: .ok,
                                   carrierData: PublicPackageCarrierData(), notificationsMuted: false, trackingEvents: [])
        ))
        ParcelOrderTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            if path == "/auth/v1/verify" || path == "/auth/v1/token" { return (200, signedIn) }
            if request.httpMethod == "DELETE", path == "/api/account" { return (200, Data(#"{"ok":true}"#.utf8)) }
            // A guest's number.
            if request.httpMethod == "POST", path == "/api/public/parcels" { return (201, followed) }
            guard request.httpMethod == "POST", path == "/api/packages" || path.hasSuffix("/number"),
                  let body = ParcelOrderTestURLProtocol.body(of: request).flatMap({ try? JSONSerialization.jsonObject(with: $0) as? [String: Any] }),
                  let number = body["trackingNumber"] as? String else { return (404, Data(#"{"error":"Not found"}"#.utf8)) }
            let carrier = body["carrier"] as? String ?? "unknown"
            opened.sent.append(.init(path: path, number: number, label: body["label"] as? String ?? "", carrier: carrier))
            opened.held?.wait()
            if opened.orderGone, path.hasSuffix("/number") { return (404, Data(#"{"error":"Order not found"}"#.utf8)) }
            if let (status, answer) = opened.refusals[number] { return (status, Data(answer.utf8)) }
            let id = UUID()
            opened.ids[number] = id
            let parcel = Parcel(id: id, trackingNumber: number, label: "Shoes", carrier: CarrierID(rawValue: carrier) ?? .unknown,
                                createdAt: "2026-12-05T10:00:00Z", syncStatus: .ok, dpdPostcode: nil, notificationsMuted: false)
            let answer = try? JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: parcel, jobIDs: []))
            return (201, answer ?? Data())
        }
    }

    private func account() -> Opened {
        let configuration = ParcelOrderTestURLProtocol.configuration
        let transport = ParcelOrderTestURLProtocol.transport()
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: ShopWaitTestSessionPersistence(), transport: transport)
        return Opened(session: session, store: ParcelStore(
            configuration: configuration, session: session, localizer: localizer, transport: transport,
            device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: ShopWaitTestStorage()),
            deviceOrders: DeviceOrders(defaults: defaults),
            deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil })
        ))
    }

    // MARK: - The screen, as a screen reader finds it

    /// Only in the sheet open now: one closed just before leaves the window a moment later.
    private func element(where matches: (String) -> Bool) -> NSObject? {
        guard let sheet = window.rootViewController?.presentedViewController else { return nil }
        return accessibilityElements(sheet.view).first { $0.accessibilityLabel.map(matches) == true }
    }

    private func element(_ label: String) -> NSObject? { element { $0 == label } }
    /// A number's row, whose label ends with the number as printed.
    private func element(ending number: String) -> NSObject? { element { $0.hasSuffix(", \(number)") } }
    private func element(containing text: String) -> NSObject? { element { $0.contains(text) } }

    private func press(_ label: String) async throws { try await press { self.element(label) } }
    private func press(ending number: String) async throws { try await press { self.element(ending: number) } }

    private func press(_ find: () -> NSObject?) async throws {
        try await wait("Nothing to press: \(accessibilityLabels(window))") { find()?.accessibilityTraits.contains(.notEnabled) == false }
        XCTAssertEqual(find()?.accessibilityActivate(), true)
        try await Task.sleep(for: .milliseconds(100))
    }

    /// Presses a button of an alert, which has no way to be pressed from a test but its action's own.
    private func answer(_ alert: UIAlertController, _ title: String) throws {
        let action = try XCTUnwrap(alert.actions.first { $0.title == title })
        typealias Handler = @convention(block) (UIAlertAction) -> Void
        let handler = try XCTUnwrap(action.value(forKey: "handler"))
        unsafeBitCast(handler as AnyObject, to: Handler.self)(action)
    }

    /// Answers the question asked over the sheet.
    private func answerQuestion(_ title: String, typing text: String? = nil) async throws {
        func question() -> UIAlertController? { window.rootViewController?.presentedViewController?.presentedViewController as? UIAlertController }
        try await wait("Nothing was asked") { question()?.isBeingPresented == false }
        let alert = try XCTUnwrap(question())
        if let text {
            let field = try XCTUnwrap(alert.textFields?.first)
            field.text = text
            field.sendActions(for: .editingChanged)
            try await wait("\(title) stayed off") { alert.actions.first { $0.title == title }?.isEnabled == true }
        }
        try answer(alert, title)
        if alert.presentingViewController != nil, !alert.isBeingDismissed { alert.dismiss(animated: true) }
    }

    private func wait(_ failure: String, every milliseconds: Int = 50, until done: () -> Bool) async throws {
        for _ in 0..<10_000 / milliseconds where !done() { try await Task.sleep(for: .milliseconds(milliseconds)) }
        XCTAssertTrue(done(), failure)
    }
}
