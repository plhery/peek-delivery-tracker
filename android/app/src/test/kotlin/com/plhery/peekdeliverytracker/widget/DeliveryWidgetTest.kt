package com.plhery.peekdeliverytracker.widget

import android.app.AlarmManager
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProviderInfo
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import android.os.Looper
import android.os.SystemClock
import android.util.SizeF
import android.view.View
import android.widget.FrameLayout
import android.widget.RemoteViews
import android.widget.TextView
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.glance.appwidget.GlanceAppWidgetManager
import androidx.glance.appwidget.testing.unit.hasStartActivityClickAction
import androidx.glance.appwidget.testing.unit.runGlanceAppWidgetUnitTest
import androidx.glance.testing.unit.hasAnyDescendant
import androidx.glance.testing.unit.hasTextEqualTo
import androidx.glance.text.FontWeight
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.MainActivity
import com.plhery.peekdeliverytracker.R
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.DeliveryWidgetCard
import com.plhery.peekdeliverytracker.core.DeliveryWidgetList
import com.plhery.peekdeliverytracker.core.DeliveryWidgetParcel
import com.plhery.peekdeliverytracker.core.DeliveryWidgetPicture
import com.plhery.peekdeliverytracker.core.DeliveryWidgetPictures
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSharedStore
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSnapshot
import com.plhery.peekdeliverytracker.core.DeliveryWidgetWording
import com.plhery.peekdeliverytracker.platform.BuildSettings
import com.plhery.peekdeliverytracker.platform.PreferencesDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.CAPTURED
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.ZurichTime
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import java.time.Duration
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeout
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The cards the Parcels widget shows for its fewest parcels (C-S48, C-W06, C-W07, C-W10), as Glance composes them,
 * without a launcher: what they show, where a tap goes and what TalkBack reads; the widget's refresh (C-W01, C-W03); and
 * the pictures the app draws for its cards (C-W04, C-W24, A-W09). DeliveryWidgetCards.swift is the spec.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "w390dp-h844dp-xhdpi")
class DeliveryWidgetTest {
    @get:Rule
    val zurich = ZurichTime()

    @get:Rule
    val files = TemporaryFolder()

    private val app = ApplicationProvider.getApplicationContext<Context>()

    private fun opens(parcel: DeliveryWidgetParcel) =
        hasStartActivityClickAction(Intent(Intent.ACTION_VIEW, Uri.parse(parcel.widgetLink), app, MainActivity::class.java))

    /** The Parcels widget showing `list` at `size`, every card's pictures drawn ([art]). */
    private fun show(list: DeliveryWidgetList, size: DpSize, test: androidx.glance.appwidget.testing.unit.GlanceAppWidgetUnitTest.() -> Unit) =
        runGlanceAppWidgetUnitTest {
            setContext(app)
            setAppWidgetSize(size)
            provideComposable { ParcelsWidgetContent(list, size) { _, _ -> art } }
            test()
        }

    /** A picture of nothing, which stands for a card's. */
    private val blank: Bitmap = Bitmap.createBitmap(4, 4, Bitmap.Config.ARGB_8888)
    private val art = WidgetCardArt(blank to blank, blank to blank)

    private fun card(name: String) = DeliveryWidgetCard(listOf("#e6deef", "#292235"), listOf("#23093f", "#c1add7"), "Out for delivery", name, 2.0)

    /** The list of `parcels`, as the app publishes them. */
    private fun cards(parcels: List<DeliveryWidgetParcel>): DeliveryWidgetList =
        DeliveryWidgetList.make(CAPTURED, "en", DeliveryWidgetSnapshot(CAPTURED, "en", parcels))

    private val three = listOf(
        widgetParcel(1, "Belgian chocolate", carrier = "FedEx", outForDelivery = true),
        widgetParcel(2, "Trail weekend kit", carrier = "DPD Switzerland", detail = "tomorrow"),
        widgetParcel(3, "Desk lamp", detail = "Friday"),
    )

