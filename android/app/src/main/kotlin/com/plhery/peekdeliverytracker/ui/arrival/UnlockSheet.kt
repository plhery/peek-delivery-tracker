package com.plhery.peekdeliverytracker.ui.arrival

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.LittleWords
import com.plhery.peekdeliverytracker.core.SessionStore
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.deliveries.plainDisabled
import com.plhery.peekdeliverytracker.ui.ground
import com.plhery.peekdeliverytracker.ui.sheet.KeyboardScrollColumn
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetMenus
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
import com.plhery.peekdeliverytracker.ui.sheet.SheetDetent
import com.plhery.peekdeliverytracker.ui.sheet.sheetBottomInset
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import kotlinx.coroutines.CoroutineScope

/**
 * What a guest asked for that an account unlocks (the iPhone's `UnlockReason`): the line the sheet says it with, before
 * the parcels coming along, and the title over it.
 */
enum class UnlockReason(val key: String?) {
    /** Signing in itself, from Settings, the list's account row or a link kept for later: only the parcels coming along. */
    Account(null),

    /** Several numbers in one text, from Add: "unlock.several". */
    Several("unlock.several"),

    /** No lookups left for today, from Add: "unlock.daily". */
    Daily("unlock.daily"),

    /** Friends compare passports between accounts, from the friends tab or the demo's invitation: "unlock.friends". */
    Friends("unlock.friends"),

    /** The delivery email goes to the address an account signs in with, from the Notifications page: "unlock.email". */
    Email("unlock.email"),
    ;

    /** "Sign in" where signing in is itself the ask, else "Sign in to unlock this". */
    val title: String get() = if (key == null) "arrival.signInTitle" else "unlock.title"
}

/** Where the sheet may show: nobody is signed in, a guest's list or the demo under it. */
internal val AuthenticationState.unlockable: Boolean
    get() = this == AuthenticationState.Welcome || this == AuthenticationState.Demo

/**
 * The unlock sheet asked for over the window ([UnlockSheetHost]): one for the process ([process]), so a window made
 * again keeps it up, as does one that comes back after Android ended the app. What the guest was doing stays under it as it was (Add and what it holds, Settings, a link's sheet,
 * the friends tab), so closing it goes back there and signing in carries on there.
 */
@Stable
class UnlockRequests {
    /** Why the sheet is up, while it is. */
    var reason by mutableStateOf<UnlockReason?>(null)
        private set

    /** A sign-in under way in the sheet, which holds it up until it ends. */
    internal var working by mutableStateOf(false)

    fun ask(reason: UnlockReason) {
        this.reason = reason
    }

    fun close() {
        if (!working) reason = null
    }

    /** Signed in, or nobody to sign in any more: the sheet goes, whatever runs. */
    internal fun end() {
        working = false
        reason = null
    }

    companion object {
        /** This process's unlock sheet, for every window it makes and the link's sheet, as its pages' work is. */
        val process = UnlockRequests()
    }
}

/**
 * "Sign in to unlock this" (the iPhone's `UnlockSheet`, the guest design's one sheet per platform): what a guest can't
 * do without an account, asked over the screen where they wanted it rather than on the sign-in screen, which would
 * leave their list. It shows while nobody is signed in ([unlockable]: a guest's list, or the demo's invitation) and
 * signs in with [session], which leaves the guest's list, the widget and the Next delivery shortcut as they are until it
 * succeeds. Once someone is signed in it goes and the screen under it carries on (Add with its text, Settings, a link's
 * sheet, the friends tab). A drag, the dim, the back, its ✕ and "Not now" close it, but not while a sign-in runs. It is
 * the iPhone's `.sheet`: the whole height on a phone, with no grabber, and a form in a regular window (`formOnPad()`).
 */
