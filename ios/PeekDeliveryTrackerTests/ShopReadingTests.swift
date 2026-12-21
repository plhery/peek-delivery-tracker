import XCTest
@testable import PeekDeliveryTracker

/// Reading a shop's orders: the shop reader's answers as the web view hands them back (the shared reader's own test,
/// src/lib/shopImportReader.test.ts, reads the same made-up orders from its pages), the pick list made of them, and what
/// goes to the server. Nothing here comes from a real account. Android's is core/ShopReadingTests.kt.
@MainActor
final class ShopReadingTests: XCTestCase {
    nonisolated static let ordersJSON = """
        {"schema":1,"rules":"2026-12-13.2","page":"orders","understood":true,"future":{"a":1},"orders":[
          {"order":"402-0000000-0000001","placed":"2026-12-08","nothing":false,
           "items":["Bouilloire électrique 1,7 L","Filtres à eau, lot de 3","Détartrant 500 ml"],
           "packages":[
             {"order":"402-0000000-0000001","shipment":"SynthShip01","item":"synthitem01","index":"0",
              "track":"https://www.amazon.fr/progress-tracker/package?itemId=synthitem01&orderId=402-0000000-0000001&packageIndex=0&shipmentId=SynthShip01",
              "items":["Bouilloire électrique 1,7 L"],"status":"Livré le 9 décembre"},
             {"order":"402-0000000-0000001","shipment":"SynthShip02","item":"synthitem02","index":"0",
              "track":"https://www.amazon.fr/progress-tracker/package?itemId=synthitem02&orderId=402-0000000-0000001&packageIndex=0&shipmentId=SynthShip02",
              "items":["Filtres à eau, lot de 3","Détartrant 500 ml"],"status":"Arrive jeudi"}]},
          {"order":"402-0000000-0000002","placed":"2026-12-12","items":["Lampe de bureau LED"],"nothing":false,
           "packages":[{"order":"402-0000000-0000002","shipment":"SynthShip03","item":null,"index":"0",
             "track":"https://www.amazon.fr/progress-tracker/package?orderId=402-0000000-0000002&shipmentId=SynthShip03&packageIndex=0",
             "items":["Lampe de bureau LED"],"status":"Expédition prévue demain"}]},
          {"order":"D01-0000000-0000003","placed":"2026-12-02","items":["Livre numérique : Un roman inventé"],"packages":[],"nothing":true}
        ],"next":"https://www.amazon.fr/your-orders/orders?timeFilter=months-3&startIndex=10"}
        """

    nonisolated static let amazonDelivered = """
        {"schema":1,"page":"track","understood":true,"parcel":{"order":"402-0000000-0000001","shipment":"SynthShip01","index":"0",
          "code":"DELIVERED","stage":"delivered","text":"Livré mercredi 9 décembre","number":"TBA312345678901","carrier":"Amazon",
          "timeZone":"Europe/Paris","updates":[
            {"at":"2026-12-09T14:02:00+01:00","text":"Livré, remis en main propre","place":"Exempleville","stage":"delivered"},
            {"at":"2026-12-09T07:31:00+01:00","text":"Le colis est en cours de livraison","place":null}],"dropped":0}}
        """

    nonisolated static let upsOutForDelivery = """
        {"schema":1,"page":"track","understood":true,"parcel":{"order":"402-0000000-0000001","shipment":"SynthShip02","index":"0",
          "code":"OUT_FOR_DELIVERY","stage":"out_for_delivery","text":"Arrive aujourd’hui","number":"1Z999AA10123456784",
          "carrier":"UPS","timeZone":"Europe/Paris","updates":[
            {"at":"2026-12-13T08:15:00+01:00","text":"En cours de livraison","place":"EXEMPLEVILLE, FR","stage":"out_for_delivery"},
            {"at":"2026-12-12T18:42:00+01:00","text":"Arrivé au centre de tri","place":"EXEMPLEVILLE, FR"},
            {"at":"2026-12-12T06:03:00+01:00","text":"Colis en transit","place":null}],"dropped":1}}
        """

    nonisolated static let notShipped = """
        {"schema":1,"page":"track","understood":true,"parcel":{"order":"402-0000000-0000002","shipment":"SynthShip03","index":"0",
          "code":"SHIPPING_SOON","stage":"registered","text":"Expédition prévue demain","number":null,"carrier":null,
          "timeZone":"Europe/Paris","updates":[],"dropped":0}}
        """

    private var orders: [ShopReaderOrder] { ShopReaderAnswer.of(Self.ordersJSON)!.orders! }

    private func readings(_ answers: String...) -> [String: ShopReaderParcel] {
        let pages = ShopReading.trackPages(orders)
        return Dictionary(uniqueKeysWithValues: answers.enumerated().map { index, json in
            (pages[index].key, ShopReaderAnswer.of(json)!.parcel!)
        })
    }

    private var read: [String: ShopReaderParcel] { readings(Self.amazonDelivered, Self.upsOutForDelivery, Self.notShipped) }

    private func list(inPeek: Set<String> = [], readings: [String: ShopReaderParcel]? = nil) -> ShopPickList {
        ShopReading.pickList(orders, readings: readings ?? read, inPeek: inPeek, shop: "Amazon")
    }

    // MARK: - The reader's answers

    func testTheReadersAnswerIsReadWithWhatThisVersionDoesntKnowLeftOut() throws {
        let answer = try XCTUnwrap(ShopReaderAnswer.of(Self.ordersJSON))
        XCTAssertEqual(answer.page, "orders")
        XCTAssertEqual(answer.understood, true)
        XCTAssertEqual(answer.rules, "2026-12-13.2")
        XCTAssertEqual(answer.orders?.map(\.order), ["402-0000000-0000001", "402-0000000-0000002", "D01-0000000-0000003"])
        XCTAssertEqual(answer.orders?.map(\.nothing), [false, false, true])
        XCTAssertEqual(answer.next, "https://www.amazon.fr/your-orders/orders?timeFilter=months-3&startIndex=10")

        let parcel = try XCTUnwrap(ShopReaderAnswer.of(Self.upsOutForDelivery)?.parcel)
        XCTAssertEqual(parcel.trackingStage, .outForDelivery)
        XCTAssertEqual(parcel.number, "1Z999AA10123456784")
        XCTAssertEqual(parcel.updates?.count, 3)
    }

