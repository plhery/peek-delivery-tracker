package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierStatusPages
import com.plhery.peekdeliverytracker.core.ParcelTrackingLink
import com.plhery.peekdeliverytracker.core.ParcelTrackingNumber
import com.plhery.peekdeliverytracker.core.activeTrackingCarrier
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.trackingNumberLabel
import com.plhery.peekdeliverytracker.core.trackingNumbers
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.FontDesign
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.guidePages
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.util.UUID

/**
 * `shipmentIdentity` (B-S06): the parcel's numbers, each but an empty one (a number the link of someone else's parcel
 * hides). What a number is in caption2 (`trackingNumberLabel`), 4 above it in monospaced caption as its carrier writes
 * it (`CarrierCatalog.format`), which a long press selects (B-G04); at the line's end its copy, a 14-point copy symbol
 * in the secondary grey in 44 square, a check while its row says it copied the number (`copied`). TalkBack hears the
 * copy as "Copy tracking number" or "Copied", and which number it copies where there are several, after what the
 * number is and the number, as VoiceOver reads them in the order they are written. A copy calls `onCopy`, which puts
 * the number on the clipboard (B-H03).
 *
 * Under each number its carrier's own pages, and after the numbers the pages that are none of theirs
 * (`ParcelTrackingLink.byNumber`, [CarrierLinks]), in `tint`. Last, where the parcel's carrier has one, what its
 * statuses mean ([StatusesLink]), as the web's number section ends: not without a number or a page above it.
 *
 * What a number is is in the secondary grey (`Brand.secondaryText`). `padded` is the page's look: 2 in from the sides
 * and, at the accessibility sizes, the number taking the line with its copy under it, saying what it does in footnote,
 * 44 tall. A link's sheet (`SharedParcelNumber`, not padded) has none of it: its numbers reach its sides, and its copy
 * stays at the line's end at every size.
 */
@Composable
internal fun ShipmentNumbers(
    parcel: Parcel,
    links: List<ParcelTrackingLink>,
    tint: Color,
    copied: String?,
    onCopy: (ParcelTrackingNumber) -> Unit,
    onLink: (ParcelTrackingLink) -> Unit,
    modifier: Modifier = Modifier,
    padded: Boolean = true,
    statuses: CarrierStatusesLink? = null,
) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    // Only the page lays the copy under the number at the accessibility sizes (`AnyLayout`); a sheet's keeps its row.
    val large = padded && PeekTheme.dynamicTypeSize.isAccessibilitySize
    val numbers = parcel.trackingNumbers.filter { it.number.isNotEmpty() }
    val pages = ParcelTrackingLink.byNumber(links, numbers)
    Column(if (padded) modifier.padding(horizontal = 2.dp) else modifier) {
        numbers.forEachIndexed { index, entry ->
            key(entry.number) {
                val label = parcel.trackingNumberLabel(entry, localizer)
                val copy = { onCopy(entry) }
                val says = copied == entry.number
                val copyLabel = localizer.text(if (says) "detail.copied" else "detail.copyTracking") + if (numbers.size > 1) " — $label" else ""
                val number = @Composable { numberModifier: Modifier ->
                    Column(numberModifier.semantics { isTraversalGroup = true }, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(label, color = colors.secondaryText, style = type.caption2.sfLines())
                        SelectionContainer {
                            Text(
                                CarrierCatalog.format(entry.number, entry.carrier),
                                Modifier.testTag(PAGE_NUMBER),
                                color = colors.label,
                                style = type.style(IosTextStyle.Caption, design = FontDesign.Monospaced).sfLines(),
                            )
                        }
                    }
                }
                if (large) {
                    Column {
                        number(Modifier)
                        CopyButton(copyLabel, copy) {
                            // Under the number, the button says what it does.
                            Row(
                                Modifier.heightIn(min = COPY_SIDE),
                                horizontalArrangement = Arrangement.spacedBy(LABEL_SPACING),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                PeekSymbol(if (says) "checkmark" else "doc.on.doc", font = type.footnote, tint = colors.secondaryText)
                                Text(
                                    localizer.text(if (says) "detail.copied" else "detail.copyTracking"),
                                    color = colors.secondaryText,
                                    style = type.footnote.sfLines(),
                                )
                            }
                        }
                    }
                } else {
                    // 8 either side of the spacer that pushes the copy to the line's end.
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        number(Modifier.weight(1f))
                        Spacer(Modifier.width(16.dp))
                        CopyButton(copyLabel, copy) {
                            Box(Modifier.size(COPY_SIDE), contentAlignment = Alignment.Center) {
                                PeekSymbol(if (says) "checkmark" else "doc.on.doc", font = type.fixed(14f), tint = colors.secondaryText)
                            }
                        }
                    }
                }
                CarrierLinks(pages.own[index], own = true, tint, onLink, padded)
            }
        }
        CarrierLinks(pages.loose, own = false, tint, onLink, padded)
        if (statuses != null && (numbers.isNotEmpty() || links.isNotEmpty())) StatusesLink(statuses, tint, padded)
    }
}

