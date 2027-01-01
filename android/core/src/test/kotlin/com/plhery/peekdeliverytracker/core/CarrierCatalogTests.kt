package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierDataRouting
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponse
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierPostcodeRefused
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PostcodeCountry
import com.plhery.peekdeliverytracker.core.api.PublicPackage
import com.plhery.peekdeliverytracker.core.api.PublicPackageCarrierData
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingProviderCheck
import com.plhery.peekdeliverytracker.core.api.TrackingProviderCheckOutcome
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.bundledCatalogData
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.bundledWithPages
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.futureCatalogData
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.lastResortCatalogData
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.linkRulesCatalogData
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.phoneDigitsCatalogData
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.pickupInputCatalogData
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.recognitionPatternCatalogData
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.unknownChecksumCatalogData
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.unreadableCarrierCatalogData
import com.plhery.peekdeliverytracker.core.CarrierCatalogTestFixtures.untrackedIssuerCatalogData
import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import java.io.File
import java.io.IOException
import java.time.Duration
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.boolean
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class CarrierCatalogTests {
    // Exercise the bundled rules without inheriting a previously cached live catalog.
    private val catalog = CarrierCatalog(cacheFile = null)

    private fun parcel(
        trackingNumber: String,
        label: String,
        carrier: CarrierId,
        createdAt: String,
        syncStatus: SyncStatus = SyncStatus.Ok,
        trackingUrl: String? = null,
        dpdPostcode: String? = null,
        carrierData: CarrierData? = null,
    ) = Parcel(
        id = UUID.randomUUID(), trackingNumber = trackingNumber, label = label, carrier = carrier, createdAt = createdAt,
        syncStatus = syncStatus, trackingUrl = trackingUrl, dpdPostcode = dpdPostcode, carrierData = carrierData,
        notificationsMuted = false,
    )

    /** `URL.host`. */
    private fun host(url: String?): String? = url?.let { UrlComponents.parse(it)?.host }

    private fun query(url: String, name: String): String? =
        UrlComponents.parse(url)?.queryItems?.firstOrNull { it.name == name }?.value

    @Test
    fun aBrandWithSeveralNetworksNamesEachOfThem() {
        // As the scraper's catalog networks: a provider's "Jumppoint" names the network whose rule fits the number.
        assertEquals("jumppoint", CarrierCatalog.networkBrand(CarrierId("jumppoint")))
        assertEquals("jumppoint", CarrierCatalog.networkBrand(CarrierId("jumppoint-international")))
        assertEquals("dpd", CarrierCatalog.networkBrand(CarrierId("dpd-fr")))
        assertNull(CarrierCatalog.networkBrand(CarrierId.Fedex))
    }

    @Test
    fun discoveryIncludesBrowserCandidatesWithoutChangingHTTPRecognition() {
        val http = catalog.recognitionCandidates("000000000103")
        assertFalse(http.isEmpty())
        assertFalse(http.contains(CarrierId.Fedex))
        val discovery = catalog.discoveryCandidates("000000000103")
        assertEquals(http, discovery.take(http.size))
        assertTrue(discovery.drop(http.size).contains(CarrierId.Fedex))
        assertTrue(catalog.recognitionCandidates("33879999999999980", browser = true).contains(CarrierId.DhlEcommerce))
        assertEquals(emptyList<CarrierId>(), catalog.discoveryCandidates("1Z999AA10123456784"))
    }

    @Test
    fun claimingCarrierNamesOnlyOneOtherCarrierByShapeAndCheckDigit() {
        assertEquals(CarrierId.Dhl, catalog.claimingCarrier("JJD000390012345678", besides = CarrierId.Heppner))
        assertNull(catalog.claimingCarrier("JJD000390012345678", besides = CarrierId.Dhl))
        // Several carriers issue eight digits.
        assertNull(catalog.claimingCarrier("12345678", besides = CarrierId.Dhl))
        // A failed check digit leaves the number to no carrier.
        assertNull(catalog.claimingCarrier("1Z999AA10123456785", besides = CarrierId.Dhl))
        assertEquals(CarrierId.Ups, catalog.claimingCarrier("1Z999AA10123456784", besides = CarrierId.Dhl))
    }

    @Test
    fun mondialRelayLabelBarcodeDetectionAndPublicLink() {
        // Published example in Mondial Relay's label specification, not customer data.
        val barcode = "12123999999999999999999987"
        assertEquals(CarrierId.MondialRelay, catalog.detect(barcode).carrier)
        assertEquals(CarrierMatch.Confidence.High, catalog.detect(barcode).confidence)
        assertEquals(barcode, catalog.parse("Mon colis: $barcode").trackingNumber)
        assertTrue(catalog.requirements(CarrierId.MondialRelay, trackingNumber = barcode).isEmpty())
        // Its own link with the shop's brand stands for the postcode of an 8-digit number (synthetic brand and number).
        val branded = catalog.parse("https://www.mondialrelay.com/en-gb/parcel-tracking/?ens=ZZSHOP01&exp=12345678")
        assertEquals(CarrierId.MondialRelay, branded.carrier)
        assertFalse(catalog.requirements(CarrierId.MondialRelay, "12345678").isEmpty())
        assertTrue(catalog.requirements(CarrierId.MondialRelay, "12345678", branded.trackingUrl).isEmpty())
        assertEquals(branded.trackingUrl, catalog.standInLink(CarrierId.MondialRelay, "12345678", branded.trackingUrl))
        assertNull(catalog.parse("https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=12345678").trackingUrl)
        for (invalid in listOf("00000000000000000000000000", "12123456780101106623123454", "12123456780101006623123455")) {
            assertNotEquals(CarrierId.MondialRelay, catalog.detect(invalid).carrier)
        }
        val parcel = parcel(barcode, "Example", CarrierId.MondialRelay, "2026-09-10T12:00:00Z")
        assertEquals(
            "https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=121239999999",
            catalog.trackingLinks(parcel, AppLanguage.Fr).first().url,
        )
    }

    @Test
    fun carrierLinkFillsInTheDeliveryPostcodeWherePageReadsIt() {
        // Synthetic number and postcodes.
        fun link(postcode: String?, carrierData: CarrierData? = null) = catalog.trackingLinks(
            parcel("12345678", "Example", CarrierId.MondialRelay, "2026-09-10T12:00:00Z", dpdPostcode = postcode, carrierData = carrierData),
            AppLanguage.Fr,
        ).first().url
        val plain = "https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=12345678"
        assertEquals("$plain&codePostal=75001", link(" 75001 "))
        assertEquals("$plain&codePostal=1234%20AB", link("1234 AB"))
        assertEquals(plain, link(null))
        // Not a postcode the carrier refused.
        assertEquals(plain, link("75001", CarrierData(dpdPostcodeVerified = false)))
        assertEquals(
            plain,
            link("75001", CarrierData(routing = CarrierDataRouting(postcodeRefused = CarrierPostcodeRefused(CarrierId.MondialRelay)))),
        )
        // Not under another number.
        assertEquals(plain.replace("12345678", "87654321"), link("75001", CarrierData(activeTrackingNumber = "87654321")))
        // A page that reads no postcode gets none.
        val swiss = parcel("RA999999987CH", "Example", CarrierId.SwissPost, "2026-09-10T12:00:00Z", dpdPostcode = "8000")
        assertFalse(catalog.trackingLinks(swiss, AppLanguage.En).first().url.contains("8000"))
    }

    @Test
    fun colisPriveLinkTakesThePostcodeAsItsPageWritesIt() {
        // Synthetic numbers and postcodes.
        fun link(postcode: String) = catalog.trackingLinks(
            parcel("AB0000000001", "Example", CarrierId.ColisPrive, "2026-09-10T12:00:00Z", dpdPostcode = postcode),
            AppLanguage.Fr,
        ).first().url
        fun page(postcode: String = "") = "https://www.colisprive.com/moncolis/pages/DetailColis.aspx?numColis=AB0000000001$postcode&lang=fr"
        for ((typed, sent) in listOf(
            "75001" to "75001", " 75 001 " to "75001", "BE 1000" to "B1000", "B-1000" to "B1000", "be1000" to "B1000",
            "1000" to "1000", "LU 1234" to "L1234", "L-1234" to "L1234",
        )) {
            assertEquals(typed, sent, CarrierCatalog.colisPrivePostcode(typed))
            assertEquals(typed, page(sent), link(typed))
        }
        // One its page doesn't take is left out.
        for (typed in listOf("1234 AB", "CH 8000", "FR 75001", "99001")) {
            assertNull(typed, CarrierCatalog.colisPrivePostcode(typed))
            assertEquals(typed, page(), link(typed))
        }
    }

    @Test
    fun aCarriersOwnLinkHoldsTheDeliveryPostcode() {
        // Synthetic numbers and postcodes.
        for ((link, carrier, postcode) in listOf(
            Triple("https://parcel.trunkrs.nl/400000001/1234AB", "trunkrs", "1234AB"),
            Triple("https://parcel.trunkrs.nl/400000001/1234%20ab/", "trunkrs", "1234 AB"),
            Triple("https://www.gls-info.nl/tracking?parcelNo=40718253649&zipCode=1234AB", "gls-nl", "1234AB"),
            Triple("https://www.gls-info.nl/tracking?trackid=40718253649&zipcode=1234+ab", "gls-nl", "1234 AB"),
            Triple("https://www.packs.nl/tracktrace?zendingnr=40283715&postcode=1234AB", "packs", "1234AB"),
        )) {
            val match = catalog.parse(link)
            assertEquals(link, CarrierId(carrier), match.carrier)
            assertEquals(link, postcode, match.postcode)
        }
        // Only where the carrier's link writes it, and only a postcode.
        for (text in listOf(
            "https://parcel.trunkrs.nl/400000001",
            "https://parcel.trunkrs.nl/400000001/track",
            "https://www.gls-info.nl/tracking?parcelNo=40718253649&ref=1234AB",
            "https://www.gls-info.nl/tracking?parcelNo=40718253649 1234AB",
            "https://example.com/tracking?parcelNo=40718253649&zipCode=1234AB",
            "GLS 40718253649, 1234AB",
        )) {
            assertNull(text, catalog.parse(text).postcode)
        }
    }

    @Test
    fun inPostUKNumbersOpenInPostUK() {
        fun link(number: String): String {
            val parcel = parcel(number, "Example", CarrierId.Inpost, "2026-09-10T12:00:00Z")
            return catalog.trackingLinks(parcel, AppLanguage.En).first().url
        }
        for (number in listOf("JJD0002233564270287", "JD0002123456789012", "8YDR098765432", "00ABC0000001A001")) {
            assertEquals("https://inpost.co.uk/tracking/result?parcel_code=$number", link(number))
        }
        assertTrue(link("649999999999999999999980").startsWith("https://inpost.pl/en/find-parcel"))
    }

    @Test
    fun trackYourParcelNumbersOpenItsForm() {
        fun link(number: String): String {
            val parcel = parcel(number, "Example", CarrierId.MaerskEcommerce, "2026-09-10T12:00:00Z")
            return catalog.trackingLinks(parcel, AppLanguage.En).first().url
        }
        assertEquals("https://www.trackyourparcel.eu/", link("TYPTESA00000001"))
        assertTrue(link("1MTESTAAA0000000001").contains("maersk.com"))
    }

    @Test
    fun jtThailandNumbersOpenItsOwnPage() {
        fun link(number: String): String {
            val parcel = parcel(number, "Example", CarrierId.JAndT, "2026-09-10T12:00:00Z")
            return catalog.trackingLinks(parcel, AppLanguage.En).first().url
        }
        assertEquals("https://www.jtexpress.co.th/service/track?waybillNo=JTTH000000000001", link("JTTH000000000001"))
        assertTrue(link("JT0000000000001").startsWith("https://www.jtexpress.ph/"))
    }

    @Test
    fun courierGuyProductTrackingLinks() {
        for ((number, native) in listOf("LD000001" to "LD-000001", "DD000001" to "DD-000001")) {
            val parcel = parcel(number, "Example", CarrierId.TheCourierGuy, "2026-09-10T12:00:00Z")
            val link = catalog.trackingLinks(parcel, AppLanguage.En).first()
            assertEquals(native, query(link.url, "ref"))
        }
    }

    @Test
    fun linksUseTheNumberEachCarriersPageFinds() {
        fun link(carrier: CarrierId, number: String): String {
            val parcel = parcel(number, "Example", carrier, "2026-09-10T12:00:00Z")
            return catalog.trackingLinks(parcel, AppLanguage.En).first().url
        }
        assertEquals("https://apps.cdldelivers.com/Tracking-Page/track?id=123456789-0", link(CarrierId.Cdl, "1234567890"))
        assertEquals(
            "https://tracking-ecom.orian.com/CargoTracking/public-tracking/search?searchKey=123456789-0",
            link(CarrierId.Orian, "1234567890"),
        )
        assertEquals(
            "https://www.gofo.com/fr/en/tracking-results/?id=PK-1234567890123456789-0",
            link(CarrierId.GofoFr, "PK12345678901234567890"),
        )
        assertEquals(
            "https://ecoscooting.com/tracking/CNESP28001123400000000001",
            link(CarrierId.Ecoscooting, "ESP28001123400000000001"),
        )
        for ((number, waybill) in listOf(
            "JDVA99999999901-1-1-" to "JDVA99999999901", "JDV999999999901212" to "JDV999999999901",
            "JDV99999999990121" to "JDV99999999990121",
        )) {
            assertEquals("https://www.jingdonglogistics.com/Tracking?waybillCodes=$waybill", link(CarrierId.JdLogistics, number))
        }
        assertEquals("https://rastreo.forzadelivery.com/FD99999981", link(CarrierId.ForzaDelivery, "FD999999811"))
        assertEquals("https://rastreo.forzadelivery.com/FD999999812", link(CarrierId.ForzaDelivery, "FD999999812"))
        assertEquals("https://www.ninjavan.co/en-sg/tracking?id=NVSGABCD12345678", link(CarrierId.NinjaVan, "NVSGABCD12345678"))
        assertEquals("https://www.ninjaxpress.co/en-id/tracking?id=NJVTT12345678901", link(CarrierId.NinjaVan, "NJVTT12345678901"))
        assertEquals("https://www.ninjavan.co/en-my/tracking?id=NVMYSTAMP123456789", link(CarrierId.NinjaVan, "NVMYSTAMP123456789"))
        // Synthetic numbers, as they are kept and as the page finds them.
        for ((carrier, kept, printed) in listOf(
            Triple(CarrierId.AqxLogistics, "HF0000000F", "HF-0000000F"),
            Triple(CarrierId.BjsHomeDelivery, "B00000000001", "B0000000-0001"),
            Triple(CarrierId.E24metroCa, "0A0B0C0D0E0F01", "0A0B0C-0D0E0F01"),
            Triple(CarrierId.EnergiaTk, "00000000001R", "0000-0000001R"),
            Triple(CarrierId.GlobalExpressTz, "GEL2026000001", "GEL-2026-000001"),
            Triple(CarrierId.GtlGoto, "TKGTL0000000000A", "TKGTL-0000000000A"),
            Triple(CarrierId.IntexPaketdienst, "00000001", "0000000-1"),
            Triple(CarrierId.JoomLogistics, "EL0002601010001", "EL000-260101-0001"),
            Triple(CarrierId.MbeEs, "ES00000L00000000T1", "ES0000-0L-00000000T1"),
            Triple(CarrierId.MbeHr, "HR00000L00000000T1", "HR0000-0L-00000000T1"),
            Triple(CarrierId.MbeIt, "IT00000L00000000T1", "IT0000-0L-00000000T1"),
            Triple(CarrierId.Moova, "0A0B0C0D00004000800000000000000F", "0a0b0c0d-0000-4000-8000-00000000000f"),
            Triple(CarrierId.OlvaCourier, "ALIOLVA00000001", "ALI-OLVA00000001"),
            Triple(CarrierId.PonyExpress, "0000000001", "00-0000-0001"),
            Triple(CarrierId.PonyExpress, "RU260101000001", "RU260101-000001"),
            Triple(CarrierId.SapxExpress, "TKP010000000A", "TKP01-0000000A"),
            Triple(CarrierId.TasCourier, "V0000001", "V-0000001"),
            Triple(CarrierId.DexPk, "PKDEX000000001", "references=PK-DEX000000001"),
            Triple(CarrierId.Eurodis, "0000000000001", "https://eurodis.com/track-trace"),
            Triple(CarrierId.Khazenly, "KHABC0001", "KH-ABC-0001"),
            Triple(CarrierId.MaerskEcommerce, "TYPABCD00000001", "https://www.trackyourparcel.eu/"),
            Triple(CarrierId.Mhi, "MHI000P000000001", "MHI-000-P000000001"),
            Triple(CarrierId.Noest, "ABC00000000001", "ABC-000-00000001"),
            Triple(CarrierId.OzonLogistics, "0000000000001", "00000000-0000-1"),
            Triple(CarrierId.Paperfly, "0101260001A1B1", "010126-0001-A1-B1"),
            Triple(CarrierId.Paxel, "EM0000000001202601011AAAAAA", "EM.0000000001-20260101-1-AAAAAA"),
            Triple(CarrierId.Senpex, "ABC0001", "/t2/abc0001"),
            Triple(CarrierId.Sway, "C000000000000000000A", "/c000000000000000000a"),
            Triple(CarrierId.TforceFreight, "2205123456782", "proNumbers=123456782"),
            Triple(CarrierId.Tnt, "GE000000001WW", "cons=000000001"),
            Triple(CarrierId.Upaya, "ABCDEF00010000001", "ABCDEF0001-0000001"),
            Triple(CarrierId.YandexDelivery, "LO000000001", "LO-000000001"),
            Triple(CarrierId.ZrExpress, "000000000001ZR", "00-0000000001-ZR"),
        )) {
            assertTrue(printed, link(carrier, kept).contains(printed))
        }
        // Another page that opens on its form takes no number.
        assertEquals("https://eurodis.com/track-trace", link(CarrierId.Eurodis, "0000000000001"))
        // Another shape of the carrier's stays as it is.
        assertTrue(link(CarrierId.EnergiaTk, "0000001").endsWith("#0000001"))
        val brt = "https://vas.brt.it/vas/sped_det_show.hsm?referer=sped_numspe_par.htm"
        for (number in listOf("000000000001", "BRT000000000001")) {
            assertEquals("$brt&Nspediz=000000000001&RicercaNumeroSpedizione=Ricerca&lang=en", link(CarrierId.Brt, number))
        }
        assertEquals("$brt&ChiSono=000000000000001&RicercaChiSono=Ricerca&lang=en", link(CarrierId.Brt, "000000000000001"))
        assertTrue(link(CarrierId.Brt, "99000000000002").contains("brtCode=99000000000002"))
        assertEquals("https://www.correoargentino.com.ar/formularios/ondnc", link(CarrierId.CorreoArgentino, "CP000000005AR"))
        assertEquals(
            "https://www.correoargentino.com.ar/formularios/oidn?id=RR000000005CN",
            link(CarrierId.CorreoArgentino, "RR000000005CN"),
        )
        assertEquals(
            "https://track.yw56.com.cn/en/querydel?nums=UK000000005YP&cyp=7cbe10bb0451c723ffac72e72cb79aa2",
            link(CarrierId.Yanwen, "UK000000005YP"),
        )
    }

    @Test
    fun findsANumberOnlyTheCatalogKnowsInAShippingMessage() {
        val parsed = catalog.parse("Your order has shipped. Follow CDL12345678901 to see where it is.")
        assertEquals("CDL12345678901", parsed.trackingNumber)
        assertEquals(CarrierId.Cdl, parsed.carrier)
        assertEquals(TrackingInputMatch.Source.Text, parsed.source)
    }

    @Test
    fun linksFollowWorkingUniversalAndReturnToDirectOnRecovery() {
        var parcel = parcel("TEST1234", "Test", CarrierId.Dhl, "2026-09-10T12:00:00Z")
        val providers = listOf(
            "17TRACK" to "https://t.17track.net/fr#nums=TEST1234",
            "Ship24" to "https://www.ship24.com/tracking?p=TEST1234",
            "UPU" to "https://globaltracktrace.ptc.post/gtt.web/Search.aspx",
            "Postal Ninja" to "https://postal.ninja/en/track",
        )
        for ((provider, expected) in providers) {
            parcel = parcel.copy(carrierData = CarrierData(trackingProvider = provider))
            val link = catalog.trackingLinks(parcel, AppLanguage.Fr).first()
            assertEquals(provider, link.name)
            assertEquals(expected, link.url)
        }
        parcel = parcel.copy(
            carrierData = CarrierData(activeTrackingCarrier = CarrierId.Ups),
            trackingUrl = "https://www.dhl.de/old-capability",
        )
        val recovered = catalog.trackingLinks(parcel, AppLanguage.Fr).first()
        assertEquals(CarrierId.Ups, recovered.carrier)
        assertTrue(recovered.url.contains("ups.com"))
        // The carrier answered the same check: its link stays, whoever supplied the result.
        parcel = parcel.copy(trackingUrl = null, carrierData = CarrierData(trackingProvider = "Ship24", carrierAnswered = true))
        val answered = catalog.trackingLinks(parcel, AppLanguage.Fr)
        assertEquals(listOf(CarrierId.Dhl), answered.map { it.carrier })
        assertFalse(answered[0].url.contains("ship24"))
    }

    @Test
    fun universalUsesLocalNumberAndKeepsOriginLink() {
        val parcel = parcel(
            "ORIGIN1234", "Test", CarrierId.Dhl, "2026-09-10T12:00:00Z",
            carrierData = CarrierData(
                activeTrackingCarrier = CarrierId.SwissPost, activeTrackingNumber = "LOCAL1234",
                originalCarrier = CarrierId.Dhl, originalTrackingNumber = "ORIGIN1234", trackingProvider = "Ship24",
            ),
        )
        val links = catalog.trackingLinks(parcel, AppLanguage.Fr)
        assertEquals(listOf("Ship24", "DHL"), links.map { it.name })
        assertEquals(listOf(ParcelTrackingLink.Role.Active, ParcelTrackingLink.Role.History), links.map { it.role })
        assertTrue(links[0].url.contains("LOCAL1234"))
        assertTrue(links[1].url.contains("ORIGIN1234"))
    }

    @Test
    fun linkedGLSParcelKeepsOriginalIdentityAndSwissPostPrimaryLink() {
        val parcel = parcel(
            "993412345699999980", "Perfume / Surprise", CarrierId.SwissPost, "2026-09-10T07:00:00Z",
            carrierData = CarrierData(originalCarrier = CarrierId.GlsDe, originalTrackingNumber = "12345678901"),
        )
        assertEquals(CarrierId.GlsDe, parcel.displayedCarrier)
        assertEquals(CarrierId.SwissPost, parcel.activeTrackingCarrier)
        val links = catalog.trackingLinks(parcel, AppLanguage.Fr)
        assertEquals(listOf(CarrierId.SwissPost, CarrierId.GlsDe), links.map { it.carrier })
        assertEquals(listOf(ParcelTrackingLink.Role.Active, ParcelTrackingLink.Role.History), links.map { it.role })
        assertTrue(links[0].url.contains("993412345699999980"))
        assertTrue(links[1].url.contains("12345678901"))
    }

    @Test
    fun dHLHandoffUsesSwissPostURLWhileKeepingDHLHistory() {
        val parcel = parcel(
            "LF999999987DE", "Garden cable", CarrierId.Dhl, "2026-09-10T07:00:00Z",
            trackingUrl = "https://www.dhl.de/en/privatkunden/dhl-sendungsverfolgung.html?piececode=LF999999987DE",
            carrierData = CarrierData(
                activeTrackingCarrier = CarrierId.SwissPost, originalCarrier = CarrierId.Dhl,
                originalTrackingNumber = "LF999999987DE",
            ),
        )
        val links = catalog.trackingLinks(parcel, AppLanguage.En)
        assertEquals(1, parcel.trackingNumbers.size)
        assertEquals(CarrierId.Dhl, parcel.displayedCarrier)
        assertEquals(listOf(CarrierId.SwissPost, CarrierId.Dhl), links.map { it.carrier })
        assertEquals("www.post.ch", host(links[0].url))
        assertEquals("www.dhl.de", host(links[1].url))
    }

    @Test
    fun handoffUsesDifferentLocalTrackingNumber() {
        val parcel = parcel(
            "123459999981", "Perfume", CarrierId.GlsDe, "2026-09-10T07:00:00Z",
            carrierData = CarrierData(
                activeTrackingCarrier = CarrierId.SwissPost, activeTrackingNumber = "990000000000000001",
                originalCarrier = CarrierId.GlsDe, originalTrackingNumber = "123459999981",
            ),
        )
        assertEquals(listOf("990000000000000001", "123459999981"), parcel.trackingNumbers.map { it.number })
        assertEquals(listOf(CarrierId.SwissPost, CarrierId.GlsDe), parcel.trackingNumbers.map { it.carrier })
        val links = catalog.trackingLinks(parcel, AppLanguage.En)
        assertEquals(listOf(CarrierId.SwissPost, CarrierId.GlsDe), links.map { it.carrier })
        assertTrue(links[0].url.contains("990000000000000001"))
        assertFalse(links[0].url.contains("123459999981"))
        assertTrue(links[1].url.contains("123459999981"))
    }

    @Test
    fun eachCarrierPageStandsUnderItsOwnNumber() {
        // Two numbers: the delivering carrier's page under the first, the first carrier's under its own.
        val handed = parcel(
            "123459999981", "Perfume", CarrierId.GlsDe, "2026-09-10T07:00:00Z",
            carrierData = CarrierData(
                activeTrackingCarrier = CarrierId.SwissPost, activeTrackingNumber = "990000000000000001",
                originalCarrier = CarrierId.GlsDe, originalTrackingNumber = "123459999981",
            ),
        )
        val pages = ParcelTrackingLink.byNumber(catalog.trackingLinks(handed, AppLanguage.En), numbers = handed.trackingNumbers)
        assertEquals(listOf(listOf(CarrierId.SwissPost), listOf(CarrierId.GlsDe)), pages.own.map { row -> row.map { it.carrier } })
        assertTrue(pages.loose.isEmpty())

        // One number followed on two carriers' pages: the earlier carrier's has no number of its own.
        val sameNumber = parcel(
            "LF999999987DE", "Garden cable", CarrierId.Dhl, "2026-09-10T07:00:00Z",
            carrierData = CarrierData(
                activeTrackingCarrier = CarrierId.SwissPost, originalCarrier = CarrierId.Dhl,
                originalTrackingNumber = "LF999999987DE",
            ),
        )
        val shared = ParcelTrackingLink.byNumber(catalog.trackingLinks(sameNumber, AppLanguage.En), numbers = sameNumber.trackingNumbers)
        assertEquals(listOf(listOf(CarrierId.SwissPost)), shared.own.map { row -> row.map { it.carrier } })
        assertEquals(listOf(CarrierId.Dhl), shared.loose.map { it.carrier })
        assertEquals(listOf(ParcelTrackingLink.Role.History), shared.loose.map { it.role })
    }

    @Test
    fun theNamedDeliveringCarrierFollowsTheFollowedNumber() {
        // The followed carrier names who delivers before the parcel is followed there: its number comes second.
        var named = parcel(
            "XY123456789FR", "Lamp", CarrierId.Chronopost, "2026-09-10T07:00:00Z",
            carrierData = CarrierData(deliveryCarrier = CarrierId.DpdDe, deliveryTrackingNumber = "01234567890123"),
        )
        assertEquals(CarrierId.Chronopost, named.displayedCarrier)
        assertEquals(CarrierId.DpdDe, named.deliveringCarrier)
        assertEquals(listOf("XY123456789FR", "01234567890123"), named.trackingNumbers.map { it.number })
        val links = catalog.trackingLinks(named, AppLanguage.En)
        assertEquals(listOf(CarrierId.Chronopost, CarrierId.DpdDe), links.map { it.carrier })
        assertEquals(listOf(ParcelTrackingLink.Role.Active, ParcelTrackingLink.Role.Waiting), links.map { it.role })
        assertTrue(links[1].url.contains("01234567890123"))
        val pages = ParcelTrackingLink.byNumber(links, numbers = named.trackingNumbers)
        assertEquals(listOf(listOf(CarrierId.Chronopost), listOf(CarrierId.DpdDe)), pages.own.map { row -> row.map { it.carrier } })
        assertTrue(pages.loose.isEmpty())
        // Under its own number a page needs no more words, unless its carrier does not know the number yet.
        assertEquals(listOf(null, null), links.map { named.trackingLinkNote(it, own = true) })
        assertEquals(listOf(null, "detail.sourceWaiting"), links.map { named.trackingLinkNote(it, own = false) })
        val unlisted = named.copy(carrierData = named.carrierData?.copy(deliveryUnlisted = true))
        assertEquals(listOf(null, "detail.sourceWaiting"), links.map { unlisted.trackingLinkNote(it, own = true) })

        // A parcel link brings both.
        val shared = Parcel(
            shared = PublicPackage(
                id = named.id, trackingNumber = named.trackingNumber, label = "", carrier = CarrierId.Chronopost,
                createdAt = named.createdAt, syncStatus = SyncStatus.Ok,
                carrierData = PublicPackageCarrierData(
                    deliveryCarrier = CarrierId.DpdDe, deliveryTrackingNumber = "01234567890123", deliveryUnlisted = true,
                ),
                notificationsMuted = false, trackingEvents = emptyList(),
            ),
        )
        assertEquals(true, shared.carrierData?.deliveryUnlisted)
        assertEquals(CarrierId.DpdDe, shared.deliveringCarrier)
        assertEquals(listOf("XY123456789FR", "01234567890123"), shared.trackingNumbers.map { it.number })

        // Named without a number of its own: who delivers, and no second number.
        named = named.copy(carrierData = named.carrierData?.copy(deliveryTrackingNumber = null))
        assertEquals(CarrierId.DpdDe, named.deliveringCarrier)
        assertEquals(1, named.trackingNumbers.size)
        assertEquals(1, catalog.trackingLinks(named, AppLanguage.En).size)

        // The carrier shown, or one the catalog doesn't know, delivers nothing new.
        named = named.copy(carrierData = named.carrierData?.copy(deliveryCarrier = CarrierId.Chronopost))
        assertNull(named.deliveringCarrier)
        named = named.copy(carrierData = named.carrierData?.copy(deliveryCarrier = CarrierId("nobody")))
        assertNull(named.deliveringCarrier)

        // Once handed over, the carrier followed there delivers.
        named = named.copy(
            carrierData = CarrierData(
                activeTrackingCarrier = CarrierId.DpdDe, activeTrackingNumber = "01234567890123",
                deliveryCarrier = CarrierId.DpdDe, originalCarrier = CarrierId.Chronopost, originalTrackingNumber = "XY123456789FR",
            ),
        )
        assertEquals(CarrierId.DpdDe, named.deliveringCarrier)
        assertEquals(listOf("01234567890123", "XY123456789FR"), named.trackingNumbers.map { it.number })
        // Handed over, the line names who delivers even if a probe had found the carrier's record only.
        assertEquals("parcel.deliveryCarrier", named.copy(carrierData = named.carrierData?.copy(deliveryAnnounced = true)).deliveryLineKey)
    }

    @Test
    fun aCarrierAParcelWasHandedToCanHandItOn() {
        val handed = parcel(
            "XY123456789FR", "Lamp", CarrierId.Chronopost, "2026-09-10T07:00:00Z",
            carrierData = CarrierData(
                activeTrackingCarrier = CarrierId.DpdDe, activeTrackingNumber = "01234567890123",
                deliveryCarrier = CarrierId.GlsDe, originalCarrier = CarrierId.Chronopost, originalTrackingNumber = "XY123456789FR",
            ),
        )
        assertEquals(CarrierId.GlsDe, handed.deliveringCarrier)
        assertEquals("parcel.deliveryCarrier", handed.deliveryLineKey)
        fun numbered(number: String) = handed.copy(carrierData = handed.carrierData?.copy(deliveryTrackingNumber = number))
        // Its number is news only when neither carrier has it.
        for (number in listOf("01234567890123", "XY123456789FR")) {
            assertEquals(2, numbered(number).trackingNumbers.size)
            assertEquals(2, catalog.trackingLinks(numbered(number), AppLanguage.En).size)
        }
        val own = numbered("12345678901")
        assertEquals(
            listOf(CarrierId.DpdDe to "01234567890123", CarrierId.Chronopost to "XY123456789FR", CarrierId.GlsDe to "12345678901"),
            own.trackingNumbers.map { it.carrier to it.number },
        )
        assertEquals(
            listOf(
                CarrierId.DpdDe to ParcelTrackingLink.Role.Active, CarrierId.Chronopost to ParcelTrackingLink.Role.History,
                CarrierId.GlsDe to ParcelTrackingLink.Role.Waiting,
            ),
            catalog.trackingLinks(own, AppLanguage.En).map { it.carrier to it.role },
        )
    }

    @Test
    fun aCarrierAtHomeInChinaAloneDeliversNothingElsewhere() {
        fun handed(active: CarrierId, destination: String?, named: CarrierId? = null) = parcel(
            "LX123456785CN", "Lamp", CarrierId.Yanwen, "2026-09-10T07:00:00Z",
            carrierData = CarrierData(
                activeTrackingCarrier = active, deliveryCarrier = named, originalCarrier = CarrierId.Yanwen, destinationCountry = destination,
            ),
        ).deliveringCarrier
        assertNull(handed(CarrierId.ChinaPost, "KR"))
        assertEquals(CarrierId.ChinaPost, handed(CarrierId.ChinaPost, "CN"))
        assertEquals(CarrierId.ChinaPost, handed(CarrierId.ChinaPost, null))
        // The one that hands it to such a carrier still delivers, and a network delivers outside its home country.
        assertEquals(CarrierId.Dhl, handed(CarrierId.Dhl, "IT", named = CarrierId.ChinaPost))
    }

    @Test
    fun theDeliveryLineSaysTheNamedCarrierHasOnlyBeenToldOfTheParcel() {
        val named = parcel(
            "XY123456789FR", "Lamp", CarrierId.Chronopost, "2026-09-10T07:00:00Z",
            carrierData = CarrierData(deliveryCarrier = CarrierId.DpdDe),
        )
        assertEquals("parcel.deliveryCarrier", named.deliveryLineKey)
        assertEquals("parcel.deliveryAnnounced", named.copy(carrierData = named.carrierData?.copy(deliveryAnnounced = true)).deliveryLineKey)
        val shared = Parcel(
            shared = PublicPackage(
                id = named.id, trackingNumber = named.trackingNumber, label = "", carrier = CarrierId.Chronopost,
                createdAt = named.createdAt, syncStatus = SyncStatus.Ok,
                carrierData = PublicPackageCarrierData(deliveryCarrier = CarrierId.DpdDe, deliveryAnnounced = true),
                notificationsMuted = false, trackingEvents = emptyList(),
            ),
        )
        assertEquals("parcel.deliveryAnnounced", shared.deliveryLineKey)
    }

    @Test
    fun theNumberTheCarrierTracksTheParcelByComesLast() {
        // A reference the carrier's search resolved to a parcel: its own number follows the one typed, its page doesn't.
        var reference = parcel(
            "00000000000001", "Shoes", CarrierId.HermesDe, "2026-09-10T07:00:00Z",
            carrierData = CarrierData(canonicalTrackingNumber = "H0000000000001"),
        )
        assertEquals(listOf("00000000000001", "H0000000000001"), reference.trackingNumbers.map { it.number })
        assertEquals(listOf(false, true), reference.trackingNumbers.map { it.tracksAs })
        val localizer = Localizer(AppLanguage.En)
        val originalLanguage = localizer.language
        try {
            localizer.language = AppLanguage.En
            assertEquals(
                listOf("Tracking number", "Hermes Germany tracks this as"),
                reference.trackingNumbers.map { reference.trackingNumberLabel(it, localizer = localizer) },
            )
        } finally {
            localizer.language = originalLanguage
        }
        val pages = ParcelTrackingLink.byNumber(catalog.trackingLinks(reference, AppLanguage.En), numbers = reference.trackingNumbers)
        assertEquals(listOf(1, 0), pages.own.map { it.size })

        // The same number written differently is not repeated, and a parcel link brings it too.
        reference = reference.copy(carrierData = reference.carrierData?.copy(canonicalTrackingNumber = "0000 0000 0000 01"))
        assertEquals(1, reference.trackingNumbers.size)
        val shared = Parcel(
            shared = PublicPackage(
                id = reference.id, trackingNumber = reference.trackingNumber, label = "", carrier = CarrierId.HermesDe,
                createdAt = reference.createdAt, syncStatus = SyncStatus.Ok,
                carrierData = PublicPackageCarrierData(canonicalTrackingNumber = "H0000000000001"), notificationsMuted = false,
                trackingEvents = emptyList(),
            ),
        )
        assertEquals(listOf("00000000000001", "H0000000000001"), shared.trackingNumbers.map { it.number })

        // A number merged in as the same parcel is the other number, with no page of its own; its line stays a week.
        reference = reference.copy(
            carrierData = reference.carrierData?.copy(
                mergedPackageId = UUID.randomUUID(), mergedTrackingNumber = "00000000000002", mergedAt = "2026-12-02T12:00:00Z",
            ),
        )
        assertEquals(listOf(false, true), reference.trackingNumbers.map { it.merged })
        assertEquals(listOf("Tracking number", "Other number"), reference.trackingNumbers.map { reference.trackingNumberLabel(it, localizer) })
        assertEquals(
            listOf(1, 0),
            ParcelTrackingLink.byNumber(catalog.trackingLinks(reference, AppLanguage.En), numbers = reference.trackingNumbers).own.map { it.size },
        )
        val merged = Instant.parse("2026-12-02T12:00:00Z")
        assertTrue(reference.showsMergedLine(merged.plus(Duration.ofDays(6))))
        assertFalse(reference.showsMergedLine(merged.plusMillis(MERGED_LINE_MILLIS)))
        assertFalse(reference.copy(archivedAt = "2026-12-02T13:00:00Z").showsMergedLine(merged))
        reference = reference.copy(carrierData = reference.carrierData?.copy(mergedDismissedAt = "2026-12-02T13:00:00Z"))
        assertFalse(reference.showsMergedLine(merged))
    }

    @Test
    fun dHLEcommerceDetection() {
        assertEquals(CarrierMatch.Confidence.Low, catalog.detect("33879999999999980").confidence)
        assertEquals("dhl-ecommerce", catalog.detect("GM9999999999999980").carrier.rawValue)
        assertEquals(
            "dhl-ecommerce",
            catalog.parse("https://www.dhl.com/ch-en/home/tracking.html?tracking-id=33879999999999980").carrier.rawValue,
        )
        assertEquals("dhl-ecommerce", catalog.parse("https://ecommerceportal.dhl.com/track/?tracking-id=ABC123456").carrier.rawValue)
        assertEquals(CarrierId.Dhl, catalog.parse("https://www.dhl.com/ch-en/home/tracking.html?tracking-id=LF999999987DE").carrier)
        assertTrue(catalog.tracksAutomatically(CarrierId("dhl-ecommerce")))
    }

    @Test
    fun expandedCarriersAndHiddenUniversalLookup() {
        for (raw in listOf("hermes-de", "gls-de", "delivengo")) {
            val carrier = CarrierId(raw)
            assertTrue(catalog.tracksAutomatically(carrier))
        }
        assertTrue(catalog.tracksAutomatically(CarrierId.Unknown))
        assertEquals(
            "hermes-de",
            catalog.parse("https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation#H9999999999999999980").carrier.rawValue,
        )
        for ((country, carrier) in listOf("DE" to "gls-de", "FR" to "gls-fr", "CH" to "gls-ch")) {
            assertEquals(carrier, catalog.parse("https://gls-group.eu/$country/en/parcel-tracking?match=12345678901").carrier.rawValue)
        }
        assertEquals(CarrierId.Ups, catalog.parse("https://t.17track.net/en#nums=1Z999AA10123456784").carrier)
        assertEquals(CarrierId.Unknown, catalog.parse("https://parcelsapp.com/fr/tracking/ZZ12345678900").carrier)
        assertEquals("ZZ12345678900", catalog.parse("https://t.17track.net/en#nums=ZZ12345678900").trackingNumber)
    }

    @Test
    fun offersCChezVousForItsSharedOrderShape() {
        assertEquals(listOf(CarrierId.CChezVous), catalog.detect("FGRC45BKLM").candidates)
    }

    @Test
    fun detectsHighConfidenceCarriers() {
        assertEquals(CarrierId.Ups, catalog.detect("1Z999AA10123456784").carrier)
        assertEquals(CarrierId.Quickpac, catalog.detect("443412345678901234").carrier)
        assertEquals(CarrierId.SwissPost, catalog.detect("RA999999987CH").carrier)
        assertEquals(CarrierId.DpdFr, catalog.detect("250999999999980").carrier)
        assertEquals(CarrierId.RelaisColis, catalog.detect("CC299999999980").carrier)
        assertEquals(CarrierId.Asendia, catalog.detect("ASE99999980").carrier)
        assertEquals(CarrierId.AmazonLogistics, catalog.detect("FR9999999981").carrier)
        assertEquals("nacex", catalog.detect("2103/11207088").carrier.rawValue)
        assertEquals("nacex", catalog.parse("2103/11207088").carrier.rawValue)
        assertEquals("2103/11207088", catalog.parse("Tracking: 2103/11207088").trackingNumber)
    }

    @Test
    fun keepsAmbiguousCarrierForConfirmation() {
        val result = catalog.detect("19999999999980")
        assertEquals(CarrierId.Unknown, result.carrier)
        assertEquals(CarrierMatch.Confidence.Low, result.confidence)
        assertTrue(result.candidates.contains(CarrierId.Dpd))

        for (value in listOf("AB12CD34", "36631000001", "99112233445575012")) {
            val frenchResult = catalog.detect(value)
            assertEquals(CarrierId.Unknown, frenchResult.carrier)
            assertEquals(CarrierMatch.Confidence.Low, frenchResult.confidence)
        }
        assertEquals(CarrierMatch.Confidence.Low, catalog.detect("99112233445500000").confidence)
    }

    @Test
    fun recognitionAsksOnlyAboutASettledAmbiguousNumber() {
        val number = "12345478901"
        val ambiguous = catalog.parse(number)
        val asked = catalog.recognitionCandidates(number)
        assertEquals(CarrierMatch.Confidence.Low, ambiguous.confidence)
        assertEquals(CarrierId.Unknown, ambiguous.carrier)
        // The scraper may add a network to the shape; the known ones still asked keep their order.
        val known = listOf(CarrierId.GlsDe, CarrierId.GlsCh, CarrierId.Postlogistics)
        assertTrue(asked.contains(CarrierId.GlsDe))
        assertEquals(known.filter { it in asked }, asked.filter { it in known })
        assertTrue(CarrierRecognition.applies(ambiguous, amazon = false, demo = false))
        assertFalse(CarrierRecognition.applies(ambiguous, amazon = false, demo = true))
        assertFalse(CarrierRecognition.applies(ambiguous, amazon = true, demo = false))
        assertFalse(CarrierRecognition.applies(catalog.parse("1Z999AA10123456784"), amazon = false, demo = false))
        assertEquals(emptyList<CarrierId>(), catalog.recognitionCandidates("1Z999AA10123456784"))

        var recognition = CarrierRecognition()
        // Typing alone never asks the carriers.
        assertNull(recognition.request(number, applies = true))
        assertEquals(CarrierRecognition.Status.Idle, recognition.status(number, applies = true))

        recognition = recognition.copy(settledNumber = number)
        assertEquals(number, recognition.request(number, applies = true))
        // The server decides which carriers to ask; the pending state stays generic.
        assertEquals(CarrierRecognition.Status.Asking(emptyList()), recognition.status(number, applies = true))
        assertNull(recognition.request(number, applies = false))
        assertEquals(CarrierRecognition.Status.Idle, recognition.status(number, applies = false))
        // Editing the number drops the request until it settles again.
        assertNull(recognition.request("1234567890", applies = true))
        assertEquals(CarrierRecognition.Status.Idle, recognition.status("1234567890", applies = true))
        assertNull(CarrierRecognition(settledNumber = "").request("", applies = true))
    }

    @Test
    fun theSameNumberTypedWithOtherPunctuationIsAskedAboutAgain() {
        // Synthetic: a bare run of digits, then the same digits with a dash before the last, which detection reads.
        val number = "123456789"
        val dashed = "12345678-9"
        var recognition = CarrierRecognition(settledNumber = number)
        assertEquals(number, recognition.request(number, applies = true))
        recognition = recognition.copy(askedSpelling = null, answer = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.GlsDe)))
        assertNull(recognition.request(number, applies = true))
        assertEquals(CarrierRecognition.Status.NotFound(listOf(CarrierId.GlsDe)), recognition.status(number, applies = true))

        // Pasted again with the dash, the answer for the bare digits says nothing about it: it is asked about.
        assertEquals(number, recognition.request(number, dashed, applies = true))
        assertEquals(CarrierRecognition.Status.Asking(emptyList()), recognition.status(number, dashed, applies = true))
        recognition = recognition.copy(askedSpelling = dashed, answer = CarrierDetectionResponse(number, carrier = CarrierId.RlCarriers))
        assertNull(recognition.request(number, dashed, applies = true))
        assertEquals(CarrierRecognition.Status.Recognized(CarrierId.RlCarriers), recognition.status(number, dashed, applies = true))
        // And back to the bare digits, the dashed spelling's answer is not theirs either.
        assertEquals(number, recognition.request(number, applies = true))
        assertEquals(CarrierRecognition.Status.Asking(emptyList()), recognition.status(number, applies = true))

        // A failure is the spelling's too.
        recognition = recognition.copy(answer = null, failedNumber = number)
        assertEquals(CarrierRecognition.Status.Failed(emptyList()), recognition.status(number, dashed, applies = true))
        assertEquals(number, recognition.request(number, applies = true))
        assertEquals(CarrierRecognition.Status.Asking(emptyList()), recognition.status(number, applies = true))
    }

    /** The carriers asked, and so a number found nowhere, depend on the country asked for: another one asks again. */
    @Test
    fun theSameNumberAskedForAnotherCountryIsAskedAboutAgain() {
        val number = "12345478901"
        var recognition = CarrierRecognition(settledNumber = number)
        assertEquals(number, recognition.request(number, applies = true, country = "CH"))
        recognition = recognition.copy(
            askedCountry = "CH", answer = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.GlsCh)),
        )
        assertNull(recognition.request(number, applies = true, country = "CH"))
        assertEquals(CarrierRecognition.Status.NotFound(listOf(CarrierId.GlsCh)), recognition.status(number, applies = true, country = "CH"))
        assertTrue(recognition.asked(null, "CH"))

        // Asked for Germany, the Swiss answer says nothing: it is asked about, and the line waits for it.
        assertEquals(number, recognition.request(number, applies = true, country = "DE"))
        assertEquals(CarrierRecognition.Status.Asking(emptyList()), recognition.status(number, applies = true, country = "DE"))
        // Without a country, as a phone whose region names none asks, it is another question too.
        assertEquals(number, recognition.request(number, applies = true))
        assertFalse(recognition.asked(null, null))

        // A failure is the country's too.
        recognition = recognition.copy(answer = null, failedNumber = number, askedCountry = "DE")
        assertNull(recognition.request(number, applies = true, country = "DE"))
        assertEquals(CarrierRecognition.Status.Failed(emptyList()), recognition.status(number, applies = true, country = "DE"))
        assertEquals(number, recognition.request(number, applies = true, country = "CH"))
        assertEquals(CarrierRecognition.Status.Asking(emptyList()), recognition.status(number, applies = true, country = "CH"))
        // And the spelling still counts beside it.
        assertEquals(number, recognition.request(number, "1234547890-1", applies = true, country = "DE"))
    }

    @Test
    fun sixDigitsAreAPickupCodeNobodyIsAskedAbout() {
        assertTrue(CarrierCatalog.isPickupCode(CarrierCatalog.normalize("204 617")))
        assertFalse(CarrierCatalog.isPickupCode("20461"))
        assertFalse(CarrierCatalog.isPickupCode("2046170"))
        assertFalse(CarrierCatalog.isPickupCode("ZZ4617"))
        assertFalse(CarrierRecognition.applies(catalog.parse("204617"), amazon = false, demo = false))
    }

    @Test
    fun placeholdersAreReadAsTheSharedEngineReadsThemAndNobodyIsAsked() {
        for (number in listOf(
            "123EXAMPLE", "EXAMPLE", "000000", "777777777", "123456789", "9876543210", "1234567899",
            "RR123456785CH", "JJD000000000000000", "ABC123456",
        )) {
            assertTrue(number, CarrierCatalog.isPlaceholderNumber(number))
        }
        for (number in listOf("LX123436785DE", "1Z999AA10123456784", "12345", "204617", "01234564890123", "123456ABCD7")) {
            assertFalse(number, CarrierCatalog.isPlaceholderNumber(number))
        }
        assertTrue(CarrierCatalog.isPlaceholderNumber(CarrierCatalog.normalize("123 example")))
        assertFalse(CarrierRecognition.applies(catalog.parse("123456789"), amazon = false, demo = false))
    }

    @Test
    fun aRefusalIsAskedOnceForACarrierAndANumberTheServerTakes() = runTest {
        assertNull(NumberRefusals.question(carrier = null, trackingNumber = "SYNTH12345", demo = false))
        assertNull(NumberRefusals.question(carrier = CarrierId.Unknown, trackingNumber = "SYNTH12345", demo = false))
        assertNull(NumberRefusals.question(carrier = CarrierId.NzCouriers, trackingNumber = "SYNTH12345", demo = true))
        assertNull(NumberRefusals.question(carrier = CarrierId.NzCouriers, trackingNumber = "SYN", demo = false))
        assertNull(NumberRefusals.question(carrier = CarrierId.NzCouriers, trackingNumber = "SYNTH-12345", demo = false))
        val question = NumberRefusals.question(carrier = CarrierId.NzCouriers, trackingNumber = "SYNTHREFUSAL01", demo = false)
        assertNotNull(question)
        assertEquals(NumberRefusalRequest(trackingNumber = "SYNTHREFUSAL01", carrier = CarrierId.NzCouriers), question)

        var asked = 0
        val refuses = NumberRefusals.refuses(question!!) { asked += 1; true }
        assertTrue(refuses)
        val again = NumberRefusals.refuses(question) { asked += 1; false }
        assertTrue(again)
        assertEquals(1, asked)
        // Nothing is refused when the server cannot answer, and the next sight asks again.
        val other = NumberRefusalRequest(trackingNumber = "SYNTHREFUSAL02", carrier = CarrierId.NzCouriers)
        val failed = NumberRefusals.refuses(other) { throw IOException("Service failed: 503") }
        assertFalse(failed)
        val answered = NumberRefusals.refuses(other) { true }
        assertTrue(answered)
    }

    @Test
    fun recognitionAsksDirectCandidatesForGenericPostalNumbers() {
        val number = "CE123436785FI"
        val input = catalog.parse(number)
        assertEquals(CarrierId.InternationalPost, input.carrier)
        assertEquals(CarrierMatch.Confidence.High, input.confidence)
        val finnish = catalog.recognitionCandidates(number)
        assertEquals(CarrierId.Posti, finnish.firstOrNull())
        assertTrue(finnish.contains(CarrierId.Chronopost))
        val generic = catalog.recognitionCandidates("RA123456785IR")
        assertTrue(generic.contains(CarrierId.Chronopost))
        assertFalse(generic.contains(CarrierId.Posti))
        assertFalse(catalog.recognitionCandidates("CE123456789FI").contains(CarrierId.Posti))
        assertTrue(CarrierRecognition.applies(input, amazon = false, demo = false))
        assertFalse(CarrierRecognition.applies(input, amazon = false, demo = true))
        assertFalse(CarrierRecognition.applies(input, amazon = true, demo = false))

        var recognition = CarrierRecognition(settledNumber = number)
        val asked = listOf(CarrierId.Posti, CarrierId.Chronopost)
        assertEquals(number, recognition.request(number, applies = true))
        assertEquals(CarrierRecognition.Status.Asking(emptyList()), recognition.status(number, applies = true))
        recognition = recognition.copy(
            answer = CarrierDetectionResponse(trackingNumber = number, carrier = CarrierId.InternationalPost, asked = asked),
        )
        assertEquals(CarrierRecognition.Status.NotFound(asked), recognition.status(number, applies = true))
        recognition = recognition.copy(answer = CarrierDetectionResponse(trackingNumber = number, carrier = CarrierId.Posti, asked = asked))
        assertEquals(CarrierRecognition.Status.Recognized(CarrierId.Posti), recognition.status(number, applies = true))
    }

    @Test
    fun recognitionAnswersResolveAChoiceOrSayWhatHappened() {
        val number = "12345678901"
        val asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe)
        var recognition = CarrierRecognition(settledNumber = number)

        recognition = recognition.copy(answer = CarrierDetectionResponse(trackingNumber = number, carrier = CarrierId.GlsCh, asked = asked))
        assertEquals(CarrierRecognition.Status.Recognized(CarrierId.GlsCh), recognition.status(number, applies = true))
        assertEquals(CarrierRecognition.Status.Idle, recognition.status(number, applies = false))
        // One answer per settled number: returning to it shows the answer without asking again.
        assertNull(recognition.request(number, applies = true))
        // An answer for another number never leaks into the current one.
        assertEquals(CarrierRecognition.Status.Idle, recognition.status("12345678902", applies = true))
        // The recognized carrier brings its required postcode, which then gates Add.
        val postcode = catalog.requirements(CarrierId.GlsCh, trackingNumber = number).first()
        assertEquals(CarrierRequirement.Field.DpdPostcode, postcode.field)
        assertFalse(postcode.isOptional)

        recognition = recognition.copy(
            answer = CarrierDetectionResponse(
                trackingNumber = "06080000000002", carrier = CarrierId.Unknown, recognized = listOf(CarrierId.Dpd, CarrierId.HermesDe),
            ),
        )
        assertEquals(
            CarrierRecognition.Status.Several(listOf(CarrierId.Dpd, CarrierId.HermesDe)),
            recognition.status("06080000000002", applies = true),
        )
        assertEquals(CarrierRecognition.Status.Asking(emptyList()), recognition.status(number, applies = true))

        // Every carrier said no, and every carrier failing, are told apart; one failing is still a no.
        recognition = recognition.copy(answer = CarrierDetectionResponse(trackingNumber = number, carrier = CarrierId.Unknown, asked = asked))
        assertEquals(CarrierRecognition.Status.NotFound(asked), recognition.status(number, applies = true))
        recognition = recognition.copy(
            answer = CarrierDetectionResponse(
                trackingNumber = number, carrier = CarrierId.Unknown, asked = asked, unanswered = listOf(CarrierId.GlsDe),
            ),
        )
        assertEquals(CarrierRecognition.Status.NotFound(asked), recognition.status(number, applies = true))
        recognition = recognition.copy(
            answer = CarrierDetectionResponse(trackingNumber = number, carrier = CarrierId.Unknown, asked = asked, unanswered = asked),
        )
        assertEquals(CarrierRecognition.Status.Failed(asked), recognition.status(number, applies = true))
        // Tracking services that answered give the status, whatever the carriers said.
        recognition = recognition.copy(
            answer = CarrierDetectionResponse(
                trackingNumber = number, carrier = CarrierId.Unknown, asked = asked,
                providers = listOf(
                    TrackingProviderCheck(provider = "Ship24", outcome = TrackingProviderCheckOutcome.NoHistory),
                    TrackingProviderCheck(provider = "17TRACK", outcome = TrackingProviderCheckOutcome.Unavailable),
                ),
            ),
        )
        assertEquals(CarrierRecognition.Status.NotFound(asked, services = true), recognition.status(number, applies = true))
        recognition = recognition.copy(
            answer = CarrierDetectionResponse(
                trackingNumber = number, carrier = CarrierId.Unknown, asked = asked, unanswered = listOf(CarrierId.GlsDe),
                providers = listOf(TrackingProviderCheck(provider = "Ship24", outcome = TrackingProviderCheckOutcome.Unavailable)),
            ),
        )
        assertEquals(CarrierRecognition.Status.Failed(asked, services = true), recognition.status(number, applies = true))
        // A server that asked nobody leaves the number to routing.
        recognition = recognition.copy(
            answer = CarrierDetectionResponse(trackingNumber = number, carrier = CarrierId.Unknown, recognized = listOf(CarrierId.GlsDe)),
        )
        assertEquals(CarrierRecognition.Status.Unasked, recognition.status(number, applies = true))
    }

    @Test
    fun aRecognitionRequestFailureHasNoCarrierAttemptsAndDoesNotLoop() {
        val number = "12345678901"
        var recognition = CarrierRecognition(settledNumber = number)
        assertEquals(number, recognition.request(number, applies = true))

        recognition = recognition.copy(failedNumber = number)

        assertNull(recognition.answer)
        assertNull(recognition.request(number, applies = true))
        assertEquals(CarrierRecognition.Status.Failed(emptyList()), recognition.status(number, applies = true))
        assertEquals(CarrierRecognition.Status.Idle, recognition.status(number, applies = false))
        // Settling another number still starts a new check.
        val nextNumber = "12345678902"
        recognition = recognition.copy(settledNumber = nextNumber)
        assertEquals(nextNumber, recognition.request(nextNumber, applies = true))
        assertEquals(CarrierRecognition.Status.Asking(emptyList()), recognition.status(nextNumber, applies = true))
    }

    @Test
    fun recognitionReportsOnlyTheCarriersInTheServerAnswer() {
        val number = "12345678901"
        val serverAsked = listOf(CarrierId.GlsDe, CarrierId.Postlogistics)
        var recognition = CarrierRecognition(settledNumber = number)
        assertNotEquals(catalog.discoveryCandidates(number), serverAsked)

        recognition = recognition.copy(answer = CarrierDetectionResponse(trackingNumber = number, carrier = CarrierId.Unknown, asked = serverAsked))
        assertEquals(CarrierRecognition.Status.NotFound(serverAsked), recognition.status(number, applies = true))

        recognition = recognition.copy(
            answer = CarrierDetectionResponse(
                trackingNumber = number, carrier = CarrierId.Unknown, asked = serverAsked, unanswered = serverAsked,
            ),
        )
        assertEquals(CarrierRecognition.Status.Failed(serverAsked), recognition.status(number, applies = true))
    }

    @Test
    fun carrierPickerSearchesNamesOtherNamesAndCountries() {
        // Results are found by carrier, not position: new carriers keep sorting among them.
        fun search(query: String, language: AppLanguage = AppLanguage.En, preferred: Set<CarrierId> = emptySet()) =
            CarrierPickerSearch.search(query, catalog = catalog, language = language, preferred = preferred)
        fun result(query: String, carrier: CarrierId): CarrierPickerSearch.Result? = search(query).firstOrNull { it.carrier == carrier }
        fun found(query: String, language: AppLanguage = AppLanguage.En): Set<CarrierId> =
            search(query, language = language).map { it.carrier }.toSet()
        // Every name that starts with the query comes before the rest.
        fun starting(query: String): Set<CarrierId> {
            val results = search(query)
            val count = results.takeWhile { it.highlight?.first == 0 }.size
            assertFalse(query, results.drop(count).any { it.highlight?.first == 0 })
            return results.take(count).map { it.carrier }.toSet()
        }
        assertTrue(starting("dpd").containsAll(listOf(CarrierId.DpdFr, CarrierId.DpdDe)))
        // Case, accents and punctuation are ignored; a name equal to the query sorts before longer ones.
        assertEquals(CarrierId.ColisPrive, search("colis prive").firstOrNull()?.carrier)
        assertEquals(CarrierId.FourPx, search("4px").firstOrNull()?.carrier)
        for (carrier in listOf(CarrierId.JAndTCargo, CarrierId.JAndT)) {
            assertNotNull(carrier.rawValue, result("jt", carrier))
            assertNull(carrier.rawValue, result("jt", carrier)?.alias)
        }
        val hugger = result("hugger", CarrierId.SwissPostCargo)
        assertEquals("Hugger", hugger?.alias)
        assertNull(hugger?.highlight)
        assertEquals("Die Post", result("die post", CarrierId.SwissPost)?.alias)
        assertEquals("Hermes UK", result("hermes uk", CarrierId.EvriUk)?.alias)
        // The match is marked at the start of the name or of a later word, which ranks after.
        assertTrue(starting("colis").containsAll(listOf(CarrierId.ColisPrive, CarrierId.Colisweb)))
        assertEquals(0 until 5, result("colis", CarrierId.Colisweb)?.highlight)
        assertEquals(11 until 16, result("colis", CarrierId.LaPoste)?.highlight)
        assertEquals(7 until 12, result("colis", CarrierId.RelaisColis)?.highlight)
        assertTrue(found("italy").containsAll(listOf(CarrierId.Brt, CarrierId.PosteItaliane, CarrierId.Inpost)))
        // Countries are searched in the reader's language and in English.
        assertTrue(found("italien").intersect(setOf(CarrierId.Brt, CarrierId.PosteItaliane)).isEmpty())
        assertTrue(found("italien", language = AppLanguage.De).containsAll(listOf(CarrierId.Brt, CarrierId.PosteItaliane)))
        assertNotEquals(CarrierId.GlsCh, search("gls").firstOrNull()?.carrier)
        assertEquals(CarrierId.GlsCh, search("gls", preferred = setOf(CarrierId.GlsCh)).firstOrNull()?.carrier)
        assertEquals(emptyList<CarrierPickerSearch.Result>(), search("zzqx"))
        // The address of a tracking page or of a site finds the carriers it belongs to.
        assertEquals(true, search("https://www.inpost.pl/sledzenie-przesylek?number=000000000000000000000001").firstOrNull()?.carrier?.rawValue?.startsWith("inpost"))
        assertTrue(CarrierId.Seur in found("seur.com"))
        assertTrue(CarrierId.Seur in found("HTTPS://WWW.SEUR.COM/"))
        assertTrue(CarrierId.DpdDe in found("dpd.de"))
        assertFalse(CarrierId.Dhl in found("dpd.de"))
        assertEquals(emptyList<CarrierPickerSearch.Result>(), search("shop.example.test/orders/1"))
        assertFalse("A name with a dot is still a name", search("st. ").isEmpty())
    }

    @Test
    fun fittingCarriersOfTheReadersCountryComeFirst() {
        val fits = listOf(
            CarrierId.Fedex, CarrierId.DpdFr, CarrierId.JapanPost, CarrierId.Dhl, CarrierId.Yamato, CarrierId.Sto, CarrierId.Sagawa,
        )
        assertEquals(
            listOf(CarrierId.JapanPost, CarrierId.Yamato, CarrierId.Sagawa, CarrierId.Fedex, CarrierId.DpdFr, CarrierId.Dhl, CarrierId.Sto),
            CarrierPickerSearch.inReaderCountryFirst(fits, country = "JP", catalog = catalog),
        )
        assertEquals(fits, CarrierPickerSearch.inReaderCountryFirst(fits, country = null, catalog = catalog))
        // Carriers based in the country, then those that also serve it.
        assertEquals(
            listOf(CarrierId.Bpost, CarrierId.MondialRelay, CarrierId.DpdFr),
            CarrierPickerSearch.inReaderCountryFirst(
                listOf(CarrierId.DpdFr, CarrierId.MondialRelay, CarrierId.Bpost), country = "BE", catalog = catalog,
            ),
        )
    }

    @Test
    fun carrierPickerSectionsAndLines() {
        val sections = CarrierPickerSearch.letterSections(catalog = catalog, language = AppLanguage.En)
        assertEquals(catalog.selectableCarriers.size, sections.flatMap { it.carriers }.size)
        assertEquals("A", sections.firstOrNull()?.letter)
        assertEquals("#", sections.lastOrNull()?.letter)
        val numbered = listOf(CarrierId.FourPx, CarrierId.FivePost, CarrierId.SeventeenFeia, CarrierId.NinetyNineMinutos)
        assertEquals(numbered, sections.lastOrNull()?.carriers?.filter { it in numbered })
        val name = { code: String -> TrackingLocation.countryName(code, language = AppLanguage.En) }
        assertEquals("Switzerland · Liechtenstein", CarrierPickerSearch.countryLine(listOf("CH", "LI"), name = name))
        assertEquals("France · Belgium +3", CarrierPickerSearch.countryLine(listOf("FR", "BE", "ES", "LU", "PT"), name = name))
        assertEquals("", CarrierPickerSearch.countryLine(catalog.info(CarrierId.AmazonLogistics).countries ?: emptyList(), name = name))
        assertEquals("", CarrierPickerSearch.countryLine(emptyList(), name = name))
        val parcels = listOf(
            "dpd" to "2026-09-01", "swiss-post" to "2026-09-03", "unknown" to "2026-09-04",
            "dpd" to "2026-09-02", "planzer" to "2026-08-01", "ups" to "2026-07-01",
        ).map { (carrier, day) -> parcel("TEST", "", CarrierId(carrier), "${day}T00:00:00Z") }
        assertEquals(
            listOf(CarrierId.SwissPost, CarrierId.Dpd, CarrierId.Planzer),
            CarrierPickerSearch.usedCarriers(parcels, catalog = catalog),
        )
    }

    @Test
    fun carrierPickerRowsReadTheirQueryHighlightAndLines() {
        assertEquals("dpd", CarrierPickerSearch.trimmedQuery(" \n dpd\u2003\t"))
        assertEquals("", CarrierPickerSearch.trimmedQuery("\u00A0 \n"))
        // The highlight counts characters: one drawn of several code units covers them all, and one past the name none.
        assertEquals(7 until 12, CarrierPickerSearch.highlightedRange("Relais Colis", 7 until 12))
        assertEquals(3 until 8, CarrierPickerSearch.highlightedRange("\uD83D\uDCE6 Colis", 2 until 7))
        assertNull(CarrierPickerSearch.highlightedRange("Colis", 3 until 6))
        assertNull(CarrierPickerSearch.highlightedRange("Colis", null))
        val localizer = Localizer(AppLanguage.En)
        val swissPost = catalog.info(CarrierId.SwissPost, AppLanguage.En)
        assertEquals("Also called Die Post", CarrierPickerSearch.subtitle(swissPost, "Die Post", localizer))
        val lines = CarrierPickerSearch.countryLine(swissPost.countries ?: emptyList()) { TrackingLocation.countryName(it, AppLanguage.En) }
        assertEquals(lines, CarrierPickerSearch.subtitle(swissPost, null, localizer))
        assertEquals("Switzerland, Fits this number", CarrierPickerSearch.accessibilityValue("Switzerland", "Fits this number"))
        assertEquals("Fits this number", CarrierPickerSearch.accessibilityValue("", "Fits this number"))
        assertEquals("Switzerland", CarrierPickerSearch.accessibilityValue("Switzerland", null))
        assertEquals("", CarrierPickerSearch.accessibilityValue("", ""))
    }

    @Test
    fun recognisesDutchPostAndExplainsGenericPostalTracking() {
        val detected = catalog.detect("LX999999987NL")
        assertEquals(CarrierId.SpringGDS, detected.carrier)
        assertEquals(CarrierMatch.Confidence.High, detected.confidence)
        assertEquals(listOf(CarrierId.SpringGDS), detected.candidates)
        assertEquals(CarrierId.SpringGDS, catalog.detect("lx 999.999-987 nl").carrier)
        assertEquals(CarrierId.Unknown, catalog.detect("LX123456789NL").carrier)
        assertEquals(CarrierId.InternationalPost, catalog.detect("RA123456785IR").carrier)
        assertTrue(catalog.tracksAutomatically(CarrierId.SpringGDS))
        assertEquals("PostNL", catalog.info(CarrierId.SpringGDS).displayName)
        assertEquals("add.autoSync", catalog.trackingHintKey(CarrierId.InternationalPost))
        assertEquals("add.autoSync", catalog.trackingHintKey(CarrierId.Unknown))
        assertEquals("add.autoSync", catalog.trackingHintKey(CarrierId.Dhl))
        for (input in listOf(
            "https://postnl.post/track?barcodes=LX999999987NL",
            "https://mailingtechnology.com/tracking/?tn=LX999999987NL",
            "https://postnl.post/details/LX999999987NL",
            "https://postnl.post/tracktrace?B=LX999999987NL",
            "Your Myprotein shipment: LX999999987NL",
        )) {
            assertEquals(CarrierId.SpringGDS, catalog.parse(input).carrier)
            assertEquals("LX999999987NL", catalog.parse(input).trackingNumber)
        }
    }

    @Test
    fun postNLTrackingLinkRepairsObsoleteSavedRoute() {
        var parcel = parcel("LX999999987NL", "Postal shipment", CarrierId.SpringGDS, "2026-09-07T13:00:00Z")
        for (savedUrl in listOf(null, "https://postnl.post/details/LX999999987NL")) {
            parcel = parcel.copy(trackingUrl = savedUrl)
            val link = catalog.trackingLinks(parcel, AppLanguage.En).first()
            assertEquals("PostNL", link.name)
            assertEquals("https://postnl.post/track?barcodes=LX999999987NL", link.url)
        }
        parcel = parcel.copy(trackingUrl = "https://mailingtechnology.com/tracking/?tn=LX999999987NL")
        assertEquals(parcel.trackingUrl, catalog.trackingLinks(parcel, AppLanguage.En).first().url)
    }

    @Test
    fun recognisesDHLGermanPostalNumbersAndLinks() {
        for (number in listOf("LF999999987DE", "LX999999987DE", "CY999999987DE")) {
            val result = catalog.detect(number)
            assertEquals(CarrierId.Dhl, result.carrier)
            assertEquals(CarrierMatch.Confidence.High, result.confidence)
            assertEquals(listOf(CarrierId.Dhl), result.candidates)
        }
        assertEquals(CarrierId.Dhl, catalog.detect("lf 999.999-987 de").carrier)
        assertEquals(CarrierId.Unknown, catalog.detect("LF123456789DE").carrier)
        assertNotEquals(CarrierId.Dhl, catalog.detect("LF999999987US").carrier)
        assertTrue(catalog.tracksAutomatically(CarrierId.Dhl))
        for (input in listOf(
            "https://www.dhl.de/en/privatkunden/dhl-sendungsverfolgung.html?piececode=LF999999987DE",
            "https://nolp.dhl.de/nextt-online-public/en/search?piececode=LF999999987DE",
            "https://www.deutschepost.de/de/s/sendungsverfolgung.html?piececode=LF999999987DE",
            "Your shipment: LF999999987DE",
        )) {
            assertEquals(CarrierId.Dhl, catalog.parse(input).carrier)
            assertEquals("LF999999987DE", catalog.parse(input).trackingNumber)
        }
        val numeric = catalog.parse("https://www.dhl.de/int-verfolgen/?piececode=1234567890")
        assertEquals(CarrierId.Dhl, numeric.carrier)
        assertEquals(TrackingInputMatch.Source.Link, numeric.source)
    }

    @Test
    fun amazonLogisticsRequiresAnAccountEvenWithACarrierOverride() {
        assertEquals(CarrierId.AmazonLogistics, catalog.parse("Your parcel: FR3000000001").carrier)
        assertTrue(catalog.requiresAmazonAccount(CarrierId.Unknown, trackingNumber = "fr 3000-000001"))
        assertTrue(catalog.requiresAmazonAccount(CarrierId.Ups, trackingNumber = "FR3000000001"))
        assertTrue(catalog.requiresAmazonAccount(CarrierId.AmazonLogistics))
        assertFalse(catalog.requiresAmazonAccount(CarrierId.Ups, trackingNumber = "1Z999AA10123456784"))
        assertFalse(catalog.tracksAutomatically(CarrierId.AmazonLogistics))
        assertEquals("add.amazonAccount", catalog.trackingHintKey(CarrierId.AmazonLogistics))
        assertEquals("https://www.amazon.com/gp/your-account/order-history", catalog.info(CarrierId.AmazonLogistics).trackingUrlTemplate)
    }

    @Test
    fun amazonLogisticsReplacesSavedFallbackLinks() {
        var parcel = parcel("FR3000000001", "Example", CarrierId.Unknown, "2026-09-10T12:00:00Z", syncStatus = SyncStatus.Error)
        parcel = parcel.copy(carrierData = CarrierData(trackingProvider = "17TRACK"))
        parcel = parcel.copy(trackingUrl = "https://track.amazon.fr/tracking/FR3000000001")
        assertEquals(CarrierId.AmazonLogistics, parcel.activeTrackingCarrier)
        val link = catalog.trackingLinks(parcel, AppLanguage.Fr).first()
        assertEquals("Amazon Logistics", link.name)
        assertEquals("https://www.amazon.fr/gp/your-account/order-history", link.url)
    }

    @Test
    fun amazonOrdersOpenTheBuyersStore() {
        assertEquals("www.amazon.de", host(CarrierCatalog.amazonOrdersUrl("CH9999999980")))
        assertEquals("www.amazon.de", host(CarrierCatalog.amazonOrdersUrl("ch 999-9999980", country = "CA")))
        assertEquals("www.amazon.co.uk", host(CarrierCatalog.amazonOrdersUrl("IS0000000001")))
        assertEquals("www.amazon.com", host(CarrierCatalog.amazonOrdersUrl("SK0000000001")))
        assertEquals("www.amazon.ca", host(CarrierCatalog.amazonOrdersUrl("TBA999999999980", country = " ca ")))
        assertEquals("www.amazon.com", host(CarrierCatalog.amazonOrdersUrl("TBA999999999980", country = "FR")))
        assertEquals("www.amazon.com.mx", host(CarrierCatalog.amazonOrdersUrl("TBM000000000001", country = "CA")))
        // Synthetic numbers in the shape of Amazon Brazil's and Amazon Australia's 9-digit ones.
        assertEquals("www.amazon.com.br", host(CarrierCatalog.amazonOrdersUrl("tbr 999999980", country = "US")))
        assertEquals("www.amazon.com.au", host(CarrierCatalog.amazonOrdersUrl("TBAU999999980", country = "CA")))
        assertEquals("www.amazon.de", host(CarrierCatalog.amazonOrdersUrl("", country = "CH")))
        assertEquals("www.amazon.ca", host(CarrierCatalog.amazonOrdersUrl("", country = "CA")))
        assertEquals("www.amazon.com.au", host(CarrierCatalog.amazonOrdersUrl("", country = "AU")))
        assertEquals("www.amazon.com.br", host(CarrierCatalog.amazonOrdersUrl("", country = "BR")))
        var parcel = parcel("TBA999999999980", "Example", CarrierId.AmazonLogistics, "2026-09-10T12:00:00Z")
        parcel = parcel.copy(carrierData = CarrierData(destinationCountry = "CA"))
        val link = catalog.trackingLinks(parcel, AppLanguage.En).first()
        assertEquals("www.amazon.ca", host(link.url))
    }

    @Test
    fun amazonGuideOpensInTheLanguageTheGuidesAreReadIn() {
        val base = "https://peektracker.com"
        assertEquals("https://peektracker.com/guides/amazon-orders", CarrierCatalog.amazonGuideUrl(base, AppLanguage.En))
        assertEquals("https://peektracker.com/fr/guides/amazon-orders", CarrierCatalog.amazonGuideUrl(base, AppLanguage.Fr))
        assertEquals("https://peektracker.com/pt/guides/amazon-orders", CarrierCatalog.amazonGuideUrl(base, AppLanguage.PtBr))
        assertEquals("https://peektracker.com/guides/amazon-orders", CarrierCatalog.amazonGuideUrl(base, AppLanguage.Ru))
        assertEquals("https://peektracker.com/de/guides/add-parcels-by-email", CarrierCatalog.guideUrl("add-parcels-by-email", base, AppLanguage.De))
        assertEquals("https://peektracker.com/guides/add-parcels-by-email", CarrierCatalog.guideUrl("add-parcels-by-email", "$base/", AppLanguage.En))
    }

    @Test
    fun detectsInternationalAmazonAndKeepsConfirmedShippingDistinct() {
        for (prefix in listOf("FR", "DE", "BE", "UK", "IT", "ES", "NL", "AT", "IE", "PL", "SE", "PT", "CH")) {
            val number = "${prefix}0000000001"
            assertEquals(CarrierId.AmazonLogistics, catalog.parse(number).carrier)
            assertEquals(CarrierId.AmazonLogistics, catalog.parse("Your parcel: $number").carrier)
            assertTrue(catalog.requiresAmazonAccount(CarrierId.Unknown, trackingNumber = number))
            assertFalse(catalog.requiresAmazonAccount(CarrierId.AmazonShipping, trackingNumber = number))
        }
        assertEquals(CarrierId.AmazonLogistics, catalog.parse("TBA999999999980").carrier)
        assertFalse(catalog.isAmazonTrackingNumber("ZZ9999999980"))
        assertFalse(catalog.isAmazonTrackingNumber("TBA00000000001"))
        assertTrue(catalog.tracksAutomatically(CarrierId.AmazonShipping))
        assertEquals("www.amazon.com.be", host(CarrierCatalog.amazonOrdersUrl("BE9999999980")))
        assertEquals("www.amazon.co.uk", host(CarrierCatalog.amazonOrdersUrl("UK9999999980")))
        assertEquals("track.amazon.it", host(CarrierCatalog.amazonShippingUrl("IT9999999980")))
        assertEquals("track.amazon.com", host(CarrierCatalog.amazonShippingUrl("TBA999999999980")))
        assertEquals("www.amazon.com", host(CarrierCatalog.amazonOrdersUrl("TBA999999999980")))
        assertEquals("www.amazon.ca", host(CarrierCatalog.amazonOrdersUrl("tbc 000000000001")))
        assertEquals("www.amazon.com.mx", host(CarrierCatalog.amazonOrdersUrl("TBM000000000001")))
        assertEquals("track.amazon.com", host(CarrierCatalog.amazonShippingUrl("TBC000000000001")))
        val parcel = parcel("UK9999999980", "Example", CarrierId.AmazonShipping, "2026-09-10T12:00:00Z")
        assertEquals(CarrierId.AmazonShipping, parcel.activeTrackingCarrier)
        assertEquals("track.amazon.co.uk", host(catalog.trackingLinks(parcel, AppLanguage.En).firstOrNull()?.url))
    }

    @Test
    fun parsesKnownCarrierLink() {
        val parsed = catalog.parse("Track it: https://www.ups.com/track?tracknum=1Z999AA10123456784")
        assertEquals("1Z999AA10123456784", parsed.trackingNumber)
        assertEquals(CarrierId.Ups, parsed.carrier)
        assertEquals(TrackingInputMatch.Source.Link, parsed.source)
    }

    @Test
    fun takesALettersOnlyNumberOnlyWhenACarrierClaimsItsShape() {
        // Letters alone are a number in a shape a carrier's rule claims, as six are for a GLS Track ID.
        for (input in listOf("ABCDEF", " abcdef ")) {
            assertEquals(input, TrackingInputMatch.Source.Number, catalog.parse(input).source)
        }
        // A word no carrier uses stays a word, whatever a general rule makes of its length.
        for (input in listOf("ABCDE", "BONJOUR", "DELIVERED", "CONFIRMATION", "ABC DEF", "ABC-DEF", "AB.CD.EF")) {
            assertEquals(input, TrackingInputMatch.Source.None, catalog.parse(input).source)
        }
        // A word that follows a label in a message stays a word.
        assertEquals(TrackingInputMatch.Source.None, catalog.parse("Tracking number: pending").source)
        assertEquals(TrackingInputMatch.Source.None, catalog.parse("Your shipment arrives Monday").source)
    }

    @Test
    fun readsTheNumberALabelIntroduces() {
        for (text in listOf(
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
        )) {
            val parsed = catalog.parse(text)
            assertEquals(text, "12345678901", parsed.trackingNumber)
            assertEquals(text, TrackingInputMatch.Source.Text, parsed.source)
        }
        // A label word attached to the number stays with it, and no word is taken for a number.
        assertEquals("NO123456789", catalog.parse("Tracking NO123456789").trackingNumber)
        assertEquals("notable1234", catalog.parse("tracking notable1234").trackingNumber)
        assertEquals(TrackingInputMatch.Source.None, catalog.parse("Shipment tracking: delayed").source)
    }

    @Test
    fun readsAWaybillAndNoAmazonNumberAfterALabelWord() {
        for (text in listOf(
            "Your DHL waybill 1234567890 is ready",
            "Waybill No. 1234567890 has shipped",
            "AWB No. 1234567890",
            "Tracking No. 1234567890",
            "TRACKING NO. 1234567890",
            "Your parcel No. 1234567890 has shipped",
        )) {
            val parsed = catalog.parse(text)
            assertEquals(text, "1234567890", parsed.trackingNumber)
            assertEquals(text, TrackingInputMatch.Source.Text, parsed.source)
            assertNotEquals(text, "amazon-logistics", parsed.carrier.rawValue)
        }
    }

    @Test
    fun leavesALabelWordOutOfAShortEntry() {
        for ((text, number) in listOf(
            "Abholcode 123456" to "123456",
            "Abholcode: 123456" to "123456",
            "Pickup code 123456" to "123456",
            "Sendungsnummer 0034 0434 1234 5678" to "0034 0434 1234 5678",
            "Nr. 12345678" to "12345678",
            "Numéro 12345678" to "12345678",
            "N° de suivi 12345678" to "12345678",
            "N°12345678" to "12345678",
            "Numéro de suivi : 12345678" to "12345678",
            "numéro de colis 12345678" to "12345678",
            "Suivi: 12345678" to "12345678",
            "Trackingnummer: 12345678" to "12345678",
            "Nº de seguimiento: 12345678" to "12345678",
            "número de envío 12345678" to "12345678",
            "numero di tracciamento 12345678" to "12345678",
            "n.º de rastreio 12345678" to "12345678",
            "Numer przesyłki 12345678" to "12345678",
            "Número de rastreo: 12345678" to "12345678",
            "Número de guía 12345678" to "12345678",
            "Guía: 12345678" to "12345678",
            "WAYBILL 1234567890" to "1234567890",
            "WAYBILL1234567890" to "1234567890",
            "Tracking1234567890" to "1234567890",
        )) {
            val parsed = catalog.parse(text)
            assertEquals(text, number, parsed.trackingNumber)
            assertEquals(text, TrackingInputMatch.Source.Text, parsed.source)
        }
        // No other number a label names is taken for the tracking number.
        for (text in listOf("numéro de commande 12345678", "número de pedido 12345678", "suivi 5555666677 ou 7777888899")) {
            assertEquals(text, "", catalog.parse(text).trackingNumber)
            assertEquals(text, TrackingInputMatch.Source.None, catalog.parse(text).source)
        }
        // Letters a carrier prints apart from its digits stay on the number.
        for (text in listOf("QZX 123456", "ABCD 1234567", "LP 00123456789012", "1111 2222 3333 4444", "1Z 999 AA1 01 2345 6784", "abholcode123456", "AWB1234567890")) {
            val parsed = catalog.parse(text)
            assertEquals(text, text, parsed.trackingNumber)
            assertEquals(text, TrackingInputMatch.Source.Number, parsed.source)
        }
    }

    /** The words typed after a number are no part of it, and a carrier they name is read, as in the scraper. */
    @Test
    fun leavesTheWordsTypedAfterANumberOutOfIt() {
        // Synthetic: twelve digits several carriers' shapes fit, DHL's among them.
        val number = "384756102938"
        val alone = catalog.parse(number)
        assertEquals(CarrierId.Unknown, alone.carrier)
        for (label in listOf("", "Tracking number: ", "Sendungsnummer ", "Numer przesyłki: ")) {
            for (words in listOf("from DHL", "with DHL", "von DHL", "bei DHL", "od DHL", "van DHL", "from DHL and on its way", "DHL")) {
                val parsed = catalog.parse("$label$number $words")
                assertEquals("$label… $words", number, parsed.trackingNumber)
                assertEquals("$label… $words", CarrierId.Dhl, parsed.carrier)
                assertEquals("$label… $words", TrackingInputMatch.Source.Text, parsed.source)
            }
            for (words in listOf("and more", "on its way", "is here", "for you", "ist da", "via UPS")) {
                val parsed = catalog.parse("$label$number $words")
                assertEquals("$label… $words", number, parsed.trackingNumber)
                assertEquals("$label… $words", alone.candidates, parsed.candidates)
            }
        }
        assertEquals(number, catalog.parse("Tracking number: $number has shipped").trackingNumber)
        // The groups a number is printed in stay, the letters that close it included.
        for ((text, whole) in listOf(
            "Tracking number: RR 123 456 785 FR from La Poste" to "RR 123 456 785 FR",
            "1Z 999 AA1 01 2345 6784 from UPS" to "1Z 999 AA1 01 2345 6784",
            "0034 0434 1234 5678 and more" to "0034 0434 1234 5678",
            "1234 5678 90 AB" to "1234 5678 90 AB",
            "1234 5678 ABC DEF" to "1234 5678 ABC DEF",
        )) {
            assertEquals(text, whole, catalog.parse(text).trackingNumber)
        }
        // A carrier's name beside its number, apart or glued.
        for (text in listOf("DPD 01234567890128", "01234567890128 DPD", "01234567890128DPD", "DPD01234567890128")) {
            assertEquals(text, "01234567890128", catalog.parse(text).trackingNumber)
            assertEquals(text, CarrierId.DpdDe, catalog.parse(text).carrier)
        }
    }

    @Test
    fun readsNoSingleNumberFromTwoJoinedByAWord() {
        for (word in listOf("or", "oder", "ou", "o", "of", "lub", "OR")) {
            val text = "5555666677 $word 7777888899"
            assertEquals(text, "", catalog.parse(text).trackingNumber)
            assertEquals(text, TrackingInputMatch.Source.None, catalog.parse(text).source)
        }
    }

    @Test
    fun parsesGeodisHashLinkAndExposesFrenchCarriersInThePicker() {
        val parsed = catalog.parse("https://espace-client.geodis.com/services/destinataires/#/fr/suivi/1G123GEODIS0")
        assertEquals("1G123GEODIS0", parsed.trackingNumber)
        assertEquals(CarrierId.Geodis, parsed.carrier)
        assertEquals(TrackingInputMatch.Source.Link, parsed.source)
        for (carrier in listOf(
            CarrierId.DpdFr, CarrierId.MondialRelay, CarrierId.RelaisColis,
            CarrierId.LaPoste, CarrierId.Chronopost, CarrierId.GlsFr, CarrierId.ColisPrive, CarrierId.Geodis,
            CarrierId.SwissPostCargo, CarrierId.GlsCh, CarrierId.Colisweb, CarrierId.CChezVous,
            CarrierId.Heppner, CarrierId.Ciblex, CarrierId.Paack,
        )) {
            assertTrue(carrier.rawValue, catalog.selectableCarriers.contains(carrier))
            assertTrue(carrier.rawValue, catalog.tracksAutomatically(carrier))
        }
        assertTrue(catalog.selectableCarriers.contains(CarrierId.Asendia))
        for (carrier in listOf(CarrierId.Asendia, CarrierId.Fedex, CarrierId.Shipup)) {
            assertTrue(carrier.rawValue, catalog.tracksAutomatically(carrier))
        }
    }

    private fun postcodeRequirement(carrier: CarrierId, number: String): CarrierRequirement {
        val requirement = catalog.requirements(carrier, trackingNumber = number).firstOrNull { it.field == CarrierRequirement.Field.DpdPostcode }
        assertNotNull(requirement)
        return requirement!!
    }

    @Test
    fun countrySpecificPostcodeRequirementsNormalizeAndValidate() {
        val glsGermany = postcodeRequirement(CarrierId.GlsDe, "123456789018")
        // GLS Germany delivers abroad too: any country's postcode.
        assertTrue(glsGermany.takesAnyPostcode)
        assertTrue(glsGermany.accepts("8000"))
        assertTrue(glsGermany.accepts("01067"))
        assertTrue(glsGermany.accepts("SW1A 1AA"))
        assertFalse(glsGermany.accepts("12"))
        assertFalse(glsGermany.isOptional)
        assertFalse(glsGermany.isSatisfied(""))
        assertEquals("Unknown carrier", catalog.info(CarrierId.Unknown, language = AppLanguage.En).displayName)
        assertEquals("Transporteur inconnu", catalog.info(CarrierId.Unknown, language = AppLanguage.Fr).displayName)
        val dpd = postcodeRequirement(CarrierId.Dpd, "19999999999980")
        // DPD delivers abroad too: any country's postcode, as that country writes it.
        assertNull(dpd.placeholder)
        assertEquals(12, dpd.maxLength)
        assertEquals("SW1A 1AA", dpd.normalizedValue(" sw1a  1aa "))
        assertEquals("SW1A ", dpd.typedValue("sw1a "))
        assertEquals("SW1A ", dpd.typedValue("sw1a  "))
        assertEquals("", dpd.typedValue(" "))
        assertEquals("123456789012", dpd.typedValue("123456789012 "))
        for (postcode in listOf("8000", "75001", "SW1A 1AA", "1012 AB", "00-001", "sw1a 1aa ")) {
            assertTrue(postcode, dpd.accepts(postcode))
        }
        for (postcode in listOf("12", "ABCDE", "75001/2", "75 - 001", "1234567890123")) {
            assertFalse(postcode, dpd.accepts(postcode))
        }
        // DPD tracks without the postcode; one that is typed must still be valid.
        assertTrue(dpd.isOptional)
        assertTrue(dpd.isSatisfied(""))
        assertTrue(dpd.isSatisfied("  "))
        assertTrue(dpd.isSatisfied("8000"))
        assertFalse(dpd.isSatisfied("80"))

        // The example is the device's country, then the carrier's own.
        assertEquals("75001", catalog.postcodeExample(CarrierId.Dpd, requirement = dpd, region = "FR"))
        assertEquals("SW1A 1AA", catalog.postcodeExample(CarrierId.Dpd, requirement = dpd, region = "gb"))
        assertEquals("8000", catalog.postcodeExample(CarrierId.Dpd, requirement = dpd, region = "BR"))
        assertEquals("8000", catalog.postcodeExample(CarrierId.Dpd, requirement = dpd, region = null))
        assertTrue(dpd.startsWithNumberKeys(example = "75001"))
        assertFalse(dpd.startsWithNumberKeys(example = "SW1A 1AA"))
        for (example in CarrierCatalog.postcodeExamples.values) {
            assertTrue(example, dpd.accepts(example))
        }

        // A national network keeps its own shape and example wherever the device is.
        val dpdGermany = postcodeRequirement(CarrierId.DpdDe, "19999999999980")
        assertEquals("10115", catalog.postcodeExample(CarrierId.DpdDe, requirement = dpdGermany, region = "FR"))
        assertEquals("10115", dpdGermany.typedValue("10 115 "))
        assertFalse(dpdGermany.accepts("8000"))
        assertFalse(dpdGermany.startsWithNumberKeys(example = "10115"))

        val mondialRelay = postcodeRequirement(CarrierId.MondialRelay, "76434219")
        // Mondial Relay asks for it on eight-digit shipment numbers only, in any country's form.
        assertTrue(mondialRelay.takesAnyPostcode)
        assertNull(mondialRelay.placeholder)
        assertEquals(12, mondialRelay.maxLength)
        assertEquals("1012 AB", mondialRelay.normalizedValue(" 1012  ab "))
        assertTrue(mondialRelay.accepts("75001"))
        assertTrue(mondialRelay.accepts("8000"))
        assertFalse(mondialRelay.isOptional)
        assertFalse(mondialRelay.isSatisfied(""))
        assertTrue(catalog.requirements(CarrierId.MondialRelay, trackingNumber = "1234567890").isEmpty())

        val gls = postcodeRequirement(CarrierId.GlsCh, "999999999916")
        assertTrue(gls.accepts("8000"))
        assertFalse(gls.accepts("75001"))
        assertFalse(gls.isOptional)
        assertFalse(gls.isSatisfied(""))

        val heppner = postcodeRequirement(CarrierId.Heppner, "99999980")
        assertTrue(heppner.accepts("1201"))
        assertTrue(heppner.accepts("75001"))
        assertFalse(heppner.isOptional)
        assertFalse(heppner.isSatisfied(""))

        val paack = postcodeRequirement(CarrierId.Paack, "PAACK12345")
        assertTrue(paack.accepts("1234-567"))
        assertFalse(paack.accepts("12--345"))
        assertFalse(paack.accepts("ABC"))
        assertEquals("SW1A1AA", paack.normalizedValue("sw1a 1aa"))
    }

    @Test
    fun optionalPostcodeHelpSaysWhatThePostcodeGives() {
        assertEquals("add.requirement.dpdPostcodeOptionalHelp", catalog.optionalPostcodeHelpKey(CarrierId.Dpd))
        // GLS's own tracker shows no scans at all without it.
        assertEquals("add.requirement.glsPostcodeOptionalHelp", catalog.optionalPostcodeHelpKey(CarrierId("gls-at")))
        assertEquals("add.requirement.glsPostcodeOptionalHelp", catalog.optionalPostcodeHelpKey(CarrierId("gls-pl")))
        assertEquals("add.requirement.glsPostcodeOptionalHelp", catalog.optionalPostcodeHelpKey(CarrierId("asendia")))
        for (carrier in listOf("arrow-xl", "paack", "xdp", "dx", "relaytech", "trunkrs", "gebrueder-weiss", "a-tu-hora-express")) {
            assertEquals(carrier, "add.requirement.postcodeOnlyOptionalHelp", catalog.optionalPostcodeHelpKey(CarrierId(carrier)))
        }
        assertEquals("add.requirement.postnlPostcodeOptionalHelp", catalog.optionalPostcodeHelpKey(CarrierId("spring-gds")))
        assertEquals("add.requirement.dhlPostcodeOptionalHelp", catalog.optionalPostcodeHelpKey(CarrierId.Dhl))
        assertEquals("add.requirement.canparPostcodeOptionalHelp", catalog.optionalPostcodeHelpKey(CarrierId("canpar")))
    }

    @Test
    fun aRememberedPostcodeBringsItsCountryToAFieldThatReadsIt() {
        val mondialRelay = postcodeRequirement(CarrierId.MondialRelay, "76434219")
        val gls = postcodeRequirement(CarrierId.GlsCh, "999999999916")
        val belgian = GivenPostcode(CarrierId.SpringGDS, "1000", "BE")
        // The country it was given from goes with it, the carrier's home included; one given to a carrier that reads the
        // country and kept without it is from a country not known.
        assertEquals(belgian, catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(belgian)))
        assertEquals("FR", catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(GivenPostcode(CarrierId.MondialRelay, "75001", "FR")))?.country)
        assertNull(catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(GivenPostcode(CarrierId.MondialRelay, "75001"))))
        assertEquals("CH", catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(GivenPostcode(CarrierId.GlsCh, "8000")))?.country)
        // The carrier's own still comes first; a country the reader named takes only a postcode from there.
        val french = GivenPostcode(CarrierId.MondialRelay, "75001", "FR")
        assertEquals("75001", catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(belgian, french))?.postcode)
        assertEquals("1000", catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(french, belgian), chosen = "BE")?.postcode)
        assertNull(catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(french, belgian), chosen = "LU"))
        // A field that reads no country takes its own shapes, whatever country the postcode came from, and names none.
        assertEquals(GivenPostcode(CarrierId.SpringGDS, "1000"), catalog.rememberedPostcode(CarrierId.GlsCh, gls, listOf(belgian)))
    }

    @Test
    fun aRememberedPostcodeGivenToACarrierThatTakesAnyCountrysBringsNoCountry() {
        val mondialRelay = postcodeRequirement(CarrierId.MondialRelay, "76434219")
        val postnl = postcodeRequirement(CarrierId.SpringGDS, "3SABCD826405193")
        val dpdGermany = CarrierId("dpd-de")
        // DPD Switzerland, DHL Germany and GLS Germany read the postcode alone, from any country: a French one given them
        // is not Swiss or German.
        for (carrier in listOf(CarrierId.Dpd, CarrierId.Dhl, CarrierId.GlsDe)) {
            val french = listOf(GivenPostcode(carrier, "75001"))
            assertNull(carrier.rawValue, catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, french))
            assertNull(carrier.rawValue, catalog.rememberedPostcode(CarrierId.SpringGDS, postnl, french))
        }
        // DPD Germany takes German postcodes only.
        assertEquals(GivenPostcode(dpdGermany, "10115", "DE"),
            catalog.rememberedPostcode(CarrierId.SpringGDS, postnl, listOf(GivenPostcode(dpdGermany, "10115"))))
        // A country recorded with it still wins.
        assertEquals("FR", catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(GivenPostcode(CarrierId.Dpd, "75001", "FR")))?.country)

        // The rule itself: recorded, else the home of a carrier that reads the country, else the home of one whose field
        // takes only its own countries' postcodes.
        assertEquals("FR", catalog.givenPostcodeCountry(GivenPostcode(CarrierId.Dpd, "75001", "fr")))
        assertEquals("FR", catalog.givenPostcodeCountry(GivenPostcode(CarrierId.MondialRelay, "75001")))
        assertEquals("NL", catalog.givenPostcodeCountry(GivenPostcode(CarrierId.SpringGDS, "1012 AB")))
        assertEquals("DE", catalog.givenPostcodeCountry(GivenPostcode(dpdGermany, "10115")))
        assertEquals("CH", catalog.givenPostcodeCountry(GivenPostcode(CarrierId.GlsCh, "8004")))
        assertNull(catalog.givenPostcodeCountry(GivenPostcode(CarrierId.Dpd, "75001")))
        assertNull(catalog.givenPostcodeCountry(GivenPostcode(CarrierId.Dhl, "75001")))

        // A postcode this phone remembered for a carrier that reads the country, kept without one, was kept before the
        // home country was kept too: it may be another country's (a Spanish "28001" sent to Mondial Relay as Spanish), so
        // its country is not known and it fills no such field, as on the web and the iPhone.
        assertNull(catalog.givenPostcodeCountry(GivenPostcode(CarrierId.MondialRelay, "28001"), homeUnrecorded = false))
        assertNull(catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(GivenPostcode(CarrierId.MondialRelay, "28001"))))
        assertEquals(GivenPostcode(CarrierId.MondialRelay, "75002", "FR"),
            catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(GivenPostcode(CarrierId.MondialRelay, "75002", "FR"))))
        // An account parcel's postcode stored without a country is from its carrier's home.
        val account = parcel("76434219", "", CarrierId.MondialRelay, "2026-10-01T08:00:00Z", dpdPostcode = "75002")
        assertEquals(listOf(GivenPostcode(CarrierId.MondialRelay, "75002", "FR")),
            GivenPostcode.candidates(parcels = listOf(account), remembered = emptyList(), catalog = catalog))
    }

    @Test
    fun thePostcodeSuggestedIsTheNewestThatFitsTheCarriersOwnFirst() {
        fun parcel(carrier: CarrierId, postcode: String?, day: Int) =
            this@CarrierCatalogTests.parcel("TESTPARCEL123", "", carrier, "2026-10-0${day}T08:00:00Z", dpdPostcode = postcode)
        fun given(parcels: List<Parcel>, remembered: List<GivenPostcode> = emptyList()) =
            GivenPostcode.candidates(parcels = parcels, remembered = remembered)
        // Mondial Relay and DPD take any country's postcode; GLS Switzerland, Heppner and DPD Germany their countries'.
        val dpd = postcodeRequirement(CarrierId.Dpd, "19999999999980")
        val mondialRelay = postcodeRequirement(CarrierId.MondialRelay, "76434219")
        val gls = postcodeRequirement(CarrierId.GlsCh, "999999999916")
        val heppner = postcodeRequirement(CarrierId.Heppner, "99999980")
        val dpdGermany = postcodeRequirement(CarrierId.DpdDe, "19999999999980")

        // The carrier's own postcode wins over a newer one given to another carrier.
        val parcels = given(listOf(parcel(CarrierId.MondialRelay, "75002", 1), parcel(CarrierId.GlsCh, "8000", 2), parcel(CarrierId.Dpd, "75001", 3)))
        assertEquals("75002", mondialRelay.suggestedPostcode(CarrierId.MondialRelay, parcels))
        assertEquals("8000", gls.suggestedPostcode(CarrierId.GlsCh, parcels))
        assertEquals("75002", dpd.suggestedPostcode(CarrierId.Dpd, given(listOf(parcel(CarrierId.Dpd, "75001", 1), parcel(CarrierId.Dpd, "75002", 2)))))
        // Otherwise the newest one given to any carrier, as the field takes it.
        assertEquals("75001", heppner.suggestedPostcode(CarrierId.Heppner, parcels))
        assertEquals("75001", mondialRelay.suggestedPostcode(CarrierId.MondialRelay, given(listOf(parcel(CarrierId.Dpd, "75001", 1)))))
        assertEquals("SW1A 1AA", dpd.suggestedPostcode(CarrierId.Dpd, given(listOf(parcel(CarrierId.GlsDe, " sw1a  1aa ", 1)))))

        // One that does not fit is passed over, even the carrier's own.
        assertNull(dpdGermany.suggestedPostcode(CarrierId.DpdDe, given(listOf(parcel(CarrierId.GlsCh, "8000", 1)))))
        assertNull(gls.suggestedPostcode(CarrierId.GlsCh, given(listOf(parcel(CarrierId.MondialRelay, "75001", 1)))))
        assertEquals("8000", gls.suggestedPostcode(CarrierId.GlsCh, given(listOf(parcel(CarrierId.GlsCh, "8000", 1), parcel(CarrierId.GlsCh, "75001", 2)))))
        val abroad = given(listOf(parcel(CarrierId.Dpd, "75001", 1), parcel(CarrierId.Dpd, "8000", 2), parcel(CarrierId.Dpd, "1012 AB", 3)))
        assertEquals("1012 AB", dpd.suggestedPostcode(CarrierId.Dpd, abroad))
        assertEquals("1012 AB", mondialRelay.suggestedPostcode(CarrierId.MondialRelay, abroad))
        assertEquals("8000", gls.suggestedPostcode(CarrierId.GlsCh, abroad))
        assertEquals("75001", dpdGermany.suggestedPostcode(CarrierId.DpdDe, abroad))
        // It must fit as written: "1012 AB" is not "1012", nor "00-001" "00001", nor "75 001" "75001".
        assertNull(gls.suggestedPostcode(CarrierId.GlsCh, given(listOf(parcel(CarrierId.Dpd, "1012 AB", 1)))))
        assertNull(dpdGermany.suggestedPostcode(CarrierId.DpdDe, given(listOf(parcel(CarrierId.MondialRelay, "00-001", 1)))))
        assertNull(heppner.suggestedPostcode(CarrierId.Heppner, given(listOf(parcel(CarrierId.Dpd, "75 001", 1)))))

        assertNull(dpd.suggestedPostcode(CarrierId.Dpd, given(listOf(parcel(CarrierId.Dpd, null, 1)))))
        assertNull(dpd.suggestedPostcode(CarrierId.Dpd, emptyList()))

        // The account's parcels come first, newest first, then what this iPhone remembers, in its order.
        val remembered = listOf(GivenPostcode(carrier = CarrierId.MondialRelay, postcode = "1012 AB"), GivenPostcode(carrier = CarrierId.GlsCh, postcode = "3000"))
        val both = given(listOf(parcel(CarrierId.Dpd, "75001", 1), parcel(CarrierId.GlsCh, "8000", 2), parcel(CarrierId.Dpd, null, 3)), remembered = remembered)
        assertEquals(listOf(GivenPostcode(carrier = CarrierId.GlsCh, postcode = "8000"), GivenPostcode(carrier = CarrierId.Dpd, postcode = "75001")) + remembered, both)
        assertEquals("8000", gls.suggestedPostcode(CarrierId.GlsCh, both))
        assertEquals("8000", heppner.suggestedPostcode(CarrierId.Heppner, both))
        assertEquals("75001", dpdGermany.suggestedPostcode(CarrierId.DpdDe, both))
        assertEquals("The carrier's own, though only remembered", "1012 AB", mondialRelay.suggestedPostcode(CarrierId.MondialRelay, both))
        assertEquals("3000", gls.suggestedPostcode(CarrierId.GlsCh, given(emptyList(), remembered = remembered)))
    }

    @Test
    fun aPostcodeCanBeFromAnotherCountryThanTheCarriersOwn() {
        // PostNL's 3S labels take any country's postcode, Heppner its four countries' shapes, DPD Germany Germany's.
        // DPD takes any country's too, but reads the postcode alone, as Heppner does.
        val postNL = postcodeRequirement(CarrierId.SpringGDS, "3SABCD1234567")
        val heppner = postcodeRequirement(CarrierId.Heppner, "99999980")
        val dpdGermany = postcodeRequirement(CarrierId.DpdDe, "19999999999980")
        val dpd = postcodeRequirement(CarrierId.Dpd, "06080000000001")
        assertEquals("NL", catalog.homeCountry(CarrierId.SpringGDS))

        // Any real country, or the carrier's own, where the carrier's lookup reads it. Otherwise, or for a field that
        // takes one alone, no choice is offered.
        val any = catalog.postcodeCountries(CarrierId.SpringGDS, requirement = postNL)
        for (country in listOf("NL", "BE", "LU", "GB", "XK")) assertTrue(country, any.contains(country))
        for (code in listOf("EU", "EZ", "UN", "ZZ", "IC", "AC", "419")) assertFalse(code, any.contains(code))
        assertEquals(listOf("FR"), catalog.postcodeCountries(CarrierId.Heppner, requirement = heppner))
        assertEquals(listOf("CH"), catalog.postcodeCountries(CarrierId.Dpd, requirement = dpd))
        assertEquals(listOf("DE"), catalog.postcodeCountries(CarrierId.DpdDe, requirement = dpdGermany))

        // The menu lists the carrier's own first, then the others by name in the app's language.
        val choices = catalog.postcodeCountryChoices(CarrierId.SpringGDS, requirement = postNL, language = AppLanguage.Fr)
        assertEquals(listOf("NL"), choices.own)
        assertEquals(any.toSet(), (choices.own + choices.others).toSet())
        val names = choices.others.map { TrackingLocation.countryName(it, language = AppLanguage.Fr) }
        assertEquals(names.sortedWith(LocalizedComparison.Plain.comparator(AppLanguage.Fr.locale)), names)
        assertEquals(emptyList<String>(), catalog.postcodeCountryChoices(CarrierId.Heppner, requirement = heppner, language = AppLanguage.Fr).others)

        // A postcode from the carrier's home keeps its field; one from abroad takes any country's shape and that
        // country's example, or none rather than the carrier's.
        assertEquals(postNL, catalog.postcodeRequirement(postNL, CarrierId.SpringGDS, country = "NL"))
        assertFalse(postNL.accepts("1000"))
        assertEquals("1234 AB", catalog.postcodeExample(CarrierId.SpringGDS, requirement = postNL, region = "NL"))
        val belgian = catalog.postcodeRequirement(postNL, CarrierId.SpringGDS, country = "BE")
        for (postcode in listOf("1000", "1012 AB", "L-1009")) assertTrue(postcode, belgian.accepts(postcode))
        for (postcode in listOf("12", "ABCDE", "1234567890123")) assertFalse(postcode, belgian.accepts(postcode))
        assertEquals("L-1009", belgian.normalizedValue(" l-1009 "))
        assertEquals("text", belgian.inputMode)
        assertTrue(belgian.isOptional)
        assertEquals("1000", catalog.postcodeExample(CarrierId.SpringGDS, requirement = belgian, region = "BE"))
        val emirati = catalog.postcodeRequirement(postNL, CarrierId.SpringGDS, country = "AE")
        assertNull(catalog.postcodeExample(CarrierId.SpringGDS, requirement = emirati, region = "AE"))
        assertEquals(heppner, catalog.postcodeRequirement(heppner, CarrierId.Heppner, country = "BE"))
        assertEquals(dpd, catalog.postcodeRequirement(dpd, CarrierId.Dpd, country = "FR"))

        // Only a postcode from abroad goes with its country: one from home goes as it always has.
        assertNull(catalog.sentPostcodeCountry("NL", postcode = "1012 AB", carrier = CarrierId.SpringGDS))
        assertEquals("BE", catalog.sentPostcodeCountry("BE", postcode = "1000", carrier = CarrierId.SpringGDS))
        assertNull(catalog.sentPostcodeCountry("BE", postcode = " ", carrier = CarrierId.SpringGDS))
        assertNull(catalog.sentPostcodeCountry("BE", postcode = null, carrier = CarrierId.SpringGDS))

        // A new postcode starts on the parcel's destination, then the device's region, among those the field takes,
        // else on the carrier's home.
        assertEquals("BE", catalog.initialPostcodeCountry(CarrierId.SpringGDS, requirement = postNL, region = "BE"))
        assertEquals("NL", catalog.initialPostcodeCountry(CarrierId.SpringGDS, requirement = postNL, region = null))
        assertEquals("FR", catalog.initialPostcodeCountry(CarrierId.Heppner, requirement = heppner, region = "be"))
        assertEquals("CH", catalog.initialPostcodeCountry(CarrierId.Dpd, requirement = dpd, region = "FR"))
        assertEquals("DE", catalog.initialPostcodeCountry(CarrierId.DpdDe, requirement = dpdGermany, region = "FR"))
        fun parcel(carrier: CarrierId, postcode: String?, data: CarrierData?) =
            this@CarrierCatalogTests.parcel("3SABCD1234567", "", carrier, "2026-10-01T08:00:00Z", dpdPostcode = postcode, carrierData = data)
        val abroad = CarrierData(postcodeCountry = PostcodeCountry(postcode = "1000", country = "BE"), destinationCountry = "LU")
        fun initial(parcel: Parcel): String? =
            catalog.initialPostcodeCountry(CarrierId.SpringGDS, requirement = postNL, parcel = parcel, region = "FR")
        assertEquals("LU", initial(parcel(CarrierId.Unknown, postcode = null, data = abroad)))
        assertEquals("Another carrier's postcode", "LU", initial(parcel(CarrierId.Dpd, postcode = "1000", data = abroad)))
        // The parcel's own postcode keeps the country saved with it, or the carrier's home when none was.
        assertEquals("BE", initial(parcel(CarrierId.SpringGDS, postcode = "1000", data = abroad)))
        assertEquals("A postcode changed since", "NL", initial(parcel(CarrierId.SpringGDS, postcode = "1012 AB", data = abroad)))
        assertEquals("NL", initial(parcel(CarrierId.SpringGDS, postcode = "1012 AB", data = null)))
    }

    @Test
    fun theDevicesCountryIsItsClocksThenItsRegionSetting() {
        assertEquals("CH", CarrierCatalog.deviceCountry(timeZone = "Europe/Zurich", region = "FR"))
        assertEquals("A clock several countries keep", "FR", CarrierCatalog.deviceCountry(timeZone = "America/New_York", region = "FR"))
        assertNull(CarrierCatalog.deviceCountry(timeZone = "America/New_York", region = null))
    }

    @Test
    fun buildsUsableCarrierLinks() {
        var parcel = parcel("4TZKO15679059600", "Furniture", CarrierId.CChezVous, "2026-08-30T13:00:00Z")
        assertEquals(
            "https://www.cchezvous.fr/suivi-colis/4TZKO156790--59600",
            catalog.trackingLinks(parcel, AppLanguage.Fr).first().url,
        )

        parcel = parcel.copy(trackingNumber = "PAACK12345", carrier = CarrierId.Paack, dpdPostcode = "75001")
        assertEquals(
            "https://paack.co/shipments/tracking?tracking_number=PAACK12345",
            catalog.trackingLinks(parcel, AppLanguage.Fr).first().url,
        )
    }

    @Test
    fun externalTrackingSitesUseSupportedLanguages() {
        var parcel = parcel("993412345699999980", "Parcel", CarrierId.SwissPost, "2026-09-07T13:00:00Z", syncStatus = SyncStatus.Unsupported)
        for (language in listOf(AppLanguage.Es, AppLanguage.Pt, AppLanguage.PtBr, AppLanguage.Pl, AppLanguage.Ru, AppLanguage.Zh, AppLanguage.Uk)) {
            val url = catalog.trackingLinks(parcel, language).first().url
            assertEquals("en", query(url, "lang"))
        }
        parcel = parcel.copy(
            carrier = CarrierId.Unknown,
            trackingNumber = "ZZ12345678900",
            trackingUrl = "https://t.17track.net/fr#nums=ZZ12345678900",
        )
        // Brazilian Portuguese reads the catalog's Portuguese; Russian and Chinese their own name where it has one, else its
        // English, and its English site.
        val names = catalog.info(CarrierId.Unknown).displayNames
        for ((language, name, site) in listOf(
            Triple(AppLanguage.Es, "Transportista desconocido", "es"),
            Triple(AppLanguage.Pt, "Transportadora desconhecida", "pt"),
            Triple(AppLanguage.Pl, "Nieznany przewoźnik", "pl"),
            Triple(AppLanguage.PtBr, "Transportadora desconhecida", "pt"),
            Triple(AppLanguage.Ru, names?.get("ru") ?: "Unknown carrier", "en"),
            Triple(AppLanguage.Zh, names?.get("zh") ?: "Unknown carrier", "en"),
        )) {
            assertEquals(name, catalog.info(CarrierId.Unknown, language = language).displayName)
            val url = catalog.trackingLinks(parcel, language).first().url
            assertEquals("https://t.17track.net/$site#nums=ZZ12345678900", url)
        }
    }

    /** The catalog's `pageLanguages`: the reader's language where the carrier's site has it, else its English page. */
    @Test
    fun aCarriersPagesOpenInTheReadersLanguage() {
        fun page(carrier: CarrierId, language: AppLanguage) =
            catalog.trackingLinks(parcel("ZZ000000000ZZ", "Parcel", carrier, "2026-09-07T13:00:00Z"), language).first().url
        val glsDe = "https://gls-group.eu/EU/en/parcel-tracking?match=ZZ000000000ZZ"
        assertEquals("https://gls-group.eu/DE/de/paketverfolgung?match=ZZ000000000ZZ", page(CarrierId("gls-de"), AppLanguage.De))
        for (language in listOf(AppLanguage.En, AppLanguage.Fr, AppLanguage.Ru, AppLanguage.Uk)) {
            assertEquals(glsDe, page(CarrierId("gls-de"), language))
        }
        // Written in the site's own language, and read in English by everyone it has no page for.
        assertEquals("https://www.laposte.fr/outils/suivre-vos-envois?code=ZZ000000000ZZ", page(CarrierId("la-poste"), AppLanguage.Fr))
        assertEquals("https://www.laposte.fr/outils/track-a-parcel?code=ZZ000000000ZZ", page(CarrierId("la-poste"), AppLanguage.De))
        // Two parts of one link, and Brazil's reader on the Portuguese page.
        assertEquals("https://vintedgo.com/es/tracking/ZZ000000000ZZ?country=es&region=europe", page(CarrierId("vinted-go"), AppLanguage.Es))
        assertEquals("https://vintedgo.com/pt/tracking/ZZ000000000ZZ?country=pt&region=europe", page(CarrierId("vinted-go"), AppLanguage.PtBr))
    }

    @Test
    fun unknownPostalCarrierUsesLocalized17TrackInsteadOfLegacySwissPostLink() {
        var parcel = parcel("RA123456785IR", "Postal shipment", CarrierId.InternationalPost, "2026-09-07T13:00:00Z", syncStatus = SyncStatus.Unsupported)
        val names = mapOf(
            AppLanguage.En to "Unknown postal carrier", AppLanguage.De to "Postanbieter unbekannt",
            AppLanguage.Fr to "Transporteur postal inconnu", AppLanguage.It to "Corriere postale sconosciuto",
            AppLanguage.Es to "Operador postal desconocido", AppLanguage.Pt to "Operador postal desconhecido",
            AppLanguage.Pl to "Nieznany operator pocztowy", AppLanguage.PtBr to "Operador postal desconhecido",
        )
        val sites = mapOf(AppLanguage.PtBr to "pt", AppLanguage.Ru to "en", AppLanguage.Zh to "en", AppLanguage.Uk to "en")
        for (language in AppLanguage.entries) {
            for (savedUrl in listOf(null, "https://www.post.ch/swisspost-tracking?formattedParcelCodes=RA123456785IR")) {
                parcel = parcel.copy(trackingUrl = savedUrl)
                val link = catalog.trackingLinks(parcel, language).first()
                names[language]?.let { assertEquals(it, catalog.info(CarrierId.InternationalPost, language = language).displayName) }
                assertEquals("17TRACK", link.name)
                assertEquals("https://t.17track.net/${sites[language] ?: language.rawValue}#nums=RA123456785IR", link.url)
                assertEquals(CarrierId.InternationalPost, link.carrier)
            }
        }
        assertEquals("Unknown postal carrier", catalog.info(CarrierId.InternationalPost).displayName)
        assertTrue(catalog.tracksAutomatically(CarrierId.InternationalPost))

        parcel = parcel.copy(carrier = CarrierId.SwissPost, trackingNumber = "RA999999987CH", trackingUrl = null)
        val swissPost = catalog.trackingLinks(parcel, AppLanguage.Fr).first()
        assertEquals("Swiss Post", swissPost.name)
        assertEquals("https://www.post.ch/swisspost-tracking?formattedParcelCodes=RA999999987CH&lang=fr", swissPost.url)

        parcel = parcel.copy(
            carrier = CarrierId.Dhl,
            trackingNumber = "LF999999987DE",
            trackingUrl = "https://www.dhl.de/int-verfolgen/?piececode=LF999999987DE",
        )
        val dhl = catalog.trackingLinks(parcel, AppLanguage.Fr).first()
        assertEquals("DHL", dhl.name)
        assertEquals(parcel.trackingUrl, dhl.url)
    }

    @Test
    fun planzerLinkKeepsQuickpacIdentityFor44Barcode() {
        val parsed = catalog.parse("https://tracking.app.planzer.ch/delivery/info?deliveryNumber=443412345678901234")
        assertEquals(CarrierId.Quickpac, parsed.carrier)
        assertEquals(TrackingInputMatch.Source.Link, parsed.source)
    }

    /** Numbers white space parts are no single number, nor is one with the date or the phone number beside it. */
    @Test
    fun joinsNoTwoNumbersNorANumberAndTheDateOrPhoneBesideIt() {
        for ((text, number) in listOf(
            "384756102938 384756102949" to "", "384756102938\n384756102949" to "", "5555666677 and 7777888899" to "",
            "Tracking 384756102938 384756102949" to "384756102938",
            "1234567899 04.12.2026" to "1234567899", "2026-12-04 1234567899" to "1234567899",
            "Tracking 1234 5678 9012 04.12.2026" to "1234 5678 9012", "Tracking 384756102938\nTel 0800 123 4567" to "384756102938",
            // One number in groups stays whole, over a line break too.
            "1111 2222 3333 4444" to "1111 2222 3333 4444", "1111 2222\n3333 4444" to "1111 2222\n3333 4444",
        )) {
            assertEquals(text, number, catalog.parse(text).trackingNumber)
        }
    }

    /** Egypt Post's domestic numbers keep the letter O before their eight digits; another post's O among nine is a zero. */
    @Test
    fun readsNoZeroInEgyptPostsLetters() {
        assertEquals("ENO00000005EG", CarrierCatalog.normalize("ENO00000005EG"))
        assertEquals("EE000000005EG", CarrierCatalog.normalize("EEO00000005EG"))
    }

    @Test
    fun formattingAndS10Checksum() {
        assertEquals("99.34.123456.78901234", CarrierCatalog.format("993412345678901234"))
        assertTrue(CarrierCatalog.isValidS10("RA999999987CH"))
        assertFalse(CarrierCatalog.isValidS10("RA123456789CH"))
    }

    @Test
    fun numericChecksumSchemes() {
        for (number in listOf("1234567891", "0000000070")) {
            assertTrue(CarrierCatalog.isValidDhlExpressWaybill(number))
        }
        for (number in listOf("1234567890", "1234567897", "123456789", "12345678910", "1234567891\n", "123 4567891")) {
            assertFalse(CarrierCatalog.isValidDhlExpressWaybill(number))
        }
        for (number in listOf("123456782", "123456785", "000000005", "000000080")) {
            assertTrue(CarrierCatalog.isValidTntConsignmentNumber(number))
        }
        for (number in listOf("123456789", "12345678", "1234567850", "123456785\n", "1234-56785")) {
            assertFalse(CarrierCatalog.isValidTntConsignmentNumber(number))
        }
        for (number in listOf("12345678901234567890", "00000000000000000017")) {
            assertTrue(CarrierCatalog.isValidPocztaPolskaBarcode(number))
        }
        for (number in listOf("12345678901234567891", "1234567890123456789", "123456789012345678900", "12345678901234567890\n")) {
            assertFalse(CarrierCatalog.isValidPocztaPolskaBarcode(number))
        }
        for (number in listOf("PL00ZZ000000001Z", "PL00ZZ0000000010100000Y")) {
            assertTrue(CarrierCatalog.isValidCorreosSpainCheckLetter(number))
        }
        for (number in listOf("PL00ZZ000000001A", "PL00ZZ0000000010100000Z", "PL00ZZ000000002Z", "Z", "")) {
            assertFalse(CarrierCatalog.isValidCorreosSpainCheckLetter(number))
        }
        for (number in listOf("99999999999984E", "00000000000000U", "99999999999999Z", "012345678901233")) {
            assertTrue(CarrierCatalog.isValidDpdParcelNumber(number))
        }
        for (number in listOf(
            "12345678901234F", "123456789012343", "19999999999980", "1234567890123E", "12345678901234EE", "99999999999984e",
            "99999999999984E\n",
        )) {
            assertFalse(CarrierCatalog.isValidDpdParcelNumber(number))
        }
        val express = catalog.detect("123 456-7891")
        assertEquals(CarrierId.Unknown, express.carrier)
        assertEquals(CarrierMatch.Confidence.Low, express.confidence)
        assertEquals(listOf(CarrierId.DhlExpress), express.preferred)
        assertEquals(CarrierId.DhlExpress, catalog.recognitionCandidates("1234567891").firstOrNull())
        assertFalse(catalog.detect("1234567890").candidates.contains(CarrierId.DhlExpress))
        // FedEx's fifteen digits rest on their check digit alone, behind a lookahead, so STO's 77 shape outranks them.
        val sto = catalog.detect("779999999999996")
        assertEquals(listOf(CarrierId.Sto), sto.preferred)
        assertEquals(CarrierId.Sto, sto.candidates.first())
        assertTrue(sto.candidates.contains(CarrierId.Fedex))
        assertEquals(listOf(CarrierId.Tnt), catalog.detect("123456785").preferred)
        assertFalse(catalog.detect("123456789").candidates.contains(CarrierId.Tnt))
        assertTrue(catalog.detect("1234567890123456").candidates.contains(CarrierId.Tnt))
        val polish = catalog.detect("00159007731234567899")
        assertEquals(CarrierId.PocztaPolska, polish.carrier)
        assertEquals(CarrierMatch.Confidence.High, polish.confidence)
        assertFalse(catalog.detect("12345678901234567891").candidates.contains(CarrierId.PocztaPolska))
        // A nineteen-digit alias is the barcode without its check digit, so it keeps the identifier 00.
        assertTrue(catalog.detect("0012345678901234567").candidates.contains(CarrierId.PocztaPolska))
    }

    /** Constructed eleven-digit numbers: DHL eCommerce Poland weighs ten digits 4 and 9 from the left. */
    @Test
    fun dhlEcommercePolandNumbersCheckTheirLastDigit() {
        for (number in listOf("12345678900", "99999999984", "00000000000")) {
            assertTrue(number, CarrierCatalog.isValidDhlEcommercePolandNumber(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("dhl-ecommerce-pl", number))
        }
        for (number in listOf("12345678901", "99999999996", "123456789016", "1234567890", "12345678900\n", "12345 678900")) {
            assertFalse(number, CarrierCatalog.isValidDhlEcommercePolandNumber(number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("dhl-ecommerce-pl", number))
        }
    }

    /** Public 4PX and YWE numbers: GS1 mod 10 over the longest run of digits. */
    @Test
    fun gs1DigitsCheckTheLongestRunOfDigits() {
        for (number in listOf("4PX3001521662170CN", "4PX3002555003946CN", "YWE00001563351639")) {
            assertEquals(number, true, CarrierCatalog.checksumPasses("gs1-digits", number))
        }
        for (number in listOf("4PX3001521662171CN", "YWE00001563351630", "4PX300152 1662170CN", "4PXCN")) {
            assertEquals(number, false, CarrierCatalog.checksumPasses("gs1-digits", number))
        }
    }

    /** Public Straightship numbers: Luhn over the longest run of digits. */
    @Test
    fun luhnDigitsCheckTheLongestRunOfDigits() {
        for (number in listOf("STRCA6096486792700", "STRCA3666462053476")) {
            assertEquals(number, true, CarrierCatalog.checksumPasses("luhn-digits", number))
        }
        for (number in listOf("STRCA6096486792701", "STRCA3666462053477", "STRCA")) {
            assertEquals(number, false, CarrierCatalog.checksumPasses("luhn-digits", number))
        }
    }

    /** Constructed numbers: the nine digits after the leading letters are an S10 serial. */
    @Test
    fun s10SerialChecksTheNineDigitsAfterTheLetters() {
        for (number in listOf("ZXA999999995PY", "ZC00000000500")) {
            assertEquals(number, true, CarrierCatalog.checksumPasses("s10-serial", number))
        }
        for (number in listOf("ZXA999999970PY", "ZC00000000000", "ZC0000000", "ZC-00000000500")) {
            assertEquals(number, false, CarrierCatalog.checksumPasses("s10-serial", number))
        }
    }

    /** Public GOFO waybills from France, Italy, the Netherlands and Spain. */
    @Test
    fun gofoEuropeWaybillsCheckTheirLastDigit() {
        for (number in listOf("GFFR26162070068751", "GFIT26104011851374", "GFNL26142036286842", "GFES26222137816984")) {
            assertEquals(number, true, CarrierCatalog.checksumPasses("gofo-europe", number))
        }
        for (
            number in listOf(
                "GFFR26162070068752", "GFIT26104011851375", "GFFR2616207006875", "gffr26162070068751", "GFFR26162070068751\n",
            )
        ) {
            assertEquals(number, false, CarrierCatalog.checksumPasses("gofo-europe", number))
        }
    }

    /** Public J&T Express Germany numbers. */
    @Test
    fun jAndTGermanyNumbersCheckTheirLastDigit() {
        for (number in listOf("JTDE900000979616", "JTDE100027319088", "JTDE100007312985")) {
            assertEquals(number, true, CarrierCatalog.checksumPasses("j-and-t-de", number))
        }
        for (number in listOf("JTDE900000979617", "JTDE100027319089", "JTDE901000979616", "JTDE90000097961")) {
            assertEquals(number, false, CarrierCatalog.checksumPasses("j-and-t-de", number))
        }
        // The digits typed alone or behind the last letters of JTDE have a check of their own.
        for (number in listOf("990099999995", "E990099999995", "DE990099999982")) {
            assertEquals(number, true, CarrierCatalog.checksumPasses("j-and-t-de-digits", number))
        }
        for (number in listOf("990099999996", "DE990099999983", "TDE990099999995", "990199999995", "JTDE990099999995")) {
            assertEquals(number, false, CarrierCatalog.checksumPasses("j-and-t-de-digits", number))
        }
    }

    /** Public Cainiao home-delivery numbers from France. */
    @Test
    fun cainiaoHdNumbersCheckTheirLastDigit() {
        for (number in listOf("DOFR9010192105464HD", "DOFR9010202101005HD", "CNFR9010497138847HD", "CNFR9010496456407HD")) {
            assertEquals(number, true, CarrierCatalog.checksumPasses("cainiao-hd", number))
        }
        for (number in listOf("DOFR9010192105465HD", "CNFR9010497138848HD", "DOFR9010192105464", "DOF9010192105464HD")) {
            assertEquals(number, false, CarrierCatalog.checksumPasses("cainiao-hd", number))
        }
    }

    /** Public Australia Post article ids, with and without letters. */
    @Test
    fun australiaPostArticleIdsCheckTheirLastDigit() {
        for (
            number in listOf(
                "7T2514965601000935102", "36GMB353861501000935107", "ST2273888401000960300",
                "99722999536301000830908", "33QAG752421901000931500",
            )
        ) {
            assertEquals(number, true, CarrierCatalog.checksumPasses("australia-post", number))
        }
        for (
            number in listOf(
                "7T2514965601000935103", "36GMB353861501000935108", "7t2514965601000935102", "ST2273888401000960300\n",
            )
        ) {
            assertEquals(number, false, CarrierCatalog.checksumPasses("australia-post", number))
        }
    }

    /** Made-up Chronopost numbers: two letters, twelve digits and DPD's check character over all fourteen. */
    @Test
    fun chronopostNumbersCheckTheirLastCharacter() {
        for (number in listOf("XR9999999999988", "XR9999999999996")) {
            assertEquals(number, true, CarrierCatalog.checksumPasses("chronopost", number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("dpd", number))
        }
        for (number in listOf("XR9999999999987", "XS9999999999988", "XR999999999998", "xr9999999999988", "XR9999999999988\n")) {
            assertEquals(number, false, CarrierCatalog.checksumPasses("chronopost", number))
        }
    }

    /** Public Poczta Polska PX numbers. */
    @Test
    fun pocztaPolskaPxNumbersCheckTheirLastDigit() {
        for (number in listOf("PX0000000013", "PX7678676761", "PX2121532015", "PX2140553297")) {
            assertEquals(number, true, CarrierCatalog.checksumPasses("poczta-polska-px", number))
        }
        for (number in listOf("PX0000000014", "PX7678676762", "PX000000001", "px0000000013", "PX0000000013\n")) {
            assertEquals(number, false, CarrierCatalog.checksumPasses("poczta-polska-px", number))
        }
    }

    /**
     * Constructed twelve-digit numbers: the Identcode weighs 4 and 9 from the left. Passing it suggests DHL, which
     * is never selected or listed first, and recognition asks it first.
     */
    @Test
    fun theIdentcodeCheckSuggestsDHLWithoutSelectingIt() {
        for (number in listOf("123456789016", "000000000000")) {
            assertTrue(number, CarrierCatalog.isValidDhlIdentcode(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("identcode", number))
        }
        for (number in listOf("123456789015", "123456789010", "12345678901", "1234567890166", "123456789016\n", "12345 6789016")) {
            assertFalse(number, CarrierCatalog.isValidDhlIdentcode(number))
        }
        val passing = catalog.detect("12.345 678.901 6")
        assertEquals(CarrierId.Unknown, passing.carrier)
        assertEquals(CarrierMatch.Confidence.Low, passing.confidence)
        assertTrue(passing.candidates.contains(CarrierId.Dhl))
        assertFalse(passing.preferred.contains(CarrierId.Dhl))
        assertEquals(CarrierId.Dhl, catalog.recognitionCandidates("123456789016").firstOrNull())
        val failing = catalog.detect("123456789015")
        assertFalse(failing.candidates.contains(CarrierId.Dhl))
        assertFalse(failing.candidates.isEmpty())
    }

    /** A check digit that passes ranks its carrier ahead of the catalog's popularity rank alone. */
    @Test
    fun recognitionAsksACarrierWhoseCheckDigitPassesFirst() {
        // Synthetic twelve digits; only the first passes Purolator's Luhn check.
        assertEquals(CarrierId.Purolator, catalog.recognitionCandidates("300000000004").firstOrNull())
        assertFalse(catalog.recognitionCandidates("399999999980").contains(CarrierId.Purolator))
        // Hermes's check digit passes; DPD's networks are only more popular.
        val fourteen = catalog.recognitionCandidates("12345678901231")
        assertEquals(CarrierId.HermesDe, fourteen.firstOrNull())
        assertTrue(fourteen.contains(CarrierId.Dpd))
    }

    @Test
    fun uspsPackageChecksumsIgnoreRoutingAndRejectAmbiguousSplits() {
        // Synthetic PICs, with independently calculated MOD10 check digits.
        val pic = "9210090000000012345679"
        val longPic = "92000000000123456789012344"
        // Behind the 420 routing code and a ZIP or ZIP+4, a PIC the bare rule selects selects USPS too.
        val routed = listOf("42000000$pic", "420000000000$pic")
        // A 26-digit PIC stays a suggestion, bare or routed, and so does a routed 22-digit PIC whose
        // Mailer ID does not fit its channel. So does one of a family DHL eCommerce also tracks, for
        // which USPS need not come first.
        val shared = "42000000" + "9261290000000012345677"
        val suggested = listOf(longPic, "42000000$longPic", "42000000" + "9205519999999999999984", shared)
        for (number in suggested) {
            assertTrue(number, CarrierCatalog.isValidUspsPackageBarcode(number))
            val match = catalog.detect(number)
            assertEquals(number, CarrierId.Unknown, match.carrier)
            assertEquals(number, CarrierMatch.Confidence.Low, match.confidence)
            assertTrue(number, match.candidates.contains(CarrierId.Usps))
            if (number != shared) assertTrue(number, match.preferred.contains(CarrierId.Usps))
        }
        // 22-digit PICs that follow the IMpb layout are selected outright, bare or routed.
        for (number in listOf(pic, "9300000000000000000000", "9400000000000000000009") + routed) {
            assertTrue(number, CarrierCatalog.isValidUspsPackageBarcode(number))
            val match = catalog.detect(number)
            assertEquals(number, CarrierId.Usps, match.carrier)
            assertEquals(number, CarrierMatch.Confidence.High, match.confidence)
        }
        assertTrue(CarrierCatalog.isValidUspsPackageBarcode("9210 0900-0000.0012 3456 79"))
        // Retail labels use channel 95; 91 is the legacy construct.
        for (number in listOf("9500000000000000000008", "9100000000000000000002", "420123459102$pic")) {
            assertTrue(number, CarrierCatalog.isValidUspsPackageBarcode(number))
        }
        // A ZIP+4 before a 26-digit PIC is the only split of 38 digits.
        assertTrue(CarrierCatalog.isValidUspsPackageBarcode("420000000000$longPic"))
        assertFalse(CarrierCatalog.isValidUspsPackageBarcode("420000000000" + longPic.dropLast(1) + "5"))
        // When both readings of 34 digits pass the check digit, the one whose Mailer ID fits its
        // channel settles the split. ZIP+4 9201 makes a channel 92 PIC whose Mailer ID does not
        // start with 9; so does the 22-digit reading of this channel 93 PIC behind a ZIP5.
        val wide = "93009200000000123456789013"
        for (number in listOf("420000009201$pic", wide.drop(4), "42000000$wide")) {
            assertTrue(number, CarrierCatalog.isValidUspsPackageBarcode(number))
        }
        // ZIP+4 9300 reads as a channel 93 PIC with a six-digit Mailer ID, as valid as the PIC after it.
        assertTrue(CarrierCatalog.isValidUspsPackageBarcode("9300$pic"))
        for (number in listOf(
            pic.dropLast(1) + "1", "42000000" + pic.dropLast(1) + "1",
            "420ABCDE$pic", "4200000$pic", "420000000$pic", "420000009300$pic",
            "9600000000000000000007", pic.dropLast(1), pic + "0",
        )) {
            assertFalse(number, CarrierCatalog.isValidUspsPackageBarcode(number))
            assertFalse(number, catalog.detect(number).preferred.contains(CarrierId.Usps))
            if (number.startsWith("420")) {
                assertFalse(number, catalog.detect(number).candidates.contains(CarrierId.Usps))
            }
        }
        // A selected barcode needs no carrier asked; a suggested one is asked of USPS through the browser.
        for (number in routed) {
            assertEquals(number, emptyList<CarrierId>(), catalog.recognitionCandidates(number, browser = true))
        }
        for (number in suggested.drop(1)) {
            assertFalse(number, catalog.recognitionCandidates(number).contains(CarrierId.Usps))
            assertTrue(number, catalog.recognitionCandidates(number, browser = true).contains(CarrierId.Usps))
        }
    }

    /**
     * A FedEx label barcode passes when the tracking number it ends in passes: the 22-digit `96` barcode's last
     * fifteen digits, or the 34-digit barcode's last twelve behind two zeros.
     */
    @Test
    fun fedExLabelBarcodesCheckTheTrackingNumberTheyCarry() {
        // FedEx's published label examples.
        for (number in listOf("9611020987654312345672", "9612804045318533301017")) {
            assertTrue(number, CarrierCatalog.isValidFedExGround96Barcode(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("fedex-ground-96", number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("fedex-1d", number))
        }
        for (number in listOf("9622001560001234567100794808390594", "9632001960123456789400152152152158")) {
            assertTrue(number, CarrierCatalog.isValidFedEx1DBarcode(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("fedex-1d", number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("fedex-ground-96", number))
        }
        for (number in listOf(
            // GS1 over all 22 digits passes; over the last fifteen it does not.
            "9611020987654312345673",
            "9511020987654312345672", "987654312345672", "961102098765431234567", "96110209876543123456720",
            "9611020987654312345672\n", "٩611020987654312345672", "9611 020987654312345672",
        )) {
            assertFalse(number, CarrierCatalog.isValidFedExGround96Barcode(number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("fedex-ground-96", number))
        }
        for (number in listOf(
            "9622001560001234567100794808390595",
            // 4 + 1 × 7 keeps the spec's 13-digit sum, but the layout keeps two zeros there.
            "9622001560001234567141794808390594",
            "96220015600012345671794808390594", "794808390594",
            "9622001560001234567100794808390594\n", "٩622001560001234567100794808390594",
        )) {
            assertFalse(number, CarrierCatalog.isValidFedEx1DBarcode(number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("fedex-1d", number))
        }
    }

    /**
     * Made-up Ground Economy numbers: a USPS package identifier without its `92` channel, whose check digit counts
     * the `92` it left out.
     */
    @Test
    fun fedExGroundEconomyNumbersCheckWithTheUspsChannelInFront() {
        for (number in listOf("61299999999900000010", "74899999999900000023", "61299999999900000034")) {
            assertTrue(number, CarrierCatalog.isValidFedExGroundEconomyNumber(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("fedex-ground-economy", number))
            // The check over the twenty digits alone proves nothing.
            assertEquals(number, false, CarrierCatalog.checksumPasses("gs1", number))
        }
        for (number in listOf(
            "61299999999900000011", "74899999999900000020",
            // The 22-digit identifier is not the twenty-digit number.
            "9261299999999900000010", "6129999999990000001", "612999999999000000100",
            "61299999999900000010\n", "٩1299999999900000010", "6129 9999999900000010",
        )) {
            assertFalse(number, CarrierCatalog.isValidFedExGroundEconomyNumber(number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("fedex-ground-economy", number))
        }
    }

    /** Made-up Pos Laju consignments: the S10 check digit on the nine digits after three letters. */
    @Test
    fun posLajuConsignmentsCarryTheS10CheckDigit() {
        // 0 + … = 0 closes with 5; 8 × 7 = 56 leaves 1, so 10 closes with 0.
        for (number in listOf("EHE000000005MY", "ERA123456785MY", "XYZ000000080MY")) {
            assertTrue(number, CarrierCatalog.isValidPosLajuConsignment(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("pos-laju", number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("s10", number))
        }
        for (number in listOf(
            "EHE000000006MY", "ERA123456780MY", "XYZ000000085MY", "XYZ000000081MY",
            "HE000000005MY", "EEHE000000005MY", "EH1000000005MY", "EHE000000005MX", "EHE000000005M",
            "ehe000000005MY", "EHE 000000005 MY", "EHE000000005MY\n", "EHE٩00000005MY",
        )) {
            assertFalse(number, CarrierCatalog.isValidPosLajuConsignment(number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("pos-laju", number))
        }
        // The two-letter S10 check is unchanged.
        assertTrue(CarrierCatalog.isValidS10("EH000000005MY"))
        assertFalse(CarrierCatalog.isValidS10("EH000000006MY"))
    }

    /** Made-up air waybills: an airline's three digits, seven digits, then the remainder of the seven divided by seven. */
    @Test
    fun airWaybillsCheckTheirSerialAndNotTheirPrefix() {
        // 1 234 567 leaves 5, 9 999 999 leaves 2 and 0 000 001 leaves 1, under any prefix.
        for (number in listOf("99912345675", "00012345675", "99999999992", "99900000011")) {
            assertTrue(number, CarrierCatalog.isValidAirWaybill(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("air-waybill", number))
        }
        for (number in listOf(
            "99912345676", "99912345679", "99912345672",
            // The serial alone, a twelfth digit and a printed dash are not a whole compact waybill.
            "12345675", "999123456750", "999-12345675",
            "99912345675\n", "٩9912345675",
        )) {
            assertFalse(number, CarrierCatalog.isValidAirWaybill(number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("air-waybill", number))
        }
    }

    /** Made-up Saia PROs: ten digits, a 0, then the remainder of the ten divided by seven. */
    @Test
    fun saiaProsCheckTheirTwelfthDigitAgainstTheFirstTen() {
        // 9 000 000 000 leaves 5 and 9 999 999 999 leaves 3.
        for (number in listOf("900000000005", "999999999903", "000000000000")) {
            assertTrue(number, CarrierCatalog.isValidSaiaPro(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("saia", number))
        }
        for (number in listOf(
            "900000000006", "900000000007", "999999999900",
            // Another eleventh digit, the eleven-digit PRO and a thirteenth digit are not checked.
            "900000000015", "90000000000", "9000000000050",
            "900000000005\n", "9000 00000005", "٩00000000005",
        )) {
            assertFalse(number, CarrierCatalog.isValidSaiaPro(number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("saia", number))
        }
    }

    /**
     * Made-up Magyar Posta domestic numbers: `P`, a product letter, a three-character code, then seven digits
     * weighing 3, 1, 3, … from the left whose sum mod 10 is the last digit.
     */
    @Test
    fun magyarPostaDomesticNumbersCheckTheirSevenDigits() {
        // 1 × 3 = 3; 9 × 3 + 9 + 9 × 3 + 9 + 9 × 3 + 9 + 9 × 3 = 135 leaves 5; the code is not counted.
        for (number in listOf("PNZZZ00000013", "PB00000000013", "PKA1B99999995", "PNZZZ00000000")) {
            assertTrue(number, CarrierCatalog.isValidMagyarPostaNumber(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("magyar-posta", number))
        }
        for (number in listOf(
            "PNZZZ00000014", "PKA1B99999996", "PB00000000010",
            // Another first letter, a lowercase or digit product letter, and a digit short or over.
            "QNZZZ00000013", "pNZZZ00000013", "PnZZZ00000013", "P1ZZZ00000013", "PNZZZ0000013", "PNZZZ000000013",
            "PNZZZ00000013\n", "PNZZZ 0000 0013", "PNZZZ٩0000013", "PNZZZ0000001٣",
        )) {
            assertFalse(number, CarrierCatalog.isValidMagyarPostaNumber(number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("magyar-posta", number))
        }
    }

    /**
     * Made-up Poste Italiane registered-mail numbers: eleven times the digits in even places plus those in odd
     * places gives a total whose digit sum mod 10 is the last digit.
     */
    @Test
    fun posteItalianeRegisteredMailNumbersCheckTheirDigitSum() {
        // 2 + 1 = 3; 11 × 9 + 9 + 1 = 109, whose digits sum to 10, so the check is 0 and not 9.
        for (number in listOf("200000000013", "990000000010", "990000001000", "000000000000")) {
            assertTrue(number, CarrierCatalog.isValidPosteItalianeRegisteredNumber(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("poste-italiane", number))
        }
        for (number in listOf(
            "200000000014", "990000000011", "990000001009",
            // A digit short or over, a separator, a trailing newline and a non-ASCII digit.
            "20000000001", "2000000000130", "20000000001-3", "200000000013\n", "٢00000000013",
        )) {
            assertFalse(number, CarrierCatalog.isValidPosteItalianeRegisteredNumber(number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("poste-italiane", number))
        }
    }

    /**
     * Made-up Deutsche Post Frankier-IDs and the specification's own example: the last character is the CRC-4 of
     * the nineteen before it as ASCII bytes.
     */
    @Test
    fun frankierIdsCheckTheirCrc4() {
        for (number in listOf("A0999999986ABCDEF01F", "A000000000000000000A", "RA51251496FC301A6903")) {
            assertTrue(number, CarrierCatalog.isValidFrankierId(number))
            assertEquals(number, true, CarrierCatalog.checksumPasses("frankier-id", number))
        }
        for (number in listOf(
            "A0123456789ABCDEF010", "A000000000000000000F", "RA51251496FC301A6902",
            // A check past F, lower case, a character short or over, a separator and a trailing newline.
            "A0123456789ABCDEF01G", "a0999999986abcdef01f", "A0123456789ABCDEF01", "A0123456789ABCDEF01F0",
            "A099-9999986ABCDEF01F", "A0999999986ABCDEF01F\n",
        )) {
            assertFalse(number, CarrierCatalog.isValidFrankierId(number))
            assertEquals(number, false, CarrierCatalog.checksumPasses("frankier-id", number))
        }
    }

    @Test
    fun postlogisticsPrintedReferenceAndTrackingLink() {
        val printed = "19999980-001"
        val compact = "19999980001"
        assertEquals(CarrierId.Postlogistics, catalog.parse(printed).carrier)
        assertEquals(CarrierId.Unknown, catalog.detect(compact).carrier)
        // A link from the former PostLogistics site still names the carrier.
        assertEquals(CarrierId.Postlogistics, catalog.parse("https://tracking.postlogistics.ch/public/trackandtrace/$printed").carrier)
        assertEquals(printed, CarrierCatalog.format(compact, carrier = CarrierId.Postlogistics))
        val parcel = parcel(compact, "Example", CarrierId.Postlogistics, "2026-09-10T12:00:00Z")
        // The published link, so a catalog update does not block app validation; it carries the printed reference.
        val template = catalog.info(CarrierId.Postlogistics).trackingUrlTemplate
        assertNotNull(template)
        assertTrue(template, template!!.contains("{trackingNumber}"))
        assertEquals(template.replace("{trackingNumber}", printed), catalog.trackingLinks(parcel, AppLanguage.En).first().url)
    }

    @Test
    fun hermesCheckDigitAndDepotPreferenceMatchTheWebEngine() {
        assertTrue(CarrierCatalog.isValidHermesParcelNumber("12345678901231"))
        assertFalse(CarrierCatalog.isValidHermesParcelNumber("19999999999980"))
        assertTrue(catalog.detect("12345678901231").candidates.contains(CarrierId.HermesDe))
        assertFalse(catalog.detect("19999999999980").candidates.contains(CarrierId.HermesDe))
        assertFalse(catalog.detect("19999999999980").candidates.contains(CarrierId.GlsCh))

        assertTrue(CarrierCatalog.isValidGlsParcelNumber("123459999981"))
        assertFalse(CarrierCatalog.isValidGlsParcelNumber("123456789012"))
        assertTrue(catalog.detect("123459999981").candidates.contains(CarrierId.GlsDe))
        assertFalse(catalog.detect("123456789012").candidates.contains(CarrierId.GlsDe))
        assertTrue(catalog.detect("12345678901").candidates.contains(CarrierId.GlsDe))

        // A DPD Switzerland depot prefix lists DPD first but still asks the user.
        val swissDepot = catalog.detect("06080000000002")
        assertEquals(CarrierId.Unknown, swissDepot.carrier)
        assertEquals(CarrierMatch.Confidence.Low, swissDepot.confidence)
        assertEquals(listOf(CarrierId.Dpd), swissDepot.preferred)
        assertEquals(CarrierId.Dpd, swissDepot.candidates.firstOrNull())
        assertEquals(CarrierId.DpdFr, catalog.detect("10009999999980").candidates.firstOrNull())
        assertFalse(catalog.detect("06460000000002").preferred.contains(CarrierId.Dpd))
    }

    @Test
    fun acceptsASelectableCarrierThatWasNotCompiledIntoTheApp() {
        val dynamic = CarrierCatalog(futureCatalogData)
        val futureCarrier = CarrierId("future-express")

        assertFalse(CarrierId.entries.contains(futureCarrier))
        assertTrue(dynamic.selectableCarriers.contains(futureCarrier))
        assertEquals("Future Express", dynamic.info(futureCarrier).displayName)
        assertEquals(futureCarrier, dynamic.detect("FX12345678").carrier)
        assertEquals(futureCarrier, dynamic.parse("https://tracking.future.example/FX12345678").carrier)
    }

    @Test
    fun anUnknownChecksumOnAHighRuleNeverSelectsTheCarrier() {
        val dynamic = CarrierCatalog(unknownChecksumCatalogData)
        val futureExpress = CarrierId("future-express")
        assertNull(CarrierCatalog.checksumPasses("future-check", "FX12375678"))

        // The shape still suggests the carrier; the user or the carriers confirm it.
        assertEquals(
            CarrierMatch(carrier = CarrierId.Unknown, confidence = CarrierMatch.Confidence.Low, candidates = listOf(futureExpress)),
            dynamic.detect("FX12375678"),
        )
        val input = dynamic.parse("FX12375678")
        assertEquals(CarrierId.Unknown, input.carrier)
        assertEquals(CarrierMatch.Confidence.Low, input.confidence)
        assertEquals(listOf(futureExpress), input.candidates)
        assertTrue(CarrierRecognition.applies(input, amazon = false, demo = false))
        assertEquals(listOf(futureExpress), dynamic.recognitionCandidates("FX12375678"))

        // A check this build knows still selects a carrier and rejects a mistyped number.
        assertEquals(true, CarrierCatalog.checksumPasses("s10", "RA999999987CH"))
        assertEquals(false, CarrierCatalog.checksumPasses("s10", "RA123456789CH"))
        assertEquals(CarrierId.InternationalPost, dynamic.detect("RA999999987CH").carrier)
        assertEquals(CarrierMatch.Confidence.High, dynamic.detect("RA999999987CH").confidence)
        assertFalse(dynamic.detect("RA123456789CH").candidates.contains(CarrierId.InternationalPost))
    }

    @Test
    fun anUnknownChecksumOnAPreferredRuleNeverListsTheCarrierFirst() {
        val dynamic = CarrierCatalog(unknownChecksumCatalogData)
        val checked = CarrierId("check-post")
        val future = CarrierId("future-post")
        val plain = CarrierId("plain-post")

        // Only the check this build runs puts its carrier first; the other is asked by rank.
        val valid = dynamic.detect("1234567891")
        assertEquals(CarrierMatch.Confidence.Low, valid.confidence)
        assertEquals(listOf(checked), valid.preferred)
        assertEquals(listOf(checked, future, plain), valid.candidates)
        assertEquals(listOf(checked, plain, future), dynamic.recognitionCandidates("1234567891"))

        // A mistyped number fails the known check; the unknown one cannot tell, so its carrier stays suggested.
        val mistyped = dynamic.detect("1234567890")
        assertEquals(emptyList<CarrierId>(), mistyped.preferred)
        assertEquals(listOf(future, plain), mistyped.candidates)
        assertEquals(listOf(plain, future), dynamic.recognitionCandidates("1234567890"))

        // A postal number recovers the rules S10 vouches for, not one behind another check.
        assertEquals(CarrierId.InternationalPost, dynamic.detect("RA999999987CH").carrier)
        assertEquals(listOf(plain), dynamic.recognitionCandidates("RA999999987CH"))
    }

    @Test
    fun aCarrierOnlyALastResortRuleOffersIsNotAskedFirst() {
        val dynamic = CarrierCatalog(lastResortCatalogData)
        val weak = CarrierId("weak-express")
        val plain = CarrierId("plain-post")

        // Its rule for 17 and 18 still suggests it; recognition asks it only once the others have missed the number.
        assertEquals(listOf(plain, weak), dynamic.detect("1700000000000001").candidates.sortedBy { it.rawValue })
        assertEquals(listOf(plain), dynamic.recognitionCandidates("1700000000000001"))
        assertEquals(listOf(weak, plain), dynamic.recognitionCandidates("1300000000000000"))
    }

    @Test
    fun aCarrierWhosePreferredRuleFitsIsAskedAboutANumberOfAnIssuerThatHasNoTracker() {
        val dynamic = CarrierCatalog(untrackedIssuerCatalogData)
        val lastMile = listOf(CarrierId("last-mile"))

        // An issuer that shows its parcels only on its own site, one only universal providers track, one Peek asks.
        for ((number, issuer, asked) in listOf(
            Triple("Y2601150000W1", "agent-express", lastMile), Triple("RX2601150000", "relayed-express", lastMile),
            Triple("TX2601150000", "tracked-express", emptyList()),
        )) {
            assertEquals(CarrierId(issuer), dynamic.detect(number).carrier)
            assertEquals(CarrierMatch.Confidence.High, dynamic.detect(number).confidence)
            assertEquals(number, asked, dynamic.recognitionCandidates(number))
            assertEquals(number, emptyList<CarrierId>(), dynamic.recognitionCandidates(number, browser = true))
        }
    }

    @Test
    fun aCarrierIsOnlySuggestedForANumberItsRecognitionCannotAnswer() {
        val dynamic = CarrierCatalog(recognitionPatternCatalogData)
        val freight = CarrierId("pro-freight")
        val plain = CarrierId("plain-post")

        // Its recognition answers eleven digits; a checked twelfth digit only suggests it.
        val twelve = dynamic.detect("900000000005")
        assertEquals(CarrierMatch.Confidence.Low, twelve.confidence)
        assertEquals(listOf(plain, freight), twelve.candidates)
        assertEquals(listOf(plain), dynamic.recognitionCandidates("900000000005"))
        assertEquals(listOf(freight, plain), dynamic.recognitionCandidates("90000000000"))
    }

    @Test
    fun refreshesCachesAndConditionallyRevalidatesTheRemoteCatalog() = runTest {
        val cacheFile = File(System.getProperty("java.io.tmpdir"), "carrier-catalog-${UUID.randomUUID()}.json")
        try {
            val firstRequests = mutableListOf<CarrierCatalog.Request>()
            val first = CarrierCatalog(
                bundledCatalogData,
                cacheFile = cacheFile,
                loader = { request ->
                    firstRequests += request
                    CarrierCatalog.Response(200, headers = mapOf("ETag" to "\"future-v1\""), body = futureCatalogData)
                },
            )

            val firstResult = first.refresh("https://delivery.example", force = true)
            assertEquals(CarrierCatalogRefreshResult.Updated, firstResult)
            val futureCarrier = CarrierId("future-express")
            assertEquals("Future Express", first.info(futureCarrier).displayName)
            assertTrue(cacheFile.exists())
            val firstRequest = firstRequests.lastOrNull()
            assertEquals("https://delivery.example/api/carriers", firstRequest?.url)
            assertNull(firstRequest?.headers?.get("If-None-Match"))

            val revalidationRequests = mutableListOf<CarrierCatalog.Request>()
            val cached = CarrierCatalog(
                cacheFile = cacheFile,
                loader = { request ->
                    revalidationRequests += request
                    CarrierCatalog.Response(304, body = ByteArray(0))
                },
            )
            assertEquals("Future Express", cached.info(futureCarrier).displayName)
            // The cache is re-encoded from the decoded classes, so it must keep `optional`.
            assertEquals(listOf(true), cached.requirements(futureCarrier, trackingNumber = "FX12345678").map { it.isOptional })
            // And the fields a newer build reads.
            assertEquals("https://tracking.future.example/", cached.info(futureCarrier).trackingSearchUrl)
            assertEquals("FX12345678", cached.parse("https://tracking.future.example/?FX12345678").trackingNumber)
            val future = parcel("FY00000001", "Example", futureCarrier, "2026-09-10T12:00:00Z")
            assertEquals("https://tracking.future.example/fy-0000-0001", cached.trackingLinks(future, AppLanguage.En).first().url)
            val cachedResult = cached.refresh("https://delivery.example", force = true)
            assertEquals(CarrierCatalogRefreshResult.NotModified, cachedResult)
            val revalidationRequest = revalidationRequests.lastOrNull()
            assertEquals("\"future-v1\"", revalidationRequest?.headers?.get("If-None-Match"))
        } finally {
            cacheFile.delete()
        }
    }

    /** A server older than `trackingUrlForms` takes none of the bundled ones away. */
    @Test
    fun aServerWithoutTrackingFormsKeepsTheBundledOnes() = runTest {
        val contract = Json.parseToJsonElement(bundledCatalogData.decodeToString()).jsonObject
        val carriers = contract.getValue("x-carriers").jsonObject.mapValues { (_, carrier) -> JsonObject(carrier.jsonObject - "trackingUrlForms") }
        val older = JsonObject(contract + ("x-carriers" to JsonObject(carriers))).toString().toByteArray()
        val dynamic = CarrierCatalog(bundledCatalogData, loader = { CarrierCatalog.Response(200, body = older) })
        assertEquals(CarrierCatalogRefreshResult.Updated, dynamic.refresh("https://delivery.example", force = true))
        val parcel = parcel("TKGTL0000000000A", "Example", CarrierId.GtlGoto, "2026-09-10T12:00:00Z")
        assertTrue(dynamic.trackingLinks(parcel, AppLanguage.En).first().url.endsWith("=TKGTL-0000000000A"))
    }

    /** Nor does one older than `pageLanguages`. */
    @Test
    fun aServerWithoutPageLanguagesKeepsTheBundledOnes() = runTest {
        val contract = Json.parseToJsonElement(bundledCatalogData.decodeToString()).jsonObject
        val carriers = contract.getValue("x-carriers").jsonObject.mapValues { (_, carrier) -> JsonObject(carrier.jsonObject - "pageLanguages") }
        val older = JsonObject(contract + ("x-carriers" to JsonObject(carriers))).toString().toByteArray()
        val dynamic = CarrierCatalog(bundledCatalogData, loader = { CarrierCatalog.Response(200, body = older) })
        assertEquals(CarrierCatalogRefreshResult.Updated, dynamic.refresh("https://delivery.example", force = true))
        val parcel = parcel("ZZ000000000ZZ", "Example", CarrierId("gls-de"), "2026-09-10T12:00:00Z")
        assertEquals("https://gls-group.eu/DE/de/paketverfolgung?match=ZZ000000000ZZ", dynamic.trackingLinks(parcel, AppLanguage.De).first().url)
    }

    /** The future catalog as a server answers it, with `guidePages` set to [value], or without it where null. */
    private fun withGuidePages(value: Boolean?): ByteArray {
        val contract = Json.parseToJsonElement(futureCatalogData.decodeToString()).jsonObject
        return (if (value == null) contract else JsonObject(contract + ("guidePages" to JsonPrimitive(value)))).toString().toByteArray()
    }

    /**
     * A carrier is named in the reader's own language where the catalog has it, else in the nearest it has: Portuguese for
     * Brazil's, English for the others.
     */
    @Test
    fun aCarriersNameIsInTheReadersOwnLanguageWhereTheCatalogHasIt() {
        val contract = Json.parseToJsonElement(futureCatalogData.decodeToString()).jsonObject
        val carriers = contract.getValue("x-carriers").jsonObject
        val given = mapOf("en" to "Future Express", "pt" to "Expresso do Futuro", "ru" to "Экспресс будущего")
        val future = JsonObject(
            carriers.getValue("future-express").jsonObject + ("displayNames" to JsonObject(given.mapValues { JsonPrimitive(it.value) })),
        )
        val answer = JsonObject(contract + ("x-carriers" to JsonObject(carriers + ("future-express" to future))))
        val named = CarrierCatalog(answer.toString().toByteArray())
        for ((language, name) in listOf(
            AppLanguage.Ru to "Экспресс будущего", AppLanguage.Uk to "Future Express", AppLanguage.Zh to "Future Express",
            AppLanguage.PtBr to "Expresso do Futuro", AppLanguage.De to "Future Express",
        )) {
            assertEquals(name, named.info(CarrierId("future-express"), language).displayName)
        }
    }

    /**
     * A carrier's own name in the reader's language, as the bundled catalog has it (`displayNames`, none in English) or as
     * the server gives it (`localNames`): the Latin one stays beside it, and both find the carrier and its parcels.
     */
    @Test
    fun aCarriersOwnNameKeepsItsLatinOneBesideIt() {
        val carrier = CarrierId("future-express")
        val contract = Json.parseToJsonElement(futureCatalogData.decodeToString()).jsonObject
        val carriers = contract.getValue("x-carriers").jsonObject
        val localizer = Localizer(AppLanguage.Zh)
        for (field in listOf("displayNames", "localNames")) {
            val future = JsonObject(
                carriers.getValue("future-express").jsonObject + mapOf(
                    field to JsonObject(mapOf("zh" to JsonPrimitive("中通快递"))),
                    "countries" to JsonArray(listOf(JsonPrimitive("CN"))),
                ),
            )
            val answer = JsonObject(contract + ("x-carriers" to JsonObject(carriers + ("future-express" to future))))
            val named = CarrierCatalog(answer.toString().toByteArray())
            val chinese = named.info(carrier, AppLanguage.Zh)
            assertEquals("中通快递", chinese.displayName)
            assertEquals("Future Express", chinese.latinName)
            for (language in AppLanguage.entries - AppLanguage.Zh) {
                assertEquals("Future Express", named.info(carrier, language).displayName)
                assertNull(named.info(carrier, language).latinName)
            }
            // Peek's own words, not a name.
            assertNull(named.info(CarrierId.Unknown, AppLanguage.Zh).latinName)

            val china = TrackingLocation.countryName("CN", AppLanguage.Zh)
            assertEquals("Future Express · $china", CarrierPickerSearch.subtitle(chinese, null, localizer))
            assertEquals("China", CarrierPickerSearch.subtitle(named.info(carrier, AppLanguage.En), null, Localizer(AppLanguage.En)))
            fun found(query: String) = CarrierPickerSearch.search(query, named, AppLanguage.Zh).firstOrNull { it.carrier == carrier }
            assertEquals(0 until 2, found("中通")?.highlight)
            for (query in listOf("future", "express", "futureexp", "xpres")) {
                val result = found(query)
                assertNotNull(query, result)
                assertNull(query, result?.highlight)
                assertNull(query, result?.alias)
            }
            fun letter(language: AppLanguage) =
                CarrierPickerSearch.letterSections(named, language).first { carrier in it.carriers }.letter
            assertEquals("Z", letter(AppLanguage.Zh))
            assertEquals("F", letter(AppLanguage.En))

            fun listed(query: String, language: AppLanguage) = ParcelOrganizer.visible(
                listOf(parcel("TEST", "", carrier, "2026-09-01T00:00:00Z")), query, ParcelStatusFilter.All, null, ParcelSort.Carrier,
                catalog = named, language = language,
            ).size
            assertEquals(1, listed("中通", AppLanguage.Zh))
            assertEquals(1, listed("future exp", AppLanguage.Zh))
            assertEquals(0, listed("中通", AppLanguage.En))

            val number = localizer.text("detail.trackingNumber")
            assertEquals("$number · Future Express", chinese.numberLabel(several = false, localizer))
            assertEquals("中通快递 · Future Express", chinese.numberLabel(several = true, localizer))
            assertEquals(number, named.info(carrier, AppLanguage.En).numberLabel(several = false, localizer))
        }
        assertTrue(LocalNameShown.action in AnalyticsCatalog.bundled!!.actions)
    }

    @Test
    fun aChineseNameIsFiledUnderTheFirstLetterOfItsPinyin() {
        for ((name, letter) in listOf(
            "中通快递" to "Z", "顺丰速运" to "S", "圆通速递" to "Y", "安能物流" to "A", "欧洲邮政" to "O", "百世快递" to "B",
            "德邦快递" to "D", "极兔速递" to "J", "日本邮政" to "R", "厦航货运" to "X", "长荣海运" to "C", "重庆快递" to "C",
            "秘鲁邮政" to "B", "Évri" to "E", "DHL" to "D", "4PX" to "4",
        )) {
            assertEquals(name, letter, CarrierPickerSearch.initial(name, AppLanguage.Zh))
        }
    }

    /** The bundled catalog says nothing of the guides, so a fresh install links none until a server says it serves them. */
    @Test
    fun theBundledCatalogLinksNoGuide() {
        assertFalse(catalog.guidePages)
        assertFalse(CarrierCatalog(bundledCatalogData).guidePages)
    }

    /** `guidePages` from /api/carriers: only `true` turns the guides on; an older server sends nothing, which is off. */
    @Test
    fun aRefreshReadsWhetherTheServerServesItsGuides() = runTest {
        for ((sent, read) in listOf(true to true, false to false, null to false)) {
            val catalog = CarrierCatalog(
                withGuidePages(true),
                loader = { CarrierCatalog.Response(200, headers = mapOf("ETag" to "\"guides-$sent\""), body = withGuidePages(sent)) },
            )
            assertTrue(catalog.guidePagesFlow.value)
            assertEquals(CarrierCatalogRefreshResult.Updated, catalog.refresh("https://delivery.example", force = true))
            assertEquals("$sent", read, catalog.guidePages)
            assertEquals("$sent", read, catalog.guidePagesFlow.value)
            assertEquals("$sent", read, CarrierCatalog(withGuidePages(sent)).guidePages)
        }
    }

    /**
     * The setting is cached with the catalog: a restart keeps it, a 304 (the ETag covers it) leaves it as it is, and a
     * failed refresh too. A later answer that turns the guides off is cached as well.
     */
    @Test
    fun whetherTheServerServesItsGuidesIsCachedWithTheCatalog() = runTest {
        val folder = File(System.getProperty("java.io.tmpdir"), "carrier-catalog-${UUID.randomUUID()}")
        val cacheFile = CarrierCatalog.cacheFile(folder)
        try {
            val first = CarrierCatalog(
                bundledCatalogData,
                cacheFile = cacheFile,
                loader = { CarrierCatalog.Response(200, headers = mapOf("ETag" to "\"guides-on\""), body = withGuidePages(true)) },
            )
            assertFalse(first.guidePages)
            assertEquals(CarrierCatalogRefreshResult.Updated, first.refresh("https://delivery.example", force = true))
            assertTrue(first.guidePages)

            var answer = CarrierCatalog.Response(304, body = ByteArray(0))
            val requests = mutableListOf<CarrierCatalog.Request>()
            val restarted = CarrierCatalog(
                cacheFile = cacheFile,
                loader = { request ->
                    requests += request
                    answer
                },
            )
            assertTrue(restarted.guidePages)
            assertEquals(CarrierCatalogRefreshResult.NotModified, restarted.refresh("https://delivery.example", force = true))
            assertEquals("\"guides-on\"", requests.last().headers["If-None-Match"])
            assertTrue(restarted.guidePages)

            answer = CarrierCatalog.Response(500, body = ByteArray(0))
            assertEquals(CarrierCatalogRefreshResult.Failed, restarted.refresh("https://delivery.example", force = true))
            assertTrue(restarted.guidePages)

            answer = CarrierCatalog.Response(200, headers = mapOf("ETag" to "\"guides-off\""), body = withGuidePages(false))
            assertEquals(CarrierCatalogRefreshResult.Updated, restarted.refresh("https://delivery.example", force = true))
            assertFalse(restarted.guidePagesFlow.value)
            assertFalse(CarrierCatalog(cacheFile = cacheFile).guidePages)
        } finally {
            folder.deleteRecursively()
        }
    }

    @Test
    fun refreshedDefinitionsReplaceRememberedDetections() = runTest {
        val catalog = CarrierCatalog(
            bundledCatalogData,
            loader = { CarrierCatalog.Response(200, body = futureCatalogData) },
        )
        val futureCarrier = CarrierId("future-express")
        val link = "https://tracking.future.example/FX12345678"
        assertNotEquals(futureCarrier, catalog.detect("FX12345678").carrier)
        assertNotEquals(futureCarrier, catalog.parse(link).carrier)

        val result = catalog.refresh("https://delivery.example", force = true)
        assertEquals(CarrierCatalogRefreshResult.Updated, result)
        assertEquals(futureCarrier, catalog.detect("FX12345678").carrier)
        assertEquals(futureCarrier, catalog.parse(link).carrier)
    }

    /** A new catalog is read and checked beside the thread that asked, the main one, which goes on meanwhile. */
    @Test
    fun aNewCatalogIsReadWhileTheCallersThreadGoesOn() = runTest {
        var turned = false
        val catalog = CarrierCatalog(
            bundledCatalogData,
            loader = {
                launch { turned = true }
                CarrierCatalog.Response(200, body = futureCatalogData)
            },
        )
        assertEquals(CarrierCatalogRefreshResult.Updated, catalog.refresh("https://delivery.example", force = true))
        assertTrue(turned)
    }

    @Test
    fun rejectsAnInvalidRemoteCatalogAndKeepsTheBundledDefinitions() = runTest {
        val original = CarrierCatalog(
            bundledCatalogData,
            loader = {
                val invalid = "{\"x-carriers\":{}}".toByteArray()
                CarrierCatalog.Response(200, body = invalid)
            },
        )

        val result = original.refresh("https://delivery.example", force = true)
        assertEquals(CarrierCatalogRefreshResult.Failed, result)
        assertEquals("Amazon Logistics", original.info(CarrierId.AmazonLogistics).displayName)
    }

    @Test
    fun aCarrierThisBuildCannotReadKeepsItsDefinitionWhileTheOthersRefresh() = runTest {
        val catalog = CarrierCatalog(
            bundledCatalogData,
            loader = { CarrierCatalog.Response(200, body = unreadableCarrierCatalogData) },
        )
        val bundledName = catalog.info(CarrierId.Dpd).displayName

        val result = catalog.refresh("https://delivery.example", force = true)
        assertEquals(CarrierCatalogRefreshResult.Updated, result)
        assertEquals("Future Express", catalog.info(CarrierId("future-express")).displayName)
        // DPD now asks for an input this build does not know.
        assertEquals(bundledName, catalog.info(CarrierId.Dpd).displayName)
    }

    @Test
    fun jAndTAsksForTheLastFourDigitsOfAPhoneAsAnOptionalField() {
        val catalog = CarrierCatalog(phoneDigitsCatalogData)
        val requirements = catalog.requirements(CarrierId.JAndTMx, trackingNumber = "JMX000000000001")
        assertEquals(listOf(CarrierRequirement.Field.PhoneDigits), requirements.map { it.field })
        val digits = requirements.first()
        assertTrue(digits.isOptional)
        assertEquals(true, digits.showsMore)
        assertEquals("numeric", digits.inputMode)
        // Typed on the number keys and kept to four digits.
        assertEquals("0472", digits.normalizedValue(" 04 72 9"))
        assertTrue(digits.accepts("0472"))
        assertFalse(digits.accepts("472"))
        assertFalse(digits.accepts("04729"))
        assertTrue("The parcel is saved without them", digits.isSatisfied(" "))
        assertFalse(digits.isSatisfied("47"))
        // No other carrier asks for them.
        assertEquals(listOf(CarrierRequirement.Field.DpdPostcode), catalog.requirements(CarrierId.Dpd, trackingNumber = "06080000000002").map { it.field })
    }

    /**
     * DHL reads the delivery postcode only to name the place where a parcel waits: Add never asks for it, the carrier
     * change does while the page asks for it, and keeps the one the parcel has.
     */
    @Test
    fun dhlsPostcodeIsAskedInTheCarrierChangeOnlyForAParcelThatWaits() {
        val catalog = CarrierCatalog(pickupInputCatalogData)
        val number = "00340434000000000012"
        assertTrue(catalog.requirements(CarrierId.Dhl, trackingNumber = number).isEmpty())
        assertEquals(5, catalog.pickupPostcodeField(CarrierId.Dhl, number)?.maxLength)
        assertNull(catalog.pickupPostcodeField(CarrierId.Dpd, "06080000000002"))
        assertNull("DHL takes any country's", catalog.givenPostcodeCountry(GivenPostcode(CarrierId.Dhl, "10115")))

        val parcel = makeParcel(trackingNumber = number).copy(carrier = CarrierId.Dhl)
        assertTrue(catalog.changeRequirements(CarrierId.Dhl, parcel).isEmpty())

        // Asked on the parcel's page.
        val waiting = parcel.copy(pickupPostcodeAsked = true)
        val asked = catalog.changeRequirements(CarrierId.Dhl, waiting).single()
        assertEquals(CarrierRequirement.Field.DpdPostcode, asked.field)
        assertTrue(asked.accepts("10115"))
        assertFalse(asked.accepts("8001"))
        assertTrue("The parcel is saved without it", asked.isSatisfied(""))
        assertEquals("detail.postcodeNamesPickup", catalog.changePostcodeHelpKey(CarrierId.Dhl, waiting))
        assertEquals("Another carrier asks as in Add", listOf(CarrierRequirement.Field.DpdPostcode), catalog.changeRequirements(CarrierId.Dpd, waiting).map { it.field })
        assertEquals(catalog.optionalPostcodeHelpKey(CarrierId.Dpd), catalog.changePostcodeHelpKey(CarrierId.Dpd, waiting))

        // Given: its field stays, whatever the service asks, and takes one from another country as it stands.
        val given = parcel.copy(dpdPostcode = "10115")
        assertEquals(listOf<Int?>(5), catalog.changeRequirements(CarrierId.Dhl, given).map { it.maxLength })
        assertEquals("detail.postcodeNamesPickup", catalog.changePostcodeHelpKey(CarrierId.Dhl, given))
        assertTrue(catalog.changeRequirements(CarrierId.Dhl, parcel.copy(dpdPostcode = "SW1A 1AA")).single().accepts("SW1A 1AA"))
        assertTrue(catalog.changeRequirements(CarrierId.Unknown, given).isEmpty())

        // DHL itself asked for it, to tell shipments with the same number apart.
        val needed = parcel.copy(syncError = "carrier:input_required")
        assertTrue(catalog.changeRequirements(CarrierId.Dhl, needed).single().accepts("SW1A 1AA"))
        assertEquals(catalog.optionalPostcodeHelpKey(CarrierId.Dhl), catalog.changePostcodeHelpKey(CarrierId.Dhl, needed))
    }

    /** The build before read the field over and cached the catalog without it, beside its ETag: the cache's name changed. */
    @Test
    fun aCatalogWithDhlsPickupFieldIsCachedWithIt() = runTest {
        val cacheFile = File.createTempFile("carrier-catalog", ".json")
        try {
            val catalog = CarrierCatalog(
                bundledCatalogData,
                cacheFile = cacheFile,
                loader = { CarrierCatalog.Response(200, headers = mapOf("ETag" to "\"pickup-v1\""), body = pickupInputCatalogData) },
            )
            assertEquals(CarrierCatalogRefreshResult.Updated, catalog.refresh("https://delivery.example", force = true))
            assertNotNull(CarrierCatalog(cacheFile = cacheFile).pickupPostcodeField(CarrierId.Dhl, "00340434000000000012"))
        } finally {
            cacheFile.delete()
        }
    }

    /** The catalog the app ships: J&T Express Mexico and China read, each with the digits as an optional field. */
    @Test
    fun theBundledCatalogReadsJAndTsPhoneDigits() {
        for ((carrier, number) in listOf(CarrierId.JAndTMx to "JMX000000000001", CarrierId.JAndTCn to "JT0000000000001")) {
            val requirement = catalog.requirements(carrier, trackingNumber = number).single()
            assertEquals(CarrierRequirement.Field.PhoneDigits, requirement.field)
            assertTrue(requirement.isOptional)
            assertEquals(true, requirement.showsMore)
        }
    }

    /**
     * JT and 13 digits fit J&T and J&T China, and only J&T China shows the number with the phone's digits and asks for
     * nothing else: it is the one candidate that does. Mondial Relay asks for a postcode instead.
     */
    @Test
    fun theOneCandidateThatShowsANumberOnlyWithThePhonesDigits() {
        val number = "JT0805136742918"
        val candidates = catalog.detect(number).candidates
        assertTrue(CarrierId.JAndT in candidates && CarrierId.JAndTCn in candidates)
        assertEquals(CarrierId.JAndTCn, catalog.phoneDigitsCandidate(candidates, number))
        assertNull(catalog.phoneDigitsCandidate(listOf(CarrierId.JAndT), number))
        // Two that do: neither is the one.
        assertNull(catalog.phoneDigitsCandidate(listOf(CarrierId.JAndTCn, CarrierId.JAndTMx), number))
        assertNull(catalog.phoneDigitsCandidate(catalog.detect("30517294").candidates, "30517294"))
    }

    /** The bundled catalog as a server sends it with these `carrierPages` (JSON), saying whether it serves its pages. */
    private fun withCarrierPages(pages: String, guidePages: Boolean = true): ByteArray {
        val contract = Json.parseToJsonElement(bundledCatalogData.decodeToString()).jsonObject
        val fields = mapOf("guidePages" to JsonPrimitive(guidePages), "carrierPages" to Json.parseToJsonElement(pages))
        return JsonObject(contract + fields).toString().toByteArray()
    }

    /**
     * `carrierPages` from /api/carriers, one page at a time: an entry this build cannot read is left out, and a field that
     * isn't an object reads as none. A restart keeps them with the cached catalog, and a 304 leaves them as they are.
     */
    @Test
    fun aRefreshReadsTheCarriersPagesAndCachesThem() = runTest {
        assertTrue(catalog.carrierPages.isEmpty())
        val folder = File(System.getProperty("java.io.tmpdir"), "carrier-catalog-${UUID.randomUUID()}")
        val cacheFile = CarrierCatalog.cacheFile(folder)
        try {
            val pages = """{"swiss-post": {"page": "swiss-post", "statuses": [], "claim": "https://claims.example/swiss-post"},
                "dhl": {"claim": "https://claims.example/dhl"}, "ups": 3}"""
            val first = CarrierCatalog(
                bundledCatalogData,
                cacheFile = cacheFile,
                loader = { CarrierCatalog.Response(200, headers = mapOf("ETag" to "\"pages-v1\""), body = withCarrierPages(pages)) },
            )
            assertTrue(first.carrierPages.isEmpty())
            assertEquals(CarrierCatalogRefreshResult.Updated, first.refresh("https://delivery.example", force = true))
            val read = mapOf("swiss-post" to CarrierSitePage("swiss-post", "https://claims.example/swiss-post"))
            assertEquals(read, first.carrierPages)

            val restarted = CarrierCatalog(cacheFile = cacheFile, loader = { CarrierCatalog.Response(304, body = ByteArray(0)) })
            assertEquals(read, restarted.carrierPages)
            assertEquals(CarrierCatalogRefreshResult.NotModified, restarted.refresh("https://delivery.example", force = true))
            assertEquals(read, restarted.carrierPages)
            assertTrue(CarrierCatalog(withCarrierPages("[]")).carrierPages.isEmpty())
        } finally {
            folder.deleteRecursively()
        }
    }

    /**
     * A parcel shown delivered that never came links the claim page of the carrier that has it, else of the one it is
     * filed under: only an https address with a host, and only where the site serves the carriers' pages.
     */
    @Test
    fun aClaimLinkIsTheCarriersOwnHttpsPage() {
        val pages = """{"swiss-post": {"page": "swiss-post", "claim": "https://claims.example/swiss-post"},
            "dhl": {"page": "dhl", "claim": "http://claims.example/dhl"}, "ups": {"page": "ups", "claim": "https:///ups"}}"""
        val served = CarrierCatalog(withCarrierPages(pages))
        fun parcel(carrier: CarrierId, active: CarrierId? = null, original: CarrierId? = null) = parcel(
            "TESTCLAIM0001", "Parcel", carrier, "2026-09-07T13:00:00Z",
            carrierData = active?.let { CarrierData(activeTrackingCarrier = it, originalCarrier = original) },
        )
        val swissPost = served.claimLink(parcel(CarrierId.SwissPost), AppLanguage.Fr)
        assertEquals("https://claims.example/swiss-post", swissPost?.url)
        assertEquals(served.info(CarrierId.SwissPost, AppLanguage.Fr).displayName, swissPost?.name)
        // The carrier that has the parcel first, then the one it is filed under.
        assertEquals(CarrierId.SwissPost, served.claimLink(parcel(CarrierId.Dhl, active = CarrierId.SwissPost, original = CarrierId.Dhl), AppLanguage.En)?.carrier)
        assertEquals(CarrierId.SwissPost, served.claimLink(parcel(CarrierId.SwissPost, active = CarrierId.Ups, original = CarrierId.SwissPost), AppLanguage.En)?.carrier)
        // Not over plain http, nor without a host, nor for a carrier with none.
        assertNull(served.claimLink(parcel(CarrierId.Dhl), AppLanguage.En))
        assertNull(served.claimLink(parcel(CarrierId.Ups), AppLanguage.En))
        assertNull(served.claimLink(parcel(CarrierId.Fedex), AppLanguage.En))
        assertNull(CarrierCatalog(withCarrierPages(pages, guidePages = false)).claimLink(parcel(CarrierId.SwissPost), AppLanguage.En))
    }

    /**
     * A build before the field could not read J&T's definition, so it kept its old one beside the new ETag: the cache's
     * name changed with the field, and a cache this build writes keeps it.
     */
    @Test
    fun aCatalogWithThePhoneDigitsRefreshesAndIsCachedWithThem() = runTest {
        val folder = File(System.getProperty("java.io.tmpdir"), "carrier-catalog-${UUID.randomUUID()}")
        val cacheFile = CarrierCatalog.cacheFile(folder)
        try {
            assertEquals("carrier-catalog-v12.json", cacheFile.name)
            val catalog = CarrierCatalog(
                bundledCatalogData,
                cacheFile = cacheFile,
                loader = { CarrierCatalog.Response(200, headers = mapOf("ETag" to "\"digits-v1\""), body = phoneDigitsCatalogData) },
            )

            assertEquals(CarrierCatalogRefreshResult.Updated, catalog.refresh("https://delivery.example", force = true))
            assertEquals(
                listOf(CarrierRequirement.Field.PhoneDigits),
                catalog.requirements(CarrierId.JAndTMx, trackingNumber = "JMX000000000001").map { it.field },
            )

            val cached = CarrierCatalog(cacheFile = cacheFile)
            val requirement = cached.requirements(CarrierId.JAndTMx, trackingNumber = "JMX000000000001").single()
            assertEquals(CarrierRequirement.Field.PhoneDigits, requirement.field)
            assertTrue(requirement.isOptional)
            assertEquals(true, requirement.showsMore)
        } finally {
            folder.deleteRecursively()
        }
    }

    /**
     * The catalog the app ships with is the shared one (`npm run ios:resources`), and this build reads every carrier in
     * it: one it cannot read, such as one asking for a requirement field it has no case for, would be left out of the
     * app as a newer server catalog's is, and its numbers detected as another carrier's.
     */
    @Test
    fun theBundledCatalogReadsEveryCarrier() {
        val carriers = Json.parseToJsonElement(bundledCatalogData.decodeToString()).jsonObject.getValue("x-carriers").jsonObject
        val unreadable = carriers.mapNotNull { (key, entry) ->
            runCatching { ApiJson.decodeFromJsonElement(CarrierDefinition.serializer(), entry) }.exceptionOrNull()
                ?.let { "$key: ${it.message?.lineSequence()?.firstOrNull()}" }
        }
        assertEquals(unreadable.joinToString("\n"), emptyList<String>(), unreadable)
        assertEquals(carriers.keys, catalog.definitions.keys.map { it.rawValue }.toSet())
    }

    /**
     * The server sends the bundled catalog without indentation, and less what the apps read no differently. Builds
     * before the 16 MiB limit refuse more than 4 MiB, so it must stay below that with a margin while they are in use,
     * or their every refresh fails and they keep the catalog they have: 3.5 MiB, as the server's route test checks.
     */
    @Test
    fun theCatalogStaysBelowTheRefreshLimit() {
        val compact = Json.parseToJsonElement(bundledCatalogData.decodeToString()).toString().toByteArray()
        assertTrue(compact.size < 4 * 1_024 * 1_024 / 8 * 7)
    }

    /** A catalog over the 4 MiB earlier builds refused is read; one over the limit is refused, and the app keeps its own. */
    @Test
    fun aCatalogOverFourMiBRefreshesAndOneOverTheLimitIsRefused() = runTest {
        // JSON allows any run of spaces after the value.
        fun padded(size: Int) = futureCatalogData + ByteArray(size - futureCatalogData.size) { ' '.code.toByte() }
        val futureCarrier = CarrierId("future-express")
        val large = padded(5 * 1_024 * 1_024)
        val read = CarrierCatalog(bundledCatalogData, loader = { CarrierCatalog.Response(200, body = large) })
        assertEquals(CarrierCatalogRefreshResult.Updated, read.refresh("https://delivery.example", force = true))
        assertEquals("Future Express", read.info(futureCarrier).displayName)

        val tooLarge = padded(CarrierCatalog.maximumResponseBytes + 1)
        val refused = CarrierCatalog(bundledCatalogData, loader = { CarrierCatalog.Response(200, body = tooLarge) })
        assertEquals(CarrierCatalogRefreshResult.Failed, refused.refresh("https://delivery.example", force = true))
        assertNotEquals("Future Express", refused.info(futureCarrier).displayName)
    }

    /** Link rules read as in the shared engine's `parseTrackingInput`. */
    @Test
    fun linkRulesReadAsInTheSharedEngine() {
        val links = CarrierCatalog(linkRulesCatalogData)
        val bare = CarrierId("bare-post")
        val market = CarrierId("market-one")
        val page = CarrierId("page-post")
        val portal = CarrierId("portal-post")

        // A portal that puts the number alone in the query.
        val query = links.parse("https://bare.example/track?BP12345678")
        assertEquals("BP12345678", query.trackingNumber)
        assertEquals(bare, query.carrier)

        // A marketplace link names its own carrier only for that carrier's numbers.
        assertEquals(market, links.parse("https://market.example/track?numer=MO12345678").carrier)
        assertEquals(bare, links.parse("https://market.example/track?numer=BP12345678").carrier)

        // A host that is also the number's carrier's own page names that carrier.
        assertEquals(page, links.parse("https://portal.example/t/PP123456789").carrier)
        assertEquals(portal, links.parse("https://portal.example/T/QQ123456789").carrier)

        // A link that defers to the number keeps two carriers the number fits for the user.
        val shared = links.parse("https://net.example/?id=N1234567890")
        assertEquals(CarrierId.Unknown, shared.carrier)
        assertEquals(CarrierMatch.Confidence.Low, shared.confidence)
        assertEquals(setOf(CarrierId("net-a"), CarrierId("net-b")), shared.candidates.toSet())
    }

    @Test
    fun aHiddenNumberLinksToTheCarriersSearchPage() {
        var parcel = parcel("", "Parcel", CarrierId.SwissPost, "2026-09-07T13:00:00Z")
        val link = catalog.searchLink(parcel, AppLanguage.Fr)
        assertNotNull(link)
        assertEquals("https://www.post.ch/de/empfangen/sendung-verfolgen?lang=fr", link!!.url)
        // A carrier with no page to type the number in has no link.
        parcel = parcel.copy(carrier = CarrierId.AmazonLogistics)
        assertNull(bundledWithPages(mapOf(CarrierId.AmazonLogistics to mapOf(CarrierPage.Search to null))).searchLink(parcel, AppLanguage.Fr))
    }

    @Test
    fun aCarrierHasAWebsiteWithATrackingPageASearchPageOrAHelpPage() {
        assertTrue(catalog.hasWebsite(CarrierId.SwissPost))
        // A carrier with a help page alone has one; a carrier with no page at all has none. Which pages a live carrier
        // has is the scraper catalog's to change.
        val dachser = CarrierId("dachser")
        val ktd = CarrierId("ktd")
        val pages = bundledWithPages(
            mapOf(
                dachser to mapOf(CarrierPage.Tracking to null, CarrierPage.Search to null, CarrierPage.Help to "https://help.example/"),
                ktd to mapOf(CarrierPage.Tracking to null, CarrierPage.Search to null, CarrierPage.Help to null),
            ),
        )
        assertNull(pages.info(dachser).trackingUrlTemplate)
        assertTrue(pages.hasWebsite(dachser))
        assertFalse(pages.hasWebsite(ktd))
    }

    @Test
    fun aQuietParcelLinksItsCarriersHelpAndSaysWhatItsTrackingLeavesOut() {
        var parcel = parcel("100000000000000001", "Parcel", CarrierId.SpringGDS, "2026-09-07T13:00:00Z")
        // PostNL's tracker names no carrier abroad for Spring's 18-digit numbers.
        assertTrue(catalog.hidesDestinationLeg(parcel))
        assertEquals("PostNL", catalog.helpLink(parcel, AppLanguage.En)?.name)
        parcel = parcel.copy(trackingNumber = "RR123456785NL")
        assertFalse(catalog.hidesDestinationLeg(parcel))
        // Swiss Post's help page follows the reader's language.
        parcel = parcel.copy(carrier = CarrierId.SwissPost)
        val help = catalog.helpLink(parcel, AppLanguage.It)
        assertNotNull(help)
        assertEquals("https://www.post.ch/de/hilfe-und-kontakt/empfangen?lang=it", help!!.url)
        // A carrier with no help page has no link.
        parcel = parcel.copy(carrier = CarrierId.Yunexpress)
        assertNull(bundledWithPages(mapOf(CarrierId.Yunexpress to mapOf(CarrierPage.Help to null))).helpLink(parcel, AppLanguage.En))
    }

    // The scraper's goldens and the front door's examples.

    @Serializable
    private data class GoldenEntry(
        val input: String,
        val carrier: String,
        val confidence: String,
        val candidates: List<String>,
        val preferred: List<String>? = null,
        val asked: List<String>? = null,
    )

    /**
     * The scraper's published detection corpus records what the TypeScript engine answers for every sample number;
     * the port must agree, the candidates in its order.
     */
    @Test
    fun detectionMatchesTheSharedGoldenFile() {
        val entries = ApiJson.decodeFromString(ListSerializer(GoldenEntry.serializer()), SharedResources.text("DetectionGolden.json"))
        assertTrue(entries.size > 100)
        val mismatches = mutableListOf<String>()
        for (entry in entries) {
            val match = catalog.detect(entry.input)
            val confidence = when (match.confidence) {
                CarrierMatch.Confidence.High -> "high"
                CarrierMatch.Confidence.Low -> "low"
                CarrierMatch.Confidence.None -> "none"
            }
            val candidates = match.candidates.map { it.rawValue }
            val preferred = match.preferred.map { it.rawValue }
            if (match.carrier.rawValue != entry.carrier || confidence != entry.confidence ||
                candidates != entry.candidates || preferred != (entry.preferred ?: emptyList<String>())
            ) {
                mismatches += "${entry.input}: expected ${entry.carrier}/${entry.confidence} ${entry.candidates} " +
                    "${entry.preferred ?: emptyList<String>()}, got ${match.carrier.rawValue}/$confidence $candidates $preferred"
            }
            // The catalog's static candidate order follows the shared engine.
            val asked = catalog.recognitionCandidates(entry.input).map { it.rawValue }
            if (asked != (entry.asked ?: emptyList<String>())) {
                mismatches += "${entry.input}: expected to ask ${entry.asked ?: emptyList<String>()}, got $asked"
            }
        }
        assertEquals(mismatches.take(10).joinToString("\n"), emptyList<String>(), mismatches)
    }

    @Serializable
    private data class ParseGoldenEntry(
        val input: String,
        val trackingNumber: String,
        val carrier: String,
        val confidence: String,
        val candidates: List<String>,
        val source: String,
        val trackingUrl: String? = null,
        val gap: String? = null,
    )

    /**
     * What the scraper's parser makes of every input its own tests hand it (`npm run ios:resources` answers
     * shared/parse-inputs.json); the port must read each the same, but for those shared/parse-gaps.json lists, its
     * candidates in the same order, as in the detection golden.
     */
    @Test
    fun parsingMatchesTheSharedGoldenFile() {
        val entries = ApiJson.decodeFromString(ListSerializer(ParseGoldenEntry.serializer()), SharedResources.text("ParseGolden.json"))
        assertTrue(entries.size > 1000)
        val mismatches = entries.filter { it.gap == null }.mapNotNull { entry ->
            val match = catalog.parse(entry.input)
            val confidence = when (match.confidence) {
                CarrierMatch.Confidence.High -> "high"
                CarrierMatch.Confidence.Low -> "low"
                CarrierMatch.Confidence.None -> "none"
            }
            val read = listOf(match.trackingNumber, match.carrier.rawValue, confidence, match.source.rawValue,
                match.candidates.map { it.rawValue }.toString(), match.trackingUrl.toString())
            val expected = listOf(entry.trackingNumber, entry.carrier, entry.confidence, entry.source,
                entry.candidates.toString(), entry.trackingUrl.toString())
            if (read == expected) null else "${entry.input}: expected $expected, got $read"
        }
        assertEquals(mismatches.take(10).joinToString("\n"), emptyList<String>(), mismatches)
    }

    // Synthetic numbers.
    @Test
    fun aNumberReadsWholeHoweverItWasCopied() {
        for (typed in listOf("1Z999AA1–0123–4567–84", "1Z999AA1—0123—4567—84", "１Ｚ９９９ＡＡ１０１２３４５６７８４", "1Z999AA10123456784\u200B", "\u200E1Z999AA10123456784")) {
            assertEquals(typed, "1Z999AA10123456784", CarrierCatalog.normalize(typed))
            assertEquals(typed, CarrierId.Ups, catalog.detect(typed).carrier)
            assertEquals(typed, "1Z999AA10123456784", CarrierCatalog.normalize(catalog.readTrackingInput(typed).trackingNumber))
        }
        assertEquals("AB12-CD34", CarrierCatalog.carrierTrackingNumber("ＡＢ１２–ＣＤ３４", CarrierId("iqfulfillment")))
    }

    // Synthetic numbers.
    @Test
    fun aPostalNumberReadsWithItsCountryBehindALongDash() {
        for (text in listOf(
            "RR–123456785–DE", "RR123456785–DE", "RR 123 456 785–DE", "RR–123–456–785–DE", "Your parcel RR–123456785–DE has left", "Sendungsnummer: RR—123456785—DE.",
        )) {
            val read = catalog.readTrackingInput(text)
            assertEquals(text, "RR123456785DE", CarrierCatalog.normalize(read.trackingNumber))
            assertEquals(text, CarrierMatch.Confidence.High, read.confidence)
        }
        for ((text, number) in listOf(
            "Tracking number 1234567891–UK delivery" to "1234567891", "1Z999AA10123456784–UK" to "1Z999AA10123456784",
            "Your parcel RR123456785DE–UK to DE" to "RR123456785DE",
        )) {
            assertEquals(text, number, CarrierCatalog.normalize(catalog.readTrackingInput(text).trackingNumber))
        }
    }

    // Synthetic numbers.
    @Test
    fun aNumberReadsBesideItsCarriersNameWhicheverDashStandsBetween() {
        for (text in listOf("DHL – 384756102938", "384756102938 — DHL", "384756102938–DHL", "DHL—384756102938")) {
            val read = catalog.readTrackingInput(text)
            assertEquals(text, "384756102938", read.trackingNumber)
            assertEquals(text, CarrierId.Dhl, read.carrier)
            assertEquals(text, CarrierMatch.Confidence.High, read.confidence)
        }
    }

    // Synthetic numbers.
    @Test
    fun aNumberReadsInsideThePunctuationItWasCopiedWith() {
        for (text in listOf("1234567891,", "(1234567891)", "\"1234567891\"", "„1234567891“", "• 1234567891", "#1234567891", "[1234567891];")) {
            val read = catalog.readTrackingInput(text)
            assertEquals(text, "1234567891", read.trackingNumber)
            assertEquals(text, TrackingInputMatch.Source.Number, read.source)
        }
        // A shop's order, brackets that are part of a number, and marks alone.
        for ((text, number) in listOf("#1234" to "", "123456789012(8)" to "123456789012(8)", "()" to "", "\"1\"" to "")) {
            assertEquals(text, number, catalog.readTrackingInput(text).trackingNumber)
        }
    }

    // Synthetic numbers.
    @Test
    fun theGroupsAfterALabelReadTogetherWhereACarrierSurelyClaimsThem() {
        for ((groups, carrier) in listOf(
            "Z 123 4567 890" to "packeta",
            "RA 00012345678" to "poste-italiane",
            "YT 2512 3456 7890 1234" to "yunexpress",
            "3S ABCD 123456789" to "spring-gds",
            "6A 12345 67890 5" to "la-poste",
            "9400 1112 0255 5500 0000 08" to "usps",
            "4209 0210 9400 1112 0255 5500 0000 08" to "usps",
        )) {
            for (text in listOf("Tracking number: $groups", "Hello,\nTracking number: $groups for your 2 orders", "Tracking number: $groups 12 boxes")) {
                val read = catalog.readTrackingInput(text)
                assertEquals(text, groups.replace(" ", ""), read.trackingNumber.replace(" ", ""))
                assertEquals(text, CarrierId(carrier), read.carrier)
            }
        }
        // A count, a phone's number or a later label's groups are no part of it.
        for ((text, number) in listOf(
            "Tracking number: CC10 0001 234 2 boxes" to "CC100001234",
            "Tracking number: AB12345678\nPaket DE89 3704 0044 0532 0130 00" to "AB12345678",
            "Tracking: H1234567 030 12345678" to "H1234567",
        )) assertEquals(text, number, catalog.readTrackingInput(text).trackingNumber)
    }

    // Synthetic numbers.
    @Test
    fun aPostalNumberKeepsASmallWordAsItsCountryOnlyWhereNothingElseIsRead() {
        for ((text, number) in listOf(
            "Your parcel RR123456785 is on its way." to "RR123456785",
            "RR123456785 de ist unterwegs" to "RR123456785 de",
            "Paket RR 123 456 785 de ist da" to "RR 123 456 785 de",
        )) assertEquals(text, number, catalog.readTrackingInput(text).trackingNumber)
    }

    // Synthetic numbers.
    @Test
    fun aCopyButtonsWordIsNoPartOfTheNumberBesideIt() {
        for (word in listOf("Copied!", " Copy", " kopieren", " 复制")) {
            val read = catalog.readTrackingInput("01234567890128$word")
            assertEquals(word, "01234567890128", read.trackingNumber)
            assertEquals(word, TrackingInputMatch.Source.Number, read.source)
        }
    }

    // Synthetic numbers.
    @Test
    fun aPhoneNumberOrYearsBehindALongDashAreNoParcel() {
        for (dash in listOf("–", "—")) {
            for (behind in listOf("030 12345678", "0800 1234567", "06 12 34 56 78", "+49 30 12345678", "Tel. 030 12345678", "2025${dash}2026", "2026")) {
                for (text in listOf("Tracking number: 1234567891 $dash $behind", "1Z999AA10123456784 $dash $behind", "1Z999AA10123456784$dash$behind")) {
                    val number = if ("1Z" in text) "1Z999AA10123456784" else "1234567891"
                    assertEquals(text, number, CarrierCatalog.normalize(catalog.readTrackingInput(text).trackingNumber))
                    assertEquals(text, emptyList<String>(), catalog.severalNumbers(text, "DE").map { it.normalized })
                }
            }
            for (text in listOf("Garantie 2025${dash}2026", "© 2019${dash}2026 Shop GmbH", "Kundenservice $dash 0800 1234567")) {
                assertEquals(text, "", catalog.readTrackingInput(text).trackingNumber)
            }
        }
    }

    /**
     * The scraper's published checksum vectors record what each TypeScript validator answers for synthetic inputs;
     * the checksum of the same id must agree.
     */
    @Test
    fun checksumsMatchTheSharedVectors() {
        val file = Json.parseToJsonElement(SharedResources.text("ChecksumVectors.json")).jsonObject
        assertEquals(1, file.getValue("version").jsonPrimitive.int)
        val vectors = file.getValue("vectors").jsonObject.mapValues { (_, list) ->
            list.jsonArray.map { pair ->
                val values = pair.jsonArray
                // A vector is an input and its answer.
                assertEquals(2, values.size)
                values[0].jsonPrimitive.content to values[1].jsonPrimitive.boolean
            }
        }
        assertFalse(vectors.isEmpty())
        val mismatches = mutableListOf<String>()
        for ((id, pairs) in vectors.entries.sortedBy { it.key }) {
            for ((input, expected) in pairs) {
                val shown = Json.encodeToString(String.serializer(), input)
                val passes = CarrierCatalog.checksumPasses(id, input)
                if (passes == null) {
                    mismatches += "$id $shown: the app does not know this checksum"
                    break
                }
                if (passes != expected) mismatches += "$id $shown: expected $expected, got $passes"
            }
        }
        assertEquals(mismatches.take(10).joinToString("\n"), emptyList<String>(), mismatches)
    }

    @Serializable
    private data class ReadingExample(
        val text: String,
        val shop: OrderShop? = null,
        /** The tracking number read, or none. */
        val number: String? = null,
        /** The carrier that claims the number read instead, with certainty. */
        val carrier: String? = null,
        /** Whether the number read is a pickup code, which Add holds back. */
        val pickup: Boolean? = null,
    )

    @Serializable
    private data class ReadingExamples(val examples: List<ReadingExample>)

    /**
     * The front door's examples (shared/reading.json): Add reads the same number out of a message and holds back
     * the same order numbers.
     */
    @Test
    fun textReadsAsTheFrontDoorReadsIt() {
        val file = ApiJson.decodeFromString(ReadingExamples.serializer(), SharedResources.text("Reading.json"))
        assertEquals(
            listOf(OrderShop.Amazon, OrderShop.Shein, OrderShop.Shopee, OrderShop.Temu, OrderShop.MercadoLibre),
            CarrierCatalog.orderNumbers.map { it.shop },
        )
        assertFalse(CarrierCatalog.candidatePatterns.isEmpty())
        assertTrue(file.examples.size > 40)
        val mismatches = mutableListOf<String>()
        fun quoted(value: String) = Json.encodeToString(String.serializer(), value)
        for (example in file.examples) {
            val text = quoted(example.text)
            val order = catalog.order(example.text)
            if (order != example.shop) {
                mismatches += "$text: expected ${example.shop?.rawValue ?: "no shop"}, got ${order?.rawValue ?: "no shop"}"
            }
            val match = catalog.read(example.text)
            val number = example.number
            if (number != null && match.trackingNumber != number) {
                mismatches += "$text: expected to read ${quoted(number)}, got ${quoted(match.trackingNumber)}"
            }
            val carrier = example.carrier
            if (carrier != null && (match.carrier.rawValue != carrier || match.confidence != CarrierMatch.Confidence.High)) {
                mismatches += "$text: expected $carrier to claim it, got ${match.carrier.rawValue}/${match.confidence}"
            }
            val pickup = example.pickup
            if (pickup != null && CarrierCatalog.isPickupCode(CarrierCatalog.normalize(match.trackingNumber)) != pickup) {
                mismatches += "$text: expected ${if (pickup) "a pickup code" else "no pickup code"}"
            }
        }
        assertEquals(mismatches.take(10).joinToString("\n"), emptyList<String>(), mismatches)
        // Each shop's notice is the front door's, in every language.
        val languages = Json.decodeFromString(
            MapSerializer(String.serializer(), MapSerializer(String.serializer(), String.serializer())),
            SharedResources.text("Localization.json"),
        )
        for ((language, messages) in languages) {
            for ((shop, _) in CarrierCatalog.orderNumbers) {
                assertNotNull("$language $shop", messages["door.order.${shop.rawValue}.title"])
                assertNotNull("$language $shop", messages["door.order.${shop.rawValue}.body"])
            }
        }
    }

    @Serializable
    private data class UnrecognizedExample(val text: String, val number: String, val unrecognized: Boolean = false)

    @Serializable
    private data class UnrecognizedExamples(val unrecognized: List<UnrecognizedExample>)

    /**
     * The web's Add examples (shared/reading.json): an ID of 6 to 40 letters alone that no carrier's rule claims is
     * read as typed, under no carrier, and nothing else is.
     */
    @Test
    fun anIdNoCarrierRecognizesReadsAsTheWebReadsIt() {
        val file = ApiJson.decodeFromString(UnrecognizedExamples.serializer(), SharedResources.text("Reading.json"))
        assertTrue(file.unrecognized.size > 10)
        val mismatches = mutableListOf<String>()
        fun quoted(value: String) = Json.encodeToString(String.serializer(), value)
        for (example in file.unrecognized) {
            val match = catalog.readTrackingInput(example.text)
            val text = quoted(example.text)
            if (match.trackingNumber != example.number) {
                mismatches += "$text: expected to read ${quoted(example.number)}, got ${quoted(match.trackingNumber)}"
            }
            if (match.unrecognized != example.unrecognized) mismatches += "$text: expected unrecognized=${example.unrecognized}"
            if (example.unrecognized && (match.carrier != CarrierId.Unknown || match.confidence != CarrierMatch.Confidence.None ||
                    match.source != TrackingInputMatch.Source.Number)) {
                mismatches += "$text: expected no carrier from the number, got ${match.carrier.rawValue}/${match.confidence}/${match.source}"
            }
            if (catalog.unrecognizedTrackingNumber(example.text) != example.unrecognized) {
                mismatches += "$text: expected unrecognizedTrackingNumber=${example.unrecognized}"
            }
        }
        assertEquals(mismatches.joinToString("\n"), emptyList<String>(), mismatches)
    }

    @Serializable
    private data class CheckDigitExample(val number: String, val trouble: Boolean, val suggestion: String? = null)

    @Serializable
    private data class CheckDigitExamples(val checkDigits: List<CheckDigitExample>)

    /** The front door's check-digit examples (shared/reading.json): Add asks about the same numbers. */
    @Test
    fun checkDigitsAreQuestionedAsTheFrontDoorQuestionsThem() {
        val file = ApiJson.decodeFromString(CheckDigitExamples.serializer(), SharedResources.text("Reading.json"))
        assertTrue(file.checkDigits.size > 5)
        for (example in file.checkDigits) {
            val expected = if (example.trouble) CheckDigitTrouble(suggestion = example.suggestion) else null
            assertEquals(example.number, expected, catalog.checkDigitTrouble(example.number))
        }
    }

    /**
     * "Did you mean …?" marks the characters the suggestion changes, and only those, as the front door does. The
     * label's ranges stand for SwiftUI's background colour and monospaced font runs.
     */
    @Test
    fun suggestionMarksTheCharactersItChanges() {
        data class Case(val typed: String, val suggestion: String, val marked: List<String>)
        val cases = listOf(
            Case(typed = "LX9999999B7DE", suggestion = "LX999999987DE", marked = listOf("8")),
            Case(typed = "1X123456785DE", suggestion = "IX123456785DE", marked = listOf("I")),
            Case(typed = "RR12345678SCH", suggestion = "RR123456785CH", marked = listOf("5")),
            Case(typed = "LXZ234567B5DE", suggestion = "LX223456785DE", marked = listOf("2", "8")),
        )
        for (example in cases) {
            val label = AddParcelView.suggestionLabel(example.suggestion, typed = example.typed) { "Meinten Sie $it wirklich?" }
            assertEquals("Meinten Sie ${example.suggestion} wirklich?", label.text)
            val marked = label.marked.map { label.text.substring(it) }
            assertEquals(example.typed, example.marked, marked)
            // The number is set in monospace; the words around it are not.
            val set = listOf(label.text.substring(label.number))
            assertEquals(example.typed, listOf(example.suggestion), set)
        }
    }

    @Serializable
    private data class ListedNumber(val number: String, val carrier: String)

    @Serializable
    private data class PastExample(val text: String, val country: String? = null, val left: String)

    @Serializable
    private data class PastExamples(val past: List<PastExample>)

    /** What stays in Add's field past the numbers it offers at once (shared/reading.json), as on the website. */
    @Test
    fun theTextPastTheNumbersOfferedStaysAsTheWebsiteLeavesIt() {
        val file = ApiJson.decodeFromString(PastExamples.serializer(), SharedResources.text("Reading.json"))
        assertTrue(file.past.size > 5)
        for (example in file.past) assertEquals(example.text, example.left, catalog.textPastOffered(example.text, example.country))
    }

    /** [add]: what Add offers, where it isn't the same; [ticked]: those picked at first, where not all are. */
    @Serializable
    private data class SeveralExample(
        val text: String, val country: String? = null, val numbers: List<ListedNumber>, val add: List<ListedNumber>? = null, val ticked: List<String>? = null,
    )

    @Serializable
    private data class SeveralExamples(val several: List<SeveralExample>)

    /**
     * The numbers one text names, in the order written, and those of them Add offers together (shared/reading.json): the
     * front door and the website's Add read the same.
     */
    @Test
    fun severalNumbersAreReadAsTheWebsiteReadsThem() {
        val file = ApiJson.decodeFromString(SeveralExamples.serializer(), SharedResources.text("Reading.json"))
        assertTrue(file.several.count { it.add != null } > 5)
        for (example in file.several) {
            val listed = catalog.numbers(example.text)
            val shown = Json.encodeToString(String.serializer(), example.text)
            val named = { numbers: List<NumberInText> -> numbers.map { ListedNumber(number = it.normalized, carrier = it.match.carrier.rawValue) } }
            assertEquals(shown, example.numbers, named(listed))
            val offered = catalog.severalNumbers(example.text, example.country)
            assertEquals(shown, example.add ?: example.numbers, named(offered))
            assertEquals(shown, example.ticked ?: offered.map { it.normalized }, SeveralChoice().picked(offered).map { it.normalized })
            // Only one label's own list vouches for a number whose shape proves no carrier.
            assertTrue(shown, listed.all { it.match.confidence == CarrierMatch.Confidence.High || it.match.carrier == CarrierId.Unknown })
        }
    }

    /** A mobile number, made up, as it is dialled in the reader's country is no parcel's; abroad it may be one. */
    @Test
    fun aMobileNumberAsDialledAtHomeIsNoParcels() {
        for ((number, home) in listOf("0961123456" to "PY", "87010000000" to "KZ")) {
            val text = "$number\n1ZDEMO202600000001"
            assertEquals(number, emptyList<NumberInText>(), catalog.severalNumbers(text, home))
            for (country in listOf("CH", null)) {
                assertEquals(number, listOf(number, "1ZDEMO202600000001"), catalog.severalNumbers(text, country).map { it.normalized })
            }
        }
    }

    /**
     * No number is read out of a percent escape in a link (the front door's 32cfee29b): a shop's help link inside its
     * redirect writes "=" as "%3D", which before a nine-digit page id fits WeDo's digit, letter and nine digits. A number
     * an encoded link names is still read.
     */
    @Test
    fun noNumberIsReadOutOfALinksPercentEscape() {
        val help = "https://shop.example/r?C=2AB3C&U=https%3A%2F%2Fshop.example%2Fhelp%3Fie%3DUTF8%26nodeId%3D201234567%26qid%3D1763600000"
        // A link pasted alone, or in a message, reads no number; nor does "%2F" before nine digits.
        assertEquals("", catalog.parse(help).trackingNumber)
        assertEquals("", catalog.parse("https://shop.example/help?nodeId%3D201234567").trackingNumber)
        assertEquals("", catalog.parse("https://shop.example/help%2F201234567").trackingNumber)
        assertEquals("", catalog.read("Read our help page\n$help\nThank you").trackingNumber)
        // Among several numbers, in the link or in the rest of one wrapped onto a line of its own.
        val listed = { text: String -> catalog.numbers(text).map { it.normalized to it.match.carrier } }
        assertEquals(
            listOf("1ZDEMO202600000001" to CarrierId.Ups, "RR123456785CH" to CarrierId.SwissPost),
            listed("Your parcels 1ZDEMO202600000001 and RR123456785CH\nRead our help page\n$help"),
        )
        assertEquals(
            listOf("1ZDEMO202600000001" to CarrierId.Ups, "RR123456785CH" to CarrierId.SwissPost),
            listed("1ZDEMO202600000001 RR123456785CH\nhttps://shop.example/r?U=https%3A%2F%2Fshop.example%2Fhelp\n%26nodeId%3D201234567%26qid\n"),
        )
        // A number an encoded link names stays the link's, and a percent sign in a sentence changes nothing.
        val track = catalog.parse("https://shop.example/r?U=https%3A%2F%2Fshop.example%2Ftrack%3Fid%3D1ZDEMO202600000001")
        assertEquals("1ZDEMO202600000001" to CarrierId.Ups, track.trackingNumber to track.carrier)
        assertEquals(TrackingInputMatch.Source.Link, track.source)
        assertEquals("1ZDEMO202600000001", catalog.parse("Your parcel 1ZDEMO202600000001, 100% on time").trackingNumber)
    }

    private val listedTwo = listOf("1ZDEMO202600000001" to CarrierId.Ups, "RR123456785CH" to CarrierId.SwissPost)

    private fun listed(text: String) = catalog.numbers(text).map { it.normalized to it.match.carrier }

    /**
     * A number read out of a link stands whole in it and in one case, as the front door reads it (`standsInLink`): a
     * mailing tool's encoded value that happens to spell a tracking word gives no number in the mixed-case run after it.
     */
    @Test
    fun aNumberReadOutOfALinkStandsWholeInItInOneCase() {
        val value = { tail: String -> "https://shop.example/_t/c/A1234567-1234567B12345678-C12DE345?l=QWxsb3c9dHJ1ZSZhPWIrc0Ruaw+bG9yZW0y+$tail&c=AB12CD34" }
        assertEquals(listedTwo, listed("1ZDEMO202600000001 RR123456785CH\nView your order\n${value("xyTrack12ab34cDe56FgHiJkLmNo")}"))
        assertEquals(listedTwo, listed("1ZDEMO202600000001 RR123456785CH\nView your order\n${value("qwColis12ab34cDe56FgHiJkLmNo")}"))
        // A number a link names whole, in either case, is still read.
        for (link in listOf("https://track.example/status?tracking=1ZDEMO202600000001", "https://track.example/status?tracking=1zdemo202600000001")) {
            assertEquals(listOf("RR123456785CH" to CarrierId.SwissPost, "1ZDEMO202600000001" to CarrierId.Ups), listed("RR123456785CH\nTrack it\n$link"))
        }
    }

    /** No number is read out of a host name that follows a tracking word in a link, as the front door reads it (`HOST_NAME`). */
    @Test
    fun noNumberIsReadOutOfAHostNameAfterATrackingWordInALink() {
        // A mailing tool's click domain, and the same name in a link's path: only the message's own numbers.
        val two = "1ZDEMO202600000001 RR123456785CH"
        assertEquals(listedTwo, listed("$two\nYour order is on its way\nhttps://clicktracking-ab1.email-examplebrand.com/qx/3x9QwErTy7uIoP"))
        assertEquals(listedTwo, listed("$two\nhttps://tracking-ab1.example.com/c/x"))
        assertEquals(listedTwo, listed("$two\nhttps://shop.example/r/tracking-ab1.email-examplebrand.com"))
        // A number a link names after its tracking word is still read.
        assertEquals(
            listOf("RR123456785CH" to CarrierId.SwissPost, "1ZDEMO202600000001" to CarrierId.Ups),
            listed("RR123456785CH\nhttps://shop.example/tracking-1ZDEMO202600000001"),
        )
    }

    /** A page's name after a tracking word is no number, as the front door reads it (`PAGE_NAME`). */
    @Test
    fun noNumberIsReadOutOfAPageNameAfterATrackingWord() {
        assertEquals(listedTwo, listed("1ZDEMO202600000001 RR123456785CH\nhttps://www.example.com/help/track-your-parcel-2"))
        assertEquals("", catalog.read("https://www.example.com/help/track-your-parcel-2").trackingNumber)
        assertEquals("", catalog.read("tracking faq-12").trackingNumber)
    }

    /** A redirect's own query can name the parcel's number beside the shop page it leads to (`NUMBER_PARAM`). */
    @Test
    fun aRedirectsOwnQueryCanNameTheParcelsNumber() {
        val shop = "https%3A%2F%2Fshop.example%2Fx"
        for (link in listOf(
            "https://acme.parcellab.com/vote-mail/up?courier=ups&tno=1ZDEMO202600000001&redirect=$shop",
            "https://shop.example/r?tracking_number=1ZDEMO202600000001&redirect=$shop",
        )) {
            val read = catalog.parse(link)
            assertEquals(link, "1ZDEMO202600000001", read.trackingNumber)
            assertEquals(link, TrackingInputMatch.Source.Link, read.source)
        }
        // A mailing tool's own ids stand there too, under other names, and a short number is no carrier's for sure.
        for (link in listOf(
            "https://click.example.test/r?tracking_id=1ZDEMO202600000001&redirect=$shop",
            "https://click.example.test/r?h=1ZDEMO202600000001&redirect=$shop",
            "https://click.example.test/r?tno=12345678&redirect=$shop",
        )) assertEquals(link, "", catalog.parse(link).trackingNumber)
    }

    /** An Amazon SES click link is read through the page its path carries, on SES' host or the sender's own (`pathCarriedAddress`). */
    @Test
    fun aClickLinkIsReadThroughThePageItsPathCarries() {
        val intelcom = "https:%2F%2Fintelcom.ca%2Ffr%2Fsuivre-un-colis%2F%3Ftracking-id=TESTA000000001%26utm_medium=email"
        val evri = "https%3A%2F%2Fwww.evri.com%2Ftrack%2Fparcel%2FTESTA00000000001%2Fdetails%3Futm_medium=email"
        for ((link, number, carrier) in listOf(
            Triple("https://notifications.shop.example/CL0/$intelcom/1/0102018c-0a1b-000000/0a1b2c=345", "TESTA000000001", CarrierId.Intelcom),
            Triple("https://0a1b2c.r.eu-west-1.awstrack.me/L0/$evri/1/0102018c-0a1b-000000/0a1b2c=345", "TESTA00000000001", CarrierId.EvriUk),
        )) for (text in listOf(link, "Your parcel is on its way.\n$link\nThank you.")) {
            val read = catalog.parse(text)
            assertEquals(text, number to carrier, read.trackingNumber to read.carrier)
            assertEquals(text, TrackingInputMatch.Source.Link, read.source)
        }
        val shop = "https://notifications.shop.example/CL0/https:%2F%2Fshop.example%2Forders/1/0102018c-0a1b-000000/0a1b2c=345"
        assertEquals("", catalog.parse(shop).trackingNumber)
        // A page whose escapes don't decode names nothing.
        assertEquals("", catalog.parse("https://notifications.shop.example/CL0/https:%2F%2Fshop.example%2F%FF/1/x/y").trackingNumber)
    }

    /** A label's brackets can say what else its number is called, or whose it is (`BRACKETED`). */
    @Test
    fun aNumberIsReadPastWhatItsLabelAddsInBrackets() {
        for (label in listOf("Tracking Number (AWB)", "Tracking Number [AWB]", "Tracking No (Waybill No)", "AWB (Tracking number)")) {
            assertEquals(label, "83999999996", catalog.read("Hello Ana,\n$label: 83999999996\nThank you.").trackingNumber)
        }
        val named = catalog.read("Hello Ana,\nTracking Number (Blue Dart): 83999999996\nThank you.")
        assertEquals("83999999996", named.trackingNumber)
        assertEquals(CarrierId.BlueDart, named.carrier)
        assertEquals("", catalog.parse("Hello Ana,\nTracking number (order): 1234567899\nThank you.").trackingNumber)
        // trans-o-flex names its parcel's number a "Sendungsreferenz"; a customer's or an order's reference is none.
        assertEquals("1234567899", catalog.parse("Hallo,\nSendungsreferenz: 1234567899\nDanke").trackingNumber)
        assertEquals("", catalog.parse("Hallo,\nKundenreferenz: 1234567899\nDanke").trackingNumber)
    }

    /** No number is read after a tax or company number's label: made-up VAT numbers in Amazon's country-and-ten-digits shape. */
    @Test
    fun noNumberIsReadAfterATaxLabel() {
        assertEquals(listedTwo, listed("Example Wholesale BV\nBTW: BE0123456789\nTVA intracommunautaire : BE0123456789\n1ZDEMO202600000001 RR123456785CH"))
        assertEquals(listedTwo, listed("VAT No. PL1234567890 | Order 12345\n1ZDEMO202600000001 RR123456785CH"))
        assertEquals("", catalog.read("BTW: BE0123456789").trackingNumber)
        assertEquals("", catalog.read("USt-IdNr.: DE0123456789").trackingNumber)
        // The same shape with no such label is still read.
        assertEquals(
            listOf("BE0123456789" to CarrierId.AmazonLogistics, "RR123456785CH" to CarrierId.SwissPost),
            listed("Your parcels BE0123456789 and RR123456785CH"),
        )
        assertEquals("BE0123456789", catalog.read("Your parcel BE0123456789 is on its way").trackingNumber)
        assertEquals("BE0123456789", catalog.read("Total BE0123456789").trackingNumber)
    }

    /** No number is read right after a shop's order label: made-up order numbers in DTDC's "N" and eight digits, which it claims. */
    @Test
    fun noNumberIsReadAfterAnOrderLabel() {
        assertEquals(listedTwo, listed("Your order is on its way\nBestelling N12345678\n1ZDEMO202600000001 RR123456785CH"))
        for (line in listOf("Order #N12345678 has shipped", "Bestellnummer: N12345678", "N° de commande : N12345678", "Numero d’ordine N12345678", "Nr zamówienia: N12345678")) {
            assertEquals(line, listedTwo, listed("$line\n1ZDEMO202600000001 RR123456785CH"))
        }
        // A number after the order's own number, or with no order label, is still read.
        for (line in listOf("Order 12345, tracking N12345678", "Your parcel N12345678 is on its way", "In order to follow it: N12345678")) {
            assertEquals(line, listOf("N12345678" to CarrierId.Dtdc, "RR123456785CH" to CarrierId.SwissPost), listed("$line\nRR123456785CH"))
        }
    }

    /** "Track your order: 1Z…" gives the parcel's number, as its check digit says; a digit off, it is no more certain than any order's number. */
    @Test
    fun aNumberItsCheckDigitProvesIsReadAfterAnOrderLabel() {
        assertEquals(
            listOf("1Z999AA10123456784" to CarrierId.Ups, "RR123456785CH" to CarrierId.SwissPost),
            listed("Track your order: 1Z999AA10123456784\nSuivre ma commande : RR123456785CH"),
        )
        assertEquals(listedTwo, listed("Your order RR123456786CH has shipped\n1ZDEMO202600000001 RR123456785CH"))
    }

    /** A tracking number's label may name the order it is for: the number after it is the parcel's. */
    @Test
    fun theNumberAfterATrackingLabelThatNamesTheOrderIsRead() {
        for (label in listOf(
            "The tracking number for your order:", "Your tracking number for this order is", "Tracking code of order:",
            "Numéro de suivi de votre commande :", "Le numéro de suivi de votre commande est", "Sendungsnummer zu Ihrer Bestellung:",
            "Die Trackingnummer deiner Bestellung lautet", "Número de seguimiento de tu pedido:", "Numero di tracciamento del tuo ordine:",
            "Codice di tracciamento dell’ordine:", "Código de rastreio do seu pedido:", "Trackingnummer van je bestelling:",
            "Numer przesyłki Twojego zamówienia:", "Трек-номер вашего заказа:",
        )) {
            assertEquals(label, listOf("N12345678" to CarrierId.Dtdc, "RR123456785CH" to CarrierId.SwissPost), listed("$label N12345678\nRR123456785CH"))
            // A shape that only a label tells from an order's number.
            assertEquals(label, "01234567890123", catalog.read("$label 01234567890123").trackingNumber)
        }
        for (label in listOf(
            "Tracking number and order", "Tracking number and your order", "Numéro de suivi et numéro de commande",
            "Número de seguimiento y número de pedido", "Sendungsnummer und Ihre Bestellung", "Numer przesyłki i numer zamówienia",
        )) assertEquals(label, "", catalog.read("$label: 01234567890123").trackingNumber)
    }

    /** No number is read out of a bank account: the registry's example IBANs, whose first twelve characters fit Amazon's shape. */
    @Test
    fun noNumberIsReadOutOfABankAccount() {
        for (line in listOf("Example Bank: BE68 5390 0754 7034 - BIC EXAMBEBB", "IBAN DE89 3704 0044 0532 0130 00", "Pay to DE89370400440532013000.")) {
            assertEquals(line, listedTwo, listed("$line\n1ZDEMO202600000001 RR123456785CH"))
        }
        // Check digits that fail, or a run too long for its country, are no IBAN.
        assertEquals(
            listOf("BE0123456789" to CarrierId.AmazonLogistics, "RR123456785CH" to CarrierId.SwissPost),
            listed("Your parcel BE0123456789 0123\nRR123456785CH"),
        )
        assertEquals(
            listOf("BE6853900754" to CarrierId.AmazonLogistics, "RR123456785CH" to CarrierId.SwissPost),
            listed("Example Bank: BE6853900754 70341\nRR123456785CH"),
        )
    }

    /** A shop's footer gives its phone after "T:" or "Fax": a German area code, a slash and a number fit NACEX's shape. */
    @Test
    fun noNumberIsReadAfterAPhoneLabel() {
        // Made-up German phone numbers, area code, slash and number, in NACEX's four digits, a slash and eight.
        for (line in listOf(
            "Beispiel GmbH, Musterweg 12, 12345 Musterstadt, T: 0421/38475926",
            "F. 0421/38475927 · M: 0171/52839460",
            "Telefon: 0421/38475926 | Fax 0421/38475927 | Tel.: +49 0421/38475926",
        )) {
            assertEquals(line, listedTwo, listed("$line\n1ZDEMO202600000001 RR123456785CH"))
        }
        // The same shape with no such label is still read, even on a line that gives a phone number.
        for (line in listOf("Envío 0421/38475926 en camino", "Tel. 0800 123 456, expedición 0421/38475926", "Paket T1234567890, at: 0421/38475926")) {
            assertEquals(line, listOf("0421/38475926" to CarrierId.Nacex, "RR123456785CH" to CarrierId.SwissPost), listed("$line\nRR123456785CH"))
        }
    }

    /** A firm's own number in Amazon's shape, printed with one more digit after a hyphen, as the scraper's parser reads it. */
    @Test
    fun noCountryCodeAndTenDigitsThatAHyphenAndADigitContinueAreRead() {
        for (text in listOf("Acme GmbH · DE0123456789-1", "Acme GmbH\nDE0123456789-1\nwww.example.com", "ID DE 01234 56789-1")) {
            assertNotEquals(text, CarrierId.AmazonLogistics, catalog.parse(text).carrier)
        }
        // The same number printed whole elsewhere is read, and so is one a spaced dash or a word follows.
        assertEquals("DE0123456789", catalog.parse("Acme GmbH DE0123456789-1\nTracking: DE0123456789").trackingNumber)
        assertEquals("DE0123456789", catalog.parse("Your parcel DE0123456789 - 1 item").trackingNumber)
        assertEquals("DE0123456789", catalog.parse("Your parcel DE0123456789-Amazon").trackingNumber)
    }

    /** A shop's click-tracking token holds runs in mixed letter cases: none is a number, as the scraper's parser reads a link. */
    @Test
    fun noRunMixingLetterCasesIsTakenOutOfALink() {
        // Synthetic: SpeedPAK's shape, E, then E, S or X, 13 digits and 13 letters or digits, its letters' case mixed.
        val run = "Es1012345678901Ab1234567890c"
        val number = run.uppercase()
        assertEquals(CarrierId.Speedpak, catalog.detect(run).carrier)
        for (link in listOf(
            "https://click.example.test/x/ab1-cd2-ef3/Kq3_zRt8Lm2Vx9Wb4Np7Ys1~~/AbCdEfG~/Hx7Qa9Rt-$run-a12Bc",
            "https://click.example.test/x/ab1-cd2-ef3/Kq3_zRt8Lm2Vx9Wb4Np7Ys1~~/AbCdEfG~/$run/x",
        )) {
            assertEquals(link, "", catalog.parse(link).trackingNumber)
            assertEquals(link, "", catalog.parse("Your order is ready for pickup. $link Thank you.").trackingNumber)
        }
        // Typed alone it is still the visitor's number, and a link printing a number in one case still gives it.
        assertEquals(CarrierId.Speedpak, catalog.parse(run).carrier)
        val shop = catalog.parse("https://shop.example/track/$number")
        assertEquals(listOf(number, CarrierId.Speedpak, TrackingInputMatch.Source.Link), listOf(shop.trackingNumber, shop.carrier, shop.source))
        val ups = catalog.parse("https://shop.example/orders/1z999aa10123456784")
        assertEquals(listOf(CarrierId.Ups, TrackingInputMatch.Source.Link), listOf(ups.carrier, ups.source))
    }

    /** The shared engine's patterns and separators are JavaScript's. */
    @Test
    fun patternsAndSeparatorsReadAsInTheSharedEngine() {
        assertEquals("AB12345", CarrierCatalog.normalize("\uFEFFab 12.3-4\u30005\u000B"))
        assertEquals("AB\u008512", CarrierCatalog.normalize("AB\u008512"))
        assertTrue(CarrierCatalog.hasMod7CheckDigit("000000000011"))
        assertFalse(CarrierCatalog.hasMod7CheckDigit("000000000011\n"))
        assertTrue(CarrierCatalog.isValidSscc("00000000000000000017"))
        assertFalse(CarrierCatalog.isValidSscc("00000000000000000017\n"))
        // S10 normalizes its own input, separators and the final line break included.
        assertTrue(CarrierCatalog.isValidS10("\uFEFFRR 473 124 829 CH\n"))
        // A NO LIMIT shipment number drops its slashes; any other slash stays.
        assertEquals("P1234LABC2026", CarrierCatalog.normalize("p/1234/labc/2026"))
        assertEquals("P1234LABC2026", CarrierCatalog.normalize("P/1234/LABC2026"))
        assertEquals("P/1234/LABC/1999", CarrierCatalog.normalize("P/1234/LABC/1999"))
        assertEquals("AB/12", CarrierCatalog.normalize("AB/12"))
        // Two typing slips: YQ typed as QY after five letters and ten digits, and a DHL licence plate without its J.
        assertEquals("JSEAA9999999999YQ", CarrierCatalog.normalize("jseaa 9999999999 qy"))
        assertEquals("JSEAA999999999QY", CarrierCatalog.normalize("JSEAA999999999QY"))
        assertEquals("FARAA9999999999YQ", CarrierCatalog.normalize("faraa 9999999999 yo"))
        assertEquals("FARAA999999999YO", CarrierCatalog.normalize("FARAA999999999YO"))
        assertEquals("TYZRZ0000000017YQ", CarrierCatalog.normalize("tyzrz 0000 0000 17 yr"))
        assertEquals("TYZRZ0000000017YQ", CarrierCatalog.normalize("TYZRZOO00000017YR"))
        assertEquals("WNBAA9999999999YR", CarrierCatalog.normalize("WNBAA9999999999YR"))
        assertEquals("YTTGJ9999999999YR", CarrierCatalog.normalize("YTTGJ9999999999YR"))
        assertEquals("FARAA999999999YR", CarrierCatalog.normalize("FARAA999999999YR"))
        assertEquals("JJD000030999999999999999999", CarrierCatalog.normalize("JD000030999999999999999999"))
        assertEquals("OMGO0000000999999", CarrierCatalog.normalize("omg0 0000 0009 99999"))
        assertEquals("OMG0000000099999", CarrierCatalog.normalize("OMG0000000099999"))
        assertEquals("OMG10000000999999", CarrierCatalog.normalize("OMG10000000999999"))
        // A letter O typed after the C of an Evri UK C00HHA barcode is a zero; anywhere else it stays as typed.
        assertEquals("C00HHA9999990001", CarrierCatalog.normalize("cooHHA9999990001"))
        assertEquals("C00HHA9999990001", CarrierCatalog.normalize("CO0 HHA 9999990001"))
        assertEquals("C00HHA9999990001", CarrierCatalog.normalize("C0OHHA9999990001"))
        assertEquals("COOHHB9999990001", CarrierCatalog.normalize("COOHHB9999990001"))
        assertEquals("COOHHA999999000", CarrierCatalog.normalize("COOHHA999999000"))
        // Evri's barcodes: an O among the digits is a zero, and the 1 of 1AA the letter I, only when the check digit asks for it.
        assertEquals("H00RVA0538924343", CarrierCatalog.normalize("ho0rva0538924343"))
        assertEquals("HO0RVA0538924344", CarrierCatalog.normalize("HO0RVA0538924344"))
        assertEquals("H00ROA0538924343", CarrierCatalog.normalize("H00ROA0538924343"))
        assertEquals("H00IAA2837885851", CarrierCatalog.normalize("h001 aa28 3788 5851"))
        assertEquals("H001AA2837885852", CarrierCatalog.normalize("H001AA2837885852"))
        assertEquals("H001AA2837885858", CarrierCatalog.normalize("H001AA2837885858"))
        assertEquals("H001HA2837885851", CarrierCatalog.normalize("H001HA2837885851"))
        // A letter O typed after CAA in a JiaYou reference is its zero; anywhere else it stays as typed.
        assertEquals("JY99CAA0D999990001", CarrierCatalog.normalize("jy99 caaod 999990001"))
        assertEquals("GV99CAA0U999990001", CarrierCatalog.normalize("GV99CAAOU999990001"))
        assertEquals("JY99CAAOD99999000", CarrierCatalog.normalize("JY99CAAOD99999000"))
        assertEquals("AB99CAAOD999990001", CarrierCatalog.normalize("AB99CAAOD999990001"))
        assertEquals("AMTS099999999FS", CarrierCatalog.normalize("amtsO99999999fs"))
        assertEquals("AMTS099999999FS", CarrierCatalog.normalize("AMTS099999999FS"))
        assertEquals("AMTS099999999FS", CarrierCatalog.normalize("amts 0999 9999 9"))
        assertEquals("AMTS099999999FS", CarrierCatalog.normalize("AMTSO99999999"))
        assertEquals("AMTS09999999", CarrierCatalog.normalize("AMTS09999999"))
        assertEquals("AMTS099999999FS", CarrierCatalog.normalize("AMTS099999999F"))
        assertEquals("AMTS999999999FS", CarrierCatalog.normalize("MTS999999999FS"))
        assertEquals("AMTS999999990FS", CarrierCatalog.normalize("mts 9999 9999o fs"))
        assertEquals("AMTS999999999FS", CarrierCatalog.normalize("BMTS999999999FS"))
        assertEquals("MTS99999999FS", CarrierCatalog.normalize("MTS99999999FS"))
        assertEquals("MTS999999999", CarrierCatalog.normalize("MTS999999999"))
        assertEquals("AMTS999999999FS", CarrierCatalog.normalize("AMT999999999FS"))
        assertEquals("AMTS999999990FS", CarrierCatalog.normalize("amt 9999 9999o fs"))
        assertEquals("AMT99999999FS", CarrierCatalog.normalize("AMT99999999FS"))
        assertEquals("AMTS999999999FS", CarrierCatalog.normalize("ATMS999999999FS"))
        assertEquals("AMTS999999990FS", CarrierCatalog.normalize("atms 9999 9999o fs"))
        assertEquals("ATMS99999999FS", CarrierCatalog.normalize("ATMS99999999FS"))
        assertEquals("ATMS999999999", CarrierCatalog.normalize("ATMS999999999"))
        assertEquals("EN123456785JP", CarrierCatalog.normalize("EN123456785EN123456785JPJP"))
        assertEquals("EN123456785JP", CarrierCatalog.normalize("en123456785 en123456785jp jp"))
        assertEquals("RR123456785CN", CarrierCatalog.normalize("RRR123456785CNR123456785CN"))
        assertEquals("FR582046193FR58204619377", CarrierCatalog.normalize("FR582046193FR58204619377"))
        assertEquals("EN123456784EN123456784JPJP", CarrierCatalog.normalize("EN123456784EN123456784JPJP"))
        assertEquals("ZZ" + "0".repeat(40), CarrierCatalog.normalize("ZZ" + "0".repeat(40)))
        assertEquals("EN123456785EN123456784JPJP", CarrierCatalog.normalize("EN123456785EN123456784JPJP"))
        assertEquals("EN1234EN1234JPJP", CarrierCatalog.normalize("EN1234EN1234JPJP"))
        assertEquals("TYZRB0099999999YQ", CarrierCatalog.normalize("TYZRBO099999999YQ"))
        assertEquals("TYZRB0099999999YQ", CarrierCatalog.normalize("tyzrb o9999 9999 yq"))
        assertEquals("TYZRBO9999999999YQ", CarrierCatalog.normalize("TYZRBO9999999999YQ"))
        // An I or a V typed for the Y before those zeros.
        assertEquals("TYZRB0099999999YQ", CarrierCatalog.normalize("TIZRB0099999999YQ"))
        assertEquals("TYZRB0099999999YQ", CarrierCatalog.normalize("tvzrb 0099 9999 99 yq"))
        // A 4PX number typed without its last N gets it back when its check digit holds.
        assertEquals("4PX3001521662170CN", CarrierCatalog.normalize("4PX3001521662170C"))
        assertEquals("4PX3001521662170CN", CarrierCatalog.normalize("4px 3001 5216 6217 0c"))
        assertEquals("4PX3001521662171C", CarrierCatalog.normalize("4PX3001521662171C"))
        assertEquals("4PX3001521662170", CarrierCatalog.normalize("4PX3001521662170"))
        // A carrier's code typed twice, as the shared engine's letterSlips.test.ts lists them.
        for ((typed, waybill) in listOf(
            "4PX4PX3001521662170CN" to "4PX3001521662170CN",
            "4px 4px 3001 5216 6217 0cn" to "4PX3001521662170CN",
            "GZXHGZXH9999999970YQ" to "GZXH9999999970YQ",
            "JSEJSEAB9999999970YQ" to "JSEAB9999999970YQ",
            "TYZRTYZRB0099999970YQ" to "TYZRB0099999970YQ",
            "SXWSXW999999999970" to "SXW999999999970",
        )) {
            assertEquals(typed, waybill, CarrierCatalog.normalize(typed))
        }
        for (typed in listOf(
            "4PX4PX300152166217CN", "4PX4PX3001521662170", "4PX4XP3001521662170CN", "GZXHGZXH999999970YQ",
            "GZXHSWECN999999999970YQ", "JSEJSE9999999970YQ",
        )) {
            assertEquals(typed, CarrierCatalog.normalize(typed))
        }
        // The word a copy button said beside a number is no part of it.
        assertEquals("01234567890128", CarrierCatalog.normalize("01234567890128COPIED"))
        assertEquals("RR123456785DE", CarrierCatalog.normalize("rr 123 456 785 de copied"))
        assertEquals("AB123COPIED", CarrierCatalog.normalize("AB123COPIED"))
        assertEquals("TIZRB9999999999YQ", CarrierCatalog.normalize("TIZRB9999999999YQ"))
        assertEquals("TYZSBO99999999YQ", CarrierCatalog.normalize("TYZSBO99999999YQ"))
        assertEquals("SWECN999999999970YQ", CarrierCatalog.normalize("SWENC 999999999970 YQ"))
        assertEquals("SWENC99999999970YQ", CarrierCatalog.normalize("SWENC99999999970YQ"))
        assertEquals("SWECN999999999960YQ", CarrierCatalog.normalize("swecn 9999 9999 9960 yo"))
        assertEquals("SWECN999999999960YQ", CarrierCatalog.normalize("SWECN999999999960YK"))
        assertEquals("SWECN999999999960ZQ", CarrierCatalog.normalize("SWECN999999999960ZQ"))
        // A slip in letters that are all one forwarder's own, as the shared engine's letterSlips.test.ts lists them.
        for ((typed, waybill) in listOf(
            "SWECN999999999970Y" to "SWECN999999999970YQ",
            "SWECN999999999970YQJ" to "SWECN999999999970YQ",
            "GZXH9999999970Q" to "GZXH9999999970YQ",
            "gzxh 9999 9999 70 yz" to "GZXH9999999970YQ",
            "SYD9999999970YD" to "SYD9999999970YQ",
            "JSELB9999999970Y" to "JSELB9999999970YQ",
            "JXCUS9999999970Y" to "JXCUS9999999970YQ",
            "HHWXO9999999970Y" to "HHWXO9999999970YQ",
            "TYZRB0099999970Q" to "TYZRB0099999970YQ",
            "JRT9999999970M" to "JRT9999999970MM",
            "AMTS999999970FSU" to "AMTS999999970FS",
            "DHHL99999970CCN" to "DHHL99999970CN",
            "SXW999999999970L" to "SXW999999999970",
            "sewcn 9999 9999 9970 yq" to "SWECN999999999970YQ",
            "SWECNZ999999999970YQ" to "SWECN999999999970YQ",
            "GXH9999999970YQ" to "GZXH9999999970YQ",
            "GZH9999999970YQ" to "GZXH9999999970YQ",
            "HYTY999999999970GZ" to "HYYT999999999970GZ",
            "JFG999999970CN" to "JFGJ999999970CN",
            "FLXP9999999970DH" to "FXLP9999999970DH",
            "DOFR9999999999970H" to "DOFR9999999999970HD",
            "NUDE9999999970E" to "NUDE9999999970EX",
            "nude 9999 9999 70 rx" to "NUDE9999999970EX",
            "FXLP9999999970GH" to "FXLP9999999970DH",
            "jesele 9999999970 yq" to "JSELE9999999970YQ",
            "HWNO9999999970YQ" to "HHWNO9999999970YQ",
            "AMYS999999970FS" to "AMTS999999970FS",
            "BMTS999999970FS" to "AMTS999999970FS",
            "JRY9999999970MM" to "JRT9999999970MM",
            "ATMS999999970SF" to "AMTS999999970FS",
            "GZXH9999999970YQWQ" to "GZXH9999999970YQ",
            "WNBA9999999970YQ" to "WNBAA9999999970YQ",
            "JRT9999999970PP" to "JRT9999999970MM",
            "YNC999999999970CN" to "YHC999999999970CN",
            "FM9999999970XN" to "FM9999999970CN",
            "CN999999999970YQ" to "SWECN999999999970YQ",
            "HTTY999999999970GZ" to "HYYT999999999970GZ",
            "LHGL99999970CD" to "LHGJ99999970CD",
            "bytcn 9999 9999 70 yq" to "BTYCN9999999970YQ",
            "BTYCNO999999970YQ" to "BTYCN0999999970YQ",
            "bytcn o999 9999 7o yq" to "BTYCN0999999970YQ",
            "SWECN999999999970Y4Y" to "SWECN999999999970YQ",
            "swecn 9999 9999 9970 yq 12" to "SWECN999999999970YQ",
            "SWECN999999999970YQ1" to "SWECN999999999970YQ",
        )) {
            assertEquals(typed, waybill, CarrierCatalog.normalize(typed))
        }
        for (typed in listOf(
            "SWECN99999999970Y", "SWECN9999999999970Y", "JRT999999970M", "HYTY99999999970GZ",
            "JSEAB9999999970OYQ", "GZXH9999999970IYQ", "AMTSO999999970FS", "SXW999999999970O",
            "SWECN999999999970", "JRT9999999970", "SWENC999999999970YX", "SYD9999999970YKK",
            "GZXH9999999970YQETT", "SWEHK999999999970YQ", "GZXA9999999970YQ", "JFHJ999999970CN",
            "SWECN99999999970Y4Y", "SWECN9999999999970YQ12", "SWECN999999999970YQ123", "GZXH9999999970YQ12",
            "YD9999999970YQ", "SDY9999999970YQ", "JSYD9999999970YQ", "JSLQ9999999970YQ", "HHHH9999999970YQ",
            "JSER9999999970YQ", "JXCZ9999999970YQ", "SELB9999999970YQ", "SZL9999999970", "HPL9999999970",
            "HYYT999999999970GD", "LHGJ99999970CQ", "VHGJ99999970CD", "DOFR9999999999970HU",
            "DHHL99999970CA", "DHL99999970CN", "BYT99999999999970", "BYTCNO99999970YQ", "BYTUSO999999970YQ",
        )) {
            assertEquals(typed, CarrierCatalog.normalize(typed))
        }
        assertEquals("YWE00009999999975", CarrierCatalog.normalize("ywe OOOO 9999 9999 75"))
        assertEquals("YWEOOOO999999997", CarrierCatalog.normalize("YWEOOOO999999997"))
        assertEquals("YWE00001999999962", CarrierCatalog.normalize("ywe oooo j999 9999 62"))
        assertEquals("YWE0000J99999999", CarrierCatalog.normalize("YWE0000J99999999"))
        assertEquals("YWE00001999999993", CarrierCatalog.normalize("ywe 0001 9999 9999 3"))
        assertEquals("YWE0001999999990", CarrierCatalog.normalize("YWE0001999999990"))
        assertEquals("YWE0000199999994", CarrierCatalog.normalize("YWE0000199999994"))
        assertEquals("STRCA6096486792700", CarrierCatalog.normalize("strca 6096 4867 9270 0 s"))
        assertEquals("STRCA6096486792701S", CarrierCatalog.normalize("STRCA6096486792701S"))
        assertEquals("JXCYI0000000001YQ", CarrierCatalog.normalize("jxcy1 0000000001 yq"))
        assertEquals("JXCZO0000000001YQ", CarrierCatalog.normalize("JXCZ00000000001YQ"))
        for (typed in listOf("JXCY20000000001YQ", "JXCY1000000001YQ", "JXDY10000000001YQ", "JXCY10000000001YT")) {
            assertEquals(typed, CarrierCatalog.normalize(typed))
        }
        assertEquals("HHWNO9999999980YQ", CarrierCatalog.normalize("hhwn0 9999999980 yq"))
        for (typed in listOf("HHWN19999999980YQ", "HHWN0999999998YQ", "HHXN09999999980YQ", "HHWN09999999980YT")) {
            assertEquals(typed, CarrierCatalog.normalize(typed))
        }
        assertEquals("JTDE100007312985", CarrierCatalog.normalize("jtde 1000 0073 1298 5"))
        assertEquals("JTDE900000979616", CarrierCatalog.normalize("JTDE9000000979616"))
        for (typed in listOf("JTDE1000007312984", "JTDE1200107312985", "JTDE0123456789012", "JTDE1000073129855")) {
            assertEquals(typed, CarrierCatalog.normalize(typed))
        }
        assertEquals("ES2026PRO0003999999", CarrierCatalog.normalize("es2026pro 00003 999999"))
        assertEquals("DE2019PRO0000999999", CarrierCatalog.normalize("DE2019PRO00000999999"))
        for (typed in listOf("ES2026PRO00039999999", "ES2026PRO0003999999", "ES2026PRO000009999999", "ES1926PRO00000999999")) {
            assertEquals(typed, CarrierCatalog.normalize(typed))
        }
        // A letter O in a UPS 1Z number reads as a zero when only the zero holds the check digit; no other letter does.
        assertEquals("1Z9099990123456785", CarrierCatalog.normalize("1z 9o9 999 01 2345 678 5"))
        assertEquals("1Z999AA10123456784", CarrierCatalog.normalize("1Z999AA1O123456784"))
        val asTyped = listOf(
            "1Z999AA10123456784", "1Z9O99990199999993", "1Z9O99990123456786", "1Z9I99990123456785", "1Z9O9999012345678",
        )
        for (typed in asTyped) assertEquals(typed, CarrierCatalog.normalize(typed))
        val typedWithO = catalog.detect("1Z9O99990123456785")
        assertEquals(catalog.detect("1Z9099990123456785"), typedWithO)
        assertEquals(CarrierId.Ups, typedWithO.carrier)
        assertEquals(CarrierMatch.Confidence.High, typedWithO.confidence)
        assertEquals("JD00003099999999999999999", CarrierCatalog.normalize("JD00003099999999999999999"))
    }

    /** A Tiui folio keeps its hyphens under Tiui alone; the same shape under another carrier normalizes. */
    @Test
    fun aTiuiFolioKeepsItsHyphensUnderTiuiAlone() {
        val tiui = CarrierId("tiui")
        assertEquals("99-99-9999", CarrierCatalog.carrierTrackingNumber(" 99 - 99-9999 ", tiui))
        assertEquals("99999999", CarrierCatalog.carrierTrackingNumber("99999999", tiui))
        assertEquals("9999999999", CarrierCatalog.carrierTrackingNumber("99-99-99999-9", tiui))
        assertEquals("99999999", CarrierCatalog.carrierTrackingNumber("99-99-9999", CarrierId("seino")))
    }

    /** A JRS Express reference, an airbill and its branch code, keeps its hyphen under JRS Express alone, unless a
     * part is zeros alone; the same shape under another carrier normalizes. */
    @Test
    fun aJrsExpressReferenceKeepsItsHyphenUnderJrsExpressAlone() {
        val jrs = CarrierId("jrs-express")
        assertEquals("9999990-9990", CarrierCatalog.carrierTrackingNumber(" 9999990 - 9990 ", jrs))
        assertEquals("0099990-0990", CarrierCatalog.carrierTrackingNumber("0099990-0990", jrs))
        assertEquals("99999909990", CarrierCatalog.carrierTrackingNumber("99999909990", jrs))
        assertEquals("99999900000", CarrierCatalog.carrierTrackingNumber("9999990-0000", jrs))
        assertEquals("00009990", CarrierCatalog.carrierTrackingNumber("0000-9990", jrs))
        assertEquals("999999999909990", CarrierCatalog.carrierTrackingNumber("99999999990-9990", jrs))
        assertEquals("99999909990", CarrierCatalog.carrierTrackingNumber("9999990-99-90", jrs))
        assertEquals("99999909990", CarrierCatalog.carrierTrackingNumber("9999990-9990", CarrierId("lbc-express")))
    }

    /** An IQ Fulfillment, ZMC Express, Pošta bez hranic or NextSLS reference keeps its hyphen, in capitals, without
     * its spaces; ZMC Express and Pošta bez hranic read another dash as it. The same under another carrier normalizes. */
    @Test
    fun partedReferencesKeepTheirHyphensUnderTheirCarriersAlone() {
        assertEquals("QF73-KD52", CarrierCatalog.carrierTrackingNumber(" qf73 - kd52 ", CarrierId("iqfulfillment")))
        assertEquals("QF73-KD54", CarrierCatalog.carrierTrackingNumber("-qf73--kd54-", CarrierId("iqfulfillment")))
        assertEquals("QFKD", CarrierCatalog.carrierTrackingNumber("qf-kd", CarrierId("iqfulfillment")))
        assertEquals("QF73-KD55", CarrierCatalog.carrierTrackingNumber("qf73\u2013kd55", CarrierId("zmc-express")))
        assertEquals("4817-QF73", CarrierCatalog.carrierTrackingNumber("4817 - qf73", CarrierId("posta-bez-hranic")))
        assertEquals("4817-QF74", CarrierCatalog.carrierTrackingNumber("4817\u2212qf74", CarrierId("posta-bez-hranic")))
        val nextSls = CarrierCatalog.nextSlsCarriers.sorted().first()
        assertEquals("QF73-KD57_1", CarrierCatalog.carrierTrackingNumber("qf73-kd57_1", CarrierId(nextSls)))
        assertEquals("QFKD", CarrierCatalog.carrierTrackingNumber("qf-kd", CarrierId(nextSls)))
        assertEquals("QF73KD56", CarrierCatalog.carrierTrackingNumber("qf73-kd56", CarrierId("lbc-express")))
    }

    /** Every carrier of the catalog keeps the hyphens the scraper's `carrierTrackingNumber` keeps, and no other: the
     * numbers it gives for hyphenated inputs, typing slips and DPD shipment ids (CarrierNumbers.json, generated from
     * the installed scraper) replay here. */
    @Test
    fun carrierNumbersMatchTheScraper() {
        val file = Json.parseToJsonElement(SharedResources.text("CarrierNumbers.json")).jsonObject
        val normalized = file.getValue("normalized").jsonObject.mapValues { it.value.jsonPrimitive.content }
        val kept = file.getValue("kept").jsonObject.mapValues { (_, numbers) -> numbers.jsonObject.mapValues { it.value.jsonPrimitive.content } }
        assertFalse(normalized.isEmpty())
        assertFalse(CarrierCatalog.nextSlsCarriers.isEmpty())
        val carriers = Json.parseToJsonElement(bundledCatalogData.decodeToString()).jsonObject.getValue("x-carriers").jsonObject.keys.sorted()
        assertEquals("Carriers that keep hyphens are in the catalog", emptySet<String>(), kept.keys - carriers.toSet())
        val drifted = mutableListOf<String>()
        for (carrier in carriers) {
            for ((input, number) in normalized.entries.sortedBy { it.key }) {
                val expected = kept[carrier]?.get(input) ?: number
                val actual = CarrierCatalog.carrierTrackingNumber(input, CarrierId(carrier))
                if (actual != expected) drifted += "$carrier ${Json.encodeToString(String.serializer(), input)}: $actual, not $expected"
            }
        }
        assertEquals(drifted.take(10).joinToString("\n"), emptyList<String>(), drifted)
    }

    /** A postal item's number typed with one digit twice, or with a letter of its country typed as the digit it looks
     * like, reads as printed; a carrier's own ten digits between letters, and what no single slip explains, stay. */
    @Test
    fun aSlipInAPostalItemsNumberReadsAsPrinted() {
        for (typed in listOf("RR1123456785DE", "RR1233456785DE", "RR1234567855DE", "rr 112 345 678 5 de")) {
            assertEquals("RR123456785DE", CarrierCatalog.normalize(typed))
        }
        for ((typed, printed) in listOf(
            "NN1123456785BR" to "NN123456785BR", "RS123456785I1" to "RS123456785IL", "RS123456785N0" to "RS123456785NO",
            "RS123456785P1" to "RS123456785PL",
        )) {
            assertEquals(printed, CarrierCatalog.normalize(typed))
        }
        assertEquals(catalog.detect("CP123456785AT"), catalog.detect("CP1233456785AT"))
        for (number in listOf(
            "RR1234567890DE", "RR1123456780DE", "YL1123456785YQ", "HW1123456785SZ", "RR1123456785QQ", "RR1123456785EU",
            "RS123456780I1", "RS1234567851L", "RS123456785N1", "RS123456785DE",
            "AT1123456785TH", "RD1123456785HM", "ES1123456785CA", "VH1123456785US", "AT9999999980TH",
        )) {
            assertEquals(number, CarrierCatalog.normalize(number))
        }
    }

    /** A letter O typed among the digits of a Speedaf number is a zero, for the countries and lengths Speedaf's rules take. */
    @Test
    fun aLetterOInASpeedafNumberReadsAsAZero() {
        for ((typed, printed) in listOf(
            "NGO20099999999" to "NG020099999999", "ng o200 9999 999o" to "NG020099999990", "GHO20099999999T" to "GH020099999999T",
            "MAO99999999R" to "MA099999999R", "AOO99999999E" to "AO099999999E",
        )) {
            assertEquals(printed, CarrierCatalog.normalize(typed))
            assertEquals(catalog.detect(printed), catalog.detect(typed))
        }
        for (number in listOf(
            "FRO20099999999", "FRO99999999R", "NGO2009999999", "NGO200999999999", "MAO99999999", "MAO99999999T", "MAO99999999C",
        )) {
            assertEquals(number, CarrierCatalog.normalize(number))
        }
    }

    /** An Australia Post label's linear barcode reads as its article ID, as Australia Post's label metadata example
     * lays it out; a failing check digit leaves it as typed. */
    @Test
    fun anAustraliaPostLabelBarcodeReadsAsItsArticleId() {
        val article = "2JD020603601000931508"
        assertEquals(article, CarrierCatalog.normalize("0199312650999998912JD020603601000931508"))
        assertEquals(article, CarrierCatalog.normalize("01 99312650999998 91 2JD020603601000931508"))
        assertEquals(catalog.detect(article), catalog.detect("0199312650999998912JD020603601000931508"))
        for (raw in listOf("0199312650999997912JD020603601000931508", "0199312650999998912JD020603601000931507")) {
            assertEquals(raw, CarrierCatalog.normalize(raw))
        }
    }

    /** A Colissimo label's barcode reads as the parcel number it holds, as Colissimo's label note's example lays it out:
     * with the check character the label prints, or with the barcode's own % in front. */
    @Test
    fun aColissimoLabelBarcodeReadsAsItsParcelNumber() {
        val parcel = "9V00001481952"
        for (raw in listOf("0010000119V0000148195226250W", "0010 000 119V 0000 1481 95 226 250 w", "%0010000119V0000148195226250")) {
            assertEquals(raw, parcel, CarrierCatalog.normalize(raw))
        }
        assertEquals(catalog.detect(parcel), catalog.detect("0010000119V0000148195226250W"))
        for (raw in listOf("0010000119V0000148195226250A", "0010000119V0000148195226250", "0010000129V0000148195226250F")) {
            assertEquals(raw, CarrierCatalog.normalize(raw))
        }
    }

    /** A label prints its SSCC behind the bracketed GS1 identifier; carriers track the twenty digits. */
    @Test
    fun anSSCCTypedWithItsBracketedIdentifierReadsAsItsDigits() {
        val sscc = "00370123456789012347"
        assertEquals(sscc, CarrierCatalog.normalize("(00) 3 7012345 678901234 7"))
        assertEquals(catalog.detect(sscc), catalog.detect("(00) 3 7012345 678901234 7"))
        val input = catalog.parse("(00) 370123456789012347")
        assertEquals(TrackingInputMatch.Source.Number, input.source)
        assertEquals(catalog.detect(sscc).candidates, input.candidates)
        // (420) carries the destination ZIP, which is no parcel number.
        for (raw in listOf("(420) 12345", "(420) 12345 (92) 612 90 100 13043 50825 07", "(00) 37012345678901234", "(01) 09501101530003")) {
            assertTrue(raw, CarrierCatalog.normalize(raw).contains("("))
            assertEquals(raw, CarrierMatch.Confidence.None, catalog.detect(raw).confidence)
        }
    }
}
