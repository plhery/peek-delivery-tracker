package com.plhery.peekdeliverytracker.platform

import android.content.Context
import androidx.lifecycle.Lifecycle
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.plhery.peekdeliverytracker.PeekApplication
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NativeRoute
import com.plhery.peekdeliverytracker.core.ShopConnection
import com.plhery.peekdeliverytracker.core.ShopPick
import com.plhery.peekdeliverytracker.core.shopOwner
import com.plhery.peekdeliverytracker.ui.deliveries.ContainerDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesSource
import com.plhery.peekdeliverytracker.ui.settings.ShopRead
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
 * it gives the orders kept without a number theirs and moves on the parcels the phone follows. The packages it finds
 * that the reader wasn't shown wait in the parcel list's line, and a notification says how many ("2 new Amazon
 * packages"), which opens their pick list ([NativeRoute.ShopFound]), counted as it is posted
 * ("shop-import-bg-found-shown", by site). Nothing is added without the reader. The check is scheduled while a site of
 * whom Peek reads for (the account signed in, or this phone's guest) allows it ([sync]).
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
            source.shopFinds.readInBackground(source, account, app) { read, found -> tell(app, source, stores.localizer, read, found) }
        }
        return Result.success()
    }

    companion object {
        private const val NAME = "shop-background-reads"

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
         * The notification of [found], the packages [read] found that the reader wasn't shown nor told of: "2 new Amazon
         * packages", in the parcels' channel, opening their pick list. None where the phone doesn't allow notifications.
         */
        internal fun tell(context: PeekApplication, source: DeliveriesSource, localizer: Localizer, read: ShopRead, found: List<ShopPick>) {
            val count = read.fresh(source.shopImports.seen(read.account, read.site.site)).size.coerceAtLeast(found.size)
            val posted = context.posted.post(
                mapOf(
                    "title" to localizer.text("shopImport.found.many", mapOf("count" to count, "shop" to read.rules.name)),
                    "body" to localizer.text("shopImport.bg.found"),
                    "kind" to NativeRoute.SHOP_FOUND,
                    "shop_site" to read.site.site,
                ),
            )
            if (posted) source.action("shop-import-bg-found-shown", reason = read.site.site)
        }
    }
}