/**
 * What a parcel's carrier's statuses mean, on its page on the site ([CarrierStatusPages]): the carrier's name for the
 * words, the address, the parcel it shows for, what its showing counts and what a tap does before the browser opens it.
 */
internal class CarrierStatusesLink(val carrier: String, val url: String, val parcel: UUID, val onShown: () -> Unit, val onOpen: () -> Unit)

/**
 * [CarrierStatusesLink] for the carrier [parcel] is followed on (`activeTrackingCarrier`, the web's
 * `activeTrackingCarrierId`) on the site at [baseUrl], in the app's language: only where the server serves the
 * carriers' pages ([guidePages]) and that carrier's page in the language explains its statuses. It is counted through
 * [count] as shown (`parcel-carrier-statuses-shown`) and as followed (`parcel-carrier-statuses`).
 */
@Composable
internal fun carrierStatusesLink(parcel: Parcel, baseUrl: String, count: (String) -> Unit): CarrierStatusesLink? {
    val served = guidePages()
    val language = LocalLanguage.current
    val identities = LocalCarrierIdentities.current
    if (!served || identities == null) return null
    val carrier = parcel.activeTrackingCarrier
    val url = CarrierStatusPages.shared.url(carrier, baseUrl, language) ?: return null
    return CarrierStatusesLink(
        identities.displayName(carrier, language), url, parcel.id,
        onShown = { count("parcel-carrier-statuses-shown") },
        onOpen = { count("parcel-carrier-statuses") },
    )
}

/**
 * The web's "What {carrier}'s statuses mean" under the carriers' pages (`detail.carrierStatuses`), as one of
 * [CarrierLinks]: caption in `tint` with its arrow, 44 tall at least, 10 above and below where `padded`. It counts as
 * shown once for its parcel (`onShown`); a tap counts it (`onOpen`), then opens the status section in the browser.
 * TalkBack hears the words alone, as a button.
 */
@Composable
internal fun StatusesLink(link: CarrierStatusesLink, tint: Color, padded: Boolean = true) {
    val type = PeekTheme.type
    val uriHandler = LocalUriHandler.current
    LaunchedEffect(link.parcel, link.url) { link.onShown() }
    Row(
        Modifier
            .heightIn(min = LINK_HEIGHT)
            .testTag(PAGE_CARRIER_STATUSES)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button) {
                link.onOpen()
                try {
                    uriHandler.openUri(link.url)
                } catch (_: IllegalArgumentException) {
                    // Where no app opens web pages: nothing, as with the carriers' pages.
                }
            }
            .padding(vertical = if (padded) 10.dp else 0.dp),
        horizontalArrangement = Arrangement.spacedBy(LABEL_SPACING),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            LocalLocalizer.current.text("detail.carrierStatuses", mapOf("carrier" to link.carrier)),
            Modifier.weight(1f, fill = false),
            color = tint,
            style = type.caption.sfLines(),
        )
        PeekSymbol("arrow.up.right", font = type.fixed(10f), tint = tint)
    }
}

