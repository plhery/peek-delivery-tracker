package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId

/** The carriers of the shared list that ask for a tracking link, for the tests of Add and of Change carrier. */
internal object CarrierLinkFixtures {
    /** A synthetic [number] the carrier asks a link for, and whether it can do without the link. */
    data class Link(val number: String, val optional: Boolean)

    /** Synthetic numbers of the shapes the carriers ask a link for; a carrier with a shape of its own needs one more. */
    private val numbers = listOf("TESTPARCEL123", "9999012345678", "4820391756")

    /** Every carrier a parcel can be added with that asks for a link. */
    fun linked(catalog: CarrierCatalog): Map<CarrierId, Link> = catalog.selectableCarriers
        .filter { carrier -> catalog.info(carrier).tracking.requirements.orEmpty().any { it.field == CarrierRequirement.Field.TrackingUrl } }
        .associateWith { carrier ->
            numbers.firstNotNullOf { number ->
                catalog.requirements(carrier, number).firstOrNull { it.field == CarrierRequirement.Field.TrackingUrl }
                    ?.let { Link(number, it.isOptional) }
            }
        }
}
