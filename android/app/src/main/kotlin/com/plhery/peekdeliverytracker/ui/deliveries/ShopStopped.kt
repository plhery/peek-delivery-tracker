package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.ShopStoppedBanner
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ShopPause
import com.plhery.peekdeliverytracker.core.buttonKey
import com.plhery.peekdeliverytracker.core.shopOwner
import com.plhery.peekdeliverytracker.core.shopStopped
import com.plhery.peekdeliverytracker.core.stoppedKey
import com.plhery.peekdeliverytracker.core.stoppedShopName
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.NoticeBanner
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.Radii
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.util.UUID

// A parcel only the phone follows from its shop, whose site the phone stopped reading (signed out, a check, or
// disconnected: `Parcel.shopStopped`), as the web's and the iPhone's cards and pages say it: "Updates stopped" after
// its card's name, on its page why, with the way back that Settings' Import from shops offers for the site, and above the
// list's cards one banner for each site and reason.

/**
 * "Updates stopped" under a card's name, in the warning tint, for a parcel whose updates stopped ([stopped]); nothing
 * for another. The shop itself is named by the pill beside the carrier ([ShopBadge]).
 */
@Composable
internal fun CardShopLine(stopped: String?) {
    if (stopped == null) return
    val colors = PeekTheme.colors
    val text = buildAnnotatedString { withStyle(SpanStyle(color = colors.warning, fontWeight = FontWeight.Medium)) { append(stopped) } }
    Text(text, Modifier.testTag(CARD_SHOP_LINE), color = colors.secondaryText, style = PeekTheme.type.caption.sfLines())
}

/**
 * What TalkBack reads of a card's shop: where it came from ("From Amazon", [fromShop]), then "Updates stopped"; none
 * where the card shows neither.
 */
internal fun cardShopWords(fromShop: String?, stopped: String?): String? = listOfNotNull(fromShop, stopped).joinToString(" · ").ifEmpty { null }

/** "Updates stopped" for a card whose parcel's updates stopped ([shopStopped]); none for another. */
internal fun Localizer.cardStopped(parcel: Parcel): String? = parcel.shopStopped?.let { text("parcel.shopStopped") }

/** Counts [id]'s "Updates stopped" shown at [spot] (a card or the page), once for each parcel and spot while the app runs. */
internal fun countStoppedShown(source: DeliveriesSource, id: UUID, stopped: ShopPause, spot: String) {
    if (ShopShown.take("${ShopShown.STOPPED_SHOWN}.$spot", id)) source.action(ShopShown.STOPPED_SHOWN, reason = stopped.rawValue, spot = spot)
}

/**
 * Over the page's paper, for a parcel whose updates stopped ([shopStopped]), the warning notice: "Updates from Amazon
 * stopped", why (signed out of the site, its check, or disconnected), and the way back as Import from shops names it
 * (Sign in, Confirm it's you, Connect), which opens Settings on it and begins it there ([DeliveriesState.shopSignIn]).
 * The button shows where Import from shops offers the site to whoever uses the app, an account or this phone's guest,
 * which the notice asks the server as Settings does.
 * Counted shown once for each parcel while the app runs, and its button pressed, each with why.
 */
@Composable
internal fun ShopStoppedNotice(state: DeliveriesState, parcel: Parcel) {
    val stopped = parcel.shopStopped ?: return
    val site = parcel.shop?.site ?: return
    val source = state.source
    val localizer = LocalLocalizer.current
    LaunchedEffect(parcel.id, stopped) { countStoppedShown(source, parcel.id, stopped, ShopShown.STOPPED_PAGE) }
    // Settings reads the offer as it opens; a page opened first asks too.
    val offered = rememberSiteOffered(source)(site)
    NoticeBanner(
        symbol = "exclamationmark.triangle",
        title = localizer.text("parcel.shopStopped.title", mapOf("shop" to parcel.stoppedShopName)),
        message = localizer.text(stopped.stoppedKey, mapOf("site" to site)),
        modifier = Modifier.testTag(PAGE_SHOP_STOPPED),
        tint = PeekTheme.colors.warning,
        actionTitle = localizer.text(stopped.buttonKey).takeIf { offered },
        action = {
            source.action(ShopShown.STOPPED_OPEN, reason = stopped.rawValue, spot = ShopShown.STOPPED_PAGE)
            state.shopSignIn(site, checking = stopped == ShopPause.Check)
        },
    )
}

