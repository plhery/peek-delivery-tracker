package com.plhery.peekdeliverytracker.ui.settings

import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.LifecycleResumeEffect
import com.plhery.peekdeliverytracker.AppContainer
import com.plhery.peekdeliverytracker.PeekApplication
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.ServerAnswer
import com.plhery.peekdeliverytracker.core.ServerCheck
import com.plhery.peekdeliverytracker.core.ServerChoice
import com.plhery.peekdeliverytracker.core.ServerSetting
import com.plhery.peekdeliverytracker.core.api.InstanceResponse
import com.plhery.peekdeliverytracker.platform.BuildSettings
import com.plhery.peekdeliverytracker.platform.PushRelay
import com.plhery.peekdeliverytracker.platform.PushRoute
import com.plhery.peekdeliverytracker.platform.Store
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.NoSuggestions
import com.plhery.peekdeliverytracker.ui.arrival.SignInPrimaryButton
import com.plhery.peekdeliverytracker.ui.deliveries.PlainPress
import com.plhery.peekdeliverytracker.ui.deliveries.REGULAR_SPINNER
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.draw.ActivityIndicator
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.PeekMark
import com.plhery.peekdeliverytracker.ui.draw.stroke
import com.plhery.peekdeliverytracker.ui.sheet.BAR_ROW
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetMenus
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
import com.plhery.peekdeliverytracker.ui.sheet.SheetDetent
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.launch
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull

/**
 * What Settings › Server asks of the app (`ServerSettingsView`): the server the stores work with, what another one
 * answers at its address, and the switch to it, which makes the stores again.
 */
@Stable
internal interface ServerChooser {
    /** The server the stores work with, as `https://host[:port]`. */
    val origin: String

    /** Whether that is the build's own server, Peek's. */
    val onPeek: Boolean

    /** The chosen server's name in its last answer; null on Peek's. */
    val chosenName: String?

    /** A switch under way, which Settings waits for. */
    val switching: Boolean

    /** What the server at `origin` offers. */
    suspend fun ask(origin: String): ServerAnswer

    /** Leaves this server and works with `choice`, null for Peek's. Throws when leaving fails, and nothing changes. */
    suspend fun switchTo(choice: ServerChoice?)

    /** Whether `origin` is Peek's server. */
    fun isPeek(origin: String): Boolean

    /** Whether a server sends this build's notifications itself, as Peek's does through Firebase. */
    fun notifies(instance: InstanceResponse): Boolean

    /** Whether crashes on this server reach Peek; null on Peek's server and in a build that reports none. */
    val crashReports: Boolean?

    fun reportCrashes(on: Boolean)

    /** Whether Peek's relay brings this server's notifications ([PushRelay]); null where it isn't offered. */
    val relay: Boolean? get() = null

    /** The relay being turned on or off, which the switch waits for. */
    val relaying: Boolean get() = false

    /** Why the relay couldn't be turned on or off. */
    val relayError: String? get() = null

    fun useRelay(on: Boolean) = Unit

    /** Whether Android keeps the app from this server, on the reader's local network, until they allow it. */
    suspend fun heldBack(): Boolean = false

    /** Whether the reader has allowed the local network since a server there was refused. */
    val localNetworkAllowed: Boolean get() = false

    /** The app's page in Android's settings, where its permissions are. */
    fun openSettings() = Unit
}

/** Settings › Server's app, in a build that offers another server; null in one that doesn't yet. */
internal val LocalServerChooser = staticCompositionLocalOf<ServerChooser?> { null }

/** The app's own: its stores' server, and [PeekApplication.switchServer] to change it. */
internal class ContainerServerChooser(private val app: PeekApplication, private val container: AppContainer) : ServerChooser {
    private val defaults = container.defaults
    override val origin: String = container.configuration.apiBaseUrl
    override val onPeek: Boolean = container.configuration.storageSuffix.isEmpty()
    override val chosenName: String? = if (onPeek) null else ServerSetting.storedChoice(defaults, BuildSettings.builtIn)?.instance?.name
    override var switching by mutableStateOf(false)
        private set