@Composable
internal fun UnlockSheetHost(requests: UnlockRequests, state: AuthenticationState, session: SessionStore, work: CoroutineScope) {
    // Kept with the window too: a guest reading the code's email comes back to the sheet, the code's field in it, though
    // Android ended the app meanwhile.
    var kept by rememberSaveable { mutableStateOf<UnlockReason?>(null) }
    remember(requests) { requests.also { if (it.reason == null) kept?.let(it::ask) } }
    val reason = requests.reason
    SideEffect { kept = reason }
    LaunchedEffect(requests, reason != null, state) {
        if (reason != null && state != AuthenticationState.Loading && !state.unlockable) requests.end()
    }
    var shown by remember { mutableStateOf(reason) }
    if (reason != null) shown = reason
    Sheet(
        visible = reason != null && state.unlockable,
        onDismiss = requests::close,
        paneTitle = localized((shown ?: UnlockReason.Several).title), id = "unlock",
        detents = listOf(SheetDetent.Large),
        onClosed = { shown = null },
        dismissible = !requests.working,
        grabber = false,
    ) {
        shown?.let { UnlockSheet(it, session, work, requests) }
    }
}

/**
 * The sheet, the iPhone's `SignInView` with its `unlock`: on the page's background, a column 520 wide at most, 24 in
 * from the sides and 20 from the top and the foot, centred; the ✕ on a glass circle 42 across ("common.close") and the
 * language menu across its top, 12 over the sign-in's card ([SignInCard]), whose title is the reason's and whose line
 * is the reason's and "unlock.comes" in one sentence, as the iPhone writes them ("unlock.comes" alone for
 * [UnlockReason.Account]); then, 12 under the card, "Not now" in medium subheadline secondary, at least 44 high
 * (`TactileButtonStyle`), which closes it. The ✕ and "Not now" are dimmed while a sign-in runs.
 */
@Composable
private fun UnlockSheet(reason: UnlockReason, session: SessionStore, work: CoroutineScope, requests: UnlockRequests) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val flow = rememberSignInFlow(session, work)
    val working = flow.working
    SideEffect { requests.working = working }
    val line = LittleWords.sentences(reason.key?.let { localized(it) }, localized("unlock.comes"))
    val bottom = sheetBottomInset()
    KeyboardScrollColumn(Modifier.fillMaxSize().ground(colors.background), bottom = bottom, dismissesKeyboard = true) {
        Column(
            Modifier
                .testTag(UNLOCK_SHEET)
                .fillMaxWidth()
                .wrapContentWidth()
                .widthIn(max = SIGN_IN_COLUMN)
                .padding(start = UNLOCK_SIDE, top = UNLOCK_EDGE, end = UNLOCK_SIDE, bottom = UNLOCK_EDGE + bottom),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Row(Modifier.fillMaxWidth().padding(bottom = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                SignInBack(requests::close, close = true, enabled = !working, tag = UNLOCK_CLOSE)
                Spacer(Modifier.weight(1f))
                LocalSheetMenus.current?.let { LanguageMenu(it) }
            }
            SignInCard(flow, localized(reason.title), line, Modifier.testTag(UNLOCK_CARD), Modifier.testTag(UNLOCK_WHAT))
            Text(
                localized("unlock.later"),
                Modifier
                    .padding(top = 12.dp)
                    .heightIn(min = 44.dp)
                    .testTag(UNLOCK_LATER)
                    .button(interactionSource = null, indication = PressStyle.Tactile, enabled = !working, role = Role.Button, onClick = requests::close)
                    .plainDisabled(!working)
                    .wrapContentHeight(Alignment.CenterVertically),
                color = colors.secondaryText,
                textAlign = TextAlign.Center,
                style = type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines(),
            )
        }
    }
}

private val UNLOCK_SIDE = 24.dp
private val UNLOCK_EDGE = 20.dp

// Test tags, which stay out of the copy's "unlock." keys.
internal const val UNLOCK_SHEET = "unlockSheet"
internal const val UNLOCK_CLOSE = "$UNLOCK_SHEET.close"
internal const val UNLOCK_WHAT = "$UNLOCK_SHEET.what"
internal const val UNLOCK_CARD = "$UNLOCK_SHEET.card"
internal const val UNLOCK_LATER = "$UNLOCK_SHEET.later"
