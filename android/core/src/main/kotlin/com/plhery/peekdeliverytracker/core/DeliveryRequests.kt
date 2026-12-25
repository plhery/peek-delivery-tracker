package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.DeliveryRequest
import com.plhery.peekdeliverytracker.core.api.DeliveryRequestWho
import com.plhery.peekdeliverytracker.core.api.ImportCharges
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import java.net.URI
import java.time.Instant
import java.util.Locale

/**
 * What the parcel's carrier waits for before it can deliver it ([Parcel.deliveryRequest]), as it stands now: past the last
 * moment the carrier takes the recipient's answer, the carrier or the shop is who to ask. None for a parcel archived,
 * delivered, marked as delivered or on its way back, as on the web (`openDeliveryRequest`).
 */
fun Parcel.openDeliveryRequest(now: Instant = AppClock.now()): DeliveryRequest? {
    val request = deliveryRequest ?: return null
    if (isArchived || returnInProgress || currentStage?.isFinal == true) return null
    val until = request.until?.takeIf { request.who == DeliveryRequestWho.Recipient } ?: return request
    val ends = DateParser.date(until)
    if (ends != null && now <= ends) return request
    return request.copy(who = DeliveryRequestWho.Contact, url = null, until = null)
}

/** The scan that asks, which its carrier's words are quoted from: a later one can head the parcel meanwhile. */
fun Parcel.askingScan(request: DeliveryRequest): TrackingEvent? = trackingEvents.firstOrNull { it.id == request.scan }

/** The carrier's name in the reader's language: none for one the catalog doesn't know. */
private fun CarrierCatalog.knownName(carrier: CarrierId?, language: AppLanguage): String? =
    carrier?.takeIf { info(it) != info(CarrierId.Unknown) }?.let { info(it, language).displayName }

/**
 * Who can answer the carrier, and how, in a line under what it waits for ("attention.address"), as on the web
 * (`deliveryRequestLine`).
 */
fun Localizer.deliveryRequestLine(request: DeliveryRequest, catalog: CarrierCatalog = CarrierCatalog.shared): String {
    if (request.who == DeliveryRequestWho.Sender) return text("request.sender")
    val name = catalog.knownName(request.carrier, language)
    val line = when {
        name == null -> text("request.contactAny")
        request.who == DeliveryRequestWho.Contact -> text("request.contact", mapOf("carrier" to name))
        else -> text(if (request.until == null) "request.address" else "request.addressToday", mapOf("carrier" to name))
    }
    // Readers have written their address to Peek: it reaches nobody there.
    return LittleWords.sentences(line, text("request.notHere"))
}

/**
 * Where the parcel's owner goes on to about it: the carrier's own page for it, else, for an address nobody is known to
 * correct, the carrier's help page. None without a carrier or a page.
 */
fun CarrierCatalog.requestLink(request: DeliveryRequest, language: AppLanguage): ParcelTrackingLink? {
    val carrier = request.carrier ?: return null
    val name = knownName(carrier, language) ?: return null
    val url = request.url ?: if (request.who == DeliveryRequestWho.Contact) helpUrl(carrier, language) else null
    return url?.let { ParcelTrackingLink(carrier, name, it, ParcelTrackingLink.Role.Active) }
}

/** The sites a carrier's charges are paid on: an address anywhere else is never shown as one to pay at. */
private val PAYMENT_SITES = mapOf("www.laposte.fr" to CarrierId.LaPoste)

/** The carrier whose own page the charges can be paid on ([ImportCharges.paymentUrl]), while they are owed. */
internal val ImportCharges.paymentCarrier: CarrierId?
    get() {
        val url = paymentUrl?.takeIf { paid != true }?.let { runCatching { URI(it) }.getOrNull() } ?: return null
        val own = url.scheme.equals("https", ignoreCase = true) && url.userInfo == null && url.port == -1
        return if (own) PAYMENT_SITES[url.host?.lowercase(Locale.ROOT)] else null
    }

/**
 * The carrier's own page to pay the parcel's import charges on, beside their line ([Localizer.importCharges]), until the
 * parcel is delivered, returned or archived, as on the web (`paymentPage`). It names the parcel's number, so it shows only
 * where the number does.
 */
fun CarrierCatalog.paymentLink(parcel: Parcel, language: AppLanguage): ParcelTrackingLink? {
    if (parcel.isArchived || parcel.currentStage?.isFinal == true || parcel.trackingNumber.isEmpty()) return null
    val charges = parcel.carrierData?.importCharges ?: return null
    val carrier = charges.paymentCarrier ?: return null
    return ParcelTrackingLink(carrier, info(carrier, language).displayName, charges.paymentUrl!!, ParcelTrackingLink.Role.Active)
}

/**
 * Counts `parcel-delivery-request-shown` as a parcel's page says who can answer its carrier ([deliveryRequestLine]), with
 * who as its reason: at most once a day for each parcel and line while the app runs, as the web counts it on a page load.
 */
object DeliveryRequestShown : ShownOnceADay("parcel-delivery-request-shown")

/** Counts `parcel-import-charges-shown` as a parcel's page links the page to pay its import charges, as [DeliveryRequestShown]. */
object ImportChargesShown : ShownOnceADay("parcel-import-charges-shown")
