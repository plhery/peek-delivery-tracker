package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import java.util.UUID
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer

// What became of a shop's packages and orders the reader added from a pick list, on this device alone: a later read
// then knows an order kept without a number, and gives it its number once it ships. And the lines the reader was
// offered, so that a read on opening tells only of packages they haven't seen.

/** What a line of the pick list became in Peek: the parcel added, or the order kept until a number comes. */
@Serializable
data class ShopImport(val parcel: String? = null, val order: String? = null) {
    val parcelId: UUID? get() = parcel?.let(::uuid)
    val orderId: UUID? get() = order?.let(::uuid)
}

/**
 * What the lines of [account]'s pick lists became in Peek, by site and by the line's key ([ShopPick.key]), kept on this
 * device alone, never synced, and kept when a site is disconnected, for a later sign-in to it.
 */
class ShopImports(private val defaults: UserDefaults) {
    /**
     * [site]'s lines added for [account], by key. A line kept as a guest's order that has since joined an account names
     * the order's id there ([movedOrder]), so that a later read still gives it its number.
     */
    fun of(account: UUID, site: String): Map<String, ShopImport> {
        val lines = read(account)[site].orEmpty()
        val moved = readMoved().takeIf { it.isNotEmpty() } ?: return lines
        return lines.mapValues { (_, line) -> line.order?.let { moved[it.lowercase()] }?.let { line.copy(order = it) } ?: line }
    }

    /**
     * The guest's order [from], kept on this phone, joined the account as the order [to] ([ParcelOrdersStore.bringAlong]):
     * the lines kept as [from] are [to]'s from now on, whoever's they are when the guest's lines join the account's
     * ([handOver]), before or after. The latest [MOST_MOVED] are kept.
     */
    fun movedOrder(from: UUID, to: UUID) {
        val moved = readMoved() + (from.toString().lowercase() to to.toString().lowercase())
        defaults.set(ApiJson.encodeToString(MOVED, moved.entries.toList().takeLast(MOST_MOVED).associate { it.key to it.value }), forKey = MOVED_KEY)
    }

    private fun readMoved(): Map<String, String> = try {
        defaults.string(forKey = MOVED_KEY)?.let { ApiJson.decodeFromString(MOVED, it) }.orEmpty()
    } catch (_: Exception) {
        emptyMap()
    }

    /** The line [key] of [site] became the parcel [id]. */
    fun parcel(account: UUID, site: String, key: String, id: UUID) = put(account, site, key, ShopImport(parcel = id.toString()))

    /** The line [key] of [site] was kept as the order [id], until its number comes. */
    fun order(account: UUID, site: String, key: String, id: UUID) = put(account, site, key, ShopImport(order = id.toString()))

    /** The keys of the lines of [site]'s pick lists [account] was shown on this device. */
    fun seen(account: UUID, site: String): Set<String> = readSeen(seenKey(account))[site].orEmpty().toSet()

    /** [account] was shown [keys] in a pick list of [site]: kept, the latest [MOST_SEEN] of each site. */
    fun saw(account: UUID, site: String, keys: Collection<String>) = add(seenKey(account), site, keys)

    /** The keys of the lines of [site] a notification told [account] of, found while the app was closed. */
    fun told(account: UUID, site: String): Set<String> = readSeen(toldKey(account))[site].orEmpty().toSet()

    /** A notification told [account] of [keys] of [site]: none of them is told again. */
    fun tell(account: UUID, site: String, keys: Collection<String>) = add(toldKey(account), site, keys)

    private fun add(storage: String, site: String, keys: Collection<String>) {
        val all = readSeen(storage)
        val kept = all[site].orEmpty()
        val added = keys.filterNot { it in kept }.distinct()
        if (added.isEmpty()) return
        defaults.set(ApiJson.encodeToString(SEEN, all + (site to (kept + added).takeLast(MOST_SEEN))), forKey = storage)
    }

    /**
     * [from]'s lines join [to]'s, a line [to] has already keeping what it became there, and [from]'s seen lines join
     * [to]'s: a guest's, as someone signs in, whose parcels and orders the account takes. [from] is left with none.
     */
    fun handOver(from: UUID, to: UUID) {
        val lines = read(from)
        if (lines.isNotEmpty()) {
            val kept = read(to)
            val merged = (kept.keys + lines.keys).associateWith { site -> lines[site].orEmpty() + kept[site].orEmpty() }
            defaults.set(ApiJson.encodeToString(ALL, merged), forKey = key(to))
            defaults.removeObject(forKey = key(from))
        }
        val seen = readSeen(seenKey(from))
        if (seen.isNotEmpty()) {
            for ((site, keys) in seen) saw(to, site, keys)
            defaults.removeObject(forKey = seenKey(from))
        }
        val told = readSeen(toldKey(from))
        if (told.isNotEmpty()) {
            for ((site, keys) in told) tell(to, site, keys)
            defaults.removeObject(forKey = toldKey(from))
        }
    }

    private fun readSeen(storage: String): Map<String, List<String>> = try {
        defaults.string(forKey = storage)?.let { ApiJson.decodeFromString(SEEN, it) }.orEmpty()
    } catch (_: Exception) {
        emptyMap()
    }

    private fun put(account: UUID, site: String, key: String, value: ShopImport) {
        val all = read(account)
        defaults.set(ApiJson.encodeToString(ALL, all + (site to (all[site].orEmpty() + (key to value)))), forKey = key(account))
    }

    private fun read(account: UUID): Map<String, Map<String, ShopImport>> = try {
        defaults.string(forKey = key(account))?.let { ApiJson.decodeFromString(ALL, it) }.orEmpty()
    } catch (_: Exception) {
        emptyMap()
    }

    private companion object {
        val ALL = MapSerializer(String.serializer(), MapSerializer(String.serializer(), ShopImport.serializer()))
        val SEEN = MapSerializer(String.serializer(), ListSerializer(String.serializer()))
        val MOVED = MapSerializer(String.serializer(), String.serializer())

        /** The guest's orders whose ids in the account are kept: a guest keeps a hundred things at most. */
        const val MOST_MOVED = 200

        /** Where the guest's orders that joined an account are kept, by their id on this phone: not anyone's own. */
        const val MOVED_KEY = "sdt.shopImportsMovedOrders.v1"

        /** The most lines kept as seen for a site: a read shows a few dozen at most. */
        const val MOST_SEEN = 500

        fun key(account: UUID) = "sdt.shopImports.v1.$account"

        fun seenKey(account: UUID) = "sdt.shopImportsSeen.v1.$account"

        fun toldKey(account: UUID) = "sdt.shopImportsTold.v1.$account"
    }
}
