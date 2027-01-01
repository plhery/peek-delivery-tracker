import SwiftUI
import XCTest
@testable import PeekDeliveryTracker

final class CarrierCatalogTests: XCTestCase {
    func testDiscoveryIncludesBrowserCandidatesWithoutChangingHTTPRecognition() {
        let http = catalog.recognitionCandidates(for: "000000000103")
        XCTAssertFalse(http.isEmpty)
        XCTAssertFalse(http.contains(.fedex))
        let discovery = catalog.discoveryCandidates(for: "000000000103")
        XCTAssertEqual(Array(discovery.prefix(http.count)), http)
        XCTAssertTrue(discovery.dropFirst(http.count).contains(.fedex))
        XCTAssertTrue(catalog.recognitionCandidates(for: "33879999999999980", browser: true).contains(.dhlEcommerce))
        XCTAssertEqual(catalog.discoveryCandidates(for: "1Z999AA10123456784"), [])
    }
    func testClaimingCarrierNamesOnlyOneOtherCarrierByShapeAndCheckDigit() {
        XCTAssertEqual(catalog.claimingCarrier(for: "JJD000390012345678", besides: .heppner), .dhl)
        XCTAssertNil(catalog.claimingCarrier(for: "JJD000390012345678", besides: .dhl))
        // Several carriers issue eight digits.
        XCTAssertNil(catalog.claimingCarrier(for: "12345678", besides: .dhl))
        // A failed check digit leaves the number to no carrier.
        XCTAssertNil(catalog.claimingCarrier(for: "1Z999AA10123456785", besides: .dhl))
        XCTAssertEqual(catalog.claimingCarrier(for: "1Z999AA10123456784", besides: .dhl), .ups)
    }
    func testMondialRelayLabelBarcodeDetectionAndPublicLink() throws {
        // Published example in Mondial Relay's label specification, not customer data.
        let barcode = "12123999999999999999999987"
        XCTAssertEqual(catalog.detect(barcode).carrier, .mondialRelay)
        XCTAssertEqual(catalog.detect(barcode).confidence, .high)
        XCTAssertEqual(catalog.parse("Mon colis: \(barcode)").trackingNumber, barcode)
        XCTAssertTrue(catalog.requirements(for: .mondialRelay, trackingNumber: barcode).isEmpty)
        for invalid in ["00000000000000000000000000", "12123456780101106623123454", "12123456780101006623123455"] {
            XCTAssertNotEqual(catalog.detect(invalid).carrier, .mondialRelay)
        }
        let parcel = Parcel(id: UUID(), trackingNumber: barcode, label: "Example", carrier: .mondialRelay,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        XCTAssertEqual(try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first).url.absoluteString,
            "https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=121239999999")
    }

    func testCarrierLinkFillsInTheDeliveryPostcodeWherePageReadsIt() throws {
        // Synthetic number and postcodes.
        let base = Parcel(id: UUID(), trackingNumber: "12345678", label: "Example", carrier: .mondialRelay,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        func link(_ change: (inout Parcel) -> Void) throws -> String {
            var parcel = base
            change(&parcel)
            return try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first).url.absoluteString
        }
        let plain = "https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=12345678"
        XCTAssertEqual(try link { $0.dpdPostcode = " 75001 " }, "\(plain)&codePostal=75001")
        XCTAssertEqual(try link { $0.dpdPostcode = "1234 AB" }, "\(plain)&codePostal=1234%20AB")
        XCTAssertEqual(try link { _ in }, plain)
        // Not a postcode the carrier refused.
        XCTAssertEqual(try link { $0.dpdPostcode = "75001"; $0.carrierData = CarrierData(dpdPostcodeVerified: false) }, plain)
        XCTAssertEqual(try link {
            $0.dpdPostcode = "75001"
            $0.carrierData = CarrierData(routing: CarrierDataRouting(postcodeRefused: CarrierPostcodeRefused(carrier: .mondialRelay)))
        }, plain)
        // Not under another number.
        XCTAssertEqual(try link { $0.dpdPostcode = "75001"; $0.carrierData = CarrierData(activeTrackingNumber: "87654321") },
            plain.replacingOccurrences(of: "12345678", with: "87654321"))
        // A page that reads no postcode gets none.
        var swiss = Parcel(id: UUID(), trackingNumber: "RA999999987CH", label: "Example", carrier: .swissPost,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        swiss.dpdPostcode = "8000"
        XCTAssertFalse(try XCTUnwrap(catalog.trackingLinks(for: swiss, language: .en).first).url.absoluteString.contains("8000"))
    }

    func testColisPriveLinkTakesThePostcodeAsItsPageWritesIt() throws {
        // Synthetic number and postcodes.
        var parcel = Parcel(id: UUID(), trackingNumber: "AB0000000001", label: "Example", carrier: .colisPrive,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        func page(_ postcode: String = "") -> String {
            "https://www.colisprive.com/moncolis/pages/DetailColis.aspx?numColis=AB0000000001\(postcode)&lang=fr"
        }
        for (typed, sent) in [
            ("75001", "75001"), (" 75 001 ", "75001"), ("BE 1000", "B1000"), ("B-1000", "B1000"), ("be1000", "B1000"),
            ("1000", "1000"), ("LU 1234", "L1234"), ("L-1234", "L1234"),
        ] {
            parcel.dpdPostcode = typed
            XCTAssertEqual(CarrierCatalog.colisPrivePostcode(typed), sent, typed)
            XCTAssertEqual(try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first).url.absoluteString, page(sent), typed)
        }
        // One its page doesn't take is left out.
        for typed in ["1234 AB", "CH 8000", "FR 75001", "99001"] {
            parcel.dpdPostcode = typed
            XCTAssertNil(CarrierCatalog.colisPrivePostcode(typed), typed)
            XCTAssertEqual(try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first).url.absoluteString, page(), typed)
        }
    }

    func testACarriersOwnLinkHoldsTheDeliveryPostcode() {
        // Synthetic numbers and postcodes.
        for (link, carrier, postcode) in [
            ("https://parcel.trunkrs.nl/400000001/1234AB", CarrierID.trunkrs, "1234AB"),
            ("https://parcel.trunkrs.nl/400000001/1234%20ab/", .trunkrs, "1234 AB"),
            ("https://www.gls-info.nl/tracking?parcelNo=40718253649&zipCode=1234AB", .glsNl, "1234AB"),
            ("https://www.gls-info.nl/tracking?trackid=40718253649&zipcode=1234+ab", .glsNl, "1234 AB"),
            ("https://www.packs.nl/tracktrace?zendingnr=40283715&postcode=1234AB", .packs, "1234AB"),
        ] {
            let match = catalog.parse(link)
            XCTAssertEqual(match.carrier, carrier, link)
            XCTAssertEqual(match.postcode, postcode, link)
        }
        // Only where the carrier's link writes it, and only a postcode.
        for text in [
            "https://parcel.trunkrs.nl/400000001",
            "https://parcel.trunkrs.nl/400000001/track",
            "https://www.gls-info.nl/tracking?parcelNo=40718253649&ref=1234AB",
            "https://www.gls-info.nl/tracking?parcelNo=40718253649 1234AB",
            "https://example.com/tracking?parcelNo=40718253649&zipCode=1234AB",
            "GLS 40718253649, 1234AB",
        ] {
            XCTAssertNil(catalog.parse(text).postcode, text)
        }
    }

