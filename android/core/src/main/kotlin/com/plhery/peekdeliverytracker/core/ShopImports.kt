package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import java.time.Instant
import java.util.UUID
import kotlinx.serialization.KSerializer
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer
import kotlinx.serialization.descriptors.PrimitiveKind
import kotlinx.serialization.descriptors.PrimitiveSerialDescriptor
import kotlinx.serialization.descriptors.SerialDescriptor
import kotlinx.serialization.encoding.Decoder
import kotlinx.serialization.encoding.Encoder

// What became of a shop's packages and orders a read added, by itself or from the reader's ticks, on this device alone:
// a later read then knows an order kept without a number, and gives it its number once it ships. And the lines the
// reader was shown, so that a read adds by itself only packages they haven't seen and never one they left out
// (shopAutomatic), those whose parcel a read described, and what each site's last read found, so that opening the site
// shows its list at once.

/** What a line of the pick list became in Peek: the parcel added, or the order kept until a number comes. */
@Serializable
data class ShopImport(
    val parcel: String? = null,
    val order: String? = null,
    /** When the shop gave the share link the parcel is followed by, asked for on the orders page ([shopListedShares]). */
    @Serializable(with = IsoInstantSerializer::class) val linkedAt: Instant? = null,
    /** When a read last asked for that link in vain, or couldn't give it to the parcel. */
    @Serializable(with = IsoInstantSerializer::class) val triedAt: Instant? = null,
) {
    val parcelId: UUID? get() = parcel?.let(::uuid)
    val orderId: UUID? get() = order?.let(::uuid)
}

/** What a site's lines added from its lists are now ([shopLinesLeft]), by key. */
data class ShopLinesLeft(
    /** Those still in Peek. */
    val here: Map<String, ShopImport>,
    /** Those whose parcel or order the reader deleted from Peek since, with what they had become. */
    val gone: Map<String, ShopImport> = emptyMap(),
)

/**
 * What the lines [added] from a site's lists are now, against the [parcels] and the [orders] kept without a number in
 * Peek, those archived among them: a line whose parcel or order is no longer there was deleted for good, on this phone
 * or another device. A parcel merged into another stands as that one, and an order that got its number as its package's
 * line. Null for a list that wasn't read, as one that failed to load or the one this phone saved: nothing missing from it
 * was deleted.
 */
fun shopLinesLeft(added: Map<String, ShopImport>, parcels: List<Parcel>?, orders: List<ParcelOrder>?): ShopLinesLeft {
    if (parcels == null) return ShopLinesLeft(added)
    val ids = parcels.flatMap { listOfNotNull(it.id, it.carrierData?.mergedPackageId, it.carrierData?.originalPackageId) }.toSet()
    val kept = orders?.map { it.id }?.toSet()
    val packages = added.filterValues { it.parcelId in ids }.keys
    val here = added.filter { (key, line) ->
        key in packages || line.parcel == null && (kept == null || line.orderId in kept || packages.any { shopSameOrder(it, key) })
    }
    return ShopLinesLeft(here, added - here.keys)
}

/** Whether the lines [one] and [other], by key, are of one order whose number the shop gives. */
private fun shopSameOrder(one: String, other: String): Boolean =
    one.substringBefore('/').let { it.isNotEmpty() && it == other.substringBefore('/') }

/**
 * What a read of a site found, as the shop reader answered it, kept on this device to show its list again without
 * reading ([ShopImports.kept]): its orders, the Track pages read and the share links
 * the shop gave, by package, and when.
 */
@Serializable
data class ShopReadKept(
    @Serializable(with = IsoInstantSerializer::class) val readAt: Instant,
    val orders: List<ShopReaderOrder>,
    val readings: Map<String, ShopReaderParcel>,
    val shares: Map<String, String> = emptyMap(),
    /**
     * The Track pages of the packages opened or in Peek, by key: those the orders pages list, and those of the open
     * parcels in Peek they no longer do. Amazon's reads keep them.
     */
    val pages: Map<String, ShopPageSeen>? = null,
    /** When a read of Amazon last read all the orders pages it reads ([shopOlder]); null where one of them failed. */
    @Serializable(with = IsoInstantSerializer::class) val wholeAt: Instant? = null,
    /** The lines deleted from Peek before this read ([ShopLinesLeft.gone]), which it read as those not in Peek. */
    val gone: Set<String>? = null,
    /** The delivered packages whose Track pages it was still to open when it was given up, by key. */
    val later: List<String>? = null,
) {
    /**
     * Whether this read can't offer a line deleted from Peek since ([gone], by key): it left the page of a package in
     * Peek closed, or has no share link for one only the phone could follow without it ([shop] being the shop's name).
     */
    fun misses(gone: Set<String>, shop: String): Boolean = orders.flatMap { it.packages.orEmpty() }.any { box ->
        if (box.key !in gone || box.key in this.gone.orEmpty() || box.track == null || box.said != null) return@any false
        val reading = readings[box.key] ?: return@any true
        box.key !in shares && shopShares(reading, box.key, shop, emptySet(), emptyMap())
    }
}

