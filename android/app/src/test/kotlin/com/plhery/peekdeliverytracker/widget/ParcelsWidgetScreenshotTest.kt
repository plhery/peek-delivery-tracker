package com.plhery.peekdeliverytracker.widget

import android.content.Context
import android.widget.RemoteViews
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.R
import com.plhery.peekdeliverytracker.core.DeliveryWidgetCard
import com.plhery.peekdeliverytracker.core.DeliveryWidgetList
import com.plhery.peekdeliverytracker.core.DeliveryWidgetParcel
import com.plhery.peekdeliverytracker.core.DeliveryWidgetPicture
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSelection
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSharedStore
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSnapshot
import com.plhery.peekdeliverytracker.core.ParcelSectionKind
import com.plhery.peekdeliverytracker.ui.SHOT
import com.plhery.peekdeliverytracker.ui.deliveries.CAPTURED
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.ZurichTime
import com.plhery.peekdeliverytracker.ui.screenshot
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The "Parcels" widget as a launcher shows it, its RemoteViews applied on a wallpaper: its three sizes with the sample
 * (two cells by two and four by two side by side, four by four under them), beside nothing on its way and the widget
 * switched off; light and dark; the largest text; the sizes between; the cards and passes a few of the demo's
 * parcels take at each size; and where passes that don't all fit are rows, at default and larger text; the new-update
 * dot and Peek AI's words.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "w600dp-h740dp-xhdpi")
class ParcelsWidgetScreenshotTest {
    @get:Rule
    val compose = createComposeRule()

    @get:Rule
    val zurich = ZurichTime()

    private val app = ApplicationProvider.getApplicationContext<Context>()

    private class Shown(val views: RemoteViews, val size: DpSize)

    @get:Rule
    val files = TemporaryFolder()

    private fun widget(
        size: DpSize,
        list: DeliveryWidgetList = sampleList(),
        art: (DeliveryWidgetCard, DeliveryWidgetPicture) -> WidgetCardArt? = { _, _ -> null },
    ) = Shown(runBlocking { listViews(app, size, list, art) }, size)

    /** The demo's next deliveries with their cards' pictures, as the store publishes them. */
    private val demoSource by lazy {
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val folder = files.newFolder("WidgetCards")
        runBlocking { publishDemo(app, store, folder, scale = app.resources.displayMetrics.density.toDouble(), drawn = DeliveryWidgetSelection.limit) }
        widgetSource(app, folder, store)
    }

    /**
     * The demo's first `count` parcels at `size`, those `marked` with the new-update dot, and Peek AI's words where
     * `peekAi` gives some to a parcel still on its way ([onItsWay]).
     */
    private fun demo(size: DpSize, count: Int, marked: (Int) -> Boolean = { false }, peekAi: (Int) -> String? = { null }): Shown {
        val list = demoSource.list(CAPTURED)
        val parcels = list.parcels.take(count).mapIndexed { index, parcel ->
            val dotted = if (marked(index)) parcel.copy(newUpdate = true) else parcel
            peekAi(index)?.takeIf { parcel.onItsWay }?.let { dotted.copy(peekAi = it) } ?: dotted
        }
        return widget(size, list.copy(parcels = parcels), demoSource::read)
    }

    /**
     * Whether Peek AI would speak of the parcel: one on its way, not one held up or waiting for the reader (ready for
     * pickup, a missed delivery) nor one delivered.
     */
    private val DeliveryWidgetParcel.onItsWay: Boolean
        get() = section?.let { it == ParcelSectionKind.Today.rawValue || it == ParcelSectionKind.Active.rawValue } ?: (deliveredAt == null)

    private fun none() = DeliveryWidgetList.make(CAPTURED, "en", DeliveryWidgetSnapshot(CAPTURED, "en", emptyList()))