/**
 * Whether Import from shops offers [site] to whoever uses the app, an account or this phone's guest: where it does, a
 * stopped parcel's way back shows. Asks the server for the offer as Settings does ([ask], with the rules kept, so mostly
 * a 304).
 */
@Composable
private fun rememberSiteOffered(source: DeliveriesSource, ask: Boolean = true): (String) -> Boolean {
    val session by source.session.collectAsState()
    val owner = remember(session) { session.shopOwner { source.shopGuest } }
    val stored by source.shopImport.offerFlow.collectAsState()
    LaunchedEffect(owner, ask) { if (ask) owner?.let { source.shopImport.read(it) } }
    val shops = stored?.takeIf { owner != null && it.account == owner }?.value?.shops.orEmpty()
    return { site -> shops.any { rules -> rules.sites.any { it.site == site } } }
}

/**
 * Above the parcel list's cards, for a site whose parcels' updates stopped for one reason ([banner]): on the warning's
 * soft ground with corners of 14, the triangle in semibold subheadline in the warning's ink 10 from "amazon.fr signed you
 * out." and, in semibold, "2 parcels stopped updating." in subheadline in the ink, then the way back a parcel's page
 * offers for that reason in footnote semibold in the warning's ink on a paper capsule 34 tall (Sign in, Open for the
 * check, Connect), which opens Settings on it ([DeliveriesState.shopSignIn]); none where Import from shops doesn't offer
 * the site. Counted shown once for each site and reason while the app runs, and its button pressed, each with why, at
 * the `banner` spot.
 */
@Composable
internal fun ShopStoppedBannerRow(state: DeliveriesState, banner: ShopStoppedBanner, offered: Boolean) {
    val source = state.source
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    LaunchedEffect(banner.key) {
        if (ShopShown.takeBanner(banner)) source.action(ShopShown.STOPPED_SHOWN, reason = banner.pause.rawValue, spot = ShopShown.STOPPED_BANNER)
    }
    val text = buildAnnotatedString {
        append(localizer.text(banner.titleKey, mapOf("site" to banner.site)))
        append(" ")
        withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) { append(localizer.text(ShopStoppedBanner.COUNT_KEY, mapOf("count" to banner.count))) }
    }
    Row(
        Modifier
            .fillMaxWidth()
            .testTag(listShopStoppedTag(banner))
            .background(colors.warningSoft, ContinuousRoundedShape(Radii.noticeBanner))
            .padding(start = 16.dp, top = 10.dp, end = 10.dp, bottom = 10.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        PeekSymbol(
            "exclamationmark.triangle", Modifier.clearAndSetSemantics {},
            font = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold), tint = colors.warning,
        )
        Text(
            text, Modifier.weight(1f).padding(vertical = 2.dp).semantics(mergeDescendants = true) {},
            color = colors.ink, style = type.style(IosTextStyle.Subheadline).sfLines(),
        )
        if (offered) {
            Box(
                Modifier
                    .testTag(LIST_SHOP_STOPPED_BUTTON)
                    .button(interactionSource = null, indication = PressStyle.Tactile, role = Role.Button) {
                        source.action(ShopShown.STOPPED_OPEN, reason = banner.pause.rawValue, spot = ShopShown.STOPPED_BANNER)
                        state.shopSignIn(banner.site, checking = banner.pause == ShopPause.Check)
                    }
                    .heightIn(min = 34.dp)
                    .background(colors.paper, CapsuleShape)
                    .padding(horizontal = 12.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    localizer.text(banner.buttonKey), color = colors.warning,
                    style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines(), maxLines = 1,
                )
            }
        }
    }
}

/** The list's banners' ways back: whether Import from shops offers each banner's site ([rememberSiteOffered]). */
@Composable
internal fun rememberStoppedOffered(source: DeliveriesSource, banners: List<ShopStoppedBanner>): (String) -> Boolean =
    rememberSiteOffered(source, ask = banners.isNotEmpty())

/** The page's notice that the parcel's updates stopped. */
const val PAGE_SHOP_STOPPED = "parcelPage.shopStopped"

/** A banner of the list's for a site and reason ([ShopStoppedBannerRow]), and its button. */
internal fun listShopStoppedTag(banner: ShopStoppedBanner) = "deliveries.shopStopped.${banner.site}.${banner.pause.rawValue}"
const val LIST_SHOP_STOPPED_BUTTON = "deliveries.shopStopped.button"