    /** A server on the reader's local network has Android's question asked first. */
    override suspend fun ask(origin: String): ServerAnswer {
        val host = origin.toHttpUrlOrNull()?.host
        val heldBack = host != null && host != ServerSetting.PEEK_HOST && container.localNetwork.ask(host)
        return ServerSetting.ask(origin, container.transport, heldBack)
    }

    override suspend fun heldBack(): Boolean = container.serverHeldBack()

    override val localNetworkAllowed: Boolean get() = container.localNetwork.granted

    override fun openSettings() = openAppSettings(app)

    override suspend fun switchTo(choice: ServerChoice?) {
        switching = true
        try {
            app.switchServer(choice)
        } finally {
            switching = false
        }
    }

    override fun isPeek(origin: String) = ServerSetting.isBuiltIn(origin, BuildSettings.builtIn)

    override fun notifies(instance: InstanceResponse) = ServerSetting.sendsAppNotifications(instance, Store.firebaseProject)

    private var crashes by mutableStateOf(defaults.bool(ServerSetting.CRASH_REPORTS_KEY))

    override val crashReports: Boolean? get() = if (Store.reportsCrashes && !onPeek) crashes else null

    override fun reportCrashes(on: Boolean) {
        defaults.set(on, forKey = ServerSetting.CRASH_REPORTS_KEY)
        crashes = on
        Store.followCrashReports(app)
    }

    override var relay: Boolean? by mutableStateOf(if (PushRelay.offered(app)) PushRelay.chosen(app) else null)
        private set

    override var relaying by mutableStateOf(false)
        private set

    override var relayError: String? by mutableStateOf(null)
        private set

    override fun useRelay(on: Boolean) {
        if (relaying || relay == null || relay == on) return
        relaying = true
        relayError = null
        container.scope.launch {
            try {
                PushRoute.useRelay(app, container, on)
                relay = on
            } catch (error: CancellationException) {
                throw error
            } catch (error: Exception) {
                relayError = container.localizer.errorMessage(error)
            } finally {
                relaying = false
            }
        }
    }
}

/**
 * Peek's relay for a server that can't notify the app itself, as iOS's PushRelayToggle: in its Server settings and in
 * Delivery updates. Turning it off may fail while the server can't be reached; it then stays on and says why.
 */
@Composable
internal fun PushRelayToggle(chooser: ServerChooser) {
    val on = chooser.relay ?: return
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    SettingsGroup {
        SettingsToggleRow(
            on, chooser::useRelay, localized("server.relay"), SERVER_RELAY, detail = localized("server.relayHint"), enabled = !chooser.relaying,
        )
    }
    chooser.relayError?.let {
        Text(
            it, Modifier.testTag(SERVER_RELAY_ERROR).semantics { liveRegion = LiveRegionMode.Polite },
            color = colors.red, style = type.subheadline.sfLines(),
        )
    }
}

/** The server in use, by name: Peek's, or the one chosen (`ServerSettingsView.name(of:)`). */
@Composable
internal fun ServerChooser.name(): String = if (onPeek) localized("server.peek") else chosenName ?: hostOf(origin).orEmpty()

/**
 * The server in use as the sign-in shows it: Peek's by name, another by its address, which its name may not tell from
 * Peek.
 */
@Composable
internal fun ServerChooser.signInName(): String = if (onPeek) name() else hostOf(origin) ?: name()

/**
 * `ServerSettingsView`, Server's sheet: the server in use on a card of its own, Peek's on its soft yellow with Peek's
 * mark and In use, another on the raised ground with Connected. On Peek's server, or once Use another server is
 * tapped, "Another server" and the address's field follow; what the address answers ([ServerCheck], once typing
 * pauses or on Go) shows under it: the intro, Checking…, why not (with Try again where it couldn't be reached, and the
 * server marked Needs an update where it runs an older Peek), or the server found with Switch to it. On another server,
 * Peek's relay, crash reports and Use another server stand under the card instead, and Use Peek's server under them
 * all. A server on the reader's local network that Android holds back says so, under the card or under the field, with
 * the way to Android's settings, and is asked again once the reader is back having allowed it.
 * Switch asks first (`server.switchTitle`, `server.switchBody`); while the switch runs nothing in the sheet takes a
 * tap, a spinner stands at the bar's trailing end, and why it failed shows under it all. TalkBack hears each answer as
 * it comes (a polite live region).
 */
