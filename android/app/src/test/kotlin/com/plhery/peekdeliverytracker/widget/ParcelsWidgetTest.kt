package com.plhery.peekdeliverytracker.widget

import android.app.AlarmManager
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProviderInfo
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.util.SizeF
import android.widget.TextView
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceId
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.provideContent
import androidx.glance.appwidget.testing.unit.GlanceAppWidgetUnitTest
import androidx.glance.appwidget.testing.unit.hasStartActivityClickAction
import androidx.glance.appwidget.testing.unit.runGlanceAppWidgetUnitTest
import androidx.glance.testing.unit.hasAnyDescendant
import androidx.glance.testing.unit.hasContentDescriptionEqualTo
import androidx.glance.testing.unit.hasTextEqualTo
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.MainActivity
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.DeliveryWidgetCard
import com.plhery.peekdeliverytracker.core.DeliveryWidgetList
import com.plhery.peekdeliverytracker.core.DeliveryWidgetParcel
import com.plhery.peekdeliverytracker.core.DeliveryWidgetPicture
import com.plhery.peekdeliverytracker.core.DeliveryWidgetPictures
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSelection
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSharedStore
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSnapshot
import com.plhery.peekdeliverytracker.core.DeliveryWidgetStage
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ParcelSectionKind
import com.plhery.peekdeliverytracker.core.SENT_BACK_KEY
import com.plhery.peekdeliverytracker.core.TO_PICKUP_POINT_KEY
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.listDay
import com.plhery.peekdeliverytracker.core.listLine
import com.plhery.peekdeliverytracker.core.listName
import com.plhery.peekdeliverytracker.core.listStatus
import com.plhery.peekdeliverytracker.core.localizationKey
import com.plhery.peekdeliverytracker.core.openingLine
import com.plhery.peekdeliverytracker.ui.deliveries.CAPTURED
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.ZurichTime
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import java.time.Duration
import java.time.LocalDate
import java.time.ZoneId
import java.util.Locale
import java.util.concurrent.atomic.AtomicInteger
import kotlin.math.ceil
import kotlin.math.pow
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.joinAll
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotSame
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The "Parcels" widget (ParcelsWidget) as Glance composes it, without a launcher: the design its number of parcels
 * takes at each size, the rows under the app list's sections and the line counting the rest, the empty and
 * switched-off states, where taps go, what TalkBack reads, and what it reads from the store the app publishes to.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "w411dp-h914dp-xxhdpi")
class ParcelsWidgetTest {
    @get:Rule
    val zurich = ZurichTime()

    @get:Rule
    val files = TemporaryFolder()

    private val app = ApplicationProvider.getApplicationContext<Context>()
    private val english = Localizer(AppLanguage.En, variant = "android")
    private val sample = sampleList()

    private fun opens(parcel: DeliveryWidgetParcel) =
        hasStartActivityClickAction(Intent(Intent.ACTION_VIEW, Uri.parse(parcel.widgetLink), app, MainActivity::class.java))

    private val opensList = hasStartActivityClickAction(Intent(Intent.ACTION_VIEW, Uri.parse(DeliveryWidgetList.link), app, MainActivity::class.java))

    private fun show(
        list: DeliveryWidgetList,
        size: DpSize,
        art: (DeliveryWidgetCard, DeliveryWidgetPicture) -> WidgetCardArt? = { _, _ -> null },
        test: GlanceAppWidgetUnitTest.() -> Unit,
    ) = runGlanceAppWidgetUnitTest {
        setContext(app)
        setAppWidgetSize(size)
        provideComposable { ParcelsWidgetContent(list, size, art) }
        test()
    }

    /** The rows under the sections at `size`, in the sections' order, and the count of the rest. */
    private fun sections(
        list: DeliveryWidgetList,
        size: DpSize,
        type: WidgetText = WidgetText(app),
        design: DeliveryWidgetList.Design = DeliveryWidgetList.Design.Sections,
    ) = SectionsLayout(list, size, type, design)

    /** The line a row of the two-by-two widget shows. */
    private fun narrowLine(parcel: DeliveryWidgetParcel, list: DeliveryWidgetList) =
        sections(list, LIST_SMALL).layout.line(parcel).text

    private fun list(parcels: List<DeliveryWidgetParcel>) =
        DeliveryWidgetList.make(CAPTURED, "en", DeliveryWidgetSnapshot(CAPTURED, "en", parcels))

    /**
     * The rows each size has room for, as many as fit, in the sections' order: four two cells by two, seven four by two,
     * thirteen four by four; the line counting the rest where there are more.
     */
    @Test
    fun eachSizeHasRoomForItsRows() {
        val order = sample.sections.flatMap { it.parcels }
        for (size in listOf(LIST_SMALL, LIST_THREE_BY_TWO, LIST_MEDIUM, LIST_TWO_BY_THREE, LIST_TWO_BY_FOUR, LIST_FOUR_BY_THREE, LIST_LARGE)) {
            val laid = sections(sample, size)
            assertEquals("$size", order.take(laid.rows.size), laid.rows)
            assertEquals("$size", 15 - laid.rows.size, laid.more)
        }
        assertEquals(listOf(4, 7, 13), listOf(LIST_SMALL, LIST_MEDIUM, LIST_LARGE).map { sections(sample, it).rows.size })
        // The iPhone's widget each size stands for: under four cells across the small one, from there the medium one,
        // from three cells down the large one, its rows on one line where it is four cells across.
        fun layout(size: DpSize) = sections(sample, size).layout
        assertEquals(DeliveryWidgetList.Size.Small, layout(LIST_SMALL).size)
        for (size in listOf(LIST_THREE_BY_TWO, LIST_MEDIUM)) assertEquals("$size", DeliveryWidgetList.Size.Medium, layout(size).size)
        for (size in listOf(LIST_TWO_BY_THREE, LIST_TWO_BY_FOUR, LIST_FOUR_BY_THREE, LIST_LARGE)) {
            assertEquals("$size", DeliveryWidgetList.Size.Large, layout(size).size)
        }
        assertEquals(listOf(LIST_FOUR_BY_THREE, LIST_LARGE), listOf(LIST_SMALL, LIST_MEDIUM, LIST_TWO_BY_FOUR, LIST_FOUR_BY_THREE, LIST_LARGE).filter { layout(it).lineRows })

        // Two cells across leave a row's line too little room for its stage and its day. The day it is expected stays,
        // saying so and opening the line: none shows a bare day, which reads as the day a parcel came. One not handed
        // over yet gives its stage there, and its day where the line holds both.
        fun row(label: String) = sample.parcels.single { it.label == label }
        assertEquals("Expected tomorrow", narrowLine(row("Vintage vinyl records"), sample))
        assertEquals("Expected today, 14:00–16:00", narrowLine(row("Ceramic pour-over set"), sample))
        assertEquals("Label created · expected Sun 1 Nov", row("Terracotta plant pots").listLine)
        assertEquals("Label created", narrowLine(row("Terracotta plant pots"), sample))
    }

