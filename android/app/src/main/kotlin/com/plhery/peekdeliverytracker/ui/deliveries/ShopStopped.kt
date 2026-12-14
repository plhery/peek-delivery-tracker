package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ShopPause
import com.plhery.peekdeliverytracker.core.buttonKey
import com.plhery.peekdeliverytracker.core.shopOwner
import com.plhery.peekdeliverytracker.core.shopStopped
import com.plhery.peekdeliverytracker.core.stoppedKey
import com.plhery.peekdeliverytracker.core.stoppedShopName
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.draw.NoticeBanner
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.util.UUID

// A parcel only the phone follows from its shop, whose site the phone stopped reading (signed out, a check, or
// disconnected: `Parcel.shopStopped`), as the web's and the iPhone's cards and pages say it: "Updates stopped" after
// its card's shop line, and on its page why, with the way back that Settings' Import from shops offers for the site.

/**
 * What a card says under its name of the shop: its shop line ("From Amazon", [shopLine]) and, for a parcel whose updates
 * stopped, "Updates stopped" after it ([stopped]) in the warning tint, or in its place where the card has no shop line.
 */
@Composable
internal fun CardShopLine(shopLine: String?, stopped: String?) {
    if (shopLine == null && stopped == null) return
    val colors = PeekTheme.colors
    val text = buildAnnotatedString {
        if (shopLine != null) append(shopLine)
        if (stopped != null) {
            if (shopLine != null) append(" · ")
            withStyle(SpanStyle(color = colors.warning, fontWeight = FontWeight.Medium)) { append(stopped) }
        }
    }
    Text(text, Modifier.testTag(CARD_SHOP_LINE), color = colors.secondaryText, style = PeekTheme.type.caption.sfLines())
}

/** What TalkBack reads of [CardShopLine]: the shop line, then "Updates stopped"; none where the card shows neither. */
internal fun cardShopWords(shopLine: String?, stopped: String?): String? = listOfNotNull(shopLine, stopped).joinToString(" · ").ifEmpty { null }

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
    val session by source.session.collectAsState()
    val owner = remember(session) { session.shopOwner { source.shopGuest } }
    val stored by source.shopImport.offerFlow.collectAsState()
    // Settings reads the offer as it opens; a page opened first asks too (with the rules kept, so mostly a 304).
    LaunchedEffect(owner) { owner?.let { source.shopImport.read(it) } }
    val offered = owner != null && stored?.takeIf { it.account == owner }?.value?.shops.orEmpty().any { rules -> rules.sites.any { it.site == site } }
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

/** The page's notice that the parcel's updates stopped. */
const val PAGE_SHOP_STOPPED = "parcelPage.shopStopped"
