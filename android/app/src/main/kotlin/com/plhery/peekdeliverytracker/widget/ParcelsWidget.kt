package com.plhery.peekdeliverytracker.widget

import android.annotation.SuppressLint
import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.util.SizeF
import android.widget.RemoteViews
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceId
import androidx.glance.LocalSize
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.compose
import androidx.glance.appwidget.provideContent
import com.plhery.peekdeliverytracker.R
import com.plhery.peekdeliverytracker.core.AppClock
import kotlin.math.floor
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext

/**
 * `ParcelsWidget`, the app's home screen widget: the parcels on their way, in the app list's order and from what the app
 * published for it (DeliveryWidgetSharedStore). Its design follows how many parcels there are for the size the launcher
 * gives it ([SizeMode.Exact], [DeliveryWidgetList.design]): cards, passes, or rows under the app list's sections, as
 * many as fit at every size ([SectionsLayout]). It is drawn again when the app publishes and on its alarm
 * ([DeliveryWidgetUpdates]), by [draw] rather than Glance's sessions.
 */
class ParcelsWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Exact

    /** The gallery's pictures take declared sizes only: a four-by-two widget's on a phone, upright and on its side. */
    override val previewSizeMode = SizeMode.Responsive(PREVIEW_SIZES)

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val source = DeliveryWidgetSource.placed(context)
        val now = AppClock.now()
        // A placed widget draws its parcels: the app counts the day at its next open (`widget-show`).
        source.store.noteShown(now)
        val list = source.list(now)
        provideContent { ParcelsWidgetContent(list, LocalSize.current, source::read) }
    }

    /** The gallery's picture: the sample's parcels, never the reader's, in the reader's language. */
    override suspend fun providePreview(context: Context, widgetCategory: Int) {
        val list = withContext(Dispatchers.IO) { DeliveryWidgetSource.of(context).listSample(AppClock.now()) }
        provideContent { ParcelsWidgetContent(list, LocalSize.current) }
    }

    companion object {
        val PREVIEW_SIZES = setOf(DpSize(300.dp, 200.dp), DpSize(420.dp, 160.dp))

        /** How much smaller than the launcher says, past its whole dp, each size is drawn ([fitting]). */
        const val SLACK = 2f

        /**
         * Draws each placed list (or `id` with `options`): Glance's [compose] at the launcher's sizes taken in by
         * [fitting], then the launcher's update. Glance's sessions key each layout by the size the launcher reports,
         * and RemoteViews shows the closest layout that fits the widget's frame; a launcher can frame a widget a little
         * smaller than it reports (a Pixel's two by two: reported 210.3 dp tall, framed 208.8 dp), and its layout then
         * gives way to another screen's, shorter one, which leaves a row's room blank.
         */
        suspend fun draw(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            for (id in DeliveryWidgetUpdates.placedIds(context)) {
                draw(context, id, manager.getAppWidgetOptions(id))
            }
        }

        /**
         * One at a time ([drawing]): the launcher's update and the app's reload can come at once, and Glance ends a
         * widget's [compose] with an exception when another for it starts. A widget removed meanwhile is left alone:
         * Glance no longer takes its id.
         */
        suspend fun draw(context: Context, id: Int, options: Bundle) {
            val glanceId = try {
                GlanceAppWidgetManager(context).getGlanceIdBy(id)
            } catch (_: IllegalArgumentException) {
                return
            }
            drawing.withLock {
                val views = views(context, glanceId, fitting(options))
                AppWidgetManager.getInstance(context).updateAppWidget(id, views)
            }
        }

        private val drawing = Mutex()

        /**
         * What the launcher shows of the list at `options`' sizes: [composed], and on Android 12 and 12L each size in a
         * frame ([framed]). There, a launcher fills again the views it already shows when a drawing has the same layout,
         * and Glance takes no view out of them: it means a widget whose parts change to have another layout, by a number
         * it saves only as its session ends, which [compose] ends sooner. A parcel gone from the list would stay under
         * the others.
         */
        internal suspend fun views(context: Context, id: GlanceId, options: Bundle): RemoteViews {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) return composed(ParcelsWidget(), context, id, options)
            // One size at a time: a view inside another has one layout.
            val each = sizes(options).associateWith { size ->
                val alone = Bundle(options).apply { putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, arrayListOf(size)) }
                framed(context, composed(ParcelsWidget(), context, id, alone))
            }
            return if (each.isEmpty()) framed(context, composed(ParcelsWidget(), context, id, options)) else RemoteViews(each)
        }

        /** `views` in a frame which empties itself of the last drawing's: the launcher draws them from nothing. */
        private fun framed(context: Context, views: RemoteViews): RemoteViews = RemoteViews(context.packageName, R.layout.widget_frame).apply {
            removeAllViews(R.id.widget_frame)
            addView(R.id.widget_frame, views)
        }

        /** The sizes in `options`, as Glance reads them: the launcher's own, else upright and on its side; none where it gives neither. */
        private fun sizes(options: Bundle): List<SizeF> {
            @Suppress("DEPRECATION")
            options.getParcelableArrayList<SizeF>(AppWidgetManager.OPTION_APPWIDGET_SIZES)?.takeIf { it.isNotEmpty() }?.let { return it.distinct() }
            val (narrow, tall, wide, low) = listOf(
                AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT,
                AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT,
            ).map { options.getInt(it).toFloat() }
            return if (minOf(narrow, tall, wide, low) > 0) listOf(SizeF(narrow, tall), SizeF(wide, low)).distinct() else emptyList()
        }

        /**
         * `widget`'s [compose], its parts one at a time ([composing]), as Glance runs its own sessions on the main thread:
         * one part composes while another waits for the layout to settle and copies it. At once on several threads, the
         * wait can miss that the layout settled, and the drawing never ends, nor any after it, which wait for it
         * ([drawing]); or the copy fails on a layout still changing (an index out of bounds, a null child).
         */
        internal suspend fun composed(widget: GlanceAppWidget, context: Context, id: GlanceId, options: Bundle): RemoteViews =
            withContext(composing) { widget.compose(context, id, options) }

        private val composing = Dispatchers.Default.limitedParallelism(1)

        /**
         * `options` with each size the launcher gives (and, where it gives none, its least and most width and height)
         * cut to its whole dp and [SLACK] under, so each layout fits the frame it stands for and RemoteViews shows it.
         */
        fun fitting(options: Bundle): Bundle = Bundle(options).apply {
            @Suppress("DEPRECATION")
            options.getParcelableArrayList<SizeF>(AppWidgetManager.OPTION_APPWIDGET_SIZES)?.let { sizes ->
                putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, ArrayList(sizes.map { SizeF(inside(it.width), inside(it.height)) }.distinct()))
            }
            for (key in listOf(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT)) {
                if (options.containsKey(key)) putInt(key, inside(options.getInt(key).toFloat()).toInt())
            }
        }

        private fun inside(dp: Float): Float = maxOf(floor(dp) - SLACK, 1f)
    }
}

