package com.plhery.peekdeliverytracker.ui.settings

import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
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
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.AppContainer
import com.plhery.peekdeliverytracker.PeekApplication
import com.plhery.peekdeliverytracker.core.ServerAnswer
import com.plhery.peekdeliverytracker.core.ServerChoice
import com.plhery.peekdeliverytracker.core.ServerSetting
import com.plhery.peekdeliverytracker.core.api.InstanceResponse
import com.plhery.peekdeliverytracker.platform.BuildSettings
import com.plhery.peekdeliverytracker.platform.PushRelay
import com.plhery.peekdeliverytracker.platform.PushRoute
import com.plhery.peekdeliverytracker.platform.Store
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.NoSuggestions
import com.plhery.peekdeliverytracker.ui.arrival.SignInPrimaryButton
import com.plhery.peekdeliverytracker.ui.deliveries.REGULAR_SPINNER
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.draw.ActivityIndicator
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.sheet.BAR_ROW
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetMenus
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
import com.plhery.peekdeliverytracker.ui.sheet.SheetDetent
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.launch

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

    override suspend fun ask(origin: String) = ServerSetting.ask(origin, container.transport)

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
    chooser.relayError?.let { Text(it, Modifier.testTag(SERVER_RELAY_ERROR), color = colors.red, style = type.subheadline.sfLines()) }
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
 * `ServerSettingsView` (Settings › Account & data › Advanced › Server): `server.intro`; the server in use, marked
 * `server.inUse`, read as one, with Use Peek's server under it on another; the address's field, what is wrong with it, and Connect,
 * which asks the server what it offers; its name and host once it answers, with Switch, and on a server that can't
 * notify the app, how the notifications come there instead; on another server, whether crashes reach Peek, in a build
 * that reports them. Switch asks first (`server.switchTitle`, `server.switchBody`); while the switch runs nothing on
 * the page takes a tap, a spinner stands at the bar's trailing end, and why it failed shows under it all. In Settings'
 * stack ([onBack], back to [backLabel]), or in a sheet of its own from the sign-in, which Close closes ([closes]).
 */
