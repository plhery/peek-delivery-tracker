package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.ui.map.rememberWorldAtlas
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Where the pill naming a parcel's shop stands, one rule on every card, row and page: beside the carrier where the room
 * left gives it its whole name or a good part of a long one, never a short name cut to its first letters; else on a
 * line of its own under it. On a card the date wraps onto two lines to leave it that room, and on a page a pill
 * beside the carrier takes none of the map's.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class ShopBadgePlacementTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private val long = "Atelier Lumière Concept Store"

    private fun bounds(tag: String, index: Int = 0): Rect =
        compose.onAllNodesWithTag(tag, useUnmergedTree = true)[index].getBoundsInRoot().let { Rect(it.left.value, it.top.value, it.right.value, it.bottom.value) }

    /** A card's top row [width] wide: [mark]'s words, [date] at the trailing end, and the pill naming [shop]; and the pill alone, whole. */
    private fun header(width: Dp, mark: String, date: String?, shop: String) {
        compose.setContent {
            CardHost {
                Column {
                    Box(Modifier.width(width)) {
                        CardHeader(
                            mark = { Text(mark, Modifier.testTag(MARK), style = PeekTheme.type.caption) },
                            dates = listOfNotNull(date?.let { { Text(it, Modifier.testTag(DATE), style = PeekTheme.type.caption) } }),
                            badge = { ShopBadge(shop) },
                        )
                    }
                    Whole(shop)
                }
            }
        }
        compose.waitForIdle()
    }

    /** The pill at its own width, for the one in the row to be measured against. */
    @Composable
    private fun Whole(shop: String) {
        Box(Modifier.wrapContentWidth(unbounded = true)) { ShopBadge(shop, tag = WHOLE) }
    }

    private fun assertBeside(mark: Rect, badge: Rect) {
        assertEquals(mark.right + 8f, badge.left, 1f)
        assertEquals(mark.center.y, badge.center.y, 1f)
    }

    private fun assertUnder(mark: Rect, badge: Rect, apart: Float) {
        assertEquals(mark.left, badge.left, 1f)
        assertTrue("the pill ${badge.top} under the carrier ${mark.bottom}", badge.top >= mark.bottom + apart - 1f)
    }

    /** At its default size, the pill's least for a long name: 6 ems of its 10.5-point text and its 7 either side. */
    private val part = 6 * 10.5f + 14

    @Test
    fun aShortNameStandsBesideItsCarrierWhole() {
        header(408.dp, "GLS", "expected Sat 31 Oct", "Amazon")
        assertBeside(bounds(MARK), bounds(CARD_SHOP_BADGE))
        assertEquals(bounds(WHOLE).width, bounds(CARD_SHOP_BADGE).width, 1f)
    }

    @Test
    fun aShortNameGoesUnderALongCarrierRatherThanBeCut() {
        header(230.dp, "DHL eCommerce Poland Express", "expected today, 10:50–11:50", "Amazon")
        val mark = bounds(MARK)
        val badge = bounds(CARD_SHOP_BADGE)
        assertUnder(mark, badge, apart = 4f)
        assertEquals(bounds(WHOLE).width, badge.width, 1f)
        // The carrier keeps its whole width; the date, which has no room beside it, goes under the pill.
        assertTrue(mark.width > 150f)
        assertTrue(bounds(DATE).top >= badge.bottom)
    }

    @Test
    fun theDateWrapsOntoTwoLinesToLeaveThePillItsRoom() {
        header(230.dp, "GLS", "expected today, 10:50–11:50", "Amazon")
        val mark = bounds(MARK)
        assertBeside(mark, bounds(CARD_SHOP_BADGE))
        assertEquals(bounds(WHOLE).width, bounds(CARD_SHOP_BADGE).width, 1f)
        val date = bounds(DATE)
        assertTrue("two lines: ${date.height} for a line of ${mark.height}", date.height > mark.height * 1.5f && date.height < mark.height * 2.5f)
        assertTrue(bounds(CARD_SHOP_BADGE).right + 12f <= date.left + 1f)
    }

    @Test
    fun aLongNameStandsBesideCutToAGoodPart() {
        header(320.dp, "GLS", "expected Sat 31 Oct", long)
        val badge = bounds(CARD_SHOP_BADGE)
        assertBeside(bounds(MARK), badge)
        assertTrue("cut short: ${badge.width} of ${bounds(WHOLE).width}", badge.width < bounds(WHOLE).width - 1f)
        assertTrue("a good part: ${badge.width}", badge.width >= part - 1f)
    }

    @Test
    fun aLongNameGoesUnderWhereEvenAGoodPartHasNoRoomAndTakesTheLine() {
        header(230.dp, "DHL eCommerce Poland Express", "expected today, 10:50–11:50", long)
        val badge = bounds(CARD_SHOP_BADGE)
        assertUnder(bounds(MARK), badge, apart = 4f)
        assertEquals(minOf(bounds(WHOLE).width, 230f), badge.width, 1f)
    }

    /** An archived row's carrier and status, [width] wide, with the pill naming [shop]. */
    private fun row(width: Dp, shop: String) {
        compose.setContent {
            CardHost {
                Column {
                    Box(Modifier.width(width)) {
                        WithShopBadge({ ShopBadge(shop) }) { Text("GLS · Delivered", Modifier.testTag(MARK), style = PeekTheme.type.caption) }
                    }
                    Whole(shop)
                }
            }
        }
        compose.waitForIdle()
    }

    @Test
    fun anArchivedRowsShortNameGoesUnderRatherThanBeCut() {
        row(140.dp, "Amazon")
        val badge = bounds(CARD_SHOP_BADGE)
        assertUnder(bounds(MARK), badge, apart = 4f)
        assertEquals(bounds(WHOLE).width, badge.width, 1f)
    }

    @Test
    fun anArchivedRowsLongNameStandsBesideCutToAGoodPart() {
        row(220.dp, long)
        val badge = bounds(CARD_SHOP_BADGE)
        assertBeside(bounds(MARK), badge)
        assertTrue(badge.width >= part - 1f && badge.width < bounds(WHOLE).width - 1f)
    }

    /** [parcel]'s page pass over the same parcel's without a shop, each 18 in from the sides. */
    private fun passes(parcel: Parcel, shop: FromShop) {
        compose.waitsForMaps()
        compose.setContent {
            CardHost {
                Column(Modifier.background(PeekTheme.colors.paper).padding(18.dp)) {
                    for (each in listOf(parcel.copy(fromShop = shop), parcel.copy(fromShop = null))) {
                        LivePassCard(
                            each, rememberWorldAtlas(), sample = false, readerLink = false,
                            bell = PassBell(opensAlerts = false) { _, _ -> }, working = false, onMap = {}, onEditCarrier = { _, _ -> }, onRename = {},
                            onShare = {},
                        )
                    }
                }
            }
        }
        compose.waitForIdle()
    }

    /** How far below the top of its pass the [index]th page's name stands: the room the map behind the top row takes. */
    private fun nameOffset(index: Int): Float = bounds(PAGE_NAME, index).top - bounds(PAGE_PASS, index).top

    @Test
    fun onAPageAShortNameStandsBesideTheCarrierAndTakesNoRoomOfTheMap() {
        passes(DemoCards.parcel("Birthday gift"), FromShop(ShopId.Amazon, "Amazon"))
        assertBeside(bounds(PAGE_MARKS), bounds(PAGE_SHOP_BADGE))
        assertEquals(nameOffset(1), nameOffset(0), 1f)
    }

    @Test
    fun onAPageALongNameStandsBesideCutBeforeTheButtons() {
        passes(DemoCards.handover(), FromShop(null, long))
        val badge = bounds(PAGE_SHOP_BADGE)
        assertBeside(bounds(PAGE_MARKS), badge)
        assertTrue(badge.width >= part - 1f)
        assertTrue(badge.right <= bounds(PAGE_GLOBE).left)
        assertEquals(nameOffset(1), nameOffset(0), 1f)
    }

    /** Where a narrow phone's buttons go under a long carrier's name, the line they leave takes the pill. */
    @Test
    @Config(qualifiers = "w320dp-h700dp-xhdpi")
    fun onANarrowPageALongNameStandsBesideACarrierWithTheButtonsUnderIt() {
        passes(DemoCards.parcel("Birthday gift"), FromShop(null, long))
        val badge = bounds(PAGE_SHOP_BADGE)
        assertBeside(bounds(PAGE_MARKS), badge)
        assertTrue(badge.width >= part - 1f)
        assertTrue(badge.bottom <= bounds(PAGE_GLOBE).top)
        assertEquals(nameOffset(1), nameOffset(0), 1f)
    }

    /** On a narrow phone a long name has no good part's room before the buttons: under the carrier, the map 30 lower. */
    @Test
    @Config(qualifiers = "w320dp-h700dp-xhdpi")
    fun onANarrowPageALongNameGoesUnderAndTheMapMakesRoomForIt() {
        passes(DemoCards.parcel("Moon lamp"), FromShop(null, long))
        assertUnder(bounds(PAGE_MARKS), bounds(PAGE_SHOP_BADGE), apart = 7f)
        assertEquals(nameOffset(1) + 30f, nameOffset(0), 1f)
    }

    private companion object {
        const val MARK = "test.mark"
        const val DATE = "test.date"
        const val WHOLE = "test.wholeBadge"
    }
}
