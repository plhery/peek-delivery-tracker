package com.plhery.peekdeliverytracker.core

import java.net.Inet4Address
import java.net.Inet6Address
import java.net.InetAddress

/**
 * What Android calls the local network, which an app made for Android 17 reaches only with the reader's permission
 * (developer.android.com/privacy-and-security/local-network-permission): the private addresses of a Wi-Fi or a wired
 * network, and any other the phone reaches there without a router, such as a home server's own IPv6 address. What goes
 * through a VPN or the mobile network isn't.
 */
object LocalNetwork {
    /** Where a network sends the addresses that start with the first [length] bits of [start]. */
    data class Route(val start: InetAddress, val length: Int, val leads: Leads)

    enum class Leads {
        /** To the device itself, on the phone's own network. */
        Straight,

        /** To a router, or into a VPN's tunnel. */
        Onward,

        /** Nowhere: a VPN leaves these addresses to the network under it. */
        Nowhere,
    }

    /**
     * The networks the app's requests go through: the VPN's routes, null without one, and those of the Wi-Fi or the wired
     * network, under the VPN if there is one, null on the mobile network alone.
     */
    data class Networks(val vpn: List<Route>? = null, val lan: List<Route>? = null)

    /** Whether Android holds back a request to `address` until the reader allows the local network. */
    fun covers(address: InetAddress, networks: Networks): Boolean {
        val lan = networks.lan ?: return false
        val tunnel = networks.vpn?.let { route(address, it) }
        if (tunnel != null && tunnel.leads != Leads.Nowhere) return false
        return isPrivate(address) || address is Inet6Address && route(address, lan)?.leads == Leads.Straight
    }

    /** 10/8, 172.16/12, 192.168/16, 100.64/10 and 169.254/16; fe80::/10. */
    private fun isPrivate(address: InetAddress): Boolean {
        if (address.isLinkLocalAddress) return true
        if (address !is Inet4Address) return false
        val bytes = address.address
        return address.isSiteLocalAddress || bytes[0] == 100.toByte() && bytes[1].toInt() and 0xC0 == 64
    }

    /** The route an address takes: the most precise one that holds it. */
    private fun route(address: InetAddress, routes: List<Route>): Route? =
        routes.filter { holds(it, address) }.maxByOrNull { it.length }

    private fun holds(route: Route, address: InetAddress): Boolean {
        val start = route.start.address
        val bytes = address.address
        if (start.size != bytes.size) return false
        return (0 until route.length.coerceAtMost(bytes.size * 8)).all { bit ->
            val mask = 0x80 shr (bit % 8)
            start[bit / 8].toInt() and mask == bytes[bit / 8].toInt() and mask
        }
    }
}