    func testAPageThatThrewOrAnsweredNoJSONGivesNoAnswer() {
        XCTAssertNil(ShopReaderAnswer.of(nil))
        XCTAssertNil(ShopReaderAnswer.of("null"))
        XCTAssertNil(ShopReaderAnswer.of("\"a string\""))
        XCTAssertNil(ShopReaderAnswer.of("{not json"))
        // A sign-in page answers its kind alone.
        XCTAssertEqual(ShopReaderAnswer.of(#"{"schema":1,"rules":"2026-12-13.2","page":"signIn","understood":true}"#)?.page, "signIn")
        // A stage a newer reader names reads as none.
        XCTAssertNil(ShopReaderAnswer.of(#"{"parcel":{"stage":"teleported"}}"#)?.parcel?.trackingStage)
    }

    func testTheScriptCallsTheReaderWithThePageTheRulesAndTheSiteAndAnswersJSON() {
        let rules = #"{"shop":"amazon","version":"2026-12-13.2"}"#
        let script = ShopReading.script(source: "(function (doc, url, rules, site, now) { return {}; })", rules: rules, site: "amazon.fr")
        XCTAssertEqual(
            script,
            "(function(){try{return JSON.stringify(((function (doc, url, rules, site, now) { return {}; }))(document,location.href,"
                + #"{"shop":"amazon","version":"2026-12-13.2"},"amazon.fr",Date.now()));}catch(e){return null;}})()"#
        )
    }

    func testTheAppCarriesTheSharedReader() throws {
        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        let shared = try String(contentsOf: root.appendingPathComponent("shared/shop-import/reader.js"), encoding: .utf8)
        let carried = try XCTUnwrap(ShopReading.reader)
        XCTAssertTrue(carried.contains(shared.trimmingCharacters(in: .whitespacesAndNewlines)),
                      "ShopReader.js is written from shared/shop-import/reader.js (npm run ios:resources)")
    }

    // MARK: - Which Track pages a read opens

    func testAReadOpensTheTrackPagesOfTheNewestPackagesOnly() {
        XCTAssertEqual(ShopReading.trackPages(orders).map(\.shipment), ["SynthShip01", "SynthShip02", "SynthShip03"])

        let many = (1...14).map { n in
            let order = String(format: "402-0000000-%07d", n)
            return ShopReaderOrder(order: order, packages: [
                ShopReaderPackage(order: order, shipment: "S\(n)", index: "0", track: "https://www.amazon.fr/progress-tracker/package?shipmentId=S\(n)"),
            ])
        }
        let off = ShopReaderOrder(order: "x", packages: [ShopReaderPackage(order: "x", shipment: "off-site")])
        let pages = ShopReading.trackPages(many + [many[0], off])
        XCTAssertEqual(pages.count, ShopReading.mostTrackPages)
        XCTAssertEqual(pages.map(\.shipment), (1...10).map { "S\($0)" })
    }

    // MARK: - The pick list

    func testThePickListGroupsOrdersByWhetherSomethingIsStillToCome() throws {
        let list = list()
        XCTAssertEqual(list.onTheWay.map(\.order), ["402-0000000-0000001", "402-0000000-0000002"])
        XCTAssertEqual(list.delivered.map(\.order), ["D01-0000000-0000003"])
        let placed = try XCTUnwrap(list.onTheWay.first?.placed)
        XCTAssertEqual(Localizer.dateCalendar.dateComponents([.year, .month, .day], from: placed),
                       DateComponents(year: 2026, month: 12, day: 8))

        let picks = list.onTheWay[0].picks
        XCTAssertEqual(picks.count, 2)
        let kettle = picks[0]
        XCTAssertEqual(kettle.kind, .delivered)
        XCTAssertTrue(kettle.byShop)
        XCTAssertEqual(kettle.number, "TBA312345678901")
        XCTAssertEqual(kettle.index, 1)
        XCTAssertEqual(kettle.of, 2)
        XCTAssertFalse(kettle.ticked)
        XCTAssertTrue(kettle.pickable)

        let filters = picks[1]
        XCTAssertEqual(filters.kind, .onTheWay)
        XCTAssertFalse(filters.byShop)
        XCTAssertEqual(filters.carrier, "UPS")
        XCTAssertEqual(filters.status, "Arrive aujourd’hui")
        XCTAssertEqual(filters.items, ["Filtres à eau, lot de 3", "Détartrant 500 ml"])
        XCTAssertTrue(filters.ticked)

        let lamp = try XCTUnwrap(list.onTheWay[1].picks.first)
        XCTAssertEqual(list.onTheWay[1].picks.count, 1)
        XCTAssertEqual(lamp.kind, .notShipped)
        XCTAssertNil(lamp.number)
        XCTAssertTrue(lamp.ticked)

        let book = try XCTUnwrap(list.delivered.first?.picks.first)
        XCTAssertEqual(book.kind, .nothing)
        XCTAssertFalse(book.pickable)
        XCTAssertFalse(book.ticked)
    }

    func testANumberInPeekAlreadyIsShownAsSuchAndNotPickable() {
        let list = list(inPeek: [ShopReading.number("1z 999 aa1 0123456784")])
        let filters = list.onTheWay[0].picks[1]
        XCTAssertEqual(filters.kind, .inPeek)
        XCTAssertFalse(filters.pickable)
        // Still on its way: its order stays under On their way.
        XCTAssertEqual(list.onTheWay.first?.order, "402-0000000-0000001")
    }

    func testAPackageNotReadThisTimeWaitsForTheNextRead() {
        let list = list(readings: readings(Self.amazonDelivered))
        // The kettle alone is read: its order is all delivered, and the lamp's order waits.
        XCTAssertEqual(list.onTheWay.map(\.order), [])
        XCTAssertEqual(list.delivered.map(\.order), ["402-0000000-0000001", "D01-0000000-0000003"])
        XCTAssertEqual(list.delivered.first?.picks.count, 1)

        XCTAssertTrue(ShopReading.pickList([], readings: [:], inPeek: [], shop: "Amazon").isEmpty)
    }

    func testAnOrderWithNoTrackLinkYetIsNotShipped() throws {
        let waiting = ShopReaderOrder(order: "402-0000000-0000007", placed: "2026-12-13", items: ["Tapis de yoga"], packages: [], nothing: false)
        let pick = try XCTUnwrap(ShopReading.pickList([waiting], readings: [:], inPeek: [], shop: "Amazon").onTheWay.first?.picks.first)
        XCTAssertEqual(pick.kind, .notShipped)
        XCTAssertEqual(pick.items, ["Tapis de yoga"])
    }

    /// Temu's and Shein's orders pages name a package's number, carrier and stage: no Track page is opened for it.
    nonisolated static let numberedJSON = """
        {"schema":1,"page":"orders","understood":true,"orders":[
          {"order":"PO-211-00000000000000002","placed":"2026-12-10","items":["Wool socks, 3 pairs"],"nothing":false,"packages":[
            {"order":"PO-211-00000000000000002","shipment":"SynthPkg02","track":"https://www.temu.com/bgst_express.html?package_sn=SynthPkg02",
             "items":["Wool socks, 3 pairs"],"status":"In transit","number":"SY000000003FR","carrier":"Colissimo"}]},
          {"order":"PO-211-00000000000000003","placed":"2026-12-03","items":["Bike bell"],"nothing":false,"packages":[
            {"order":"PO-211-00000000000000003","shipment":"SynthPkg04","track":null,"items":["Bike bell"],"status":"Delivered",
             "number":"SY000000004FR","carrier":"La Poste","stage":"delivered"}]}]}
        """

    func testAPackageWhoseNumberTheOrdersPageNamesIsReadFromIt() throws {
        let orders = try XCTUnwrap(ShopReaderAnswer.of(Self.numberedJSON)?.orders)
        XCTAssertEqual(ShopReading.trackPages(orders), [])

        let list = ShopReading.pickList(orders, readings: [:], inPeek: [], shop: "Temu")
        let socks = try XCTUnwrap(list.onTheWay.first?.picks.first)
        XCTAssertEqual(socks.kind, .onTheWay)
        XCTAssertEqual(socks.number, "SY000000003FR")
        XCTAssertEqual(socks.carrier, "Colissimo")
        XCTAssertFalse(socks.byShop)
        XCTAssertEqual(socks.status, "In transit")
        XCTAssertNil(socks.reading)
        let bell = try XCTUnwrap(list.delivered.first?.picks.first)
        XCTAssertEqual(bell.kind, .delivered)
        XCTAssertEqual(bell.stage, .delivered)
        XCTAssertEqual(bell.carrier, "La Poste")

        let again = ShopReading.pickList(orders, readings: [:], inPeek: ["SY000000003FR"], shop: "Temu")
        XCTAssertEqual(again.onTheWay.first?.picks.first?.kind, .inPeek)
    }

    /// Where the shop's rules name the carrier that follows a parcel by its share link, the orders page is asked for the
    /// link of each package it names the number of, still to come: one to add, or in Peek by its number alone. A parcel
    /// under the link's carrier takes another once its link is ten days old, unless its delivery carrier follows it; one
    /// past its road, archived, or moved to another carrier since keeps what it has.
    func testTheOrdersPageIsAskedForTheLinksOfThePackagesItNumbers() throws {
        let orders = try XCTUnwrap(ShopReaderAnswer.of(Self.numberedJSON)?.orders)
        let temu = CarrierID(rawValue: "temu-order")
        let now = try XCTUnwrap(DateParser.date("2026-12-20T10:00:00Z"))
        let socks = "PO-211-00000000000000002/SynthPkg02/"
        func asked(_ parcel: Parcel? = nil, _ added: [String: ShopImport] = [:]) -> [ShopReading.ListedShare] {
            ShopReading.listedShares(orders, carrier: temu, added: added, parcels: [parcel].compactMap(\.self), now: now)
        }

        let new = try XCTUnwrap(asked().first)
        XCTAssertEqual(asked().count, 1)
        XCTAssertEqual(new.package.key, socks)
        XCTAssertNil(new.parcel)
        // Added before and removed from Peek since: left alone.
        XCTAssertEqual(asked(nil, [socks: ShopImport(parcel: UUID())]), [])
        XCTAssertEqual(asked(nil, [socks: ShopImport(order: UUID())]).count, 1)

        let byNumber = Parcel(id: UUID(), trackingNumber: "SY 000000003 FR", label: "Socks", carrier: .laPoste,
                              createdAt: "2026-12-01T10:00:00Z", syncStatus: .ok, notificationsMuted: false)
        func line(_ linkedAt: String?) -> [String: ShopImport] {
            [socks: ShopImport(parcel: byNumber.id, linkedAt: linkedAt.flatMap(DateParser.date))]
        }
        func with(_ parcel: Parcel, _ change: (inout Parcel) -> Void) -> Parcel {
            var parcel = parcel
            change(&parcel)
            return parcel
        }
        XCTAssertEqual(asked(byNumber).map(\.parcel), [byNumber])
        XCTAssertEqual(asked(byNumber, line(nil)).map(\.parcel), [byNumber])
        XCTAssertEqual(asked(byNumber, line("2026-12-01T10:00:00Z")), [])
        XCTAssertEqual(asked(with(byNumber) { $0.archivedAt = "2026-12-19T10:00:00Z" }), [])
        for stage in [TrackingStage.outForDelivery, .delivered] {
            XCTAssertEqual(asked(with(byNumber) {
                $0.trackingEvents = [TrackingEvent(id: UUID(), packageID: $0.id, stage: stage, description: "",
                                                   occurredAt: "2026-12-19T10:00:00Z")]
            }), [])
        }

        // Its link didn't come: a day until the next try.
        let tried = { (at: String) in [socks: ShopImport(parcel: byNumber.id, triedAt: DateParser.date(at))] }
        XCTAssertEqual(asked(byNumber, tried("2026-12-19T10:00:01Z")), [])
        XCTAssertEqual(asked(byNumber, tried("2026-12-19T10:00:00Z")).map(\.parcel), [byNumber])

        let byLink = with(byNumber) { $0.carrier = temu }
        XCTAssertEqual(asked(byLink, line("2026-12-10T10:00:01Z")), [])
        XCTAssertEqual(asked(byLink, line("2026-12-10T10:00:00Z")).map(\.parcel), [byLink])
        // Added from another device: its link is as old as the parcel.
        XCTAssertEqual(asked(byLink).map(\.parcel), [byLink])
        XCTAssertEqual(asked(with(byLink) { $0.createdAt = "2026-12-15T10:00:00Z" }), [])
        XCTAssertEqual(asked(with(byLink) { $0.carrierData = CarrierData(originalCarrier: temu) }, line("2026-12-01T10:00:00Z")), [])

        // A guest's parcel would lose its scans: only one without any is given a link.
        func guest(_ parcel: Parcel) -> [Parcel?] {
            ShopReading.listedShares(orders, carrier: temu, added: [:], parcels: [parcel], guest: true, now: now).map(\.parcel)
        }
        let scanned = with(byNumber) {
            $0.trackingEvents = [TrackingEvent(id: UUID(), packageID: $0.id, stage: .inTransit, description: "",
                                               occurredAt: "2026-12-19T10:00:00Z")]
        }
        XCTAssertEqual(guest(byNumber), [byNumber])
        XCTAssertEqual(guest(scanned), [])
        XCTAssertEqual(asked(scanned).map(\.parcel), [scanned])
        XCTAssertEqual(guest(with(scanned) { $0.carrier = temu }).count, 1)

        // Left out of a list the reader was shown; an order kept from it is theirs to follow.
        XCTAssertEqual(ShopReading.listedShares(orders, carrier: temu, added: [:], seen: [socks], parcels: [], now: now), [])
        XCTAssertEqual(ShopReading.listedShares(orders, carrier: temu, added: [socks: ShopImport(order: UUID())], seen: [socks],
                                                parcels: [], now: now).count, 1)
        XCTAssertEqual(ShopReading.listedShares(orders, carrier: temu, added: [:], seen: [socks], parcels: [byNumber], now: now).count, 1)

        let script = ShopReading.shareScript(source: "(function(){})", rules: "{}", site: "temu.com", of: new.package)
        for part in [#""temu.com""#, ",{share:{", #""order":"PO-211-00000000000000002""#, #""shipment":"SynthPkg02""#] {
            XCTAssertTrue(script.contains(part), part)
        }
    }

    /// At most ten links a read, the packages to add before the parcels in Peek.
    func testAReadAsksTheOrdersPageForTenLinksAtMostThoseToAddFirst() throws {
        let rows = (1...12).map {
            #"{"order":"PO-\#($0)","packages":[{"order":"PO-\#($0)","shipment":"S\#($0)","number":"SY00000000\#($0)FR"}]}"#
        }
        let json = #"{"schema":1,"page":"orders","understood":true,"orders":[\#(rows.joined(separator: ","))]}"#
        let orders = try XCTUnwrap(ShopReaderAnswer.of(json)?.orders)
        let known = Parcel(id: UUID(), trackingNumber: "SY000000001FR", label: "Known", carrier: .laPoste,
                           createdAt: "2026-12-18T10:00:00Z", syncStatus: .ok, notificationsMuted: false)
        let asked = { (orders: [ShopReaderOrder]) in
            ShopReading.listedShares(orders, carrier: CarrierID(rawValue: "temu-order"), added: [:], parcels: [known], now: Date())
        }
        XCTAssertEqual(asked(orders).map(\.package.key), (2...11).map { "PO-\($0)/S\($0)/" })
        XCTAssertEqual(asked(Array(orders.prefix(2))).map(\.parcel), [nil, known])
    }

    func testAnOrderKeptWithoutANumberSaysItsShopDayAndStage() throws {
        let waiting = ShopReaderOrder(order: "402-0000000-0000007", placed: "2026-12-13", items: ["Tapis de yoga"], packages: [], nothing: false)
        let order = try XCTUnwrap(ShopReading.pickList([waiting], readings: [:], inPeek: [], shop: "Amazon").onTheWay.first)
        XCTAssertEqual(ShopReading.orderDetails(order.picks[0], in: order, shop: "Amazon"),
                       ShopOrderDetails(shop: "Amazon", orderedOn: "2026-12-13", stage: .ordered, number: "402-0000000-0000007"))

        // A Track page read without a number: what its code or stage says.
        let lamp = try XCTUnwrap(list().onTheWay.first { $0.order == "402-0000000-0000002" })
        XCTAssertEqual(ShopReading.orderDetails(lamp.picks[0], in: lamp, shop: "Amazon"),
                       ShopOrderDetails(shop: "Amazon", orderedOn: "2026-12-12", stage: .preparing, number: "402-0000000-0000002"))
        func stage(code: String?, stage: String?) throws -> OrderStage {
            var parcel = ShopReaderAnswer.of(Self.notShipped)!.parcel!
            parcel.code = code
            parcel.stage = stage
            var readings = read
            readings[ShopReading.trackPages(orders)[2].key] = parcel
            let order = try XCTUnwrap(list(readings: readings).onTheWay.first { $0.order == "402-0000000-0000002" })
            return ShopReading.orderDetails(order.picks[0], in: order, shop: "Amazon").stage
        }
        XCTAssertEqual(try stage(code: "ORDER_PLACED", stage: "registered"), .ordered)
        XCTAssertEqual(try stage(code: "SHIPPED", stage: "in_transit"), .shipped)
        XCTAssertEqual(try stage(code: "OUT_FOR_DELIVERY", stage: "out_for_delivery"), .outForDelivery)
        XCTAssertEqual(try stage(code: nil, stage: nil), .ordered)

        // The stage its orders page gives comes first (Temu's warehouse preparing it); one this version doesn't know
        // is none.
        let answer = ShopReaderAnswer.of(#"""
            {"schema":1,"page":"orders","understood":true,"orders":[
              {"order":"PO-211-00000000000000001","placed":"2026-12-13","stage":"preparing","items":["Lampe de chevet"],"packages":[],"nothing":false},
              {"order":"PO-211-00000000000000002","placed":"2026-12-12","stage":"teleported","items":["Gourde"],"packages":[],"nothing":false}]}
            """#)
        let temu = ShopReading.pickList(try XCTUnwrap(answer?.orders), readings: [:], inPeek: [], shop: "Temu").onTheWay
        XCTAssertEqual(temu.map(\.stage), [.preparing, nil])
        XCTAssertEqual(temu.map { ShopReading.orderDetails($0.picks[0], in: $0, shop: "Temu") }, [
            ShopOrderDetails(shop: "Temu", orderedOn: "2026-12-13", stage: .preparing, number: "PO-211-00000000000000001"),
            ShopOrderDetails(shop: "Temu", orderedOn: "2026-12-12", stage: .ordered, number: "PO-211-00000000000000002"),
        ])

        // An order with no day read sends none.
        let undated = ShopReaderOrder(order: "402-0000000-0000008", placed: nil, items: ["Gourde"], packages: [], nothing: false)
        let other = try XCTUnwrap(ShopReading.pickList([undated], readings: [:], inPeek: [], shop: "Amazon").onTheWay.first)
        XCTAssertNil(ShopReading.orderDetails(other.picks[0], in: other, shop: "Amazon").orderedOn)
    }

    /// The shop's number for an order goes along where it fits the service's rule (`shop_order`): trimmed, at most 40
    /// characters, a digit and at least four letters or digits. The service answers an order kept under it already.
    func testAnOrdersNumberGoesAlongWhereTheServiceTakesIt() throws {
        XCTAssertEqual(ShopReading.orderNumber(" 402-0000000-0000007 "), "402-0000000-0000007")
        XCTAssertEqual(ShopReading.orderNumber("PO-211-00000000000000001"), "PO-211-00000000000000001")
        XCTAssertEqual(ShopReading.orderNumber("A-1-B-2"), "A-1-B-2")
        XCTAssertNil(ShopReading.orderNumber(nil))
        XCTAssertNil(ShopReading.orderNumber(""))
        XCTAssertNil(ShopReading.orderNumber("ABCDE"), "No digit")
        XCTAssertNil(ShopReading.orderNumber("1-2-3"), "Three letters or digits")
        XCTAssertNil(ShopReading.orderNumber("١٢٣٤٥"), "Digits the service doesn't count")
        XCTAssertNil(ShopReading.orderNumber(String(repeating: "1", count: 41)))
        XCTAssertEqual(ShopReading.orderNumber(String(repeating: "1", count: 40))?.count, 40)

        let bare = ShopReaderOrder(order: "12", placed: nil, items: ["Gourde"], packages: [], nothing: false)
        let order = try XCTUnwrap(ShopReading.pickList([bare], readings: [:], inPeek: [], shop: "Amazon").onTheWay.first)
        XCTAssertNil(ShopReading.orderDetails(order.picks[0], in: order, shop: "Amazon").number)
    }

    func testALineAddedFromAnEarlierListShowsInPeek() {
        let all = list()
        let (kettle, filters) = (all.onTheWay[0].picks[0], all.onTheWay[0].picks[1])
        let lamp = all.onTheWay[1].picks[0]
        // The kettle was added as a parcel, which has left Peek since; the lamp's order was kept without a number.
        let added = [kettle.key: ShopImport(parcel: UUID()), lamp.key: ShopImport(order: UUID())]
        let later = ShopReading.pickList(orders, readings: read, inPeek: [], shop: "Amazon", added: added)
        XCTAssertEqual(later.picks.map(\.kind), [.inPeek, .onTheWay, .inPeek, .nothing])
        XCTAssertEqual(later.onTheWay[0].picks[1].key, filters.key)

        // An order kept from its own line, before it had a package, keeps its packages not shipped too.
        let waiting = ShopReaderOrder(order: "402-0000000-0000007", placed: "2026-12-13", items: ["Tapis de yoga"], packages: [], nothing: false)
        let own = [ShopReading.orderKey("402-0000000-0000007"): ShopImport(order: UUID())]
        XCTAssertEqual(ShopReading.pickList([waiting], readings: [:], inPeek: [], shop: "Amazon", added: own).picks.map(\.kind), [.inPeek])
        let shipping = [ShopReading.orderKey("402-0000000-0000002"): ShopImport(order: UUID())]
        XCTAssertEqual(ShopReading.pickList(orders, readings: read, inPeek: [], shop: "Amazon", added: shipping).onTheWay[1].picks[0].kind, .inPeek)
        // A parcel's line kept as one doesn't keep its order's other lines.
        let parcel = [ShopReading.orderKey("402-0000000-0000002"): ShopImport(parcel: UUID())]
        XCTAssertEqual(ShopReading.pickList(orders, readings: read, inPeek: [], shop: "Amazon", added: parcel).onTheWay[1].picks[0].kind, .notShipped)
    }

    /// A read's screen shows the packages on their way, in Peek or not, then the orders not shipped yet, those kept
    /// without a number too, and folds the delivered packages not in Peek into one row; a delivered package in Peek and
    /// a line with nothing to track aren't shown. The lines on their way or not shipped yet count as found.
    func testAReadsScreenShowsWhatIsToComeAndFoldsTheDelivered() {
        let all = list()
        let (kettle, filters) = (all.onTheWay[0].picks[0], all.onTheWay[0].picks[1])
        let lamp = all.onTheWay[1].picks[0]
        let first = ShopReading.sections(all, added: [:])
        XCTAssertEqual(first.onTheWay.map(\.id), [filters.key])
        XCTAssertEqual(first.notShipped.map(\.id), [lamp.key])
        XCTAssertEqual(first.notShipped.map(\.order.order), ["402-0000000-0000002"])
        XCTAssertEqual(first.delivered.map(\.id), [kettle.key])
        XCTAssertEqual(first.found, 2)
        XCTAssertEqual(first.shown(delivered: false).map(\.id), [filters.key, lamp.key])
        XCTAssertEqual(first.shown(delivered: true).map(\.id), [filters.key, lamp.key, kettle.key])

        // The kettle and the filters added as parcels, the lamp kept as an order without a number: the kettle, delivered,
        // goes; the filters stay on their way, the lamp not shipped yet.
        let added = [kettle.key: ShopImport(parcel: UUID()), filters.key: ShopImport(parcel: UUID()), lamp.key: ShopImport(order: UUID())]
        let later = ShopReading.sections(ShopReading.pickList(orders, readings: read, inPeek: [], shop: "Amazon", added: added),
                                         added: added)
        XCTAssertEqual([later.onTheWay.map(\.id), later.notShipped.map(\.id), later.delivered.map(\.id)],
                       [[filters.key], [lamp.key], []])
        XCTAssertEqual(later.found, 2)

        // Numbers in Peek from elsewhere: the same, the lamp not shipped as nothing kept it.
        let inPeek = ShopReading.sections(list(inPeek: ["TBA312345678901", "1Z999AA10123456784"]), added: [:])
        XCTAssertEqual([inPeek.onTheWay.map(\.id), inPeek.notShipped.map(\.id), inPeek.delivered.map(\.id)],
                       [[filters.key], [lamp.key], []])
        XCTAssertEqual(ShopReading.sections(ShopReading.pickList([], readings: [:], inPeek: [], shop: "Amazon"), added: [:]),
                       ShopPickSections())
    }

    /// An order kept without a number takes the first number of its packages on their way or delivered, whose line or
    /// whose order's line was kept as it: one number for each order.
    func testAnOrderKeptWithoutANumberTakesItsFirstPackagesNumber() {
        let all = list()
        let (kettle, filters) = (all.onTheWay[0].picks[0], all.onTheWay[0].picks[1])
        let lamp = all.onTheWay[1].picks[0]
        let first = UUID()
        let second = UUID()
        let byOrder = ShopReading.numbering(all, kept: [ShopReading.orderKey("402-0000000-0000001"): first])
        XCTAssertEqual(byOrder.map(\.pick.key), [kettle.key])
        XCTAssertEqual(byOrder.map(\.id), [first])
        XCTAssertEqual(byOrder.map(\.order.order), ["402-0000000-0000001"])
        // A package in Peek already gives nothing: the next one does.
        let inPeek = list(inPeek: ["TBA312345678901"])
        XCTAssertEqual(ShopReading.numbering(inPeek, kept: [ShopReading.orderKey("402-0000000-0000001"): first]).map(\.pick.key), [filters.key])
        // By the package's own line, once each.
        XCTAssertEqual(ShopReading.numbering(all, kept: [filters.key: second, kettle.key: second]).map(\.pick.key), [kettle.key])
        // A package not shipped yet has no number to give.
        XCTAssertTrue(ShopReading.numbering(all, kept: [lamp.key: second]).isEmpty)
        XCTAssertTrue(ShopReading.numbering(all, kept: [:]).isEmpty)
    }

    /// A read adds by itself the lines on their way or not shipped yet that the reader was never shown: not the
    /// delivered kettle, a package in Peek already, nor the e-book with nothing to track; not a line the reader was
    /// shown, nor the packages of an order whose own line was shown before it shipped.
    func testAReadAddsByItselfTheLinesOnTheirWayTheReaderWasNeverShown() {
        let all = list()
        let (filters, lamp) = (all.onTheWay[0].picks[1], all.onTheWay[1].picks[0])
        let automatic = ShopReading.automatic(all, seen: [])
        XCTAssertEqual(automatic.map(\.pick.key), [filters.key, lamp.key])
        XCTAssertEqual(automatic.map(\.order.order), ["402-0000000-0000001", "402-0000000-0000002"])
        XCTAssertEqual(ShopReading.automatic(list(inPeek: ["1Z999AA10123456784"]), seen: []).map(\.pick.key), [lamp.key])
        XCTAssertEqual(ShopReading.automatic(all, seen: [filters.key]).map(\.pick.key), [lamp.key])
        XCTAssertEqual(ShopReading.automatic(all, seen: [ShopReading.orderKey("402-0000000-0000002")]).map(\.pick.key),
                       [filters.key])
        XCTAssertTrue(ShopReading.automatic(all, seen: [filters.key, lamp.key]).isEmpty)
    }

    // MARK: - Parcels Peek follows, and share links

    /// A line added as a parcel Peek follows without the phone needs no Track page: it shows in Peek as the orders page
    /// says. One the phone follows has its page opened, to move it on.
    func testALineAddedAsAParcelPeekFollowsOpensNoTrackPage() {
        let boxes = ShopReading.trackPages(orders)
        let (kettle, filters) = (boxes[0].key, boxes[1].key)
        let byServer = UUID()
        let byPhone = UUID()
        let added = [kettle: ShopImport(parcel: byServer), filters: ShopImport(parcel: byPhone), boxes[2].key: ShopImport(order: UUID())]
        let settled = ShopReading.settled(added, followed: [byPhone])
        XCTAssertEqual(settled, [kettle])
        XCTAssertEqual(ShopReading.trackPages(orders, settled: settled).map(\.shipment), ["SynthShip02", "SynthShip03"])

        let unread = readings(Self.amazonDelivered, Self.upsOutForDelivery, Self.notShipped).filter { $0.key != kettle }
        let list = ShopReading.pickList(orders, readings: unread, inPeek: [], shop: "Amazon", added: added)
        let line = list.picks.first { $0.key == kettle }
        XCTAssertEqual(line?.kind, .inPeek)
        XCTAssertEqual(line?.status, "Livré le 9 décembre")
        XCTAssertNil(line?.number)
    }

    /// A package still to come, shipped or not, that only the phone could follow, the shop's own delivery or one without a
    /// number, and not added yet, is asked for its share link; with one, it is on its way, and gives an order kept its
    /// parcel.
    func testAShareLinkIsAskedForAPackageOnlyThePhoneCouldFollow() throws {
        let parcel = { (json: String) in ShopReaderAnswer.of(json)!.parcel! }
        let onItsWay = parcel(Self.amazonDelivered.replacingOccurrences(of: #""stage":"delivered","text""#, with: #""stage":"in_transit","text""#))
        let key = ShopReading.trackPages(orders)[0].key
        XCTAssertTrue(ShopReading.shares(onItsWay, key: key, shop: "Amazon", inPeek: [], added: [:]))
        XCTAssertFalse(ShopReading.shares(onItsWay, key: key, shop: "Amazon", inPeek: ["TBA312345678901"], added: [:]))
        XCTAssertFalse(ShopReading.shares(onItsWay, key: key, shop: "Amazon", inPeek: [], added: [key: ShopImport(parcel: UUID())]))
        XCTAssertTrue(ShopReading.shares(onItsWay, key: key, shop: "Amazon", inPeek: [], added: [key: ShopImport(order: UUID())]))
        XCTAssertFalse(ShopReading.shares(parcel(Self.amazonDelivered), key: key, shop: "Amazon", inPeek: [], added: [:]))
        XCTAssertFalse(ShopReading.shares(parcel(Self.upsOutForDelivery), key: key, shop: "Amazon", inPeek: [], added: [:]))
        XCTAssertTrue(ShopReading.shares(parcel(Self.notShipped), key: key, shop: "Amazon", inPeek: [], added: [:]))
        let returned = parcel(Self.amazonDelivered.replacingOccurrences(of: #""stage":"delivered""#, with: #""stage":"returned""#))
        XCTAssertFalse(ShopReading.shares(returned, key: key, shop: "Amazon", inPeek: [], added: [:]))
        let shipped = parcel(Self.notShipped.replacingOccurrences(of: #""stage":"registered""#, with: #""stage":"in_transit""#))
        XCTAssertTrue(ShopReading.shares(shipped, key: key, shop: "Amazon", inPeek: [], added: [:]))

        XCTAssertNil(ShopReading.sharedLink(nil))
        XCTAssertNil(ShopReading.sharedLink("null"))
        XCTAssertEqual(ShopReading.sharedLink(#"{"link":null}"#), .some(nil))
        XCTAssertEqual(ShopReading.sharedLink(#"{"link":"https://amzn.eu/d/synthLink"}"#), .some("https://amzn.eu/d/synthLink"))

        let script = ShopReading.shareScript(source: "(function(){})", rules: "{}", site: "amazon.fr")
        XCTAssertTrue(script.contains(#",{share:true}))"#) && script.contains(#""amazon.fr""#))

        let lamp = ShopReading.trackPages(orders)[2].key
        let shippedReadings = readings(Self.amazonDelivered, Self.upsOutForDelivery,
                                       Self.notShipped.replacingOccurrences(of: #""stage":"registered""#, with: #""stage":"in_transit""#))
        let without = ShopReading.pickList(orders, readings: shippedReadings, inPeek: [], shop: "Amazon")
        XCTAssertEqual(without.picks.first { $0.key == lamp }?.kind, .notShipped)
        let with = ShopReading.pickList(orders, readings: shippedReadings, inPeek: [], shop: "Amazon", shares: [lamp: "https://amzn.eu/d/synthLink"])
        let line = try XCTUnwrap(with.picks.first { $0.key == lamp })
        XCTAssertEqual(line.kind, .onTheWay)
        XCTAssertEqual(line.share, "https://amzn.eu/d/synthLink")
        let kept = UUID()
        XCTAssertEqual(ShopReading.numbering(with, kept: [ShopReading.orderKey("402-0000000-0000002"): kept]).map(\.pick.key), [lamp])
    }

    /// An order the account keeps under the shop's number for it, from an assistant or another device, is numbered by
    /// its package as one this device kept is: by its number in letters and digits, from that shop or none, still out.
    func testAnOrderKeptElsewhereUnderTheShopsNumberIsNumberedByItsPackage() throws {
        let lamp = ShopReading.trackPages(orders)[2].key
        let shippedReadings = readings(Self.amazonDelivered, Self.upsOutForDelivery,
                                       Self.notShipped.replacingOccurrences(of: #""stage":"registered""#, with: #""stage":"in_transit""#))
        let list = ShopReading.pickList(orders, readings: shippedReadings, inPeek: [], shop: "Amazon", shares: [lamp: "https://amzn.eu/d/synthLink"])
        let id = UUID(uuidString: "00000000-0000-4000-8000-0000000000c1")!
        func order(_ number: String?, shop: String? = "Amazon", archived: Bool = false) -> ParcelOrder {
            ParcelOrder(id: id, label: "Lampe et bougies", createdAt: "2026-12-12T10:00:00Z", fromShop: shop.map { FromShop(name: $0) },
                        shopOrder: number, archivedAt: archived ? "2026-12-13T10:00:00Z" : nil)
        }
        let key = ShopReading.orderKey("402-0000000-0000002")
        XCTAssertEqual(ShopReading.keptByNumber(list, waiting: [order("402 0000000 0000002")], shop: "Amazon"), [key: id])
        XCTAssertEqual(ShopReading.keptByNumber(list, waiting: [order("402-0000000-0000002", shop: nil)], shop: "Amazon"), [key: id])
        XCTAssertEqual(ShopReading.numbering(list, kept: ShopReading.keptByNumber(list, waiting: [order("40200000000000002")], shop: "Amazon"))
            .map(\.pick.key), [lamp])
        XCTAssertEqual(ShopReading.keptByNumber(list, waiting: [order("402-0000000-0000002", shop: "Temu")], shop: "Amazon"), [:])
        XCTAssertEqual(ShopReading.keptByNumber(list, waiting: [order("402-0000000-0000002", archived: true)], shop: "Amazon"), [:])
        XCTAssertEqual(ShopReading.keptByNumber(list, waiting: [order(nil), order("402-0000000-0000003")], shop: "Amazon"), [:])
    }

    /// A parcel added by Amazon's share link that the share page says an outside carrier has, with no number yet, takes
    /// it: a read opens its Track page again, and gives the server the number it shows.
    func testAParcelAddedByItsShareLinkTakesTheOutsideCarriersNumber() throws {
        let id = UUID(uuidString: "00000000-0000-4000-8000-0000000000a1")!
        func parcel(_ data: CarrierData, carrier: CarrierID = .amazonOrder, shop: ParcelShop? = ParcelShop(site: "amazon.fr")) -> Parcel {
            var parcel = Parcel(id: id, trackingNumber: "SYNTHSHARETOKEN0000000000000001", label: "Lampe", carrier: carrier,
                                createdAt: "2026-12-12T10:00:00Z", syncStatus: .ok, notificationsMuted: false)
            parcel.shop = shop
            parcel.carrierData = data
            return parcel
        }
        let laPoste = CarrierData(deliveryCarrier: .laPoste)
        let waits = parcel(laPoste)
        XCTAssertTrue(waits.takesShopNumber)
        var numbered = laPoste
        numbered.deliveryTrackingNumber = "6A00000000014"
        XCTAssertFalse(parcel(numbered).takesShopNumber)
        var handedOver = laPoste
        handedOver.originalCarrier = .amazonOrder
        XCTAssertFalse(parcel(handedOver).takesShopNumber)
        XCTAssertFalse(parcel(laPoste, shop: nil).takesShopNumber)
        XCTAssertFalse(parcel(laPoste, carrier: .laPoste).takesShopNumber)

        let lamp = ShopReading.trackPages(orders)[2].key
        let other = UUID(uuidString: "00000000-0000-4000-8000-0000000000a2")!
        var otherParcel = parcel(CarrierData())
        otherParcel.id = other
        let added = [lamp: ShopImport(parcel: id), "x/": ShopImport(order: other)]
        XCTAssertEqual(ShopReading.numberWaits(added, parcels: [waits, otherParcel]), [lamp: id])
        // Its Track page is read again though Peek follows it without the phone.
        XCTAssertTrue(ShopReading.settled(added, followed: []).contains(lamp))

        let readAt = Date(timeIntervalSince1970: 1_797_325_200)
        let shipped = Self.notShipped.replacingOccurrences(of: #""stage":"registered""#, with: #""stage":"in_transit""#)
            .replacingOccurrences(of: #""number":null,"carrier":null"#, with: #""number":"6A 0000 0000 014","carrier":"Colissimo""#)
        let pick = try XCTUnwrap(ShopReading.pickList(orders, readings: readings(Self.amazonDelivered, Self.upsOutForDelivery, shipped),
                                                      inPeek: [], shop: "Amazon", added: added).picks.first { $0.key == lamp })
        XCTAssertEqual(pick.kind, .inPeek)
        let request = try XCTUnwrap(ShopReading.numberRequest(pick.number, pick: pick, site: "amazon.fr", rulesVersion: "2026-12-13.2", readAt: readAt))
        XCTAssertEqual(request.number, "6A00000000014")
        XCTAssertEqual(request.status?.stage, .inTransit)
        XCTAssertEqual(ShopReading.numberRequest("cp 1234-5678 fr", pick: nil, site: "amazon.fr", rulesVersion: "2026-12-13.2", readAt: readAt),
                       ShopReadingRequest(site: "amazon.fr", rulesVersion: "2026-12-13.2", readAt: ISO8601DateFormatter().string(from: readAt),
                                          number: "CP12345678FR"))
        XCTAssertNil(ShopReading.numberRequest(nil, pick: nil, site: "amazon.fr", rulesVersion: "2026-12-13.2", readAt: readAt))
        XCTAssertNil(ShopReading.numberRequest("AB1", pick: nil, site: "amazon.fr", rulesVersion: "2026-12-13.2", readAt: readAt))
    }

    /// A parcel added by Amazon's share link that is still to come has its Track page read again, whoever delivers it:
    /// the share page says little of a package Amazon delivers itself, so the server is sent the updates the Track page
    /// shows, and Amazon's own number until the server lists it; one delivered, returned or archived isn't read again.
    func testAParcelAddedByItsShareLinkStillToComeSendsWhatItsTrackPageSaid() throws {
        let id = UUID(uuidString: "00000000-0000-4000-8000-0000000000b1")!
        func parcel(_ data: CarrierData, carrier: CarrierID = .amazonOrder, stage: TrackingStage = .inTransit) -> Parcel {
            var parcel = Parcel(id: id, trackingNumber: "SYNTHSHARETOKEN0000000000000002", label: "Lampe", carrier: carrier,
                                createdAt: "2026-12-12T10:00:00Z", syncStatus: .ok, notificationsMuted: false)
            parcel.shop = ParcelShop(site: "amazon.fr")
            parcel.carrierData = data
            parcel.trackingEvents = [TrackingEvent(id: UUID(), packageID: id, stage: stage, description: "", occurredAt: "2026-12-14T10:00:00Z")]
            return parcel
        }
        let byAmazon = parcel(CarrierData(deliveryCarrier: .amazonLogistics))
        XCTAssertTrue(byAmazon.readsShopPage)
        XCTAssertTrue(byAmazon.takesShopNumber)
        XCTAssertTrue(parcel(CarrierData()).takesShopNumber)
        XCTAssertFalse(parcel(CarrierData(deliveryCarrier: .amazonLogistics, deliveryTrackingNumber: "FR9999999980")).takesShopNumber)
        XCTAssertTrue(parcel(CarrierData()).readsShopPage)
        XCTAssertTrue(parcel(CarrierData(deliveryCarrier: .laPoste)).readsShopPage)
        XCTAssertFalse(parcel(CarrierData(), stage: .delivered).readsShopPage)
        XCTAssertFalse(parcel(CarrierData(), stage: .returned).readsShopPage)
        var archived = parcel(CarrierData())
        archived.archivedAt = "2026-12-15T08:00:00Z"
        XCTAssertFalse(archived.readsShopPage)
        var shopless = parcel(CarrierData())
        shopless.shop = nil
        XCTAssertFalse(shopless.readsShopPage)
        XCTAssertFalse(parcel(CarrierData(), carrier: .amazonLogistics).readsShopPage)

        let lamp = ShopReading.trackPages(orders)[2].key
        let other = UUID(uuidString: "00000000-0000-4000-8000-0000000000b2")!
        var delivered = parcel(CarrierData(), stage: .delivered)
        delivered.id = other
        let added = [lamp: ShopImport(parcel: id), "x/": ShopImport(parcel: other)]
        let reads = ShopReading.pageReads(added, parcels: [byAmazon, delivered])
        XCTAssertEqual(reads, [lamp: id])
        XCTAssertEqual(ShopReading.numberWaits(added, parcels: [byAmazon, delivered]), [lamp: id])
        // Its Track page is one more a read opens: two before, three now.
        XCTAssertEqual(ShopReading.trackPages(orders, settled: ShopReading.settled(added, followed: [])).count, 2)
        XCTAssertEqual(ShopReading.trackPages(orders, settled: ShopReading.settled(added, followed: []).subtracting(reads.keys)).count, 3)

        let readAt = Date(timeIntervalSince1970: 1_797_325_200)
        let onItsWay = Self.notShipped.replacingOccurrences(of: #""stage":"registered""#, with: #""stage":"in_transit""#)
            .replacingOccurrences(of: #""number":null,"carrier":null"#, with: #""number":null,"carrier":"Amazon""#)
            .replacingOccurrences(of: #""updates":[]"#, with: #""updates":[{"at":"2026-12-14T18:40:00+01:00","text":"Colis arrivé au centre de tri","place":"Exempleville"},{"at":"2026-12-14T09:05:00+01:00","text":"Colis expédié","place":null,"stage":"in_transit"}]"#)
        let pick = try XCTUnwrap(ShopReading.pickList(orders, readings: readings(Self.amazonDelivered, Self.upsOutForDelivery, onItsWay),
                                                      inPeek: [], shop: "Amazon", added: added).picks.first { $0.key == lamp })
        XCTAssertTrue(pick.byShop)
        let request = try XCTUnwrap(ShopReading.numberRequest(pick.number, pick: pick, site: "amazon.fr", rulesVersion: "2026-12-13.2",
                                                              readAt: readAt, waits: false))
        XCTAssertNil(request.number)
        XCTAssertEqual(request.updates?.map(\.text), ["Colis arrivé au centre de tri", "Colis expédié"])
        XCTAssertEqual(request.status?.stage, .inTransit)
        // Amazon's own number goes with them while the parcel takes one.
        XCTAssertEqual(try XCTUnwrap(ShopReading.numberRequest("TBA312345678901", pick: pick, site: "amazon.fr", rulesVersion: "2026-12-13.2",
                                                               readAt: readAt)).number, "TBA312345678901")
        // A page with no update, and no number to give, sends nothing.
        let quiet = try XCTUnwrap(ShopReading.pickList(orders, readings: readings(Self.amazonDelivered, Self.upsOutForDelivery, Self.notShipped),
                                                       inPeek: [], shop: "Amazon", added: added).picks.first { $0.key == lamp })
        XCTAssertNil(ShopReading.numberRequest(nil, pick: quiet, site: "amazon.fr", rulesVersion: "2026-12-13.2", readAt: readAt, waits: false))
    }

    func testWhatALineBecameAndTheLinesShownAreKeptByAccountAndSite() throws {
        let suite = "ShopReadingTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let one = UUID(uuidString: "00000000-0000-4000-8000-000000000001")!
        let two = UUID(uuidString: "00000000-0000-4000-8000-000000000002")!
        let imports = ShopImports(defaults: defaults)
        let (parcel, order) = (UUID(), UUID())
        imports.parcel(one, site: "amazon.fr", key: "a/b/0", id: parcel)
        imports.order(one, site: "amazon.fr", key: "c/", id: order)
        imports.order(one, site: "amazon.de", key: "d/", id: order)
        XCTAssertEqual(ShopImports(defaults: defaults).of(one, site: "amazon.fr"),
                       ["a/b/0": ShopImport(parcel: parcel), "c/": ShopImport(order: order)])
        XCTAssertEqual(imports.of(one, site: "amazon.de"), ["d/": ShopImport(order: order)])
        XCTAssertEqual(imports.of(two, site: "amazon.fr"), [:])
        // An order numbered since is the parcel now.
        imports.parcel(one, site: "amazon.fr", key: "c/", id: parcel)
        XCTAssertEqual(imports.of(one, site: "amazon.fr")["c/"], ShopImport(parcel: parcel))

        imports.saw(one, site: "amazon.fr", keys: ["a/b/0", "c/"])
        imports.saw(one, site: "amazon.fr", keys: ["c/", "e/f/0", "e/f/0"])
        imports.saw(one, site: "amazon.de", keys: ["d/"])
        XCTAssertEqual(ShopImports(defaults: defaults).seen(one, site: "amazon.fr"), ["a/b/0", "c/", "e/f/0"])
        XCTAssertEqual(imports.seen(one, site: "amazon.de"), ["d/"])
        XCTAssertEqual(imports.seen(two, site: "amazon.fr"), [])
        // The latest 500 of a site are kept.
        imports.saw(two, site: "amazon.fr", keys: (1...510).map { "\($0)/" })
        let kept = imports.seen(two, site: "amazon.fr")
        XCTAssertEqual(kept.count, ShopImports.mostSeen)
        XCTAssertFalse(kept.contains("10/"))
        XCTAssertTrue(kept.contains("11/") && kept.contains("510/"))
        // What can't be read is nothing.
        defaults.set(Data(#"{"amazon.fr":"#.utf8), forKey: ShopImports.seenKey(one))
        defaults.set(Data(#"{"amazon.fr":"#.utf8), forKey: ShopImports.key(one))
        XCTAssertEqual(imports.seen(one, site: "amazon.fr"), [])
        XCTAssertEqual(imports.of(one, site: "amazon.fr"), [:])
    }

    func testWhatAReadDescribedAndFoundIsKeptBySiteUntilItIsForgottenAndMovesWithTheAccount() throws {
        let suite = "ShopReadingTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let one = UUID(uuidString: "00000000-0000-4000-8000-000000000001")!
        let two = UUID(uuidString: "00000000-0000-4000-8000-000000000002")!
        let imports = ShopImports(defaults: defaults)
        imports.describe(one, site: "amazon.fr", key: "a/b/0")
        imports.describe(one, site: "amazon.fr", key: "a/b/0")
        imports.describe(one, site: "amazon.de", key: "c/")
        XCTAssertEqual(ShopImports(defaults: defaults).described(one, site: "amazon.fr"), ["a/b/0"])
        XCTAssertEqual(imports.described(two, site: "amazon.fr"), [])

        let answer = try XCTUnwrap(ShopReaderAnswer.of(Self.ordersJSON))
        let found = ShopReadKept(readAt: Date(timeIntervalSince1970: 1_797_000_000), orders: try XCTUnwrap(answer.orders),
                                 readings: ["402-0000000-0000001/SynthShip01/0": try XCTUnwrap(read.values.first)],
                                 shares: ["402-0000000-0000002/SynthShip03/0": "https://www.amazon.fr/progress-tracker/package/share/synth"])
        imports.keep(one, site: "amazon.fr", found)
        XCTAssertEqual(ShopImports(defaults: defaults).kept(one, site: "amazon.fr"), found)
        XCTAssertNil(imports.kept(one, site: "amazon.de"))
        XCTAssertNil(imports.kept(two, site: "amazon.fr"))

        // A guest's join the account's, the account's own kept where both have one.
        let mine = ShopReadKept(readAt: Date(timeIntervalSince1970: 1_797_100_000), orders: [], readings: [:])
        imports.keep(two, site: "amazon.fr", mine)
        imports.keep(one, site: "amazon.it", found)
        imports.move(from: one, to: two)
        XCTAssertEqual(imports.kept(two, site: "amazon.fr"), mine)
        XCTAssertEqual(imports.kept(two, site: "amazon.it"), found)
        XCTAssertEqual(imports.described(two, site: "amazon.fr"), ["a/b/0"])
        XCTAssertEqual(imports.described(two, site: "amazon.de"), ["c/"])
        XCTAssertNil(imports.kept(one, site: "amazon.it"))
        XCTAssertEqual(imports.described(one, site: "amazon.fr"), [])

        // Disconnecting a site forgets what its last read found, not what was described.
        imports.forget(two, site: "amazon.fr")
        XCTAssertNil(imports.kept(two, site: "amazon.fr"))
        XCTAssertEqual(imports.kept(two, site: "amazon.it"), found)
        XCTAssertEqual(imports.described(two, site: "amazon.fr"), ["a/b/0"])
        // What can't be read is nothing.
        defaults.set(Data(#"{"amazon.fr":"#.utf8), forKey: ShopImports.keptKey(two))
        XCTAssertNil(imports.kept(two, site: "amazon.it"))
    }

    // MARK: - What goes to Peek

    private func parcel(_ label: String, number: String = "TBA312345678901", note: String? = nil,
                        shop: FromShop? = nil) -> Parcel {
        var parcel = Parcel(id: UUID(), trackingNumber: number, label: label, carrier: .amazonOrder,
                            createdAt: "2026-12-08T10:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.note = note
        parcel.fromShop = shop
        return parcel
    }

    /// A parcel found in Peek keeps the name and note its reader gave it: the shop is named where none is, and the items'
    /// long titles stay out of the note.
    func testAParcelInPeekIsGivenItsShopWhereItHasNoneAndKeepsItsNote() {
        XCTAssertEqual(ShopReading.description(parcel("Kettle stuff"), shop: "Amazon"), ShopDescription(shop: "Amazon"))
        XCTAssertEqual(ShopReading.description(parcel("Kettle stuff", note: "For Mum"), shop: " Amazon "), ShopDescription(shop: "Amazon"))
        XCTAssertNil(ShopReading.description(parcel("Kettle stuff", note: "For Mum", shop: FromShop(id: .amazon, name: "Amazon")),
                                             shop: "Amazon"))
        // A parcel named by another shop keeps it.
        XCTAssertNil(ShopReading.description(parcel("Lampe de bureau LED", shop: FromShop(name: "Fnac")), shop: "Amazon"))
    }

    /// Under a parcel's name, the card says the items it holds where the name isn't the one item.
    func testACardSaysTheItemsUnderTheParcelsNameWhereTheNameIsntTheOneItem() {
        XCTAssertNil(ShopReading.detail(["Lampe de bureau LED"], name: "lampe de bureau led"))
        XCTAssertNil(ShopReading.detail([" ", ""], name: "Lamp"))
        XCTAssertEqual(ShopReading.detail(["Lampe de bureau LED"], name: "Desk lamp"), "Lampe de bureau LED")
        XCTAssertEqual(ShopReading.detail(["Filtres à eau, lot de 3", " Détartrant 500 ml "], name: "Filtres à eau, lot de 3"),
                       "Filtres à eau, lot de 3 · Détartrant 500 ml")
    }

    /// A line finds its parcel in Peek by what it became, else by its number, and its order by its own line or its order's.
    func testALineFindsTheParcelAndTheOrderItIsInPeek() throws {
        let list = list(inPeek: ["TBA312345678901"])
        let order = list.onTheWay[0]
        let (kettle, filters) = (order.picks[0], order.picks[1])
        let byNumber = parcel("Kettle", number: "tba 3123 4567 8901")
        let added = parcel("Filters", number: "SOMETHINGELSE1")
        let parcels = [byNumber, added]
        XCTAssertEqual(ShopReading.parcel(kettle, added: [:], parcels: parcels)?.id, byNumber.id)
        XCTAssertEqual(ShopReading.parcel(filters, added: [filters.key: ShopImport(parcel: added.id)], parcels: parcels)?.id, added.id)
        XCTAssertNil(ShopReading.parcel(filters, added: [filters.key: ShopImport(parcel: UUID())], parcels: parcels))
        let lamp = list.onTheWay[1]
        let waiting = ParcelOrder(id: UUID(), label: "Lamp", createdAt: "2026-12-12T10:00:00Z")
        XCTAssertEqual(ShopReading.order(lamp.picks[0], in: lamp, added: [lamp.picks[0].key: ShopImport(order: waiting.id)],
                                         orders: [waiting])?.id, waiting.id)
        XCTAssertEqual(ShopReading.order(filters, in: order, added: [ShopReading.orderKey(order.order): ShopImport(order: waiting.id)],
                                         orders: [waiting])?.id, waiting.id)
        XCTAssertNil(ShopReading.order(filters, in: order, added: [:], orders: [waiting]))
    }

    func testAParcelIsNamedAfterItsFirstItemsFirstWords() throws {
        let order = list().onTheWay[0]
        XCTAssertEqual(ShopReading.label(order.picks[1], in: order, shop: "Amazon", language: "en"), "2 items: Filtres à eau")
        XCTAssertEqual(ShopReading.label(order.picks[0], in: order, shop: "Amazon", language: "en"), "Bouilloire électrique 1,7 L")

        let items = ["Casque audio sans fil à réduction de bruit active, noir, 40 heures d’autonomie"]
        let long = try XCTUnwrap(ShopReading.pickList([ShopReaderOrder(order: "o", items: items)], readings: [:], inPeek: [], shop: "Amazon").orders.first)
        XCTAssertEqual(ShopReading.label(long.picks[0], in: long, shop: "Amazon"), "Casque audio sans fil à réduction de")

        let bare = try XCTUnwrap(ShopReading.pickList([ShopReaderOrder(order: "o", items: [])], readings: [:], inPeek: [], shop: "Amazon").orders.first)
        XCTAssertEqual(ShopReading.label(bare.picks[0], in: bare, shop: "Amazon"), "Amazon")
        let blank = try XCTUnwrap(ShopReading.pickList([ShopReaderOrder(order: "o", items: [" \n "])], readings: [:], inPeek: [], shop: "Amazon").orders.first)
        XCTAssertEqual(ShopReading.label(blank.picks[0], in: blank, shop: "Amazon"), "Amazon")
    }

    /// A package of several items says how many before its first one's name, each item counted once, in the app's
    /// language; one of a single item, or several of the same, just names it.
    func testAPackageOfSeveralItemsSaysHowMany() throws {
        func label(_ items: [String], _ language: String) throws -> String {
            let order = try XCTUnwrap(ShopReading.pickList([ShopReaderOrder(order: "o", items: items)], readings: [:], inPeek: [],
                                                           shop: "Amazon").orders.first)
            return ShopReading.label(order.picks[0], in: order, shop: "Amazon", language: language)
        }
        let items = ["Tapis de yoga - antidérapant 6 mm", "Gourde isotherme", "Bande élastique"]
        XCTAssertEqual(try label(items, "fr"), "3 articles\u{A0}: Tapis de yoga")
        XCTAssertEqual(try label(items, "en"), "3 items: Tapis de yoga")
        XCTAssertEqual(try label(Array(items.prefix(2)), "pl"), "2 produkty: Tapis de yoga")
        XCTAssertEqual(try label(items + ["  ", "gourde ISOTHERME"], "en"), "3 items: Tapis de yoga")
        XCTAssertEqual(try label(["Gourde isotherme", "Gourde isotherme"], "en"), "Gourde isotherme")
        XCTAssertEqual(try label(["Gourde isotherme"], "fr"), "Gourde isotherme")
    }

    /// The name rule both apps share gives each title of shared/shop-import/labels.json its label.
    func testANameFollowsTheSharedRuleOnEveryCase() throws {
        struct Case: Decodable { let title: String; let label: String }
        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        let cases = try JSONDecoder().decode([Case].self, from: Data(contentsOf: root.appendingPathComponent("shared/shop-import/labels.json")))
        XCTAssertFalse(cases.isEmpty)
        for item in cases {
            XCTAssertEqual(ShopReading.label(item.title), item.label, item.title)
        }
    }

    func testTheCarrierIsTheOneTheNumberNamesElseTheOneTheShopNames() {
        XCTAssertEqual(ShopReading.carrier("1Z999AA10123456784", named: "UPS"), .ups)
        // A number no carrier's shape claims is left to the server.
        XCTAssertEqual(ShopReading.carrier("ZZ", named: nil), .unknown)
    }

    func testAParcelFollowedFromThePhoneSendsWhatItsTrackPageSaid() throws {
        let list = list()
        let kettle = list.onTheWay[0].picks[0]
        let readAt = try XCTUnwrap(ISO8601DateFormatter().date(from: "2026-12-13T10:00:00Z"))
        let request = try XCTUnwrap(ShopReading.readingRequest(kettle, site: "amazon.fr", rulesVersion: "2026-12-13.2", readAt: readAt))

        XCTAssertEqual(request.site, "amazon.fr")
        XCTAssertEqual(request.rulesVersion, "2026-12-13.2")
        XCTAssertEqual(request.readAt, "2026-12-13T10:00:00Z")
        XCTAssertEqual(request.status?.code, "DELIVERED")
        XCTAssertEqual(request.status?.stage, .delivered)
        XCTAssertEqual(request.status?.text, "Livré mercredi 9 décembre")
        XCTAssertEqual(request.updates?.map(\.at), ["2026-12-09T14:02:00+01:00", "2026-12-09T07:31:00+01:00"])
        XCTAssertEqual(request.updates?.first?.stage, .delivered)
        XCTAssertEqual(request.updates?.first?.place, "Exempleville")

        let book = try XCTUnwrap(list.delivered.first?.picks.first)
        XCTAssertNil(ShopReading.readingRequest(book, site: "amazon.fr", rulesVersion: "2026-12-13.2", readAt: Date(timeIntervalSince1970: 0)))
    }

    func testTheRulesAreKeptAsSignedForTheReader() throws {
        let rules = #"{"shop":"amazon","read":{"orders":{"nothingToSend":"^D\\d{2}-"}}}"#
        let body = #"{"schema":1,"shops":[\#(ShopTestSigning.shop(rules)),{"name":"no id"},3]}"#
        let served = ShopImportResponseReader.served(Data(body.utf8), trust: ShopTestSigning.trust)
        XCTAssertEqual(served, ["amazon": rules])
        let object = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(try XCTUnwrap(served["amazon"]).utf8)) as? [String: Any])
        let read = try XCTUnwrap(object["read"] as? [String: Any])
        XCTAssertEqual((read["orders"] as? [String: String])?["nothingToSend"], #"^D\d{2}-"#)
        XCTAssertEqual(ShopImportResponseReader.served(Data("not json".utf8)), [:])
    }
}