@Composable
internal fun ServerSettingsPage(chooser: ServerChooser, scroll: ScrollState, onClose: () -> Unit) {
    val colors = PeekTheme.colors
    val localizer = LocalLocalizer.current
    val scope = rememberCoroutineScope()
    val check = remember(chooser) { ServerCheck(scope) { chooser.ask(it) } }
    val phase by check.phase.collectAsState()
    val address = rememberTextFieldState()
    var choosingAnother by rememberSaveable { mutableStateOf(false) }
    var confirming by remember { mutableStateOf<ServerTarget?>(null) }
    var switchError by remember { mutableStateOf<String?>(null) }
    val switching = chooser.switching
    val reduceMotion = PeekTheme.reduceMotion
    // Looked at again on each return to the window: from Android's question, or its settings.
    var heldBack by remember(chooser) { mutableStateOf(false) }
    LifecycleResumeEffect(chooser, check) {
        val look = scope.launch { heldBack = chooser.heldBack() }
        val refusal = check.phase.value as? ServerCheck.Phase.Refused
        if (refusal?.failure == ServerSetting.Failure.LocalNetwork && chooser.localNetworkAllowed) check.retry()
        onPauseOrDispose { look.cancel() }
    }
    // `.onChange(of: address)`: another address forgets the last answer and is checked once typing pauses.
    LaunchedEffect(address, check) {
        snapshotFlow { address.text.toString() }.collect { check.edit(it) }
    }
    PushedPage(
        localized("server.title"), scroll, backEnabled = !switching, onBack = onClose,
        trailing = if (!switching) null else {
            { GlassSurface(CapsuleShape, Modifier.size(BAR_ROW), backdrop = null, behind = colors.sheet) {
                ActivityIndicator(Modifier.align(Alignment.Center).testTag(SERVER_WORKING), size = REGULAR_SPINNER)
            } }
        },
        enabled = !switching,
        closes = true,
        // 20 at the sides, 8 over and 24 under, as the iPhone's sheet.
        padding = PaddingValues(start = 20.dp, top = 8.dp, end = 20.dp, bottom = 24.dp),
    ) {
        Column(
            Modifier.fillMaxWidth().then(if (reduceMotion) Modifier else Modifier.animateContentSize(Motion.snappy(0.25))),
        ) {
            CurrentServerCard(chooser, heldBack)
            if (heldBack) LocalNetworkRefused(chooser, SERVER_HELD_BACK)
            if (chooser.onPeek || choosingAnother) {
                AnotherServer(chooser, check, phase, address, Modifier.padding(top = 22.dp)) { confirming = ServerTarget(it) }
            } else {
                Column(Modifier.padding(top = 16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    // A server that can't notify the app may have Peek's relay pass its notices on.
                    PushRelayToggle(chooser)
                    chooser.crashReports?.let { on ->
                        SettingsGroup {
                            SettingsToggleRow(
                                on, chooser::reportCrashes, localized("server.crashReports"), SERVER_CRASH_REPORTS,
                                detail = localized("server.crashReportsHint"),
                            )
                        }
                    }
                    SettingsGroup {
                        SettingsButtonRow(localized("server.useAnother"), SERVER_USE_ANOTHER, { choosingAnother = true }, chevron = true)
                    }
                }
            }
            if (!chooser.onPeek) {
                PlainWideButton(localized("server.usePeek"), SERVER_USE_PEEK, Modifier.padding(top = 12.dp)) { confirming = ServerTarget(null) }
            }
            switchError?.let {
                Text(
                    it, Modifier.padding(top = 12.dp).testTag(SERVER_ERROR).semantics { liveRegion = LiveRegionMode.Polite },
                    color = colors.warning, style = PeekTheme.type.subheadline.sfLines(),
                )
            }
        }
    }
    val menus = LocalSheetMenus.current
    val target = confirming
    DisposableEffect(menus, target) {
        if (target != null) {
            val choice = target.choice
            val name = if (choice == null || chooser.isPeek(choice.origin)) localizer.text("server.peek") else choice.instance.name
            menus?.content = {
                SettingsAlert(
                    title = localizer.text("server.switchTitle", mapOf("name" to name)),
                    message = localizer.text("server.switchBody"),
                    action = localizer.text("server.switch"),
                    actionTag = SERVER_SWITCH_ACTION,
                    onCancel = { confirming = null },
                ) {
                    confirming = null
                    if (!chooser.switching) {
                        switchError = null
                        scope.launch {
                            try {
                                // The screens are made again with the new stores, this sheet with them.
                                chooser.switchTo(choice)
                            } catch (cancelled: CancellationException) {
                                throw cancelled
                            } catch (error: Exception) {
                                switchError = localizer.errorMessage(error)
                            }
                        }
                    }
                }
            }
        }
        onDispose { if (target != null) menus?.content = null }
    }
}

/**
 * The server in use: Peek's mark, or the rack's tile, 42 wide; its name in headline and its host in footnote under it
 * (ochre on Peek's yellow); its pill at the trailing end, or under the names at the accessibility sizes, and none while
 * Android keeps the app from it ([heldBack]). One element
 * for TalkBack.
 */
@Composable
private fun CurrentServerCard(chooser: ServerChooser, heldBack: Boolean) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val stacked = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val onPeek = chooser.onPeek
    val ochre = colors.resolve(ExperimentalPalette.ochre)
    val green = colors.resolve(settingsGreen)
    val shape = ContinuousRoundedShape(20.dp)
    val names: @Composable () -> Unit = {
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(chooser.name(), color = colors.ink, style = type.headline.sfLines())
            Text(
                hostOf(chooser.origin).orEmpty(), color = if (onPeek) ochre else colors.secondaryText, style = type.footnote.sfLines(),
                maxLines = if (stacked) Int.MAX_VALUE else 1, overflow = TextOverflow.Ellipsis,
            )
        }
    }
    val pill: @Composable () -> Unit = {
        if (onPeek) {
            ServerPill(localized("server.inUse"), ochre, colors.paper.copy(alpha = 0.6f))
        } else {
            ServerPill(localized("server.connected"), green, green.copy(alpha = 0.16f), dot = true)
        }
    }
    Row(
        Modifier
            .fillMaxWidth()
            .testTag(SERVER_IN_USE)
            .background(if (onPeek) colors.yellowSoft else colors.raised, shape)
            .then(if (onPeek) Modifier else Modifier.stroke(0.5.dp, colors.sheetLine(0.25f), shape))
            .padding(14.dp)
            .semantics(mergeDescendants = true) {},
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = if (stacked) Alignment.Top else Alignment.CenterVertically,
    ) {
        if (onPeek) PeekMark(42.dp) else ServerTile(42.dp)
        if (stacked) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) { names(); if (!heldBack) pill() }
        } else {
            Box(Modifier.weight(1f)) { names() }
            if (!heldBack) pill()
        }
    }
}

