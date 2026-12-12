package com.plhery.peekdeliverytracker.ui.settings

import com.plhery.peekdeliverytracker.core.ShopImportAnswer
import com.plhery.peekdeliverytracker.core.ShopImportClient
import com.plhery.peekdeliverytracker.core.api.ShopImportResponse
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportRulesPaths
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.api.TrackingStage

/**
 * Import from shops as a test sets it: each read answers [offer] (null for a server that opens it to no account, as
 * its 404 reads), or fails with [failure]. [tags] notes the tag each read sent, in order. Nothing leaves the test.
 */
class FakeShopImportClient : ShopImportClient {
    var offer: ShopImportResponse? = null
    var failure: Exception? = null
    val tags = mutableListOf<String?>()

    override suspend fun read(tag: String?): ShopImportAnswer {
        tags += tag
        failure?.let { throw it }
        val offer = offer ?: return ShopImportAnswer.Closed
        return ShopImportAnswer.Rules(offer, "\"synthetic\"")
    }
}

/** Amazon's rules as the server serves them: amazon.fr open, the other sites not checked yet unless a test opens them. */
object ShopImportFixtures {
    private fun site(name: String, enabled: Boolean, reason: String? = null) = ShopImportSite(name, listOf("www.$name"), enabled, reason)

    fun amazon(
        open: List<String> = listOf("amazon.fr"),
        paused: List<String> = emptyList(),
        enabled: Boolean = true,
    ) = ShopImportRules(
        shop = "amazon", name = "Amazon", schema = 1, version = "2026-12-12.1", enabled = enabled,
        reason = if (enabled) null else "paused",
        paths = ShopImportRulesPaths(
            signIn = listOf("/ap/signin"), checks = listOf("/ap/cvf", "/ap/mfa"), orders = "/gp/css/order-history",
            track = "/progress-tracker/package", share = "/progress-tracker/package/share",
        ),
        codes = mapOf("IN_TRANSIT" to TrackingStage.InTransit, "DELIVERED" to TrackingStage.Delivered),
        sites = listOf("amazon.fr", "amazon.de", "amazon.es", "amazon.it", "amazon.co.uk").map {
            when (it) {
                in open -> site(it, true)
                in paused -> site(it, false, "paused")
                else -> site(it, false, "unchecked")
            }
        },
    )

    fun offer(amazon: ShopImportRules = amazon()) = ShopImportResponse(schema = 1, shops = listOf(amazon))
}
