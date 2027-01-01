package com.plhery.peekdeliverytracker.ui.deliveries

import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.SharedResources
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import org.json.JSONObject

/**
 * The bundled catalog cut to [PINNED_CARRIERS], for the screenshots that show the picker: the same count, letters and
 * rows whatever carriers a scraper release adds. A carrier for each letter keeps the whole rail, A and M fill the rows
 * the shots show, and the rest are the demo's carriers and those the shots name, with the unknown carrier a catalog
 * needs.
 */
internal val pinnedIdentities: CarrierIdentities by lazy {
    val carriers = JSONObject(SharedResources.text("CarrierCatalog.json")).getJSONObject("x-carriers")
    val pinned = JSONObject()
    for (id in PINNED_CARRIERS) carriers.optJSONObject(id)?.let { pinned.put(id, it) }
    CarrierIdentities(CarrierCatalog(JSONObject().put("x-carriers", pinned).toString().toByteArray()))
}

/**
 * The bundled catalog as a server that serves its guides and carrier pages sends it (`guidePages`), as Peek's own does.
 * The bundled one alone says nothing of them, so the screens it draws link no guide.
 */
internal val guideCatalogData: ByteArray
    get() = ("{\"guidePages\": true," + SharedResources.text("CarrierCatalog.json").substringAfter('{')).toByteArray()

/** The bundled catalog's carriers from a server that serves its guides ([guideCatalogData]). */
internal val guideIdentities: CarrierIdentities by lazy { CarrierIdentities(CarrierCatalog(guideCatalogData)) }

/** The bundled catalog with these carriers' help pages set, or taken away where null ([pageIdentities]). */
internal fun helpPageIdentities(vararg pages: Pair<String, String?>): CarrierIdentities =
    pageIdentities(*pages.map { (id, url) -> id to mapOf("helpUrl" to url) }.toTypedArray())

/**
 * The bundled catalog with these carriers' pages set by their key (`trackingUrlTemplate`, `trackingSearchUrl`,
 * `helpUrl`), or taken away where null: which pages a live carrier has is the scraper catalog's to change, and a test
 * of a carrier with or without one shouldn't follow it.
 */
internal fun pageIdentities(vararg pages: Pair<String, Map<String, String?>>): CarrierIdentities {
    val root = JSONObject(SharedResources.text("CarrierCatalog.json"))
    val carriers = root.getJSONObject("x-carriers")
    for ((id, set) in pages) {
        val entry = carriers.getJSONObject(id)
        for ((key, url) in set) if (url == null) entry.remove(key) else entry.put(key, url)
    }
    return CarrierIdentities(CarrierCatalog(root.toString().toByteArray()))
}

/**
 * The bundled catalog with the demo's posts and FedEx under their Chinese names, as the server serves them
 * (`localNames`), whether the bundled one holds them yet or not.
 */
internal val chineseNamedIdentities: CarrierIdentities by lazy {
    val root = JSONObject(SharedResources.text("CarrierCatalog.json"))
    val carriers = root.getJSONObject("x-carriers")
    for ((id, name) in listOf("swiss-post" to "瑞士邮政", "la-poste" to "法国邮政", "spring-gds" to "荷兰邮政", "an-post" to "爱尔兰邮政", "fedex" to "联邦快递")) {
        carriers.getJSONObject(id).put("localNames", JSONObject().put("zh", name))
    }
    CarrierIdentities(CarrierCatalog(root.toString().toByteArray()))
}

/**
 * The bundled catalog with DHL as it names where a parcel waits to a reader who gives the delivery postcode, which it
 * lists for nothing else (`pickupInput`).
 */
internal val pickupInputIdentities: CarrierIdentities by lazy {
    val root = JSONObject(SharedResources.text("CarrierCatalog.json"))
    val tracking = root.getJSONObject("x-carriers").getJSONObject("dhl").getJSONObject("tracking")
    tracking.remove("requirements")
    tracking.put(
        "pickupInput",
        JSONObject()
            .put("field", "dpdPostcode").put("validator", "internationalPostcode").put("optional", true).put("showsMore", true)
            .put("label", "Delivery postcode").put("type", "text").put("pattern", "^[0-9]{5}$").put("maxLength", 5)
            .put("inputMode", "numeric").put("placeholder", "10115"),
    )
    CarrierIdentities(CarrierCatalog(root.toString().toByteArray()))
}

private val PINNED_CARRIERS = listOf(
    "139express", "a-tu-hora-express", "ab-courier", "a-duie-pyle", "a1-post", "aaa-cooper", "abf-freight", "ace-ee",
    "ace-lv", "ace-lt", "aci-express-kr", "acs-courier", "aeropost", "aex-paraguay", "afghan-post", "air-star-xpress",
    "airmee", "bangladesh-post", "c-chez-vous", "d-express", "e-cargo", "famafutar", "gaash", "houng-ah-loun",
    "icc-worldwide", "j-and-t-cargo", "kargoist", "loomis-express", "lotte-global", "lso", "m-and-p", "m-one",
    "madhur-courier", "maersk-ecommerce", "magyar-posta", "mailamericas", "mailplus-au", "mainfreight", "major-express",
    "makati-express", "maltapost", "mandae", "maritime-ontario", "maruti-air", "matkahuolto", "mauritius-post", "nacex",
    "oak-harbor", "paack", "quality-post", "rl-carriers", "saee", "t-cat", "ubi-smart-parcel", "valmo", "wahana",
    "x-express-ba", "yalidine", "z-leading",
    "aliexpress", "an-post", "chronopost", "colis-prive", "colisweb", "dhl", "dpd", "fedex", "gls-de", "gls-fr",
    "la-poste", "mondial-relay", "planzer", "relais-colis", "spring-gds", "swiss-post", "ups", "unknown",
)