/** "Another server": its heading, the address's field, and what the address answered under it. */
@Composable
private fun AnotherServer(
    chooser: ServerChooser,
    check: ServerCheck,
    phase: ServerCheck.Phase,
    address: TextFieldState,
    modifier: Modifier,
    onSwitch: (ServerChoice) -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val locale = LocalLanguage.current.locale
    Column(modifier.fillMaxWidth()) {
        Text(
            localized("server.another").uppercase(locale),
            Modifier.padding(start = 2.dp, bottom = 9.dp).semantics { heading() },
            color = colors.secondaryText,
            style = type.tracking(type.style(IosTextStyle.Caption2, FontWeight.Medium), 1f).sfLines(),
        )
        AddressField(address, phase, check::submit)
        when (phase) {
            ServerCheck.Phase.Idle -> Note(localized("server.intro"))
            is ServerCheck.Phase.Checking -> Note(LocalLocalizer.current.text("server.checking", mapOf("host" to hostOf(phase.origin).orEmpty())), live = true)
            is ServerCheck.Phase.Refused -> Refused(chooser, phase, check)
            is ServerCheck.Phase.Found -> Found(chooser, phase.choice, onSwitch)
        }
    }
}

/** Why the address can't be used: Needs an update on the server's row where it runs an older Peek, the reason, and Try again where it couldn't be reached. */
@Composable
private fun Refused(chooser: ServerChooser, phase: ServerCheck.Phase.Refused, check: ServerCheck) {
    if (phase.failure == ServerSetting.Failure.LocalNetwork) return LocalNetworkRefused(chooser, SERVER_FAILURE)
    val tooOld = phase.failure == ServerSetting.Failure.TooOld
    if (tooOld) {
        ServerFoundRow(hostOf(phase.origin).orEmpty(), detail = null, badge = localized("server.olderBadge"), Modifier.padding(top = 10.dp))
    }
    FailureLine(phase.failure, SERVER_FAILURE)
    if (phase.failure == ServerSetting.Failure.Unreachable) {
        PlainWideButton(localized("common.retry"), SERVER_RETRY, Modifier.padding(top = 14.dp), filled = true, onClick = check::retry)
    }
}

