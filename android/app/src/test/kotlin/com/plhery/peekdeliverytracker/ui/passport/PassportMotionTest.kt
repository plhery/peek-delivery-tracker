package com.plhery.peekdeliverytracker.ui.passport

import android.graphics.Bitmap
import android.graphics.Canvas
import androidx.activity.ComponentActivity
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.ZurichTime
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The passport's numbers moving only where they changed since this device last showed them (the web's
 * "moves only what changed since the Passport was last shown"), and the Countries page making room for a new country:
 * the cover's count rolls once and then stands, the Numbers page's counts count, TalkBack reads the new values
 * throughout, and Reduce Motion shows them at once; the page grows to a new row before the country drops, at once under
 * Reduce Motion. Then which stamps give way, and how a count steps.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class PassportMotionTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var source: FakeDeliveries
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 7), email = "reader@example.com"))
    private val numbersKey get() = "peek-passport-numbers:${reader.user.id}"

    /** The reader's tabs on [parcels], the numbers last shown kept as [kept] where given, loading while [loading]. */
    private fun show(parcels: List<Parcel>, kept: String? = null, loading: Boolean = false, reduceMotion: Boolean = false) {
        source = FakeDeliveries(parcels, reader)
        source.loading.value = loading
        if (kept != null) source.passportDefaults.set(kept, forKey = numbersKey)
        compose.waitsForMaps()
        compose.setContent { RootHost(state = reader, reduceMotion = reduceMotion, source = source) }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun tab(label: String = "Passport") = compose.onNode(hasContentDescription(label) and SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Tab))

    private fun choose(label: String) {
        tab(label).performClick()
        settle()
    }

    /** The clock stopped: from now on it moves only by [advance]. */
    private fun pause() {
        compose.mainClock.autoAdvance = false
    }

    /** [ms] more on the stopped clock, frame by frame. */
    private fun advance(ms: Long) {
        compose.mainClock.advanceTimeBy(ms)
        compose.waitForIdle()
    }

    private fun label(tag: String): String = compose.onNodeWithTag(tag, useUnmergedTree = true).fetchSemanticsNode().config[SemanticsProperties.ContentDescription].single()

    /** The height [tag] is laid out at, the part out of the window too. */
    private fun height(tag: String): Int = compose.onNodeWithTag(tag, useUnmergedTree = true).fetchSemanticsNode().size.height

    /**
     * What [tag] shows now, [share] of its width from its start and [tall] of its height from its top, drawn in software,
     * as Robolectric's hardware capture may return a frame before.
     */
    private fun drawing(tag: String, share: Float = 1f, tall: Float = 1f): Bitmap {
        val root = (compose.onRoot().fetchSemanticsNode().root as ViewRootForTest).view
        compose.waitForIdle()
        val whole = Bitmap.createBitmap(root.width, root.height, Bitmap.Config.ARGB_8888)
        compose.runOnUiThread { root.draw(Canvas(whole)) }
        val bounds = compose.onNodeWithTag(tag, useUnmergedTree = true).fetchSemanticsNode().boundsInRoot
        return Bitmap.createBitmap(whole, bounds.left.toInt(), bounds.top.toInt(), (bounds.width * share).toInt(), (bounds.height * tall).toInt())
    }

    /** The cover's count and its word, without the seal beside them. */
    private fun cover() = drawing(PASSPORT_COVER, share = 0.6f)

    /** A stamp's ink, without its caption, which a falling neighbour may cross. */
    private fun ink(code: String) = drawing("$PASSPORT_COUNTRY.$code", tall = 0.55f)

    /** The list read at last, [parcels] in it, as an account's first read ends: what the passport shows counts as shown from now. */
    private fun loaded(parcels: List<Parcel>) {
        compose.runOnUiThread {
            source.parcels.value = parcels
            source.loading.value = false
            Snapshot.sendApplyNotifications()
        }
    }

    @Test
    fun aCountThatChangedSinceTheCoverWasLastShownRollsInOnceReadAsTheNewOne() {
        // An account's first read, with no list saved: the parcels load.
        show(emptyList(), kept = """{"cover":"9"}""", loading = true)
        choose("Passport")
        // Loading, the cover is not shown yet: nothing is kept.
        assertEquals("""{"cover":"9"}""", source.passportDefaults.string(forKey = numbersKey))
        pause()
        loaded(PassportFixtures.delivered(10))
        advance(16)
        assertEquals("""{"cover":"10"}""", source.passportDefaults.string(forKey = numbersKey))
        advance(32)
        // TalkBack reads the new count at once; the one last shown stands until 180 ms in.
        assertEquals("10 Delivered", label(PASSPORT_COVER))
        val before = cover()
        advance(112)
        assertTrue("The old count stands until the roll", before.sameAs(cover()))
        advance(160)
        val rolling = cover()
        assertFalse("The count rolls", rolling.sameAs(before))
        advance(300)
        val after = cover()
        assertFalse(after.sameAs(rolling))
        assertFalse(after.sameAs(before))
        advance(1_000)
        assertTrue("The count rests by 460 ms", after.sameAs(cover()))

        // Shown again, it stands: in the middle of where a roll would be, the count is drawn as it rests.
        compose.mainClock.autoAdvance = true
        choose("Deliveries")
        pause()
        tab().performClick()
        advance(16)
        advance(304)
        assertTrue("An unchanged count stands", after.sameAs(cover()))
    }

    @Test
    fun aCountShownForTheFirstTimeStandsAndIsKept() {
        show(emptyList(), loading = true)
        choose("Passport")
        pause()
        loaded(PassportFixtures.delivered(10))
        advance(16)
        assertEquals("""{"cover":"10"}""", source.passportDefaults.string(forKey = numbersKey))
        advance(32)
        val first = cover()
        advance(1_000)
        assertTrue(first.sameAs(cover()))
    }

    @Test
    fun theNumbersPagesCountsCountUpOnceItIsTurnedToReadAsTheirNewValues() {
        show(PassportFixtures.delivered(10), kept = """{"cover":"10","delivered":"1","countries":"1"}""")
        choose("Passport")
        pause()
        compose.onNodeWithTag("$PASSPORT_PAGE_LABEL.${PassportPage.NUMBERS}").performClick()
        advance(16)
        advance(16)
        assertEquals("10 Delivered", label(PASSPORT_DELIVERED_COUNT))
        assertEquals("1 Country", label(PASSPORT_COUNTRIES_COUNT))
        // The page turns (420 ms), then 150 ms on the count starts, and rests by 1070 ms.
        advance(450)
        val turned = drawing(PASSPORT_DELIVERED_COUNT)
        advance(60)
        assertTrue("The count waits for the turn", turned.sameAs(drawing(PASSPORT_DELIVERED_COUNT)))
        advance(150)
        val counting = drawing(PASSPORT_DELIVERED_COUNT)
        assertFalse("It counts", counting.sameAs(turned))
        assertEquals("10 Delivered", label(PASSPORT_DELIVERED_COUNT))
        advance(500)
        val counted = drawing(PASSPORT_DELIVERED_COUNT)
        advance(1_000)
        assertTrue("It rests", counted.sameAs(drawing(PASSPORT_DELIVERED_COUNT)))
        assertFalse(counted.sameAs(turned))
        val kept = source.passportDefaults.string(forKey = numbersKey)!!
        assertTrue(kept, "\"delivered\":\"10\"" in kept)

        // Turned to again, nothing moves.
        compose.onNodeWithTag("$PASSPORT_PAGE_LABEL.${PassportPage.STAMPS}").performClick()
        advance(1_000)
        compose.onNodeWithTag("$PASSPORT_PAGE_LABEL.${PassportPage.NUMBERS}").performClick()
        advance(16)
        advance(684)
        assertTrue("It stands", counted.sameAs(drawing(PASSPORT_DELIVERED_COUNT)))
    }

    @Test
    fun underReduceMotionTheNewValuesShowAtOnce() {
        show(emptyList(), kept = """{"cover":"9","delivered":"1"}""", loading = true, reduceMotion = true)
        choose("Passport")
        pause()
        loaded(PassportFixtures.delivered(10))
        advance(48)
        assertEquals("10 Delivered", label(PASSPORT_COVER))
        val count = cover()
        advance(1_000)
        assertTrue("The cover's count is the new one at once", count.sameAs(cover()))
        // The page cross-fades in 200 ms, its count already the new one.
        compose.onNodeWithTag("$PASSPORT_PAGE_LABEL.${PassportPage.NUMBERS}").performClick()
        // A frame for the turn, as the track snaps to the page in an effect, then the fade.
        advance(16)
        advance(240)
        assertEquals("10 Delivered", label(PASSPORT_DELIVERED_COUNT))
        val delivered = drawing(PASSPORT_DELIVERED_COUNT)
        advance(1_500)
        assertTrue("The count is the new one at once", delivered.sameAs(drawing(PASSPORT_DELIVERED_COUNT)))
    }

    /**
     * Six countries fill three rows, two to a row; a seventh opens a fourth, so the Countries page grows to it before it
     * drops. A tall window, for the third row to stand clear of the tab bar.
     */
    @Test
    @Config(qualifiers = TALL)
    fun aNewCountryThatOpensARowGrowsThePageFirst() {
        val parcels = PassportFixtures.fromCountries("CH" to 1, "DE" to 1, "FR" to 1, "IT" to 1, "AT" to 1, "ES" to 1, "NL" to 1)
        show(parcels.take(6))
        choose("Passport")
        val page = "$PASSPORT_PAGE.${PassportPage.COUNTRIES}"
        val threeRows = height(page)
        choose("Deliveries")
        compose.runOnUiThread { source.parcels.value = parcels }
        settle()
        pause()
        tab().performClick()
        advance(16)
        advance(84)
        assertEquals("Netherlands, First reached on 7 March 2026, 1 parcel, New", label("$PASSPORT_COUNTRY.NL"))
        assertEquals(threeRows, height(page))
        val still = ink("AT")
        // From 180 ms, 240 ms on `move`; then the drop.
        advance(200)
        val growing = height(page)
        assertTrue("$threeRows < $growing", growing > threeRows)
        advance(200)
        val grown = height(page)
        assertTrue("$growing < $grown", grown > growing)
        // At the drop's impact, 240 + 180 + 234 ms in, Austria above it gives way, then eases back over 240 ms.
        advance(200)
        assertFalse("Austria gives way", ink("AT").sameAs(still))
        advance(1_000)
        assertEquals(grown, height(page))
        assertTrue("Austria is back", ink("AT").sameAs(still))
    }

    @Test
    @Config(qualifiers = TALL)
    fun underReduceMotionThePageStandsAtItsNewHeightAtOnce() {
        val parcels = PassportFixtures.fromCountries("CH" to 1, "DE" to 1, "FR" to 1, "IT" to 1, "AT" to 1, "ES" to 1, "NL" to 1)
        show(parcels.take(6), reduceMotion = true)
        choose("Passport")
        val page = "$PASSPORT_PAGE.${PassportPage.COUNTRIES}"
        val threeRows = height(page)
        choose("Deliveries")
        compose.runOnUiThread { source.parcels.value = parcels }
        settle()
        pause()
        tab().performClick()
        advance(16)
        advance(16)
        val grown = height(page)
        assertTrue("$threeRows < $grown", grown > threeRows)
        val above = ink("AT")
        repeat(10) {
            advance(100)
            assertTrue("Austria stands", above.sameAs(ink("AT")))
        }
        assertEquals(grown, height(page))
    }

    /**
     * The room the first new countries make, wherever they sort: the page grows only when they add a row and they aren't
     * the very first, from the rows it held without them; each of the first two moves the stamp before it in its row and
     * the one above it, never a new one.
     */
    @Test
    fun whichStampsGiveWayAndWhetherThePageGrows() {
        fun nudge(index: Int, drop: Int, up: Boolean) = CountriesRoom.Nudge(index, drop, if (up) 0f else -1.5f, if (up) -1.5f else 0f)
        // The very first country: no room to make.
        assertEquals(CountriesRoom.NONE, countriesRoom(listOf(0), 1, 2))
        assertEquals(CountriesRoom.NONE, countriesRoom(emptyList(), 0, 2))
        assertEquals(0f, CountriesRoom.NONE.grow)
        // Two to a row, the third opens a row: the page grows from one row; the one above gives way.
        assertEquals(CountriesRoom(1, listOf(nudge(0, 0, up = true))), countriesRoom(listOf(2), 3, 2))
        assertEquals(240f, countriesRoom(listOf(2), 3, 2).grow)
        // The second, beside the first: no row opens; only the one before it gives way.
        assertEquals(CountriesRoom(null, listOf(nudge(0, 0, up = false))), countriesRoom(listOf(1), 2, 2))
        // The fourth and fifth: the fifth opens a row; the fourth moves the third and the second, the fifth the third.
        assertEquals(
            CountriesRoom(2, listOf(nudge(2, 0, up = false), nudge(1, 0, up = true), nudge(2, 1, up = true))),
            countriesRoom(listOf(3, 4), 5, 2),
        )
        // Three to a row, three landing from the fifth: the seventh opens a row; the sixth's neighbour before it is new,
        // and the seventh (the third landing) only appears.
        assertEquals(
            CountriesRoom(2, listOf(nudge(3, 0, up = false), nudge(1, 0, up = true), nudge(2, 1, up = true))),
            countriesRoom(listOf(4, 5, 6), 7, 3),
        )
        // One first reached before others sorts second among five: the page grows from the two rows the four kept held,
        // and only the stamp before it gives way.
        assertEquals(CountriesRoom(2, listOf(nudge(0, 0, up = false))), countriesRoom(listOf(1), 5, 2))
        // Sorting second among four, it fills the last row: the page keeps its height.
        assertEquals(CountriesRoom(null, listOf(nudge(0, 0, up = false))), countriesRoom(listOf(1), 4, 2))
        // Two apart, three to a row: each moves its own neighbours.
        assertEquals(
            CountriesRoom(2, listOf(nudge(0, 0, up = false), nudge(4, 1, up = false), nudge(2, 1, up = true))),
            countriesRoom(listOf(1, 5), 7, 3),
        )
    }

    @Test
    fun aCountStepsInWholeNumbersAtMostTwelveTimes() {
        assertEquals(9, countStep(9, 10, 0f))
        assertEquals(9, countStep(9, 10, 0.49f))
        assertEquals(10, countStep(9, 10, 0.5f))
        assertEquals(10, countStep(9, 10, 1f))
        assertEquals(3, countStep(5, 3, 1f))
        val shown = (0..1_000).map { countStep(0, 100, it / 1_000f) }.distinct()
        assertEquals(0, shown.first())
        assertEquals(100, shown.last())
        assertTrue(shown.toString(), shown.size <= 13)
        assertEquals(shown.sorted(), shown)
    }
}

private const val TALL = "w390dp-h1400dp-xhdpi"