/**
 * The widget's receiver, under the name of the Next delivery widget it replaced: a widget placed as Next delivery is
 * bound to this name, and shows the list now. It takes the launcher's updates and new sizes, each list drawn by
 * [ParcelsWidget.draw]; the refresh [DeliveryWidgetUpdates] sets an alarm for, which ends with the last widget; and the
 * gallery's pictures tried again once the system takes them. Glance's own handlers aren't called: they start the session
 * that draws at the sizes the launcher reports, which would draw over [ParcelsWidget.draw]'s; the list's taps open the
 * app ([openParcel], [openList]) and need no session.
 */
class ParcelsWidgetReceiver : NextDeliveryWidgetReceiver()

open class NextDeliveryWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = ParcelsWidget()

    @SuppressLint("MissingSuperCall")
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        drawn(context) { app -> appWidgetIds.forEach { ParcelsWidget.draw(app, it, appWidgetManager.getAppWidgetOptions(it)) } }
    }

    @SuppressLint("MissingSuperCall")
    override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
        drawn(context) { app -> ParcelsWidget.draw(app, appWidgetId, newOptions) }
    }

    private fun drawn(context: Context, draw: suspend (Context) -> Unit) {
        val pending: BroadcastReceiver.PendingResult? = goAsync()
        val app = context.applicationContext
        CoroutineScope(Dispatchers.Default).launch {
            try {
                draw(app)
            } finally {
                pending?.finish()
            }
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            DeliveryWidgetUpdates.REFRESH -> {
                val pending = goAsync()
                DeliveryWidgetUpdates.reload(context) { pending.finish() }
            }
            DeliveryWidgetUpdates.PREVIEWS -> {
                val pending = goAsync()
                DeliveryWidgetUpdates.retryPreviews(context) { pending.finish() }
            }
            else -> super.onReceive(context, intent)
        }
    }

    override fun onDisabled(context: Context) {
        super.onDisabled(context)
        if (DeliveryWidgetUpdates.placedIds(context, excluding = javaClass).isEmpty()) DeliveryWidgetUpdates.cancel(context)
    }
}