@Composable
internal fun ServerSettingsPage(
    chooser: ServerChooser,
    scroll: ScrollState,
    onBack: () -> Unit,
    backLabel: String? = null,
    closes: Boolean = false,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val scope = rememberCoroutineScope()
    val address = rememberTextFieldState()
    var asking by remember { mutableStateOf(false) }
    var found by remember { mutableStateOf<ServerChoice?>(null) }
    var failure by remember { mutableStateOf<ServerSetting.Failure?>(null) }
    var confirming by remember { mutableStateOf<ServerTarget?>(null) }
    var switchError by remember { mutableStateOf<String?>(null) }
    val switching = chooser.switching
    // `.onChange(of: address)`: another address forgets the last answer.
    LaunchedEffect(address) {
        snapshotFlow { address.text.toString() }.drop(1).collect {
            found = null
            failure = null
        }
    }
    val origin = ServerSetting.origin(address.text.toString())
    val connect: () -> Unit = connect@{
        val asked = origin
        if (asking || asked == null) return@connect
        asking = true
        failure = null
        found = null
        scope.launch {
            when (val answer = chooser.ask(asked)) {
                is ServerAnswer.Offers -> found = ServerChoice(asked, answer.instance)
                is ServerAnswer.Refused -> failure = answer.failure
            }
            asking = false
        }
    }
    PushedPage(
        localized("server.title"), scroll, backEnabled = !switching, onBack = onBack,
        trailing = if (!switching) null else {
            { GlassSurface(CapsuleShape, Modifier.size(BAR_ROW), backdrop = null, behind = colors.sheet) {
                ActivityIndicator(Modifier.align(Alignment.Center).testTag(SERVER_WORKING), size = REGULAR_SPINNER)
            } }
        },
        enabled = !switching,
        backLabel = backLabel,
        closes = closes,
    ) {
        Text(localized("server.intro"), color = colors.secondaryText, style = type.subheadline.sfLines())
        SettingsGroup {
            SettingsRow(chooser.name(), Modifier.testTag(SERVER_IN_USE).semantics(mergeDescendants = true) {}, badge = localized("server.inUse"), detail = hostOf(chooser.origin))
            if (!chooser.onPeek) {
                SettingsDivider()
                SettingsButtonRow(localized("server.usePeek"), SERVER_USE_PEEK, { confirming = ServerTarget(null) }, chevron = true)
            }
        }
        Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            AddressField(address, connect)
            failure?.let {
                Text(localized(it.messageKey), Modifier.testTag(SERVER_FAILURE), color = colors.warning, style = type.footnote.sfLines())
            }
            SignInPrimaryButton(localized("server.connect"), asking, enabled = !asking && origin != null, tag = SERVER_CONNECT, onClick = connect)
        }
        found?.let { choice ->
            val inUse = ServerSetting.storageSuffix(choice.origin) == ServerSetting.storageSuffix(chooser.origin)
            SettingsGroup {
                SettingsRow(
                    choice.instance.name, Modifier.testTag(SERVER_FOUND).semantics(mergeDescendants = true) {}, badge = if (inUse) localized("server.inUse") else null,
                    detail = hostOf(choice.origin),
                )
                if (!inUse) {
                    SettingsDivider()
                    SettingsButtonRow(localized("server.switch"), SERVER_SWITCH, { confirming = ServerTarget(choice) }, chevron = true)
                }
            }
            // Android's words: the notifications come through a UnifiedPush app there, or the inbox.
            if (!inUse && !chooser.isPeek(choice.origin) && !chooser.notifies(choice.instance)) {
                Text(localized("server.noAlerts"), Modifier.testTag(SERVER_NO_ALERTS), color = colors.secondaryText, style = type.footnote.sfLines())
            }
        }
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
        switchError?.let { Text(it, Modifier.testTag(SERVER_ERROR), color = colors.red, style = type.subheadline.sfLines()) }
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
                                // The screens are made again with the new stores, this page with them.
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
 * The sign-in's `serverButton` sheet: Server alone, with Close (`.cancellationAction`), at the large detent, a page
 * sheet where the window is wide. Neither Close nor a drag closes it while a switch runs; each opening scrolls from the
 * top.
 */
@Composable
internal fun ServerSheet(chooser: ServerChooser, visible: Boolean, onClose: () -> Unit) {
    var openings by rememberSaveable { mutableIntStateOf(0) }
    val scroll = rememberSaveable(openings, saver = ScrollState.Saver) { ScrollState(0) }
    Sheet(
        visible = visible, onDismiss = onClose, paneTitle = localized("server.title"), id = SERVER_PAGE,
        detents = listOf(SheetDetent.Large), onClosed = { openings++ }, dismissible = !chooser.switching, page = true, lit = true,
    ) {
        ServerSettingsPage(chooser, scroll, onBack = onClose, closes = true)
    }
}

/**
 * The address's field as iOS draws a plain one: `https://` in the secondary grey while it is empty, the cursor in the
 * accent, read by TalkBack as `server.address`; no capitals, corrections or suggestions, and Go connects.
 */
@Composable
private fun AddressField(state: androidx.compose.foundation.text.input.TextFieldState, connect: () -> Unit) {
    val colors = PeekTheme.colors
    val style = PeekTheme.type.body.sfLines()
    val label = localized("server.address")
    NoSuggestions {
        BasicTextField(
            state,
            Modifier
                .fillMaxWidth()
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
            onKeyboardAction = { connect() },
            decorator = { text ->
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterStart) {
                    if (state.text.isEmpty()) Text("https://", Modifier.clearAndSetSemantics {}, color = colors.secondaryText, style = style, maxLines = 1)
                    text()
                }
            },
        )
    }
}

/** Where Switch goes: another server, or back to Peek's (null). */
private class ServerTarget(val choice: ServerChoice?)

/** The page's test tags, iOS's accessibility identifiers where it has them. */
internal const val SERVER_PAGE = "server"
internal const val SERVER_IN_USE = "$SERVER_PAGE.inUse"
internal const val SERVER_USE_PEEK = "$SERVER_PAGE.usePeek"
internal const val SERVER_ADDRESS = "$SERVER_PAGE.address"
internal const val SERVER_CONNECT = "$SERVER_PAGE.connect"
internal const val SERVER_FAILURE = "$SERVER_PAGE.failure"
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