/** What the reader's local network needs, and the way to Android's settings. */
@Composable
private fun LocalNetworkRefused(chooser: ServerChooser, tag: String) {
    FailureLine(ServerSetting.Failure.LocalNetwork, tag)
    PlainWideButton(
        localized("native.openSettings"), "$tag.$SERVER_OPEN_SETTINGS", Modifier.padding(top = 14.dp), filled = true, onClick = chooser::openSettings,
    )
}

@Composable
private fun FailureLine(failure: ServerSetting.Failure, tag: String) {
    val colors = PeekTheme.colors
    Row(
        Modifier
            .padding(top = 10.dp, start = 3.dp, end = 3.dp)
            .testTag(tag)
            .semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        val style = PeekTheme.type.footnote.sfLines()
        PeekSymbol(
            if (failure == ServerSetting.Failure.TooOld) "info.circle" else "exclamationmark.triangle", font = style, tint = colors.warning,
        )
        Text(localized(failure.messageKey), color = colors.warning, style = style)
    }
}

/** The server the address answered as, and Switch to it unless it is the one in use. */
@Composable
private fun Found(chooser: ServerChooser, choice: ServerChoice, onSwitch: (ServerChoice) -> Unit) {
    val colors = PeekTheme.colors
    val inUse = ServerSetting.storageSuffix(choice.origin) == ServerSetting.storageSuffix(chooser.origin)
    val peek = chooser.isPeek(choice.origin)
    val found = LocalLocalizer.current.text("server.found", mapOf("name" to choice.instance.name))
    ServerFoundRow(
        choice.instance.name, detail = hostOf(choice.origin), badge = if (inUse) localized("server.inUse") else null,
        Modifier.padding(top = 10.dp).testTag(SERVER_FOUND).semantics { liveRegion = LiveRegionMode.Polite; stateDescription = found },
        peek = peek,
    )
    if (inUse) return
    // Android's words: the notifications come through a UnifiedPush app there, or the inbox.
    if (!peek && !chooser.notifies(choice.instance)) Note(localized("server.noAlerts"), Modifier.testTag(SERVER_NO_ALERTS))
    val signsOut = localized("server.signsOut")
    Box(Modifier.padding(top = 16.dp)) {
        SignInPrimaryButton(
            LocalLocalizer.current.text("server.switchTo", mapOf("name" to if (peek) localized("server.peek") else choice.instance.name)),
            chooser.switching, enabled = !chooser.switching, tag = SERVER_SWITCH,
        ) { onSwitch(choice) }
    }
    Text(
        signsOut, Modifier.fillMaxWidth().padding(top = 10.dp), color = colors.secondaryText,
        style = PeekTheme.type.footnote.sfLines(), textAlign = TextAlign.Center,
    )
}

/** A line under the field in footnote secondary, 9 under it and 3 in; [live] where TalkBack should hear it as it comes. */
@Composable
private fun Note(text: String, modifier: Modifier = Modifier, live: Boolean = false) {
    Text(
        text,
        modifier
            .padding(top = 9.dp, start = 3.dp, end = 3.dp)
            .then(if (live) Modifier.semantics { liveRegion = LiveRegionMode.Polite } else Modifier),
        color = PeekTheme.colors.secondaryText, style = PeekTheme.type.footnote.sfLines(),
    )
}