/** A number's copy, a plain button that TalkBack hears by `label` alone, as the iPhone's dims while pressed. */
@Composable
private fun CopyButton(label: String, action: () -> Unit, content: @Composable () -> Unit) {
    Box(
        Modifier
            .testTag(PAGE_COPY_NUMBER)
            .clearAndSetSemantics {
                contentDescription = label
                role = Role.Button
                onClick {
                    action()
                    true
                }
            }
            .button(interactionSource = null, indication = PlainPress, onClick = action),
    ) {
        content()
    }
}

/**
 * `carrierLinks` (B-S07, B-G05, B-L05): the carriers' own pages, each "Open the {carrier} website" and a 10-point
 * arrow 6 after it, in caption in `tint`, 44 tall at least, and where `padded` (the page's, not a link sheet's) 10
 * above and below, so that words on two lines make it taller. Under its own number a page needs
 * no more words; another, but the one the parcel is followed on, says at the line's end in caption2, the tint at half, what
 * it is to the parcel: not ready yet, or an earlier journey. A tap calls `onLink`, then opens the page in the browser,
 * as the iPhone's opens Safari. TalkBack hears the words alone: the arrow says nothing, as the sheet's
 * `.accessibilityHidden(true)` arrow.
 */
@Composable
internal fun CarrierLinks(links: List<ParcelTrackingLink>, own: Boolean, tint: Color, onLink: (ParcelTrackingLink) -> Unit, padded: Boolean = true) {
    val localizer = LocalLocalizer.current
    val type = PeekTheme.type
    val uriHandler = LocalUriHandler.current
    for (link in links) {
        key(link.id) {
            val role = if (own || link.role == ParcelTrackingLink.Role.Active) {
                null
            } else {
                localizer.text(if (link.role == ParcelTrackingLink.Role.Waiting) "detail.sourceWaiting" else "detail.sourceHistory")
            }
            Row(
                Modifier
                    .then(if (role == null) Modifier else Modifier.fillMaxWidth())
                    .heightIn(min = LINK_HEIGHT)
                    .testTag(PAGE_CARRIER_LINK)
                    // A button to TalkBack, as the quiet note's help: Compose's link role is a text's, which would
                    // take only the words.
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button) {
                        onLink(link)
                        try {
                            uriHandler.openUri(link.url)
                        } catch (_: IllegalArgumentException) {
                            // Where no app opens web pages, as Compose's handler says: nothing, as with the iPhone's link.
                        }
                    }
                    .padding(vertical = if (padded) 10.dp else 0.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    if (role == null) Modifier else Modifier.weight(1f),
                    horizontalArrangement = Arrangement.spacedBy(LABEL_SPACING),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        localizer.text("detail.carrierWebsite", mapOf("carrier" to link.name)),
                        Modifier.weight(1f, fill = false),
                        color = tint,
                        style = type.caption.sfLines(),
                    )
                    PeekSymbol("arrow.up.right", Modifier.testTag(PAGE_CARRIER_ARROW), font = type.fixed(10f), tint = tint)
                }
                if (role != null) {
                    // 6 either side of the spacer, at least 4 long.
                    Spacer(Modifier.width(16.dp))
                    Text(role, color = PeekTheme.colors.secondaryText, style = type.caption2.sfLines())
                }
            }
        }
    }
}

private val COPY_SIDE = 44.dp
private val LINK_HEIGHT = 44.dp
private val LABEL_SPACING = 6.dp

/** The test tags of the page's numbers, their copies and the carriers' pages, and of a page's arrow. */
const val PAGE_IDENTITY = "parcelPage.identity"
const val PAGE_NUMBER = "parcelPage.number"
const val PAGE_COPY_NUMBER = "parcelPage.copyNumber"
const val PAGE_CARRIER_LINK = "parcelPage.carrierLink"
const val PAGE_CARRIER_ARROW = "parcelPage.carrierArrow"
const val PAGE_CARRIER_STATUSES = "parcelPage.carrierStatuses"
