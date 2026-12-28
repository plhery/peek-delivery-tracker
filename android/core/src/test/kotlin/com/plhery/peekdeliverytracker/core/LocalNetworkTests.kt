package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.LocalNetwork.Leads
import com.plhery.peekdeliverytracker.core.LocalNetwork.Networks
import com.plhery.peekdeliverytracker.core.LocalNetwork.Route
import java.net.InetAddress
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** The addresses Android 17 lets the app reach only with the reader's permission, by the network they go through. */
class LocalNetworkTests {
    /** By its digits, which nothing looks up. */
    private fun address(digits: String): InetAddress = InetAddress.getByName(digits)

    private fun route(start: String, length: Int, leads: Leads) = Route(address(start), length, leads)

    private val wifi = listOf(
        route("192.168.1.0", 24, Leads.Straight), route("0.0.0.0", 0, Leads.Onward),
        route("2001:db8:1::", 64, Leads.Straight), route("::", 0, Leads.Onward),
    )

    private fun covers(digits: String, networks: Networks) = LocalNetwork.covers(address(digits), networks)

    @Test
    fun aPrivateAddressOnWifiIsLocalAndAPublicOneIsNot() {
        val networks = Networks(lan = wifi)
        val local = listOf(
            "10.0.0.5", "172.16.0.1", "172.31.255.254", "192.168.1.20", "192.168.40.2", "100.64.0.1", "100.127.255.254", "169.254.7.7", "fe80::1",
        )
        for (digits in local) assertTrue(digits, covers(digits, networks))
        for (digits in listOf("93.184.216.34", "172.32.0.1", "100.128.0.1", "100.63.0.1", "192.169.0.1", "2001:db8:2::1")) {
            assertFalse(digits, covers(digits, networks))
        }
        // The home server's own IPv6 address, reached without the router.
        assertTrue(covers("2001:db8:1::20", networks))
    }

    @Test
    fun theMobileNetworkHasNone() {
        for (digits in listOf("10.0.0.5", "192.168.1.20", "fe80::1")) assertFalse(digits, covers(digits, Networks()))
    }

    @Test
    fun aVpnThatCarriesTheAddressLeavesNothingLocal() {
        val everything = Networks(vpn = listOf(route("0.0.0.0", 0, Leads.Onward), route("::", 0, Leads.Onward)), lan = wifi)
        assertFalse(covers("192.168.1.20", everything))
        assertFalse(covers("2001:db8:1::20", everything))

        // Only its own addresses, as a mesh of the reader's devices: the home network stays outside.
        val mesh = Networks(vpn = listOf(route("100.100.0.0", 16, Leads.Straight)), lan = wifi)
        assertFalse(covers("100.100.3.4", mesh))
        assertTrue(covers("192.168.1.20", mesh))

        // Everything but the home network.
        val around = Networks(vpn = listOf(route("0.0.0.0", 0, Leads.Onward), route("192.168.0.0", 16, Leads.Nowhere)), lan = wifi)
        assertTrue(covers("192.168.1.20", around))
        assertFalse(covers("10.0.0.5", around))

        // Over the mobile network.
        assertFalse(covers("192.168.1.20", Networks(vpn = listOf(route("100.100.0.0", 16, Leads.Straight)))))
    }
}