    /**
     * Fifteen parcels are rows under the app list's sections, in its order: in a small widget four rows without the
     * headings, in a medium one the headings and rows down two columns, in a large one down one; a heading never ends a
     * column; then the count of the rest, which opens the list.
     */
    @Test
    fun manyParcelsAreRowsUnderTheAppListsSections() {
        val order = sample.sections.flatMap { it.parcels }
        assertEquals(listOf("Phone case", "Camera lens from Japan", "Kids' science kit", "Garden hose reel", "Ceramic pour-over set"), order.take(5).map { it.label })
        val small = sections(sample, LIST_SMALL)
        assertEquals(order.take(4), small.rows)
        assertEquals(11, small.more)
        assertTrue(small.columns.flatten().none { it is DeliveryWidgetList.Line.Heading })
        show(sample, LIST_SMALL) {
            for (parcel in order.take(4)) onNode(hasTextEqualTo(parcel.listName)).assertExists()
            for (parcel in order.take(4)) onNode(hasTextEqualTo(narrowLine(parcel, sample))).assertExists()
            onNode(hasTextEqualTo(order[4].label)).assertDoesNotExist()
            onNode(hasTextEqualTo("+11 more") and opensList).assertExists()
            // The heading's words only as the stage of a parcel held up.
            val attention = english.text("app.needsAttention")
            onAllNodes(hasTextEqualTo(attention)).assertCountEquals(order.take(4).count { narrowLine(it, sample) == attention })
        }
        for (size in listOf(LIST_MEDIUM, LIST_FOUR_BY_THREE, LIST_LARGE)) {
            val laid = sections(sample, size)
            assertEquals("$size", if (size == LIST_MEDIUM) 2 else 1, laid.columns.size)
            assertEquals("$size", order.take(laid.rows.size), laid.rows)
            assertEquals("$size", 15 - laid.rows.size, laid.more)
            assertTrue("$size", laid.more > 0)
            for (column in laid.columns.dropLast(1)) assertTrue("$size", column.last() is DeliveryWidgetList.Line.Row)
            assertEquals("$size", DeliveryWidgetList.Line.More(laid.more), laid.columns.last().last())
            assertTrue("$size", laid.columns.first().first() is DeliveryWidgetList.Line.Heading)
        }
        val medium = sections(sample, LIST_MEDIUM)
        show(sample, LIST_MEDIUM) {
            // The heading, besides the stage of the parcel held up, in the same words.
            onAllNodes(hasTextEqualTo(english.text("app.needsAttention"))).assertCountEquals(2)
            onNode(hasTextEqualTo("4")).assertExists()
            for (parcel in medium.rows) onNode(hasTextEqualTo(parcel.listName)).assertExists()
            onNode(hasTextEqualTo("+${medium.more} more") and opensList).assertExists()
            // As on the iPhone, no header above the rows.
            onNode(hasTextEqualTo(english.text("app.title").uppercase(Locale.ENGLISH))).assertDoesNotExist()
        }
        val large = sections(sample, LIST_LARGE)
        assertTrue(large.rows.size > medium.rows.size)
        show(sample, LIST_LARGE) {
            for (kind in listOf("app.arrivingToday", "app.onTheWaySection")) onNode(hasTextEqualTo(english.text(kind))).assertExists()
            onNode(hasTextEqualTo(large.rows.last().listName)).assertExists()
            onNode(hasTextEqualTo("+${large.more} more")).assertExists()
        }
        // From an app that published no sections, the rows in the widgets' order, without headings.
        val older = list(sample.parcels.map { it.copy(section = null) })
        val olderMedium = sections(older, LIST_MEDIUM)
        assertEquals(older.parcels.take(olderMedium.rows.size), olderMedium.rows)
        assertTrue(olderMedium.columns.flatten().none { it is DeliveryWidgetList.Line.Heading })
        assertEquals(2, olderMedium.columns.size)
    }

    /**
     * The line counting the parcels left out ends the last column, after the last row shown, as they would follow it; the
     * columns, the line with them, fit the widget at any height and text size that leaves room for more than one row.
     */
    @Test
    fun theLineForTheParcelsLeftOutEndsTheColumnTheyWouldFollow() {
        val medium = sections(sample, LIST_MEDIUM)
        val (first, second) = medium.columns
        assertEquals(DeliveryWidgetList.Line.More(medium.more), second.last())
        show(sample, LIST_MEDIUM) {
            val names = { column: List<DeliveryWidgetList.Line> -> column.filterIsInstance<DeliveryWidgetList.Line.Row>().map { hasTextEqualTo(it.parcel.listName) } }
            onNode(hasAnyDescendant(hasTextEqualTo("+${medium.more} more")) and hasAnyDescendant(names(second).last()) and hasAnyDescendant(names(first).first()).not())
                .assertExists()
        }
        for (scale in listOf(1f, 1.3f, 2f)) {
            val type = WidgetText(fontScaled(scale))
            for (height in 110..429 step 10) for (width in listOf(LIST_SMALL.width, LIST_THREE_BY_TWO.width, LIST_MEDIUM.width)) {
                val laid = sections(sample, DpSize(width, height.dp), type)
                val room = laid.layout.room.height
                assertTrue("$width x $height at $scale", laid.columns.all { laid.height(it) <= room } || laid.rows.size == 1)
                if (laid.more > 0) assertEquals("$width x $height at $scale", DeliveryWidgetList.Line.More(laid.more), laid.columns.last().last())
            }
        }
    }

    /**
     * The rows a widget tries ([DeliveryWidgetList.layouts]) start above what the tallest widget of its size holds in
     * the smallest type, without headings or the last line: a small or medium one is under 280 dp tall whatever the
     * launcher; a large one lists fewer parcels than its bound.
     */
    @Test
    fun theRowsTriedStartAboveWhatTheTallestWidgetHolds() {
        val smallest = WidgetText(fontScaled(0.5f))
        for ((size, across) in listOf(DpSize(249.dp, 279.dp) to 1, DpSize(900.dp, 279.dp) to 2)) {
            val kind = listSize(size)
            val least = ListLayout(sample, size, smallest, compact = true, across)
            val held = ((least.room.height + least.metrics.rowSpacing) / (least.rowHeight + least.metrics.rowSpacing)).toInt() * across
            assertTrue("$size holds $held rows, over ${kind.mostRows}", held <= kind.mostRows)
        }
        assertTrue(DeliveryWidgetSelection.listLimit <= DeliveryWidgetList.Size.Large.mostRows)
    }

    /**
     * However many parcels there are, at any size and text size, the rows show them all or leave no room for another
     * under the last: a two-by-two widget showed three of four parcels over a blank a row tall, as the iPhone's
     * smaller one holds three.
     */
    @Test
    fun theRowsLeaveNoRoomForAnotherBlank() {
        val order = sample.sections.flatMap { it.parcels }
        for (scale in listOf(0.85f, 1f, 1.3f, 2f)) {
            val type = WidgetText(fontScaled(scale))
            for (size in listOf(LIST_SMALL, LIST_THREE_BY_TWO, LIST_MEDIUM, LIST_TWO_BY_THREE, LIST_TWO_BY_FOUR, LIST_FOUR_BY_THREE, LIST_LARGE, DpSize(194.dp, 223.dp), DpSize(249.dp, 279.dp), DpSize(900.dp, 279.dp))) {
                for (count in 3..order.size) {
                    val laid = sections(list(order.take(count)), size, type)
                    val case = "$count parcels in $size at $scale"
                    assertEquals(case, count, laid.rows.size + laid.more)
                    if (laid.more == 0) continue
                    // One row more, with its heading if it opens a section, and the last line, doesn't fit, even in the
                    // type taken before a row is given up.
                    val kind = laid.layout.size
                    val next = DeliveryWidgetList.lines(laid.sections, laid.rows.size + 1, headings = kind != DeliveryWidgetList.Size.Small)
                    val columns = if (kind == DeliveryWidgetList.Size.Medium) DeliveryWidgetList.columns(next) else listOf(next)
                    val least = ListLayout(sample, size, type, compact = kind != DeliveryWidgetList.Size.Large, columns.size, smallDays = kind != DeliveryWidgetList.Size.Large)
                    val blank = laid.layout.room.height - laid.columns.maxOf { laid.height(it) }
                    assertTrue("$case: ${laid.rows.size} rows over $blank blank", columns.any { laid.height(it, least) > least.room.height })
                }
            }
        }
        assertEquals(listOf(4, 4), listOf(LIST_SMALL, DpSize(194.dp, 223.dp)).map { sections(list(order.take(4)), it).rows.size })
    }

