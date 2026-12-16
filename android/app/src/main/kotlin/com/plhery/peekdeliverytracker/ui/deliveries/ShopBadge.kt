package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.Measurable
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import java.util.UUID
import kotlin.math.roundToInt

/**
 * The pill naming the shop a parcel came from: beside its carrier on a card, under it on its page and on a link's.
 * The shop's name in 10.5-point semibold, the secondary ink on a 7 % wash of the ink, 18 points high, 7 points either
 * side, round at its ends. Neutral, never in the shop's or the carrier's colours. Given less room than its name needs,
 * the name ends in an ellipsis. TalkBack hears [spoken] ("From Amazon"); on a card, which TalkBack reads as one
 * button, the card's own words say it.
 */
@Composable
internal fun ShopBadge(shop: String, modifier: Modifier = Modifier, tag: String = CARD_SHOP_BADGE, spoken: String? = null) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Box(
        modifier
            .testTag(tag)
            .clearAndSetSemantics { spoken?.let { contentDescription = it } }
            .heightIn(min = type.scaled(18f, IosTextStyle.Caption2).dp)
            .background(colors.ink.copy(alpha = colors.ink.alpha * 0.07f), CapsuleShape)
            .padding(horizontal = 7.dp, vertical = 1.dp),
        contentAlignment = Alignment.CenterStart,
    ) {
        Text(
            shop,
            color = colors.secondaryText,
            style = type.fixed(type.scaled(10.5f, IosTextStyle.Caption2), FontWeight.SemiBold),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            softWrap = false,
        )
    }
}

/** The narrowest a pill beside its carrier is drawn at, at the smallest text sizes ([badgeLeast]). */
internal val SHOP_BADGE_LEAST = 34.dp

/**
 * The least room a pill takes beside what goes before it: its whole name where that is short, else room for a few
 * letters and the ellipsis, [heights] times its height, which grows with the text, and [SHOP_BADGE_LEAST] at least.
 * With less, it goes on a line of its own rather than show an ellipsis alone.
 */
internal fun Density.badgeLeast(badge: Measurable, heights: Float = 2.5f): Int {
    val few = maxOf(SHOP_BADGE_LEAST.roundToPx(), (badge.minIntrinsicHeight(Constraints.Infinity) * heights).roundToInt())
    return minOf(badge.maxIntrinsicWidth(Constraints.Infinity), few)
}

/**
 * The heights an archived row gives [badgeLeast]: a line of its own costs a row little, so its pill stays beside only
 * when it shows its whole name or a good part of a long one, never a short name cut to its first letters.
 */
private const val ROW_BADGE_HEIGHTS = 4f

/** The room between a pill on a line of its own and what it goes under. */
internal val SHOP_BADGE_UNDER = 6.dp

/** The room between a carrier's mark and the pill after it. */
internal val SHOP_BADGE_GAP = 8.dp

/** A parcel card's pill naming its shop ([ShopBadge]). */
const val CARD_SHOP_BADGE = "deliveries.card.shopBadge"

/** The pill under the carrier on a parcel's page, or on a link's ([ShopBadge]). */
const val PAGE_SHOP_BADGE = "parcelPage.shopBadge"

/**
 * [content] at its own width, and the [badge] naming the parcel's shop 8 points after it, centred on it, in the room it
 * leaves; [content] keeps its room, and with less than a row's least ([ROW_BADGE_HEIGHTS]) the pill goes under it,
 * 4 points down.
 */
@Composable
internal fun WithShopBadge(badge: (@Composable () -> Unit)?, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Layout(contents = listOf<@Composable () -> Unit>(content, badge ?: {}), modifier = modifier) { (contents, badges), constraints ->
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val placed = contents.map { it.measure(loose) }
        val width = placed.maxOfOrNull { it.width } ?: 0
        val height = placed.maxOfOrNull { it.height } ?: 0
        val start = width + SHOP_BADGE_GAP.roundToPx()
        val room = constraints.maxWidth - start
        val badge = badges.firstOrNull()
        val beside = badge != null && room >= badgeLeast(badge, ROW_BADGE_HEIGHTS)
        val badgePlaced = badge?.measure(loose.copy(maxWidth = if (beside) room else constraints.maxWidth))
        val under = 4.dp.roundToPx()
        val total = if (badgePlaced == null || beside) height else height + under + badgePlaced.height
        layout(constraints.maxWidth, total) {
            placed.forEach { it.place(0, 0) }
            if (badgePlaced != null) {
                if (beside) badgePlaced.place(start, (height - badgePlaced.height) / 2) else badgePlaced.place(0, height + under)
            }
        }
    }
}

/** Counts a card or an archived row showing [id]'s pill (`shop-badge-shown`), by [shop], once for each parcel while the app runs. */
internal fun countBadgeShown(source: DeliveriesSource, id: UUID, shop: String) {
    if (ShopShown.take(ShopShown.BADGE_SHOWN, id)) source.action(ShopShown.BADGE_SHOWN, reason = shop)
}
