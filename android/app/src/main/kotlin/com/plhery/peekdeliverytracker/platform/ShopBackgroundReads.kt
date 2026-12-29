package com.plhery.peekdeliverytracker.platform

import android.content.Context
import androidx.lifecycle.Lifecycle
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import androidx.work.workDataOf
import com.plhery.peekdeliverytracker.PeekApplication
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NativeRoute
import com.plhery.peekdeliverytracker.core.ShopConnection
import com.plhery.peekdeliverytracker.core.ShopPick
import com.plhery.peekdeliverytracker.core.ShopPickOrder
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.shopAddedNames
import com.plhery.peekdeliverytracker.core.shopCarrier
import com.plhery.peekdeliverytracker.core.shopLabel
import com.plhery.peekdeliverytracker.core.shopOwner
import com.plhery.peekdeliverytracker.ui.deliveries.ContainerDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesSource
import com.plhery.peekdeliverytracker.ui.settings.ShopRead
import java.util.UUID
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.withContext

/**
 * Import from shops' reads while the app is closed, of the sites the reader allowed them for
 * ([ShopConnection.background]), on Android alone: a check every [ShopConnection.BACKGROUND_WAITING_GAP], on a network
 * and with the battery not low, reads each site due ([ShopConnection.dueInBackground]): every 6 hours while an order of
 * it waits for its number or a parcel only the phone follows is on its way, else once a day, for new orders. A read runs
 * as one on opening does, in a page of its own out of sight ([com.plhery.peekdeliverytracker.ui.settings.ShopFinds.readInBackground]):
 * it gives the orders kept without a number theirs, moves on the parcels the phone follows and adds by itself the new
 * packages on their way the reader wasn't shown. What it added shows in the parcel list's line, and a notification
 * tells of the packages on their way among it ("Kettle is on its way", "3 new parcels from Amazon"), which opens the
 * site's list ([NativeRoute.ShopFound]), counted as it is posted ("shop-import-bg-added-shown", by site); the orders not
 * shipped yet it kept make none. The lines it couldn't add wait in the parcel list's
 * line alone, for the next read to try again; those a guest's lookup takes the browser check for are added as the app
 * comes to the front, without a word until then ([com.plhery.peekdeliverytracker.ui.settings.ShopFinds.finish]). The
 * check is scheduled while a site of whom Peek reads for (the account
 * signed in, or this phone's guest) allows it ([sync]).
 *
 * A parcel's push also starts one ([nudge]), on a network: where the parcel came from a shop's share link and has just
 * shipped with a carrier the share link doesn't follow, its site is read for the carrier's number, which the server
 * then follows the parcel with.
 */
class ShopBackgroundReads(context: Context, parameters: WorkerParameters) : CoroutineWorker(context, parameters) {
    override suspend fun doWork(): Result {
        val app = applicationContext as PeekApplication
        withContext(Dispatchers.Main) {
            // In front, the app reads its sites as it comes there.
            if (app.foreground.lifecycle.currentState.isAtLeast(Lifecycle.State.STARTED)) return@withContext
            app.makeContainer()
            val stores = app.container.filterNotNull().first()
            stores.session.stateFlow.first { it != AuthenticationState.Loading }
            val source = ContainerDeliveries(stores)
            val account = source.session.value.shopOwner { source.shopGuest } ?: return@withContext
            if (!source.shopConnections.anyBackground(account)) return@withContext sync(app, false)
            val news = inputData.getString(PARCEL)?.let { runCatching { UUID.fromString(it) }.getOrNull() }
                ?: inputData.getString(LINK)?.let(stores.parcels::followedHere)
            source.shopFinds.readInBackground(source, account, app, news) { read, added -> tell(app, source, stores.localizer, read, added) }
        }
        return Result.success()
    }

