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
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import java.util.UUID

/**
 * The pill naming the shop a parcel came from: beside its carrier where the room allows it ([badgeLeast]), else on a
 * line of its own under it, on a card, an archived row, a parcel's page and a link's alike.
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
            .padding(horizontal = SHOP_BADGE_PADDING, vertical = 1.dp),
        contentAlignment = Alignment.CenterStart,
    ) {
        Text(
            shop,
            color = colors.secondaryText,
            style = type.fixed(type.scaled(SHOP_BADGE_TEXT, IosTextStyle.Caption2), FontWeight.SemiBold),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            softWrap = false,
        )
    }
}

/** The pill's text size, in points at the default text size, and its room either side of the name. */
private const val SHOP_BADGE_TEXT = 10.5f
private val SHOP_BADGE_PADDING = 7.dp

/** How much of a long name a pill beside its carrier shows at least, in ems of its text: "Concept Sto…". */
private const val SHOP_BADGE_PART_EMS = 6f

/**
 * A good part of a long name: [SHOP_BADGE_PART_EMS] ems of the pill's text and its padding, about 77 points at the
 * default text size, growing with the text.
 */
@Composable
internal fun shopBadgePart(): Dp = (PeekTheme.type.scaled(SHOP_BADGE_TEXT, IosTextStyle.Caption2) * SHOP_BADGE_PART_EMS).dp + SHOP_BADGE_PADDING * 2

/**
 * The least room a pill takes beside its carrier: its whole name, or for a name wider than [part] ([shopBadgePart]) a
 * good part of it. A short name is never cut to its first letters: with less, the pill goes on a line of its own.
 */
internal fun Density.badgeLeast(badge: Measurable, part: Dp): Int = minOf(badge.maxIntrinsicWidth(Constraints.Infinity), part.roundToPx())

/** The room between a pill on a line of its own and the carrier it goes under, on a card or an archived row. */
internal val SHOP_BADGE_UNDER = 4.dp

/** The room between a carrier's mark and the pill after it. */
internal val SHOP_BADGE_GAP = 8.dp

/** A parcel card's pill naming its shop ([ShopBadge]). */
const val CARD_SHOP_BADGE = "deliveries.card.shopBadge"

/** The pill by the carrier on a parcel's page, or on a link's ([ShopBadge]). */
const val PAGE_SHOP_BADGE = "parcelPage.shopBadge"

/**
 * [content] at its own width, and the [badge] naming the parcel's shop 8 points after it, centred on it, in the room it
 * leaves; [content] keeps its room, and with less than [badgeLeast] the pill goes on a line of its own under it, 4
 * points down, as wide as its name and the line allow. A [second] line, such as the delivering carrier's mark, stands
 * [spacing] under [content], and a pill that goes under goes under it.
 */
@Composable
internal fun WithShopBadge(
    badge: (@Composable () -> Unit)?,
    modifier: Modifier = Modifier,
    second: (@Composable () -> Unit)? = null,
    spacing: Dp = SHOP_BADGE_UNDER,
    content: @Composable () -> Unit,
) {
    val part = shopBadgePart()
    Layout(contents = listOf<@Composable () -> Unit>(content, badge ?: {}, second ?: {}), modifier = modifier) { (contents, badges, seconds), constraints ->
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val placed = contents.map { it.measure(loose) }
        val width = placed.maxOfOrNull { it.width } ?: 0
        val height = placed.maxOfOrNull { it.height } ?: 0
        val below = seconds.map { it.measure(loose) }
        val secondTop = height + spacing.roundToPx()
        val lines = if (below.isEmpty()) height else secondTop + below.maxOf { it.height }
        val start = width + SHOP_BADGE_GAP.roundToPx()
        val room = constraints.maxWidth - start
        val badge = badges.firstOrNull()
        val beside = badge != null && room >= badgeLeast(badge, part)
        val badgePlaced = badge?.measure(loose.copy(maxWidth = if (beside) room else constraints.maxWidth))
        val under = lines + (if (below.isEmpty()) SHOP_BADGE_UNDER else spacing).roundToPx()
        val total = if (badgePlaced == null || beside) lines else under + badgePlaced.height
        layout(constraints.maxWidth, total) {
            placed.forEach { it.place(0, 0) }
            below.forEach { it.place(0, secondTop) }
            if (badgePlaced != null) {
                if (beside) badgePlaced.place(start, (height - badgePlaced.height) / 2) else badgePlaced.place(0, under)
            }
        }
    }
}

/** Counts a card or an archived row showing [id]'s pill (`shop-badge-shown`), by [shop], once for each parcel while the app runs. */
internal fun countBadgeShown(source: DeliveriesSource, id: UUID, shop: String) {
    if (ShopShown.take(ShopShown.BADGE_SHOWN, id)) source.action(ShopShown.BADGE_SHOWN, reason = shop)
}