    /** Columns of widgets in rows, on a wallpaper of the phone's mode. */
    private fun shoot(name: String, dark: Boolean, rows: List<List<List<Shown>>>) {
        compose.setContent {
            Column(
                Modifier.testTag(SHOT).background(if (dark) Color(0xFF30343A) else Color(0xFFC9D3DD)).padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                for (row in rows) {
                    Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        for (column in row) {
                            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) { for (shown in column) WidgetOnHome(shown.views, shown.size) }
                        }
                    }
                }
            }
        }
        compose.screenshot("widget_list_$name")
    }

    /** Small and medium, then large beside nothing on its way. */
    private fun sizes(name: String, dark: Boolean) = shoot(
        name, dark,
        listOf(
            listOf(listOf(widget(LIST_SMALL)), listOf(widget(LIST_MEDIUM))),
            listOf(listOf(widget(LIST_LARGE)), listOf(widget(LIST_SMALL, none()))),
        ),
    )

    @Test
    fun light() = sizes("light", dark = false)

    @Test
    @Config(qualifiers = "+night")
    fun dark() = sizes("dark", dark = true)

    /** At the phone's largest font scale (WidgetKit's largest for a widget): fewer rows. */
    @Test
    @Config(fontScale = 2.0f)
    fun largestText() = sizes("largest_text", dark = false)

    /**
     * Small and medium, a row each: one, two and three parcels two cells by two (a card, passes, rows); one to four
     * four by two (cards, then passes in two columns).
     */
    private fun designs(name: String, dark: Boolean) = shoot(
        name, dark,
        listOf(
            listOf(listOf(demo(LIST_SMALL, 1)), listOf(demo(LIST_SMALL, 2)), listOf(demo(LIST_SMALL, 3))),
            listOf(listOf(demo(LIST_MEDIUM, 1)), listOf(demo(LIST_MEDIUM, 2))),
            listOf(listOf(demo(LIST_MEDIUM, 3)), listOf(demo(LIST_MEDIUM, 4))),
        ),
    )

    @Test
    @Config(qualifiers = "w800dp-h740dp-xhdpi")
    fun designsLight() = designs("designs_light", dark = false)

    @Test
    @Config(qualifiers = "w800dp-h740dp-night-xhdpi")
    fun designsDark() = designs("designs_dark", dark = true)

    /** Large: one parcel's card over its last steps, two and three cards; four and six passes. */
    private fun largeDesigns(name: String, dark: Boolean) = shoot(
        name, dark,
        listOf(
            listOf(listOf(demo(LIST_LARGE, 1)), listOf(demo(LIST_LARGE, 2)), listOf(demo(LIST_LARGE, 3))),
            listOf(listOf(demo(LIST_LARGE, 4)), listOf(demo(LIST_LARGE, 6))),
        ),
    )

    @Test
    @Config(qualifiers = "w1220dp-h960dp-xhdpi")
    fun largeDesignsLight() = largeDesigns("large_designs_light", dark = false)

    @Test
    @Config(qualifiers = "w1220dp-h960dp-night-xhdpi")
    fun largeDesignsDark() = largeDesigns("large_designs_dark", dark = true)

    /**
     * Passes where every one fits, else rows ([DeliveryWidgetList.fits]): two two cells by two, three and four four by
     * two, four and six four by four; then shorter frames, where they are rows: six four by three, four in a medium
     * widget on a phone on its side (one column), two in a short small one.
     */
    private fun fits(name: String) = shoot(
        name, dark = false,
        listOf(
            listOf(listOf(demo(LIST_SMALL, 2)), listOf(demo(LIST_MEDIUM, 3)), listOf(demo(LIST_MEDIUM, 4))),
            listOf(listOf(demo(LIST_LARGE, 4)), listOf(demo(LIST_LARGE, 6)), listOf(demo(LIST_FOUR_BY_THREE, 6))),
            listOf(listOf(demo(LAUNCHER_ON_ITS_SIDE, 4)), listOf(demo(DpSize(LIST_SMALL.width, 120.dp), 2))),
        ),
    )

    @Test
    @Config(qualifiers = "w1220dp-h960dp-xhdpi")
    fun fitsAtDefaultText() = fits("fits_text_100")

    /** Android's font scale 1.15, the iPhone's Extra Large text. */
    @Test
    @Config(qualifiers = "w1220dp-h960dp-xhdpi", fontScale = 1.15f)
    fun fitsAtLargerText() = fits("fits_text_115")

    /** Android's font scale 1.3, the iPhone's Extra Extra Large text, the largest a widget takes (WidgetText). */
    @Test
    @Config(qualifiers = "w1220dp-h960dp-xhdpi", fontScale = 1.3f)
    fun fitsAtLargestText() = fits("fits_text_130")

    /**
     * The new-update dot (#72) on two parcels in three, as the app's list marks them: the sample's rows at each size,
     * two cells by four for its two-line rows; the demo's card, passes and cards two cells by two and four by two; a card
     * over its steps, three cards and six passes four by four.
     */
    private fun newUpdates(name: String, dark: Boolean) {
        val marked = { index: Int -> index % 3 != 1 }
        val rows = sampleList().let { list -> list.copy(parcels = list.parcels.mapIndexed { index, parcel -> if (marked(index)) parcel.copy(newUpdate = true) else parcel }) }
        shoot(
            name, dark,
            listOf(
                listOf(listOf(widget(LIST_SMALL, rows), widget(LIST_SMALL, rows.copy(parcels = rows.parcels.take(3)))), listOf(widget(LIST_MEDIUM, rows)), listOf(widget(LIST_LARGE, rows)), listOf(widget(LIST_TWO_BY_FOUR, rows))),
                listOf(listOf(demo(LIST_SMALL, 1, marked)), listOf(demo(LIST_SMALL, 2, marked)), listOf(demo(LIST_MEDIUM, 2, marked)), listOf(demo(LIST_MEDIUM, 4, marked))),
                listOf(listOf(demo(LIST_LARGE, 1, marked)), listOf(demo(LIST_LARGE, 3, marked)), listOf(demo(LIST_LARGE, 6, marked))),
            ),
        )
    }

    @Test
    @Config(qualifiers = "w1220dp-h1360dp-xhdpi")
    fun newUpdatesLight() = newUpdates("new_updates_light", dark = false)

    @Test
    @Config(qualifiers = "w1220dp-h1360dp-night-xhdpi")
    fun newUpdatesDark() = newUpdates("new_updates_dark", dark = true)

    /**
     * Peek AI's words on two parcels in three still on their way, as the app's cards write them: the sample's rows at each
     * size, two cells by four for its two-line rows; the demo's card, passes and cards two cells by two and four by two;
     * a card over its steps, three cards and six passes four by four. The demo's first parcel has the dot too.
     */
    private fun peekAi(name: String, dark: Boolean) {
        val words = { index: Int -> listOf("by 16:00", "today or tomorrow", "by Fri 30 Oct")[index % 3].takeIf { index % 3 != 1 } }
        val rows = sampleList().let { list ->
            list.copy(parcels = list.parcels.mapIndexed { index, parcel -> words(index)?.takeIf { parcel.onItsWay }?.let { parcel.copy(peekAi = it) } ?: parcel })
        }
        val dot = { index: Int -> index == 0 }
        shoot(
            name, dark,
            listOf(
                listOf(listOf(widget(LIST_SMALL, rows)), listOf(widget(LIST_MEDIUM, rows)), listOf(widget(LIST_LARGE, rows)), listOf(widget(LIST_TWO_BY_FOUR, rows))),
                listOf(listOf(demo(LIST_SMALL, 1, dot, words)), listOf(demo(LIST_SMALL, 2, dot, words)), listOf(demo(LIST_MEDIUM, 2, dot, words)), listOf(demo(LIST_MEDIUM, 4, dot, words))),
                listOf(listOf(demo(LIST_LARGE, 1, dot, words)), listOf(demo(LIST_LARGE, 3, dot, words)), listOf(demo(LIST_LARGE, 6, dot, words))),
            ),
        )
    }

    @Test
    @Config(qualifiers = "w1220dp-h1360dp-xhdpi")
    fun peekAiLight() = peekAi("peek_ai_light", dark = false)

    @Test
    @Config(qualifiers = "w1220dp-h1360dp-night-xhdpi")
    fun peekAiDark() = peekAi("peek_ai_dark", dark = true)

    /**
     * One parcel over its last steps, its name under Pip: the shortest large widget over one four by three, one four by
     * four, and one down the whole screen; the demo's parcel with Peek AI's phrase, then with a `long` name and without
     * the phrase.
     */
    private fun overSteps(name: String, dark: Boolean, long: String = LONG_NAME) {
        fun one(size: DpSize, change: (DeliveryWidgetParcel) -> DeliveryWidgetParcel): Shown =
            demoSource.list(CAPTURED).let { list -> widget(size, list.copy(parcels = list.parcels.take(1).map(change)), demoSource::read) }
        fun row(change: (DeliveryWidgetParcel) -> DeliveryWidgetParcel) =
            listOf(listOf(one(LIST_LARGE_SHORTEST, change), one(LIST_FOUR_BY_THREE, change)), listOf(one(LIST_LARGE, change)), listOf(one(LIST_LARGE_TALLEST, change)))
        shoot(name, dark, listOf(row { it.copy(peekAi = "by 16:00") }, row { it.copy(label = long, peekAi = null) }))
    }

    @Test
    @Config(qualifiers = "w1220dp-h1360dp-xhdpi")
    fun overStepsLight() = overSteps("over_steps_light", dark = false)

    @Test
    @Config(qualifiers = "w1220dp-h1360dp-night-xhdpi")
    fun overStepsDark() = overSteps("over_steps_dark", dark = true)

    @Test
    @Config(qualifiers = "w1220dp-h1360dp-xhdpi", fontScale = 2.0f)
    fun overStepsAtTheLargestText() = overSteps("over_steps_largest_text", dark = false)

    /** On a phone read from the right, with a name written from there. */
    @Test
    @Config(qualifiers = "ar-ldrtl-w1220dp-h1360dp-xhdpi")
    fun overStepsFromTheRight() = overSteps("over_steps_rtl", dark = false, long = ARABIC_NAME)

    /**
     * Large, but too narrow for words beside a route: three parcels, one, two and four, two cells by three and by four;
     * then three and two parcels three cells by three, three by four, and three on a small phone of five columns.
     */
    private fun narrow(name: String, dark: Boolean) = shoot(
        name, dark,
        listOf(LIST_TWO_BY_THREE, LIST_TWO_BY_FOUR).map { size -> listOf(3, 1, 2, 4).map { listOf(demo(size, it)) } } +
            listOf(listOf(listOf(demo(LIST_THREE_BY_THREE, 3)), listOf(demo(LIST_THREE_BY_THREE, 2)), listOf(demo(LIST_NARROWEST, 3))), listOf(listOf(demo(LIST_THREE_BY_FOUR, 3)))),
    )

    @Test
    @Config(qualifiers = "w800dp-h1640dp-xhdpi")
    fun narrowLight() = narrow("narrow_light", dark = false)

    @Test
    @Config(qualifiers = "w800dp-h1640dp-night-xhdpi")
    fun narrowDark() = narrow("narrow_dark", dark = true)

    @Test
    @Config(qualifiers = "w800dp-h1640dp-xhdpi", fontScale = 2.0f)
    fun narrowAtTheLargestText() = narrow("narrow_largest_text", dark = false)

    /**
     * Three parcels in the shortest large widgets three cells wide, at larger text: the list's cards where they hold
     * their words, else rows.
     */
    private fun short(name: String) = shoot(
        name, dark = false,
        listOf(listOf(276 to 280, 276 to 292), listOf(250 to 280, 312 to 280)).map { row ->
            row.map { (width, height) -> listOf(demo(DpSize(width.dp, height.dp), 3)) }
        },
    )

    @Test
    @Config(qualifiers = "w800dp-h740dp-xhdpi", fontScale = 1.15f)
    fun shortAtLargerText() = short("short_text_115")

    @Test
    @Config(qualifiers = "w800dp-h740dp-xhdpi", fontScale = 1.3f)
    fun shortAtLargestText() = short("short_text_130")

    /**
     * Between the three: three cells by two (two columns), two by three and two by four (one column of two-line rows),
     * four by three (one-line rows); and the widget's first look until it has drawn (parcels_widget_preview).
     */
    @Test
    @Config(qualifiers = "w600dp-h1100dp-xhdpi")
    fun between() = shoot(
        "between", dark = false,
        listOf(
            listOf(listOf(widget(LIST_THREE_BY_TWO)), listOf(widget(LIST_TWO_BY_THREE))),
            listOf(listOf(widget(LIST_FOUR_BY_THREE)), listOf(widget(LIST_TWO_BY_FOUR))),
            listOf(listOf(Shown(RemoteViews(app.packageName, R.layout.parcels_widget_preview), LIST_MEDIUM))),
        ),
    )
}