    companion object {
        private const val NAME = "shop-background-reads"
        private const val NEWS = "shop-background-news"
        private const val PARCEL = "parcel"
        private const val LINK = "link"

        /** Checks for reads while the app is closed ([on]), or stops checking: a check already scheduled keeps its time. */
        fun sync(context: Context, on: Boolean) {
            val work = WorkManager.getInstance(context)
            if (!on) {
                work.cancelUniqueWork(NAME)
                return
            }
            val request = PeriodicWorkRequestBuilder<ShopBackgroundReads>(ShopConnection.BACKGROUND_WAITING_GAP, TimeUnit.MILLISECONDS)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).setRequiresBatteryNotLow(true).build())
                .build()
            work.enqueueUniquePeriodicWork(NAME, ExistingPeriodicWorkPolicy.KEEP, request)
        }

        /**
         * A read for the news of a parcel ([route]: the account's parcel, or the link of one this phone follows), on a
         * network, after any other such read: it reads the parcel's site where the parcel waits for its carrier's number
         * ([com.plhery.peekdeliverytracker.core.waitsForShopNumber]), and the sites due as the regular check does.
         */
        fun nudge(context: Context, route: NativeRoute) {
            val data = when (route) {
                is NativeRoute.Parcel -> workDataOf(PARCEL to route.id.toString())
                is NativeRoute.Link -> workDataOf(LINK to route.id)
                else -> return
            }
            val request = OneTimeWorkRequestBuilder<ShopBackgroundReads>()
                .setInputData(data)
                .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .build()
            WorkManager.getInstance(context).enqueueUniqueWork(NEWS, ExistingWorkPolicy.APPEND_OR_REPLACE, request)
        }

        /**
         * The notification of [added], the lines [read] added by itself that no notification told of yet, with their
         * orders: of the packages on their way among them alone, an order not shipped yet telling of nothing; none where
         * there is none. One names its parcel as it was added ([shopLabel]) and says it is on its way, from the shop with
         * the carrier it was filed under ("Kettle is on its way", "From Amazon, with UPS."), or from the shop alone where
         * the carrier is unknown or the shop's own; several say how many over their names ("3 new parcels from Amazon",
         * [shopAddedNames]). In the parcels' channel, opening the site's list.
         */
        internal fun notification(localizer: Localizer, read: ShopRead, added: List<Pair<ShopPick, ShopPickOrder>>): Map<String, String>? {
            val shop = read.rules.name
            val onTheWay = added.filter { (pick) -> pick.kind == ShopPick.Kind.OnTheWay }
            val (title, body) = when (onTheWay.size) {
                0 -> return null
                1 -> {
                    val (pick, order) = onTheWay.single()
                    val carrier = pick.number?.takeIf { pick.share == null && !pick.byShop }?.let { shopCarrier(it, pick.carrier) }
                        ?.takeIf { it != CarrierId.Unknown }
                    localizer.text("shopImport.bg.addedOne", mapOf("name" to shopLabel(pick, order, shop, localizer))) to if (carrier == null) {
                        localizer.text("shopImport.bg.addedOne.shop", mapOf("shop" to shop))
                    } else {
                        val name = CarrierCatalog.shared.info(carrier, localizer.language).displayName
                        localizer.text("shopImport.bg.addedOne.carrier", mapOf("shop" to shop, "carrier" to name))
                    }
                }
                else -> localizer.text("shopImport.bg.newParcels.many", mapOf("count" to onTheWay.size, "shop" to shop)) to
                    shopAddedNames(onTheWay.map { (pick, order) -> shopLabel(pick, order, shop, localizer) }, localizer)
            }
            return mapOf("title" to title, "body" to body, "kind" to NativeRoute.SHOP_FOUND, "shop_site" to read.site.site)
        }

        /**
         * Posts [notification] of [added], counted as it is ("shop-import-bg-added-shown", by site): none where it tells of
         * no package on its way, nor where the phone doesn't allow notifications.
         */
        internal fun tell(context: PeekApplication, source: DeliveriesSource, localizer: Localizer, read: ShopRead, added: List<Pair<ShopPick, ShopPickOrder>>) {
            val shown = notification(localizer, read, added) ?: return
            if (context.posted.post(shown)) source.action("shop-import-bg-added-shown", reason = read.site.site)
        }
    }
}
