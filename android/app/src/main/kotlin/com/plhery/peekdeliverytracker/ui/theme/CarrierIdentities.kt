package com.plhery.peekdeliverytracker.ui.theme

import androidx.annotation.VisibleForTesting
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierBrandAssets
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierDefinition
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import kotlin.coroutines.CoroutineContext
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Each carrier's livery (colours, truck decal, names) from Brand.json and the app's carrier catalog, both decoded once
 * and off the main thread: they are over a megabyte each. Made again for each change of the catalog, so a screen that
 * remembers a carrier's identity takes the new one, as the iPhone's views observing the catalog do. The app makes them
 * through [load]; tests may make them for a catalog of their own.
 */
@Stable
class CarrierIdentities internal constructor(val catalog: CarrierCatalog) {
    /** `CarrierVisualIdentity(carrier)`, its names in `language`. */
    fun of(carrier: CarrierId, language: AppLanguage): CarrierVisualIdentity =
        CarrierVisualIdentity.of(carrier, catalog, language)

    /** `CarrierVisualIdentity.shown(for:)`: the carrier a parcel's card shows, a probable one named as such. */
    fun shown(parcel: Parcel, localizer: Localizer): CarrierVisualIdentity =
        CarrierVisualIdentity.shown(parcel, catalog, localizer)

    /** `catalog.info(for:language:).displayName`. */
    fun displayName(carrier: CarrierId, language: AppLanguage): String = catalog.info(carrier, language).displayName

    companion object {
        /** The identities last made, with the catalog's definitions they were made for. */
        @Volatile
        private var last: Made? = null

        private class Made(val definitions: Map<CarrierId, CarrierDefinition>, val identities: CarrierIdentities)

        /**
         * Where the brand data is decoded: the IO dispatcher, or a test's, which may take as long as a slow phone and
         * has decoded nothing yet.
         */
        @VisibleForTesting
        internal var decoding: CoroutineContext = Dispatchers.IO
            set(value) {
                field = value
                decoded = false
            }

        /** Whether the brand data has been decoded on [decoding] ([prefetch], [load]). */
        @Volatile
        private var decoded = false

        /**
         * The identities made already for `catalog` as it stands, or null. A window made again (a rotation, a change of
         * theme) draws them from its first frame, as the iPhone's views live on through those, rather than without the
         * carriers for a frame, which takes a page's place back to its top.
         */
        fun loaded(catalog: CarrierCatalog, definitions: Map<CarrierId, CarrierDefinition> = catalog.definitions): CarrierIdentities? =
            last?.takeIf { it.identities.catalog === catalog && it.definitions === definitions }?.identities

        /**
         * Starts decoding the brand data on [decoding], in `scope`, for the first window: the stores are made meanwhile
         * ([com.plhery.peekdeliverytracker.PeekApplication.makeContainer]), which don't need it, and the identities of
         * their catalog then come at once rather than after the decode, which the launch window would wait for.
         */
        fun prefetch(scope: CoroutineScope) {
            scope.launch(decoding) {
                CarrierBrandAssets.shared
                decoded = true
            }
        }

        /**
         * The identities of `catalog` as it stands, made now if the brand data has been decoded already, which this
         * never waits for; null otherwise, when [load] makes them. AppContainer makes them as it reads its catalog, so
         * the first window has them from the frame it hears of it ([rememberCarrierIdentities]).
         */
        fun madeIfDecoded(catalog: CarrierCatalog): CarrierIdentities? {
            val definitions = catalog.definitions
            return loaded(catalog, definitions) ?: if (decoded) CarrierIdentities(catalog).also { last = Made(definitions, it) } else null
        }

        /**
         * Decodes the brand data on the IO dispatcher ([decoding]), or finds it decoded already, for the liveries of
         * `catalog` as it stands (`definitions`); the same identities while those haven't changed.
         */
        suspend fun load(catalog: CarrierCatalog, definitions: Map<CarrierId, CarrierDefinition> = catalog.definitions): CarrierIdentities =
            loaded(catalog, definitions) ?: withContext(decoding) {
                CarrierBrandAssets.shared
                decoded = true
                CarrierIdentities(catalog)
            }.also { last = Made(definitions, it) }
    }
}

/** The identities once loaded; null while the catalog or Brand.json is still being read. */
val LocalCarrierIdentities = staticCompositionLocalOf<CarrierIdentities?> { null }

/**
 * The identities of the app's catalog (AppContainer's, null until it is read), made again as it refreshes; null until
 * there is a catalog and Brand.json has been read. Those made already are there from the first frame with the catalog,
 * as AppContainer makes them before it publishes its catalog, and a window made again finds them.
 */
@Composable
fun rememberCarrierIdentities(catalog: CarrierCatalog?): CarrierIdentities? {
    val identities by produceState(catalog?.let { CarrierIdentities.loaded(it) }, catalog) {
        if (catalog == null) return@produceState
        catalog.definitionsFlow.collect { value = CarrierIdentities.load(catalog, it) }
    }
    return identities ?: catalog?.let { CarrierIdentities.loaded(it) }
}

/**
 * Whether the server serves its guides and carrier pages, as the app's catalog last heard (`guidePagesFlow`): without
 * them those addresses are the site's 404 page, so a screen links no guide.
 */
@Composable
fun guidePages(): Boolean {
    val catalog = LocalCarrierIdentities.current?.catalog ?: CarrierCatalog.shared
    val served by catalog.guidePagesFlow.collectAsState()
    return served
}

/** A carrier's identity for a screen, or null while the identities are loading. */
@Composable
fun carrierIdentity(carrier: CarrierId, language: AppLanguage): CarrierVisualIdentity? {
    val identities = LocalCarrierIdentities.current ?: return null
    return remember(identities, carrier, language) { identities.of(carrier, language) }
}

/** The carrier a parcel's card shows (`CarrierVisualIdentity.shown(for:)`), or null while the identities are loading. */
@Composable
fun shownCarrierIdentity(parcel: Parcel, localizer: Localizer, language: AppLanguage): CarrierVisualIdentity? {
    val identities = LocalCarrierIdentities.current ?: return null
    return remember(identities, parcel, language) { identities.shown(parcel, localizer) }
}