/** A button as wide as the sheet, 44 tall at least: its words in body medium in the ink, on the control's ground where [filled]. */
@Composable
private fun PlainWideButton(title: String, tag: String, modifier: Modifier = Modifier, filled: Boolean = false, onClick: () -> Unit) {
    val colors = PeekTheme.colors
    val shape = ContinuousRoundedShape(14.dp)
    Box(
        modifier
            .fillMaxWidth()
            .heightIn(min = 44.dp)
            .testTag(tag)
            .then(if (filled) Modifier.background(colors.sheetControl, shape) else Modifier)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Text(title, color = colors.ink, style = PeekTheme.type.style(IosTextStyle.Body, FontWeight.Medium).sfLines(), textAlign = TextAlign.Center)
    }
}

/** A server's tile beside its name: the rack on the control's ground. */
@Composable
private fun ServerTile(size: Dp) {
    val colors = PeekTheme.colors
    Box(
        Modifier.size(size).background(colors.sheetControl, ContinuousRoundedShape(size * 0.3f)).clearAndSetSemantics {},
        contentAlignment = Alignment.Center,
    ) {
        PeekSymbol("server.rack", font = PeekTheme.type.fixed(size.value * 0.4f), tint = colors.ink)
    }
}

/** A word in a capsule beside the server's name: In use, Connected. */
@Composable
private fun ServerPill(text: String, foreground: Color, background: Color, dot: Boolean = false) {
    Row(
        Modifier.background(background, CapsuleShape).padding(horizontal = 9.dp, vertical = 4.dp),
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (dot) Box(Modifier.size(7.dp).background(foreground, CircleShape))
        Text(text, color = foreground, style = PeekTheme.type.style(IosTextStyle.Caption, FontWeight.SemiBold).sfLines(), maxLines = 1)
    }
}

/** The server an address answered as: its tile, its name, a line under it, and a badge when it is in use or too old. */
@Composable
private fun ServerFoundRow(name: String, detail: String?, badge: String?, modifier: Modifier = Modifier, peek: Boolean = false) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val shape = ContinuousRoundedShape(16.dp)
    Row(
        modifier
            .fillMaxWidth()
            .background(colors.raised, shape)
            .stroke(0.5.dp, colors.sheetLine(0.25f), shape)
            .padding(12.dp)
            .semantics(mergeDescendants = true) {},
        horizontalArrangement = Arrangement.spacedBy(11.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (peek) PeekMark(36.dp) else ServerTile(36.dp)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(name, color = colors.ink, style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines())
            if (detail != null) Text(detail, color = colors.secondaryText, style = type.caption.sfLines())
        }
        if (badge != null) SettingsBadge(badge)
    }
}

/**
 * Server's sheet, from Settings › Account & data and from the sign-in, with its own Close (`.cancellationAction`):
 * half the height on Peek's server at ordinary text sizes, the whole height otherwise, a page sheet where the window is
 * wide. Neither Close nor a drag closes it while a switch runs; each opening scrolls from the top and starts afresh.
 */
@Composable
internal fun ServerSheet(chooser: ServerChooser, visible: Boolean, onClose: () -> Unit, onClosed: () -> Unit = {}) {
    var openings by rememberSaveable { mutableIntStateOf(0) }
    val scroll = rememberSaveable(openings, saver = ScrollState.Saver) { ScrollState(0) }
    val half = chooser.onPeek && !PeekTheme.dynamicTypeSize.isAccessibilitySize
    Sheet(
        visible = visible, onDismiss = onClose, paneTitle = localized("server.title"), id = SERVER_PAGE,
        detents = if (half) listOf(SheetDetent.Medium, SheetDetent.Large) else listOf(SheetDetent.Large),
        onClosed = {
            openings++
            onClosed()
        },
        dismissible = !chooser.switching, page = true, lit = true,
    ) {
        key(openings) { ServerSettingsPage(chooser, scroll, onClose) }
    }
}