    /**
     * `DeliveryWidgetCardView` (C-S48, C-W07): once every card shown has its pictures, the cards, the name and the status
     * line; one card opens its parcel, and of two each opens its own.
     */
    @Test
    fun cardsShowOnceTheirPicturesAreDrawn() {
        val carded = three.map { it.copy(card = card(it.id.toString())) }
        show(cards(carded.take(1)), IPHONE_SMALL) {
            onNode(hasTextEqualTo("Belgian chocolate")).assertExists()
            onNode(hasTextEqualTo("Out for delivery · today")).assertExists()
            onNode(opens(carded[0]) and hasAnyDescendant(hasTextEqualTo("Belgian chocolate"))).assertExists()
        }
        show(cards(carded.take(2)), IPHONE_MEDIUM) {
            onNode(opens(carded[0]) and hasAnyDescendant(hasTextEqualTo("Belgian chocolate"))).assertExists()
            onNode(opens(carded[1]) and hasAnyDescendant(hasTextEqualTo("Trail weekend kit"))).assertExists()
            onNode(hasTextEqualTo("Out for delivery · tomorrow")).assertExists()
        }
        // A status that says when already doesn't say it twice.
        val dated = listOf(carded[0].copy(detail = "Out for delivery"))
        show(cards(dated), IPHONE_SMALL) { onNode(hasTextEqualTo("Out for delivery")).assertExists() }
    }

    /** `DeliveryWidgetCardColors` (C-W10): a card's pair of colours, light and dark as the launcher's mode picks. */
    @Test
    fun cardsColoursFollowTheLaunchersMode() {
        fun mode(night: Boolean): Context = app.createConfigurationContext(Configuration(app.resources.configuration).apply {
            uiMode = (uiMode and Configuration.UI_MODE_NIGHT_MASK.inv()) or if (night) Configuration.UI_MODE_NIGHT_YES else Configuration.UI_MODE_NIGHT_NO
        })
        val surface = WidgetCardColors.pair(listOf("#e6deef", "#292235"))
        assertEquals(Color(0xFFE6DEEF), surface.getColor(mode(night = false)))
        assertEquals(Color(0xFF292235), surface.getColor(mode(night = true)))
        assertEquals(Color.Black, WidgetCardColors.primary.getColor(mode(night = false)))
        assertEquals(Color.White, WidgetCardColors.primary.getColor(mode(night = true)))
        assertEquals(Color(0xFFF4F5F1), WidgetCardColors.page.getColor(mode(night = false)))
        assertEquals(Color(0xFF13110E), WidgetCardColors.page.getColor(mode(night = true)))
        // A pair with one colour is that colour in both.
        assertEquals(Color(0xFF23093F), WidgetCardColors.pair(listOf("#23093f")).getColor(mode(night = true)))
    }


    /** A widget on the home screen, as a launcher binds one. */
    private fun place() = shadowOf(AppWidgetManager.getInstance(app)).bindAppWidgetId(1, ComponentName(app, NextDeliveryWidgetReceiver::class.java))

    private val alarms get() = shadowOf(app.getSystemService(AlarmManager::class.java))

    /**
     * The timeline (C-W03): the refresh is set only while a widget is placed, 20 minutes on in elapsed time, not waking
     * the phone, in the narrowest window an app has without the exact alarm permission; it goes with the last widget,
     * and a reload with none placed sets none.
     */
    @Test
    fun refreshIsSetOnlyWhileAWidgetIsPlaced() {
        val store = DeliveryWidgetSharedStore(com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults())
        val now = AppClock.now()
        assertFalse(DeliveryWidgetUpdates.isPlaced(app))
        DeliveryWidgetUpdates.schedule(app, store, now)
        assertTrue(alarms.scheduledAlarms.isEmpty())

        place()
        assertTrue(DeliveryWidgetUpdates.isPlaced(app))
        DeliveryWidgetUpdates.schedule(app, store, now)
        val alarm = alarms.scheduledAlarms.single()
        assertEquals(AlarmManager.ELAPSED_REALTIME, alarm.getType())
        assertEquals(SystemClock.elapsedRealtime() + Duration.ofMinutes(20).toMillis(), alarm.triggerAtMs)
        assertEquals(Duration.ofMinutes(10).toMillis(), alarm.windowLengthMs)
        // Set again, it replaces itself.
        DeliveryWidgetUpdates.schedule(app, store, now)
        assertEquals(1, alarms.scheduledAlarms.size)

        // The last widget removed: the system disables the receiver, and the alarm goes.
        NextDeliveryWidgetReceiver().onDisabled(app)
        assertTrue(alarms.scheduledAlarms.isEmpty())
        DeliveryWidgetUpdates.schedule(app, store, now, placed = true)
        DeliveryWidgetUpdates.schedule(app, store, now, placed = false)
        assertTrue(alarms.scheduledAlarms.isEmpty())
    }

