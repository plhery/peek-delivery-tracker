package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.offeredSites
import com.plhery.peekdeliverytracker.core.shopOwner
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.stroke
import com.plhery.peekdeliverytracker.ui.settings.PAGE_ASSISTANTS
import com.plhery.peekdeliverytracker.ui.settings.PAGE_INBOX
import com.plhery.peekdeliverytracker.ui.settings.PAGE_SHOP_IMPORT
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.util.UUID
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch

/**
 * Add's other ways (docs/ARCHITECTURE.md's "Add's other ways"): what Peek can add by itself, each opening the Settings
 * page its row there opens ([page]), counted by [reason]. Emails and ChatGPT need an account ([needsAccount]).
 */
internal enum class AddWay(val reason: String, val key: String, val symbol: String, val tag: String, val page: String, val needsAccount: Boolean) {
    Shops("shops", "add.ways.shops", "storefront", ADD_WAYS_SHOPS, PAGE_SHOP_IMPORT, needsAccount = false),
    Emails("emails", "add.ways.emails", "envelope", ADD_WAYS_EMAILS, PAGE_INBOX, needsAccount = true),
    ChatGpt("chatgpt", "add.ways.chatgpt", "bubble.left", ADD_WAYS_CHATGPT, PAGE_ASSISTANTS, needsAccount = true),
}

/**
 * The ways Add offers for [session], each where Settings shows its row: Shops where Import from shops offers a shop to
 * the account or this phone's guest, read as Add opens as Settings reads it; Emails and ChatGPT for an account unless
 * the server answered 404 for it, read as Settings reads them while no answer is known, and shown only once that read
 * has ended, so that a server not set up for them shows no chip it takes back. A guest's server says nothing of those
 * two, so a guest has them both, and signs in first. None in the demo.
 */
@Composable
internal fun addWays(source: DeliveriesSource, session: AuthenticationState): List<AddWay> {
    if (source.isDemo) return emptyList()
    val account = (session as? AuthenticationState.SignedIn)?.user?.id
    val guest = session == AuthenticationState.Welcome
    val shopOwner = remember(session) { session.shopOwner { source.shopGuest } }
    val shopOffer by source.shopImport.offerFlow.collectAsState()
    val inboxOffer by source.addByEmail.offerFlow.collectAsState()
    val inboxUnavailable by source.addByEmail.unavailableFlow.collectAsState()
    val assistantsOffer by source.assistants.offerFlow.collectAsState()
    val assistantsUnavailable by source.assistants.unavailableFlow.collectAsState()
    // The account whose reads ended in this Add, whatever they brought.
    var asked by remember { mutableStateOf<UUID?>(null) }
    LaunchedEffect(shopOwner) { shopOwner?.let { source.shopImport.read(it) } }
    LaunchedEffect(account) {
        val reader = account ?: return@LaunchedEffect
        coroutineScope {
            val assistants = source.assistants
            if (assistants.offer(reader) == null && assistants.unavailableFlow.value != reader) launch { assistants.read(reader) }
            val inbox = source.addByEmail
            if (inbox.offer(reader) == null && inbox.unavailableFlow.value != reader) launch { inbox.read(reader) }
        }
        asked = reader
    }
    val shops = shopOwner != null && shopOffer?.takeIf { it.account == shopOwner }?.value?.shops.orEmpty().any { it.offeredSites.isNotEmpty() }
    val emails = guest || account != null && inboxUnavailable != account && (inboxOffer?.account == account || asked == account)
    val chatGpt = guest || account != null && assistantsUnavailable != account && (assistantsOffer?.account == account || asked == account)
    return buildList {
        if (shops) add(AddWay.Shops)
        if (emails) add(AddWay.Emails)
        if (chatGpt) add(AddWay.ChatGpt)
    }
}

/**
 * Under Add's button, with it above the keyboard: "or let Peek add them" in footnote, in the secondary grey, centred,
 * over the [ways] as small chips, each its symbol and its word in subheadline in the ink on Add's raised ground in a
 * capsule ringed as its fields are, 8 apart and centred, going on to another line where they don't fit on one. Each
 * takes taps 44 high and is read by TalkBack as one button; off and dimmed while Add saves ([enabled]).
 */
@Composable
internal fun AddWaysRow(ways: List<AddWay>, enabled: Boolean, open: (AddWay) -> Unit, modifier: Modifier = Modifier) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(modifier.fillMaxWidth().testTag(ADD_WAYS), horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            localized("add.ways.title"), Modifier.padding(horizontal = 20.dp).testTag(ADD_WAYS_TITLE),
            color = colors.secondaryText, style = type.footnote.sfLines(), textAlign = TextAlign.Center,
        )
        FlowRow(
            Modifier.fillMaxWidth().padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
        ) {
            for (way in ways) AddWayChip(way, enabled) { open(way) }
        }
    }
}

@Composable
private fun AddWayChip(way: AddWay, enabled: Boolean, onClick: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val words = type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines()
    Box(
        Modifier
            .testTag(way.tag)
            .button(interactionSource = null, indication = PressStyle.Tactile, enabled = enabled, role = Role.Button, onClick = onClick)
            .semantics(mergeDescendants = true) {}
            .heightIn(min = 44.dp)
            .plainDisabled(enabled),
        contentAlignment = Alignment.Center,
    ) {
        Row(
            Modifier
                .background(colors.raised, CapsuleShape)
                .stroke(1.dp, colors.sheetLine(0.3f), CapsuleShape)
                .padding(horizontal = 14.dp, vertical = 7.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            PeekSymbol(way.symbol, font = type.style(IosTextStyle.Subheadline), tint = colors.ink)
            Text(localized(way.key), color = colors.ink, style = words, maxLines = 1)
        }
    }
}

internal const val ADD_WAYS = "addParcel.ways"
internal const val ADD_WAYS_TITLE = "addParcel.ways.title"
internal const val ADD_WAYS_SHOPS = "addParcel.ways.shops"
internal const val ADD_WAYS_EMAILS = "addParcel.ways.emails"
internal const val ADD_WAYS_CHATGPT = "addParcel.ways.chatgpt"