/**
 * The address's field (`drawnField`): `https://` in the secondary grey before what is typed, `your-server.com` while it
 * is empty, a spinner while it is checked and a green tick once it answers as a server; on the raised ground, 50 tall
 * at least, outlined in the warning colour while the address can't be used. Read by TalkBack as `server.address`; no
 * capitals, corrections or suggestions, and Go checks it now.
 */
@Composable
private fun AddressField(state: TextFieldState, phase: ServerCheck.Phase, submit: () -> Unit) {
    val colors = PeekTheme.colors
    val style = PeekTheme.type.body.sfLines()
    val label = localized("server.address")
    val refused = phase is ServerCheck.Phase.Refused && phase.failure != ServerSetting.Failure.TooOld
    val shape = ContinuousRoundedShape(14.dp)
    Row(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 50.dp)
            .background(colors.raised, shape)
            .stroke(if (refused) 1.5.dp else 0.5.dp, if (refused) colors.warning else colors.sheetLine(0.25f), shape)
            .padding(horizontal = 14.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text("https://", Modifier.clearAndSetSemantics {}, color = colors.secondaryText, style = style, maxLines = 1)
        NoSuggestions {
            BasicTextField(
                state,
                Modifier
                    .weight(1f)
                    .heightIn(min = 44.dp)
                    .testTag(SERVER_ADDRESS)
                    .semantics { contentDescription = label },
                textStyle = style.copy(color = colors.label),
                lineLimits = TextFieldLineLimits.SingleLine,
                cursorBrush = SolidColor(colors.accent),
                keyboardOptions = KeyboardOptions(
                    capitalization = KeyboardCapitalization.None, autoCorrectEnabled = false,
                    keyboardType = KeyboardType.Uri, imeAction = ImeAction.Go,
                ),
                onKeyboardAction = { submit() },
                decorator = { text ->
                    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterStart) {
                        if (state.text.isEmpty()) {
                            Text("your-server.com", Modifier.clearAndSetSemantics {}, color = colors.secondaryText, style = style, maxLines = 1)
                        }
                        text()
                    }
                },
            )
        }
        when (phase) {
            is ServerCheck.Phase.Checking -> ActivityIndicator(Modifier.clearAndSetSemantics {}, size = REGULAR_SPINNER)
            is ServerCheck.Phase.Found -> PeekSymbol("checkmark.circle", font = style, tint = colors.resolve(settingsGreen))
            else -> Unit
        }
    }
}

/** Where Switch goes: another server, or back to Peek's (null). */
private class ServerTarget(val choice: ServerChoice?)

/** The page's test tags, iOS's accessibility identifiers where it has them. */
internal const val SERVER_PAGE = "server"
internal const val SERVER_IN_USE = "$SERVER_PAGE.inUse"
internal const val SERVER_USE_PEEK = "$SERVER_PAGE.usePeek"
internal const val SERVER_ADDRESS = "$SERVER_PAGE.address"
internal const val SERVER_RETRY = "$SERVER_PAGE.retry"
internal const val SERVER_USE_ANOTHER = "$SERVER_PAGE.useAnother"
internal const val SERVER_FAILURE = "$SERVER_PAGE.failure"
internal const val SERVER_HELD_BACK = "$SERVER_PAGE.heldBack"
internal const val SERVER_OPEN_SETTINGS = "openSettings"
internal const val SERVER_FOUND = "$SERVER_PAGE.found"
internal const val SERVER_SWITCH = "$SERVER_PAGE.switch"
internal const val SERVER_SWITCH_ACTION = "$SERVER_PAGE.switch.action"
internal const val SERVER_NO_ALERTS = "$SERVER_PAGE.noAlerts"
internal const val SERVER_CRASH_REPORTS = "$SERVER_PAGE.crashReports"
internal const val SERVER_WORKING = "$SERVER_PAGE.working"
internal const val SERVER_ERROR = "$SERVER_PAGE.error"
internal const val SERVER_RELAY = "server.relay"
internal const val SERVER_RELAY_ERROR = "$SERVER_PAGE.relayError"
internal const val SERVER_CLOSE = "$SERVER_PAGE.close"
internal const val SERVER_TOO_OLD = "$SERVER_PAGE.tooOld"
internal const val SERVER_TOO_OLD_CLOSE = "$SERVER_PAGE.tooOld.close"