    /**
     * A parcel's words changing (C-W03): the widget is drawn again then, sooner than the refresh, in a window of three
     * quarters of the wait, the narrowest without the exact alarm permission, so a change five minutes on comes up to
     * 3 min 45 s late; the refresh comes up to 10 minutes late.
     */
    @Test
    fun aChangeOfWordsIsAsCloseAsTheSystemAllows() {
        place()
        val store = DeliveryWidgetSharedStore(com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults())
        val now = AppClock.now()
        val changes = now.plus(Duration.ofMinutes(5))
        check(store.save(DeliveryWidgetSnapshot(now, "en", listOf(three[1].copy(later = listOf(DeliveryWidgetWording(changes, "today")))))))
        DeliveryWidgetUpdates.schedule(app, store, now)
        val alarm = alarms.scheduledAlarms.single()
        val wait = Duration.between(now, changes)
        assertEquals(SystemClock.elapsedRealtime() + wait.toMillis(), alarm.triggerAtMs)
        assertEquals(Duration.ofSeconds(225), DeliveryWidgetUpdates.window(wait))
        assertEquals(DeliveryWidgetUpdates.window(wait).toMillis(), alarm.windowLengthMs)
        assertEquals(Duration.ofMinutes(10), DeliveryWidgetUpdates.window(Duration.ofMinutes(20)))
        // A change about to come: no sooner than the system's own five seconds, which still have a window, as a window
        // of none would ask for an exact alarm.
        DeliveryWidgetUpdates.schedule(app, store, changes.minusMillis(1))
        assertEquals(SystemClock.elapsedRealtime() + 5_000, alarms.scheduledAlarms.single().triggerAtMs)
        assertTrue(alarms.scheduledAlarms.single().windowLengthMs > 0)
    }

    /**
     * `WidgetCenter.reloadTimelines` (C-W01, A-W08): a placed widget shows what the app published once the app reloads
     * its own kind, and again when its alarm comes; another kind's reload leaves it as it was.
     */
    @Test
    fun widgetCenterAndTheAlarmReloadTheWidgets() = runBlocking<Unit> {
        val store = DeliveryWidgetSharedStore(PreferencesDefaults.appGroup(app, BuildSettings.configuration.appGroupIdentifier))
        fun publish(parcel: DeliveryWidgetParcel) = check(store.save(DeliveryWidgetSnapshot(CAPTURED, "en", listOf(parcel))))
        val manager = AppWidgetManager.getInstance(app)
        val widgets = shadowOf(manager)
        val component = ComponentName(app, NextDeliveryWidgetReceiver::class.java)
        widgets.addInstalledProvider(AppWidgetProviderInfo().apply { provider = component })
        widgets.bindAppWidgetId(1, component)
        manager.updateAppWidgetOptions(1, Bundle().apply { putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, arrayListOf(SizeF(IPHONE_SMALL.width.value, IPHONE_SMALL.height.value))) })
        fun shown(): List<String> = widgets.getViewFor(1)?.let { view -> viewsUnder(view).mapNotNull { (it as? TextView)?.text?.toString() } }.orEmpty()
        suspend fun showing(label: String): List<List<String>> = withTimeout(10_000) {
            val seen = mutableListOf(shown())
            while (label !in seen.last()) {
                shadowOf(Looper.getMainLooper()).idle()
                delay(10)
                shown().takeIf { it != seen.last() }?.let(seen::add)
            }
            seen
        }
        publish(three[0])
        ParcelsWidget.draw(app)
        assertTrue("Belgian chocolate" in shown())

        // Another kind's reload leaves the widget as it was: it shows the next publication only once its own comes.
        publish(three[1])
        GlanceWidgetCenter(app).reloadTimelines("SomeOtherWidget")
        assertTrue("Belgian chocolate" in shown())
        publish(three[2])
        GlanceWidgetCenter(app).reloadTimelines(DeliveryWidgetSharedStore.kind)
        assertTrue(showing("Desk lamp").none { "Trail weekend kit" in it })

