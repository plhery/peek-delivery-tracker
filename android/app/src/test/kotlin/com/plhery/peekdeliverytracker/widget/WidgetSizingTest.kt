package com.plhery.peekdeliverytracker.widget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.RectF
import android.util.Xml
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.TextView
import androidx.annotation.XmlRes
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.R
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.DeliveryWidgetCard
import com.plhery.peekdeliverytracker.core.DeliveryWidgetList
import com.plhery.peekdeliverytracker.core.DeliveryWidgetPicture
import com.plhery.peekdeliverytracker.core.DeliveryWidgetPictures
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSelection
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSharedStore
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSnapshot
import com.plhery.peekdeliverytracker.ui.deliveries.CAPTURED
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.ZurichTime
import kotlin.math.abs
import kotlin.math.ceil
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.xmlpull.v1.XmlPullParser

/**
 * The widget's sizes: how many rows of cells a launcher lets it take on the home screens it was tried on, and the
 * cards' carrier mark at every size the widget can be given, which keeps its shape and its place.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "w720dp-h1700dp-xhdpi")
class WidgetSizingTest {
    @get:Rule
    val zurich = ZurichTime()

    @get:Rule
    val files = TemporaryFolder()

    private val app = ApplicationProvider.getApplicationContext<Context>()
    private val density get() = app.resources.displayMetrics.density

    /** One orientation of a home screen as Launcher3 measures it (`DeviceProfile`): a cell's height and the space between two, in dp. */
    private class Rows(val cell: Float, val spacing: Float)

    /**
     * The home screens the widgets were tried on, each with the orientations a launcher counts: the smallest phone
     * upright (Android 12, 720 × 1280 at 2x), the foldable opened (2076 × 2152 at 2.4375x), the ten-inch tablet (2560 ×
     * 1600 at 2x). A launcher allows the fewest rows any of them does.
     */
    private val homes = mapOf(
        "smallest phone" to listOf(Rows(cell = 78.5f, spacing = 0f)),
        "foldable" to listOf(Rows(cell = 223 / 2.4375f, spacing = 33 / 2.4375f), Rows(cell = 213 / 2.4375f, spacing = 31 / 2.4375f)),
        "tablet" to listOf(Rows(cell = 120f, spacing = 70f), Rows(cell = 109f, spacing = 16f)),
    )

    /** `LauncherAppWidgetProviderInfo.getSpan`: the cells `size` dp needs, one at least (no widget padding on these launchers). */
    private fun span(size: Float, rows: Rows): Int = maxOf(1, ceil((size + rows.spacing) / (rows.cell + rows.spacing)).toInt())

    private class Provider(val minResizeHeight: Float, val maxResizeHeight: Float, val targetCellHeight: Int)

    private fun provider(@XmlRes xml: Int): Provider {
        val parser = app.resources.getXml(xml)
        while (parser.next() != XmlPullParser.START_TAG) continue
        val attributes = Xml.asAttributeSet(parser)
        fun dimension(attribute: Int): Float = app.obtainStyledAttributes(attributes, intArrayOf(attribute)).run {
            getDimension(0, 0f).also { recycle() } / density
        }
        val target = app.obtainStyledAttributes(attributes, intArrayOf(android.R.attr.targetCellHeight)).run { getInt(0, 0).also { recycle() } }
        return Provider(dimension(android.R.attr.minResizeHeight), dimension(android.R.attr.maxResizeHeight), target)
    }

    /**
     * The widget grows as tall as the home screen, its large size the iPhone's large one; it starts at two rows, and
     * goes down to the two a widget placed as Next delivery kept, everywhere it was tried.
     */
    @Test
    fun theWidgetStartsAtTwoRowsAndGrowsAsTallAsItLikes() {
        val widget = provider(R.xml.parcels_widget)
        assertEquals(2, widget.targetCellHeight)
        assertEquals("no height limit", 0f, widget.maxResizeHeight)
        for ((home, orientations) in homes) {
            assertTrue("two rows are enough on the $home", orientations.maxOf { span(widget.minResizeHeight, it) } <= 2)
        }
    }

    /** `DeliveryWidgetCard`'s colours, as the gallery's first card has them. */
    private fun card(name: String) = DeliveryWidgetCard(listOf("#e6deef", "#292235"), listOf("#23093f", "#c1add7"), "Out for delivery", name, 2.0)

    private fun picture(width: Int, height: Int): Bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888).apply { eraseColor(Color.DKGRAY) }

    private val three = listOf(
        widgetParcel(1, "Belgian chocolate", carrier = "FedEx", outForDelivery = true),
        widgetParcel(2, "Trail weekend kit", carrier = "DPD Switzerland", detail = "tomorrow"),
        widgetParcel(3, "Desk lamp", carrier = "Swiss Post", detail = "Friday"),
    ).map { it.copy(card = card(it.id.toString())) }

    /** The first `count` of [three] as the list shows them, and their pictures: every mark `mark`, and no route. */
    private fun drawnWith(mark: Bitmap, count: Int): Pair<DeliveryWidgetList, (DeliveryWidgetCard, DeliveryWidgetPicture) -> WidgetCardArt?> =
        DeliveryWidgetList.make(CAPTURED, "en", DeliveryWidgetSnapshot(CAPTURED, "en", three.take(count))) to
            { _: DeliveryWidgetCard, _: DeliveryWidgetPicture -> WidgetCardArt(mark to mark, null) }

    /**
     * Every size the widget can be given: the smallest, small and medium, a phone's cells upright and on its side, a
     * tablet's two by two and three by two, the iPhone's, and a tablet's three by three, where a widget placed before
     * its height had a limit may still stand.
     */
    private val sizes = listOf(
        DpSize(110.dp, 110.dp), DpSize(250.dp, 110.dp), LAUNCHER_UPRIGHT, LAUNCHER_ON_ITS_SIDE, LAUNCHER_UPRIGHT_WIDE,
        LAUNCHER_TABLET, DpSize(488.dp, 232.dp), IPHONE_SMALL, IPHONE_MEDIUM, DpSize(488.dp, 357.dp),
    )

    /**
     * `DeliveryWidgetCardView`'s mark (`resizable().scaledToFit().frame(height:)`): at every size, on two cards in a
     * medium widget and one in the others, the demo's marks as this app draws them, one far wider than any carrier's and
     * one narrower, keep their shape, stay inside their card, and stand above the card's words; at the iPhone's sizes
     * the demo's stand as tall as the iPhone's (15 points, 13 on half a medium widget).
     */
    private fun marksKeepTheirShapeAndPlace() = runBlocking {
        val folder = files.newFolder("WidgetCards")
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val source = widgetSource(app, folder, store)
        publishDemo(app, store, folder, scale = density.toDouble())
        val demo = source.list(CAPTURED)
        for (size in sizes) {
            val count = if (listSize(size) == DeliveryWidgetList.Size.Medium) 2 else 1
            val lists: Map<String, Pair<DeliveryWidgetList, (DeliveryWidgetCard, DeliveryWidgetPicture) -> WidgetCardArt?>> = mapOf(
                "the demo's" to (demo.copy(parcels = demo.parcels.take(count)) to source::read),
                "a wide mark" to drawnWith(picture(1200, 36), count),
                "a narrow mark" to drawnWith(picture(24, 36), count),
            )
            for ((what, shows) in lists) {
                val (list, art) = shows
                val where = "$what at ${size.width.value} × ${size.height.value}"
                assertEquals("$where shows cards", DeliveryWidgetList.Design.Cards, list.design(listSize(size)))
                val host = laidOut(listViews(app, size, list, art), size)
                val carriers = list.parcels.map { it.carrier }
                val marks = views(host).filterIsInstance<ImageView>().filter { it.contentDescription?.toString() in carriers }
                assertEquals("$where: a mark on each card", carriers.size, marks.size)
                val words = views(host).filterIsInstance<TextView>().filter { it.text.isNotBlank() }.map { text ->
                    bounds(text, host).apply { right = left + (0 until text.layout.lineCount).maxOf { text.layout.getLineWidth(it) } }
                }
                for (mark in marks) {
                    val picture = mark.drawable
                    val shown = RectF(picture.bounds).also { mark.imageMatrix.mapRect(it) }
                    val view = bounds(mark, host)
                    shown.offset(view.left + mark.paddingLeft, view.top + mark.paddingTop)
                    val label = "$where: ${mark.contentDescription}'s mark $shown"
                    val drawnRatio = picture.intrinsicWidth.toFloat() / picture.intrinsicHeight
                    assertEquals("$label keeps its shape", drawnRatio, shown.width() / shown.height(), drawnRatio * 0.02f)
                    assertTrue("$label stays inside its picture's view", view.contains(RectF(shown).apply { inset(0.5f, 0.5f) }))
                    val card = bounds(clickableAncestor(mark, host), host).apply { inset(10 * density - 0.5f, 10 * density - 0.5f) }
                    assertTrue("$label stays inside its card $card", card.contains(shown))
                    for (text in words) assertTrue("$label stays above the words $text", shown.bottom <= text.top + 0.5f || !RectF.intersects(shown, text))
                    if (what == "the demo's" && size in listOf(IPHONE_SMALL, IPHONE_MEDIUM)) {
                        val points = if (count == 2) 13 else 15
                        assertTrue("$label stands $points dp tall", abs(shown.height() - points * density) <= 1f)
                    }
                }
            }
        }
    }

    @Test
    fun cardMarksKeepTheirShapeAndPlace() = marksKeepTheirShapeAndPlace()

    @Test
    @Config(fontScale = 2.0f)
    fun cardMarksKeepTheirShapeAndPlaceAtTheLargestText() = marksKeepTheirShapeAndPlace()

    /**
     * One parcel over its last steps in a large widget: from the shortest to a whole screen and as narrow and as wide as
     * they come, with a short name, a long one and one read from the right, with Peek AI's phrase and without, the name
     * starts under Pip, who stands on the route down to its `floor`, and the latest step shows whole under the card. The
     * narrowest has no route, which would lie under the mark.
     */
    private fun theNameStartsUnderPip(language: AppLanguage) = runBlocking {
        val folder = files.newFolder("WidgetCards")
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val source = widgetSource(app, folder, store, languages = listOf(language.rawValue))
        publishDemo(app, store, folder, scale = density.toDouble(), language = language, drawn = 1)
        val demo = source.list(CAPTURED).let { list -> list.copy(parcels = list.parcels.take(1)) }
        val latest = requireNotNull(demo.parcels.single().steps).first()
        for (width in listOf(110, 179, 250, 373, 900)) for (height in listOf(280, 319, 429, 760)) {
            val size = DpSize(width.dp, height.dp)
            assertEquals(DeliveryWidgetList.Size.Large, listSize(size))
            val frame = DeliveryWidgetPictures.frame(cardShape(DeliveryWidgetList.Size.Large, 1, size))
            for (name in listOf("Mug", LONG_NAME, ARABIC_NAME)) for (peekAi in listOf(null, "today or tomorrow")) {
                val list = demo.copy(parcels = demo.parcels.map { it.copy(label = name, peekAi = peekAi) })
                val where = "$name, Peek AI $peekAi, $width × $height, ${language.rawValue}"
                val host = laidOut(listViews(app, size, list, source::read), size)
                val route = views(host).filterIsInstance<ImageView>().singleOrNull { view ->
                    view.drawable?.let { abs(it.intrinsicWidth * frame.size.height - it.intrinsicHeight * frame.size.width) <= it.intrinsicWidth } == true
                }
                val texts = views(host).filterIsInstance<TextView>()
                val label = bounds(texts.single { it.text.toString() == name }, host)
                assertEquals("$where: a route", width > 110, route != null)
                if (route != null) {
                    val drawn = RectF(route.drawable.bounds).also { route.imageMatrix.mapRect(it) }
                    val pip = bounds(route, host).top + drawn.top + drawn.height() * (frame.floor / frame.size.height).toFloat()
                    // A line has 3 dp of its own over its letters.
                    assertTrue("$where: the name from ${label.top / density} dp, Pip down to ${pip / density}", label.top + 3 * density >= pip - 1)
                }
                val step = texts.single { it.text.toString() == latest.text }
                val words = bounds(step, host)
                val place = latest.place?.let { place -> bounds(texts.first { it.text.toString() == place }, host) } ?: words
                assertTrue("$where: the latest step stands under the card's words", words.top >= label.bottom)
                assertTrue("$where: the latest step down to ${place.bottom / density} dp", place.bottom <= height * density)
            }
        }
    }

    @Test
    fun theNameStartsUnderPipOverTheSteps() = theNameStartsUnderPip(AppLanguage.En)

    @Test
    @Config(fontScale = 2.0f)
    fun theNameStartsUnderPipOverTheStepsAtTheLargestText() = theNameStartsUnderPip(AppLanguage.En)

    /** Russian's words are the longest, its day often on a line of its own. */
    @Test
    @Config(fontScale = 2.0f)
    fun theNameStartsUnderPipOverTheStepsInRussianAtTheLargestText() = theNameStartsUnderPip(AppLanguage.Ru)

    /**
     * Two and three parcels in a large widget too narrow for words beside a route: every card's words stand under its
     * route, down to Pip's `floor`, and its mark keeps three quarters of its size at least, whatever the day beside it.
     */
    private fun narrowCardsKeepWordsAndPicturesApart() = runBlocking {
        val folder = files.newFolder("WidgetCards")
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val source = widgetSource(app, folder, store)
        publishDemo(app, store, folder, scale = density.toDouble(), drawn = DeliveryWidgetSelection.limit)
        val demo = source.list(CAPTURED)
        val frame = DeliveryWidgetPictures.frame(DeliveryWidgetPicture.Half)
        var routes = 0
        for (width in listOf(126, 150, 179, 203, 252, 276, 312)) for (height in listOf(280, 319, 429, 640)) for (count in 2..3) {
            val size = DpSize(width.dp, height.dp)
            val list = demo.copy(parcels = demo.parcels.take(count))
            val host = laidOut(listViews(app, size, list, source::read), size)
            val words = views(host).filterIsInstance<TextView>().filter { it.text.isNotBlank() }
            for (view in views(host).filterIsInstance<ImageView>()) {
                val picture = view.drawable ?: continue
                val where = "$count in $width × $height"
                val drawn = RectF(picture.bounds).also { view.imageMatrix.mapRect(it) }
                if (abs(picture.intrinsicWidth * frame.size.height - picture.intrinsicHeight * frame.size.width) <= picture.intrinsicWidth) {
                    routes += 1
                    val card = clickableAncestor(view, host)
                    val pip = bounds(view, host).top + drawn.top + drawn.height() * (frame.floor / frame.size.height).toFloat()
                    for (text in words.filter { clickableAncestor(it, host) === card }) {
                        assertTrue("$where: ${text.text} from ${bounds(text, host).top / density} dp, Pip down to ${pip / density}", bounds(text, host).top + 3 * density >= pip - 1)
                    }
                } else if (view.contentDescription?.toString() in list.parcels.map { it.carrier }) {
                    assertTrue("$where: ${view.contentDescription}'s mark ${drawn.height() / density} dp tall", drawn.height() >= 0.75f * 13 * density - 1)
                }
            }
        }
        assertTrue(routes > 0)
    }

    @Test
    fun narrowCardsKeepTheirWordsAndPicturesApart() = narrowCardsKeepWordsAndPicturesApart()

    @Test
    @Config(fontScale = 2.0f)
    fun narrowCardsKeepTheirWordsAndPicturesApartAtTheLargestText() = narrowCardsKeepWordsAndPicturesApart()

    /**
     * Two and three parcels in a large widget three cells wide, the shortest ones too: no line is cut at its foot, by its
     * own view or by one around it. A dp is rounding, which cuts no letter.
     */
    private fun narrowWidgetsCutNoLine() = runBlocking {
        val folder = files.newFolder("WidgetCards")
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val source = widgetSource(app, folder, store)
        publishDemo(app, store, folder, scale = density.toDouble(), drawn = DeliveryWidgetSelection.limit)
        val demo = source.list(CAPTURED)
        val cut = mutableListOf<String>()
        for (width in listOf(250, 276, 312)) for (height in listOf(280, 292, 305, 319)) for (count in 2..3) {
            val size = DpSize(width.dp, height.dp)
            val host = laidOut(listViews(app, size, demo.copy(parcels = demo.parcels.take(count)), source::read), size)
            val lines = views(host).filterIsInstance<TextView>().filter { it.text.isNotBlank() }
            assertTrue("$count in $width × $height: ${lines.size} lines", lines.size >= count * 2)
            for (line in lines) {
                val hidden = hiddenFoot(line, host) / density
                if (hidden > 1f) cut += "$count in $width × $height: ${line.text} by $hidden dp"
            }
        }
        assertEquals(emptyList<String>(), cut)
    }

    @Test
    fun aNarrowWidgetCutsNoLine() = narrowWidgetsCutNoLine()

    @Test
    @Config(fontScale = 1.15f)
    fun aNarrowWidgetCutsNoLineAtLargerText() = narrowWidgetsCutNoLine()

    @Test
    @Config(fontScale = 1.3f)
    fun aNarrowWidgetCutsNoLineAtTheLargestText() = narrowWidgetsCutNoLine()

    /** How many pixels of `text`'s foot its own view, or one around it in `root`, leaves undrawn. */
    private fun hiddenFoot(text: TextView, root: View): Int {
        var foot = text.totalPaddingTop + text.layout.height
        var hidden = maxOf(0, foot - text.height)
        var at: View = text
        while (at !== root) {
            foot += at.top
            at = at.parent as View
            val padding = if (at is ViewGroup && at.clipToPadding) at.paddingBottom else 0
            hidden = maxOf(hidden, foot - (at.height - padding))
        }
        return hidden
    }

    /** `views` applied on a host `size` big and laid out, as a launcher's cell holds them. */
    private fun laidOut(views: android.widget.RemoteViews, size: DpSize): FrameLayout {
        val host = FrameLayout(app)
        host.addView(views.apply(app, host))
        val width = (size.width.value * density).toInt()
        val height = (size.height.value * density).toInt()
        host.measure(View.MeasureSpec.makeMeasureSpec(width, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(height, View.MeasureSpec.EXACTLY))
        host.layout(0, 0, width, height)
        return host
    }

    private fun views(view: View): List<View> = listOf(view) + ((view as? ViewGroup)?.let { group -> (0 until group.childCount).flatMap { views(group.getChildAt(it)) } } ?: emptyList())

    /** `view`'s frame in `root`'s pixels. */
    private fun bounds(view: View, root: View): RectF {
        var x = 0f
        var y = 0f
        var at: View = view
        while (at !== root) {
            x += at.left - at.scrollX
            y += at.top - at.scrollY
            at = at.parent as View
        }
        return RectF(x, y, x + view.width, y + view.height)
    }

    /** The card a mark is on: the nearest view that opens its parcel. */
    private fun clickableAncestor(view: View, root: View): View {
        var at = view.parent as View
        while (!at.isClickable && at !== root) at = at.parent as View
        return at
    }
}
