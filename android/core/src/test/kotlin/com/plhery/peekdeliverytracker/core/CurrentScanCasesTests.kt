package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.event
import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.util.UUID
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Which scan is a parcel's current one, as the web (`src/lib/currentScan.cases.test.ts`) and the iPhone read it
 * (shared/current-scan-cases.json): a scan on the way within the hour after a delivery leaves the delivery current.
 */
class CurrentScanCasesTests {
    @Test
    fun theCurrentScanIsTheWebsAndTheIPhones() {
        val text = javaClass.getResourceAsStream("/peek/CurrentScanCases.json")!!.use { it.readBytes().decodeToString() }
        val cases = ApiJson.parseToJsonElement(text).jsonObject.getValue("cases").jsonArray.map { it.jsonObject }
        assertTrue(cases.isNotEmpty())
        for (case in cases) {
            val id = UUID.randomUUID()
            val events = case.getValue("scans").jsonArray.map { scan ->
                val (stage, at) = scan.jsonArray.map { it.jsonPrimitive.content }
                event(id, TrackingStage.fromRawValue(stage)!!, at)
            }
            val current = makeParcel(id, events = events).carrierEvent
            assertEquals(
                case.getValue("name").jsonPrimitive.content,
                case.getValue("current").jsonArray.map { it.jsonPrimitive.content },
                listOf(current?.stage?.rawValue, current?.occurredAt),
            )
        }
    }
}