/** A package's Track page, as the reads of its site saw it ([trackPlan]). */
@Serializable
data class ShopPageSeen(
    /** Its address, which opens it once the orders pages no longer list the package. */
    val track: String? = null,
    /** When a read last opened it. */
    @Serializable(with = IsoInstantSerializer::class) val at: Instant? = null,
    /** The stages it, the parcel in Peek and the orders page had then: null where it didn't load. */
    val stages: List<String>? = null,
    /** What the orders page said of the package as the page told nothing of it: null where it did tell. */
    val missed: String? = null,
) {
    /** It didn't load when a read last opened it. */
    val failed: Boolean get() = at != null && stages == null && missed == null
}

/** An instant as ISO 8601 text, to the nanosecond. */
private object IsoInstantSerializer : KSerializer<Instant> {
    override val descriptor: SerialDescriptor = PrimitiveSerialDescriptor("IsoInstant", PrimitiveKind.STRING)

    override fun deserialize(decoder: Decoder): Instant = Instant.parse(decoder.decodeString())

    override fun serialize(encoder: Encoder, value: Instant) = encoder.encodeString(value.toString())
}

/**
 * What the lines of [account]'s pick lists became in Peek, by site and by the line's key ([ShopPick.key]), the lines it
 * was shown and those whose parcel a read described ([shopDescription]), once each: kept on this device alone, never
 * synced, and kept when a site is disconnected, for a later sign-in to it. What each site's last read found
 * ([ShopReadKept]) is kept too, until the site is disconnected.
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

    /**
     * The line [key] of [site] became the parcel [id], followed since [linkedAt] by a share link of the orders page's, if
     * it is, and asked for one in vain at [triedAt], if it was.
     */
    fun parcel(account: UUID, site: String, key: String, id: UUID, linkedAt: Instant? = null, triedAt: Instant? = null) =
        put(account, site, key, ShopImport(parcel = id.toString(), linkedAt = linkedAt, triedAt = triedAt))

    /** The line [key] of [site] was kept as the order [id], until its number comes. */
    fun order(account: UUID, site: String, key: String, id: UUID) = put(account, site, key, ShopImport(order = id.toString()))

    /** The keys of the lines of [site]'s pick lists [account] was shown on this device. */
    fun seen(account: UUID, site: String): Set<String> = readSeen(seenKey(account))[site].orEmpty().toSet()

    /** [account] was shown [keys] in a pick list of [site]: kept, the latest [MOST_SEEN] of each site. */
    fun saw(account: UUID, site: String, keys: Collection<String>) = add(seenKey(account), site, keys)

    /** The keys of the lines of [site] a notification told [account] of, added while the app was closed. */
    fun told(account: UUID, site: String): Set<String> = readSeen(toldKey(account))[site].orEmpty().toSet()

    /** A notification told [account] of [keys] of [site]: none of them is told again. */
    fun tell(account: UUID, site: String, keys: Collection<String>) = add(toldKey(account), site, keys)

    /** The keys of the lines of [site] whose parcel a read described for [account] on this device. */
    fun described(account: UUID, site: String): Set<String> = readSeen(describedKey(account))[site].orEmpty().toSet()

    /** A read described the parcel of the line [key] of [site]: kept, the latest [MOST_SEEN] of each site. */
    fun describe(account: UUID, site: String, key: String) = add(describedKey(account), site, listOf(key))

    /**
     * Whether what the last read of [site] found for [account] waits for the app to be in front to be added: a guest's
     * lookups may take the browser check, which shows nowhere else.
     */
    fun waitsForFront(account: UUID, site: String): Boolean = site in readWaiting(account)

    /** What the last read of [site] found for [account] waits for the app to be in front ([on]), or no longer does. */
    fun waitForFront(account: UUID, site: String, on: Boolean) {
        val all = readWaiting(account)
        if (on == site in all) return
        writeWaiting(account, if (on) all + site else all - site)
    }

    private fun readWaiting(account: UUID): Set<String> = try {
        defaults.string(forKey = waitingKey(account))?.let { ApiJson.decodeFromString(WAITING, it) }.orEmpty().toSet()
    } catch (_: Exception) {
        emptySet()
    }

    private fun writeWaiting(account: UUID, sites: Set<String>) {
        if (sites.isEmpty()) defaults.removeObject(forKey = waitingKey(account))
        else defaults.set(ApiJson.encodeToString(WAITING, sites.toList()), forKey = waitingKey(account))
    }

    /** What the last read of [site] found for [account], if one kept it here. */
    fun kept(account: UUID, site: String): ShopReadKept? = readKept(account)[site]

    /** The read of [site] found [kept]: it stands for the site's last read. */
    fun keep(account: UUID, site: String, kept: ShopReadKept) {
        defaults.set(ApiJson.encodeToString(KEPT, readKept(account) + (site to kept)), forKey = keptKey(account))
    }

    /** [site] was disconnected: its last read is no longer shown. */
    fun forget(account: UUID, site: String) {
        waitForFront(account, site, false)
        val all = readKept(account)
        if (site !in all) return
        defaults.set(ApiJson.encodeToString(KEPT, all - site), forKey = keptKey(account))
    }

    private fun add(storage: String, site: String, keys: Collection<String>) {
        val all = readSeen(storage)
        val kept = all[site].orEmpty()
        val added = keys.filterNot { it in kept }.distinct()
        if (added.isEmpty()) return
        defaults.set(ApiJson.encodeToString(SEEN, all + (site to (kept + added).takeLast(MOST_SEEN))), forKey = storage)
    }

    /**
     * [from]'s lines join [to]'s, a line [to] has already keeping what it became there, and [from]'s lines seen, told and
     * described, and its sites' last reads and those that wait for the app in front, join [to]'s, [to]'s own read kept
     * where both have one: a guest's, as someone signs in, whose parcels and orders the account takes. [from] is left with
     * none.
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
        val described = readSeen(describedKey(from))
        if (described.isNotEmpty()) {
            for ((site, keys) in described) add(describedKey(to), site, keys)
            defaults.removeObject(forKey = describedKey(from))
        }
        val reads = readKept(from)
        if (reads.isNotEmpty()) {
            defaults.set(ApiJson.encodeToString(KEPT, reads + readKept(to)), forKey = keptKey(to))
            defaults.removeObject(forKey = keptKey(from))
        }
        val waiting = readWaiting(from)
        if (waiting.isNotEmpty()) {
            writeWaiting(to, readWaiting(to) + waiting)
            writeWaiting(from, emptySet())
        }
    }

    private fun readKept(account: UUID): Map<String, ShopReadKept> = try {
        defaults.string(forKey = keptKey(account))?.let { ApiJson.decodeFromString(KEPT, it) }.orEmpty()
    } catch (_: Exception) {
        emptyMap()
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
        val KEPT = MapSerializer(String.serializer(), ShopReadKept.serializer())
        val WAITING = ListSerializer(String.serializer())

        /** The guest's orders whose ids in the account are kept: a guest keeps a hundred things at most. */
        const val MOST_MOVED = 200

        /** Where the guest's orders that joined an account are kept, by their id on this phone: not anyone's own. */
        const val MOVED_KEY = "sdt.shopImportsMovedOrders.v1"

        /** The most lines kept as seen for a site: a read shows a few dozen at most. */
        const val MOST_SEEN = 500

        fun key(account: UUID) = "sdt.shopImports.v1.$account"

        fun seenKey(account: UUID) = "sdt.shopImportsSeen.v1.$account"

        fun toldKey(account: UUID) = "sdt.shopImportsTold.v1.$account"

        fun describedKey(account: UUID) = "sdt.shopImportsDescribed.v1.$account"

        fun keptKey(account: UUID) = "sdt.shopReadKept.v1.$account"

        fun waitingKey(account: UUID) = "sdt.shopImportsWaiting.v1.$account"
    }
}