    func testInPostUKNumbersOpenInPostUK() throws {
        func link(_ number: String) throws -> String {
            let parcel = Parcel(id: UUID(), trackingNumber: number, label: "Example", carrier: .inpost,
                createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
            return try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .en).first).url.absoluteString
        }
        for number in ["JJD0002233564270287", "JD0002123456789012", "8YDR098765432", "00ABC0000001A001"] {
            XCTAssertEqual(try link(number), "https://inpost.co.uk/tracking/result?parcel_code=\(number)")
        }
        XCTAssertTrue(try link("649999999999999999999980").hasPrefix("https://inpost.pl/en/find-parcel"))
    }

    func testTrackYourParcelNumbersOpenItsForm() throws {
        func link(_ number: String) throws -> String {
            let parcel = Parcel(id: UUID(), trackingNumber: number, label: "Example", carrier: .maerskEcommerce,
                createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
            return try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .en).first).url.absoluteString
        }
        XCTAssertEqual(try link("TYPTESA00000001"), "https://www.trackyourparcel.eu/")
        XCTAssertTrue(try link("1MTESTAAA0000000001").contains("maersk.com"))
    }

    func testJTThailandNumbersOpenItsOwnPage() throws {
        func link(_ number: String) throws -> String {
            let parcel = Parcel(id: UUID(), trackingNumber: number, label: "Example", carrier: .jAndT,
                createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
            return try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .en).first).url.absoluteString
        }
        XCTAssertEqual(try link("JTTH000000000001"), "https://www.jtexpress.co.th/service/track?waybillNo=JTTH000000000001")
        XCTAssertTrue(try link("JT0000000000001").hasPrefix("https://www.jtexpress.ph/"))
    }

    func testCourierGuyProductTrackingLinks() throws {
        for (number, native) in [("LD000001", "LD-000001"), ("DD000001", "DD-000001")] {
            let parcel = Parcel(id: UUID(), trackingNumber: number, label: "Example", carrier: .theCourierGuy,
                createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
            let link = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .en).first)
            let query = URLComponents(url: link.url, resolvingAgainstBaseURL: false)?.queryItems
            XCTAssertEqual(query?.first(where: { $0.name == "ref" })?.value, native)
        }
    }

    func testLinksUseTheNumberEachCarriersPageFinds() throws {
        func link(_ carrier: CarrierID, _ number: String) throws -> String {
            let parcel = Parcel(id: UUID(), trackingNumber: number, label: "Example", carrier: carrier,
                createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
            return try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .en).first).url.absoluteString
        }
        XCTAssertEqual(try link(.cdl, "1234567890"), "https://apps.cdldelivers.com/Tracking-Page/track?id=123456789-0")
        XCTAssertEqual(try link(.orian, "1234567890"),
                       "https://tracking-ecom.orian.com/CargoTracking/public-tracking/search?searchKey=123456789-0")
        XCTAssertEqual(try link(.gofoFr, "PK12345678901234567890"),
                       "https://www.gofo.com/fr/en/tracking-results/?id=PK-1234567890123456789-0")
        XCTAssertEqual(try link(.ecoscooting, "ESP28001123400000000001"),
                       "https://ecoscooting.com/tracking/CNESP28001123400000000001")
        for (number, waybill) in [("JDVA99999999901-1-1-", "JDVA99999999901"), ("JDV999999999901212", "JDV999999999901"),
                                  ("JDV99999999990121", "JDV99999999990121")] {
            XCTAssertEqual(try link(.jdLogistics, number), "https://www.jingdonglogistics.com/Tracking?waybillCodes=\(waybill)")
        }
        XCTAssertEqual(try link(.forzaDelivery, "FD999999811"), "https://rastreo.forzadelivery.com/FD99999981")
        XCTAssertEqual(try link(.forzaDelivery, "FD999999812"), "https://rastreo.forzadelivery.com/FD999999812")
        XCTAssertEqual(try link(.ninjaVan, "NVSGABCD12345678"), "https://www.ninjavan.co/en-sg/tracking?id=NVSGABCD12345678")
        XCTAssertEqual(try link(.ninjaVan, "NJVTT12345678901"), "https://www.ninjaxpress.co/en-id/tracking?id=NJVTT12345678901")
        XCTAssertEqual(try link(.ninjaVan, "NVMYSTAMP123456789"), "https://www.ninjavan.co/en-my/tracking?id=NVMYSTAMP123456789")
        // Synthetic numbers, as they are kept and as the page finds them.
        for (carrier, kept, printed) in [
            (CarrierID.aqxLogistics, "HF0000000F", "HF-0000000F"),
            (.bjsHomeDelivery, "B00000000001", "B0000000-0001"),
            (.e24metroCa, "0A0B0C0D0E0F01", "0A0B0C-0D0E0F01"),
            (.energiaTk, "00000000001R", "0000-0000001R"),
            (.globalExpressTz, "GEL2026000001", "GEL-2026-000001"),
            (.gtlGoto, "TKGTL0000000000A", "TKGTL-0000000000A"),
            (.intexPaketdienst, "00000001", "0000000-1"),
            (.joomLogistics, "EL0002601010001", "EL000-260101-0001"),
            (.mbeEs, "ES00000L00000000T1", "ES0000-0L-00000000T1"),
            (.mbeHr, "HR00000L00000000T1", "HR0000-0L-00000000T1"),
            (.mbeIt, "IT00000L00000000T1", "IT0000-0L-00000000T1"),
            (.moova, "0A0B0C0D00004000800000000000000F", "0a0b0c0d-0000-4000-8000-00000000000f"),
            (.olvaCourier, "ALIOLVA00000001", "ALI-OLVA00000001"),
            (.ponyExpress, "0000000001", "00-0000-0001"),
            (.ponyExpress, "RU260101000001", "RU260101-000001"),
            (.sapxExpress, "TKP010000000A", "TKP01-0000000A"),
            (.tasCourier, "V0000001", "V-0000001"),
            (.dexPk, "PKDEX000000001", "references=PK-DEX000000001"),
            (.eurodis, "0000000000001", "https://eurodis.com/track-trace"),
            (.khazenly, "KHABC0001", "KH-ABC-0001"),
            (.maerskEcommerce, "TYPABCD00000001", "https://www.trackyourparcel.eu/"),
            (.mhi, "MHI000P000000001", "MHI-000-P000000001"),
            (.noest, "ABC00000000001", "ABC-000-00000001"),
            (.ozonLogistics, "0000000000001", "00000000-0000-1"),
            (.paperfly, "0101260001A1B1", "010126-0001-A1-B1"),
            (.paxel, "EM0000000001202601011AAAAAA", "EM.0000000001-20260101-1-AAAAAA"),
            (.senpex, "ABC0001", "/t2/abc0001"),
            (.sway, "C000000000000000000A", "/c000000000000000000a"),
            (.tforceFreight, "2205123456782", "proNumbers=123456782"),
            (.tnt, "GE000000001WW", "cons=000000001"),
            (.upaya, "ABCDEF00010000001", "ABCDEF0001-0000001"),
            (.yandexDelivery, "LO000000001", "LO-000000001"),
            (.zrExpress, "000000000001ZR", "00-0000000001-ZR"),
        ] {
            XCTAssertTrue(try link(carrier, kept).contains(printed), printed)
        }
        // Another page that opens on its form takes no number.
        XCTAssertEqual(try link(.eurodis, "0000000000001"), "https://eurodis.com/track-trace")
        // Another shape of the carrier's stays as it is.
        XCTAssertTrue(try link(.energiaTk, "0000001").hasSuffix("#0000001"))
        let brt = "https://vas.brt.it/vas/sped_det_show.hsm?referer=sped_numspe_par.htm"
        for number in ["000000000001", "BRT000000000001"] {
            XCTAssertEqual(try link(.brt, number), "\(brt)&Nspediz=000000000001&RicercaNumeroSpedizione=Ricerca&lang=en")
        }
        XCTAssertEqual(try link(.brt, "000000000000001"), "\(brt)&ChiSono=000000000000001&RicercaChiSono=Ricerca&lang=en")
        XCTAssertTrue(try link(.brt, "99000000000002").contains("brtCode=99000000000002"))
        XCTAssertEqual(try link(.correoArgentino, "CP000000005AR"), "https://www.correoargentino.com.ar/formularios/ondnc")
        XCTAssertEqual(try link(.correoArgentino, "RR000000005CN"),
                       "https://www.correoargentino.com.ar/formularios/oidn?id=RR000000005CN")
        XCTAssertEqual(try link(.yanwen, "UK000000005YP"),
                       "https://track.yw56.com.cn/en/querydel?nums=UK000000005YP&cyp=7cbe10bb0451c723ffac72e72cb79aa2")
    }

    func testFindsANumberOnlyTheCatalogKnowsInAShippingMessage() {
        let parsed = catalog.parse("Your order has shipped. Follow CDL12345678901 to see where it is.")
        XCTAssertEqual(parsed.trackingNumber, "CDL12345678901")
        XCTAssertEqual(parsed.carrier, .cdl)
        XCTAssertEqual(parsed.source, .text)
    }

    func testLinksFollowWorkingUniversalAndReturnToDirectOnRecovery() throws {
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST1234", label: "Test", carrier: .dhl,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        let providers = [
            ("17TRACK", "https://t.17track.net/fr#nums=TEST1234"),
            ("Ship24", "https://www.ship24.com/tracking?p=TEST1234"),
            ("UPU", "https://globaltracktrace.ptc.post/gtt.web/Search.aspx"),
            ("Postal Ninja", "https://postal.ninja/en/track"),
        ]
        for (provider, expected) in providers {
            parcel.carrierData = CarrierData(trackingProvider: provider)
            let link = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first)
            XCTAssertEqual(link.name, provider)
            XCTAssertEqual(link.url.absoluteString, expected)
        }
        parcel.carrierData = CarrierData(activeTrackingCarrier: .ups)
        parcel.trackingURL = "https://www.dhl.de/old-capability"
        let recovered = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first)
        XCTAssertEqual(recovered.carrier, .ups)
        XCTAssertTrue(recovered.url.absoluteString.contains("ups.com"))
        // The carrier answered the same check: its link stays, whoever supplied the result.
        parcel.trackingURL = nil
        parcel.carrierData = CarrierData(trackingProvider: "Ship24", carrierAnswered: true)
        let answered = catalog.trackingLinks(for: parcel, language: .fr)
        XCTAssertEqual(answered.map(\.carrier), [.dhl])
        XCTAssertFalse(answered[0].url.absoluteString.contains("ship24"))
    }

    func testUniversalUsesLocalNumberAndKeepsOriginLink() throws {
        let parcel = Parcel(id: UUID(), trackingNumber: "ORIGIN1234", label: "Test", carrier: .dhl,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(activeTrackingCarrier: .swissPost, activeTrackingNumber: "LOCAL1234",
                originalCarrier: .dhl, originalTrackingNumber: "ORIGIN1234", trackingProvider: "Ship24"),
            notificationsMuted: false)
        let links = catalog.trackingLinks(for: parcel, language: .fr)
        XCTAssertEqual(links.map(\.name), ["Ship24", "DHL"])
        XCTAssertEqual(links.map(\.role), [.active, .history])
        XCTAssertTrue(links[0].url.absoluteString.contains("LOCAL1234"))
        XCTAssertTrue(links[1].url.absoluteString.contains("ORIGIN1234"))
    }

    // Exercise the bundled rules without inheriting a previously cached live catalog.
    private let catalog = CarrierCatalog(cacheURL: nil)

    func testACarrierHasAWebsiteWithATrackingPageASearchPageOrAHelpPage() throws {
        XCTAssertTrue(catalog.hasWebsite(.swissPost))
        // A carrier with a help page alone has one; a carrier with no page at all has none. Which pages a live carrier
        // has is the scraper catalog's to change.
        let dachser = CarrierID(rawValue: "dachser"), ktd = CarrierID(rawValue: "ktd")
        let pages = try CarrierCatalog.bundled(pages: [
            dachser: [.tracking: nil, .search: nil, .help: "https://help.example/"],
            ktd: [.tracking: nil, .search: nil, .help: nil],
        ])
        XCTAssertNil(pages.info(for: dachser).trackingURLTemplate)
        XCTAssertTrue(pages.hasWebsite(dachser))
        XCTAssertFalse(pages.hasWebsite(ktd))
    }

    func testLinkedGLSParcelKeepsOriginalIdentityAndSwissPostPrimaryLink() throws {
        let parcel = Parcel(
            id: UUID(), trackingNumber: "993412345699999980", label: "Perfume / Surprise",
            carrier: .swissPost, createdAt: "2026-09-10T07:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(originalCarrier: .glsDe, originalTrackingNumber: "12345678901"),
            notificationsMuted: false
        )
        XCTAssertEqual(parcel.displayedCarrier, .glsDe)
        XCTAssertEqual(parcel.activeTrackingCarrier, .swissPost)
        let links = catalog.trackingLinks(for: parcel, language: .fr)
        XCTAssertEqual(links.map(\.carrier), [.swissPost, .glsDe])
        XCTAssertEqual(links.map(\.role), [.active, .history])
        XCTAssertTrue(links[0].url.absoluteString.contains("993412345699999980"))
        XCTAssertTrue(links[1].url.absoluteString.contains("12345678901"))
    }

    func testDHLHandoffUsesSwissPostURLWhileKeepingDHLHistory() {
        let parcel = Parcel(
            id: UUID(), trackingNumber: "LF999999987DE", label: "Garden cable",
            carrier: .dhl, createdAt: "2026-09-10T07:00:00Z", syncStatus: .ok,
            trackingURL: "https://www.dhl.de/en/privatkunden/dhl-sendungsverfolgung.html?piececode=LF999999987DE",
            carrierData: CarrierData(activeTrackingCarrier: .swissPost, originalCarrier: .dhl, originalTrackingNumber: "LF999999987DE"),
            notificationsMuted: false
        )
        let links = catalog.trackingLinks(for: parcel, language: .en)
        XCTAssertEqual(parcel.trackingNumbers.count, 1)
        XCTAssertEqual(parcel.displayedCarrier, .dhl)
        XCTAssertEqual(links.map(\.carrier), [.swissPost, .dhl])
        XCTAssertEqual(links[0].url.host, "www.post.ch")
        XCTAssertEqual(links[1].url.host, "www.dhl.de")
    }

    func testHandoffUsesDifferentLocalTrackingNumber() {
        let parcel = Parcel(
            id: UUID(), trackingNumber: "123459999981", label: "Perfume",
            carrier: .glsDe, createdAt: "2026-09-10T07:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(activeTrackingCarrier: .swissPost, activeTrackingNumber: "990000000000000001",
                originalCarrier: .glsDe, originalTrackingNumber: "123459999981"), notificationsMuted: false
        )
        XCTAssertEqual(parcel.trackingNumbers.map(\.number), ["990000000000000001", "123459999981"])
        XCTAssertEqual(parcel.trackingNumbers.map(\.carrier), [.swissPost, .glsDe])
        let links = catalog.trackingLinks(for: parcel, language: .en)
        XCTAssertEqual(links.map(\.carrier), [.swissPost, .glsDe])
        XCTAssertTrue(links[0].url.absoluteString.contains("990000000000000001"))
        XCTAssertFalse(links[0].url.absoluteString.contains("123459999981"))
        XCTAssertTrue(links[1].url.absoluteString.contains("123459999981"))
    }

    func testEachCarrierPageStandsUnderItsOwnNumber() {
        // Two numbers: the delivering carrier's page under the first, the first carrier's under its own.
        let handed = Parcel(
            id: UUID(), trackingNumber: "123459999981", label: "Perfume",
            carrier: .glsDe, createdAt: "2026-09-10T07:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(activeTrackingCarrier: .swissPost, activeTrackingNumber: "990000000000000001",
                originalCarrier: .glsDe, originalTrackingNumber: "123459999981"), notificationsMuted: false
        )
        let pages = ParcelTrackingLink.byNumber(catalog.trackingLinks(for: handed, language: .en), numbers: handed.trackingNumbers)
        XCTAssertEqual(pages.own.map { $0.map(\.carrier) }, [[.swissPost], [.glsDe]])
        XCTAssertTrue(pages.loose.isEmpty)

        // One number followed on two carriers' pages: the earlier carrier's has no number of its own.
        let sameNumber = Parcel(
            id: UUID(), trackingNumber: "LF999999987DE", label: "Garden cable",
            carrier: .dhl, createdAt: "2026-09-10T07:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(activeTrackingCarrier: .swissPost, originalCarrier: .dhl, originalTrackingNumber: "LF999999987DE"),
            notificationsMuted: false
        )
        let shared = ParcelTrackingLink.byNumber(catalog.trackingLinks(for: sameNumber, language: .en), numbers: sameNumber.trackingNumbers)
        XCTAssertEqual(shared.own.map { $0.map(\.carrier) }, [[.swissPost]])
        XCTAssertEqual(shared.loose.map(\.carrier), [.dhl])
        XCTAssertEqual(shared.loose.map(\.role), [.history])
    }

    func testTheNamedDeliveringCarrierFollowsTheFollowedNumber() {
        // The followed carrier names who delivers before the parcel is followed there: its number comes second.
        var named = Parcel(
            id: UUID(), trackingNumber: "XY123456789FR", label: "Lamp",
            carrier: .chronopost, createdAt: "2026-09-10T07:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(deliveryCarrier: .dpdDe, deliveryTrackingNumber: "01234567890123"), notificationsMuted: false
        )
        XCTAssertEqual(named.displayedCarrier, .chronopost)
        XCTAssertEqual(named.deliveringCarrier, .dpdDe)
        XCTAssertEqual(named.trackingNumbers.map(\.number), ["XY123456789FR", "01234567890123"])
        let links = catalog.trackingLinks(for: named, language: .en)
        XCTAssertEqual(links.map(\.carrier), [.chronopost, .dpdDe])
        XCTAssertEqual(links.map(\.role), [.active, .waiting])
        XCTAssertTrue(links[1].url.absoluteString.contains("01234567890123"))
        let pages = ParcelTrackingLink.byNumber(links, numbers: named.trackingNumbers)
        XCTAssertEqual(pages.own.map { $0.map(\.carrier) }, [[.chronopost], [.dpdDe]])
        XCTAssertTrue(pages.loose.isEmpty)
        // Under its own number a page needs no more words, unless its carrier does not know the number yet.
        XCTAssertEqual(links.map { named.trackingLinkNote($0, own: true) }, [nil, nil])
        XCTAssertEqual(links.map { named.trackingLinkNote($0, own: false) }, [nil, "detail.sourceWaiting"])
        named.carrierData?.deliveryUnlisted = true
        XCTAssertEqual(links.map { named.trackingLinkNote($0, own: true) }, [nil, "detail.sourceWaiting"])
        named.carrierData?.deliveryUnlisted = nil

        // A parcel link brings both.
        let shared = Parcel(shared: PublicPackage(
            id: named.id, trackingNumber: named.trackingNumber, label: "", carrier: .chronopost, createdAt: named.createdAt, syncStatus: .ok,
            carrierData: PublicPackageCarrierData(deliveryCarrier: .dpdDe, deliveryTrackingNumber: "01234567890123", deliveryUnlisted: true),
            notificationsMuted: false, trackingEvents: []
        ))
        XCTAssertEqual(shared.carrierData?.deliveryUnlisted, true)
        XCTAssertEqual(shared.deliveringCarrier, .dpdDe)
        XCTAssertEqual(shared.trackingNumbers.map(\.number), ["XY123456789FR", "01234567890123"])

        // Named without a number of its own: who delivers, and no second number.
        named.carrierData?.deliveryTrackingNumber = nil
        XCTAssertEqual(named.deliveringCarrier, .dpdDe)
        XCTAssertEqual(named.trackingNumbers.count, 1)
        XCTAssertEqual(catalog.trackingLinks(for: named, language: .en).count, 1)

        // The carrier shown, or one the catalog doesn't know, delivers nothing new.
        named.carrierData?.deliveryCarrier = .chronopost
        XCTAssertNil(named.deliveringCarrier)
        named.carrierData?.deliveryCarrier = CarrierID(rawValue: "nobody")
        XCTAssertNil(named.deliveringCarrier)

        // Once handed over, the carrier followed there delivers.
        named.carrierData = CarrierData(activeTrackingCarrier: .dpdDe, activeTrackingNumber: "01234567890123",
            deliveryCarrier: .dpdDe, originalCarrier: .chronopost, originalTrackingNumber: "XY123456789FR")
        XCTAssertEqual(named.deliveringCarrier, .dpdDe)
        XCTAssertEqual(named.trackingNumbers.map(\.number), ["01234567890123", "XY123456789FR"])
        // Handed over, the line names who delivers even if a probe had found the carrier's record only.
        named.carrierData?.deliveryAnnounced = true
        XCTAssertEqual(named.deliveryLineKey, "parcel.deliveryCarrier")
    }

    func testACarrierAParcelWasHandedToCanHandItOn() {
        var handed = Parcel(
            id: UUID(), trackingNumber: "XY123456789FR", label: "Lamp",
            carrier: .chronopost, createdAt: "2026-09-10T07:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(activeTrackingCarrier: .dpdDe, activeTrackingNumber: "01234567890123", deliveryCarrier: .glsDe,
                                     originalCarrier: .chronopost, originalTrackingNumber: "XY123456789FR"), notificationsMuted: false
        )
        XCTAssertEqual(handed.deliveringCarrier, .glsDe)
        XCTAssertEqual(handed.deliveryLineKey, "parcel.deliveryCarrier")
        // Its number is news only when neither carrier has it.
        for number in ["01234567890123", "XY123456789FR"] {
            handed.carrierData?.deliveryTrackingNumber = number
            XCTAssertEqual(handed.trackingNumbers.count, 2)
            XCTAssertEqual(catalog.trackingLinks(for: handed, language: .en).count, 2)
        }
        handed.carrierData?.deliveryTrackingNumber = "12345678901"
        XCTAssertEqual(handed.trackingNumbers.map(\.carrier), [.dpdDe, .chronopost, .glsDe])
        XCTAssertEqual(handed.trackingNumbers.map(\.number), ["01234567890123", "XY123456789FR", "12345678901"])
        let links = catalog.trackingLinks(for: handed, language: .en)
        XCTAssertEqual(links.map(\.carrier), [.dpdDe, .chronopost, .glsDe])
        XCTAssertEqual(links.map(\.role), [.active, .history, .waiting])
    }

    func testACarrierAtHomeInChinaAloneDeliversNothingElsewhere() {
        var handed = Parcel(
            id: UUID(), trackingNumber: "LX123456785CN", label: "Lamp",
            carrier: .yanwen, createdAt: "2026-09-10T07:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(activeTrackingCarrier: .chinaPost, originalCarrier: .yanwen, destinationCountry: "KR"), notificationsMuted: false
        )
        XCTAssertNil(handed.deliveringCarrier)
        handed.carrierData?.destinationCountry = "CN"
        XCTAssertEqual(handed.deliveringCarrier, .chinaPost)
        handed.carrierData?.destinationCountry = nil
        XCTAssertEqual(handed.deliveringCarrier, .chinaPost)
        // The one that hands it to such a carrier still delivers, and a network delivers outside its home country.
        handed.carrierData = CarrierData(activeTrackingCarrier: .dhl, deliveryCarrier: .chinaPost, originalCarrier: .yanwen, destinationCountry: "IT")
        XCTAssertEqual(handed.deliveringCarrier, .dhl)
    }

    @MainActor
    func testTheDeliveryLineSaysTheNamedCarrierHasOnlyBeenToldOfTheParcel() {
        var named = Parcel(
            id: UUID(), trackingNumber: "XY123456789FR", label: "Lamp",
            carrier: .chronopost, createdAt: "2026-09-10T07:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(deliveryCarrier: .dpdDe), notificationsMuted: false
        )
        XCTAssertEqual(named.deliveryLineKey, "parcel.deliveryCarrier")
        named.carrierData?.deliveryAnnounced = true
        XCTAssertEqual(named.deliveryLineKey, "parcel.deliveryAnnounced")
        let shared = Parcel(shared: PublicPackage(
            id: named.id, trackingNumber: named.trackingNumber, label: "", carrier: .chronopost, createdAt: named.createdAt, syncStatus: .ok,
            carrierData: PublicPackageCarrierData(deliveryCarrier: .dpdDe, deliveryAnnounced: true), notificationsMuted: false,
            trackingEvents: []
        ))
        XCTAssertEqual(shared.deliveryLineKey, "parcel.deliveryAnnounced")
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        XCTAssertEqual(localizer.text(shared.deliveryLineKey, ["carrier": "DPD Germany"]), "Announced to DPD Germany, not received yet")
    }

    @MainActor
    func testTheNumberTheCarrierTracksTheParcelByComesLast() throws {
        // A reference the carrier's search resolved to a parcel: its own number follows the one typed, its page doesn't.
        var reference = Parcel(
            id: UUID(), trackingNumber: "00000000000001", label: "Shoes",
            carrier: .hermesDe, createdAt: "2026-09-10T07:00:00Z", syncStatus: .ok,
            carrierData: CarrierData(canonicalTrackingNumber: "H0000000000001"), notificationsMuted: false
        )
        XCTAssertEqual(reference.trackingNumbers.map(\.number), ["00000000000001", "H0000000000001"])
        XCTAssertEqual(reference.trackingNumbers.map(\.tracksAs), [false, true])
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        XCTAssertEqual(reference.trackingNumbers.map { reference.trackingNumberLabel($0, localizer: localizer) },
            ["Tracking number", "Hermes Germany tracks this as"])
        let pages = ParcelTrackingLink.byNumber(catalog.trackingLinks(for: reference, language: .en), numbers: reference.trackingNumbers)
        XCTAssertEqual(pages.own.map(\.count), [1, 0])

        // The same number written differently is not repeated, and a parcel link brings it too.
        reference.carrierData?.canonicalTrackingNumber = "0000 0000 0000 01"
        XCTAssertEqual(reference.trackingNumbers.count, 1)
        let shared = Parcel(shared: PublicPackage(
            id: reference.id, trackingNumber: reference.trackingNumber, label: "", carrier: .hermesDe, createdAt: reference.createdAt,
            syncStatus: .ok, carrierData: PublicPackageCarrierData(canonicalTrackingNumber: "H0000000000001"), notificationsMuted: false,
            trackingEvents: []
        ))
        XCTAssertEqual(shared.trackingNumbers.map(\.number), ["00000000000001", "H0000000000001"])

        // A number merged in as the same parcel is the other number, with no page of its own; its line stays a week.
        reference.carrierData?.mergedPackageID = UUID()
        reference.carrierData?.mergedTrackingNumber = "00000000000002"
        reference.carrierData?.mergedAt = "2026-12-02T12:00:00Z"
        XCTAssertEqual(reference.trackingNumbers.map(\.merged), [false, true])
        XCTAssertEqual(reference.trackingNumbers.map { reference.trackingNumberLabel($0, localizer: localizer) }, ["Tracking number", "Other number"])
        XCTAssertEqual(ParcelTrackingLink.byNumber(catalog.trackingLinks(for: reference, language: .en), numbers: reference.trackingNumbers)
            .own.map(\.count), [1, 0])
        let merged = try XCTUnwrap(DateParser.date("2026-12-02T12:00:00Z"))
        XCTAssertTrue(reference.showsMergedLine(at: merged.addingTimeInterval(6 * 24 * 60 * 60)))
        XCTAssertFalse(reference.showsMergedLine(at: merged.addingTimeInterval(Parcel.mergedLineDuration)))
        reference.carrierData?.mergedDismissedAt = "2026-12-02T13:00:00Z"
        XCTAssertFalse(reference.showsMergedLine(at: merged))
    }

    func testDHLEcommerceDetection() {
        XCTAssertEqual(catalog.detect("33879999999999980").confidence, .low)
        XCTAssertEqual(catalog.detect("GM9999999999999980").carrier.rawValue, "dhl-ecommerce")
        XCTAssertEqual(catalog.parse("https://www.dhl.com/ch-en/home/tracking.html?tracking-id=33879999999999980").carrier.rawValue, "dhl-ecommerce")
        XCTAssertEqual(catalog.parse("https://ecommerceportal.dhl.com/track/?tracking-id=ABC123456").carrier.rawValue, "dhl-ecommerce")
        XCTAssertEqual(catalog.parse("https://www.dhl.com/ch-en/home/tracking.html?tracking-id=LF999999987DE").carrier, .dhl)
        XCTAssertTrue(catalog.tracksAutomatically(CarrierID(rawValue: "dhl-ecommerce")))
    }

    func testExpandedCarriersAndHiddenUniversalLookup() {
        for raw in ["hermes-de", "gls-de", "delivengo"] {
            let carrier = CarrierID(rawValue: raw)
            XCTAssertTrue(catalog.tracksAutomatically(carrier))
        }
        XCTAssertTrue(catalog.tracksAutomatically(.unknown))
        XCTAssertEqual(catalog.parse("https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation#H9999999999999999980").carrier.rawValue, "hermes-de")
        for (country, carrier) in [("DE", "gls-de"), ("FR", "gls-fr"), ("CH", "gls-ch")] {
            XCTAssertEqual(catalog.parse("https://gls-group.eu/\(country)/en/parcel-tracking?match=12345678901").carrier.rawValue, carrier)
        }
        XCTAssertEqual(catalog.parse("https://t.17track.net/en#nums=1Z999AA10123456784").carrier, .ups)
        XCTAssertEqual(catalog.parse("https://parcelsapp.com/fr/tracking/ZZ12345678900").carrier, .unknown)
        XCTAssertEqual(catalog.parse("https://t.17track.net/en#nums=ZZ12345678900").trackingNumber, "ZZ12345678900")
    }

    func testOffersCChezVousForItsSharedOrderShape() {
        XCTAssertEqual(catalog.detect("FGRC45BKLM").candidates, [.cChezVous])
    }

    func testDetectsHighConfidenceCarriers() {
        XCTAssertEqual(catalog.detect("1Z999AA10123456784").carrier, .ups)
        XCTAssertEqual(catalog.detect("443412345678901234").carrier, .quickpac)
        XCTAssertEqual(catalog.detect("RA999999987CH").carrier, .swissPost)
        XCTAssertEqual(catalog.detect("250999999999980").carrier, .dpdFr)
        XCTAssertEqual(catalog.detect("CC299999999980").carrier, .relaisColis)
        XCTAssertEqual(catalog.detect("ASE99999980").carrier, .asendia)
        XCTAssertEqual(catalog.detect("FR9999999981").carrier, .amazonLogistics)
        XCTAssertEqual(catalog.detect("2103/11207088").carrier.rawValue, "nacex")
        XCTAssertEqual(catalog.parse("2103/11207088").carrier.rawValue, "nacex")
        XCTAssertEqual(catalog.parse("Tracking: 2103/11207088").trackingNumber, "2103/11207088")
    }

    func testKeepsAmbiguousCarrierForConfirmation() {
        let result = catalog.detect("19999999999980")
        XCTAssertEqual(result.carrier, .unknown)
        XCTAssertEqual(result.confidence, .low)
        XCTAssertTrue(result.candidates.contains(.dpd))

        for value in ["AB12CD34", "36631000001", "99112233445575012"] {
            let frenchResult = catalog.detect(value)
            XCTAssertEqual(frenchResult.carrier, .unknown)
            XCTAssertEqual(frenchResult.confidence, .low)
        }
        XCTAssertEqual(catalog.detect("99112233445500000").confidence, .low)
    }

    func testRecognitionAsksOnlyAboutASettledAmbiguousNumber() {
        let number = "12345478901"
        let ambiguous = catalog.parse(number)
        let asked = catalog.recognitionCandidates(for: number)
        XCTAssertEqual(ambiguous.confidence, .low)
        XCTAssertEqual(ambiguous.carrier, .unknown)
        // The scraper may add a network to the shape; the known ones still asked keep their order.
        let known: [CarrierID] = [.glsDe, .glsCh, .postlogistics]
        XCTAssertTrue(asked.contains(.glsDe))
        XCTAssertEqual(asked.filter(known.contains), known.filter(asked.contains))
        XCTAssertTrue(CarrierRecognition.applies(to: ambiguous, amazon: false, demo: false))
        XCTAssertFalse(CarrierRecognition.applies(to: ambiguous, amazon: false, demo: true))
        XCTAssertFalse(CarrierRecognition.applies(to: ambiguous, amazon: true, demo: false))
        XCTAssertFalse(CarrierRecognition.applies(to: catalog.parse("1Z999AA10123456784"), amazon: false, demo: false))
        XCTAssertEqual(catalog.recognitionCandidates(for: "1Z999AA10123456784"), [])

        var recognition = CarrierRecognition()
        // Typing alone never asks the carriers.
        XCTAssertNil(recognition.request(for: number, applies: true))
        XCTAssertEqual(recognition.status(for: number, applies: true), .idle)

        recognition.settledNumber = number
        XCTAssertEqual(recognition.request(for: number, applies: true), number)
        // The server decides which carriers to ask; the pending state stays generic.
        XCTAssertEqual(recognition.status(for: number, applies: true), .asking([]))
        XCTAssertNil(recognition.request(for: number, applies: false))
        XCTAssertEqual(recognition.status(for: number, applies: false), .idle)
        // Editing the number drops the request until it settles again.
        XCTAssertNil(recognition.request(for: "1234567890", applies: true))
        XCTAssertEqual(recognition.status(for: "1234567890", applies: true), .idle)
        XCTAssertNil(CarrierRecognition(settledNumber: "").request(for: "", applies: true))
    }

    func testSixDigitsAreAPickupCodeNobodyIsAskedAbout() {
        XCTAssertTrue(CarrierCatalog.isPickupCode(CarrierCatalog.normalize("204 617")))
        XCTAssertFalse(CarrierCatalog.isPickupCode("20461"))
        XCTAssertFalse(CarrierCatalog.isPickupCode("2046170"))
        XCTAssertFalse(CarrierCatalog.isPickupCode("ZZ4617"))
        XCTAssertFalse(CarrierRecognition.applies(to: catalog.parse("204617"), amazon: false, demo: false))
    }

    func testPlaceholdersAreReadAsTheSharedEngineReadsThemAndNobodyIsAsked() {
        for number in ["123EXAMPLE", "EXAMPLE", "000000", "777777777", "123456789", "9876543210", "1234567899",
                       "RR123456785CH", "JJD000000000000000", "ABC123456"] {
            XCTAssertTrue(CarrierCatalog.isPlaceholderNumber(number), number)
        }
        for number in ["LX123436785DE", "1Z999AA10123456784", "12345", "204617", "01234564890123", "123456ABCD7"] {
            XCTAssertFalse(CarrierCatalog.isPlaceholderNumber(number), number)
        }
        XCTAssertTrue(CarrierCatalog.isPlaceholderNumber(CarrierCatalog.normalize("123 example")))
        XCTAssertFalse(CarrierRecognition.applies(to: catalog.parse("123456789"), amazon: false, demo: false))
    }

    @MainActor func testARefusalIsAskedOnceForACarrierAndANumberTheServerTakes() async throws {
        XCTAssertNil(NumberRefusals.question(carrier: nil, trackingNumber: "SYNTH12345", demo: false))
        XCTAssertNil(NumberRefusals.question(carrier: .unknown, trackingNumber: "SYNTH12345", demo: false))
        XCTAssertNil(NumberRefusals.question(carrier: .nzCouriers, trackingNumber: "SYNTH12345", demo: true))
        XCTAssertNil(NumberRefusals.question(carrier: .nzCouriers, trackingNumber: "SYN", demo: false))
        XCTAssertNil(NumberRefusals.question(carrier: .nzCouriers, trackingNumber: "SYNTH-12345", demo: false))
        let question = try XCTUnwrap(NumberRefusals.question(carrier: .nzCouriers, trackingNumber: "SYNTHREFUSAL01", demo: false))
        XCTAssertEqual(question, NumberRefusalRequest(trackingNumber: "SYNTHREFUSAL01", carrier: .nzCouriers))

        var asked = 0
        let refuses = await NumberRefusals.refuses(question) { _ in asked += 1; return true }
        XCTAssertTrue(refuses)
        let again = await NumberRefusals.refuses(question) { _ in asked += 1; return false }
        XCTAssertTrue(again)
        XCTAssertEqual(asked, 1)
        // Nothing is refused when the server cannot answer, and the next sight asks again.
        let other = NumberRefusalRequest(trackingNumber: "SYNTHREFUSAL02", carrier: .nzCouriers)
        let failed = await NumberRefusals.refuses(other) { _ in throw DeliveryAPIError.serviceFailed(503) }
        XCTAssertFalse(failed)
        let answered = await NumberRefusals.refuses(other) { _ in true }
        XCTAssertTrue(answered)
    }

    func testRecognitionAsksDirectCandidatesForGenericPostalNumbers() {
        let number = "CE123436785FI"
        let input = catalog.parse(number)
        XCTAssertEqual(input.carrier, .internationalPost)
        XCTAssertEqual(input.confidence, .high)
        let finnish = catalog.recognitionCandidates(for: number)
        XCTAssertEqual(finnish.first, .posti)
        XCTAssertTrue(finnish.contains(.chronopost))
        let generic = catalog.recognitionCandidates(for: "RA123456785IR")
        XCTAssertTrue(generic.contains(.chronopost))
        XCTAssertFalse(generic.contains(.posti))
        XCTAssertFalse(catalog.recognitionCandidates(for: "CE123456789FI").contains(.posti))
        XCTAssertTrue(CarrierRecognition.applies(to: input, amazon: false, demo: false))
        XCTAssertFalse(CarrierRecognition.applies(to: input, amazon: false, demo: true))
        XCTAssertFalse(CarrierRecognition.applies(to: input, amazon: true, demo: false))

        var recognition = CarrierRecognition(settledNumber: number)
        let asked: [CarrierID] = [.posti, .chronopost]
        XCTAssertEqual(recognition.request(for: number, applies: true), number)
        XCTAssertEqual(recognition.status(for: number, applies: true), .asking([]))
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .internationalPost, asked: asked)
        XCTAssertEqual(recognition.status(for: number, applies: true), .notFound(asked))
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .posti, asked: asked)
        XCTAssertEqual(recognition.status(for: number, applies: true), .recognized(.posti))
    }

    func testRecognitionAnswersResolveAChoiceOrSayWhatHappened() throws {
        let number = "12345678901"
        let asked: [CarrierID] = [.glsCh, .glsDe]
        var recognition = CarrierRecognition(settledNumber: number)

        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .glsCh, asked: asked)
        XCTAssertEqual(recognition.status(for: number, applies: true), .recognized(.glsCh))
        XCTAssertEqual(recognition.status(for: number, applies: false), .idle)
        // One answer per settled number: returning to it shows the answer without asking again.
        XCTAssertNil(recognition.request(for: number, applies: true))
        // An answer for another number never leaks into the current one.
        XCTAssertEqual(recognition.status(for: "12345678902", applies: true), .idle)
        // The recognized carrier brings its required postcode, which then gates Add.
        let postcode = try XCTUnwrap(catalog.requirements(for: .glsCh, trackingNumber: number).first)
        XCTAssertEqual(postcode.field, .dpdPostcode)
        XCTAssertFalse(postcode.isOptional)

        recognition.answer = CarrierDetectionResponse(trackingNumber: "06080000000002", carrier: .unknown, recognized: [.dpd, .hermesDe])
        XCTAssertEqual(recognition.status(for: "06080000000002", applies: true), .several([.dpd, .hermesDe]))
        XCTAssertEqual(recognition.status(for: number, applies: true), .asking([]))

        // Every carrier said no, and every carrier failing, are told apart; one failing is still a no.
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: asked)
        XCTAssertEqual(recognition.status(for: number, applies: true), .notFound(asked))
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: asked, unanswered: [.glsDe])
        XCTAssertEqual(recognition.status(for: number, applies: true), .notFound(asked))
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: asked, unanswered: asked)
        XCTAssertEqual(recognition.status(for: number, applies: true), .failed(asked))
        // Tracking services that answered give the status, whatever the carriers said.
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: asked, providers: [
            TrackingProviderCheck(provider: "Ship24", outcome: .noHistory), TrackingProviderCheck(provider: "17TRACK", outcome: .unavailable),
        ])
        XCTAssertEqual(recognition.status(for: number, applies: true), .notFound(asked, services: true))
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: asked, unanswered: [.glsDe],
                                                      providers: [TrackingProviderCheck(provider: "Ship24", outcome: .unavailable)])
        XCTAssertEqual(recognition.status(for: number, applies: true), .failed(asked, services: true))
        // A server that asked nobody leaves the number to routing.
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, recognized: [.glsDe])
        XCTAssertEqual(recognition.status(for: number, applies: true), .unasked)
    }

    func testARecognitionRequestFailureHasNoCarrierAttemptsAndDoesNotLoop() {
        let number = "12345678901"
        var recognition = CarrierRecognition(settledNumber: number)
        XCTAssertEqual(recognition.request(for: number, applies: true), number)

        recognition.failedNumber = number

        XCTAssertNil(recognition.answer)
        XCTAssertNil(recognition.request(for: number, applies: true))
        XCTAssertEqual(recognition.status(for: number, applies: true), .failed([]))
        XCTAssertEqual(recognition.status(for: number, applies: false), .idle)
        // Settling another number still starts a new check.
        let nextNumber = "12345678902"
        recognition.settledNumber = nextNumber
        XCTAssertEqual(recognition.request(for: nextNumber, applies: true), nextNumber)
        XCTAssertEqual(recognition.status(for: nextNumber, applies: true), .asking([]))
    }

    func testTheSameNumberTypedWithOtherPunctuationIsAskedAboutAgain() {
        // Synthetic: a bare run of digits, then the same digits with a dash before the last, which detection reads.
        let number = "123456789"
        let dashed = "12345678-9"
        var recognition = CarrierRecognition(settledNumber: number)
        XCTAssertEqual(recognition.request(for: number, applies: true), number)
        recognition.askedSpelling = nil
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe])
        XCTAssertNil(recognition.request(for: number, applies: true))
        XCTAssertEqual(recognition.status(for: number, applies: true), .notFound([.glsDe]))

        // Pasted again with the dash, the answer for the bare digits says nothing about it: it is asked about.
        XCTAssertEqual(recognition.request(for: number, spelling: dashed, applies: true), number)
        XCTAssertEqual(recognition.status(for: number, spelling: dashed, applies: true), .asking([]))
        recognition.askedSpelling = dashed
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .rlCarriers)
        XCTAssertNil(recognition.request(for: number, spelling: dashed, applies: true))
        XCTAssertEqual(recognition.status(for: number, spelling: dashed, applies: true), .recognized(.rlCarriers))
        // And back to the bare digits, the dashed spelling's answer is not theirs either.
        XCTAssertEqual(recognition.request(for: number, applies: true), number)
        XCTAssertEqual(recognition.status(for: number, applies: true), .asking([]))

        // A failure is the spelling's too.
        recognition.answer = nil
        recognition.failedNumber = number
        XCTAssertEqual(recognition.status(for: number, spelling: dashed, applies: true), .failed([]))
        XCTAssertEqual(recognition.request(for: number, applies: true), number)
        XCTAssertEqual(recognition.status(for: number, applies: true), .asking([]))
    }

    func testTheSameNumberAskedForAnotherCountryIsAskedAboutAgain() {
        // Synthetic: a run of digits whose check may suggest Mondial Relay, asked for from France, then for Germany.
        let number = "76434219"
        var recognition = CarrierRecognition(settledNumber: number)
        XCTAssertEqual(recognition.request(for: number, country: "FR", applies: true), number)
        recognition.askedCountry = "FR"
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], lookupCountry: "FR")
        XCTAssertNil(recognition.request(for: number, country: "FR", applies: true))
        XCTAssertEqual(recognition.status(for: number, country: "FR", applies: true), .notFound([.glsDe]))

        // Another country picked for the number: France's answer says nothing about it, so it is asked about.
        XCTAssertEqual(recognition.request(for: number, country: "DE", applies: true), number)
        XCTAssertEqual(recognition.status(for: number, country: "DE", applies: true), .asking([]))
        recognition.askedCountry = "DE"
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .glsDe, asked: [.glsDe], lookupCountry: "DE")
        XCTAssertNil(recognition.request(for: number, country: "DE", applies: true))
        XCTAssertEqual(recognition.status(for: number, country: "DE", applies: true), .recognized(.glsDe))
        // And back to France, Germany's answer is not France's either.
        XCTAssertEqual(recognition.request(for: number, country: "FR", applies: true), number)
        XCTAssertEqual(recognition.status(for: number, country: "FR", applies: true), .asking([]))
        // With no country known, one asked for a country is not its answer.
        XCTAssertEqual(recognition.request(for: number, applies: true), number)

        // A failure is the country's too.
        recognition.answer = nil
        recognition.failedNumber = number
        XCTAssertEqual(recognition.status(for: number, country: "DE", applies: true), .failed([]))
        XCTAssertNil(recognition.request(for: number, country: "DE", applies: true))
        XCTAssertEqual(recognition.request(for: number, country: "FR", applies: true), number)
        XCTAssertEqual(recognition.status(for: number, country: "FR", applies: true), .asking([]))

        // A suggested postcode carrier comes only from the answer for the country asked.
        let hint = CarrierDetectionInputSuggested(carrier: .mondialRelay, field: .dpdPostcode)
        recognition.failedNumber = nil
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], inputSuggested: hint)
        XCTAssertNotNil(SuggestedCarrier(picked: nil, shape: .unknown, recognition: recognition, number: number, country: "DE", applies: true))
        XCTAssertNil(SuggestedCarrier(picked: nil, shape: .unknown, recognition: recognition, number: number, country: "FR", applies: true))
    }

    /// The Add sheet names the country the carriers are asked for while it decides what the check says: asking, nobody
    /// knowing the number, or the check failing. The answer's country once one is in, which the server may have taken
    /// from the IP, else the one sent.
    func testTheCheckNamesTheCountryItAsksForWhileThatDecidesWhatItSays() {
        let number = "12345678901"
        var recognition = CarrierRecognition(settledNumber: number)
        func asked(_ country: String?, applies: Bool = true, preflight: Bool = false, spelling: String? = nil) -> String? {
            recognition.countryAsked(for: number, spelling: spelling, country: country, applies: applies, preflight: preflight)
        }

        // Asking: the country sent, or none when none is known.
        XCTAssertEqual(asked("FR"), "FR")
        XCTAssertNil(asked(nil))
        XCTAssertNil(asked("FR", applies: false), "A number nobody is asked about names no country")
        XCTAssertNil(CarrierRecognition().countryAsked(for: number, country: "FR", applies: true), "Nor one still being typed")

        // Nobody knew it: the answer's country, even one the server chose itself.
        recognition.askedCountry = "FR"
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], lookupCountry: "FR")
        XCTAssertEqual(asked("FR"), "FR")
        XCTAssertNil(asked("FR", preflight: true), "Tracking history or a provider's question speaks instead")
        recognition.askedCountry = nil
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], lookupCountry: "CH")
        XCTAssertEqual(asked(nil), "CH")
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe])
        XCTAssertNil(asked(nil), "An answer that names none names none")
        // Another country picked meanwhile: that one, while it is asked, rather than the earlier answer's.
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], lookupCountry: "CH")
        XCTAssertEqual(asked("DE"), "DE")
        XCTAssertNil(asked(nil, spelling: "1234567890-1"), "Another spelling is asked about with no country known")

        // The check failed: the answer's country, or the one sent when no answer came.
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: [.glsDe], unanswered: [.glsDe],
                                                      lookupCountry: "CH")
        XCTAssertEqual(asked(nil), "CH")
        recognition.askedCountry = "DE"
        recognition.answer = nil
        recognition.failedNumber = number
        XCTAssertEqual(asked("DE"), "DE")

        // A carrier found, several, or nobody asked: the country no longer says anything.
        recognition.failedNumber = nil
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .glsDe, asked: [.glsDe], lookupCountry: "DE")
        XCTAssertNil(asked("DE"))
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, recognized: [.glsDe, .dpd], lookupCountry: "DE")
        XCTAssertNil(asked("DE"))
        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, lookupCountry: "DE")
        XCTAssertNil(asked("DE"))
    }

    /// The menu of countries stays as it is while the Add sheet redraws for the same country, as when the carriers'
    /// answer comes in: built again, an open menu would scroll back to its top under the reader's finger.
    func testTheCountryMenuIsTheSameWhileItsCountryIs() {
        let menu = LookupCountryMenu(country: "CH", home: "CH", choose: { _ in })
        XCTAssertEqual(menu, LookupCountryMenu(country: "CH", home: "CH", choose: { _ in }), "Whatever its action")
        XCTAssertNotEqual(menu, LookupCountryMenu(country: "FR", home: "CH", choose: { _ in }))
        XCTAssertNotEqual(menu, LookupCountryMenu(country: "CH", home: nil, choose: { _ in }))
    }

    /// The postcode's menu of countries stays as it is while its screen redraws for the same field and country.
    func testThePostcodeCountryMenuIsTheSameWhileItsCountryIs() throws {
        func requirement(_ carrier: CarrierID, _ number: String) throws -> CarrierRequirement {
            try XCTUnwrap(catalog.requirements(for: carrier, trackingNumber: number).first { $0.field == .dpdPostcode })
        }
        let postNL = try requirement(.springGDS, "3SABCD1234567")
        let menu = PostcodeCountryMenu(carrier: .springGDS, requirement: postNL, country: "NL", choose: { _ in })
        XCTAssertEqual(menu, PostcodeCountryMenu(carrier: .springGDS, requirement: postNL, country: "NL", choose: { _ in }), "Whatever its action")
        XCTAssertNotEqual(menu, PostcodeCountryMenu(carrier: .springGDS, requirement: postNL, country: "BE", choose: { _ in }))
        XCTAssertNotEqual(menu, PostcodeCountryMenu(carrier: .heppner, requirement: try requirement(.heppner, "99999980"), country: "NL", choose: { _ in }))
    }

    func testRecognitionReportsOnlyTheCarriersInTheServerAnswer() {
        let number = "12345678901"
        let serverAsked: [CarrierID] = [.glsDe, .postlogistics]
        var recognition = CarrierRecognition(settledNumber: number)
        XCTAssertNotEqual(serverAsked, catalog.discoveryCandidates(for: number))

        recognition.answer = CarrierDetectionResponse(trackingNumber: number, carrier: .unknown, asked: serverAsked)
        XCTAssertEqual(recognition.status(for: number, applies: true), .notFound(serverAsked))

        recognition.answer = CarrierDetectionResponse(
            trackingNumber: number, carrier: .unknown, asked: serverAsked, unanswered: serverAsked
        )
        XCTAssertEqual(recognition.status(for: number, applies: true), .failed(serverAsked))
    }

    func testCarrierPickerSearchesNamesOtherNamesAndCountries() {
        // Results are found by carrier, not position: new carriers keep sorting among them.
        func search(_ query: String, language: AppLanguage = .en, preferred: Set<CarrierID> = []) -> [CarrierPickerSearch.Result] {
            CarrierPickerSearch.search(query, catalog: catalog, language: language, preferred: preferred)
        }
        func result(_ query: String, _ carrier: CarrierID) -> CarrierPickerSearch.Result? {
            search(query).first { $0.carrier == carrier }
        }
        func found(_ query: String, language: AppLanguage = .en) -> Set<CarrierID> {
            Set(search(query, language: language).map(\.carrier))
        }
        // Every name that starts with the query comes before the rest.
        func starting(_ query: String) -> Set<CarrierID> {
            let results = search(query)
            let count = results.prefix { $0.highlight?.lowerBound == 0 }.count
            XCTAssertFalse(results.dropFirst(count).contains { $0.highlight?.lowerBound == 0 }, query)
            return Set(results.prefix(count).map(\.carrier))
        }
        XCTAssertTrue(starting("dpd").isSuperset(of: [.dpdFr, .dpdDe]))
        // Case, accents and punctuation are ignored; a name equal to the query sorts before longer ones.
        XCTAssertEqual(search("colis prive").first?.carrier, .colisPrive)
        XCTAssertEqual(search("4px").first?.carrier, .fourPx)
        for carrier in [CarrierID.jAndTCargo, .jAndT] {
            XCTAssertNotNil(result("jt", carrier), carrier.rawValue)
            XCTAssertNil(result("jt", carrier)?.alias, carrier.rawValue)
        }
        let hugger = result("hugger", .swissPostCargo)
        XCTAssertEqual(hugger?.alias, "Hugger")
        XCTAssertNil(hugger?.highlight)
        XCTAssertEqual(result("die post", .swissPost)?.alias, "Die Post")
        XCTAssertEqual(result("hermes uk", .evriUk)?.alias, "Hermes UK")
        // The match is marked at the start of the name or of a later word, which ranks after.
        XCTAssertTrue(starting("colis").isSuperset(of: [.colisPrive, .colisweb]))
        XCTAssertEqual(result("colis", .colisweb)?.highlight, 0..<5)
        XCTAssertEqual(result("colis", .laPoste)?.highlight, 11..<16)
        XCTAssertEqual(result("colis", .relaisColis)?.highlight, 7..<12)
        XCTAssertTrue(found("italy").isSuperset(of: [.brt, .posteItaliane, .inpost]))
        // Countries are searched in the reader's language and in English.
        XCTAssertTrue(found("italien").isDisjoint(with: [.brt, .posteItaliane]))
        XCTAssertTrue(found("italien", language: .de).isSuperset(of: [.brt, .posteItaliane]))
        XCTAssertNotEqual(search("gls").first?.carrier, .glsCh)
        XCTAssertEqual(search("gls", preferred: [.glsCh]).first?.carrier, .glsCh)
        XCTAssertEqual(search("zzqx"), [])
        // The address of a tracking page or of a site finds the carriers it belongs to.
        XCTAssertEqual(search("https://www.inpost.pl/sledzenie-przesylek?number=000000000000000000000001").first?.carrier.rawValue.hasPrefix("inpost"), true)
        XCTAssertTrue(found("seur.com").contains(.seur))
        XCTAssertTrue(found("HTTPS://WWW.SEUR.COM/").contains(.seur))
        XCTAssertTrue(found("dpd.de").contains(.dpdDe))
        XCTAssertFalse(found("dpd.de").contains(.dhl))
        XCTAssertEqual(search("shop.example.test/orders/1"), [])
        XCTAssertFalse(search("st. ").isEmpty, "A name with a dot is still a name")
    }

    func testFittingCarriersOfTheReadersCountryComeFirst() {
        let fits: [CarrierID] = [.fedex, .dpdFr, .japanPost, .dhl, .yamato, .sto, .sagawa]
        XCTAssertEqual(CarrierPickerSearch.inReaderCountryFirst(fits, country: "JP", catalog: catalog),
                       [.japanPost, .yamato, .sagawa, .fedex, .dpdFr, .dhl, .sto])
        XCTAssertEqual(CarrierPickerSearch.inReaderCountryFirst(fits, country: nil, catalog: catalog), fits)
        // Carriers based in the country, then those that also serve it.
        XCTAssertEqual(CarrierPickerSearch.inReaderCountryFirst([.dpdFr, .mondialRelay, .bpost], country: "BE", catalog: catalog),
                       [.bpost, .mondialRelay, .dpdFr])
    }

    func testCarrierPickerSectionsAndLines() {
        let sections = CarrierPickerSearch.letterSections(catalog: catalog, language: .en)
        XCTAssertEqual(sections.flatMap(\.carriers).count, catalog.selectableCarriers.count)
        XCTAssertEqual(sections.first?.letter, "A")
        XCTAssertEqual(sections.last?.letter, "#")
        let numbered: [CarrierID] = [.fourPx, .fivePost, .seventeenFeia, .ninetyNineMinutos]
        XCTAssertEqual(sections.last?.carriers.filter { numbered.contains($0) }, numbered)
        let name = { (code: String) in TrackingLocation.countryName(code, language: .en) }
        XCTAssertEqual(CarrierPickerSearch.countryLine(["CH", "LI"], name: name), "Switzerland · Liechtenstein")
        XCTAssertEqual(CarrierPickerSearch.countryLine(["FR", "BE", "ES", "LU", "PT"], name: name), "France · Belgium +3")
        XCTAssertEqual(CarrierPickerSearch.countryLine(catalog.info(for: .amazonLogistics).countries ?? [], name: name), "")
        XCTAssertEqual(CarrierPickerSearch.countryLine([], name: name), "")
        let parcels = [("dpd", "2026-09-01"), ("swiss-post", "2026-09-03"), ("unknown", "2026-09-04"),
                       ("dpd", "2026-09-02"), ("planzer", "2026-08-01"), ("ups", "2026-07-01")].map { carrier, day in
            Parcel(id: UUID(), trackingNumber: "TEST", label: "", carrier: CarrierID(rawValue: carrier),
                   createdAt: "\(day)T00:00:00Z", syncStatus: .ok, notificationsMuted: false)
        }
        XCTAssertEqual(CarrierPickerSearch.usedCarriers(parcels, catalog: catalog), [.swissPost, .dpd, .planzer])
    }

    func testRecognisesDutchPostAndExplainsGenericPostalTracking() {
        let detected = catalog.detect("LX999999987NL")
        XCTAssertEqual(detected.carrier, .springGDS)
        XCTAssertEqual(detected.confidence, .high)
        XCTAssertEqual(detected.candidates, [.springGDS])
        XCTAssertEqual(catalog.detect("lx 999.999-987 nl").carrier, .springGDS)
        XCTAssertEqual(catalog.detect("LX123456789NL").carrier, .unknown)
        XCTAssertEqual(catalog.detect("RA123456785IR").carrier, .internationalPost)
        XCTAssertTrue(catalog.tracksAutomatically(.springGDS))
        XCTAssertEqual(catalog.info(for: .springGDS).displayName, "PostNL")
        XCTAssertEqual(catalog.trackingHintKey(for: .internationalPost), "add.autoSync")
        XCTAssertEqual(catalog.trackingHintKey(for: .unknown), "add.autoSync")
        XCTAssertEqual(catalog.trackingHintKey(for: .dhl), "add.autoSync")
        for input in [
            "https://postnl.post/track?barcodes=LX999999987NL",
            "https://mailingtechnology.com/tracking/?tn=LX999999987NL",
            "https://postnl.post/details/LX999999987NL",
            "https://postnl.post/tracktrace?B=LX999999987NL",
            "Your Myprotein shipment: LX999999987NL",
        ] {
            XCTAssertEqual(catalog.parse(input).carrier, .springGDS)
            XCTAssertEqual(catalog.parse(input).trackingNumber, "LX999999987NL")
        }
    }

    func testPostNLTrackingLinkRepairsObsoleteSavedRoute() throws {
        var parcel = Parcel(
            id: UUID(), trackingNumber: "LX999999987NL", label: "Postal shipment",
            carrier: .springGDS, createdAt: "2026-09-07T13:00:00Z",
            syncStatus: .ok, notificationsMuted: false
        )
        for savedURL in [nil, "https://postnl.post/details/LX999999987NL"] as [String?] {
            parcel.trackingURL = savedURL
            let link = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .en).first)
            XCTAssertEqual(link.name, "PostNL")
            XCTAssertEqual(link.url.absoluteString, "https://postnl.post/track?barcodes=LX999999987NL")
        }
        parcel.trackingURL = "https://mailingtechnology.com/tracking/?tn=LX999999987NL"
        XCTAssertEqual(try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .en).first).url.absoluteString,
                       parcel.trackingURL)
    }

    func testRecognisesDHLGermanPostalNumbersAndLinks() {
        for number in ["LF999999987DE", "LX999999987DE", "CY999999987DE"] {
            let result = catalog.detect(number)
            XCTAssertEqual(result.carrier, .dhl)
            XCTAssertEqual(result.confidence, .high)
            XCTAssertEqual(result.candidates, [.dhl])
        }
        XCTAssertEqual(catalog.detect("lf 999.999-987 de").carrier, .dhl)
        XCTAssertEqual(catalog.detect("LF123456789DE").carrier, .unknown)
        XCTAssertNotEqual(catalog.detect("LF999999987US").carrier, .dhl)
        XCTAssertTrue(catalog.tracksAutomatically(.dhl))
        for input in [
            "https://www.dhl.de/en/privatkunden/dhl-sendungsverfolgung.html?piececode=LF999999987DE",
            "https://nolp.dhl.de/nextt-online-public/en/search?piececode=LF999999987DE",
            "https://www.deutschepost.de/de/s/sendungsverfolgung.html?piececode=LF999999987DE",
            "Your shipment: LF999999987DE",
        ] {
            XCTAssertEqual(catalog.parse(input).carrier, .dhl)
            XCTAssertEqual(catalog.parse(input).trackingNumber, "LF999999987DE")
        }
        let numeric = catalog.parse("https://www.dhl.de/int-verfolgen/?piececode=1234567890")
        XCTAssertEqual(numeric.carrier, .dhl)
        XCTAssertEqual(numeric.source, .link)
    }

    func testAmazonLogisticsRequiresAnAccountEvenWithACarrierOverride() {
        XCTAssertEqual(catalog.parse("Your parcel: FR3000000001").carrier, .amazonLogistics)
        XCTAssertTrue(catalog.requiresAmazonAccount(.unknown, trackingNumber: "fr 3000-000001"))
        XCTAssertTrue(catalog.requiresAmazonAccount(.ups, trackingNumber: "FR3000000001"))
        XCTAssertTrue(catalog.requiresAmazonAccount(.amazonLogistics))
        XCTAssertFalse(catalog.requiresAmazonAccount(.ups, trackingNumber: "1Z999AA10123456784"))
        XCTAssertFalse(catalog.tracksAutomatically(.amazonLogistics))
        XCTAssertEqual(catalog.trackingHintKey(for: .amazonLogistics), "add.amazonAccount")
        XCTAssertEqual(catalog.info(for: .amazonLogistics).trackingURLTemplate,
                       "https://www.amazon.com/gp/your-account/order-history")
    }

    func testAmazonLogisticsReplacesSavedFallbackLinks() throws {
        var parcel = Parcel(id: UUID(), trackingNumber: "FR3000000001", label: "Example", carrier: .unknown,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .error, notificationsMuted: false)
        parcel.carrierData = CarrierData(trackingProvider: "17TRACK")
        parcel.trackingURL = "https://track.amazon.fr/tracking/FR3000000001"
        XCTAssertEqual(parcel.activeTrackingCarrier, .amazonLogistics)
        let link = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first)
        XCTAssertEqual(link.name, "Amazon Logistics")
        XCTAssertEqual(link.url.absoluteString, "https://www.amazon.fr/gp/your-account/order-history")
    }

    func testAmazonOrdersOpenTheBuyersStore() throws {
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("CH9999999980").host, "www.amazon.de")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("ch 999-9999980", country: "CA").host, "www.amazon.de")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("IS0000000001").host, "www.amazon.co.uk")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("SK0000000001").host, "www.amazon.com")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("TBA999999999980", country: " ca ").host, "www.amazon.ca")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("TBA999999999980", country: "FR").host, "www.amazon.com")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("TBM000000000001", country: "CA").host, "www.amazon.com.mx")
        // Synthetic numbers in the shape of Amazon Brazil's and Amazon Australia's 9-digit ones.
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("tbr 999999980", country: "US").host, "www.amazon.com.br")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("TBAU999999980", country: "CA").host, "www.amazon.com.au")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("", country: "CH").host, "www.amazon.de")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("", country: "CA").host, "www.amazon.ca")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("", country: "AU").host, "www.amazon.com.au")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("", country: "BR").host, "www.amazon.com.br")
        var parcel = Parcel(id: UUID(), trackingNumber: "TBA999999999980", label: "Example", carrier: .amazonLogistics,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.carrierData = CarrierData(destinationCountry: "CA")
        let link = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .en).first)
        XCTAssertEqual(link.url.host, "www.amazon.ca")
    }

    func testAmazonGuideOpensInTheLanguageTheGuidesAreReadIn() throws {
        let guides = try CarrierCatalog(data: Self.catalogData(guidePages: true))
        let base = URL(string: "https://peektracker.com")!
        XCTAssertEqual(guides.amazonGuideURL(base: base, language: .en)?.absoluteString, "https://peektracker.com/guides/amazon-orders")
        XCTAssertEqual(guides.amazonGuideURL(base: base, language: .fr)?.absoluteString, "https://peektracker.com/fr/guides/amazon-orders")
        XCTAssertEqual(guides.amazonGuideURL(base: base, language: .ptBR)?.absoluteString, "https://peektracker.com/pt/guides/amazon-orders")
        XCTAssertEqual(guides.amazonGuideURL(base: base, language: .ru)?.absoluteString, "https://peektracker.com/guides/amazon-orders")
        XCTAssertEqual(guides.guideURL("add-parcels-by-email", base: base, language: .de)?.absoluteString,
                       "https://peektracker.com/de/guides/add-parcels-by-email")
        XCTAssertEqual(guides.guideURL("add-parcels-by-email", base: URL(string: "https://peektracker.com/")!, language: .en)?.absoluteString,
                       "https://peektracker.com/guides/add-parcels-by-email")
    }

    /// A server serves its guides and carrier pages only when its operator turns them on, and says so in the catalog:
    /// an older one doesn't say, and the bundled catalog neither, so neither links a guide.
    func testGuidesAreLinkedOnlyWhenTheSiteSaysItServesThem() throws {
        let base = URL(string: "https://delivery.example")!
        let on = try CarrierCatalog(data: Self.catalogData(guidePages: true))
        XCTAssertTrue(on.guidePages)
        XCTAssertNotNil(on.amazonGuideURL(base: base, language: .en))
        for off in try [CarrierCatalog(data: Self.catalogData(guidePages: false)), CarrierCatalog(data: Self.catalogData(guidePages: nil)), catalog] {
            XCTAssertFalse(off.guidePages)
            XCTAssertNil(off.amazonGuideURL(base: base, language: .en))
            XCTAssertNil(off.guideURL("add-parcels-by-email", base: base, language: .fr))
        }
    }

    func testDetectsInternationalAmazonAndKeepsConfirmedShippingDistinct() {
        for prefix in ["FR", "DE", "BE", "UK", "IT", "ES", "NL", "AT", "IE", "PL", "SE", "PT", "CH"] {
            let number = "\(prefix)0000000001"
            XCTAssertEqual(catalog.parse(number).carrier, .amazonLogistics)
            XCTAssertEqual(catalog.parse("Your parcel: \(number)").carrier, .amazonLogistics)
            XCTAssertTrue(catalog.requiresAmazonAccount(.unknown, trackingNumber: number))
            XCTAssertFalse(catalog.requiresAmazonAccount(.amazonShipping, trackingNumber: number))
        }
        XCTAssertEqual(catalog.parse("TBA999999999980").carrier, .amazonLogistics)
        XCTAssertFalse(catalog.isAmazonTrackingNumber("ZZ9999999980"))
        XCTAssertFalse(catalog.isAmazonTrackingNumber("TBA00000000001"))
        XCTAssertTrue(catalog.tracksAutomatically(.amazonShipping))
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("BE9999999980").host, "www.amazon.com.be")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("UK9999999980").host, "www.amazon.co.uk")
        XCTAssertEqual(CarrierCatalog.amazonShippingURL("IT9999999980").host, "track.amazon.it")
        XCTAssertEqual(CarrierCatalog.amazonShippingURL("TBA999999999980").host, "track.amazon.com")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("TBA999999999980").host, "www.amazon.com")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("tbc 000000000001").host, "www.amazon.ca")
        XCTAssertEqual(CarrierCatalog.amazonOrdersURL("TBM000000000001").host, "www.amazon.com.mx")
        XCTAssertEqual(CarrierCatalog.amazonShippingURL("TBC000000000001").host, "track.amazon.com")
        let parcel = Parcel(id: UUID(), trackingNumber: "UK9999999980", label: "Example", carrier: .amazonShipping,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        XCTAssertEqual(parcel.activeTrackingCarrier, .amazonShipping)
        XCTAssertEqual(catalog.trackingLinks(for: parcel, language: .en).first?.url.host, "track.amazon.co.uk")
    }

    func testParsesKnownCarrierLink() {
        let parsed = catalog.parse("Track it: https://www.ups.com/track?tracknum=1Z999AA10123456784")
        XCTAssertEqual(parsed.trackingNumber, "1Z999AA10123456784")
        XCTAssertEqual(parsed.carrier, .ups)
        XCTAssertEqual(parsed.source, .link)
    }

    func testTakesALettersOnlyNumberOnlyWhenACarrierClaimsItsShape() {
        // Letters alone are a number in a shape a carrier's rule claims, as six are for a GLS Track ID.
        for input in ["ABCDEF", " abcdef "] {
            XCTAssertEqual(catalog.parse(input).source, .number, input)
        }
        // A word no carrier uses stays a word, whatever a general rule makes of its length.
        for input in ["ABCDE", "BONJOUR", "DELIVERED", "CONFIRMATION", "ABC DEF", "ABC-DEF", "AB.CD.EF"] {
            XCTAssertEqual(catalog.parse(input).source, TrackingInputMatch.Source.none, input)
        }
        // A word that follows a label in a message stays a word.
        XCTAssertEqual(catalog.parse("Tracking number: pending").source, TrackingInputMatch.Source.none)
        XCTAssertEqual(catalog.parse("Your shipment arrives Monday").source, TrackingInputMatch.Source.none)
    }

    func testReadsTheNumberALabelIntroduces() {
        for text in [
            "Tracking number: 12345678901",
            "Tracking number 12345678901",
            "Your tracking number is 12345678901.",
            "tracking no. 12345678901",
            "Tracking ID: 12345678901",
            "Tracking: 12345678901",
            "track 12345678901",
            "Parcel number: 12345678901",
            "Shipment tracking number: 12345678901",
            "Tracking update. Your parcel number 12345678901 leaves today",
        ] {
            let parsed = catalog.parse(text)
            XCTAssertEqual(parsed.trackingNumber, "12345678901", text)
            XCTAssertEqual(parsed.source, .text, text)
        }
        // A label word attached to the number stays with it, and no word is taken for a number.
        XCTAssertEqual(catalog.parse("Tracking NO123456789").trackingNumber, "NO123456789")
        XCTAssertEqual(catalog.parse("tracking notable1234").trackingNumber, "notable1234")
        XCTAssertEqual(catalog.parse("Shipment tracking: delayed").source, TrackingInputMatch.Source.none)
    }

    func testReadsAWaybillAndNoAmazonNumberAfterALabelWord() {
        for text in [
            "Your DHL waybill 1234567890 is ready",
            "Waybill No. 1234567890 has shipped",
            "AWB No. 1234567890",
            "Tracking No. 1234567890",
            "TRACKING NO. 1234567890",
            "Your parcel No. 1234567890 has shipped",
        ] {
            let parsed = catalog.parse(text)
            XCTAssertEqual(parsed.trackingNumber, "1234567890", text)
            XCTAssertEqual(parsed.source, .text, text)
            XCTAssertNotEqual(parsed.carrier.rawValue, "amazon-logistics", text)
        }
    }

    func testLeavesALabelWordOutOfAShortEntry() {
        for (text, number) in [
            ("Abholcode 123456", "123456"),
            ("Abholcode: 123456", "123456"),
            ("Pickup code 123456", "123456"),
            ("Sendungsnummer 0034 0434 1234 5678", "0034 0434 1234 5678"),
            ("Nr. 12345678", "12345678"),
            ("Numéro 12345678", "12345678"),
            ("N° de suivi 12345678", "12345678"),
            ("N°12345678", "12345678"),
            ("Numéro de suivi : 12345678", "12345678"),
            ("numéro de colis 12345678", "12345678"),
            ("Suivi: 12345678", "12345678"),
            ("Trackingnummer: 12345678", "12345678"),
            ("Nº de seguimiento: 12345678", "12345678"),
            ("número de envío 12345678", "12345678"),
            ("numero di tracciamento 12345678", "12345678"),
            ("n.º de rastreio 12345678", "12345678"),
            ("Numer przesyłki 12345678", "12345678"),
            ("Número de rastreo: 12345678", "12345678"),
            ("Número de guía 12345678", "12345678"),
            ("Guía: 12345678", "12345678"),
            ("WAYBILL 1234567890", "1234567890"),
            ("WAYBILL1234567890", "1234567890"),
            ("Tracking1234567890", "1234567890"),
        ] {
            let parsed = catalog.parse(text)
            XCTAssertEqual(parsed.trackingNumber, number, text)
            XCTAssertEqual(parsed.source, .text, text)
        }
        // No other number a label names is taken for the tracking number.
        for text in ["numéro de commande 12345678", "número de pedido 12345678", "suivi 5555666677 ou 7777888899"] {
            XCTAssertEqual(catalog.parse(text).trackingNumber, "", text)
            XCTAssertEqual(catalog.parse(text).source, TrackingInputMatch.Source.none, text)
        }
        // Letters a carrier prints apart from its digits stay on the number.
        for text in ["QZX 123456", "ABCD 1234567", "LP 00123456789012", "1111 2222 3333 4444", "1Z 999 AA1 01 2345 6784", "abholcode123456", "AWB1234567890"] {
            let parsed = catalog.parse(text)
            XCTAssertEqual(parsed.trackingNumber, text, text)
            XCTAssertEqual(parsed.source, .number, text)
        }
    }

    /// The words typed after a number are no part of it, and a carrier they name is read, as in the scraper.
    func testLeavesTheWordsTypedAfterANumberOutOfIt() {
        // Synthetic: twelve digits several carriers' shapes fit, DHL's among them.
        let number = "384756102938"
        let alone = catalog.parse(number)
        XCTAssertEqual(alone.carrier, .unknown)
        for label in ["", "Tracking number: ", "Sendungsnummer ", "Numer przesyłki: "] {
            for words in ["from DHL", "with DHL", "von DHL", "bei DHL", "od DHL", "van DHL", "from DHL and on its way", "DHL"] {
                let parsed = catalog.parse("\(label)\(number) \(words)")
                XCTAssertEqual(parsed.trackingNumber, number, "\(label)… \(words)")
                XCTAssertEqual(parsed.carrier, .dhl, "\(label)… \(words)")
                XCTAssertEqual(parsed.source, .text, "\(label)… \(words)")
            }
            for words in ["and more", "on its way", "is here", "for you", "ist da", "via UPS"] {
                let parsed = catalog.parse("\(label)\(number) \(words)")
                XCTAssertEqual(parsed.trackingNumber, number, "\(label)… \(words)")
                XCTAssertEqual(parsed.candidates, alone.candidates, "\(label)… \(words)")
            }
        }
        XCTAssertEqual(catalog.parse("Tracking number: \(number) has shipped").trackingNumber, number)
        // The groups a number is printed in stay, the letters that close it included.
        for (text, whole) in [
            ("Tracking number: RR 123 456 785 FR from La Poste", "RR 123 456 785 FR"),
            ("1Z 999 AA1 01 2345 6784 from UPS", "1Z 999 AA1 01 2345 6784"),
            ("0034 0434 1234 5678 and more", "0034 0434 1234 5678"),
            ("1234 5678 90 AB", "1234 5678 90 AB"),
            ("1234 5678 ABC DEF", "1234 5678 ABC DEF"),
        ] {
            XCTAssertEqual(catalog.parse(text).trackingNumber, whole, text)
        }
        // A carrier's name beside its number, apart or glued.
        for text in ["DPD 01234567890128", "01234567890128 DPD", "01234567890128DPD", "DPD01234567890128"] {
            XCTAssertEqual(catalog.parse(text).trackingNumber, "01234567890128", text)
            XCTAssertEqual(catalog.parse(text).carrier, .dpdDe, text)
        }
    }

    func testReadsNoSingleNumberFromTwoJoinedByAWord() {
        for word in ["or", "oder", "ou", "o", "of", "lub", "OR"] {
            let text = "5555666677 \(word) 7777888899"
            XCTAssertEqual(catalog.parse(text).trackingNumber, "", text)
            XCTAssertEqual(catalog.parse(text).source, TrackingInputMatch.Source.none, text)
        }
    }

    func testParsesGeodisHashLinkAndExposesFrenchCarriersInThePicker() {
        let parsed = catalog.parse(
            "https://espace-client.geodis.com/services/destinataires/#/fr/suivi/1G123GEODIS0"
        )
        XCTAssertEqual(parsed.trackingNumber, "1G123GEODIS0")
        XCTAssertEqual(parsed.carrier, .geodis)
        XCTAssertEqual(parsed.source, .link)
        for carrier in [
            CarrierID.dpdFr, .mondialRelay, .relaisColis,
            .laPoste, .chronopost, .glsFr, .colisPrive, .geodis,
            .swissPostCargo, .glsCh, .colisweb, .cChezVous,
            .heppner, .ciblex, .paack,
        ] {
            XCTAssertTrue(catalog.selectableCarriers.contains(carrier), carrier.rawValue)
            XCTAssertTrue(catalog.tracksAutomatically(carrier), carrier.rawValue)
        }
        XCTAssertTrue(catalog.selectableCarriers.contains(.asendia))
        for carrier in [CarrierID.asendia, .fedex, .shipup] {
            XCTAssertTrue(catalog.tracksAutomatically(carrier), carrier.rawValue)
        }
    }

    /// Add and Change carrier are held off without a link only for the carriers of the shared list that need one.
    func testOnlyACarrierThatNeedsALinkHoldsTheParcelBackWithoutOne() throws {
        // Synthetic numbers of the shapes the carriers ask a link for; a carrier with a shape of its own needs one more.
        let numbers = ["TESTPARCEL123", "9999012345678", "4820391756"]
        var optional: [CarrierID: Bool] = [:]
        for carrier in catalog.selectableCarriers
        where (catalog.info(for: carrier).tracking.requirements ?? []).contains(where: { $0.field == .trackingURL }) {
            let link = try XCTUnwrap(
                numbers.lazy.compactMap { number in
                    self.catalog.requirements(for: carrier, trackingNumber: number).first { $0.field == .trackingURL }
                }.first,
                carrier.rawValue
            )
            optional[carrier] = link.isOptional
            XCTAssertEqual(link.isSatisfied(byLink: ""), link.isOptional, carrier.rawValue)
            XCTAssertEqual(link.isSatisfied(byLink: " "), link.isOptional, carrier.rawValue)
            // A link that is typed must still be a secure web address.
            XCTAssertFalse(link.isSatisfied(byLink: "http://example.com/shared/1"), carrier.rawValue)
            XCTAssertFalse(link.isSatisfied(byLink: "example"), carrier.rawValue)
            XCTAssertFalse(link.isSatisfied(byLink: "https://"), carrier.rawValue)
            XCTAssertTrue(link.isSatisfied(byLink: " https://example.com/shared/1 "), carrier.rawValue)
        }
        XCTAssertEqual(optional[.planzer], false)
        XCTAssertEqual(optional[CarrierID(rawValue: "post-haste")], true)
    }

    func testCountrySpecificPostcodeRequirementsNormalizeAndValidate() throws {
        let glsGermany = try XCTUnwrap(
            catalog.requirements(for: .glsDe, trackingNumber: "123456789018")
                .first(where: { $0.field == .dpdPostcode })
        )
        // GLS Germany delivers abroad too: any country's postcode.
        XCTAssertTrue(glsGermany.takesAnyPostcode)
        XCTAssertTrue(glsGermany.accepts("8000"))
        XCTAssertTrue(glsGermany.accepts("01067"))
        XCTAssertTrue(glsGermany.accepts("SW1A 1AA"))
        XCTAssertFalse(glsGermany.accepts("12"))
        XCTAssertFalse(glsGermany.isOptional)
        XCTAssertFalse(glsGermany.isSatisfied(by: ""))
        XCTAssertEqual(catalog.info(for: .unknown, language: .en).displayName, "Unknown carrier")
        XCTAssertEqual(catalog.info(for: .unknown, language: .fr).displayName, "Transporteur inconnu")
        let dpd = try XCTUnwrap(
            catalog.requirements(for: .dpd, trackingNumber: "19999999999980")
                .first(where: { $0.field == .dpdPostcode })
        )
        // DPD delivers abroad too: any country's postcode, as that country writes it.
        XCTAssertNil(dpd.placeholder)
        XCTAssertEqual(dpd.maxLength, 12)
        XCTAssertEqual(dpd.normalizedValue(" sw1a  1aa "), "SW1A 1AA")
        XCTAssertEqual(dpd.typedValue("sw1a "), "SW1A ")
        XCTAssertEqual(dpd.typedValue("sw1a  "), "SW1A ")
        XCTAssertEqual(dpd.typedValue(" "), "")
        XCTAssertEqual(dpd.typedValue("123456789012 "), "123456789012")
        for postcode in ["8000", "75001", "SW1A 1AA", "1012 AB", "00-001", "sw1a 1aa "] {
            XCTAssertTrue(dpd.accepts(postcode), postcode)
        }
        for postcode in ["12", "ABCDE", "75001/2", "75 - 001", "1234567890123"] {
            XCTAssertFalse(dpd.accepts(postcode), postcode)
        }
        // DPD tracks without the postcode; one that is typed must still be valid.
        XCTAssertTrue(dpd.isOptional)
        XCTAssertTrue(dpd.isSatisfied(by: ""))
        XCTAssertTrue(dpd.isSatisfied(by: "  "))
        XCTAssertTrue(dpd.isSatisfied(by: "8000"))
        XCTAssertFalse(dpd.isSatisfied(by: "80"))

        // The example is the device's country, then the carrier's own.
        XCTAssertEqual(catalog.postcodeExample(for: .dpd, requirement: dpd, region: "FR"), "75001")
        XCTAssertEqual(catalog.postcodeExample(for: .dpd, requirement: dpd, region: "gb"), "SW1A 1AA")
        XCTAssertEqual(catalog.postcodeExample(for: .dpd, requirement: dpd, region: "BR"), "8000")
        XCTAssertEqual(catalog.postcodeExample(for: .dpd, requirement: dpd, region: nil), "8000")
        XCTAssertTrue(dpd.startsWithNumberKeys(example: "75001"))
        XCTAssertFalse(dpd.startsWithNumberKeys(example: "SW1A 1AA"))
        for example in CarrierCatalog.postcodeExamples.values {
            XCTAssertTrue(dpd.accepts(example), example)
        }

        // A national network keeps its own shape and example wherever the device is.
        let dpdGermany = try XCTUnwrap(
            catalog.requirements(for: .dpdDe, trackingNumber: "19999999999980")
                .first(where: { $0.field == .dpdPostcode })
        )
        XCTAssertEqual(catalog.postcodeExample(for: .dpdDe, requirement: dpdGermany, region: "FR"), "10115")
        XCTAssertEqual(dpdGermany.typedValue("10 115 "), "10115")
        XCTAssertFalse(dpdGermany.accepts("8000"))
        XCTAssertFalse(dpdGermany.startsWithNumberKeys(example: "10115"))

        let mondialRelay = try XCTUnwrap(
            catalog.requirements(for: .mondialRelay, trackingNumber: "76434219")
                .first(where: { $0.field == .dpdPostcode })
        )
        // Mondial Relay asks for it on eight-digit shipment numbers only, in any country's form.
        XCTAssertTrue(mondialRelay.takesAnyPostcode)
        XCTAssertNil(mondialRelay.placeholder)
        XCTAssertEqual(mondialRelay.maxLength, 12)
        XCTAssertEqual(mondialRelay.normalizedValue(" 1012  ab "), "1012 AB")
        XCTAssertTrue(mondialRelay.accepts("75001"))
        XCTAssertTrue(mondialRelay.accepts("8000"))
        XCTAssertFalse(mondialRelay.isOptional)
        XCTAssertFalse(mondialRelay.isSatisfied(by: ""))
        XCTAssertTrue(catalog.requirements(for: .mondialRelay, trackingNumber: "1234567890").isEmpty)
        // Its own link with the shop's brand stands for the postcode (synthetic brand and number).
        let branded = catalog.parse("https://www.mondialrelay.com/en-gb/parcel-tracking/?ens=ZZSHOP01&exp=12345678")
        XCTAssertEqual(branded.carrier, .mondialRelay)
        XCTAssertNotNil(branded.trackingURL)
        XCTAssertTrue(catalog.requirements(for: .mondialRelay, trackingNumber: "12345678", link: branded.trackingURL).isEmpty)
        XCTAssertEqual(catalog.standInLink(for: .mondialRelay, trackingNumber: "12345678", link: branded.trackingURL), branded.trackingURL)
        XCTAssertNil(catalog.parse("https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=12345678").trackingURL)

        let gls = try XCTUnwrap(
            catalog.requirements(for: .glsCh, trackingNumber: "999999999916")
                .first(where: { $0.field == .dpdPostcode })
        )
        XCTAssertTrue(gls.accepts("8000"))
        XCTAssertFalse(gls.accepts("75001"))
        XCTAssertFalse(gls.isOptional)
        XCTAssertFalse(gls.isSatisfied(by: ""))

        let heppner = try XCTUnwrap(
            catalog.requirements(for: .heppner, trackingNumber: "99999980")
                .first(where: { $0.field == .dpdPostcode })
        )
        XCTAssertTrue(heppner.accepts("1201"))
        XCTAssertTrue(heppner.accepts("75001"))
        XCTAssertFalse(heppner.isOptional)
        XCTAssertFalse(heppner.isSatisfied(by: ""))

        let paack = try XCTUnwrap(
            catalog.requirements(for: .paack, trackingNumber: "PAACK12345")
                .first(where: { $0.field == .dpdPostcode })
        )
        XCTAssertTrue(paack.accepts("1234-567"))
        XCTAssertFalse(paack.accepts("12--345"))
        XCTAssertFalse(paack.accepts("ABC"))
        XCTAssertEqual(paack.normalizedValue("sw1a 1aa"), "SW1A1AA")
    }

    func testOptionalPostcodeHelpSaysWhatThePostcodeGives() {
        XCTAssertEqual(catalog.optionalPostcodeHelpKey(.dpd), "add.requirement.dpdPostcodeOptionalHelp")
        // GLS's own tracker shows no scans at all without it.
        XCTAssertEqual(catalog.optionalPostcodeHelpKey(CarrierID(rawValue: "gls-at")), "add.requirement.glsPostcodeOptionalHelp")
        XCTAssertEqual(catalog.optionalPostcodeHelpKey(CarrierID(rawValue: "gls-pl")), "add.requirement.glsPostcodeOptionalHelp")
        XCTAssertEqual(catalog.optionalPostcodeHelpKey(CarrierID(rawValue: "asendia")), "add.requirement.glsPostcodeOptionalHelp")
        for carrier in ["arrow-xl", "paack", "xdp", "dx", "relaytech", "trunkrs", "gebrueder-weiss", "a-tu-hora-express"] {
            XCTAssertEqual(catalog.optionalPostcodeHelpKey(CarrierID(rawValue: carrier)), "add.requirement.postcodeOnlyOptionalHelp", carrier)
        }
        XCTAssertEqual(catalog.optionalPostcodeHelpKey(CarrierID(rawValue: "spring-gds")), "add.requirement.postnlPostcodeOptionalHelp")
        XCTAssertEqual(catalog.optionalPostcodeHelpKey(CarrierID(rawValue: "dhl")), "add.requirement.dhlPostcodeOptionalHelp")
        XCTAssertEqual(catalog.optionalPostcodeHelpKey(CarrierID(rawValue: "canpar")), "add.requirement.canparPostcodeOptionalHelp")
    }

    func testARememberedPostcodeBringsItsCountryToAFieldThatReadsIt() throws {
        let mondialRelay = try XCTUnwrap(catalog.requirements(for: .mondialRelay, trackingNumber: "76434219").first { $0.field == .dpdPostcode })
        let gls = try XCTUnwrap(catalog.requirements(for: .glsCh, trackingNumber: "999999999916").first { $0.field == .dpdPostcode })
        let belgian = GivenPostcode(carrier: .springGDS, postcode: "1000", country: "BE")
        // The country it was given from goes with it, the carrier's home included; one given to a carrier that reads the
        // country and kept without it is from a country not known.
        XCTAssertEqual(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay, among: [belgian]),
                       GivenPostcode(carrier: .springGDS, postcode: "1000", country: "BE"))
        XCTAssertEqual(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay,
                                                  among: [GivenPostcode(carrier: .mondialRelay, postcode: "75001", country: "FR")])?.country, "FR")
        XCTAssertNil(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay,
                                                among: [GivenPostcode(carrier: .mondialRelay, postcode: "75001")]))
        XCTAssertEqual(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay,
                                                  among: [GivenPostcode(carrier: .glsCh, postcode: "8000")])?.country, "CH")
        // The carrier's own still comes first; a country the reader named takes only a postcode from there.
        let french = GivenPostcode(carrier: .mondialRelay, postcode: "75001", country: "FR")
        XCTAssertEqual(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay, among: [belgian, french])?.postcode, "75001")
        XCTAssertEqual(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay, among: [french, belgian], chosen: "BE")?.postcode, "1000")
        XCTAssertNil(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay, among: [french, belgian], chosen: "LU"))
        // A field that reads no country takes its own shapes, whatever country the postcode came from, and names none.
        XCTAssertEqual(catalog.rememberedPostcode(for: .glsCh, requirement: gls, among: [belgian]),
                       GivenPostcode(carrier: .springGDS, postcode: "1000"))
    }

    func testTheAccountsSettingsPostcodeComesFirstWhereItFits() throws {
        let mondialRelay = try XCTUnwrap(catalog.requirements(for: .mondialRelay, trackingNumber: "76434219").first { $0.field == .dpdPostcode })
        let gls = try XCTUnwrap(catalog.requirements(for: .glsCh, trackingNumber: "999999999916").first { $0.field == .dpdPostcode })
        let dpd = try XCTUnwrap(catalog.requirements(for: .dpd, trackingNumber: "19999999999980").first { $0.field == .dpdPostcode })
        let dpdGroup = CarrierID(rawValue: "dpd-group")
        let anyDPD = try XCTUnwrap(catalog.requirements(for: dpdGroup, trackingNumber: "19999999999980").first { $0.field == .dpdPostcode })
        let ownFrench = GivenPostcode(carrier: .mondialRelay, postcode: "75002", country: "FR")
        let ownSwiss = GivenPostcode(carrier: .glsCh, postcode: "8004")

        // Ahead of the postcode given the same carrier, with its country where the lookup reads it, as the field takes it.
        let paris = DeliveryPostcode(postcode: "75001", country: "FR")
        XCTAssertEqual(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay, among: [ownFrench], settings: paris),
                       GivenPostcode(carrier: .mondialRelay, postcode: "75001", country: "FR"))
        // Mondial Relay takes any country's postcode with its country: a Swiss one too, in its own shape.
        XCTAssertEqual(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay, among: [ownFrench],
                                                  settings: DeliveryPostcode(postcode: "8001", country: "CH")),
                       GivenPostcode(carrier: .mondialRelay, postcode: "8001", country: "CH"))
        // A country the reader picked beside the field takes only a postcode from there.
        XCTAssertEqual(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay, among: [ownFrench], chosen: "FR",
                                                  settings: DeliveryPostcode(postcode: "1000", country: "BE")), ownFrench)
        XCTAssertNil(catalog.settingsPostcode(paris, for: .mondialRelay, requirement: mondialRelay, chosen: "BE"))

        // A lookup that reads the postcode alone takes one from the carrier's own countries, or any country's where its
        // field takes any country's postcode (DPD Switzerland's), and names none.
        let zurich = DeliveryPostcode(postcode: "8001", country: "CH")
        XCTAssertEqual(catalog.rememberedPostcode(for: .glsCh, requirement: gls, among: [ownSwiss], settings: zurich),
                       GivenPostcode(carrier: .glsCh, postcode: "8001"))
        XCTAssertEqual(catalog.rememberedPostcode(for: .glsCh, requirement: gls, among: [ownSwiss], settings: paris), ownSwiss)
        XCTAssertEqual(catalog.rememberedPostcode(for: .dpd, requirement: dpd, among: [], settings: zurich),
                       GivenPostcode(carrier: .dpd, postcode: "8001"))
        XCTAssertEqual(catalog.rememberedPostcode(for: .dpd, requirement: dpd, among: [], settings: paris),
                       GivenPostcode(carrier: .dpd, postcode: "75001"))
        // Any country, where the catalog lists none for the carrier.
        XCTAssertEqual(catalog.rememberedPostcode(for: dpdGroup, requirement: anyDPD, among: [], settings: paris),
                       GivenPostcode(carrier: dpdGroup, postcode: "75001"))

        // Its shape must fit the field, as the others must: five digits fill no Swiss four-digit field.
        XCTAssertEqual(catalog.rememberedPostcode(for: .glsCh, requirement: gls, among: [ownSwiss],
                                                  settings: DeliveryPostcode(postcode: "80011", country: "CH")), ownSwiss)
        // Written as the field takes it.
        XCTAssertEqual(catalog.settingsPostcode(DeliveryPostcode(postcode: "sw1a  1aa", country: "gb"), for: .mondialRelay,
                                                requirement: mondialRelay)?.postcode, "SW1A 1AA")

        // The add sheet fills a required field from it and offers it for an optional one.
        var fields = CarrierPostcodes()
        fields.prepare(.glsCh, requirement: gls, among: [ownSwiss], settings: zurich, catalog: catalog)
        XCTAssertEqual(fields[.glsCh], "8001")
        XCTAssertEqual(CarrierPostcodes().offering(.dpd, requirement: dpd, among: [], settings: zurich, catalog: catalog)?.postcode, "8001")
        // Without it (a guest, the demo), the old order stands.
        var guest = CarrierPostcodes()
        guest.prepare(.glsCh, requirement: gls, among: [ownSwiss], catalog: catalog)
        XCTAssertEqual(guest[.glsCh], "8004")
    }

    func testARememberedPostcodeGivenToACarrierThatTakesAnyCountrysBringsNoCountry() throws {
        let mondialRelay = try XCTUnwrap(catalog.requirements(for: .mondialRelay, trackingNumber: "76434219").first { $0.field == .dpdPostcode })
        let postNL = try XCTUnwrap(catalog.requirements(for: .springGDS, trackingNumber: "3SABCD826405193").first { $0.field == .dpdPostcode })
        let dpdGermany = CarrierID(rawValue: "dpd-de")
        // DPD Switzerland, DHL Germany and GLS Germany read the postcode alone, from any country: a French one given them
        // is not Swiss or German.
        for carrier in [CarrierID.dpd, .dhl, .glsDe] {
            let french = [GivenPostcode(carrier: carrier, postcode: "75001")]
            XCTAssertNil(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay, among: french), "\(carrier.rawValue)")
            XCTAssertNil(catalog.rememberedPostcode(for: .springGDS, requirement: postNL, among: french), "\(carrier.rawValue)")
        }
        // DPD Germany takes German postcodes only.
        XCTAssertEqual(catalog.rememberedPostcode(for: .springGDS, requirement: postNL, among: [GivenPostcode(carrier: dpdGermany, postcode: "10115")]),
                       GivenPostcode(carrier: dpdGermany, postcode: "10115", country: "DE"))
        // A country recorded with it still wins.
        XCTAssertEqual(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay,
                                                  among: [GivenPostcode(carrier: .dpd, postcode: "75001", country: "FR")])?.country, "FR")

        // The rule itself: recorded, else the home of a carrier that reads the country, else the home of one whose
        // field takes only its own countries' postcodes.
        XCTAssertEqual(catalog.givenPostcodeCountry(GivenPostcode(carrier: .dpd, postcode: "75001", country: "fr")), "FR")
        XCTAssertEqual(catalog.givenPostcodeCountry(GivenPostcode(carrier: .mondialRelay, postcode: "75001")), "FR")
        XCTAssertEqual(catalog.givenPostcodeCountry(GivenPostcode(carrier: .springGDS, postcode: "1012 AB")), "NL")
        XCTAssertEqual(catalog.givenPostcodeCountry(GivenPostcode(carrier: dpdGermany, postcode: "10115")), "DE")
        XCTAssertEqual(catalog.givenPostcodeCountry(GivenPostcode(carrier: .glsCh, postcode: "8004")), "CH")
        XCTAssertNil(catalog.givenPostcodeCountry(GivenPostcode(carrier: .dpd, postcode: "75001")))
        XCTAssertNil(catalog.givenPostcodeCountry(GivenPostcode(carrier: .dhl, postcode: "75001")))

        // A postcode this iPhone remembered for a carrier that reads the country, kept without one, was kept before the
        // home country was kept too: it may be another country's (a Spanish "28001" sent to Mondial Relay as Spanish),
        // so its country is not known and it fills no such field, as on the web.
        XCTAssertNil(catalog.givenPostcodeCountry(GivenPostcode(carrier: .mondialRelay, postcode: "28001"), homeUnrecorded: false))
        XCTAssertNil(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay,
                                                among: [GivenPostcode(carrier: .mondialRelay, postcode: "28001")]))
        XCTAssertEqual(catalog.rememberedPostcode(for: .mondialRelay, requirement: mondialRelay,
                                                  among: [GivenPostcode(carrier: .mondialRelay, postcode: "75002", country: "FR")]),
                       GivenPostcode(carrier: .mondialRelay, postcode: "75002", country: "FR"))
        // An account parcel's postcode stored without a country is from its carrier's home.
        let account = Parcel(id: UUID(), trackingNumber: "76434219", label: "", carrier: .mondialRelay, createdAt: "2026-10-01T08:00:00Z",
                             syncStatus: .ok, dpdPostcode: "75002", notificationsMuted: false)
        XCTAssertEqual(GivenPostcode.candidates(parcels: [account], remembered: [], catalog: catalog),
                       [GivenPostcode(carrier: .mondialRelay, postcode: "75002", country: "FR")])
    }

    func testThePostcodeSuggestedIsTheNewestThatFitsTheCarriersOwnFirst() throws {
        func requirement(_ carrier: CarrierID, _ number: String) throws -> CarrierRequirement {
            try XCTUnwrap(catalog.requirements(for: carrier, trackingNumber: number).first { $0.field == .dpdPostcode })
        }
        func parcel(_ carrier: CarrierID, _ postcode: String?, day: Int) -> Parcel {
            Parcel(id: UUID(), trackingNumber: "TESTPARCEL123", label: "", carrier: carrier, createdAt: "2026-10-0\(day)T08:00:00Z",
                   syncStatus: .ok, dpdPostcode: postcode, notificationsMuted: false)
        }
        func given(_ parcels: [Parcel], remembered: [GivenPostcode] = []) -> [GivenPostcode] {
            GivenPostcode.candidates(parcels: parcels, remembered: remembered)
        }
        // Mondial Relay and DPD take any country's postcode; GLS Switzerland, Heppner and DPD Germany their countries'.
        let dpd = try requirement(.dpd, "19999999999980")
        let mondialRelay = try requirement(.mondialRelay, "76434219")
        let gls = try requirement(.glsCh, "999999999916")
        let heppner = try requirement(.heppner, "99999980")
        let dpdGermany = try requirement(.dpdDe, "19999999999980")

        // The carrier's own postcode wins over a newer one given to another carrier.
        let parcels = given([parcel(.mondialRelay, "75002", day: 1), parcel(.glsCh, "8000", day: 2), parcel(.dpd, "75001", day: 3)])
        XCTAssertEqual(mondialRelay.suggestedPostcode(for: .mondialRelay, among: parcels), "75002")
        XCTAssertEqual(gls.suggestedPostcode(for: .glsCh, among: parcels), "8000")
        XCTAssertEqual(dpd.suggestedPostcode(for: .dpd, among: given([parcel(.dpd, "75001", day: 1), parcel(.dpd, "75002", day: 2)])), "75002")
        // Otherwise the newest one given to any carrier, as the field takes it.
        XCTAssertEqual(heppner.suggestedPostcode(for: .heppner, among: parcels), "75001")
        XCTAssertEqual(mondialRelay.suggestedPostcode(for: .mondialRelay, among: given([parcel(.dpd, "75001", day: 1)])), "75001")
        XCTAssertEqual(dpd.suggestedPostcode(for: .dpd, among: given([parcel(.glsDe, " sw1a  1aa ", day: 1)])), "SW1A 1AA")

        // One that does not fit is passed over, even the carrier's own.
        XCTAssertNil(dpdGermany.suggestedPostcode(for: .dpdDe, among: given([parcel(.glsCh, "8000", day: 1)])))
        XCTAssertNil(gls.suggestedPostcode(for: .glsCh, among: given([parcel(.mondialRelay, "75001", day: 1)])))
        XCTAssertEqual(gls.suggestedPostcode(for: .glsCh, among: given([parcel(.glsCh, "8000", day: 1), parcel(.glsCh, "75001", day: 2)])), "8000")
        let abroad = given([parcel(.dpd, "75001", day: 1), parcel(.dpd, "8000", day: 2), parcel(.dpd, "1012 AB", day: 3)])
        XCTAssertEqual(dpd.suggestedPostcode(for: .dpd, among: abroad), "1012 AB")
        XCTAssertEqual(mondialRelay.suggestedPostcode(for: .mondialRelay, among: abroad), "1012 AB")
        XCTAssertEqual(gls.suggestedPostcode(for: .glsCh, among: abroad), "8000")
        XCTAssertEqual(dpdGermany.suggestedPostcode(for: .dpdDe, among: abroad), "75001")
        // It must fit as written: "1012 AB" is not "1012", nor "00-001" "00001", nor "75 001" "75001".
        XCTAssertNil(gls.suggestedPostcode(for: .glsCh, among: given([parcel(.dpd, "1012 AB", day: 1)])))
        XCTAssertNil(dpdGermany.suggestedPostcode(for: .dpdDe, among: given([parcel(.mondialRelay, "00-001", day: 1)])))
        XCTAssertNil(heppner.suggestedPostcode(for: .heppner, among: given([parcel(.dpd, "75 001", day: 1)])))

        XCTAssertNil(dpd.suggestedPostcode(for: .dpd, among: given([parcel(.dpd, nil, day: 1)])))
        XCTAssertNil(dpd.suggestedPostcode(for: .dpd, among: []))

        // The account's parcels come first, newest first, then what this iPhone remembers, in its order.
        let remembered = [GivenPostcode(carrier: .mondialRelay, postcode: "1012 AB"), GivenPostcode(carrier: .glsCh, postcode: "3000")]
        let both = given([parcel(.dpd, "75001", day: 1), parcel(.glsCh, "8000", day: 2), parcel(.dpd, nil, day: 3)], remembered: remembered)
        XCTAssertEqual(both, [GivenPostcode(carrier: .glsCh, postcode: "8000"), GivenPostcode(carrier: .dpd, postcode: "75001")] + remembered)
        XCTAssertEqual(gls.suggestedPostcode(for: .glsCh, among: both), "8000")
        XCTAssertEqual(heppner.suggestedPostcode(for: .heppner, among: both), "8000")
        XCTAssertEqual(dpdGermany.suggestedPostcode(for: .dpdDe, among: both), "75001")
        XCTAssertEqual(mondialRelay.suggestedPostcode(for: .mondialRelay, among: both), "1012 AB", "The carrier's own, though only remembered")
        XCTAssertEqual(gls.suggestedPostcode(for: .glsCh, among: given([], remembered: remembered)), "3000")
    }

    func testAPostcodeCanBeFromAnotherCountryThanTheCarriersOwn() throws {
        func requirement(_ carrier: CarrierID, _ number: String) throws -> CarrierRequirement {
            try XCTUnwrap(catalog.requirements(for: carrier, trackingNumber: number).first { $0.field == .dpdPostcode })
        }
        // PostNL's 3S labels take any country's postcode, Heppner its four countries' shapes, DPD Germany Germany's.
        // DPD takes any country's too, but reads the postcode alone, as Heppner does.
        let postNL = try requirement(.springGDS, "3SABCD1234567")
        let heppner = try requirement(.heppner, "99999980")
        let dpdGermany = try requirement(.dpdDe, "19999999999980")
        let dpd = try requirement(.dpd, "06080000000001")
        XCTAssertEqual(catalog.homeCountry(of: .springGDS), "NL")

        // Any real country, or the carrier's own, where the carrier's lookup reads it. Otherwise, or for a field that
        // takes one alone, no choice is offered.
        let any = catalog.postcodeCountries(for: .springGDS, requirement: postNL)
        for country in ["NL", "BE", "LU", "GB", "XK"] { XCTAssertTrue(any.contains(country), country) }
        for code in ["EU", "EZ", "UN", "ZZ", "IC", "AC", "419"] { XCTAssertFalse(any.contains(code), code) }
        XCTAssertEqual(catalog.postcodeCountries(for: .heppner, requirement: heppner), ["FR"])
        XCTAssertEqual(catalog.postcodeCountries(for: .dpd, requirement: dpd), ["CH"])
        XCTAssertEqual(catalog.postcodeCountries(for: .dpdDe, requirement: dpdGermany), ["DE"])

        // The menu lists the carrier's own first, then the others by name in the app's language.
        let choices = catalog.postcodeCountryChoices(for: .springGDS, requirement: postNL, language: .fr)
        XCTAssertEqual(choices.own, ["NL"])
        XCTAssertEqual(Set(choices.own + choices.others), Set(any))
        let names = choices.others.map { TrackingLocation.countryName($0, language: .fr) }
        XCTAssertEqual(names, names.sorted { $0.compare($1, locale: AppLanguage.fr.locale) == .orderedAscending })
        XCTAssertEqual(catalog.postcodeCountryChoices(for: .heppner, requirement: heppner, language: .fr).others, [])

        // A postcode from the carrier's home keeps its field; one from abroad takes any country's shape and that
        // country's example, or none rather than the carrier's.
        XCTAssertEqual(catalog.postcodeRequirement(postNL, for: .springGDS, country: "NL"), postNL)
        XCTAssertFalse(postNL.accepts("1000"))
        XCTAssertEqual(catalog.postcodeExample(for: .springGDS, requirement: postNL, region: "NL"), "1234 AB")
        let belgian = catalog.postcodeRequirement(postNL, for: .springGDS, country: "BE")
        for postcode in ["1000", "1012 AB", "L-1009"] { XCTAssertTrue(belgian.accepts(postcode), postcode) }
        for postcode in ["12", "ABCDE", "1234567890123"] { XCTAssertFalse(belgian.accepts(postcode), postcode) }
        XCTAssertEqual(belgian.normalizedValue(" l-1009 "), "L-1009")
        XCTAssertEqual(belgian.inputMode, "text")
        XCTAssertTrue(belgian.isOptional)
        XCTAssertEqual(catalog.postcodeExample(for: .springGDS, requirement: belgian, region: "BE"), "1000")
        let emirati = catalog.postcodeRequirement(postNL, for: .springGDS, country: "AE")
        XCTAssertNil(catalog.postcodeExample(for: .springGDS, requirement: emirati, region: "AE"))
        XCTAssertEqual(catalog.postcodeRequirement(heppner, for: .heppner, country: "BE"), heppner)
        XCTAssertEqual(catalog.postcodeRequirement(dpd, for: .dpd, country: "FR"), dpd)

        // Only a postcode from abroad goes with its country: one from home goes as it always has.
        XCTAssertNil(catalog.sentPostcodeCountry("NL", postcode: "1012 AB", for: .springGDS))
        XCTAssertEqual(catalog.sentPostcodeCountry("BE", postcode: "1000", for: .springGDS), "BE")
        XCTAssertNil(catalog.sentPostcodeCountry("BE", postcode: " ", for: .springGDS))
        XCTAssertNil(catalog.sentPostcodeCountry("BE", postcode: nil, for: .springGDS))

        // A new postcode starts on the parcel's destination, then the device's region, among those the field takes,
        // else on the carrier's home.
        XCTAssertEqual(catalog.initialPostcodeCountry(for: .springGDS, requirement: postNL, region: "BE"), "BE")
        XCTAssertEqual(catalog.initialPostcodeCountry(for: .springGDS, requirement: postNL, region: nil), "NL")
        XCTAssertEqual(catalog.initialPostcodeCountry(for: .heppner, requirement: heppner, region: "be"), "FR")
        XCTAssertEqual(catalog.initialPostcodeCountry(for: .dpd, requirement: dpd, region: "FR"), "CH")
        XCTAssertEqual(catalog.initialPostcodeCountry(for: .dpdDe, requirement: dpdGermany, region: "FR"), "DE")
        func parcel(_ carrier: CarrierID, postcode: String?, data: CarrierData?) -> Parcel {
            Parcel(id: UUID(), trackingNumber: "3SABCD1234567", label: "", carrier: carrier, createdAt: "2026-10-01T08:00:00Z",
                   syncStatus: .ok, dpdPostcode: postcode, carrierData: data, notificationsMuted: false)
        }
        let abroad = CarrierData(postcodeCountry: PostcodeCountry(postcode: "1000", country: "BE"), destinationCountry: "LU")
        func initial(_ parcel: Parcel) -> String? {
            catalog.initialPostcodeCountry(for: .springGDS, requirement: postNL, parcel: parcel, region: "FR")
        }
        XCTAssertEqual(initial(parcel(.unknown, postcode: nil, data: abroad)), "LU")
        XCTAssertEqual(initial(parcel(.dpd, postcode: "1000", data: abroad)), "LU", "Another carrier's postcode")
        // The parcel's own postcode keeps the country saved with it, or the carrier's home when none was.
        XCTAssertEqual(initial(parcel(.springGDS, postcode: "1000", data: abroad)), "BE")
        XCTAssertEqual(initial(parcel(.springGDS, postcode: "1012 AB", data: abroad)), "NL", "A postcode changed since")
        XCTAssertEqual(initial(parcel(.springGDS, postcode: "1012 AB", data: nil)), "NL")
    }

    func testAProvidersPostcodeRequestTakesTheCarriersOwnPostcodeField() throws {
        func parcel(_ carrier: CarrierID, _ number: String, asked: Bool = true) -> Parcel {
            let routing = CarrierDataRouting(providerInputNeeded: ProviderInputNeeded(provider: "17TRACK", field: .dpdPostcode))
            return Parcel(id: UUID(), trackingNumber: number, label: "", carrier: carrier, createdAt: "2026-10-01T08:00:00Z",
                          syncStatus: .ok, carrierData: asked ? CarrierData(routing: routing) : nil, notificationsMuted: false)
        }
        func request(_ parcel: Parcel, carrier: CarrierID? = nil) -> ProviderPostcodeRequest? {
            let carrier = carrier ?? parcel.carrier
            return ProviderPostcodeRequest(parcel: parcel, carrier: carrier,
                                           requirements: catalog.requirements(for: carrier, trackingNumber: parcel.trackingNumber))
        }

        // PostNL's optional postcode answers it, required: every provider receives it, so it is sent as the parcel's.
        let postNL = parcel(.springGDS, "3SABCD826405193")
        let fields = catalog.requirements(for: .springGDS, trackingNumber: postNL.trackingNumber)
        XCTAssertEqual(fields.map(\.field), [.dpdPostcode])
        XCTAssertTrue(fields[0].isOptional)
        let inField = try XCTUnwrap(request(postNL))
        XCTAssertEqual(inField.provider, "17TRACK")
        XCTAssertTrue(inField.inCarrierField)
        let required = try XCTUnwrap(inField.requiring(fields).first { $0.field == .dpdPostcode })
        XCTAssertFalse(required.isOptional)
        XCTAssertFalse(required.isSatisfied(by: ""))
        XCTAssertTrue(required.isSatisfied(by: "1234 AB"))
        XCTAssertEqual(required.normalizedValue(" 1234 ab "), "1234 AB")
        XCTAssertNil(inField.providerPostcode("1234 AB"), "No postcode for the provider alone")
        // The field keeps its shape for a postcode from abroad.
        let belgian = catalog.postcodeRequirement(fields[0], for: .springGDS, country: "BE")
        XCTAssertFalse(try XCTUnwrap(inField.requiring([belgian]).first).isOptional)

        // A carrier taking no postcode leaves the request a field of its own, sent to the provider alone.
        let seur = parcel(.seur, "TESTPARCEL123")
        XCTAssertEqual(catalog.requirements(for: .seur, trackingNumber: seur.trackingNumber), [])
        let ownField = try XCTUnwrap(request(seur))
        XCTAssertFalse(ownField.inCarrierField)
        XCTAssertEqual(ownField.providerPostcode(" 28001 "), "28001")
        XCTAssertEqual(ownField.providerPostcode("1234 ab"), "1234 AB")
        XCTAssertNil(ownField.providerPostcode("12"))
        XCTAssertNil(ownField.providerPostcode(""))

        // Nothing is asked under another carrier, nor without a request.
        XCTAssertNil(request(postNL, carrier: .dpd))
        XCTAssertNil(request(parcel(.springGDS, "3SABCD826405193", asked: false)))
    }

    @MainActor
    func testAProvidersRequestNamesTheParcelsPostcodeItAskedForOneWithAllTheSame() throws {
        func parcel(postcode: String?, refused: String?) -> Parcel {
            let needed = ProviderInputNeeded(provider: "17TRACK", field: .dpdPostcode, refusedPostcode: refused)
            return Parcel(id: UUID(), trackingNumber: "3SABCD826405193", label: "", carrier: .springGDS, createdAt: "2026-10-01T08:00:00Z",
                          syncStatus: .waiting, dpdPostcode: postcode,
                          carrierData: CarrierData(routing: CarrierDataRouting(providerInputNeeded: needed)), notificationsMuted: false)
        }
        func request(_ parcel: Parcel) throws -> ProviderPostcodeRequest {
            try XCTUnwrap(ProviderPostcodeRequest(parcel: parcel, carrier: parcel.carrier,
                                                  requirements: catalog.requirements(for: parcel.carrier, trackingNumber: parcel.trackingNumber)))
        }
        let refused = parcel(postcode: "1234 AB", refused: "1234 AB")
        XCTAssertEqual(refused.providerRefusedPostcode, "1234 AB")
        XCTAssertEqual(try request(refused).refusedPostcode, "1234 AB")
        // Changed since, the next check answers; without a postcode, the provider needs one.
        XCTAssertNil(parcel(postcode: "1234 AC", refused: "1234 AB").providerRefusedPostcode)
        XCTAssertNil(try request(parcel(postcode: nil, refused: nil)).refusedPostcode)
        // The list says the postcode wasn't found rather than asking for one.
        XCTAssertEqual(refused.displayStatus.key, "status.postcodeRefused")
        XCTAssertEqual(parcel(postcode: "1234 AC", refused: "1234 AB").displayStatus.key, "status.inputNeeded")
        XCTAssertEqual(parcel(postcode: nil, refused: nil).displayStatus.key, "status.inputNeeded")

        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        XCTAssertEqual(localizer.providerRequest("17TRACK", refused: "1234 AB"), "17TRACK didn’t find this parcel with postcode 1234 AB.")
        XCTAssertEqual(localizer.providerRequest("17TRACK", refused: nil), "17TRACK needs the delivery postcode to look up this parcel.")
        XCTAssertEqual(localizer.text(refused.displayStatus.key), "Not found with your postcode")
    }

    // Made-up numbers of trans-o-flex: a reference, and a barcode that ends in 49 and the postcode it is for.
    private static let transOFlexReference = "9000000001"
    private static let transOFlexBarcode = "123456789012345674910115"

    private func transOFlexLink(_ query: String) -> String { "https://www.trans-o-flex.com/sendungsverfolgung/tracking?\(query)" }

    /// As `addressForm` in src/lib/carriers.test.ts.
    func testTheAddressFormAsksForThePostcodeAndHouseNumberTogether() throws {
        let reference = Self.transOFlexReference
        func form(_ postcode: String? = nil, _ houseNumber: String? = nil, number: String = "9000000001", link: String? = nil) -> CarrierAddressForm? {
            catalog.addressForm(for: .transOFlex, trackingNumber: number, link: link, typed: TypedAddress(postcode: postcode, houseNumber: houseNumber))
        }
        let empty = try XCTUnwrap(form())
        XCTAssertEqual(empty.requirements.map(\.field), [.dpdPostcode, .houseNumber])
        XCTAssertTrue(empty.requirements.allSatisfy(\.isOptional))
        XCTAssertTrue(empty.together)
        XCTAssertEqual([empty.postcode, empty.houseNumber], ["", ""])
        XCTAssertFalse(empty.given)
        XCTAssertNil(empty.deliveryAddress)
        XCTAssertNil(empty.trackingURL)
        // One of the two finds nothing: each is needed as soon as the other is there.
        for half in [form("10115"), form(nil, "12a")] {
            XCTAssertEqual(half?.requirements.map(\.isOptional), [false, false])
            XCTAssertNil(half?.deliveryAddress)
        }
        XCTAssertEqual(form(" 10115 ", " 12a ")?.deliveryAddress, DeliveryAddress(postcode: "10115", houseNumber: "12a"))
        XCTAssertEqual(form("10115", "12  a")?.deliveryAddress, DeliveryAddress(postcode: "10115", houseNumber: "12 a"))
        // No address has it: nothing goes with the parcel.
        for wrong in ["Musterweg", "12a, Musterweg", "123456"] {
            XCTAssertNil(form("10115", wrong)?.deliveryAddress, wrong)
            XCTAssertEqual(form("10115", wrong)?.requirements.last?.isSatisfied(by: wrong), false, wrong)
        }
        XCTAssertNil(form("101", "12a")?.deliveryAddress)

        // A number that carries its postcode asks for the house number alone, typed with dashes and spaces or without.
        for number in [Self.transOFlexBarcode, "12345678901-2345674910115", "1234 5678 9012 3456 7491 0115"] {
            let alone = try XCTUnwrap(form(nil, "7", number: number))
            XCTAssertEqual(alone.requirements.map(\.field), [.houseNumber])
            XCTAssertFalse(alone.together)
            XCTAssertEqual(alone.deliveryAddress, DeliveryAddress(houseNumber: "7"))
        }
        // Any other carrier has no such form.
        for carrier in CarrierID.allCases where carrier != .transOFlex {
            XCTAssertNil(catalog.addressForm(for: carrier, trackingNumber: reference, link: nil), carrier.rawValue)
        }
    }

    func testTheAddressFormShowsWhatTheParcelsLinkCarriesAndKeepsItUntilSomethingIsTyped() throws {
        let reference = Self.transOFlexReference
        let kept = transOFlexLink("ref=\(reference)&type=ref&zip=10115&streetno=12+a")
        func form(_ link: String, _ postcode: String? = nil, _ houseNumber: String? = nil, number: String = "9000000001") throws -> CarrierAddressForm {
            try XCTUnwrap(catalog.addressForm(for: .transOFlex, trackingNumber: number, link: link,
                                              typed: TypedAddress(postcode: postcode, houseNumber: houseNumber)))
        }
        let given = try form(kept)
        XCTAssertEqual([given.postcode, given.houseNumber], ["10115", "12 a"])
        XCTAssertTrue(given.given)
        XCTAssertTrue(given.requirements.allSatisfy(\.isOptional))
        XCTAssertNil(given.deliveryAddress)
        XCTAssertEqual(given.trackingURL, kept)
        // Another house number sends the whole address, and no link beside it.
        XCTAssertEqual(try form(kept, nil, "14").deliveryAddress, DeliveryAddress(postcode: "10115", houseNumber: "14"))
        XCTAssertNil(try form(kept, nil, "14").trackingURL)
        // Emptied, the parcel keeps no address; with one of the two left, the other is still wanted.
        XCTAssertNil(try form(kept, "", "").trackingURL)
        XCTAssertNil(try form(kept, "", "").deliveryAddress)
        XCTAssertEqual(try form(kept, nil, "").requirements.map(\.isOptional), [false, false])

        // A shipper's link with the postcode alone still lacks the house number, and stays while the address isn't whole.
        let lacking = transOFlexLink("ref=\(reference)&type=ref&zip=10115")
        XCTAssertFalse(try form(lacking).given)
        XCTAssertEqual(try form(lacking).postcode, "10115")
        for (postcode, house) in [(nil, ""), ("10115 ", nil), ("10117", nil)] as [(String?, String?)] {
            XCTAssertEqual(try form(lacking, postcode, house).trackingURL, lacking)
            XCTAssertNil(try form(lacking, postcode, house).deliveryAddress)
        }
        // A field put back as the link has it, or emptied again, changes nothing.
        XCTAssertTrue(try form(lacking, "10115 ", "").requirements.allSatisfy(\.isOptional))
        XCTAssertTrue(try form(transOFlexLink("ref=\(Self.transOFlexBarcode)&type=barcode&streetno=7"), number: Self.transOFlexBarcode).given)
        // A link to another parcel's address is not this one's.
        XCTAssertEqual(try form(transOFlexLink("ref=9000000002&type=ref&zip=10115&streetno=12a")).houseNumber, "")
    }

    func testTheDemoWritesTheAddressIntoTheCarriersOwnLink() {
        XCTAssertEqual(catalog.addressLink(for: .transOFlex, trackingNumber: "90000 00001", address: DeliveryAddress(postcode: "10115", houseNumber: "12a")),
                       transOFlexLink("ref=9000000001&type=ref&zip=10115&streetno=12a"))
        XCTAssertNil(catalog.addressLink(for: .transOFlex, trackingNumber: "9000000001", address: DeliveryAddress(houseNumber: "12a")))
        XCTAssertNil(catalog.addressLink(for: .dhl, trackingNumber: "9000000001", address: DeliveryAddress(postcode: "10115", houseNumber: "12a")))
    }

    /// The one candidate whose barcode carries its postcode, so its house number is all it takes; a reference needs both,
    /// which no suggestion asks for.
    func testOneCandidateMayShowItsBarcodeWithTheHouseNumberAlone() {
        XCTAssertEqual(catalog.houseNumberCandidate([.transOFlex, .inpost], trackingNumber: Self.transOFlexBarcode)?.carrier, .transOFlex)
        XCTAssertNil(catalog.houseNumberCandidate([.ciblex, .inpost], trackingNumber: Self.transOFlexBarcode))
        XCTAssertNil(catalog.houseNumberCandidate([.transOFlex], trackingNumber: Self.transOFlexReference))
    }

    /// A tracking service that asks for the postcode of a parcel whose carrier takes it with a house number: the postcode is
    /// required, the house number left to the reader, and the postcode goes to the service apart from the carrier's link.
    func testAProvidersPostcodeRequestLeavesTheHouseNumberBesideItOptional() throws {
        let routing = CarrierDataRouting(providerInputNeeded: ProviderInputNeeded(provider: "17TRACK", field: .dpdPostcode))
        let parcel = Parcel(id: UUID(), trackingNumber: Self.transOFlexReference, label: "", carrier: .transOFlex, createdAt: "2026-10-01T08:00:00Z",
                            syncStatus: .ok, carrierData: CarrierData(routing: routing), notificationsMuted: false)
        let form = try XCTUnwrap(catalog.addressForm(for: .transOFlex, trackingNumber: parcel.trackingNumber, link: nil, typed: TypedAddress(postcode: "10115")))
        let request = try XCTUnwrap(ProviderPostcodeRequest(parcel: parcel, carrier: .transOFlex, requirements: form.requirements))
        XCTAssertTrue(request.inCarrierField)
        XCTAssertEqual(request.requiring(form.requirements).map(\.isOptional), [false, true])
        XCTAssertEqual(request.providerPostcode("10115", besideAddress: true), "10115")
        XCTAssertNil(request.providerPostcode("10115"))
    }

    func testTheDevicesCountryIsItsClocksThenItsRegionSetting() {
        XCTAssertEqual(CarrierCatalog.deviceCountry(timeZone: "Europe/Zurich", region: "FR"), "CH")
        XCTAssertEqual(CarrierCatalog.deviceCountry(timeZone: "America/New_York", region: "FR"), "FR", "A clock several countries keep")
        XCTAssertNil(CarrierCatalog.deviceCountry(timeZone: "America/New_York", region: nil))
    }

    func testBuildsUsableCarrierLinks() throws {
        var parcel = Parcel(
            id: UUID(),
            trackingNumber: "4TZKO15679059600",
            label: "Furniture",
            carrier: .cChezVous,
            createdAt: "2026-08-30T13:00:00Z",
            syncStatus: .ok,
            notificationsMuted: false
        )
        XCTAssertEqual(
            try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first).url.absoluteString,
            "https://www.cchezvous.fr/suivi-colis/4TZKO156790--59600"
        )

        parcel.trackingNumber = "PAACK12345"
        parcel.carrier = .paack
        parcel.dpdPostcode = "75001"
        XCTAssertEqual(
            try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first).url.absoluteString,
            "https://paack.co/shipments/tracking?tracking_number=PAACK12345"
        )
    }

    func testExternalTrackingSitesUseSupportedLanguages() throws {
        var parcel = Parcel(
            id: UUID(), trackingNumber: "993412345699999980", label: "Parcel",
            carrier: .swissPost, createdAt: "2026-09-07T13:00:00Z",
            syncStatus: .unsupported, notificationsMuted: false
        )
        for language in [AppLanguage.es, .pt, .ptBR, .pl, .ru, .zh, .uk] {
            let url = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: language).first).url
            XCTAssertEqual(URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "lang" }?.value, "en")
        }
        parcel.carrier = .unknown
        parcel.trackingNumber = "ZZ12345678900"
        parcel.trackingURL = "https://t.17track.net/fr#nums=ZZ12345678900"
        // Brazilian Portuguese reads the catalog's Portuguese; Russian and Chinese their own name where it has one, else its
        // English, and its English site.
        let names = catalog.info(for: .unknown).displayNames
        let cases: [(AppLanguage, String, String)] = [
            (.es, "Transportista desconocido", "es"), (.pt, "Transportadora desconhecida", "pt"), (.pl, "Nieznany przewoźnik", "pl"),
            (.ptBR, "Transportadora desconhecida", "pt"), (.ru, names?["ru"] ?? "Unknown carrier", "en"), (.zh, names?["zh"] ?? "Unknown carrier", "en"),
        ]
        for (language, name, site) in cases {
            XCTAssertEqual(catalog.info(for: .unknown, language: language).displayName, name)
            let url = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: language).first).url
            XCTAssertEqual(url.absoluteString, "https://t.17track.net/\(site)#nums=ZZ12345678900")
        }
    }

    /// The catalog's `pageLanguages`: the reader's language where the carrier's site has it, else its English page.
    func testACarriersPagesOpenInTheReadersLanguage() throws {
        func page(_ carrier: String, _ language: AppLanguage) throws -> String {
            let parcel = Parcel(
                id: UUID(), trackingNumber: "ZZ000000000ZZ", label: "Parcel",
                carrier: CarrierID(rawValue: carrier), createdAt: "2026-09-07T13:00:00Z",
                syncStatus: .unsupported, notificationsMuted: false
            )
            return try XCTUnwrap(catalog.trackingLinks(for: parcel, language: language).first).url.absoluteString
        }
        XCTAssertEqual(try page("gls-de", .de), "https://gls-group.eu/DE/de/paketverfolgung?match=ZZ000000000ZZ")
        for language in [AppLanguage.en, .fr, .ru, .uk] {
            XCTAssertEqual(try page("gls-de", language), "https://gls-group.eu/EU/en/parcel-tracking?match=ZZ000000000ZZ")
        }
        // Written in the site's own language, and read in English by everyone it has no page for.
        XCTAssertEqual(try page("la-poste", .fr), "https://www.laposte.fr/outils/suivre-vos-envois?code=ZZ000000000ZZ")
        XCTAssertEqual(try page("la-poste", .de), "https://www.laposte.fr/outils/track-a-parcel?code=ZZ000000000ZZ")
        // Two parts of one link, and Brazil's reader on the Portuguese page.
        XCTAssertEqual(try page("vinted-go", .es), "https://vintedgo.com/es/tracking/ZZ000000000ZZ?country=es&region=europe")
        XCTAssertEqual(try page("vinted-go", .ptBR), "https://vintedgo.com/pt/tracking/ZZ000000000ZZ?country=pt&region=europe")
    }

    func testUnknownPostalCarrierUsesLocalized17TrackInsteadOfLegacySwissPostLink() throws {
        var parcel = Parcel(
            id: UUID(), trackingNumber: "RA123456785IR", label: "Postal shipment",
            carrier: .internationalPost, createdAt: "2026-09-07T13:00:00Z",
            syncStatus: .unsupported, notificationsMuted: false
        )
        let names: [AppLanguage: String] = [
            .en: "Unknown postal carrier", .de: "Postanbieter unbekannt",
            .fr: "Transporteur postal inconnu", .it: "Corriere postale sconosciuto",
            .es: "Operador postal desconocido", .pt: "Operador postal desconhecido",
            .pl: "Nieznany operator pocztowy", .ptBR: "Operador postal desconhecido",
        ]
        let sites: [AppLanguage: String] = [.ptBR: "pt", .ru: "en", .zh: "en", .uk: "en"]
        for language in AppLanguage.allCases {
            for savedURL in [nil, "https://www.post.ch/swisspost-tracking?formattedParcelCodes=RA123456785IR"] as [String?] {
                parcel.trackingURL = savedURL
                let link = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: language).first)
                if let name = names[language] {
                    XCTAssertEqual(catalog.info(for: .internationalPost, language: language).displayName, name)
                }
                XCTAssertEqual(link.name, "17TRACK")
                XCTAssertEqual(link.url.absoluteString, "https://t.17track.net/\(sites[language] ?? language.rawValue)#nums=RA123456785IR")
                XCTAssertEqual(link.carrier, .internationalPost)
            }
        }
        XCTAssertEqual(catalog.info(for: .internationalPost).displayName, "Unknown postal carrier")
        XCTAssertTrue(catalog.tracksAutomatically(.internationalPost))

        parcel.carrier = .swissPost
        parcel.trackingNumber = "RA999999987CH"
        parcel.trackingURL = nil
        let swissPost = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first)
        XCTAssertEqual(swissPost.name, "Swiss Post")
        XCTAssertEqual(swissPost.url.absoluteString, "https://www.post.ch/swisspost-tracking?formattedParcelCodes=RA999999987CH&lang=fr")

        parcel.carrier = .dhl
        parcel.trackingNumber = "LF999999987DE"
        parcel.trackingURL = "https://www.dhl.de/int-verfolgen/?piececode=LF999999987DE"
        let dhl = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .fr).first)
        XCTAssertEqual(dhl.name, "DHL")
        XCTAssertEqual(dhl.url.absoluteString, parcel.trackingURL)
    }

    func testPlanzerLinkKeepsQuickpacIdentityFor44Barcode() {
        let parsed = catalog.parse(
            "https://tracking.app.planzer.ch/delivery/info?deliveryNumber=443412345678901234"
        )
        XCTAssertEqual(parsed.carrier, .quickpac)
        XCTAssertEqual(parsed.source, .link)
    }

    /// Numbers white space parts are no single number, nor is one with the date or the phone number beside it.
    func testJoinsNoTwoNumbersNorANumberAndTheDateOrPhoneBesideIt() {
        for (text, number) in [
            ("384756102938 384756102949", ""), ("384756102938\n384756102949", ""), ("5555666677 and 7777888899", ""),
            ("Tracking 384756102938 384756102949", "384756102938"),
            ("1234567899 04.12.2026", "1234567899"), ("2026-12-04 1234567899", "1234567899"),
            ("Tracking 1234 5678 9012 04.12.2026", "1234 5678 9012"), ("Tracking 384756102938\nTel 0800 123 4567", "384756102938"),
            // One number in groups stays whole, over a line break too.
            ("1111 2222 3333 4444", "1111 2222 3333 4444"), ("1111 2222\n3333 4444", "1111 2222\n3333 4444"),
        ] {
            XCTAssertEqual(catalog.parse(text).trackingNumber, number, text)
        }
    }

    /// Egypt Post's domestic numbers keep the letter O before their eight digits; another post's O among nine is a zero.
    func testReadsNoZeroInEgyptPostsLetters() {
        XCTAssertEqual(CarrierCatalog.normalize("ENO00000005EG"), "ENO00000005EG")
        XCTAssertEqual(CarrierCatalog.normalize("EEO00000005EG"), "EE000000005EG")
    }

    func testFormattingAndS10Checksum() {
        XCTAssertEqual(CarrierCatalog.format("993412345678901234"), "99.34.123456.78901234")
        XCTAssertTrue(CarrierCatalog.isValidS10("RA999999987CH"))
        XCTAssertFalse(CarrierCatalog.isValidS10("RA123456789CH"))
    }

    func testNumericChecksumSchemes() {
        for number in ["1234567891", "0000000070"] {
            XCTAssertTrue(CarrierCatalog.isValidDhlExpressWaybill(number))
        }
        for number in ["1234567890", "1234567897", "123456789", "12345678910", "1234567891\n", "123 4567891"] {
            XCTAssertFalse(CarrierCatalog.isValidDhlExpressWaybill(number))
        }
        for number in ["123456782", "123456785", "000000005", "000000080"] {
            XCTAssertTrue(CarrierCatalog.isValidTntConsignmentNumber(number))
        }
        for number in ["123456789", "12345678", "1234567850", "123456785\n", "1234-56785"] {
            XCTAssertFalse(CarrierCatalog.isValidTntConsignmentNumber(number))
        }
        for number in ["12345678901234567890", "00000000000000000017"] {
            XCTAssertTrue(CarrierCatalog.isValidPocztaPolskaBarcode(number))
        }
        for number in ["12345678901234567891", "1234567890123456789", "123456789012345678900", "12345678901234567890\n"] {
            XCTAssertFalse(CarrierCatalog.isValidPocztaPolskaBarcode(number))
        }
        for number in ["PL00ZZ000000001Z", "PL00ZZ0000000010100000Y"] {
            XCTAssertTrue(CarrierCatalog.isValidCorreosSpainCheckLetter(number))
        }
        for number in ["PL00ZZ000000001A", "PL00ZZ0000000010100000Z", "PL00ZZ000000002Z", "Z", ""] {
            XCTAssertFalse(CarrierCatalog.isValidCorreosSpainCheckLetter(number))
        }
        for number in ["99999999999984E", "00000000000000U", "99999999999999Z", "012345678901233"] {
            XCTAssertTrue(CarrierCatalog.isValidDpdParcelNumber(number))
        }
        for number in ["12345678901234F", "123456789012343", "19999999999980", "1234567890123E", "12345678901234EE", "99999999999984e", "99999999999984E\n"] {
            XCTAssertFalse(CarrierCatalog.isValidDpdParcelNumber(number))
        }
        let express = catalog.detect("123 456-7891")
        XCTAssertEqual(express.carrier, .unknown)
        XCTAssertEqual(express.confidence, .low)
        XCTAssertEqual(express.preferred, [.dhlExpress])
        XCTAssertEqual(catalog.recognitionCandidates(for: "1234567891").first, .dhlExpress)
        XCTAssertFalse(catalog.detect("1234567890").candidates.contains(.dhlExpress))
        // FedEx's fifteen digits rest on their check digit alone, behind a lookahead, so STO's 77 shape outranks them.
        let sto = catalog.detect("779999999999996")
        XCTAssertEqual(sto.preferred, [.sto])
        XCTAssertEqual(sto.candidates.first, .sto)
        XCTAssertTrue(sto.candidates.contains(.fedex))
        XCTAssertEqual(catalog.detect("123456785").preferred, [.tnt])
        XCTAssertFalse(catalog.detect("123456789").candidates.contains(.tnt))
        XCTAssertTrue(catalog.detect("1234567890123456").candidates.contains(.tnt))
        let polish = catalog.detect("00159007731234567899")
        XCTAssertEqual(polish.carrier, .pocztaPolska)
        XCTAssertEqual(polish.confidence, .high)
        XCTAssertFalse(catalog.detect("12345678901234567891").candidates.contains(.pocztaPolska))
        // A nineteen-digit alias is the barcode without its check digit, so it keeps the identifier 00.
        XCTAssertTrue(catalog.detect("0012345678901234567").candidates.contains(.pocztaPolska))
    }

    /// Constructed eleven-digit numbers: DHL eCommerce Poland weighs ten digits 4 and 9 from the left.
    func testDhlEcommercePolandNumbersCheckTheirLastDigit() {
        for number in ["12345678900", "99999999984", "00000000000"] {
            XCTAssertTrue(CarrierCatalog.isValidDhlEcommercePolandNumber(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("dhl-ecommerce-pl", number), true, number)
        }
        for number in ["12345678901", "99999999996", "123456789016", "1234567890", "12345678900\n", "12345 678900"] {
            XCTAssertFalse(CarrierCatalog.isValidDhlEcommercePolandNumber(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("dhl-ecommerce-pl", number), false, number)
        }
    }

    /// Public 4PX and YWE numbers: GS1 mod 10 over the longest run of digits.
    func testGs1DigitsCheckTheLongestRunOfDigits() {
        for number in ["4PX3001521662170CN", "4PX3002555003946CN", "YWE00001563351639"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("gs1-digits", number), true, number)
        }
        for number in ["4PX3001521662171CN", "YWE00001563351630", "4PX300152 1662170CN", "4PXCN"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("gs1-digits", number), false, number)
        }
    }

    /// Public Straightship numbers: Luhn over the longest run of digits.
    func testLuhnDigitsCheckTheLongestRunOfDigits() {
        for number in ["STRCA6096486792700", "STRCA3666462053476"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("luhn-digits", number), true, number)
        }
        for number in ["STRCA6096486792701", "STRCA3666462053477", "STRCA"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("luhn-digits", number), false, number)
        }
    }

    /// Constructed numbers: the nine digits after the leading letters are an S10 serial.
    func testS10SerialChecksTheNineDigitsAfterTheLetters() {
        for number in ["ZXA999999995PY", "ZC00000000500"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("s10-serial", number), true, number)
        }
        for number in ["ZXA999999970PY", "ZC00000000000", "ZC0000000", "ZC-00000000500"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("s10-serial", number), false, number)
        }
    }

    /// Public GOFO waybills from France, Italy, the Netherlands and Spain.
    func testGofoEuropeWaybillsCheckTheirLastDigit() {
        for number in ["GFFR26162070068751", "GFIT26104011851374", "GFNL26142036286842", "GFES26222137816984"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("gofo-europe", number), true, number)
        }
        for number in [
            "GFFR26162070068752", "GFIT26104011851375", "GFFR2616207006875", "gffr26162070068751", "GFFR26162070068751\n",
        ] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("gofo-europe", number), false, number)
        }
    }

    /// Public J&T Express Germany numbers.
    func testJAndTGermanyNumbersCheckTheirLastDigit() {
        for number in ["JTDE900000979616", "JTDE100027319088", "JTDE100007312985"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("j-and-t-de", number), true, number)
        }
        for number in ["JTDE900000979617", "JTDE100027319089", "JTDE901000979616", "JTDE90000097961"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("j-and-t-de", number), false, number)
        }
        // The digits typed alone or behind the last letters of JTDE have a check of their own.
        for number in ["990099999995", "E990099999995", "DE990099999982"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("j-and-t-de-digits", number), true, number)
        }
        for number in ["990099999996", "DE990099999983", "TDE990099999995", "990199999995", "JTDE990099999995"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("j-and-t-de-digits", number), false, number)
        }
    }

    /// Public Cainiao home-delivery numbers from France.
    func testCainiaoHdNumbersCheckTheirLastDigit() {
        for number in ["DOFR9010192105464HD", "DOFR9010202101005HD", "CNFR9010497138847HD", "CNFR9010496456407HD"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("cainiao-hd", number), true, number)
        }
        for number in ["DOFR9010192105465HD", "CNFR9010497138848HD", "DOFR9010192105464", "DOF9010192105464HD"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("cainiao-hd", number), false, number)
        }
    }

    /// Public Australia Post article ids, with and without letters.
    func testAustraliaPostArticleIdsCheckTheirLastDigit() {
        for number in [
            "7T2514965601000935102", "36GMB353861501000935107", "ST2273888401000960300",
            "99722999536301000830908", "33QAG752421901000931500",
        ] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("australia-post", number), true, number)
        }
        for number in [
            "7T2514965601000935103", "36GMB353861501000935108", "7t2514965601000935102", "ST2273888401000960300\n",
        ] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("australia-post", number), false, number)
        }
    }

    /// Made-up Chronopost numbers: two letters, twelve digits and DPD's check character over all fourteen.
    func testChronopostNumbersCheckTheirLastCharacter() {
        for number in ["XR9999999999988", "XR9999999999996"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("chronopost", number), true, number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("dpd", number), false, number)
        }
        for number in ["XR9999999999987", "XS9999999999988", "XR999999999998", "xr9999999999988", "XR9999999999988\n"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("chronopost", number), false, number)
        }
    }

    /// Public Poczta Polska PX numbers.
    func testPocztaPolskaPxNumbersCheckTheirLastDigit() {
        for number in ["PX0000000013", "PX7678676761", "PX2121532015", "PX2140553297"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("poczta-polska-px", number), true, number)
        }
        for number in ["PX0000000014", "PX7678676762", "PX000000001", "px0000000013", "PX0000000013\n"] {
            XCTAssertEqual(CarrierCatalog.checksumPasses("poczta-polska-px", number), false, number)
        }
    }

    /// Constructed twelve-digit numbers: the Identcode weighs 4 and 9 from the left. Passing it
    /// suggests DHL, which is never selected or listed first, and recognition asks it first.
    func testTheIdentcodeCheckSuggestsDHLWithoutSelectingIt() {
        for number in ["123456789016", "000000000000"] {
            XCTAssertTrue(CarrierCatalog.isValidDhlIdentcode(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("identcode", number), true, number)
        }
        for number in ["123456789015", "123456789010", "12345678901", "1234567890166", "123456789016\n", "12345 6789016"] {
            XCTAssertFalse(CarrierCatalog.isValidDhlIdentcode(number), number)
        }
        let passing = catalog.detect("12.345 678.901 6")
        XCTAssertEqual(passing.carrier, .unknown)
        XCTAssertEqual(passing.confidence, .low)
        XCTAssertTrue(passing.candidates.contains(.dhl))
        XCTAssertFalse(passing.preferred.contains(.dhl))
        XCTAssertEqual(catalog.recognitionCandidates(for: "123456789016").first, .dhl)
        let failing = catalog.detect("123456789015")
        XCTAssertFalse(failing.candidates.contains(.dhl))
        XCTAssertFalse(failing.candidates.isEmpty)
    }

    /// A check digit that passes ranks its carrier ahead of the catalog's popularity rank alone.
    func testRecognitionAsksACarrierWhoseCheckDigitPassesFirst() {
        // Synthetic twelve digits; only the first passes Purolator's Luhn check.
        XCTAssertEqual(catalog.recognitionCandidates(for: "300000000004").first, .purolator)
        XCTAssertFalse(catalog.recognitionCandidates(for: "399999999980").contains(.purolator))
        // Hermes's check digit passes; DPD's networks are only more popular.
        let fourteen = catalog.recognitionCandidates(for: "12345678901231")
        XCTAssertEqual(fourteen.first, .hermesDe)
        XCTAssertTrue(fourteen.contains(.dpd))
    }

    func testUspsPackageChecksumsIgnoreRoutingAndRejectAmbiguousSplits() {
        // Synthetic PICs, with independently calculated MOD10 check digits.
        let pic = "9210090000000012345679"
        let longPic = "92000000000123456789012344"
        // Behind the 420 routing code and a ZIP or ZIP+4, a PIC the bare rule selects selects USPS too.
        let routed = ["42000000" + pic, "420000000000" + pic]
        // A 26-digit PIC stays a suggestion, bare or routed, and so does a routed 22-digit PIC whose
        // Mailer ID does not fit its channel. So does one of a family DHL eCommerce also tracks, for
        // which USPS need not come first.
        let shared = "42000000" + "9261290000000012345677"
        let suggested = [longPic, "42000000" + longPic, "42000000" + "9205519999999999999984", shared]
        for number in suggested {
            XCTAssertTrue(CarrierCatalog.isValidUspsPackageBarcode(number), number)
            let match = catalog.detect(number)
            XCTAssertEqual(match.carrier, .unknown, number)
            XCTAssertEqual(match.confidence, .low, number)
            XCTAssertTrue(match.candidates.contains(.usps), number)
            if number != shared { XCTAssertTrue(match.preferred.contains(.usps), number) }
        }
        // 22-digit PICs that follow the IMpb layout are selected outright, bare or routed.
        for number in [pic, "9300000000000000000000", "9400000000000000000009"] + routed {
            XCTAssertTrue(CarrierCatalog.isValidUspsPackageBarcode(number), number)
            let match = catalog.detect(number)
            XCTAssertEqual(match.carrier, .usps, number)
            XCTAssertEqual(match.confidence, .high, number)
        }
        XCTAssertTrue(CarrierCatalog.isValidUspsPackageBarcode("9210 0900-0000.0012 3456 79"))
        // Retail labels use channel 95; 91 is the legacy construct.
        for number in ["9500000000000000000008", "9100000000000000000002", "420123459102" + pic] {
            XCTAssertTrue(CarrierCatalog.isValidUspsPackageBarcode(number), number)
        }
        // A ZIP+4 before a 26-digit PIC is the only split of 38 digits.
        XCTAssertTrue(CarrierCatalog.isValidUspsPackageBarcode("420000000000" + longPic))
        XCTAssertFalse(CarrierCatalog.isValidUspsPackageBarcode("420000000000" + String(longPic.dropLast()) + "5"))
        // When both readings of 34 digits pass the check digit, the one whose Mailer ID fits its
        // channel settles the split. ZIP+4 9201 makes a channel 92 PIC whose Mailer ID does not
        // start with 9; so does the 22-digit reading of this channel 93 PIC behind a ZIP5.
        let wide = "93009200000000123456789013"
        for number in ["420000009201" + pic, String(wide.dropFirst(4)), "42000000" + wide] {
            XCTAssertTrue(CarrierCatalog.isValidUspsPackageBarcode(number), number)
        }
        // ZIP+4 9300 reads as a channel 93 PIC with a six-digit Mailer ID, as valid as the PIC after it.
        XCTAssertTrue(CarrierCatalog.isValidUspsPackageBarcode("9300" + pic))
        for number in [
            String(pic.dropLast()) + "1", "42000000" + String(pic.dropLast()) + "1",
            "420ABCDE" + pic, "4200000" + pic, "420000000" + pic, "420000009300" + pic,
            "9600000000000000000007", String(pic.dropLast()), pic + "0",
        ] {
            XCTAssertFalse(CarrierCatalog.isValidUspsPackageBarcode(number), number)
            XCTAssertFalse(catalog.detect(number).preferred.contains(.usps), number)
            if number.hasPrefix("420") {
                XCTAssertFalse(catalog.detect(number).candidates.contains(.usps), number)
            }
        }
        // A selected barcode needs no carrier asked; a suggested one is asked of USPS through the browser.
        for number in routed {
            XCTAssertEqual(catalog.recognitionCandidates(for: number, browser: true), [], number)
        }
        for number in suggested.dropFirst() {
            XCTAssertFalse(catalog.recognitionCandidates(for: number).contains(.usps), number)
            XCTAssertTrue(catalog.recognitionCandidates(for: number, browser: true).contains(.usps), number)
        }
    }

    /// A FedEx label barcode passes when the tracking number it ends in passes: the 22-digit
    /// `96` barcode's last fifteen digits, or the 34-digit barcode's last twelve behind two zeros.
    func testFedExLabelBarcodesCheckTheTrackingNumberTheyCarry() {
        // FedEx's published label examples.
        for number in ["9611020987654312345672", "9612804045318533301017"] {
            XCTAssertTrue(CarrierCatalog.isValidFedExGround96Barcode(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("fedex-ground-96", number), true, number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("fedex-1d", number), false, number)
        }
        for number in ["9622001560001234567100794808390594", "9632001960123456789400152152152158"] {
            XCTAssertTrue(CarrierCatalog.isValidFedEx1DBarcode(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("fedex-1d", number), true, number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("fedex-ground-96", number), false, number)
        }
        for number in [
            // GS1 over all 22 digits passes; over the last fifteen it does not.
            "9611020987654312345673",
            "9511020987654312345672", "987654312345672", "961102098765431234567", "96110209876543123456720",
            "9611020987654312345672\n", "\u{0669}611020987654312345672", "9611 020987654312345672",
        ] {
            XCTAssertFalse(CarrierCatalog.isValidFedExGround96Barcode(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("fedex-ground-96", number), false, number)
        }
        for number in [
            "9622001560001234567100794808390595",
            // 4 + 1 × 7 keeps the spec's 13-digit sum, but the layout keeps two zeros there.
            "9622001560001234567141794808390594",
            "96220015600012345671794808390594", "794808390594",
            "9622001560001234567100794808390594\n", "\u{0669}622001560001234567100794808390594",
        ] {
            XCTAssertFalse(CarrierCatalog.isValidFedEx1DBarcode(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("fedex-1d", number), false, number)
        }
    }

    /// Made-up Ground Economy numbers: a USPS package identifier without its `92` channel,
    /// whose check digit counts the `92` it left out.
    func testFedExGroundEconomyNumbersCheckWithTheUspsChannelInFront() {
        for number in ["61299999999900000010", "74899999999900000023", "61299999999900000034"] {
            XCTAssertTrue(CarrierCatalog.isValidFedExGroundEconomyNumber(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("fedex-ground-economy", number), true, number)
            // The check over the twenty digits alone proves nothing.
            XCTAssertEqual(CarrierCatalog.checksumPasses("gs1", number), false, number)
        }
        for number in [
            "61299999999900000011", "74899999999900000020",
            // The 22-digit identifier is not the twenty-digit number.
            "9261299999999900000010", "6129999999990000001", "612999999999000000100",
            "61299999999900000010\n", "\u{0669}1299999999900000010", "6129 9999999900000010",
        ] {
            XCTAssertFalse(CarrierCatalog.isValidFedExGroundEconomyNumber(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("fedex-ground-economy", number), false, number)
        }
    }

    /// Made-up Pos Laju consignments: the S10 check digit on the nine digits after three letters.
    func testPosLajuConsignmentsCarryTheS10CheckDigit() {
        // 0 + … = 0 closes with 5; 8 × 7 = 56 leaves 1, so 10 closes with 0.
        for number in ["EHE000000005MY", "ERA123456785MY", "XYZ000000080MY"] {
            XCTAssertTrue(CarrierCatalog.isValidPosLajuConsignment(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("pos-laju", number), true, number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("s10", number), false, number)
        }
        for number in [
            "EHE000000006MY", "ERA123456780MY", "XYZ000000085MY", "XYZ000000081MY",
            "HE000000005MY", "EEHE000000005MY", "EH1000000005MY", "EHE000000005MX", "EHE000000005M",
            "ehe000000005MY", "EHE 000000005 MY", "EHE000000005MY\n", "EHE\u{0669}00000005MY",
        ] {
            XCTAssertFalse(CarrierCatalog.isValidPosLajuConsignment(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("pos-laju", number), false, number)
        }
        // The two-letter S10 check is unchanged.
        XCTAssertTrue(CarrierCatalog.isValidS10("EH000000005MY"))
        XCTAssertFalse(CarrierCatalog.isValidS10("EH000000006MY"))
    }

    /// Made-up air waybills: an airline's three digits, seven digits, then the remainder of the seven divided by seven.
    func testAirWaybillsCheckTheirSerialAndNotTheirPrefix() {
        // 1 234 567 leaves 5, 9 999 999 leaves 2 and 0 000 001 leaves 1, under any prefix.
        for number in ["99912345675", "00012345675", "99999999992", "99900000011"] {
            XCTAssertTrue(CarrierCatalog.isValidAirWaybill(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("air-waybill", number), true, number)
        }
        for number in [
            "99912345676", "99912345679", "99912345672",
            // The serial alone, a twelfth digit and a printed dash are not a whole compact waybill.
            "12345675", "999123456750", "999-12345675",
            "99912345675\n", "\u{0669}9912345675",
        ] {
            XCTAssertFalse(CarrierCatalog.isValidAirWaybill(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("air-waybill", number), false, number)
        }
    }

    /// Made-up Saia PROs: ten digits, a 0, then the remainder of the ten divided by seven.
    func testSaiaProsCheckTheirTwelfthDigitAgainstTheFirstTen() {
        // 9 000 000 000 leaves 5 and 9 999 999 999 leaves 3.
        for number in ["900000000005", "999999999903", "000000000000"] {
            XCTAssertTrue(CarrierCatalog.isValidSaiaPro(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("saia", number), true, number)
        }
        for number in [
            "900000000006", "900000000007", "999999999900",
            // Another eleventh digit, the eleven-digit PRO and a thirteenth digit are not checked.
            "900000000015", "90000000000", "9000000000050",
            "900000000005\n", "9000 00000005", "\u{0669}00000000005",
        ] {
            XCTAssertFalse(CarrierCatalog.isValidSaiaPro(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("saia", number), false, number)
        }
    }

    /// Made-up Magyar Posta domestic numbers: `P`, a product letter, a three-character code, then
    /// seven digits weighing 3, 1, 3, … from the left whose sum mod 10 is the last digit.
    func testMagyarPostaDomesticNumbersCheckTheirSevenDigits() {
        // 1 × 3 = 3; 9 × 3 + 9 + 9 × 3 + 9 + 9 × 3 + 9 + 9 × 3 = 135 leaves 5; the code is not counted.
        for number in ["PNZZZ00000013", "PB00000000013", "PKA1B99999995", "PNZZZ00000000"] {
            XCTAssertTrue(CarrierCatalog.isValidMagyarPostaNumber(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("magyar-posta", number), true, number)
        }
        for number in [
            "PNZZZ00000014", "PKA1B99999996", "PB00000000010",
            // Another first letter, a lowercase or digit product letter, and a digit short or over.
            "QNZZZ00000013", "pNZZZ00000013", "PnZZZ00000013", "P1ZZZ00000013", "PNZZZ0000013", "PNZZZ000000013",
            "PNZZZ00000013\n", "PNZZZ 0000 0013", "PNZZZ\u{0669}0000013", "PNZZZ0000001\u{0663}",
        ] {
            XCTAssertFalse(CarrierCatalog.isValidMagyarPostaNumber(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("magyar-posta", number), false, number)
        }
    }

    /// Made-up Poste Italiane registered-mail numbers: eleven times the digits in even places plus
    /// those in odd places gives a total whose digit sum mod 10 is the last digit.
    func testPosteItalianeRegisteredMailNumbersCheckTheirDigitSum() {
        // 2 + 1 = 3; 11 × 9 + 9 + 1 = 109, whose digits sum to 10, so the check is 0 and not 9.
        for number in ["200000000013", "990000000010", "990000001000", "000000000000"] {
            XCTAssertTrue(CarrierCatalog.isValidPosteItalianeRegisteredNumber(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("poste-italiane", number), true, number)
        }
        for number in [
            "200000000014", "990000000011", "990000001009",
            // A digit short or over, a separator, a trailing newline and a non-ASCII digit.
            "20000000001", "2000000000130", "20000000001-3", "200000000013\n", "\u{0662}00000000013",
        ] {
            XCTAssertFalse(CarrierCatalog.isValidPosteItalianeRegisteredNumber(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("poste-italiane", number), false, number)
        }
    }

    /// Made-up Deutsche Post Frankier-IDs and the specification's own example: the last character
    /// is the CRC-4 of the nineteen before it as ASCII bytes.
    func testFrankierIdsCheckTheirCrc4() {
        for number in ["A0999999986ABCDEF01F", "A000000000000000000A", "RA51251496FC301A6903"] {
            XCTAssertTrue(CarrierCatalog.isValidFrankierId(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("frankier-id", number), true, number)
        }
        for number in [
            "A0123456789ABCDEF010", "A000000000000000000F", "RA51251496FC301A6902",
            // A check past F, lower case, a character short or over, a separator and a trailing newline.
            "A0123456789ABCDEF01G", "a0999999986abcdef01f", "A0123456789ABCDEF01", "A0123456789ABCDEF01F0",
            "A099-9999986ABCDEF01F", "A0999999986ABCDEF01F\n",
        ] {
            XCTAssertFalse(CarrierCatalog.isValidFrankierId(number), number)
            XCTAssertEqual(CarrierCatalog.checksumPasses("frankier-id", number), false, number)
        }
    }

    func testPostlogisticsPrintedReferenceAndTrackingLink() throws {
        let printed = "19999980-001"
        let compact = "19999980001"
        XCTAssertEqual(catalog.parse(printed).carrier, .postlogistics)
        XCTAssertEqual(catalog.detect(compact).carrier, .unknown)
        // A link from the former PostLogistics site still names the carrier.
        XCTAssertEqual(catalog.parse("https://tracking.postlogistics.ch/public/trackandtrace/\(printed)").carrier,
            .postlogistics)
        XCTAssertEqual(CarrierCatalog.format(compact, carrier: .postlogistics), printed)
        let parcel = Parcel(id: UUID(), trackingNumber: compact, label: "Example", carrier: .postlogistics,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        // The published link, so a catalog update does not block app validation; it carries the printed reference.
        let template = try XCTUnwrap(catalog.info(for: .postlogistics).trackingURLTemplate)
        XCTAssertTrue(template.contains("{trackingNumber}"), template)
        XCTAssertEqual(try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .en).first).url.absoluteString,
            template.replacingOccurrences(of: "{trackingNumber}", with: printed))
    }

    func testHermesCheckDigitAndDepotPreferenceMatchTheWebEngine() {
        XCTAssertTrue(CarrierCatalog.isValidHermesParcelNumber("12345678901231"))
        XCTAssertFalse(CarrierCatalog.isValidHermesParcelNumber("19999999999980"))
        XCTAssertTrue(catalog.detect("12345678901231").candidates.contains(.hermesDe))
        XCTAssertFalse(catalog.detect("19999999999980").candidates.contains(.hermesDe))
        XCTAssertFalse(catalog.detect("19999999999980").candidates.contains(.glsCh))

        XCTAssertTrue(CarrierCatalog.isValidGlsParcelNumber("123459999981"))
        XCTAssertFalse(CarrierCatalog.isValidGlsParcelNumber("123456789012"))
        XCTAssertTrue(catalog.detect("123459999981").candidates.contains(.glsDe))
        XCTAssertFalse(catalog.detect("123456789012").candidates.contains(.glsDe))
        XCTAssertTrue(catalog.detect("12345678901").candidates.contains(.glsDe))

        // A DPD Switzerland depot prefix lists DPD first but still asks the user.
        let swissDepot = catalog.detect("06080000000002")
        XCTAssertEqual(swissDepot.carrier, .unknown)
        XCTAssertEqual(swissDepot.confidence, .low)
        XCTAssertEqual(swissDepot.preferred, [.dpd])
        XCTAssertEqual(swissDepot.candidates.first, .dpd)
        XCTAssertEqual(catalog.detect("10009999999980").candidates.first, .dpdFr)
        XCTAssertFalse(catalog.detect("06460000000002").preferred.contains(.dpd))
    }

    func testAcceptsASelectableCarrierThatWasNotCompiledIntoTheApp() throws {
        let dynamic = try CarrierCatalog(data: Self.futureCatalogData)
        let futureCarrier = CarrierID(rawValue: "future-express")

        XCTAssertFalse(CarrierID.allCases.contains(futureCarrier))
        XCTAssertTrue(dynamic.selectableCarriers.contains(futureCarrier))
        XCTAssertEqual(dynamic.info(for: futureCarrier).displayName, "Future Express")
        XCTAssertEqual(dynamic.detect("FX12345678").carrier, futureCarrier)
        XCTAssertEqual(
            dynamic.parse("https://tracking.future.example/FX12345678").carrier,
            futureCarrier
        )
    }

    /// A carrier is named in the reader's own language where the catalog has it, else in the nearest it has: Portuguese for
    /// Brazil's, English for the others.
    func testACarriersNameIsInTheReadersOwnLanguageWhereTheCatalogHasIt() throws {
        var answer = try XCTUnwrap(JSONSerialization.jsonObject(with: Self.futureCatalogData) as? [String: Any])
        var carriers = try XCTUnwrap(answer["x-carriers"] as? [String: Any])
        var future = try XCTUnwrap(carriers["future-express"] as? [String: Any])
        future["displayNames"] = ["en": "Future Express", "pt": "Expresso do Futuro", "ru": "Экспресс будущего"]
        carriers["future-express"] = future
        answer["x-carriers"] = carriers
        let named = try CarrierCatalog(data: JSONSerialization.data(withJSONObject: answer))
        for (language, name) in [(AppLanguage.ru, "Экспресс будущего"), (.uk, "Future Express"), (.zh, "Future Express"), (.ptBR, "Expresso do Futuro"), (.de, "Future Express")] {
            XCTAssertEqual(named.info(for: CarrierID(rawValue: "future-express"), language: language).displayName, name)
        }
    }

    /// A carrier's own name in the reader's language, as the bundled catalog has it (`displayNames`, none in English) or as
    /// the server gives it (`localNames`): the Latin one stays beside it, and both find the carrier and its parcels.
    @MainActor func testACarriersOwnNameKeepsItsLatinOneBesideIt() throws {
        let carrier = CarrierID(rawValue: "future-express")
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .zh
        for field in ["displayNames", "localNames"] {
            var answer = try XCTUnwrap(JSONSerialization.jsonObject(with: Self.futureCatalogData) as? [String: Any])
            var carriers = try XCTUnwrap(answer["x-carriers"] as? [String: Any])
            var future = try XCTUnwrap(carriers["future-express"] as? [String: Any])
            future[field] = ["zh": "中通快递"]
            future["countries"] = ["CN"]
            carriers["future-express"] = future
            answer["x-carriers"] = carriers
            let named = try CarrierCatalog(data: JSONSerialization.data(withJSONObject: answer))
            XCTAssertEqual(named.info(for: carrier, language: .zh).displayName, "中通快递")
            XCTAssertEqual(named.info(for: carrier, language: .zh).latinName, "Future Express")
            for language in AppLanguage.allCases where language != .zh {
                XCTAssertEqual(named.info(for: carrier, language: language).displayName, "Future Express")
                XCTAssertNil(named.info(for: carrier, language: language).latinName)
            }
            XCTAssertNil(named.info(for: .unknown, language: .zh).latinName, "Peek's own words, not a name")

            XCTAssertEqual(CarrierPickerSearch.carrierLine(named.info(for: carrier, language: .zh)) { _ in "中国" }, "Future Express · 中国")
            XCTAssertEqual(CarrierPickerSearch.carrierLine(named.info(for: carrier, language: .en)) { _ in "China" }, "China")
            let found = { (query: String) in CarrierPickerSearch.search(query, catalog: named, language: .zh).first { $0.carrier == carrier } }
            XCTAssertEqual(found("中通")?.highlight, 0..<2)
            for query in ["future", "express", "futureexp", "xpres"] {
                XCTAssertNotNil(found(query), query)
                XCTAssertNil(found(query)?.highlight, query)
                XCTAssertNil(found(query)?.alias, query)
            }
            XCTAssertEqual(CarrierPickerSearch.letterSections(catalog: named, language: .zh).first { $0.carriers.contains(carrier) }?.letter, "Z")
            XCTAssertEqual(CarrierPickerSearch.letterSections(catalog: named, language: .en).first { $0.carriers.contains(carrier) }?.letter, "F")

            let parcel = Parcel(id: UUID(), trackingNumber: "TEST", label: "", carrier: carrier, createdAt: "2026-09-01T00:00:00Z",
                                syncStatus: .ok, notificationsMuted: false)
            func listed(_ query: String, _ language: AppLanguage) -> Int {
                ParcelOrganizer.visible([parcel], query: query, status: .all, carrier: nil, sort: .carrier, catalog: named, language: language).count
            }
            XCTAssertEqual(listed("中通", .zh), 1)
            XCTAssertEqual(listed("future exp", .zh), 1)
            XCTAssertEqual(listed("中通", .en), 0)

            let number = localizer.text("detail.trackingNumber")
            XCTAssertEqual(Parcel.numberLabel(of: named.info(for: carrier, language: .zh), several: false, localizer: localizer), "\(number) · Future Express")
            XCTAssertEqual(Parcel.numberLabel(of: named.info(for: carrier, language: .zh), several: true, localizer: localizer), "中通快递 · Future Express")
            XCTAssertEqual(Parcel.numberLabel(of: named.info(for: carrier, language: .en), several: false, localizer: localizer), number)
        }
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(LocalNameShown.action))
    }

    func testAChineseNameIsFiledUnderTheFirstLetterOfItsPinyin() {
        for (name, letter) in [("中通快递", "Z"), ("顺丰速运", "S"), ("圆通速递", "Y"), ("安能物流", "A"), ("欧洲邮政", "O"), ("百世快递", "B"),
                               ("德邦快递", "D"), ("极兔速递", "J"), ("日本邮政", "R"), ("厦航货运", "X"), ("长荣海运", "C"), ("重庆快递", "C"), ("秘鲁邮政", "B"),
                               ("Évri", "E"), ("DHL", "D"), ("4PX", "4")] {
            XCTAssertEqual(CarrierPickerSearch.initial(name, language: .zh), letter, name)
        }
    }

    func testAnUnknownChecksumOnAHighRuleNeverSelectsTheCarrier() throws {
        let dynamic = try CarrierCatalog(data: Self.unknownChecksumCatalogData)
        let futureExpress = CarrierID(rawValue: "future-express")
        XCTAssertNil(CarrierCatalog.checksumPasses("future-check", "FX12375678"))

        // The shape still suggests the carrier; the user or the carriers confirm it.
        XCTAssertEqual(dynamic.detect("FX12375678"), CarrierMatch(carrier: .unknown, confidence: .low, candidates: [futureExpress]))
        let input = dynamic.parse("FX12375678")
        XCTAssertEqual(input.carrier, .unknown)
        XCTAssertEqual(input.confidence, .low)
        XCTAssertEqual(input.candidates, [futureExpress])
        XCTAssertTrue(CarrierRecognition.applies(to: input, amazon: false, demo: false))
        XCTAssertEqual(dynamic.recognitionCandidates(for: "FX12375678"), [futureExpress])

        // A check this build knows still selects a carrier and rejects a mistyped number.
        XCTAssertEqual(CarrierCatalog.checksumPasses("s10", "RA999999987CH"), true)
        XCTAssertEqual(CarrierCatalog.checksumPasses("s10", "RA123456789CH"), false)
        XCTAssertEqual(dynamic.detect("RA999999987CH").carrier, .internationalPost)
        XCTAssertEqual(dynamic.detect("RA999999987CH").confidence, .high)
        XCTAssertFalse(dynamic.detect("RA123456789CH").candidates.contains(.internationalPost))
    }

    func testAnUnknownChecksumOnAPreferredRuleNeverListsTheCarrierFirst() throws {
        let dynamic = try CarrierCatalog(data: Self.unknownChecksumCatalogData)
        let checked = CarrierID(rawValue: "check-post")
        let future = CarrierID(rawValue: "future-post")
        let plain = CarrierID(rawValue: "plain-post")

        // Only the check this build runs puts its carrier first; the other is asked by rank.
        let valid = dynamic.detect("1234567891")
        XCTAssertEqual(valid.confidence, .low)
        XCTAssertEqual(valid.preferred, [checked])
        XCTAssertEqual(valid.candidates, [checked, future, plain])
        XCTAssertEqual(dynamic.recognitionCandidates(for: "1234567891"), [checked, plain, future])

        // A mistyped number fails the known check; the unknown one cannot tell, so its carrier stays suggested.
        let mistyped = dynamic.detect("1234567890")
        XCTAssertEqual(mistyped.preferred, [])
        XCTAssertEqual(mistyped.candidates, [future, plain])
        XCTAssertEqual(dynamic.recognitionCandidates(for: "1234567890"), [plain, future])

        // A postal number recovers the rules S10 vouches for, not one behind another check.
        XCTAssertEqual(dynamic.detect("RA999999987CH").carrier, .internationalPost)
        XCTAssertEqual(dynamic.recognitionCandidates(for: "RA999999987CH"), [plain])
    }

    func testACarrierOnlyALastResortRuleOffersIsNotAskedFirst() throws {
        let dynamic = try CarrierCatalog(data: Self.lastResortCatalogData)
        let weak = CarrierID(rawValue: "weak-express")
        let plain = CarrierID(rawValue: "plain-post")

        // Its rule for 17 and 18 still suggests it; recognition asks it only once the others have missed the number.
        XCTAssertEqual(dynamic.detect("1700000000000001").candidates.sorted { $0.rawValue < $1.rawValue }, [plain, weak])
        XCTAssertEqual(dynamic.recognitionCandidates(for: "1700000000000001"), [plain])
        XCTAssertEqual(dynamic.recognitionCandidates(for: "1300000000000000"), [weak, plain])
    }

    func testACarrierWhosePreferredRuleFitsIsAskedAboutANumberOfAnIssuerThatHasNoTracker() throws {
        let dynamic = try CarrierCatalog(data: Self.untrackedIssuerCatalogData)
        let lastMile = CarrierID(rawValue: "last-mile")

        // An issuer that shows its parcels only on its own site, one only universal providers track, one Peek asks.
        let cases: [(number: String, issuer: String, asked: [CarrierID])] = [
            ("Y2601150000W1", "agent-express", [lastMile]), ("RX2601150000", "relayed-express", [lastMile]),
            ("TX2601150000", "tracked-express", []),
        ]
        for (number, issuer, asked) in cases {
            XCTAssertEqual(dynamic.detect(number).carrier, CarrierID(rawValue: issuer))
            XCTAssertEqual(dynamic.detect(number).confidence, .high)
            XCTAssertEqual(dynamic.recognitionCandidates(for: number), asked, number)
            XCTAssertEqual(dynamic.recognitionCandidates(for: number, browser: true), [], number)
        }
    }

    func testACarrierIsOnlySuggestedForANumberItsRecognitionCannotAnswer() throws {
        let dynamic = try CarrierCatalog(data: Self.recognitionPatternCatalogData)
        let freight = CarrierID(rawValue: "pro-freight")
        let plain = CarrierID(rawValue: "plain-post")

        // Its recognition answers eleven digits; a checked twelfth digit only suggests it.
        let twelve = dynamic.detect("900000000005")
        XCTAssertEqual(twelve.confidence, .low)
        XCTAssertEqual(twelve.candidates, [plain, freight])
        XCTAssertEqual(dynamic.recognitionCandidates(for: "900000000005"), [plain])
        XCTAssertEqual(dynamic.recognitionCandidates(for: "90000000000"), [freight, plain])
    }

    @MainActor
    func testRefreshesCachesAndConditionallyRevalidatesTheRemoteCatalog() async throws {
        let cacheURL = FileManager.default.temporaryDirectory
            .appending(path: "carrier-catalog-\(UUID().uuidString).json")
        defer { try? FileManager.default.removeItem(at: cacheURL) }

        let firstRecorder = CatalogRequestRecorder()
        let first = try CarrierCatalog(
            data: Self.bundledCatalogData,
            cacheURL: cacheURL,
            loader: { request in
                await firstRecorder.record(request)
                return (
                    Self.futureCatalogData,
                    Self.response(for: request, status: 200, headers: ["ETag": "\"future-v1\""])
                )
            }
        )

        let firstResult = await first.refresh(
            from: URL(string: "https://delivery.example")!,
            force: true
        )
        XCTAssertEqual(firstResult, .updated)
        let futureCarrier = CarrierID(rawValue: "future-express")
        XCTAssertEqual(first.info(for: futureCarrier).displayName, "Future Express")
        XCTAssertTrue(FileManager.default.fileExists(atPath: cacheURL.path))
        let firstRequest = await firstRecorder.lastRequest
        XCTAssertEqual(firstRequest?.url?.absoluteString, "https://delivery.example/api/carriers")
        XCTAssertNil(firstRequest?.value(forHTTPHeaderField: "If-None-Match"))

        let revalidationRecorder = CatalogRequestRecorder()
        let cached = CarrierCatalog(
            bundle: .main,
            cacheURL: cacheURL,
            loader: { request in
                await revalidationRecorder.record(request)
                return (Data(), Self.response(for: request, status: 304))
            }
        )
        XCTAssertEqual(cached.info(for: futureCarrier).displayName, "Future Express")
        // The cache is re-encoded from the decoded structs, so it must keep `optional`.
        XCTAssertEqual(
            cached.requirements(for: futureCarrier, trackingNumber: "FX12345678").map(\.isOptional),
            [true]
        )
        // And the fields a newer build reads.
        XCTAssertEqual(cached.info(for: futureCarrier).trackingSearchURL, "https://tracking.future.example/")
        XCTAssertEqual(cached.parse("https://tracking.future.example/?FX12345678").trackingNumber, "FX12345678")
        let future = Parcel(id: UUID(), trackingNumber: "FY00000001", label: "Example", carrier: futureCarrier,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        XCTAssertEqual(try XCTUnwrap(cached.trackingLinks(for: future, language: .en).first).url.absoluteString,
                       "https://tracking.future.example/fy-0000-0001")
        let cachedResult = await cached.refresh(
            from: URL(string: "https://delivery.example")!,
            force: true
        )
        XCTAssertEqual(cachedResult, .notModified)
        let revalidationRequest = await revalidationRecorder.lastRequest
        XCTAssertEqual(
            revalidationRequest?.value(forHTTPHeaderField: "If-None-Match"),
            "\"future-v1\""
        )
    }

    /// A server older than `trackingUrlForms` takes none of the bundled ones away.
    @MainActor
    func testAServerWithoutTrackingFormsKeepsTheBundledOnes() async throws {
        var contract = try XCTUnwrap(JSONSerialization.jsonObject(with: Self.bundledCatalogData) as? [String: Any])
        let carriers = try XCTUnwrap(contract["x-carriers"] as? [String: [String: Any]])
        contract["x-carriers"] = carriers.mapValues { $0.filter { $0.key != "trackingUrlForms" } }
        let older = try JSONSerialization.data(withJSONObject: contract)
        let catalog = try CarrierCatalog(data: Self.bundledCatalogData, loader: { request in
            (older, Self.response(for: request, status: 200))
        })
        let result = await catalog.refresh(from: URL(string: "https://delivery.example")!, force: true)
        XCTAssertEqual(result, .updated)
        let parcel = Parcel(id: UUID(), trackingNumber: "TKGTL0000000000A", label: "Example", carrier: .gtlGoto,
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        let link = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .en).first)
        XCTAssertTrue(link.url.absoluteString.hasSuffix("=TKGTL-0000000000A"))
    }

    /// Nor does one older than `pageLanguages`.
    @MainActor
    func testAServerWithoutPageLanguagesKeepsTheBundledOnes() async throws {
        var contract = try XCTUnwrap(JSONSerialization.jsonObject(with: Self.bundledCatalogData) as? [String: Any])
        let carriers = try XCTUnwrap(contract["x-carriers"] as? [String: [String: Any]])
        contract["x-carriers"] = carriers.mapValues { $0.filter { $0.key != "pageLanguages" } }
        let older = try JSONSerialization.data(withJSONObject: contract)
        let catalog = try CarrierCatalog(data: Self.bundledCatalogData, loader: { request in
            (older, Self.response(for: request, status: 200))
        })
        let result = await catalog.refresh(from: URL(string: "https://delivery.example")!, force: true)
        XCTAssertEqual(result, .updated)
        let parcel = Parcel(id: UUID(), trackingNumber: "ZZ000000000ZZ", label: "Example", carrier: CarrierID(rawValue: "gls-de"),
            createdAt: "2026-09-10T12:00:00Z", syncStatus: .ok, notificationsMuted: false)
        let link = try XCTUnwrap(catalog.trackingLinks(for: parcel, language: .de).first)
        XCTAssertEqual(link.url.absoluteString, "https://gls-group.eu/DE/de/paketverfolgung?match=ZZ000000000ZZ")
    }

    /// Whether the site serves its guides is kept with the cached catalog, and a 304 keeps it; the server's ETag covers
    /// it, so turning it off reaches the app as a new catalog.
    @MainActor
    func testWhetherTheSiteServesGuidesIsCachedAndKeptByANotModified() async throws {
        let cacheURL = FileManager.default.temporaryDirectory
            .appending(path: "carrier-catalog-\(UUID().uuidString).json")
        defer { try? FileManager.default.removeItem(at: cacheURL) }
        let site = URL(string: "https://delivery.example")!
        let served = try Self.catalogData(guidePages: true, carrierPages: ["dhl": ["page": "dhl", "claim": "https://claims.example/dhl"]])
        let first = try CarrierCatalog(
            data: Self.bundledCatalogData,
            cacheURL: cacheURL,
            loader: { request in (served, Self.response(for: request, status: 200, headers: ["ETag": "\"guides-v1\""])) }
        )
        XCTAssertFalse(first.guidePages)
        let firstResult = await first.refresh(from: site, force: true)
        XCTAssertEqual(firstResult, .updated)
        XCTAssertTrue(first.guidePages)

        let cached = CarrierCatalog(
            bundle: .main,
            cacheURL: cacheURL,
            loader: { request in (Data(), Self.response(for: request, status: 304)) }
        )
        XCTAssertTrue(cached.guidePages)
        let cachedResult = await cached.refresh(from: site, force: true)
        XCTAssertEqual(cachedResult, .notModified)
        XCTAssertTrue(cached.guidePages)
        XCTAssertNotNil(cached.amazonGuideURL(base: site, language: .en))
        XCTAssertEqual(cached.carrierPages["dhl"]?.claim, "https://claims.example/dhl", "The carriers' pages are kept with the catalog")

        // Without the field, as from an older server, the guides are off again, and stay off in the cache.
        let older = try Self.catalogData(guidePages: nil)
        let switched = CarrierCatalog(
            bundle: .main,
            cacheURL: cacheURL,
            loader: { request in (older, Self.response(for: request, status: 200, headers: ["ETag": "\"guides-v2\""])) }
        )
        let switchedResult = await switched.refresh(from: site, force: true)
        XCTAssertEqual(switchedResult, .updated)
        XCTAssertFalse(switched.guidePages)
        XCTAssertNil(switched.amazonGuideURL(base: site, language: .en))
        XCTAssertFalse(CarrierCatalog(bundle: .main, cacheURL: cacheURL).guidePages)
    }

    @MainActor
    func testASwitchOfServersReadsThatServersCatalogAndDropsTheLastOnesAnswer() async throws {
        let folder = FileManager.default.temporaryDirectory.appending(path: "catalog-switch-\(UUID().uuidString)", directoryHint: .isDirectory)
        defer { try? FileManager.default.removeItem(at: folder) }
        let peekCache = folder.appending(path: "carrier-catalog-v11.json")
        let otherCache = folder.appending(path: "carrier-catalog-v11-parcels.example.json")
        let site = URL(string: "https://delivery.example")!
        let served = try Self.catalogData(guidePages: true)
        let switching = SwitchingCatalog()
        let catalog = try CarrierCatalog(data: Self.bundledCatalogData, cacheURL: peekCache, loader: { request in
            await switching.during()
            return (served, Self.response(for: request, status: 200, headers: ["ETag": "\"guides-v1\""]))
        })
        let first = await catalog.refresh(from: site, force: true)
        XCTAssertEqual(first, .updated)
        XCTAssertTrue(catalog.guidePages)

        catalog.use(cacheURL: otherCache)
        XCTAssertFalse(catalog.guidePages, "A server not asked yet starts from the bundled catalog")
        catalog.use(cacheURL: peekCache)
        XCTAssertTrue(catalog.guidePages, "Switching back finds the catalog kept for that server")

        // A switch while the last server answers: its answer is dropped, and the new server's file stays unwritten.
        switching.action = { catalog.use(cacheURL: otherCache) }
        let dropped = await catalog.refresh(from: site, force: true)
        XCTAssertEqual(dropped, .skipped)
        XCTAssertFalse(catalog.guidePages)
        XCTAssertFalse(FileManager.default.fileExists(atPath: otherCache.path))
    }

    /// The whole catalog is read, checked and kept off the main thread, which goes on drawing meanwhile.
    @MainActor
    func testANewCatalogIsReadWhileTheMainThreadGoesOn() async throws {
        var whole = try XCTUnwrap(JSONSerialization.jsonObject(with: Self.bundledCatalogData) as? [String: Any])
        whole["guidePages"] = true
        let served = try JSONSerialization.data(withJSONObject: whole)
        let answered = AnswerMark()
        let catalog = try CarrierCatalog(data: Self.bundledCatalogData, loader: { request in
            answered.set()
            return (served, Self.response(for: request, status: 200))
        })
        var turns = 0
        let drawing = Task { @MainActor in
            while !Task.isCancelled {
                if answered.isSet, !catalog.guidePages { turns += 1 }
                await Task.yield()
            }
        }
        let result = await catalog.refresh(from: URL(string: "https://delivery.example")!, force: true)
        drawing.cancel()
        XCTAssertEqual(result, .updated)
        XCTAssertTrue(catalog.guidePages)
        // Read on the main thread, the answer leaves it a turn or two at most; a slow machine gives it fifteen otherwise.
        XCTAssertGreaterThan(turns, 5)
    }

    @MainActor
    func testRefreshedDefinitionsReplaceRememberedDetections() async throws {
        let catalog = try CarrierCatalog(
            data: Self.bundledCatalogData,
            loader: { request in (Self.futureCatalogData, Self.response(for: request, status: 200)) }
        )
        let futureCarrier = CarrierID(rawValue: "future-express")
        let link = "https://tracking.future.example/FX12345678"
        XCTAssertNotEqual(catalog.detect("FX12345678").carrier, futureCarrier)
        XCTAssertNotEqual(catalog.parse(link).carrier, futureCarrier)

        let result = await catalog.refresh(from: URL(string: "https://delivery.example")!, force: true)
        XCTAssertEqual(result, .updated)
        XCTAssertEqual(catalog.detect("FX12345678").carrier, futureCarrier)
        XCTAssertEqual(catalog.parse(link).carrier, futureCarrier)
    }

    @MainActor
    func testRejectsAnInvalidRemoteCatalogAndKeepsTheBundledDefinitions() async throws {
        let original = try CarrierCatalog(
            data: Self.bundledCatalogData,
            loader: { request in
                let invalid = Data("{\"x-carriers\":{}}".utf8)
                return (invalid, Self.response(for: request, status: 200))
            }
        )

        let result = await original.refresh(
            from: URL(string: "https://delivery.example")!,
            force: true
        )
        XCTAssertEqual(result, .failed)
        XCTAssertEqual(original.info(for: .amazonLogistics).displayName, "Amazon Logistics")
    }

    @MainActor
    func testACarrierThisBuildCannotReadKeepsItsDefinitionWhileTheOthersRefresh() async throws {
        let catalog = try CarrierCatalog(
            data: Self.bundledCatalogData,
            loader: { request in (Self.unreadableCarrierCatalogData, Self.response(for: request, status: 200)) }
        )
        let bundledName = catalog.info(for: .dpd).displayName

        let result = await catalog.refresh(from: URL(string: "https://delivery.example")!, force: true)
        XCTAssertEqual(result, .updated)
        XCTAssertEqual(catalog.info(for: CarrierID(rawValue: "future-express")).displayName, "Future Express")
        // DPD now asks for an input this build does not know.
        XCTAssertEqual(catalog.info(for: .dpd).displayName, bundledName)
    }

    func testJAndTAsksForTheLastFourDigitsOfAPhoneAsAnOptionalField() throws {
        let catalog = try PhoneDigitsCatalog.make()
        let requirements = catalog.requirements(for: .jAndTMx, trackingNumber: "JMX000000000001")
        XCTAssertEqual(requirements.map(\.field), [.phoneDigits])
        let digits = try XCTUnwrap(requirements.first)
        XCTAssertTrue(digits.isOptional)
        XCTAssertEqual(digits.showsMore, true)
        XCTAssertEqual(digits.inputMode, "numeric")
        // Typed on the number keys and kept to four digits.
        XCTAssertEqual(digits.normalizedValue(" 04 72 9"), "0472")
        XCTAssertTrue(digits.accepts("0472"))
        XCTAssertFalse(digits.accepts("472"))
        XCTAssertFalse(digits.accepts("04729"))
        XCTAssertTrue(digits.isSatisfied(by: " "), "The parcel is saved without them")
        XCTAssertFalse(digits.isSatisfied(by: "47"))
        // No other carrier asks for them.
        XCTAssertEqual(catalog.requirements(for: .dpd, trackingNumber: "06080000000002").map(\.field), [.dpdPostcode])
    }

    /// DHL reads the delivery postcode only to name the place where a parcel waits: Add never asks for it, the carrier
    /// change does while the page asks for it, and keeps the one the parcel has.
    func testDHLsPostcodeIsAskedInTheCarrierChangeOnlyForAParcelThatWaits() throws {
        let catalog = try PickupInputCatalog.make()
        let number = "00340434000000000012"
        XCTAssertTrue(catalog.requirements(for: .dhl, trackingNumber: number).isEmpty)
        XCTAssertEqual(catalog.pickupPostcodeField(for: .dhl, trackingNumber: number)?.maxLength, 5)
        XCTAssertNil(catalog.pickupPostcodeField(for: .dpd, trackingNumber: "06080000000002"))
        XCTAssertNil(catalog.givenPostcodeCountry(GivenPostcode(carrier: .dhl, postcode: "10115")), "DHL takes any country's")

        var parcel = Parcel(shared: PublicPackage(
            id: UUID(), trackingNumber: number, label: "", carrier: .dhl, createdAt: "2026-10-01T08:00:00Z", syncStatus: .ok,
            carrierData: PublicPackageCarrierData(), notificationsMuted: false, trackingEvents: []
        ))
        XCTAssertTrue(catalog.changeRequirements(for: .dhl, parcel: parcel).isEmpty)

        // Asked on the parcel's page.
        parcel.pickupPostcodeAsked = true
        let asked = try XCTUnwrap(catalog.changeRequirements(for: .dhl, parcel: parcel).first)
        XCTAssertEqual(asked.field, .dpdPostcode)
        XCTAssertTrue(asked.accepts("10115"))
        XCTAssertFalse(asked.accepts("8001"))
        XCTAssertTrue(asked.isSatisfied(by: ""), "The parcel is saved without it")
        XCTAssertEqual(catalog.changePostcodeHelpKey(for: .dhl, parcel: parcel), "detail.postcodeNamesPickup")
        XCTAssertEqual(catalog.changeRequirements(for: .dpd, parcel: parcel).map(\.field), [.dpdPostcode], "Another carrier asks as in Add")
        XCTAssertEqual(catalog.changePostcodeHelpKey(for: .dpd, parcel: parcel), catalog.optionalPostcodeHelpKey(.dpd))

        // Given: its field stays, whatever the service asks, and takes one from another country as it stands.
        parcel.pickupPostcodeAsked = nil
        parcel.dpdPostcode = "10115"
        XCTAssertEqual(catalog.changeRequirements(for: .dhl, parcel: parcel).map(\.maxLength), [5])
        XCTAssertEqual(catalog.changePostcodeHelpKey(for: .dhl, parcel: parcel), "detail.postcodeNamesPickup")
        parcel.dpdPostcode = "SW1A 1AA"
        XCTAssertTrue(try XCTUnwrap(catalog.changeRequirements(for: .dhl, parcel: parcel).first).accepts("SW1A 1AA"))
        XCTAssertTrue(catalog.changeRequirements(for: .unknown, parcel: parcel).isEmpty)

        // DHL itself asked for it, to tell shipments with the same number apart.
        parcel.dpdPostcode = nil
        parcel.syncError = "carrier:input_required"
        XCTAssertTrue(try XCTUnwrap(catalog.changeRequirements(for: .dhl, parcel: parcel).first).accepts("SW1A 1AA"))
        XCTAssertEqual(catalog.changePostcodeHelpKey(for: .dhl, parcel: parcel), catalog.optionalPostcodeHelpKey(.dhl))
    }

    /// The build before read the field over and cached the catalog without it, beside its ETag: the cache's name changed.
    @MainActor
    func testACatalogWithDHLsPickupFieldIsCachedWithIt() async throws {
        let cacheURL = FileManager.default.temporaryDirectory.appending(path: "carrier-catalog-\(UUID().uuidString).json")
        defer { try? FileManager.default.removeItem(at: cacheURL) }
        let first = CarrierCatalog(cacheURL: cacheURL, loader: { request in
            (PickupInputCatalog.data, Self.response(for: request, status: 200, headers: ["ETag": "\"pickup-v1\""]))
        })
        let result = await first.refresh(from: URL(string: "https://delivery.example")!, force: true)
        XCTAssertEqual(result, .updated)
        XCTAssertNotNil(CarrierCatalog(cacheURL: cacheURL).pickupPostcodeField(for: .dhl, trackingNumber: "00340434000000000012"))
    }

    /// A build before the field could not read J&T's definition, so it kept its old one beside the new ETag: the
    /// cache's name changed with the field, and a cache this build writes keeps it.
    @MainActor
    func testACatalogWithThePhoneDigitsRefreshesAndIsCachedWithThem() async throws {
        let cacheURL = FileManager.default.temporaryDirectory
            .appending(path: "carrier-catalog-\(UUID().uuidString).json")
        defer { try? FileManager.default.removeItem(at: cacheURL) }
        let catalog = try CarrierCatalog(
            data: Self.bundledCatalogData,
            cacheURL: cacheURL,
            loader: { request in
                (PhoneDigitsCatalog.data, Self.response(for: request, status: 200, headers: ["ETag": "\"digits-v1\""]))
            }
        )

        let result = await catalog.refresh(from: URL(string: "https://delivery.example")!, force: true)
        XCTAssertEqual(result, .updated)
        XCTAssertEqual(catalog.requirements(for: .jAndTMx, trackingNumber: "JMX000000000001").map(\.field), [.phoneDigits])

        let cached = CarrierCatalog(bundle: .main, cacheURL: cacheURL)
        let requirement = try XCTUnwrap(cached.requirements(for: .jAndTMx, trackingNumber: "JMX000000000001").first)
        XCTAssertEqual(requirement.field, .phoneDigits)
        XCTAssertTrue(requirement.isOptional)
        XCTAssertEqual(requirement.showsMore, true)
    }

    /// The server sends the bundled catalog without indentation, its slashes as they are, and less
    /// what the apps read no differently. Builds before the 16 MiB limit refuse more than 4 MiB, so it
    /// must stay below that with a margin while they are in use, or their every refresh fails and they
    /// keep the catalog they have: 3.5 MiB, as the server's route test checks.
    func testTheCatalogStaysBelowTheRefreshLimit() throws {
        let compact = try JSONSerialization.data(withJSONObject: JSONSerialization.jsonObject(with: Self.bundledCatalogData),
                                                 options: .withoutEscapingSlashes)
        XCTAssertLessThan(compact.count, 4 * 1_024 * 1_024 / 8 * 7)
    }

    /// A catalog over the 4 MiB earlier builds refused is read; one over the limit is refused, and the app keeps its own.
    @MainActor
    func testACatalogOverFourMiBRefreshesAndOneOverTheLimitIsRefused() async throws {
        // JSON allows any run of spaces after the value.
        func padded(to size: Int) -> Data {
            Self.futureCatalogData + Data(repeating: UInt8(ascii: " "), count: size - Self.futureCatalogData.count)
        }
        let futureCarrier = CarrierID(rawValue: "future-express")
        let large = padded(to: 5 * 1_024 * 1_024)
        let read = try CarrierCatalog(data: Self.bundledCatalogData, loader: { request in (large, Self.response(for: request, status: 200)) })
        let readResult = await read.refresh(from: URL(string: "https://delivery.example")!, force: true)
        XCTAssertEqual(readResult, .updated)
        XCTAssertEqual(read.info(for: futureCarrier).displayName, "Future Express")

        let tooLarge = padded(to: CarrierCatalog.maximumResponseBytes + 1)
        let refused = try CarrierCatalog(data: Self.bundledCatalogData, loader: { request in (tooLarge, Self.response(for: request, status: 200)) })
        let refusedResult = await refused.refresh(from: URL(string: "https://delivery.example")!, force: true)
        XCTAssertEqual(refusedResult, .failed)
        XCTAssertNotEqual(refused.info(for: futureCarrier).displayName, "Future Express")
    }

    /// Link rules read as in the shared engine's `parseTrackingInput`.
    func testLinkRulesReadAsInTheSharedEngine() throws {
        let links = try CarrierCatalog(data: Self.linkRulesCatalogData)
        let bare = CarrierID(rawValue: "bare-post"), market = CarrierID(rawValue: "market-one")
        let page = CarrierID(rawValue: "page-post"), portal = CarrierID(rawValue: "portal-post")

        // A portal that puts the number alone in the query.
        let query = links.parse("https://bare.example/track?BP12345678")
        XCTAssertEqual(query.trackingNumber, "BP12345678")
        XCTAssertEqual(query.carrier, bare)

        // A marketplace link names its own carrier only for that carrier's numbers.
        XCTAssertEqual(links.parse("https://market.example/track?numer=MO12345678").carrier, market)
        XCTAssertEqual(links.parse("https://market.example/track?numer=BP12345678").carrier, bare)

        // A host that is also the number's carrier's own page names that carrier.
        XCTAssertEqual(links.parse("https://portal.example/t/PP123456789").carrier, page)
        XCTAssertEqual(links.parse("https://portal.example/T/QQ123456789").carrier, portal)

        // A link that defers to the number keeps two carriers the number fits for the user.
        let shared = links.parse("https://net.example/?id=N1234567890")
        XCTAssertEqual(shared.carrier, .unknown)
        XCTAssertEqual(shared.confidence, .low)
        XCTAssertEqual(Set(shared.candidates), [CarrierID(rawValue: "net-a"), CarrierID(rawValue: "net-b")])
    }

    func testAHiddenNumberLinksToTheCarriersSearchPage() throws {
        var parcel = Parcel(
            id: UUID(), trackingNumber: "", label: "Parcel", carrier: .swissPost,
            createdAt: "2026-09-07T13:00:00Z", syncStatus: .ok, notificationsMuted: false
        )
        let link = try XCTUnwrap(catalog.searchLink(for: parcel, language: .fr))
        XCTAssertEqual(link.url.absoluteString, "https://www.post.ch/de/empfangen/sendung-verfolgen?lang=fr")
        // A carrier with no page to type the number in has no link.
        parcel.carrier = .amazonLogistics
        XCTAssertNil(try CarrierCatalog.bundled(pages: [.amazonLogistics: [.search: nil]]).searchLink(for: parcel, language: .fr))
    }

    func testAQuietParcelLinksItsCarriersHelpAndSaysWhatItsTrackingLeavesOut() throws {
        var parcel = Parcel(
            id: UUID(), trackingNumber: "100000000000000001", label: "Parcel", carrier: .springGDS,
            createdAt: "2026-09-07T13:00:00Z", syncStatus: .ok, notificationsMuted: false
        )
        // PostNL's tracker names no carrier abroad for Spring's 18-digit numbers.
        XCTAssertTrue(catalog.hidesDestinationLeg(parcel))
        XCTAssertEqual(catalog.helpLink(for: parcel, language: .en)?.name, "PostNL")
        parcel.trackingNumber = "RR123456785NL"
        XCTAssertFalse(catalog.hidesDestinationLeg(parcel))
        // Swiss Post's help page follows the reader's language.
        parcel.carrier = .swissPost
        let help = try XCTUnwrap(catalog.helpLink(for: parcel, language: .it))
        XCTAssertEqual(help.url.absoluteString, "https://www.post.ch/de/hilfe-und-kontakt/empfangen?lang=it")
        // A carrier with no help page has no link.
        parcel.carrier = .yunexpress
        XCTAssertNil(try CarrierCatalog.bundled(helpPages: [.yunexpress: nil]).helpLink(for: parcel, language: .en))
    }

    func testAWrongAddressLinksTheCarriersPageAboutItElseItsHelpWhereNobodyIsKnownToCorrectIt() throws {
        func link(_ who: DeliveryRequestWho, _ carrier: CarrierID?, url: String? = nil) -> ParcelTrackingLink? {
            catalog.requestLink(for: DeliveryRequest(kind: .address, scan: UUID(), who: who, carrier: carrier, url: url), language: .it)
        }
        let own = try XCTUnwrap(link(.recipient, .laPoste, url: "https://www.laposte.fr/conseils-pratiques/erreur-adresse-incomplete"))
        XCTAssertEqual(own.url.absoluteString, "https://www.laposte.fr/conseils-pratiques/erreur-adresse-incomplete")
        XCTAssertEqual(own.name, "La Poste / Colissimo")
        XCTAssertEqual(link(.contact, .swissPost)?.url.absoluteString, "https://www.post.ch/de/hilfe-und-kontakt/empfangen?lang=it")
        // Only its own page helps where the recipient or the sender can correct it.
        XCTAssertNil(link(.recipient, .swissPost))
        XCTAssertNil(link(.sender, .swissPost))
        XCTAssertNil(link(.recipient, .laPoste, url: "http://www.laposte.fr/"))
        XCTAssertNil(link(.contact, nil))
        XCTAssertNil(link(.contact, CarrierID(rawValue: "carrier-of-tomorrow"), url: "https://example.com/"))
    }

    private static var bundledCatalogData: Data {
        get throws {
            let url = try XCTUnwrap(
                Bundle.main.url(forResource: "CarrierCatalog", withExtension: "json")
            )
            return try Data(contentsOf: url)
        }
    }

    private static let futureCatalogData = Data("""
    {
      "version": "test-v1",
      "x-carriers": {
        "future-express": {
          "displayName": "Future Express",
          "color": "#123456",
          "selectable": true,
          "timezone": "Europe/Paris",
          "tracking": {
            "mode": "automatic",
            "adapter": "future-express",
            "requirements": [{
              "field": "dpdPostcode",
              "validator": "swissPostcode",
              "optional": true,
              "label": "Delivery postcode",
              "type": "text",
              "pattern": "^[0-9]{4}$",
              "maxLength": 4,
              "inputMode": "numeric"
            }]
          },
          "trackingUrlTemplate": "https://tracking.future.example/{trackingNumber}",
          "trackingUrlForms": [{ "pattern": "^FY(\\\\d{4})(\\\\d{4})$", "number": "FY-$1-$2", "lowercase": true }],
          "trackingSearchUrl": "https://tracking.future.example/",
          "linkRules": [{
            "domains": ["tracking.future.example"],
            "path": "^/([^/?#]+)$"
          }, {
            "domains": ["tracking.future.example"],
            "query": "^(FX\\\\d{8})$"
          }],
          "detectionRules": [{
            "pattern": "^FX\\\\d{8}$",
            "confidence": "high"
          }]
        },
        "unknown": {
          "displayName": "Carrier",
          "color": "#8e8e93",
          "selectable": false,
          "timezone": "UTC",
          "tracking": { "mode": "link-only", "adapter": null },
          "linkRules": [],
          "detectionRules": []
        }
      }
    }
    """.utf8)

    /// The future catalog as a server sends it with `guidePages`, or without it (nil) as an older server does.
    private static func catalogData(guidePages: Bool?, carrierPages: [String: Any]? = nil) throws -> Data {
        var answer = try XCTUnwrap(JSONSerialization.jsonObject(with: futureCatalogData) as? [String: Any])
        answer["guidePages"] = guidePages
        answer["carrierPages"] = carrierPages
        return try JSONSerialization.data(withJSONObject: answer)
    }

    /// A catalog from a newer release whose rules name a check this build does not have.
    private static let unknownChecksumCatalogData = Data(#"""
    {
      "x-carriers": {
        "future-express": {
          "displayName": "Future Express", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "future-express", "recognitionRank": 4 },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^FX\\d{8}$", "confidence": "high", "checksum": "future-check" }]
        },
        "check-post": {
          "displayName": "Check Post", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "check-post", "recognitionRank": 3 },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^\\d{10}$", "confidence": "low", "checksum": "mod7", "preferred": true }]
        },
        "plain-post": {
          "displayName": "Plain Post", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "plain-post", "recognitionRank": 2 },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^(?:\\d{10}|[A-Z]{2}\\d{9}[A-Z]{2})$", "confidence": "low" }]
        },
        "future-post": {
          "displayName": "Future Post", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "future-post", "recognitionRank": 1 },
          "linkRules": [],
          "detectionRules": [{
            "pattern": "^(?:\\d{10}|[A-Z]{2}\\d{9}[A-Z]{2})$", "confidence": "low",
            "checksum": "future-check", "preferred": true
          }]
        },
        "intl-post": {
          "displayName": "Postal carrier", "color": "#123456", "selectable": false, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "universal" },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^[A-Z]{2}\\d{9}[A-Z]{2}$", "confidence": "high", "checksum": "s10" }]
        },
        "unknown": {
          "displayName": "Carrier", "color": "#8e8e93", "selectable": false, "timezone": "UTC",
          "tracking": { "mode": "link-only", "adapter": null },
          "linkRules": [],
          "detectionRules": []
        }
      }
    }
    """#.utf8)

    /// A carrier whose rule for 17 and 18 is a last resort, beside one that takes any sixteen digits.
    private static let lastResortCatalogData = Data(#"""
    {
      "x-carriers": {
        "weak-express": {
          "displayName": "Weak Express", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "weak-express", "recognitionRank": 2 },
          "linkRules": [],
          "detectionRules": [
            { "pattern": "^(?!1[78])\\d{16}$", "confidence": "low" },
            { "pattern": "^1[78]\\d{14}$", "confidence": "low", "lastResort": true }
          ]
        },
        "plain-post": {
          "displayName": "Plain Post", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "plain-post", "recognitionRank": 1 },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^\\d{16}$", "confidence": "low" }]
        },
        "unknown": {
          "displayName": "Carrier", "color": "#8e8e93", "selectable": false, "timezone": "UTC",
          "tracking": { "mode": "link-only", "adapter": null },
          "linkRules": [],
          "detectionRules": []
        }
      }
    }
    """#.utf8)

    private static let untrackedIssuerCatalogData = Data(#"""
    {
      "x-carriers": {
        "agent-express": {
          "displayName": "Agent Express", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "link-only", "adapter": null },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^Y\\d{10}W\\d$", "confidence": "high" }]
        },
        "relayed-express": {
          "displayName": "Relayed Express", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "universal" },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^RX\\d{10}$", "confidence": "high" }]
        },
        "tracked-express": {
          "displayName": "Tracked Express", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "tracked-express" },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^TX\\d{10}$", "confidence": "high" }]
        },
        "last-mile": {
          "displayName": "Last Mile", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "last-mile", "recognitionRank": 2 },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^(?:Y\\d{10}W\\d|[RT]X\\d{10})$", "confidence": "low", "preferred": true }]
        },
        "plain-post": {
          "displayName": "Plain Post", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "plain-post", "recognitionRank": 1 },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^[A-Z]{1,2}\\d{10}(?:W\\d)?$", "confidence": "low" }]
        },
        "unknown": {
          "displayName": "Carrier", "color": "#8e8e93", "selectable": false, "timezone": "UTC",
          "tracking": { "mode": "link-only", "adapter": null },
          "linkRules": [],
          "detectionRules": []
        }
      }
    }
    """#.utf8)

    private static let recognitionPatternCatalogData = Data(#"""
    {
      "x-carriers": {
        "pro-freight": {
          "displayName": "Pro Freight", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "pro-freight", "recognitionRank": 2, "recognitionPattern": "^\\d{11}$" },
          "linkRules": [],
          "detectionRules": [
            { "pattern": "^\\d{10}0\\d$", "confidence": "low", "checksum": "saia" },
            { "pattern": "^\\d{11}$", "confidence": "low" }
          ]
        },
        "plain-post": {
          "displayName": "Plain Post", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "plain-post", "recognitionRank": 1 },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^\\d{11,12}$", "confidence": "low" }]
        },
        "unknown": {
          "displayName": "Carrier", "color": "#8e8e93", "selectable": false, "timezone": "UTC",
          "tracking": { "mode": "link-only", "adapter": null },
          "linkRules": [],
          "detectionRules": []
        }
      }
    }
    """#.utf8)

    /// A newer catalog in which one carrier asks for an input this build does not know.
    private static let unreadableCarrierCatalogData = Data(#"""
    {
      "x-carriers": {
        "future-express": {
          "displayName": "Future Express", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "future-express" },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^FX\\d{8}$", "confidence": "high" }]
        },
        "dpd": {
          "displayName": "DPD Renamed", "color": "#dc0032", "selectable": true, "timezone": "Europe/Zurich",
          "tracking": { "mode": "automatic", "adapter": "dpd", "requirements": [{
            "field": "recipientPhone", "validator": "phone", "label": "Phone", "type": "text"
          }] },
          "linkRules": [],
          "detectionRules": []
        },
        "unknown": {
          "displayName": "Carrier", "color": "#8e8e93", "selectable": false, "timezone": "UTC",
          "tracking": { "mode": "link-only", "adapter": null },
          "linkRules": [],
          "detectionRules": []
        }
      }
    }
    """#.utf8)

    private static let linkRulesCatalogData = Data(#"""
    {
      "x-carriers": {
        "bare-post": {
          "displayName": "Bare Post", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "bare-post" },
          "linkRules": [{ "domains": ["bare.example"], "query": "^(BP\\d{8})$" }],
          "detectionRules": [{ "pattern": "^BP\\d{8}$", "confidence": "high" }]
        },
        "market-one": {
          "displayName": "Market One", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "market-one" },
          "linkRules": [{ "domains": ["market.example"], "params": ["numer"], "ownNumbersOnly": true }],
          "detectionRules": [{ "pattern": "^MO\\d{8}$", "confidence": "high" }]
        },
        "page-post": {
          "displayName": "Page Post", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "page-post" },
          "trackingUrlTemplate": "https://track.portal.example/{trackingNumber}",
          "linkRules": [],
          "detectionRules": [{ "pattern": "^PP\\d{9}$", "confidence": "high" }]
        },
        "portal-post": {
          "displayName": "Portal Post", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "portal-post" },
          "trackingUrlTemplate": "https://portal.example/t/{trackingNumber}",
          "linkRules": [{ "domains": ["portal.example"], "path": "^/t/([^/]+)$" }],
          "detectionRules": [{ "pattern": "^QQ\\d{9}$", "confidence": "high" }]
        },
        "net-a": {
          "displayName": "Net A", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "net-a" },
          "linkRules": [{ "domains": ["net.example"], "params": ["id"], "detectFromNumber": true }],
          "detectionRules": [{ "pattern": "^N\\d{10}$", "confidence": "low" }]
        },
        "net-b": {
          "displayName": "Net B", "color": "#123456", "selectable": true, "timezone": "UTC",
          "tracking": { "mode": "automatic", "adapter": "net-b" },
          "linkRules": [{ "domains": ["net.example"], "params": ["id"], "detectFromNumber": true }],
          "detectionRules": [{ "pattern": "^N\\d{10}$", "confidence": "low" }]
        },
        "unknown": {
          "displayName": "Carrier", "color": "#8e8e93", "selectable": false, "timezone": "UTC",
          "tracking": { "mode": "link-only", "adapter": null },
          "linkRules": [],
          "detectionRules": []
        }
      }
    }
    """#.utf8)

    private static func response(
        for request: URLRequest,
        status: Int,
        headers: [String: String]? = nil
    ) -> HTTPURLResponse {
        HTTPURLResponse(
            url: request.url!,
            statusCode: status,
            httpVersion: "HTTP/1.1",
            headerFields: headers
        )!
    }
}

private actor CatalogRequestRecorder {
    private var requests: [URLRequest] = []

    func record(_ request: URLRequest) {
        requests.append(request)
    }

    var lastRequest: URLRequest? { requests.last }
}

extension CarrierCatalogTests {
    /// The scraper's published detection corpus records what the
    /// TypeScript engine answers for every sample number; the Swift port must agree, the candidates in its order.
    func testDetectionMatchesTheSharedGoldenFile() throws {
        // 11,000 numbers, more with each scraper release: on GitHub that is near the two minutes a test has there.
        executionTimeAllowance = 420
        struct Entry: Decodable {
            let input: String
            let carrier: String
            let confidence: String
            let candidates: [String]
            let preferred: [String]?
            let asked: [String]?
        }
        let url = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "DetectionGolden", withExtension: "json"))
        let entries = try JSONDecoder().decode([Entry].self, from: Data(contentsOf: url))
        XCTAssertGreaterThan(entries.count, 100)
        var mismatches: [String] = []
        for entry in entries {
            let match = catalog.detect(entry.input)
            let confidence: String
            switch match.confidence {
            case .high: confidence = "high"
            case .low: confidence = "low"
            case .none: confidence = "none"
            }
            let candidates = match.candidates.map(\.rawValue)
            let preferred = match.preferred.map(\.rawValue)
            if match.carrier.rawValue != entry.carrier || confidence != entry.confidence
                || candidates != entry.candidates || preferred != (entry.preferred ?? []) {
                mismatches.append("\(entry.input): expected \(entry.carrier)/\(entry.confidence) \(entry.candidates) "
                    + "\(entry.preferred ?? []), got \(match.carrier.rawValue)/\(confidence) \(candidates) \(preferred)")
            }
            // The catalog's static candidate order follows the shared engine.
            let asked = catalog.recognitionCandidates(for: entry.input).map(\.rawValue)
            if asked != (entry.asked ?? []) {
                mismatches.append("\(entry.input): expected to ask \(entry.asked ?? []), got \(asked)")
            }
        }
        XCTAssertEqual(mismatches, [], mismatches.prefix(10).joined(separator: "\n"))
    }

    /// What the scraper's parser makes of every input its own tests hand it (`npm run ios:resources`
    /// answers shared/parse-inputs.json); the port must read each the same, but for those
    /// shared/parse-gaps.json lists, its candidates in the same order, as in the detection golden.
    func testParsingMatchesTheSharedGoldenFile() throws {
        struct Entry: Decodable {
            let input: String
            let trackingNumber: String
            let carrier: String
            let confidence: String
            let candidates: [String]
            let source: String
            let trackingUrl: String?
            let gap: String?
        }
        let url = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "ParseGolden", withExtension: "json"))
        let entries = try JSONDecoder().decode([Entry].self, from: Data(contentsOf: url))
        XCTAssertGreaterThan(entries.count, 1000)
        var mismatches: [String] = []
        for entry in entries where entry.gap == nil {
            let match = catalog.parse(entry.input)
            let confidence: String
            switch match.confidence {
            case .high: confidence = "high"
            case .low: confidence = "low"
            case .none: confidence = "none"
            }
            let read = [match.trackingNumber, match.carrier.rawValue, confidence, match.source.rawValue,
                        "\(match.candidates.map(\.rawValue))", match.trackingURL ?? "nil"]
            let expected = [entry.trackingNumber, entry.carrier, entry.confidence, entry.source,
                            "\(entry.candidates)", entry.trackingUrl ?? "nil"]
            if read != expected {
                mismatches.append("\(entry.input): expected \(expected), got \(read)")
            }
        }
        XCTAssertEqual(mismatches, [], mismatches.prefix(10).joined(separator: "\n"))
    }

    /// The scraper's published checksum vectors record what each TypeScript validator
    /// answers for synthetic inputs; the Swift checksum of the same id must agree.
    func testChecksumsMatchTheSharedVectors() throws {
        struct Vector: Decodable {
            let input: String
            let passes: Bool

            init(from decoder: Decoder) throws {
                var pair = try decoder.unkeyedContainer()
                input = try pair.decode(String.self)
                passes = try pair.decode(Bool.self)
                guard pair.isAtEnd else {
                    throw DecodingError.dataCorruptedError(in: pair, debugDescription: "A vector is an input and its answer.")
                }
            }
        }
        struct File: Decodable {
            let version: Int
            let vectors: [String: [Vector]]
        }
        let url = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "ChecksumVectors", withExtension: "json"))
        let file = try JSONDecoder().decode(File.self, from: Data(contentsOf: url))
        XCTAssertEqual(file.version, 1)
        XCTAssertFalse(file.vectors.isEmpty)
        var mismatches: [String] = []
        for (id, vectors) in file.vectors.sorted(by: { $0.key < $1.key }) {
            for vector in vectors {
                let input = String(reflecting: vector.input)
                guard let passes = CarrierCatalog.checksumPasses(id, vector.input) else {
                    mismatches.append("\(id) \(input): the app does not know this checksum")
                    break
                }
                if passes != vector.passes {
                    mismatches.append("\(id) \(input): expected \(vector.passes), got \(passes)")
                }
            }
        }
        XCTAssertEqual(mismatches, [], mismatches.prefix(10).joined(separator: "\n"))
    }

    /// The front door's examples (shared/reading.json): Add reads the same number out of a message and holds
    /// back the same order numbers.
    func testTextReadsAsTheFrontDoorReadsIt() throws {
        struct Example: Decodable {
            let text: String
            let shop: OrderShop?
            /// The tracking number read, or none.
            let number: String?
            /// The carrier that claims the number read instead, with certainty.
            let carrier: String?
            /// Whether the number read is a pickup code, which Add holds back.
            let pickup: Bool?
        }
        struct File: Decodable {
            let examples: [Example]
        }
        let url = try XCTUnwrap(Bundle.main.url(forResource: "Reading", withExtension: "json"))
        let file = try JSONDecoder().decode(File.self, from: Data(contentsOf: url))
        XCTAssertEqual(CarrierCatalog.orderNumbers.map { $0.shop }, [.amazon, .shein, .shopee, .temu, .mercadolibre])
        XCTAssertFalse(CarrierCatalog.candidatePatterns.isEmpty)
        XCTAssertGreaterThan(file.examples.count, 40)
        var mismatches: [String] = []
        for example in file.examples {
            let text = String(reflecting: example.text)
            let order = catalog.order(in: example.text)
            if order != example.shop {
                mismatches.append("\(text): expected \(example.shop?.rawValue ?? "no shop"), got \(order?.rawValue ?? "no shop")")
            }
            let match = catalog.read(example.text)
            if let number = example.number, match.trackingNumber != number {
                mismatches.append("\(text): expected to read \(String(reflecting: number)), got \(String(reflecting: match.trackingNumber))")
            }
            if let carrier = example.carrier, match.carrier.rawValue != carrier || match.confidence != .high {
                mismatches.append("\(text): expected \(carrier) to claim it, got \(match.carrier.rawValue)/\(match.confidence)")
            }
            if let pickup = example.pickup, CarrierCatalog.isPickupCode(CarrierCatalog.normalize(match.trackingNumber)) != pickup {
                mismatches.append("\(text): expected \(pickup ? "a pickup code" : "no pickup code")")
            }
        }
        XCTAssertEqual(mismatches, [], mismatches.prefix(10).joined(separator: "\n"))
        // Each shop's notice is the front door's, in every language.
        let languages = try JSONDecoder().decode([String: [String: String]].self, from: Data(
            contentsOf: XCTUnwrap(Bundle.main.url(forResource: "Localization", withExtension: "json"))
        ))
        for (language, messages) in languages {
            for (shop, _) in CarrierCatalog.orderNumbers {
                XCTAssertNotNil(messages["door.order.\(shop.rawValue).title"], "\(language) \(shop)")
                XCTAssertNotNil(messages["door.order.\(shop.rawValue).body"], "\(language) \(shop)")
            }
        }
    }

    /// The web's Add examples (shared/reading.json): an ID of 6 to 40 letters alone that no carrier's rule claims
    /// is read as typed, under no carrier, and nothing else is.
    func testAnIDNoCarrierRecognizesReadsAsTheWebReadsIt() throws {
        struct Example: Decodable {
            let text: String
            let number: String
            let unrecognized: Bool?
        }
        struct File: Decodable {
            let unrecognized: [Example]
        }
        let url = try XCTUnwrap(Bundle.main.url(forResource: "Reading", withExtension: "json"))
        let file = try JSONDecoder().decode(File.self, from: Data(contentsOf: url))
        XCTAssertGreaterThan(file.unrecognized.count, 10)
        var mismatches: [String] = []
        for example in file.unrecognized {
            let match = catalog.readTrackingInput(example.text)
            let text = String(reflecting: example.text)
            let unrecognized = example.unrecognized ?? false
            if match.trackingNumber != example.number {
                mismatches.append("\(text): expected to read \(String(reflecting: example.number)), got \(String(reflecting: match.trackingNumber))")
            }
            if match.unrecognized != unrecognized { mismatches.append("\(text): expected unrecognized=\(unrecognized)") }
            if unrecognized && (match.carrier != .unknown || match.confidence != .none || match.source != .number) {
                mismatches.append("\(text): expected no carrier from the number, got \(match.carrier.rawValue)/\(match.confidence)/\(match.source)")
            }
            if catalog.unrecognizedTrackingNumber(example.text) != unrecognized {
                mismatches.append("\(text): expected unrecognizedTrackingNumber=\(unrecognized)")
            }
        }
        XCTAssertEqual(mismatches, [], mismatches.joined(separator: "\n"))
    }

    /// The front door's check-digit examples (shared/reading.json): Add asks about the same numbers.
    func testCheckDigitsAreQuestionedAsTheFrontDoorQuestionsThem() throws {
        struct Example: Decodable {
            let number: String
            let trouble: Bool
            let suggestion: String?
        }
        struct File: Decodable {
            let checkDigits: [Example]
        }
        let url = try XCTUnwrap(Bundle.main.url(forResource: "Reading", withExtension: "json"))
        let file = try JSONDecoder().decode(File.self, from: Data(contentsOf: url))
        XCTAssertGreaterThan(file.checkDigits.count, 5)
        for example in file.checkDigits {
            let expected = example.trouble ? CheckDigitTrouble(suggestion: example.suggestion) : nil
            XCTAssertEqual(catalog.checkDigitTrouble(example.number), expected, example.number)
        }
    }

    /// "Did you mean …?" marks the characters the suggestion changes, and only those, as the front door does.
    func testSuggestionMarksTheCharactersItChanges() {
        let cases = [
            (typed: "LX9999999B7DE", suggestion: "LX999999987DE", marked: ["8"]),
            (typed: "1X123456785DE", suggestion: "IX123456785DE", marked: ["I"]),
            (typed: "RR12345678SCH", suggestion: "RR123456785CH", marked: ["5"]),
            (typed: "LXZ234567B5DE", suggestion: "LX223456785DE", marked: ["2", "8"]),
        ]
        for example in cases {
            let label = AddParcelView.suggestionLabel(example.suggestion, typed: example.typed) { "Meinten Sie \($0) wirklich?" }
            XCTAssertEqual(String(label.characters), "Meinten Sie \(example.suggestion) wirklich?")
            let marked = label.runs[AttributeScopes.SwiftUIAttributes.BackgroundColorAttribute.self]
                .filter { $0.0 != nil }
                .map { String(label[$0.1].characters) }
            XCTAssertEqual(marked, example.marked, example.typed)
            // The number is set in monospace; the words around it are not.
            let set = label.runs[AttributeScopes.SwiftUIAttributes.FontAttribute.self]
                .filter { $0.0 != nil }
                .map { String(label[$0.1].characters) }
            XCTAssertEqual(set, [example.suggestion], example.typed)
        }
    }

    /// The numbers one text names, in the order written, and those of them Add offers together (shared/reading.json): the
    /// front door and the website's Add read the same.
    func testSeveralNumbersAreReadAsTheWebsiteReadsThem() throws {
        struct Number: Decodable, Equatable {
            let number: String
            let carrier: String

            init(_ number: NumberInText) { self.number = number.normalized; carrier = number.match.carrier.rawValue }
        }
        struct Example: Decodable {
            let text: String
            let country: String?
            let numbers: [Number]
            /// What Add offers, where it isn't the same.
            let add: [Number]?
            /// Those ticked at first, where not all are.
            let ticked: [String]?
        }
        struct File: Decodable {
            let several: [Example]
        }
        let url = try XCTUnwrap(Bundle.main.url(forResource: "Reading", withExtension: "json"))
        let file = try JSONDecoder().decode(File.self, from: Data(contentsOf: url))
        XCTAssertGreaterThan(file.several.compactMap(\.add).count, 5)
        for example in file.several {
            let listed = catalog.numbers(in: example.text)
            XCTAssertEqual(listed.map(Number.init), example.numbers, String(reflecting: example.text))
            let offered = catalog.severalNumbers(in: example.text, country: example.country)
            XCTAssertEqual(offered.map(Number.init), example.add ?? example.numbers, String(reflecting: example.text))
            XCTAssertEqual(SeveralChoice().picked(of: offered).map(\.normalized), example.ticked ?? offered.map(\.normalized),
                           String(reflecting: example.text))
            // Only one label's own list vouches for a number whose shape proves no carrier.
            XCTAssertTrue(listed.allSatisfy { $0.match.confidence == .high || $0.match.carrier == .unknown }, String(reflecting: example.text))
        }
    }

    /// A mobile number, made up, as it is dialled in the reader's country is no parcel's; abroad it may be one.
    func testAMobileNumberAsDialledAtHomeIsNoParcels() {
        for (number, home) in [("0961123456", "PY"), ("87010000000", "KZ")] {
            let text = "\(number)\n1ZDEMO202600000001"
            XCTAssertEqual(catalog.severalNumbers(in: text, country: home).map(\.normalized), [], number)
            for country in ["CH", nil] {
                XCTAssertEqual(catalog.severalNumbers(in: text, country: country).map(\.normalized), [number, "1ZDEMO202600000001"], number)
            }
        }
    }

    /// What stays in Add's field past the numbers it offers at once (shared/reading.json), as on the website.
    func testTheTextPastTheNumbersOfferedStaysAsTheWebsiteLeavesIt() throws {
        struct Example: Decodable {
            let text: String
            let country: String?
            let left: String
        }
        struct File: Decodable {
            let past: [Example]
        }
        let url = try XCTUnwrap(Bundle.main.url(forResource: "Reading", withExtension: "json"))
        let file = try JSONDecoder().decode(File.self, from: Data(contentsOf: url))
        XCTAssertGreaterThan(file.past.count, 5)
        for example in file.past {
            XCTAssertEqual(catalog.textPastOffered(in: example.text, country: example.country), example.left, String(reflecting: example.text))
        }
    }

    /// A link encoded inside another writes its "=" as "%3D": the escape is no part of the number after it, in the link or
    /// in the rest of one wrapped onto the next line, while a number the encoded link names is still read, as on the web.
    func testNoNumberIsReadOutOfAPercentEscapeInALink() {
        let listed = { (text: String) in self.catalog.numbers(in: text).map(\.normalized) }
        let two = "1Z999AA10123456784 and 1ZDEMO202600000001"
        // A shop's help link inside its redirect: "%3D" then a nine-digit page id fits WeDo's digit, letter and nine digits.
        let help = "https://shop.example/r?C=2AB3C&U=https%3A%2F%2Fshop.example%2Fhelp%3Fie%3DUTF8%26nodeId%3D201234567%26qid%3D1763600000"
        XCTAssertEqual(listed("Your parcels \(two)\nRead our help page\n\(help)\nThank you"),
                       ["1Z999AA10123456784", "1ZDEMO202600000001"])
        // The rest of such a link wrapped onto a line of its own.
        XCTAssertEqual(listed("Your parcels \(two)\nSee help\nhttps://shop.example/r?U=https%3A%2F%2Fshop.example%2Fhelp\n%26nodeId%3D201234567%26qid\n"),
                       ["1Z999AA10123456784", "1ZDEMO202600000001"])
        // A number an encoded link names stays the link's.
        XCTAssertEqual(listed("Track it\nhttps://shop.example/r?U=https%3A%2F%2Fshop.example%2Ftrack%3Fid%3D1ZDEMO202600000001\nAlso 1Z999AA10123456784"),
                       ["1ZDEMO202600000001", "1Z999AA10123456784"])
        XCTAssertEqual(listed("Your parcels \(two), 100% on time"), ["1Z999AA10123456784", "1ZDEMO202600000001"])
        // A link pasted alone, or in a message, reads no number; nor does "%2F" before nine digits.
        XCTAssertEqual(catalog.parse(help).trackingNumber, "")
        XCTAssertEqual(catalog.parse("https://shop.example/help?nodeId%3D201234567").trackingNumber, "")
        XCTAssertEqual(catalog.parse("https://shop.example/help%2F201234567").trackingNumber, "")
        XCTAssertEqual(catalog.read("Read our help page\n\(help)\nThank you").trackingNumber, "")
        let track = catalog.parse("https://shop.example/r?U=https%3A%2F%2Fshop.example%2Ftrack%3Fid%3D1ZDEMO202600000001")
        XCTAssertEqual(track.trackingNumber, "1ZDEMO202600000001")
        XCTAssertEqual(track.source, .link)
        XCTAssertEqual(catalog.parse("Your parcel 1ZDEMO202600000001, 100% on time").trackingNumber, "1ZDEMO202600000001")
    }

    /// No number is read out of a host name that follows a tracking word in a link (a mailing tool's click domain), while a
    /// number a link names after its tracking word still is, as on the web (`HOST_NAME`).
    func testNoNumberIsReadOutOfAHostNameAfterATrackingWordInALink() {
        let listed = { (text: String) in self.catalog.numbers(in: text).map(\.normalized) }
        let two = "1ZDEMO202600000001 RR123456785CH"
        // A mailing tool's click domain, and the same name in a link's path: only the message's own numbers.
        XCTAssertEqual(listed("\(two)\nYour order is on its way\nhttps://clicktracking-ab1.email-examplebrand.com/qx/3x9QwErTy7uIoP"),
                       ["1ZDEMO202600000001", "RR123456785CH"])
        XCTAssertEqual(listed("\(two)\nhttps://tracking-ab1.example.com/c/x"), ["1ZDEMO202600000001", "RR123456785CH"])
        XCTAssertEqual(listed("\(two)\nhttps://shop.example/r/tracking-ab1.email-examplebrand.com"), ["1ZDEMO202600000001", "RR123456785CH"])
        // A number a link names after its tracking word is still read.
        XCTAssertEqual(listed("RR123456785CH\nhttps://shop.example/tracking-1ZDEMO202600000001"), ["RR123456785CH", "1ZDEMO202600000001"])
    }

    /// A page's name after a tracking word is no number, as on the web (`PAGE_NAME`).
    func testNoNumberIsReadOutOfAPageNameAfterATrackingWord() {
        let page = "https://www.example.com/help/track-your-parcel-2"
        XCTAssertEqual(catalog.numbers(in: "1ZDEMO202600000001 RR123456785CH\n\(page)").map(\.normalized), ["1ZDEMO202600000001", "RR123456785CH"])
        XCTAssertEqual(catalog.read(page).trackingNumber, "")
        XCTAssertEqual(catalog.read("tracking faq-12").trackingNumber, "")
    }

    /// A redirect's own query can name the parcel's number beside the shop page it leads to (`NUMBER_PARAM`).
    func testARedirectsOwnQueryCanNameTheParcelsNumber() {
        let shop = "https%3A%2F%2Fshop.example%2Fx"
        for link in ["https://acme.parcellab.com/vote-mail/up?courier=ups&tno=1ZDEMO202600000001&redirect=\(shop)",
                     "https://shop.example/r?tracking_number=1ZDEMO202600000001&redirect=\(shop)"] {
            let read = catalog.parse(link)
            XCTAssertEqual(read.trackingNumber, "1ZDEMO202600000001", link)
            XCTAssertEqual(read.source, .link, link)
        }
        // A mailing tool's own ids stand there too, under other names, and a short number is no carrier's for sure.
        for link in ["https://click.example.test/r?tracking_id=1ZDEMO202600000001&redirect=\(shop)",
                     "https://click.example.test/r?h=1ZDEMO202600000001&redirect=\(shop)",
                     "https://click.example.test/r?tno=12345678&redirect=\(shop)"] {
            XCTAssertEqual(catalog.parse(link).trackingNumber, "", link)
        }
    }

    /// An Amazon SES click link is read through the page its path carries, on SES' host or the sender's own, as on the web
    /// (`pathCarriedAddress`).
    func testAClickLinkIsReadThroughThePageItsPathCarries() {
        let intelcom = "https:%2F%2Fintelcom.ca%2Ffr%2Fsuivre-un-colis%2F%3Ftracking-id=TESTA000000001%26utm_medium=email"
        let evri = "https%3A%2F%2Fwww.evri.com%2Ftrack%2Fparcel%2FTESTA00000000001%2Fdetails%3Futm_medium=email"
        for (link, number, carrier) in [
            ("https://notifications.shop.example/CL0/\(intelcom)/1/0102018c-0a1b-000000/0a1b2c=345", "TESTA000000001", CarrierID.intelcom),
            ("https://0a1b2c.r.eu-west-1.awstrack.me/L0/\(evri)/1/0102018c-0a1b-000000/0a1b2c=345", "TESTA00000000001", .evriUk),
        ] {
            for text in [link, "Your parcel is on its way.\n\(link)\nThank you."] {
                let read = catalog.parse(text)
                XCTAssertEqual(read.trackingNumber, number, text)
                XCTAssertEqual(read.carrier, carrier, text)
                XCTAssertEqual(read.source, .link, text)
            }
        }
        let shop = "https://notifications.shop.example/CL0/https:%2F%2Fshop.example%2Forders/1/0102018c-0a1b-000000/0a1b2c=345"
        XCTAssertEqual(catalog.parse(shop).trackingNumber, "")
        // A page whose escapes don't decode names nothing.
        XCTAssertEqual(catalog.parse("https://notifications.shop.example/CL0/https:%2F%2Fshop.example%2F%FF/1/x/y").trackingNumber, "")
    }

    /// A label's brackets can say what else its number is called, or whose it is (`BRACKETED`).
    func testANumberIsReadPastWhatItsLabelAddsInBrackets() {
        for label in ["Tracking Number (AWB)", "Tracking Number [AWB]", "Tracking No (Waybill No)", "AWB (Tracking number)"] {
            XCTAssertEqual(catalog.read("Hello Ana,\n\(label): 83999999996\nThank you.").trackingNumber, "83999999996", label)
        }
        let named = catalog.read("Hello Ana,\nTracking Number (Blue Dart): 83999999996\nThank you.")
        XCTAssertEqual(named.trackingNumber, "83999999996")
        XCTAssertEqual(named.carrier, .blueDart)
        XCTAssertEqual(catalog.parse("Hello Ana,\nTracking number (order): 1234567899\nThank you.").trackingNumber, "")
        // trans-o-flex names its parcel's number a "Sendungsreferenz"; a customer's or an order's reference is none.
        XCTAssertEqual(catalog.parse("Hallo,\nSendungsreferenz: 1234567899\nDanke").trackingNumber, "1234567899")
        XCTAssertEqual(catalog.parse("Hallo,\nKundenreferenz: 1234567899\nDanke").trackingNumber, "")
    }

    /// A number read out of a link's own text stands whole in it and in one case, as the web's reader takes it: a run a
    /// mailing tool's encoded value spells after "Track" or "Colis" is none.
    func testANumberReadOutOfALinkStandsWholeInItInOneCase() {
        let listed = { (text: String) in self.catalog.numbers(in: text).map(\.normalized) }
        let value = { (tail: String) in
            "https://shop.example/_t/c/A1234567-1234567B12345678-C12DE345?l=QWxsb3c9dHJ1ZSZhPWIrc0Ruaw+bG9yZW0y+\(tail)&c=AB12CD34"
        }
        let two = "1ZDEMO202600000001 RR123456785CH"
        XCTAssertEqual(listed("\(two)\nView your order\n\(value("xyTrack12ab34cDe56FgHiJkLmNo"))"), ["1ZDEMO202600000001", "RR123456785CH"])
        XCTAssertEqual(listed("\(two)\nView your order\n\(value("qwColis12ab34cDe56FgHiJkLmNo"))"), ["1ZDEMO202600000001", "RR123456785CH"])
        // A number a link names, in capitals or not, is still read.
        for link in ["https://track.example/status?tracking=1ZDEMO202600000001", "https://track.example/status?tracking=1zdemo202600000001"] {
            XCTAssertEqual(listed("RR123456785CH\nTrack it\n\(link)"), ["RR123456785CH", "1ZDEMO202600000001"], link)
        }
    }

    /// A business's VAT number in its signature fits Amazon's shape: none is read after a tax label.
    func testNoNumberIsReadAfterATaxLabel() {
        let numbers = { (text: String) in self.catalog.numbers(in: text) }
        let listed = { (text: String) in numbers(text).map(\.normalized) }
        let two = "1ZDEMO202600000001 RR123456785CH"
        XCTAssertEqual(listed("Example Wholesale BV\nBTW: BE0123456789\nTVA intracommunautaire : BE0123456789\n\(two)"),
                       ["1ZDEMO202600000001", "RR123456785CH"])
        XCTAssertEqual(listed("VAT No. PL1234567890 | Order 12345\n\(two)"), ["1ZDEMO202600000001", "RR123456785CH"])
        XCTAssertEqual(catalog.read("BTW: BE0123456789").trackingNumber, "")
        XCTAssertEqual(catalog.read("USt-IdNr.: DE0123456789").trackingNumber, "")
        // The same shape without a tax label is still Amazon's.
        let parcels = numbers("Your parcels BE0123456789 and RR123456785CH")
        XCTAssertEqual(parcels.map(\.normalized), ["BE0123456789", "RR123456785CH"])
        XCTAssertEqual(parcels.first?.match.carrier, .amazonLogistics)
        XCTAssertEqual(catalog.read("Your parcel BE0123456789 is on its way").trackingNumber, "BE0123456789")
        XCTAssertEqual(catalog.read("Total BE0123456789").trackingNumber, "BE0123456789")
    }

    /// A shop's order number fits DTDC's "N" and eight digits: none is read right after an order's label.
    func testNoNumberIsReadAfterAnOrderLabel() {
        let numbers = { (text: String) in self.catalog.numbers(in: text) }
        let listed = { (text: String) in numbers(text).map(\.normalized) }
        let two = "1ZDEMO202600000001 RR123456785CH"
        XCTAssertEqual(listed("Your order is on its way\nBestelling N12345678\n\(two)"), ["1ZDEMO202600000001", "RR123456785CH"])
        for line in ["Order #N12345678 has shipped", "Bestellnummer: N12345678", "N° de commande : N12345678",
                     "Numero d’ordine N12345678", "Nr zamówienia: N12345678"] {
            XCTAssertEqual(listed("\(line)\n\(two)"), ["1ZDEMO202600000001", "RR123456785CH"], line)
        }
        // A number after another word, or after "order" in a sentence, is still read.
        for line in ["Order 12345, tracking N12345678", "Your parcel N12345678 is on its way", "In order to follow it: N12345678"] {
            let found = numbers("\(line)\nRR123456785CH")
            XCTAssertEqual(found.map(\.normalized), ["N12345678", "RR123456785CH"], line)
            XCTAssertEqual(found.first?.match.carrier, .dtdc, line)
        }
    }

    /// "Track your order: 1Z…" gives the parcel's number, as its check digit says; a digit off, it is no more certain than
    /// any order's number.
    func testANumberItsCheckDigitProvesIsReadAfterAnOrderLabel() {
        let listed = { (text: String) in self.catalog.numbers(in: text).map(\.normalized) }
        XCTAssertEqual(listed("Track your order: 1Z999AA10123456784\nSuivre ma commande : RR123456785CH"),
                       ["1Z999AA10123456784", "RR123456785CH"])
        XCTAssertEqual(listed("Your order RR123456786CH has shipped\n1ZDEMO202600000001 RR123456785CH"),
                       ["1ZDEMO202600000001", "RR123456785CH"])
    }

    /// A tracking number's label may name the order it is for: the number after it is the parcel's.
    func testTheNumberAfterATrackingLabelThatNamesTheOrderIsRead() {
        for label in [
            "The tracking number for your order:", "Your tracking number for this order is", "Tracking code of order:",
            "Numéro de suivi de votre commande :", "Le numéro de suivi de votre commande est", "Sendungsnummer zu Ihrer Bestellung:",
            "Die Trackingnummer deiner Bestellung lautet", "Número de seguimiento de tu pedido:", "Numero di tracciamento del tuo ordine:",
            "Codice di tracciamento dell’ordine:", "Código de rastreio do seu pedido:", "Trackingnummer van je bestelling:",
            "Numer przesyłki Twojego zamówienia:", "Трек-номер вашего заказа:",
        ] {
            XCTAssertEqual(catalog.numbers(in: "\(label) N12345678\nRR123456785CH").map(\.normalized), ["N12345678", "RR123456785CH"], label)
            // A shape that only a label tells from an order's number.
            XCTAssertEqual(catalog.read("\(label) 01234567890123").trackingNumber, "01234567890123", label)
        }
        for label in [
            "Tracking number and order", "Tracking number and your order", "Numéro de suivi et numéro de commande",
            "Número de seguimiento y número de pedido", "Sendungsnummer und Ihre Bestellung", "Numer przesyłki i numer zamówienia",
        ] {
            XCTAssertEqual(catalog.read("\(label): 01234567890123").trackingNumber, "", label)
        }
    }

    /// A shop's footer gives its phone after "T:" or "Fax": a German area code, a slash and a number fit NACEX's shape.
    func testNoNumberIsReadAfterAPhoneLabel() {
        let numbers = { (text: String) in self.catalog.numbers(in: text) }
        let two = "1ZDEMO202600000001 RR123456785CH"
        // Made-up German phone numbers, area code, slash and number, in NACEX's four digits, a slash and eight.
        for line in ["Beispiel GmbH, Musterweg 12, 12345 Musterstadt, T: 0421/38475926", "F. 0421/38475927 · M: 0171/52839460",
                     "Telefon: 0421/38475926 | Fax 0421/38475927 | Tel.: +49 0421/38475926"] {
            XCTAssertEqual(numbers("\(line)\n\(two)").map(\.normalized), ["1ZDEMO202600000001", "RR123456785CH"], line)
        }
        // The same shape with no such label is still read, even on a line that gives a phone number.
        for line in ["Envío 0421/38475926 en camino", "Tel. 0800 123 456, expedición 0421/38475926", "Paket T1234567890, at: 0421/38475926"] {
            let found = numbers("\(line)\nRR123456785CH")
            XCTAssertEqual(found.map(\.normalized), ["0421/38475926", "RR123456785CH"], line)
            XCTAssertEqual(found.first?.match.carrier, .nacex, line)
        }
    }

    /// An IBAN in a shop's footer, after its bank's name, starts with Amazon's shape: none is read out of one whose
    /// length and check digits hold.
    func testNoNumberIsReadOutOfABankAccount() {
        let listed = { (text: String) in self.catalog.numbers(in: text).map(\.normalized) }
        let two = "1ZDEMO202600000001 RR123456785CH"
        for line in ["Example Bank: BE68 5390 0754 7034 - BIC EXAMBEBB", "IBAN DE89 3704 0044 0532 0130 00", "Pay to DE89370400440532013000."] {
            XCTAssertEqual(listed("\(line)\n\(two)"), ["1ZDEMO202600000001", "RR123456785CH"], line)
        }
        // A number whose digits run on into what an IBAN's check rejects, or past its length, is still read.
        XCTAssertEqual(listed("Your parcel BE0123456789 0123\nRR123456785CH"), ["BE0123456789", "RR123456785CH"])
        XCTAssertEqual(listed("Example Bank: BE6853900754 70341\nRR123456785CH"), ["BE6853900754", "RR123456785CH"])
    }

    /// A firm's own number in Amazon's shape, printed with one more digit after a hyphen, as the scraper's parser reads it.
    func testNoCountryCodeAndTenDigitsThatAHyphenAndADigitContinueAreRead() {
        for text in ["Acme GmbH · DE0123456789-1", "Acme GmbH\nDE0123456789-1\nwww.example.com", "ID DE 01234 56789-1"] {
            XCTAssertNotEqual(catalog.parse(text).carrier, .amazonLogistics, text)
        }
        // The same number printed whole elsewhere is read, and so is one a spaced dash or a word follows.
        XCTAssertEqual(catalog.parse("Acme GmbH DE0123456789-1\nTracking: DE0123456789").trackingNumber, "DE0123456789")
        XCTAssertEqual(catalog.parse("Your parcel DE0123456789 - 1 item").trackingNumber, "DE0123456789")
        XCTAssertEqual(catalog.parse("Your parcel DE0123456789-Amazon").trackingNumber, "DE0123456789")
    }

    /// A shop's click-tracking token holds runs in mixed letter cases: none is a number, as the scraper's parser reads a link.
    func testNoRunMixingLetterCasesIsTakenOutOfALink() {
        // Synthetic: SpeedPAK's shape, E, then E, S or X, 13 digits and 13 letters or digits, its letters' case mixed.
        let run = "Es1012345678901Ab1234567890c"
        let number = run.uppercased()
        XCTAssertEqual(catalog.detect(run).carrier, .speedpak)
        for link in ["https://click.example.test/x/ab1-cd2-ef3/Kq3_zRt8Lm2Vx9Wb4Np7Ys1~~/AbCdEfG~/Hx7Qa9Rt-\(run)-a12Bc",
                     "https://click.example.test/x/ab1-cd2-ef3/Kq3_zRt8Lm2Vx9Wb4Np7Ys1~~/AbCdEfG~/\(run)/x"] {
            XCTAssertEqual(catalog.parse(link).trackingNumber, "", link)
            XCTAssertEqual(catalog.parse("Your order is ready for pickup. \(link) Thank you.").trackingNumber, "", link)
        }
        // Typed alone it is still the visitor's number, and a link printing a number in one case still gives it.
        XCTAssertEqual(catalog.parse(run).carrier, .speedpak)
        let shop = catalog.parse("https://shop.example/track/\(number)")
        XCTAssertEqual(shop.trackingNumber, number)
        XCTAssertEqual(shop.carrier, .speedpak)
        XCTAssertEqual(shop.source, .link)
        let ups = catalog.parse("https://shop.example/orders/1z999aa10123456784")
        XCTAssertEqual(ups.carrier, .ups)
        XCTAssertEqual(ups.source, .link)
    }

    /// The shared engine's patterns and separators are JavaScript's.
    func testPatternsAndSeparatorsReadAsInTheSharedEngine() {
        XCTAssertEqual(CarrierCatalog.normalize("\u{FEFF}ab 12.3-4\u{3000}5\u{0B}"), "AB12345")
        XCTAssertEqual(CarrierCatalog.normalize("AB\u{85}12"), "AB\u{85}12")
        XCTAssertTrue(CarrierCatalog.hasMod7CheckDigit("000000000011"))
        XCTAssertFalse(CarrierCatalog.hasMod7CheckDigit("000000000011\n"))
        XCTAssertTrue(CarrierCatalog.isValidSscc("00000000000000000017"))
        XCTAssertFalse(CarrierCatalog.isValidSscc("00000000000000000017\n"))
        // S10 normalizes its own input, separators and the final line break included.
        XCTAssertTrue(CarrierCatalog.isValidS10("\u{FEFF}RR 473 124 829 CH\n"))
        // A NO LIMIT shipment number drops its slashes; any other slash stays.
        XCTAssertEqual(CarrierCatalog.normalize("p/1234/labc/2026"), "P1234LABC2026")
        XCTAssertEqual(CarrierCatalog.normalize("P/1234/LABC2026"), "P1234LABC2026")
        XCTAssertEqual(CarrierCatalog.normalize("P/1234/LABC/1999"), "P/1234/LABC/1999")
        XCTAssertEqual(CarrierCatalog.normalize("AB/12"), "AB/12")
        // Two typing slips: YQ typed as QY after five letters and ten digits, and a DHL licence plate without its J.
        XCTAssertEqual(CarrierCatalog.normalize("jseaa 9999999999 qy"), "JSEAA9999999999YQ")
        XCTAssertEqual(CarrierCatalog.normalize("JSEAA999999999QY"), "JSEAA999999999QY")
        XCTAssertEqual(CarrierCatalog.normalize("faraa 9999999999 yo"), "FARAA9999999999YQ")
        XCTAssertEqual(CarrierCatalog.normalize("FARAA999999999YO"), "FARAA999999999YO")
        XCTAssertEqual(CarrierCatalog.normalize("tyzrz 0000 0000 17 yr"), "TYZRZ0000000017YQ")
        XCTAssertEqual(CarrierCatalog.normalize("TYZRZOO00000017YR"), "TYZRZ0000000017YQ")
        XCTAssertEqual(CarrierCatalog.normalize("WNBAA9999999999YR"), "WNBAA9999999999YR")
        XCTAssertEqual(CarrierCatalog.normalize("YTTGJ9999999999YR"), "YTTGJ9999999999YR")
        XCTAssertEqual(CarrierCatalog.normalize("FARAA999999999YR"), "FARAA999999999YR")
        XCTAssertEqual(CarrierCatalog.normalize("JD000030999999999999999999"), "JJD000030999999999999999999")
        XCTAssertEqual(CarrierCatalog.normalize("omg0 0000 0009 99999"), "OMGO0000000999999")
        XCTAssertEqual(CarrierCatalog.normalize("OMG0000000099999"), "OMG0000000099999")
        XCTAssertEqual(CarrierCatalog.normalize("OMG10000000999999"), "OMG10000000999999")
        // A letter O typed after the C of an Evri UK C00HHA barcode is a zero; anywhere else it stays as typed.
        XCTAssertEqual(CarrierCatalog.normalize("cooHHA9999990001"), "C00HHA9999990001")
        XCTAssertEqual(CarrierCatalog.normalize("CO0 HHA 9999990001"), "C00HHA9999990001")
        XCTAssertEqual(CarrierCatalog.normalize("C0OHHA9999990001"), "C00HHA9999990001")
        XCTAssertEqual(CarrierCatalog.normalize("COOHHB9999990001"), "COOHHB9999990001")
        XCTAssertEqual(CarrierCatalog.normalize("COOHHA999999000"), "COOHHA999999000")
        // Evri's barcodes: an O among the digits is a zero, and the 1 of 1AA the letter I, only when the check digit asks for it.
        XCTAssertEqual(CarrierCatalog.normalize("ho0rva0538924343"), "H00RVA0538924343")
        XCTAssertEqual(CarrierCatalog.normalize("HO0RVA0538924344"), "HO0RVA0538924344")
        XCTAssertEqual(CarrierCatalog.normalize("H00ROA0538924343"), "H00ROA0538924343")
        XCTAssertEqual(CarrierCatalog.normalize("h001 aa28 3788 5851"), "H00IAA2837885851")
        XCTAssertEqual(CarrierCatalog.normalize("H001AA2837885852"), "H001AA2837885852")
        XCTAssertEqual(CarrierCatalog.normalize("H001AA2837885858"), "H001AA2837885858")
        XCTAssertEqual(CarrierCatalog.normalize("H001HA2837885851"), "H001HA2837885851")
        // A letter O typed after CAA in a JiaYou reference is its zero; anywhere else it stays as typed.
        XCTAssertEqual(CarrierCatalog.normalize("jy99 caaod 999990001"), "JY99CAA0D999990001")
        XCTAssertEqual(CarrierCatalog.normalize("GV99CAAOU999990001"), "GV99CAA0U999990001")
        XCTAssertEqual(CarrierCatalog.normalize("JY99CAAOD99999000"), "JY99CAAOD99999000")
        XCTAssertEqual(CarrierCatalog.normalize("AB99CAAOD999990001"), "AB99CAAOD999990001")
        XCTAssertEqual(CarrierCatalog.normalize("amtsO99999999fs"), "AMTS099999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("AMTS099999999FS"), "AMTS099999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("amts 0999 9999 9"), "AMTS099999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("AMTSO99999999"), "AMTS099999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("AMTS09999999"), "AMTS09999999")
        XCTAssertEqual(CarrierCatalog.normalize("AMTS099999999F"), "AMTS099999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("MTS999999999FS"), "AMTS999999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("mts 9999 9999o fs"), "AMTS999999990FS")
        XCTAssertEqual(CarrierCatalog.normalize("BMTS999999999FS"), "AMTS999999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("MTS99999999FS"), "MTS99999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("MTS999999999"), "MTS999999999")
        XCTAssertEqual(CarrierCatalog.normalize("AMT999999999FS"), "AMTS999999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("amt 9999 9999o fs"), "AMTS999999990FS")
        XCTAssertEqual(CarrierCatalog.normalize("AMT99999999FS"), "AMT99999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("ATMS999999999FS"), "AMTS999999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("atms 9999 9999o fs"), "AMTS999999990FS")
        XCTAssertEqual(CarrierCatalog.normalize("ATMS99999999FS"), "ATMS99999999FS")
        XCTAssertEqual(CarrierCatalog.normalize("ATMS999999999"), "ATMS999999999")
        XCTAssertEqual(CarrierCatalog.normalize("EN123456785EN123456785JPJP"), "EN123456785JP")
        XCTAssertEqual(CarrierCatalog.normalize("en123456785 en123456785jp jp"), "EN123456785JP")
        XCTAssertEqual(CarrierCatalog.normalize("RRR123456785CNR123456785CN"), "RR123456785CN")
        XCTAssertEqual(CarrierCatalog.normalize("FR582046193FR58204619377"), "FR582046193FR58204619377")
        XCTAssertEqual(CarrierCatalog.normalize("EN123456784EN123456784JPJP"), "EN123456784EN123456784JPJP")
        XCTAssertEqual(CarrierCatalog.normalize("ZZ" + String(repeating: "0", count: 40)), "ZZ" + String(repeating: "0", count: 40))
        XCTAssertEqual(CarrierCatalog.normalize("EN123456785EN123456784JPJP"), "EN123456785EN123456784JPJP")
        XCTAssertEqual(CarrierCatalog.normalize("EN1234EN1234JPJP"), "EN1234EN1234JPJP")
        XCTAssertEqual(CarrierCatalog.normalize("TYZRBO099999999YQ"), "TYZRB0099999999YQ")
        XCTAssertEqual(CarrierCatalog.normalize("tyzrb o9999 9999 yq"), "TYZRB0099999999YQ")
        XCTAssertEqual(CarrierCatalog.normalize("TYZRBO9999999999YQ"), "TYZRBO9999999999YQ")
        // An I or a V typed for the Y before those zeros.
        XCTAssertEqual(CarrierCatalog.normalize("TIZRB0099999999YQ"), "TYZRB0099999999YQ")
        XCTAssertEqual(CarrierCatalog.normalize("tvzrb 0099 9999 99 yq"), "TYZRB0099999999YQ")
        // A 4PX number typed without its last N gets it back when its check digit holds.
        XCTAssertEqual(CarrierCatalog.normalize("4PX3001521662170C"), "4PX3001521662170CN")
        XCTAssertEqual(CarrierCatalog.normalize("4px 3001 5216 6217 0c"), "4PX3001521662170CN")
        XCTAssertEqual(CarrierCatalog.normalize("4PX3001521662171C"), "4PX3001521662171C")
        XCTAssertEqual(CarrierCatalog.normalize("4PX3001521662170"), "4PX3001521662170")
        // A carrier's code typed twice, as the shared engine's letterSlips.test.ts lists them.
        for (typed, waybill) in [
            ("4PX4PX3001521662170CN", "4PX3001521662170CN"),
            ("4px 4px 3001 5216 6217 0cn", "4PX3001521662170CN"),
            ("GZXHGZXH9999999970YQ", "GZXH9999999970YQ"),
            ("JSEJSEAB9999999970YQ", "JSEAB9999999970YQ"),
            ("TYZRTYZRB0099999970YQ", "TYZRB0099999970YQ"),
            ("SXWSXW999999999970", "SXW999999999970"),
        ] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), waybill, typed)
        }
        for typed in [
            "4PX4PX300152166217CN", "4PX4PX3001521662170", "4PX4XP3001521662170CN", "GZXHGZXH999999970YQ",
            "GZXHSWECN999999999970YQ", "JSEJSE9999999970YQ",
        ] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), typed)
        }
        // The word a copy button said beside a number is no part of it.
        XCTAssertEqual(CarrierCatalog.normalize("01234567890128COPIED"), "01234567890128")
        XCTAssertEqual(CarrierCatalog.normalize("rr 123 456 785 de copied"), "RR123456785DE")
        XCTAssertEqual(CarrierCatalog.normalize("AB123COPIED"), "AB123COPIED")
        XCTAssertEqual(CarrierCatalog.normalize("TIZRB9999999999YQ"), "TIZRB9999999999YQ")
        XCTAssertEqual(CarrierCatalog.normalize("TYZSBO99999999YQ"), "TYZSBO99999999YQ")
        XCTAssertEqual(CarrierCatalog.normalize("SWENC 999999999970 YQ"), "SWECN999999999970YQ")
        XCTAssertEqual(CarrierCatalog.normalize("SWENC99999999970YQ"), "SWENC99999999970YQ")
        XCTAssertEqual(CarrierCatalog.normalize("swecn 9999 9999 9960 yo"), "SWECN999999999960YQ")
        XCTAssertEqual(CarrierCatalog.normalize("SWECN999999999960YK"), "SWECN999999999960YQ")
        XCTAssertEqual(CarrierCatalog.normalize("SWECN999999999960ZQ"), "SWECN999999999960ZQ")
        // A slip in letters that are all one forwarder's own, as the shared engine's letterSlips.test.ts lists them.
        for (typed, waybill) in [
            ("SWECN999999999970Y", "SWECN999999999970YQ"),
            ("SWECN999999999970YQJ", "SWECN999999999970YQ"),
            ("GZXH9999999970Q", "GZXH9999999970YQ"),
            ("gzxh 9999 9999 70 yz", "GZXH9999999970YQ"),
            ("SYD9999999970YD", "SYD9999999970YQ"),
            ("JSELB9999999970Y", "JSELB9999999970YQ"),
            ("JXCUS9999999970Y", "JXCUS9999999970YQ"),
            ("HHWXO9999999970Y", "HHWXO9999999970YQ"),
            ("TYZRB0099999970Q", "TYZRB0099999970YQ"),
            ("JRT9999999970M", "JRT9999999970MM"),
            ("AMTS999999970FSU", "AMTS999999970FS"),
            ("DHHL99999970CCN", "DHHL99999970CN"),
            ("SXW999999999970L", "SXW999999999970"),
            ("sewcn 9999 9999 9970 yq", "SWECN999999999970YQ"),
            ("SWECNZ999999999970YQ", "SWECN999999999970YQ"),
            ("GXH9999999970YQ", "GZXH9999999970YQ"),
            ("GZH9999999970YQ", "GZXH9999999970YQ"),
            ("HYTY999999999970GZ", "HYYT999999999970GZ"),
            ("JFG999999970CN", "JFGJ999999970CN"),
            ("FLXP9999999970DH", "FXLP9999999970DH"),
            ("DOFR9999999999970H", "DOFR9999999999970HD"),
            ("NUDE9999999970E", "NUDE9999999970EX"),
            ("nude 9999 9999 70 rx", "NUDE9999999970EX"),
            ("FXLP9999999970GH", "FXLP9999999970DH"),
            ("jesele 9999999970 yq", "JSELE9999999970YQ"),
            ("HWNO9999999970YQ", "HHWNO9999999970YQ"),
            ("AMYS999999970FS", "AMTS999999970FS"),
            ("BMTS999999970FS", "AMTS999999970FS"),
            ("JRY9999999970MM", "JRT9999999970MM"),
            ("ATMS999999970SF", "AMTS999999970FS"),
            ("GZXH9999999970YQWQ", "GZXH9999999970YQ"),
            ("WNBA9999999970YQ", "WNBAA9999999970YQ"),
            ("JRT9999999970PP", "JRT9999999970MM"),
            ("YNC999999999970CN", "YHC999999999970CN"),
            ("FM9999999970XN", "FM9999999970CN"),
            ("CN999999999970YQ", "SWECN999999999970YQ"),
            ("HTTY999999999970GZ", "HYYT999999999970GZ"),
            ("LHGL99999970CD", "LHGJ99999970CD"),
            ("bytcn 9999 9999 70 yq", "BTYCN9999999970YQ"),
            ("BTYCNO999999970YQ", "BTYCN0999999970YQ"),
            ("bytcn o999 9999 7o yq", "BTYCN0999999970YQ"),
            ("SWECN999999999970Y4Y", "SWECN999999999970YQ"),
            ("swecn 9999 9999 9970 yq 12", "SWECN999999999970YQ"),
            ("SWECN999999999970YQ1", "SWECN999999999970YQ"),
        ] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), waybill, typed)
        }
        for typed in [
            "SWECN99999999970Y", "SWECN9999999999970Y", "JRT999999970M", "HYTY99999999970GZ",
            "JSEAB9999999970OYQ", "GZXH9999999970IYQ", "AMTSO999999970FS", "SXW999999999970O",
            "SWECN999999999970", "JRT9999999970", "SWENC999999999970YX", "SYD9999999970YKK",
            "GZXH9999999970YQETT", "SWEHK999999999970YQ", "GZXA9999999970YQ", "JFHJ999999970CN",
            "SWECN99999999970Y4Y", "SWECN9999999999970YQ12", "SWECN999999999970YQ123", "GZXH9999999970YQ12",
            "YD9999999970YQ", "SDY9999999970YQ", "JSYD9999999970YQ", "JSLQ9999999970YQ", "HHHH9999999970YQ",
            "JSER9999999970YQ", "JXCZ9999999970YQ", "SELB9999999970YQ", "SZL9999999970", "HPL9999999970",
            "HYYT999999999970GD", "LHGJ99999970CQ", "VHGJ99999970CD", "DOFR9999999999970HU",
            "DHHL99999970CA", "DHL99999970CN", "BYT99999999999970", "BYTCNO99999970YQ", "BYTUSO999999970YQ",
        ] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), typed)
        }
        XCTAssertEqual(CarrierCatalog.normalize("ywe OOOO 9999 9999 75"), "YWE00009999999975")
        XCTAssertEqual(CarrierCatalog.normalize("YWEOOOO999999997"), "YWEOOOO999999997")
        XCTAssertEqual(CarrierCatalog.normalize("ywe oooo j999 9999 62"), "YWE00001999999962")
        XCTAssertEqual(CarrierCatalog.normalize("YWE0000J99999999"), "YWE0000J99999999")
        XCTAssertEqual(CarrierCatalog.normalize("ywe 0001 9999 9999 3"), "YWE00001999999993")
        XCTAssertEqual(CarrierCatalog.normalize("YWE0001999999990"), "YWE0001999999990")
        XCTAssertEqual(CarrierCatalog.normalize("YWE0000199999994"), "YWE0000199999994")
        XCTAssertEqual(CarrierCatalog.normalize("strca 6096 4867 9270 0 s"), "STRCA6096486792700")
        XCTAssertEqual(CarrierCatalog.normalize("STRCA6096486792701S"), "STRCA6096486792701S")
        XCTAssertEqual(CarrierCatalog.normalize("jxcy1 0000000001 yq"), "JXCYI0000000001YQ")
        XCTAssertEqual(CarrierCatalog.normalize("JXCZ00000000001YQ"), "JXCZO0000000001YQ")
        for typed in ["JXCY20000000001YQ", "JXCY1000000001YQ", "JXDY10000000001YQ", "JXCY10000000001YT"] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), typed)
        }
        XCTAssertEqual(CarrierCatalog.normalize("hhwn0 9999999980 yq"), "HHWNO9999999980YQ")
        for typed in ["HHWN19999999980YQ", "HHWN0999999998YQ", "HHXN09999999980YQ", "HHWN09999999980YT"] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), typed)
        }
        XCTAssertEqual(CarrierCatalog.normalize("jtde 1000 0073 1298 5"), "JTDE100007312985")
        XCTAssertEqual(CarrierCatalog.normalize("JTDE9000000979616"), "JTDE900000979616")
        for typed in ["JTDE1000007312984", "JTDE1200107312985", "JTDE0123456789012", "JTDE1000073129855"] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), typed)
        }
        XCTAssertEqual(CarrierCatalog.normalize("es2026pro 00003 999999"), "ES2026PRO0003999999")
        XCTAssertEqual(CarrierCatalog.normalize("DE2019PRO00000999999"), "DE2019PRO0000999999")
        for typed in ["ES2026PRO00039999999", "ES2026PRO0003999999", "ES2026PRO000009999999", "ES1926PRO00000999999"] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), typed)
        }
        // A letter O in a UPS 1Z number reads as a zero when only the zero holds the check digit; no other letter does.
        XCTAssertEqual(CarrierCatalog.normalize("1z 9o9 999 01 2345 678 5"), "1Z9099990123456785")
        XCTAssertEqual(CarrierCatalog.normalize("1Z999AA1O123456784"), "1Z999AA10123456784")
        let asTyped = ["1Z999AA10123456784", "1Z9O99990199999993", "1Z9O99990123456786", "1Z9I99990123456785", "1Z9O9999012345678"]
        for typed in asTyped { XCTAssertEqual(CarrierCatalog.normalize(typed), typed) }
        let typedWithO = catalog.detect("1Z9O99990123456785")
        XCTAssertEqual(typedWithO, catalog.detect("1Z9099990123456785"))
        XCTAssertEqual(typedWithO.carrier, .ups)
        XCTAssertEqual(typedWithO.confidence, .high)
        XCTAssertEqual(CarrierCatalog.normalize("JD00003099999999999999999"), "JD00003099999999999999999")
    }

    /// A Tiui folio keeps its hyphens under Tiui alone; the same shape under another carrier normalizes.
    func testATiuiFolioKeepsItsHyphensUnderTiuiAlone() {
        let tiui = CarrierID(rawValue: "tiui")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber(" 99 - 99-9999 ", carrier: tiui), "99-99-9999")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("99999999", carrier: tiui), "99999999")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("99-99-99999-9", carrier: tiui), "9999999999")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("99-99-9999", carrier: CarrierID(rawValue: "seino")), "99999999")
    }

    /// A JRS Express reference, an airbill and its branch code, keeps its hyphen under JRS Express alone, unless a
    /// part is zeros alone; the same shape under another carrier normalizes.
    func testAJRSExpressReferenceKeepsItsHyphenUnderJRSExpressAlone() {
        let jrs = CarrierID(rawValue: "jrs-express")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber(" 9999990 - 9990 ", carrier: jrs), "9999990-9990")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("0099990-0990", carrier: jrs), "0099990-0990")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("99999909990", carrier: jrs), "99999909990")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("9999990-0000", carrier: jrs), "99999900000")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("0000-9990", carrier: jrs), "00009990")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("99999999990-9990", carrier: jrs), "999999999909990")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("9999990-99-90", carrier: jrs), "99999909990")
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("9999990-9990", carrier: CarrierID(rawValue: "lbc-express")), "99999909990")
    }

    // Synthetic numbers.
    func testANumberReadsWholeHoweverItWasCopied() {
        for typed in [
            "1Z999AA1–0123–4567–84", "1Z999AA1—0123—4567—84", "１Ｚ９９９ＡＡ１０１２３４５６７８４",
            "1Z999AA10123456784\u{200B}", "\u{200E}1Z999AA10123456784",
        ] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), "1Z999AA10123456784", typed)
            XCTAssertEqual(catalog.detect(typed).carrier, .ups, typed)
            XCTAssertEqual(CarrierCatalog.normalize(catalog.readTrackingInput(typed).trackingNumber), "1Z999AA10123456784", typed)
        }
        XCTAssertEqual(CarrierCatalog.carrierTrackingNumber("ＡＢ１２–ＣＤ３４", carrier: CarrierID(rawValue: "iqfulfillment")), "AB12-CD34")
    }

    // Synthetic numbers.
    func testAPostalNumberReadsWithItsCountryBehindALongDash() {
        for text in [
            "RR–123456785–DE", "RR123456785–DE", "RR 123 456 785–DE", "RR–123–456–785–DE",
            "Your parcel RR–123456785–DE has left", "Sendungsnummer: RR—123456785—DE.",
        ] {
            let read = catalog.readTrackingInput(text)
            XCTAssertEqual(CarrierCatalog.normalize(read.trackingNumber), "RR123456785DE", text)
            XCTAssertEqual(read.confidence, .high, text)
        }
        for (text, number) in [
            ("Tracking number 1234567891–UK delivery", "1234567891"), ("1Z999AA10123456784–UK", "1Z999AA10123456784"),
            ("Your parcel RR123456785DE–UK to DE", "RR123456785DE"),
        ] {
            XCTAssertEqual(CarrierCatalog.normalize(catalog.readTrackingInput(text).trackingNumber), number, text)
        }
    }

    // Synthetic numbers.
    func testANumberReadsBesideItsCarriersNameWhicheverDashStandsBetween() {
        for text in ["DHL – 384756102938", "384756102938 — DHL", "384756102938–DHL", "DHL—384756102938"] {
            let read = catalog.readTrackingInput(text)
            XCTAssertEqual(read.trackingNumber, "384756102938", text)
            XCTAssertEqual(read.carrier, .dhl, text)
            XCTAssertEqual(read.confidence, .high, text)
        }
    }

    // Synthetic numbers.
    func testANumberReadsInsideThePunctuationItWasCopiedWith() {
        for text in ["1234567891,", "(1234567891)", "\"1234567891\"", "„1234567891“", "• 1234567891", "#1234567891", "[1234567891];"] {
            let read = catalog.readTrackingInput(text)
            XCTAssertEqual(read.trackingNumber, "1234567891", text)
            XCTAssertEqual(read.source, .number, text)
        }
        // A shop's order, brackets that are part of a number, and marks alone.
        for (text, number) in [("#1234", ""), ("123456789012(8)", "123456789012(8)"), ("()", ""), ("\"1\"", "")] {
            XCTAssertEqual(catalog.readTrackingInput(text).trackingNumber, number, text)
        }
    }

    // Synthetic numbers.
    func testTheGroupsAfterALabelReadTogetherWhereACarrierSurelyClaimsThem() {
        for (groups, carrier) in [
            ("Z 123 4567 890", "packeta"),
            ("RA 00012345678", "poste-italiane"),
            ("YT 2512 3456 7890 1234", "yunexpress"),
            ("3S ABCD 123456789", "spring-gds"),
            ("6A 12345 67890 5", "la-poste"),
            ("9400 1112 0255 5500 0000 08", "usps"),
            ("4209 0210 9400 1112 0255 5500 0000 08", "usps"),
        ] {
            for text in ["Tracking number: \(groups)", "Hello,\nTracking number: \(groups) for your 2 orders", "Tracking number: \(groups) 12 boxes"] {
                let read = catalog.readTrackingInput(text)
                XCTAssertEqual(read.trackingNumber.filter { $0 != " " }, groups.filter { $0 != " " }, text)
                XCTAssertEqual(read.carrier, CarrierID(rawValue: carrier), text)
            }
        }
        // A count, a phone's number or a later label's groups are no part of it.
        for (text, number) in [
            ("Tracking number: CC10 0001 234 2 boxes", "CC100001234"),
            ("Tracking number: AB12345678\nPaket DE89 3704 0044 0532 0130 00", "AB12345678"),
            ("Tracking: H1234567 030 12345678", "H1234567"),
        ] {
            XCTAssertEqual(catalog.readTrackingInput(text).trackingNumber, number, text)
        }
    }

    // Synthetic numbers.
    func testAPostalNumberKeepsASmallWordAsItsCountryOnlyWhereNothingElseIsRead() {
        for (text, number) in [
            ("Your parcel RR123456785 is on its way.", "RR123456785"),
            ("RR123456785 de ist unterwegs", "RR123456785 de"),
            ("Paket RR 123 456 785 de ist da", "RR 123 456 785 de"),
        ] {
            XCTAssertEqual(catalog.readTrackingInput(text).trackingNumber, number, text)
        }
    }

    // Synthetic numbers.
    func testACopyButtonsWordIsNoPartOfTheNumberBesideIt() {
        for word in ["Copied!", " Copy", " kopieren", " 复制"] {
            let read = catalog.readTrackingInput("01234567890128\(word)")
            XCTAssertEqual(read.trackingNumber, "01234567890128", word)
            XCTAssertEqual(read.source, .number, word)
        }
    }

    // Synthetic numbers.
    func testAPhoneNumberOrYearsBehindALongDashAreNoParcel() {
        for dash in ["–", "—"] {
            for behind in [
                "030 12345678", "0800 1234567", "06 12 34 56 78", "+49 30 12345678", "Tel. 030 12345678", "2025\(dash)2026", "2026",
            ] {
                for text in [
                    "Tracking number: 1234567891 \(dash) \(behind)", "1Z999AA10123456784 \(dash) \(behind)", "1Z999AA10123456784\(dash)\(behind)",
                ] {
                    let number = text.contains("1Z") ? "1Z999AA10123456784" : "1234567891"
                    XCTAssertEqual(CarrierCatalog.normalize(catalog.readTrackingInput(text).trackingNumber), number, text)
                    XCTAssertEqual(catalog.severalNumbers(in: text, country: "DE").map(\.normalized), [], text)
                }
            }
            for text in ["Garantie 2025\(dash)2026", "© 2019\(dash)2026 Shop GmbH", "Kundenservice \(dash) 0800 1234567"] {
                XCTAssertEqual(catalog.readTrackingInput(text).trackingNumber, "", text)
            }
        }
    }

    /// Every carrier of the catalog keeps the hyphens the scraper's `carrierTrackingNumber` keeps, and no other: the
    /// numbers it gives for hyphenated inputs, typing slips and DPD shipment ids (CarrierNumbers.json, generated from
    /// the installed scraper) replay here.
    func testCarrierNumbersMatchTheScraper() throws {
        struct Vectors: Decodable { let normalized: [String: String]; let kept: [String: [String: String]] }
        let numbers = try JSONDecoder().decode(Vectors.self, from: Data(contentsOf: XCTUnwrap(
            Bundle.main.url(forResource: "CarrierNumbers", withExtension: "json")
        )))
        struct Catalog: Decodable {
            let carriers: [String: AnyDecodable]
            enum CodingKeys: String, CodingKey { case carriers = "x-carriers" }
            struct AnyDecodable: Decodable { init(from decoder: Decoder) throws {} }
        }
        let carriers = try JSONDecoder().decode(Catalog.self, from: Self.bundledCatalogData).carriers.keys.sorted()
        XCTAssertEqual(Set(numbers.kept.keys).subtracting(carriers), [], "carriers that keep hyphens are in the catalog")
        var drifted: [String] = []
        for carrier in carriers {
            for (input, normalized) in numbers.normalized.sorted(by: { $0.key < $1.key }) {
                let expected = numbers.kept[carrier]?[input] ?? normalized
                let number = CarrierCatalog.carrierTrackingNumber(input, carrier: CarrierID(rawValue: carrier))
                if number != expected { drifted.append("\(carrier) \(input.debugDescription): \(number), not \(expected)") }
            }
        }
        XCTAssertEqual(drifted, [])
    }

    /// A postal item's number typed with one digit twice, or with a letter of its country typed as the digit it looks
    /// like, reads as printed; a carrier's own ten digits between letters, and what no single slip explains, stay.
    func testASlipInAPostalItemsNumberReadsAsPrinted() {
        for typed in ["RR1123456785DE", "RR1233456785DE", "RR1234567855DE", "rr 112 345 678 5 de"] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), "RR123456785DE")
        }
        for (typed, printed) in [
            ("NN1123456785BR", "NN123456785BR"), ("RS123456785I1", "RS123456785IL"), ("RS123456785N0", "RS123456785NO"),
            ("RS123456785P1", "RS123456785PL"),
        ] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), printed)
        }
        XCTAssertEqual(catalog.detect("CP1233456785AT"), catalog.detect("CP123456785AT"))
        for number in [
            "RR1234567890DE", "RR1123456780DE", "YL1123456785YQ", "HW1123456785SZ", "RR1123456785QQ", "RR1123456785EU",
            "RS123456780I1", "RS1234567851L", "RS123456785N1", "RS123456785DE",
            "AT1123456785TH", "RD1123456785HM", "ES1123456785CA", "VH1123456785US", "AT9999999980TH",
        ] {
            XCTAssertEqual(CarrierCatalog.normalize(number), number)
        }
    }

    /// A letter O typed among the digits of a Speedaf number is a zero, for the countries and lengths Speedaf's rules take.
    func testALetterOInASpeedafNumberReadsAsAZero() {
        for (typed, printed) in [
            ("NGO20099999999", "NG020099999999"), ("ng o200 9999 999o", "NG020099999990"), ("GHO20099999999T", "GH020099999999T"),
            ("MAO99999999R", "MA099999999R"), ("AOO99999999E", "AO099999999E"),
        ] {
            XCTAssertEqual(CarrierCatalog.normalize(typed), printed)
            XCTAssertEqual(catalog.detect(typed), catalog.detect(printed))
        }
        for number in ["FRO20099999999", "FRO99999999R", "NGO2009999999", "NGO200999999999", "MAO99999999", "MAO99999999T", "MAO99999999C"] {
            XCTAssertEqual(CarrierCatalog.normalize(number), number)
        }
    }

    /// An Australia Post label's linear barcode reads as its article ID, as Australia Post's label metadata example
    /// lays it out; a failing check digit leaves it as typed.
    func testAnAustraliaPostLabelBarcodeReadsAsItsArticleId() {
        let article = "2JD020603601000931508"
        XCTAssertEqual(CarrierCatalog.normalize("0199312650999998912JD020603601000931508"), article)
        XCTAssertEqual(CarrierCatalog.normalize("01 99312650999998 91 2JD020603601000931508"), article)
        XCTAssertEqual(catalog.detect("0199312650999998912JD020603601000931508"), catalog.detect(article))
        for raw in ["0199312650999997912JD020603601000931508", "0199312650999998912JD020603601000931507"] {
            XCTAssertEqual(CarrierCatalog.normalize(raw), raw)
        }
    }

    /// A Colissimo label's barcode reads as the parcel number it holds, as Colissimo's label note's example lays it out:
    /// with the check character the label prints, or with the barcode's own % in front.
    func testAColissimoLabelBarcodeReadsAsItsParcelNumber() {
        let parcel = "9V00001481952"
        for raw in ["0010000119V0000148195226250W", "0010 000 119V 0000 1481 95 226 250 w", "%0010000119V0000148195226250"] {
            XCTAssertEqual(CarrierCatalog.normalize(raw), parcel, raw)
        }
        XCTAssertEqual(catalog.detect("0010000119V0000148195226250W"), catalog.detect(parcel))
        for raw in ["0010000119V0000148195226250A", "0010000119V0000148195226250", "0010000129V0000148195226250F"] {
            XCTAssertEqual(CarrierCatalog.normalize(raw), raw)
        }
    }

    /// A label prints its SSCC behind the bracketed GS1 identifier; carriers track the twenty digits.
    func testAnSSCCTypedWithItsBracketedIdentifierReadsAsItsDigits() {
        let sscc = "00370123456789012347"
        XCTAssertEqual(CarrierCatalog.normalize("(00) 3 7012345 678901234 7"), sscc)
        XCTAssertEqual(catalog.detect("(00) 3 7012345 678901234 7"), catalog.detect(sscc))
        let input = catalog.parse("(00) 370123456789012347")
        XCTAssertEqual(input.source, .number)
        XCTAssertEqual(input.candidates, catalog.detect(sscc).candidates)
        // (420) carries the destination ZIP, which is no parcel number.
        for raw in ["(420) 12345", "(420) 12345 (92) 612 90 100 13043 50825 07", "(00) 37012345678901234", "(01) 09501101530003"] {
            XCTAssertTrue(CarrierCatalog.normalize(raw).contains("("), raw)
            XCTAssertEqual(catalog.detect(raw).confidence, .none, raw)
        }
    }
}

/// A catalog in which J&T Express Mexico asks for the last 4 digits of a phone as the scraper's catalog does, beside
/// DPD's optional postcode. The bundled catalog gets the field with the scraper release that carries it.
enum PhoneDigitsCatalog {
    static let data = Data(#"""
    {
      "x-carriers": {
        "j-and-t-mx": {
          "displayName": "J&T Express Mexico", "color": "#d6001c", "selectable": true, "timezone": "America/Mexico_City",
          "countries": ["MX"],
          "tracking": { "mode": "automatic", "adapter": "universal", "requirements": [{
            "field": "phoneDigits", "validator": "phoneLastFour", "optional": true, "showsMore": true,
            "label": "Last 4 digits of the phone number", "type": "text", "pattern": "^[0-9]{4}$", "maxLength": 4,
            "inputMode": "numeric", "autoComplete": "off"
          }] },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^JMX\\d{12}$", "confidence": "high" }]
        },
        "dpd": {
          "displayName": "DPD", "color": "#dc0032", "selectable": true, "timezone": "Europe/Zurich",
          "countries": ["CH"],
          "tracking": { "mode": "automatic", "adapter": "dpd", "requirements": [{
            "field": "dpdPostcode", "validator": "internationalPostcode", "optional": true, "showsMore": true,
            "label": "Delivery postcode", "type": "text", "maxLength": 12, "inputMode": "text"
          }] },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^0608\\d{10}$", "confidence": "high" }]
        },
        "unknown": {
          "displayName": "Carrier", "color": "#8e8e93", "selectable": false, "timezone": "UTC",
          "tracking": { "mode": "link-only", "adapter": null },
          "linkRules": [],
          "detectionRules": []
        }
      }
    }
    """#.utf8)

    static func make() throws -> CarrierCatalog { try CarrierCatalog(data: data) }
}

/// A catalog in which DHL names the place where a parcel waits to a reader who gives the delivery postcode, as the
/// scraper's catalog has it (`pickupInput`), beside DPD's optional postcode.
enum PickupInputCatalog {
    static let data = Data(#"""
    {
      "x-carriers": {
        "dhl": {
          "displayName": "DHL", "color": "#ffcc00", "selectable": true, "timezone": "Europe/Berlin",
          "countries": ["DE"],
          "tracking": { "mode": "automatic", "adapter": "dhl", "pickupInput": {
            "field": "dpdPostcode", "validator": "internationalPostcode", "optional": true, "showsMore": true,
            "label": "Delivery postcode", "type": "text", "pattern": "^[0-9]{5}$", "maxLength": 5,
            "inputMode": "numeric", "placeholder": "10115", "autoComplete": "postal-code"
          } },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^00340434\\d{12}$", "confidence": "high" }]
        },
        "dpd": {
          "displayName": "DPD", "color": "#dc0032", "selectable": true, "timezone": "Europe/Zurich",
          "countries": ["CH"],
          "tracking": { "mode": "automatic", "adapter": "dpd", "requirements": [{
            "field": "dpdPostcode", "validator": "internationalPostcode", "optional": true, "showsMore": true,
            "label": "Delivery postcode", "type": "text", "maxLength": 12, "inputMode": "text"
          }] },
          "linkRules": [],
          "detectionRules": [{ "pattern": "^0608\\d{10}$", "confidence": "high" }]
        },
        "unknown": {
          "displayName": "Carrier", "color": "#8e8e93", "selectable": false, "timezone": "UTC",
          "tracking": { "mode": "link-only", "adapter": null },
          "linkRules": [],
          "detectionRules": []
        }
      }
    }
    """#.utf8)

    static func make() throws -> CarrierCatalog { try CarrierCatalog(data: data) }
}

/// Runs a switch of servers while the catalog's request is out.
private final class SwitchingCatalog: @unchecked Sendable {
    var action: (@MainActor () -> Void)?

    func during() async {
        guard let action else { return }
        self.action = nil
        await MainActor.run { action() }
    }
}

extension CarrierCatalog {
    /// The bundled catalog with these carriers' help pages set (or taken away, for nil): whether a live carrier has one
    /// is the scraper catalog's to change, and a test of a carrier with or without one shouldn't follow it.
    static func bundled(helpPages: [CarrierID: String?]) throws -> CarrierCatalog {
        try bundled(pages: helpPages.mapValues { [CarrierPage.help: $0] })
    }

    /// The bundled catalog with these carriers' pages set (or taken away, for nil), as `bundled(helpPages:)`.
    static func bundled(pages: [CarrierID: [CarrierPage: String?]]) throws -> CarrierCatalog {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "CarrierCatalog", withExtension: "json"))
        var root = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(contentsOf: url)) as? [String: Any])
        var carriers = try XCTUnwrap(root["x-carriers"] as? [String: Any])
        for (carrier, pages) in pages {
            var entry = try XCTUnwrap(carriers[carrier.rawValue] as? [String: Any])
            for (page, url) in pages {
                if let url { entry[page.rawValue] = url } else { entry.removeValue(forKey: page.rawValue) }
            }
            carriers[carrier.rawValue] = entry
        }
        root["x-carriers"] = carriers
        return try CarrierCatalog(data: JSONSerialization.data(withJSONObject: root))
    }
}

/// A carrier's page in the catalog: its tracking page for a number, its page to type a number in, its help page.
enum CarrierPage: String {
    case tracking = "trackingUrlTemplate"
    case search = "trackingSearchUrl"
    case help = "helpUrl"
}

/// Whether the server has answered, set from the request's thread and read on the main one.
private final class AnswerMark: @unchecked Sendable {
    private let lock = NSLock()
    private var answered = false

    var isSet: Bool { lock.withLock { answered } }
    func set() { lock.withLock { answered = true } }
}