        publish(three[1])
        app.sendBroadcast(Intent(app, NextDeliveryWidgetReceiver::class.java).setAction(DeliveryWidgetUpdates.REFRESH))
        showing("Trail weekend kit")
    }

    /** What AppWidgetHostView does with an update, which Robolectric's doesn't: fills the views shown again where it can. */
    private fun FrameLayout.update(views: RemoteViews) {
        val shown = getChildAt(0)
        if (shown != null && RemoteViews::class.java.getMethod("canRecycleView", View::class.java).invoke(views, shown) == true) {
            views.reapply(context, shown)
        } else {
            removeAllViews()
            addView(views.apply(context, this))
        }
    }

    /**
     * A launcher keeps the widget's views from one drawing to the next, and a parcel gone from the list leaves them, at
     * the launcher's one size or two or, where it gives none, its least and most width and height. On Android 12 Glance
     * would leave the last row in place, one parcel shown twice.
     */
    @Test
    @Config(sdk = [31, 33, 37])
    fun aParcelGoneFromTheListLeavesTheLauncher() = runBlocking<Unit> {
        val store = DeliveryWidgetSharedStore(PreferencesDefaults.appGroup(app, BuildSettings.configuration.appGroupIdentifier))
        val component = ComponentName(app, NextDeliveryWidgetReceiver::class.java)
        val info = AppWidgetProviderInfo().apply { provider = component }
        val widgets = shadowOf(AppWidgetManager.getInstance(app))
        widgets.addInstalledProvider(info)
        val parcels = (1..5).map { widgetParcel(it) }
        val (width, height) = LIST_SMALL.width.value to LIST_SMALL.height.value
        // Never laid out, the launcher's view shows the smallest.
        val (upright, onItsSide) = SizeF(width, height) to SizeF(2 * width, height)
        fun sizes(vararg sizes: SizeF) = Bundle().apply { putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, arrayListOf(*sizes)) }
        val between = Bundle().apply {
            putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, upright.width.toInt())
            putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, onItsSide.width.toInt())
            putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, onItsSide.height.toInt())
            putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, upright.height.toInt())
        }
        for ((index, options) in listOf(sizes(upright), sizes(upright, onItsSide), between).withIndex()) {
            val id = index + 1
            widgets.bindAppWidgetId(id, component)
            val launcher = FrameLayout(app)
            for (shown in listOf(parcels.take(4), parcels.drop(1).take(3), parcels.takeLast(2), parcels.take(4))) {
                check(store.save(DeliveryWidgetSnapshot(CAPTURED, "en", shown)))
                launcher.update(ParcelsWidget.views(app, GlanceAppWidgetManager(app).getGlanceIdBy(id), options))
                val names = viewsUnder(launcher).mapNotNull { (it as? TextView)?.text?.toString() }.filter { it.startsWith("Parcel ") }
                assertEquals(shown.map { it.label }, names)
            }
        }
    }

    /**
     * TalkBack (C-W06, C-W07): every item it stops at says what it opens. The page between two cards opens the list, as
     * WidgetKit's does, without being an item, as VoiceOver passes over the iPhone's: its cards are.
     */
    @Test
    fun talkBackStopsOnlyWhereThereIsSomethingToSay() = runBlocking<Unit> {
        val carded = three.map { it.copy(card = card(it.id.toString())) }
        for ((count, size) in listOf(2 to IPHONE_MEDIUM, 1 to IPHONE_SMALL)) {
            val clickable = appliedViews(app, listViews(app, size, cards(carded.take(count))) { _, _ -> art }).filter { it.isClickable }
            for (view in clickable.filter { it.isImportantForAccessibility }) assertTrue("$view says nothing", spoken(view).isNotBlank())
            val silent = clickable.filterNot { it.isImportantForAccessibility }
            if (count == 2) {
                assertEquals(listOf(R.id.widget_tap), silent.map { it.id })
                assertTrue(silent.single().hasOnClickListeners())
                // The two cards.
                assertEquals(2, clickable.size - silent.size)
            } else {
                assertTrue(silent.isEmpty())
            }
        }
    }

    /**
     * Peek AI's words under a card's status: TalkBack reads them as Peek AI's, "Peek AI: by 16:00", after the card's own
     * words, one card or two.
     */
    @Test
    fun aCardReadsPeekAisWordsAsPeekAis() = runBlocking<Unit> {
        val carded = three.map { it.copy(card = card(it.id.toString()), peekAi = "by 16:00") }
        for ((count, size) in listOf(2 to IPHONE_MEDIUM, 1 to IPHONE_SMALL)) {
            val said = appliedViews(app, listViews(app, size, cards(carded.take(count))) { _, _ -> art })
                .filter { it.isClickable && it.isImportantForAccessibility }.map { spoken(it) }
            assertEquals("$said", count, said.size)
            for (card in said) {
                assertTrue(card, card.endsWith("Peek AI: by 16:00"))
                assertTrue(card, card.indexOf("Peek AI") > card.indexOf("Out for delivery"))
            }
        }
    }

    /**
     * The new-update dot (#72): a card's status keeps to the room the dot leaves before it, at a smaller size where it
     * must, or without the day, which then takes the line under it, whole; and the card's mark, its first words, says
     * "New update." to TalkBack before the carrier. ParcelsWidgetTest has the cards that show it.
     */
    @Test
    fun aCardsStatusKeepsToTheRoomTheDotLeaves() {
        val type = WidgetText(app)
        val parcel = widgetParcel(5, "Desk lamp", detail = "Thursday 12 November")
        val caption = type.points(IosTextStyle.Caption)
        var smaller = false
        for (width in 100..240 step 10) {
            val room = DpSize(width.dp, 150.dp)
            fun words(parcel: DeliveryWidgetParcel) = CardWords(parcel, card("5"), DeliveryWidgetPicture.Small, room = room, type = type, languageCode = "en")
            val unmarked = words(parcel)
            val dotted = words(parcel.copy(newUpdate = true))
            assertEquals(unmarked.status, dotted.status)
            val (first, day) = dotted.lines.first() to dotted.lines.getOrNull(1)
            if (dotted.lines.size == unmarked.lines.size) {
                assertTrue("$width", first.points <= unmarked.lines.first().points)
                smaller = smaller || first.points < unmarked.lines.first().points
            }
            assertEquals("$width", if (day == null) "Out for delivery · Thursday 12 November" else "Out for delivery", first.text)
            assertTrue("$width", type.lines(first.text, first.points, FontWeight.Normal, room.width - NEW_UPDATE_DOT - NEW_UPDATE_GAP) <= 1)
            assertTrue("$width", first.points >= caption * 0.8f - 0.01f)
            if (day != null) {
                assertEquals("$width", "Thursday 12 November", day.text.replace('\n', ' '))
                assertTrue("$width", type.lines(day.text, day.points, FontWeight.Normal, room.width) <= day.lines)
            }
            assertEquals("New update. ${parcel.carrier}", dotted.markDescription)
            assertEquals(parcel.carrier, unmarked.markDescription)
        }
        assertTrue(smaller)
    }

    /**
     * Sizes: the medium layout where the widget is wide for its height as the iPhone's medium is, and wide enough for
     * two cards; a two-by-two widget on a phone is small upright and medium on its side.
     */
    @Test
    fun layoutFollowsTheWidgetsShape() {
        assertFalse(isMedium(IPHONE_SMALL))
        assertTrue(isMedium(IPHONE_MEDIUM))
        assertFalse(isMedium(DpSize(130.dp, 220.dp)))
        assertFalse(isMedium(DpSize(203.dp, 220.dp)))
        assertTrue(isMedium(DpSize(269.dp, 117.dp)))
        // Wide but square: the small layout, larger.
        assertFalse(isMedium(DpSize(349.dp, 340.dp)))
        // Wide for its height but too narrow for two cards.
        assertFalse(isMedium(DpSize(200.dp, 110.dp)))
    }

    /**
     * `DeliveryWidgetPictures.draw` (C-W04, C-W24, A-W09): every picture of a card at the screen's scale, the mark last;
     * a parcel with no places has Pip alone where its route would be.
     */
    @Test
    fun appDrawsEachPictureOfACard() = runBlocking {
        val folder = files.newFolder("WidgetCards")
        val parcel = DemoCards.parcels().first { parcel -> parcel.trackingEvents.all { it.place == null } }
        val card = DeliveryWidgetPictures.card(parcel, com.plhery.peekdeliverytracker.core.Localizer(AppLanguage.En), 2.0)
        assertTrue(WidgetCardPictures(app, folder, scale = 2.0).draw(parcel, card, AppLanguage.En))
        assertTrue(DeliveryWidgetPictures.isDrawn(card, folder))
        for (picture in DeliveryWidgetPicture.routes) {
            for (dark in listOf(false, true)) {
                val drawn = BitmapFactory.decodeFile(picture.file(card, dark, folder).path)
                val size = DeliveryWidgetPictures.frame(picture).size
                assertEquals("$picture", (size.width * 2).toInt(), drawn.width)
                assertEquals("$picture", (size.height * 2).toInt(), drawn.height)
                // Pip, at the card's trailing end, in its ink.
                val inked = (0 until drawn.width).count { x -> (0 until drawn.height).any { y -> android.graphics.Color.alpha(drawn.getPixel(x, y)) > 0 } }
                assertTrue("$picture has Pip", inked > 0)
                assertEquals("$picture's Pip stands at its end", 0, (0 until drawn.width / 3).count { x -> (0 until drawn.height).any { y -> android.graphics.Color.alpha(drawn.getPixel(x, y)) > 0 } })
            }
        }
        val mark = BitmapFactory.decodeFile(DeliveryWidgetPicture.Mark.file(card, false, folder).path)
        assertEquals(36, mark.height)
        assertTrue(folder.listFiles().orEmpty().none { it.name.endsWith(".part") })
    }
}
