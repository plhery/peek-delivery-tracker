package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PublicPackage
import com.plhery.peekdeliverytracker.core.api.PublicPackageCarrierData
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import java.time.Instant
import java.util.UUID
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * The name a link's notification leads with, read from the parcels' file without the keys (`DeviceParcelFiles.name`).
 * Synthetic ids only.
 */
class DeviceParcelNameTest {
    private val now = Instant.parse("2026-12-09T10:00:00Z")

    private fun entry(linkId: String, label: String, viewer: Boolean? = null) = DeviceParcel(
        linkId = linkId, label = label, archivedAt = null,
        parcel = Parcel(
            shared = PublicPackage(
                id = UUID.randomUUID(), trackingNumber = "TESTPARCEL000111", label = "", carrier = CarrierId.Dhl,
                createdAt = "2026-12-01T08:00:00Z", syncStatus = SyncStatus.Ok, carrierData = PublicPackageCarrierData(),
                notificationsMuted = false, trackingEvents = emptyList(),
            ),
        ),
        checkedAt = now.timeIntervalSinceReferenceDate, viewer = viewer,
    )

    private fun file(vararg parcels: DeviceParcel): ByteArray =
        DeviceParcelFiles.encoder.encode(ListSerializer(DeviceParcel.serializer()), parcels.toList())

    @Test
    fun theNameThisPhoneGaveTheParcelBehindTheLink() {
        val saved = file(entry("33333333333A", "Birthday gift"), entry("22222222222B", "  Shoes  ", viewer = true), entry("44444444444C", ""))
        assertEquals("Birthday gift", DeviceParcelFiles.name(saved, "33333333333A"))
        // Someone else's parcel followed here goes by the name this phone gave it.
        assertEquals("Shoes", DeviceParcelFiles.name(saved, "22222222222B"))
        assertNull("A parcel without a name", DeviceParcelFiles.name(saved, "44444444444C"))
        assertNull("A link this phone doesn't follow", DeviceParcelFiles.name(saved, "55555555555D"))
        assertNull("No file", DeviceParcelFiles.name(null, "33333333333A"))
        assertNull("A file that is no list", DeviceParcelFiles.name("{".toByteArray(), "33333333333A"))
    }

    @Test
    fun aRowThisBuildCannotReadAsAParcelStillGivesItsName() {
        val rows = Json.parseToJsonElement(file(entry("33333333333A", "Birthday gift")).decodeToString()).jsonArray.map { it.jsonObject }
        val changed = JsonArray(listOf(JsonObject(rows[0] + ("checkedAt" to JsonPrimitive("yesterday"))))).toString().toByteArray()
        assertEquals("Birthday gift", DeviceParcelFiles.name(changed, "33333333333A"))
    }
}
