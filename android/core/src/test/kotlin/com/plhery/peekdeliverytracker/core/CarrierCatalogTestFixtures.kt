package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject

/** A carrier's page in the catalog: its tracking page for a number, its page to type a number in, its help page. */
internal enum class CarrierPage(val key: String) { Tracking("trackingUrlTemplate"), Search("trackingSearchUrl"), Help("helpUrl") }

/** The catalogs CarrierCatalogTests.swift builds its dynamic catalogs from, as the same JSON text. */
internal object CarrierCatalogTestFixtures {
    val bundledCatalogData: ByteArray get() = SharedResources.open("CarrierCatalog.json").use { it.readBytes() }

    /**
     * The bundled catalog with these carriers' pages set (or taken away, for null): which pages a live carrier has is the
     * scraper catalog's to change, and a test of a carrier with or without one shouldn't follow it.
     */
    fun bundledWithPages(pages: Map<CarrierId, Map<CarrierPage, String?>>): CarrierCatalog {
        val root = Json.parseToJsonElement(bundledCatalogData.decodeToString()).jsonObject
        val carriers = root.getValue("x-carriers").jsonObject
        val changed = pages.entries.associate { (carrier, set) ->
            val entry = carriers.getValue(carrier.rawValue).jsonObject.toMutableMap()
            for ((page, url) in set) if (url == null) entry.remove(page.key) else entry[page.key] = JsonPrimitive(url)
            carrier.rawValue to JsonObject(entry)
        }
        return CarrierCatalog(JsonObject(root + ("x-carriers" to JsonObject(carriers + changed))).toString().encodeToByteArray())
    }

    val futureCatalogData: ByteArray = """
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
          "trackingUrlForms": [{ "pattern": "^FY(\\d{4})(\\d{4})$", "number": "FY-$1-$2", "lowercase": true }],
          "trackingSearchUrl": "https://tracking.future.example/",
          "linkRules": [{
            "domains": ["tracking.future.example"],
            "path": "^/([^/?#]+)$"
          }, {
            "domains": ["tracking.future.example"],
            "query": "^(FX\\d{8})$"
          }],
          "detectionRules": [{
            "pattern": "^FX\\d{8}$",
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
    """.trimIndent().toByteArray()

    /** A catalog from a newer release whose rules name a check this build does not have. */
    val unknownChecksumCatalogData: ByteArray = """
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
    """.trimIndent().toByteArray()

    /** A carrier whose rule for 17 and 18 is a last resort, beside one that takes any sixteen digits. */
    val lastResortCatalogData: ByteArray = """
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
    """.trimIndent().toByteArray()

    /** Issuers with no tracker, with only universal ones and with their own, beside a carrier whose preferred rule fits them all. */
    val untrackedIssuerCatalogData: ByteArray = """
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
    """.trimIndent().toByteArray()

    val recognitionPatternCatalogData: ByteArray = """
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
    """.trimIndent().toByteArray()

    /** A newer catalog in which one carrier asks for an input this build does not know. */
    val unreadableCarrierCatalogData: ByteArray = """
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
    """.trimIndent().toByteArray()

    val linkRulesCatalogData: ByteArray = """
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
    """.trimIndent().toByteArray()

    /**
     * A catalog in which J&T Express Mexico asks for the last 4 digits of a phone as the scraper's catalog does, beside
     * DPD's optional postcode (`PhoneDigitsCatalog`).
     */
    val phoneDigitsCatalogData: ByteArray = """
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
    """.trimIndent().toByteArray()

    /**
     * A catalog in which DHL names the place where a parcel waits to a reader who gives the delivery postcode, as the
     * scraper's catalog has it (`pickupInput`), beside DPD's optional postcode (`PickupInputCatalog`).
     */
    val pickupInputCatalogData: ByteArray = """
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
    """.trimIndent().toByteArray()
}