    /**
     * Each list is drawn a little inside the sizes its launcher gives ([ParcelsWidget.fitting]), so that RemoteViews,
     * which shows the closest layout that fits the widget's frame (`ceil(frame) + 1` over it each way), shows the
     * frame's own. A Pixel launcher on a phone with a second screen gives a two-by-two widget four sizes, each twice,
     * and frames it at 471 x 548 px at 420 dpi, 1.5 dp under the 210.3 dp it reports: as reported, the frame would show
     * the other screen's layout, three rows and a row's room blank.
     */
    @Test
    fun eachListIsDrawnInsideTheSizesItsLauncherGives() {
        val reported = listOf(SizeF(179.42857f, 175.61905f), SizeF(179.42857f, 210.28572f), SizeF(360.38095f, 108.95238f), SizeF(419.0476f, 108.95238f))
        val frame = SizeF(471 / 2.625f, 548 / 2.625f)
        fun shown(sizes: List<SizeF>): SizeF = sizes.filter { ceil(frame.width) + 1 > it.width && ceil(frame.height) + 1 > it.height }
            .minByOrNull { (it.width - frame.width).pow(2) + (it.height - frame.height).pow(2) } ?: sizes.minBy { it.width * it.height }
        val options = Bundle().apply {
            putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, ArrayList(reported.flatMap { listOf(it, it) }))
            putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 179)
            putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 210)
        }
        @Suppress("DEPRECATION")
        val fitted = ParcelsWidget.fitting(options).getParcelableArrayList<SizeF>(AppWidgetManager.OPTION_APPWIDGET_SIZES)!!
        assertEquals(listOf(SizeF(177f, 173f), SizeF(177f, 208f), SizeF(358f, 106f), SizeF(417f, 106f)), fitted)
        assertEquals(177, ParcelsWidget.fitting(options).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH))
        assertEquals(208, ParcelsWidget.fitting(options).getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT))
        assertEquals(reported[0], shown(reported))
        assertEquals(SizeF(177f, 208f), shown(fitted))

        val order = sample.sections.flatMap { it.parcels }
        fun rows(size: SizeF, count: Int) = sections(list(order.take(count)), DpSize(size.width.dp, size.height.dp)).rows.size
        assertEquals(listOf(4, 4, 4), listOf(4, 6, 7).map { rows(shown(fitted), it) })
        assertEquals(3, rows(shown(reported), 7))
    }

    /** Drawn by the app itself, a placed list is the launcher's to show, from its sizes. */
    @Test
    fun anEarlierParcelsPlacementStillCountsAsPlaced() {
        val manager = AppWidgetManager.getInstance(app)
        val component = ComponentName(app, "com.plhery.peekdeliverytracker.widget.ParcelsWidgetReceiver")
        app.packageManager.getReceiverInfo(component, 0)
        shadowOf(manager).bindAppWidgetId(7, component)
        assertTrue(DeliveryWidgetUpdates.isPlaced(app))
    }

    @Test
    fun aPlacedListIsDrawnByTheApp() {
        val manager = AppWidgetManager.getInstance(app)
        val widgets = shadowOf(manager)
        val component = ComponentName(app, NextDeliveryWidgetReceiver::class.java)
        widgets.addInstalledProvider(AppWidgetProviderInfo().apply { provider = component })
        widgets.bindAppWidgetId(3, component)
        manager.updateAppWidgetOptions(3, Bundle().apply { putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, arrayListOf(SizeF(LIST_SMALL.width.value, LIST_SMALL.height.value))) })
        val placed = widgets.getViewFor(3)
        runBlocking { ParcelsWidget.draw(app) }
        assertNotEquals(null, widgets.getViewFor(3))
        assertNotSame(placed, widgets.getViewFor(3))
        // Removed meanwhile: nothing to draw.
        runBlocking { ParcelsWidget.draw(app, 4, Bundle()) }
    }

    /**
     * The launcher's update and the app's own reload can come at once, as when the app starts right after it is updated:
     * Glance ends a widget's composition with an exception when another for it starts, so the second waits.
     */
    @Test
    fun aPlacedListDrawnTwiceAtOnceIsDrawnTwice() {
        val manager = AppWidgetManager.getInstance(app)
        val widgets = shadowOf(manager)
        val component = ComponentName(app, NextDeliveryWidgetReceiver::class.java)
        widgets.addInstalledProvider(AppWidgetProviderInfo().apply { provider = component })
        widgets.bindAppWidgetId(3, component)
        val options = Bundle().apply { putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, arrayListOf(SizeF(LIST_SMALL.width.value, LIST_SMALL.height.value))) }
        manager.updateAppWidgetOptions(3, options)
        runBlocking {
            listOf(launch { ParcelsWidget.draw(app, 3, options) }, launch { ParcelsWidget.draw(app) }).joinAll()
        }
        assertNotEquals(null, widgets.getViewFor(3))
    }

    /**
     * Its design by how many parcels it shows, from the demo's cards: one a small widget shows as a card, two as passes,
     * three as rows; a medium one two cards, four passes; a large one three cards, six passes. Until a
     * parcel's pictures are drawn, its rows.
     */
    @Test
    fun theDesignTakesTheNumberOfParcels() {
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val folder = files.newFolder("WidgetCards")
        runBlocking { publishDemo(app, store, folder, scale = app.resources.displayMetrics.density.toDouble(), drawn = DeliveryWidgetSelection.limit) }
        val source = widgetSource(app, folder, store)
        val demo = source.list(CAPTURED)
        assertTrue(demo.parcels.size >= 7)
        assertTrue(demo.parcels.all { it.section != null && it.carrierId != null })
        fun some(count: Int) = demo.copy(parcels = demo.parcels.take(count))

        // One: the card, which opens the parcel; the rest of the widget opens the list.
        val one = some(1).parcels.single()
        show(some(1), LIST_SMALL, source::read) {
            onNode(hasTextEqualTo(one.label)).assertExists()
            onAllNodes(opens(one))[0].assertExists()
        }
        // Two in a small widget: passes, each opening its parcel and read as one.
        show(some(2), LIST_SMALL, source::read) {
            for (parcel in some(2).parcels) onNode(opens(parcel) and hasContentDescriptionEqualTo(said(parcel))).assertExists()
        }
        // Three: rows, under no headings.
        show(some(3), LIST_SMALL, source::read) {
            for (parcel in sections(some(3), LIST_SMALL).rows) onNode(opens(parcel) and hasContentDescriptionEqualTo(said(parcel))).assertExists()
        }
        // Two in a medium widget: the cards, the Next up first; four: passes in two columns; five: the sections.
        show(some(2), LIST_MEDIUM, source::read) {
            for (parcel in some(2).parcels) onNode(hasTextEqualTo(parcel.label)).assertExists()
        }
        show(some(4), LIST_MEDIUM, source::read) {
            for (parcel in some(4).parcels) onNode(opens(parcel) and hasContentDescriptionEqualTo(said(parcel))).assertExists()
        }
        val five = sections(some(5), LIST_MEDIUM)
        val headings = five.columns.flatten().filterIsInstance<DeliveryWidgetList.Line.Heading>()
        assertTrue(headings.isNotEmpty())
        show(some(5), LIST_MEDIUM, source::read) {
            for (heading in headings) onAllNodes(hasTextEqualTo(english.text(sectionTitleKey(heading.kind))))[0].assertExists()
            for (parcel in five.rows) onNode(opens(parcel) and hasContentDescriptionEqualTo(said(parcel))).assertExists()
        }
        // A large widget: one card over its last steps, then two and three cards, six passes, seven rows.
        val steps = requireNotNull(one.steps)
        assertTrue(steps.isNotEmpty())
        show(some(1), LIST_LARGE, source::read) {
            onNode(hasTextEqualTo(steps.first().text)).assertExists()
        }
        for (count in 2..3) show(some(count), LIST_LARGE, source::read) {
            for (parcel in some(count).parcels) onAllNodes(opens(parcel))[0].assertExists()
        }
        show(some(6), LIST_LARGE, source::read) {
            for (parcel in some(6).parcels) onNode(opens(parcel) and hasContentDescriptionEqualTo(said(parcel))).assertExists()
        }
        // Without the pictures, the rows, whatever their number.
        show(some(2), LIST_SMALL) {
            for (parcel in some(2).parcels) onNode(opens(parcel) and hasAnyDescendant(hasTextEqualTo(parcel.listName))).assertExists()
        }
    }

    /**
     * Passes show every parcel or none ([DeliveryWidgetList.fits]): where two can't stand one above the other, in a
     * shorter widget or at larger text, the parcels are rows, every one, rather than fewer passes and a line for the
     * others; a medium widget's rows try one column, without headings, before one is left out. A phone's usual sizes
     * keep their passes.
     */
    @Test
    fun passesThatDontAllFitAreRowsForEveryParcel() {
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val folder = files.newFolder("WidgetCards")
        runBlocking { publishDemo(app, store, folder, scale = app.resources.displayMetrics.density.toDouble(), drawn = DeliveryWidgetSelection.limit) }
        val source = widgetSource(app, folder, store)
        val demo = source.list(CAPTURED)
        fun some(count: Int) = demo.copy(parcels = demo.parcels.take(count))
        val type = WidgetText(app)
        val largest = WidgetText(fontScaled(2f))

        // Two cells by two and four by two hold every pass at every text size a widget takes; four by four holds six at
        // the default text, and at the largest, as on the iPhone, they are rows, every one.
        for (text in listOf(type, largest)) {
            assertTrue(passesFit(some(2), LIST_SMALL, text))
            assertTrue(passesFit(some(4), LIST_MEDIUM, text))
        }
        assertTrue(passesFit(some(6), LIST_LARGE, type))
        assertFalse(passesFit(some(6), LIST_LARGE, largest))
        assertEquals(6, sections(some(6), LIST_LARGE, largest, DeliveryWidgetList.Design.Passes).rows.size)
        // Four by three holds four passes, not five or six: those are rows, each on one line.
        assertTrue(passesFit(some(4), LIST_FOUR_BY_THREE, type))
        assertFalse(passesFit(some(5), LIST_FOUR_BY_THREE, type))
        val six = sections(some(6), LIST_FOUR_BY_THREE, type, DeliveryWidgetList.Design.Passes)
        assertEquals(some(6).sections.flatMap { it.parcels }, six.rows)
        assertEquals(0, six.more)
        assertTrue(six.layout.lineRows)
        show(some(6), LIST_FOUR_BY_THREE, source::read) {
            for (parcel in some(6).parcels) {
                onNode(opens(parcel) and hasContentDescriptionEqualTo(said(parcel))).assertExists()
                // A large pass has the day at its top and the stage beside the name; a row, both at its end.
                onAllNodes(hasTextEqualTo(lineRowEnd(parcel, six.layout).line))[0].assertExists()
            }
            onNode(hasTextEqualTo(moreParcels(english, 2))).assertDoesNotExist()
            onNode(hasTextEqualTo(moreParcels(english, 1))).assertDoesNotExist()
        }

        // A medium widget on a phone on its side: one pass a column, so four parcels are rows. Two columns under their
        // headings hold fewer than four; one column of one-line rows in the smaller type holds every one.
        val side = LAUNCHER_ON_ITS_SIDE
        assertFalse(passesFit(some(4), side, type))
        assertTrue(sections(some(4), side, type).rows.size < 4)
        val down = sections(some(4), side, type, DeliveryWidgetList.Design.Passes)
        assertEquals(some(4).sections.flatMap { it.parcels }, down.rows)
        assertEquals(1, down.columns.size)
        assertTrue(down.columns.single().none { it is DeliveryWidgetList.Line.Heading })
        assertTrue(down.layout.lineRows)
        assertTrue(down.layout.metrics.compact)
        show(some(4), side, source::read) {
            for (parcel in some(4).parcels) onNode(opens(parcel) and hasContentDescriptionEqualTo(said(parcel))).assertExists()
            for (kind in ParcelSectionKind.entries) onNode(hasTextEqualTo(english.text(sectionTitleKey(kind)))).assertDoesNotExist()
            onNode(hasTextEqualTo(moreParcels(english, 1))).assertDoesNotExist()
        }

        // Two cells by two made short: rows, both parcels. Without the pictures, the sections' design: no single column.
        val short = DpSize(LIST_SMALL.width, 120.dp)
        assertFalse(passesFit(some(2), short, type))
        assertEquals(2, sections(some(2), short, type, DeliveryWidgetList.Design.Passes).rows.size)
        assertTrue(DeliveryWidgetList.fits(DeliveryWidgetList.Design.Sections, 4, DeliveryWidgetList.Size.Medium).none {
            it is DeliveryWidgetList.Fit.Rows && it.layout.oneColumn
        })
    }

    /**
     * A large widget too narrow for words beside a route: every card's words stand under its route, or no card has one,
     * and the day shows whole under the name, in every language, at the usual text and the largest; where even that takes
     * more than the cards' height, rows. (On the narrowest, some languages' longest days are wider than two lines.) No
     * route lies under its carrier's mark. The usual large sizes keep theirs.
     */
    @Test
    fun aNarrowLargeWidgetsWordsKeepOffTheRoutes() {
        val route = Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888).let { it to it }
        val mark = Bitmap.createBitmap(92, 14, Bitmap.Config.ARGB_8888).let { it to it }
        val wrong = mutableListOf<String>()
        val seen = mutableSetOf<String>()
        for (scale in listOf(1f, 1.3f)) {
            val type = WidgetText(fontScaled(scale))
            for (language in AppLanguage.entries) {
                for (parcel in widestDays(language, type)) {
                    for (size in listOf(LIST_NARROWEST, LIST_TWO_BY_THREE, LIST_TWO_BY_FOUR, LIST_THREE_BY_THREE, LIST_THREE_BY_FOUR)) {
                        for (count in 2..3) {
                            val parcels = List(count) { parcel }
                            val art = List(count) { WidgetCardArt(mark, route) }
                            val shown = cardArt(sampleList(language).copy(parcels = parcels), parcels, art, size, type)
                            val where = "${language.rawValue} at $scale, $count in $size"
                            if (shown == null) {
                                seen += "rows"
                                if (size != LIST_NARROWEST) wrong += "$where: rows"
                                continue
                            }
                            val routes = shown.count { it.route != null }
                            seen += if (routes == 0) "no routes" else "routes"
                            if (routes != 0 && routes != count) wrong += "$where: $routes routes"
                            val card = DpSize(size.width - 32.dp, (size.height - 32.dp - 8.dp * (count - 1)) / count)
                            val words = halfCardWords(parcel, requireNotNull(parcel.card), shown.first(), card, type, language.rawValue)
                            if (words.heightUnderPip > card.height) wrong += "$where: ${words.heightUnderPip} of ${card.height}"
                            val line = words.lines.last()
                            if (type.lines(line.text, line.points, FontWeight.Normal, words.markRoom) > line.lines && size != LIST_NARROWEST) wrong += "$where: ${line.text}"
                        }
                    }
                }
            }
        }
        assertEquals(emptyList<String>(), wrong)
        assertEquals(setOf("rows", "no routes", "routes"), seen)

        val type = WidgetText(app)
        val three = sample.parcels.take(3)
        val art = List(3) { WidgetCardArt(mark, route) }
        assertEquals(art.take(1), cardArt(sample, three.take(1), art.take(1), LIST_TWO_BY_THREE, type))
        assertEquals(null, cardArt(sample, three.take(1), art.take(1), LIST_NARROWEST, type)?.single()?.route)
        for (count in 1..3) assertEquals(art.take(count), cardArt(sample, three.take(count), art.take(count), LIST_LARGE, type))
    }

    /** Four parcels in a narrow large widget: passes with the day under the name where they fit, else rows. */
    @Test
    fun aNarrowLargeWidgetsPassesHaveTheDayUnderTheName() {
        val type = WidgetText(app)
        val four = sample.copy(parcels = sample.parcels.take(4))
        val largest = WidgetText(fontScaled(2f))
        assertTrue(passesFit(four, LIST_TWO_BY_FOUR, type))
        assertFalse(passesFit(four, LIST_TWO_BY_THREE, largest))
        assertEquals(four.parcels.size, sections(four, LIST_TWO_BY_FOUR, largest, DeliveryWidgetList.Design.Passes).rows.size)
        val art = Bitmap.createBitmap(92, 14, Bitmap.Config.ARGB_8888).let { WidgetCardArt(it to it, null) }
        val drawn = four.copy(parcels = four.parcels.map { it.copy(card = DeliveryWidgetCard(listOf("#e6deef", "#292235"), listOf("#23093f", "#c1add7"), it.listStatus, "card", 2.0)) })
        show(drawn, LIST_TWO_BY_FOUR, { _, _ -> art }) {
            for (parcel in drawn.parcels) onNode(opens(parcel) and hasContentDescriptionEqualTo(said(parcel))).assertExists()
            for (day in drawn.parcels.mapNotNull { it.listDay }.filter { day -> drawn.parcels.any { it.dayAlone == true && it.listDay == day } }) {
                onAllNodes(hasTextEqualTo(day.openingLine(Locale.ENGLISH)))[0].assertExists()
            }
        }
    }

    /**
     * However many parcels there are, the rows keep the first of them and the line counts the rest; where every parcel
     * has its row, there is no line, which would take a row's place.
     */
    @Test
    fun noCountWhereEveryParcelHasItsRow() {
        for (size in listOf(LIST_SMALL, LIST_THREE_BY_TWO, LIST_MEDIUM, LIST_TWO_BY_FOUR, LIST_LARGE)) {
            val beside = sections(sample, size).rows.size
            for (count in 1..sample.parcels.size) {
                val some = list(sample.parcels.take(count))
                val kept = sections(some, size)
                assertEquals("$count at $size", some.sections.flatMap { it.parcels }.take(kept.rows.size), kept.rows)
                assertEquals("$count at $size", count - kept.rows.size, kept.more)
                if (count <= beside) assertEquals("$count at $size", 0, kept.more)
            }
        }
        show(list(sample.parcels.take(3)), LIST_SMALL) {
            for (parcel in sample.parcels.take(3)) onNode(hasTextEqualTo(parcel.listName)).assertExists()
            onNode(opensList and hasTextEqualTo("+1 more")).assertDoesNotExist()
        }
    }

    /**
     * A medium widget splits its lines into two columns about as tall as each other ([DeliveryWidgetList.columns]), read
     * down the first then the second; a single row and its heading take one, across the widget.
     */
    @Test
    fun mediumListReadsDownTwoColumns() {
        fun columns(count: Int) = sections(list(sample.parcels.take(count)), LIST_MEDIUM).columns.map { column -> column.count { it is DeliveryWidgetList.Line.Row } }
        assertEquals(listOf(listOf(1), listOf(1, 1), listOf(1, 2), listOf(1, 3), listOf(2, 3), listOf(2, 4), listOf(3, 4), listOf(3, 5)), (1..8).map { columns(it) })
    }

    /**
     * At the iPhone's own small size, the three rows and the last line fit only in smaller type, which the widget takes
     * before it gives a row up; three parcels alone keep the larger.
     */
    @Test
    fun aShortListTakesSmallerTypeBeforeItGivesARowUp() {
        val iPhoneSmall = DpSize(158.dp, 158.dp)
        val crowded = sections(sample, iPhoneSmall)
        assertEquals(sample.sections.flatMap { it.parcels }.take(3), crowded.rows)
        assertTrue(crowded.layout.metrics.compact)
        val three = sections(list(sample.parcels.take(3)), iPhoneSmall)
        assertEquals(3, three.rows.size)
        assertFalse(three.layout.metrics.compact)
        // A large widget keeps its type and gives rows up.
        assertFalse(sections(sample, LIST_LARGE, WidgetText(fontScaled(2f))).layout.metrics.compact)
    }

    /**
     * A large widget's row ends in the whole stage and day where they fit beside the name; beside a long name, in what
     * fits once the name keeps two fifths of the widget.
     */
    @Test
    fun aLargeRowEndsInWhatFitsBesideItsName() {
        val layout = sections(sample, LIST_LARGE).layout
        val short = sample.parcels.first { it.listName.length < 12 }
        val end = lineRowEnd(short, layout)
        assertEquals(short.listLine.openingLine(Locale.ENGLISH), end.line)
        assertEquals(16.dp, end.gap)
        val long = sample.parcels.first { it.listName.startsWith("Handmade oak bookshelf") }
        val cut = lineRowEnd(long, layout)
        assertEquals(10.dp, cut.gap)
        assertTrue(cut.width <= layout.words - 10.dp - layout.room.width * 0.4f)
        assertEquals(layout.type.statusLine(long, layout.locale, layout.statusStyle, layout.words - 10.dp - layout.room.width * 0.4f, wraps = false).text, cut.line)
    }

    /** The unnamed parcel is named by its carrier; a long name keeps its one line, which ends in an ellipsis. */
    @Test
    fun rowsNameTheCarrierOfAnUnnamedParcelAndKeepLongNamesToALine() {
        show(list(sample.parcels.filter { it.section == "active" }), LIST_LARGE) {
            onNode(hasTextEqualTo("Royal Mail")).assertExists()
            onNode(hasTextEqualTo(english.text("common.parcel"))).assertDoesNotExist()
            onNode(hasTextEqualTo("Handmade oak bookshelf with matching side table and drawers")).assertExists()
        }
        // At the largest text, fewer rows.
        val larger = sections(sample, LIST_LARGE, WidgetText(fontScaled(2f)))
        assertTrue(larger.rows.size < sections(sample, LIST_LARGE).rows.size)
        assertTrue(larger.rows.size >= 10)
        assertEquals(15 - larger.rows.size, larger.more)
    }

    /**
     * A line too long for its room keeps the day, whole: smaller, then without its hours, then on two lines. The stage
     * of a parcel whose day can't stand for it takes the widget's shorter words, then two lines. TalkBack reads both, in
     * the app's words. What opens the line takes a capital.
     */
    @Test
    fun aLineTooLongKeepsTheDay() {
        val type = WidgetText(app)
        val style = IosTextStyle.Caption2
        val parcel = sample.parcels.first { it.listDay != null }.copy(detail = "expected tomorrow, 14:00–16:00", day = "expected tomorrow", dayAlone = true)
        val status = parcel.listStatus
        assertEquals("Out for delivery", status)
        fun width(text: String) = type.width(text, type.points(style), FontWeight.Normal)
        fun line(room: Dp, parcel: DeliveryWidgetParcel, wraps: Boolean = true) = type.statusLine(parcel, Locale.ENGLISH, style, room, wraps)
        val whole = "$status · expected tomorrow, 14:00–16:00"
        assertEquals(whole, line(width(whole), parcel).text)
        assertEquals("Expected tomorrow, 14:00–16:00", line(width(whole) - 1.dp, parcel).text)
        val smaller = line(width("Expected tomorrow, 14:00–16:00") * 0.85f, parcel)
        assertEquals("Expected tomorrow, 14:00–16:00", smaller.text)
        assertTrue(smaller.points < type.points(style))
        assertEquals("Expected tomorrow", line(width("Expected tomorrow, 14:00–16:00") * 0.75f, parcel).text)
        assertEquals("Expected\ntomorrow", line(width("Expected tomorrow") * 0.75f, parcel).text)
        assertEquals("Expected tomorrow", line(width("Expected tomorrow") * 0.75f, parcel, wraps = false).text)

        val stage = parcel.copy(dayAlone = null)
        assertEquals(status, line(width(whole) - 1.dp, stage).text)
        assertEquals("Delivering", line(width(status) * 0.75f, stage).text)
        assertEquals("Out for\ndelivery", line(width("Delivering") * 0.72f, stage).text)
        assertTrue(rowDescription(parcel).endsWith("$status, expected tomorrow, 14:00–16:00"))
    }

    /**
     * The day a parcel is expected shows whole at every size a phone gives the widget, the narrowest two cells by two
     * included, in every language, at the usual text and the largest a widget takes: in the widest words a year's days
     * and hours make, on a card, on two side by side, on a pass and in a row, with the new-update dot. On a card the
     * parcel's name stands under Pip.
     */
    @Test
    fun everyDayShowsWholeInEveryLanguage() {
        val cut = mutableListOf<String>()
        val overPip = mutableListOf<String>()
        for (scale in listOf(1f, 1.3f)) {
            val type = WidgetText(fontScaled(scale))
            for (language in AppLanguage.entries) {
                val list = sampleList(language)
                for (parcel in widestDays(language, type)) {
                    val day = parcel.day ?: parcel.detail
                    fun check(line: FittedLine?, room: Dp, where: String) {
                        val shown = line?.text.orEmpty().replace("日\n", "日").replace('\n', ' ')
                        val said = shown.contains(day, ignoreCase = true) || shown.contains(parcel.detail, ignoreCase = true)
                        if (!said || line == null || type.lines(line.text, line.points, FontWeight.Normal, room) > line.lines) cut += "${language.rawValue} at $scale, $where: $shown"
                    }
                    fun checkName(card: CardWords, width: Dp, height: Dp) {
                        val frame = DeliveryWidgetPictures.frame(card.shape)
                        val pip = (frame.floor * minOf(1.0, width.value / frame.size.width)).dp
                        val margin = (width - card.markRoom) / 2
                        val name = height - margin - card.lines.fold(card.label.height + card.spacing) { words, line -> words + line.height }
                        // The room a line has over its letters.
                        if (name + 3.5.dp < pip) overPip += "${language.rawValue} at $scale, $width: $name, $pip"
                    }
                    for (side in listOf(148.dp, 158.dp, 179.dp)) {
                        val room = DpSize(side - 32.dp, side - 32.dp)
                        val card = CardWords(parcel, requireNotNull(parcel.card), DeliveryWidgetPicture.Small, room, type, language.rawValue)
                        check(card.lines.last(), room.width, "card $side")
                        checkName(card, side, side)
                        val rows = sections(list.copy(parcels = List(3) { parcel }), DpSize(side, side), type)
                        check(rows.layout.line(parcel), rows.layout.words - parcel.dotRoom, "row $side")
                    }
                    val half = DpSize(129.dp, 106.dp)
                    val card = CardWords(parcel, requireNotNull(parcel.card), DeliveryWidgetPicture.Half, half, type, language.rawValue)
                    check(card.lines.last(), half.width, "half card")
                    checkName(card, 149.dp, 126.dp)
                    // Under a long name in two columns, and beside one in a large widget.
                    for (size in listOf(LIST_THREE_BY_TWO, DpSize(280.dp, 319.dp), LIST_LARGE)) {
                        val rows = sections(list.copy(parcels = List(8) { parcel.copy(label = "A parcel with quite a long name of its own") }), size, type)
                        val (line, points, room) = drawnLine(rows.rows.first(), rows.layout)
                        check(FittedLine(line, points, 1 + line.count { it == '\n' }, 0.dp), room + 0.5.dp, "row in $size")
                    }
                }
            }
        }
        assertEquals(emptyList<String>(), cut)
        assertEquals(emptyList<String>(), overPip)
    }

    /** An accepted parcel with each of the widest days a year holds, in `type`: a day, a window's days before it begins and since, and hours. */
    private fun widestDays(language: AppLanguage, type: WidgetText): List<DeliveryWidgetParcel> {
        val copy = Localizer(language, systemUses24HourTime = false)
        val list = sampleList(language)
        val status = copy.text(TrackingStage.Accepted.localizationKey)
        val short = copy.widgetShortStatus(TrackingStage.Accepted.localizationKey, status)
        fun expected(words: String) = copy.text("parcel.expectedDay", mapOf("date" to words))
        val today = LocalDate.of(2026, 1, 1)
        val days = (0L..363L).map { today.plusDays(it) }
        fun moment(day: LocalDate, hour: Int) = day.atTime(hour, 0).atZone(ZoneId.systemDefault()).toOffsetDateTime()
        fun at(day: LocalDate, hour: Int) = moment(day, hour).toString()
        val now = moment(today, 9).toInstant()
        return listOf<(LocalDate) -> Pair<String?, String>>(
            { null to it.toString() },
            { today.minusDays(1).toString() to it.toString() },
            { it.toString() to it.plusDays(1).toString() },
            { at(it, 10) to at(it, 12) },
        ).map { window ->
            days.map(window).map { (from, to) -> expected(copy.deliveryEstimate(from, to, now)) to expected(copy.deliveryEstimateDay(from, to, now)) }
                .maxBy { (_, alone) -> type.width(alone, 12f, FontWeight.Normal).value }
                .let { (detail, alone) ->
                    list.parcels.first().copy(
                        detail = detail, day = alone.takeIf { it != detail }, dayAlone = true, newUpdate = true, peekAi = null, section = ParcelSectionKind.Active.rawValue,
                        stage = DeliveryWidgetStage.of(TrackingStage.Accepted, status, short),
                        card = DeliveryWidgetCard(listOf("#e6deef", "#292235"), listOf("#23093f", "#c1add7"), status, "card", 2.0),
                    )
                }
        }
    }

    /**
     * The new-update dot (#72) where the app's list shows it: before each marked row's line, which keeps to the room
     * the dot leaves, taking a shorter wording, then a smaller size, rather than being cut short, so every size keeps its
     * rows at every text size a widget takes. TalkBack says "New update." first, in the widget's language, and nothing
     * of it for the others.
     */
    @Test
    fun aParcelWithNewsHasTheDotAndEverySizeKeepsItsRows() {
        val news = sample.copy(parcels = sample.parcels.map { it.copy(newUpdate = true) })
        val sizes = listOf(LIST_SMALL, LIST_THREE_BY_TWO, LIST_MEDIUM, LIST_TWO_BY_THREE, LIST_TWO_BY_FOUR, LIST_FOUR_BY_THREE, LIST_LARGE, LAUNCHER_ON_ITS_SIDE)
        var smaller = 0
        for (size in sizes) {
            for (type in listOf(WidgetText(app), WidgetText(fontScaled(1.3f)), WidgetText(fontScaled(2f)))) {
                val plain = sections(sample, size, type)
                val marked = sections(news, size, type)
                assertEquals("$size", plain.rows.map { it.id }, marked.rows.map { it.id })
                assertEquals("$size", plain.more, marked.more)
                val layout = marked.layout
                for (parcel in marked.rows) {
                    if (layout.lineRows) {
                        val end = lineRowEnd(parcel, layout)
                        val name = minOf(layout.type.width(parcel.listName, layout.metrics.namePoints, FontWeight.Medium), layout.room.width * 0.4f)
                        assertTrue("${parcel.listName} at $size", name + end.gap + parcel.dotRoom + end.width <= layout.words)
                        assertTrue("${parcel.listName} at $size: ${end.line}", layout.type.lines(end.line, end.points, FontWeight.Normal, end.width + 0.5.dp) <= 1)
                    } else {
                        val line = layout.line(parcel)
                        assertTrue("${parcel.listName} at $size: ${line.text}", layout.type.lines(line.text, line.points, FontWeight.Normal, layout.words - parcel.dotRoom) <= line.lines)
                        if (line.points < layout.line(parcel.copy(newUpdate = null)).points) smaller += 1
                        assertTrue(line.points >= leastPoints(layout.statusStyle) - 0.01f)
                    }
                }
            }
        }

        assertTrue("Some lines take a smaller size beside the dot", smaller > 0)

        val some = sample.copy(parcels = sample.parcels.mapIndexed { index, parcel -> if (index % 2 == 0) parcel.copy(newUpdate = true) else parcel })
        show(some, LIST_MEDIUM) {
            for (parcel in sections(some, LIST_MEDIUM).rows) {
                onNode(hasContentDescriptionEqualTo(said(parcel)) and opens(parcel)).assertExists()
            }
        }
        val first = some.parcels.first()
        assertEquals("Nouvelle mise à jour. ${rowDescription(first)}", spokenRow(first, "fr"))
        for (language in AppLanguage.entries) {
            val said = requireNotNull(newUpdateSpoken(first, language.rawValue))
            assertNotEquals(language.rawValue, "parcel.newUpdate.", said)
            assertEquals(language.rawValue, Localizer(language).text("parcel.newUpdate") + ".", said)
        }
        assertEquals(null, newUpdateSpoken(first.copy(newUpdate = null), "en"))
    }

    /** Peek AI's words, last in what TalkBack reads, after "New update." and the row, in the widget's language. */
    @Test
    fun peekAisWordsAreReadLast() {
        val first = sample.parcels.first().copy(newUpdate = true, peekAi = "by 16:00")
        assertEquals("New update. ${rowDescription(first)}. Peek AI: by 16:00", spokenRow(first, "en"))
        assertEquals("Nouvelle mise à jour. ${rowDescription(first)}. ${Localizer(AppLanguage.Fr).text("peekAi.says", mapOf("words" to "avant 16:00"))}", spokenRow(first.copy(peekAi = "avant 16:00"), "fr"))
        assertEquals(rowDescription(first), spokenRow(first.copy(newUpdate = null, peekAi = null), "en"))
    }

    /** What TalkBack reads for `parcel`: "New update." first while it has the dot, Peek AI's words last while it has them. */
    private fun said(parcel: DeliveryWidgetParcel): String {
        val row = if (parcel.newUpdate == true) "New update. ${rowDescription(parcel)}" else rowDescription(parcel)
        return parcel.peekAi?.let { "$row. Peek AI: $it" } ?: row
    }

    /**
     * A row's line too long for its column takes a smaller size, down to 0.8 of its size at the usual text, rather than
     * being cut short: three cells by two, two narrow columns, at the largest text a widget takes, in every language. A
     * line that fits at a smaller size takes it ("Out for delivery", cut short at its own size).
     */
    @Test
    fun aLineTooLongForItsColumnTakesASmallerSize() {
        val type = WidgetText(fontScaled(1.3f))
        var smaller = 0
        for (language in AppLanguage.entries) {
            val sections = sections(sampleList(language), LIST_THREE_BY_TWO, type)
            val layout = sections.layout
            assertFalse(layout.lineRows)
            for (parcel in sections.rows) {
                val line = layout.line(parcel)
                val what = "${language.rawValue}: ${line.text} at ${line.points}"
                assertTrue(what, type.lines(line.text, line.points, FontWeight.Normal, layout.words - parcel.dotRoom) <= line.lines)
                assertTrue(what, line.points >= leastPoints(layout.statusStyle) - 0.01f)
                if (line.points < layout.statusPoints) smaller += 1
                if (language == AppLanguage.En && line.text == "Out for delivery") assertTrue(line.points < layout.statusPoints)
            }
        }
        assertTrue(smaller > 0)
        // A line that fits keeps the layout's size.
        val roomy = sections(sample, LIST_MEDIUM)
        for (parcel in roomy.rows) {
            val line = roomy.layout.line(parcel)
            if (roomy.layout.type.lines(line.text, roomy.layout.statusPoints, FontWeight.Normal, roomy.layout.words - parcel.dotRoom) <= 1) {
                assertEquals(roomy.layout.statusPoints, line.points)
            }
        }
    }

    /**
     * At the largest text, in three cells by two and on its side, a parcel's stage fits its row in every language, a
     * return in progress, a parcel sent back and a round to a pickup point among them, with or without the new-update dot:
     * in the app's words where they fit at the line's least size, else in the widget's shorter ones. Portuguese's "Pronta
     * para levantamento" takes them at the default size too, and keeps its own where the row has room.
     */
    @Test
    fun aStageTooLongForItsRowTakesItsShorterWords() {
        val type = WidgetText(fontScaled(1.3f))
        var shortened = 0
        val cut = mutableListOf<String>()
        for (language in AppLanguage.entries) {
            val copy = Localizer(language)
            val list = sampleList(language)
            for (size in listOf(LIST_THREE_BY_TWO, LAUNCHER_ON_ITS_SIDE)) {
                val layout = sections(list, size, type).layout
                val others = listOf(TrackingStage.Returned to "stage.returning", TrackingStage.Returned to SENT_BACK_KEY, TrackingStage.OutForDelivery to TO_PICKUP_POINT_KEY)
                for ((stage, key) in TrackingStage.entries.map { it to it.localizationKey } + others) {
                    for (newUpdate in listOf(null, true)) {
                        val parcel = staged(list, copy, stage, key).copy(newUpdate = newUpdate)
                        val (line, points, room) = drawnLine(parcel, layout)
                        val what = "${language.rawValue} $key ${size.width}, dot $newUpdate: $line at $points"
                        if (type.lines(line, points, FontWeight.Normal, room) > 1) cut += what
                        val own = parcel.listStatus.openingLine(layout.locale)
                        if (type.lines(own, layout.statusPoints * LINE_FLOOR, FontWeight.Normal, room) <= 1) {
                            assertEquals(what, own, line)
                        } else {
                            assertEquals(what, parcel.stage?.short, line)
                            shortened += 1
                        }
                    }
                }
            }
        }
        assertEquals(emptyList<String>(), cut)
        assertTrue(shortened > 0)
        val portuguese = sampleList(AppLanguage.Pt)
        val pickup = staged(portuguese, Localizer(AppLanguage.Pt), TrackingStage.ReadyForPickup)
        assertEquals("Por levantar", drawnLine(pickup, sections(portuguese, LIST_THREE_BY_TWO).layout).first)
        assertEquals("Pronta para levantamento", drawnLine(pickup, sections(portuguese, LIST_MEDIUM).layout).first)
    }

    /** The list's first parcel at `stage`, with no day, as the app publishes it in `copy`'s words for `key`. */
    private fun staged(list: DeliveryWidgetList, copy: Localizer, stage: TrackingStage, key: String = stage.localizationKey): DeliveryWidgetParcel {
        val status = copy.text(key)
        val short = copy.widgetShortStatus(key, status)
        return list.parcels.first().copy(detail = status, stage = DeliveryWidgetStage.of(stage, status, short))
    }

    /** The line a row of `layout` shows for `parcel`, its size and the room it keeps to. */
    private fun drawnLine(parcel: DeliveryWidgetParcel, layout: ListLayout): Triple<String, Float, Dp> {
        if (layout.lineRows) return lineRowEnd(parcel, layout).let { Triple(it.line, it.points, it.width) }
        val room = layout.words - parcel.dotRoom
        return layout.line(parcel).let { Triple(it.text, it.points, room) }
    }

    /**
     * Passes and cards show the dot before their stage, the passes' line taking the shorter wording the dot leaves room
     * for; each says "New update." first, as the rows do, the cards in their carrier's words.
     */
    @Test
    fun passesAndCardsWithNewsHaveTheDot() {
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val folder = files.newFolder("WidgetCards")
        runBlocking { publishDemo(app, store, folder, scale = app.resources.displayMetrics.density.toDouble(), drawn = DeliveryWidgetSelection.limit) }
        val source = widgetSource(app, folder, store)
        val demo = source.list(CAPTURED)
        fun some(count: Int) = demo.copy(parcels = demo.parcels.take(count).mapIndexed { index, parcel -> if (index != 1) parcel.copy(newUpdate = true) else parcel })
        // Passes two cells by two, four by two and four by four, and three cards one above another.
        for ((count, size) in listOf(2 to LIST_SMALL, 4 to LIST_MEDIUM, 6 to LIST_LARGE, 3 to LIST_LARGE)) {
            val list = some(count)
            show(list, size, source::read) {
                for (parcel in list.parcels) {
                    onNode(opens(parcel) and hasContentDescriptionEqualTo(said(parcel))).assertExists()
                }
            }
        }
        // A card, two cards side by side, a card over its steps: the card's first words, its carrier's mark.
        for ((count, size) in listOf(1 to LIST_SMALL, 2 to LIST_MEDIUM, 2 to LIST_LARGE, 1 to LIST_LARGE)) {
            val list = some(count)
            val said = appliedViews(app, runBlocking { listViews(app, size, list, source::read) }).filter { it.isClickable }.map { spoken(it) }
            for (parcel in list.parcels) {
                val card = said.filter { parcel.label in it }
                assertEquals("$count at $size: $said", 1, card.size)
                val first = if (parcel.newUpdate == true) "New update. ${parcel.carrier} " else "${parcel.carrier} "
                assertTrue("$count at $size: $said", card.single().startsWith(first))
            }
            assertEquals("$count at $size: $said", list.parcels.count { it.newUpdate == true }, said.count { "New update." in it })
        }
    }

    /** A row opens its parcel, and TalkBack reads its name, stage and day as one item. */
    @Test
    fun eachRowOpensItsParcelAndReadsAsOne() = show(sample, LIST_MEDIUM) {
        for (parcel in sections(sample, LIST_MEDIUM).rows) {
            onNode(opens(parcel) and hasAnyDescendant(hasTextEqualTo(parcel.listName))).assertExists()
            onNode(hasContentDescriptionEqualTo(said(parcel)) and opens(parcel)).assertExists()
        }
        val vinyl = sample.parcels[2]
        assertEquals("Vintage vinyl records, ${vinyl.carrier}, ${vinyl.listStatus}, ${vinyl.detail}", rowDescription(vinyl))
        // Unnamed, the carrier is its name, said once.
        val unnamed = sample.parcels[8]
        assertEquals(listOf(unnamed.carrier, unnamed.listStatus, unnamed.listDay).filterNotNull().joinToString(", "), rowDescription(unnamed))
        onNode(opensList).assertExists()
    }

    /** Nothing on its way, in the existing widget's words; the list opens. */
    @Test
    fun anEmptyListSaysWhy() {
        show(list(emptyList()), LIST_SMALL) {
            onNode(hasTextEqualTo(english.text("app.noneOnWay"))).assertExists()
            onNode(hasTextEqualTo(english.text("app.emptyDescription"))).assertExists()
            onNode(opensList).assertExists()
        }
    }

    /** The list speaks the app's language, its count in the language's plural. */
    @Test
    fun listSpeaksTheAppsLanguage() {
        val german = Localizer(AppLanguage.De)
        assertEquals("+1 weiteres", moreParcels(german, 1))
        assertEquals("+12 weitere", moreParcels(german, 12))
        assertEquals("+3 więcej", moreParcels(Localizer(AppLanguage.Pl), 3))
        assertEquals("Ещё 21", moreParcels(Localizer(AppLanguage.Ru), 21))
        assertEquals("+1 more", moreParcels(english, 1))
        val french = sampleList(AppLanguage.Fr)
        show(french, LIST_SMALL) {
            onNode(hasTextEqualTo("+11 autres")).assertExists()
            val rows = sections(french, LIST_SMALL).rows
            val first = narrowLine(rows[0], french)
            onAllNodes(hasTextEqualTo(first)).assertCountEquals(rows.count { narrowLine(it, french) == first })
            // The heading's words only as the stage of a parcel held up, which French says in the same words.
            val attention = Localizer(AppLanguage.Fr).text("app.needsAttention")
            onAllNodes(hasTextEqualTo(attention)).assertCountEquals(rows.count { narrowLine(it, french) == attention })
        }
        assertNotEquals(sample.parcels[0].listLine, french.parcels[0].listLine)
    }

    /**
     * The list reads what the app published, those delivered over a day ago gone; its gallery picture is the sample in
     * the reader's language, whatever the reader tracks.
     */
    @Test
    fun listReadsWhatTheAppPublished() {
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val source = widgetSource(app, files.newFolder("WidgetCards"), store, languages = listOf("de-CH"))
        assertTrue(source.list(CAPTURED).parcels.isEmpty())
        assertEquals("de", source.list(CAPTURED).languageCode)

        val arrived = widgetParcel(9, "Moon lamp", deliveredAt = CAPTURED.minus(Duration.ofHours(2)))
        val published = (1..3).map { widgetParcel(it) } + arrived
        store.save(DeliveryWidgetSnapshot(CAPTURED, "en", published))
        assertEquals(published, source.list(CAPTURED).parcels)
        assertEquals(published.take(3), source.list(CAPTURED.plusSeconds(DeliveryWidgetSelection.deliveredFor.toLong())).parcels)

        val gallery = source.listSample(CAPTURED)
        assertTrue(gallery.isSample)
        assertEquals("de", gallery.languageCode)
        assertEquals(15, gallery.parcels.size)
        val shows = DeliveryWidgetUpdates.previewsShow(source, CAPTURED)
        assertTrue(shows.sample)
        store.setLanguageCode("fr")
        assertNotEquals(shows, DeliveryWidgetUpdates.previewsShow(source, CAPTURED))
    }

    /**
     * A pass's stage takes its shorter words as a row's does, where its own don't fit at the line's least size: at the
     * largest text Portuguese's "Pronta para levantamento" gives way to "Por levantar" in two passes two cells by two,
     * and in four passes four by two once the new-update dot takes its room. At the default size it keeps its own.
     */
    @Test
    fun aPassesStageTooLongForItsLineTakesItsShorterWords() {
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val folder = files.newFolder("PassWords")
        runBlocking { publishDemo(app, store, folder, scale = app.resources.displayMetrics.density.toDouble(), language = AppLanguage.Pt, drawn = 4) }
        val source = widgetSource(app, folder, store, listOf("pt"))
        val demo = source.list(CAPTURED)
        val copy = Localizer(AppLanguage.Pt)
        val pickup = staged(demo, copy, TrackingStage.ReadyForPickup)
        fun stages(scale: Float, count: Int, size: DpSize, newUpdate: Boolean?): List<String> {
            val list = demo.copy(parcels = demo.parcels.take(count).map { pickup.copy(id = it.id, label = it.label, card = it.card, newUpdate = newUpdate) })
            assertEquals(DeliveryWidgetList.Design.Passes, list.design(listSize(size)))
            val context = fontScaled(scale)
            val texts = appliedViews(context, runBlocking { listViews(context, size, list, source::read) }).mapNotNull { (it as? TextView)?.text?.toString() }
            return texts.filter { it != pickup.listName && it !in list.parcels.map { parcel -> parcel.listName } }
        }
        val own = "Pronta para levantamento"
        val short = "Por levantar"
        assertEquals(short, pickup.stage?.short)
        for (newUpdate in listOf(null, true)) {
            assertEquals(List(2) { own }, stages(1f, 2, LIST_SMALL, newUpdate))
            assertEquals(List(4) { own }, stages(1f, 4, LIST_MEDIUM, newUpdate))
            assertEquals(List(2) { short }, stages(1.3f, 2, LIST_SMALL, newUpdate))
        }
        assertEquals(List(4) { own }, stages(1.3f, 4, LIST_MEDIUM, null))
        assertEquals(List(4) { short }, stages(1.3f, 4, LIST_MEDIUM, true))
    }

    /**
     * A drawing's parts take turns, whichever threads the app draws from: at the same time, Glance could miss that the
     * layout had settled, and the drawing never came, nor any after it.
     */
    @Test
    fun aDrawingsPartsTakeTurns() {
        val component = ComponentName(app, NextDeliveryWidgetReceiver::class.java)
        val widgets = shadowOf(AppWidgetManager.getInstance(app))
        widgets.addInstalledProvider(AppWidgetProviderInfo().apply { provider = component })
        widgets.bindAppWidgetId(3, component)
        val running = AtomicInteger()
        val together = AtomicInteger()
        val ran = AtomicInteger()
        val widget = object : GlanceAppWidget() {
            override suspend fun provideGlance(context: Context, id: GlanceId) {
                provideContent {
                    repeat(4) {
                        LaunchedEffect(Unit) {
                            if (running.incrementAndGet() > 1) together.incrementAndGet()
                            Thread.sleep(20)
                            running.decrementAndGet()
                            ran.incrementAndGet()
                        }
                    }
                    Text("Drawn")
                }
            }
        }
        runBlocking(Dispatchers.Default) { ParcelsWidget.composed(widget, app, GlanceAppWidgetManager(app).getGlanceIdBy(3), Bundle()) }
        assertEquals(4, ran.get())
        assertEquals(0, together.get())
    }

    /**
     * Glance's two activities for taps in a widget's scrolling list aren't in the app: the widgets have no list, and one
     * opened without a tap crashed. Its other parts stay, which draw the widgets again after an update.
     */
    @Test
    fun theActivitiesForAListsTapsAreNotInTheApp() {
        @Suppress("DEPRECATION") // The call that takes flags as an object needs Android 13.
        val parts = app.packageManager.getPackageInfo(app.packageName, PackageManager.GET_ACTIVITIES or PackageManager.GET_RECEIVERS)
        assertEquals(emptyList<String>(), parts.activities.orEmpty().map { it.name }.filter { it.startsWith("androidx.glance") })
        assertTrue(parts.receivers.orEmpty().any { it.name == "androidx.glance.appwidget.MyPackageReplacedReceiver" })
    }

    private fun fontScaled(scale: Float): Context = app.createConfigurationContext(
        android.content.res.Configuration(app.resources.configuration).apply { fontScale = scale },
    )
}
