package com.plhery.peekdeliverytracker.platform

import android.app.Activity
import android.app.Application
import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.UriHandler
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ReviewRequester
import com.plhery.peekdeliverytracker.core.ServerSetting
import com.plhery.peekdeliverytracker.core.StandardIntegrity
import com.plhery.peekdeliverytracker.ui.deliveries.LabelScanner

/**
 * What Google Play's build has of Google's services, where F-Droid's has its own (src/fdroid): Firebase Cloud
 * Messaging's pushes, Play In-App Review's prompt, ML Kit's label scanner and Play Integrity's tokens; and its crash
 * reports. On a server that can't send Firebase's pushes, the notifications come F-Droid's way ([PushRoute]).
 */
internal object Store {
    /** Crash reports to Sentry, before anything else can crash ([CrashReports]). */
    fun reportCrashes(application: Application) = CrashReports.start(application)

    /** After a switch of servers or a change of the reader's consent: crash reports start or stop as the server allows. */
    fun followCrashReports(application: Application) = CrashReports.follow(application)

    /** Firebase, which the manifest no longer starts: before a push or a new token reaches PeekMessagingService. */
    fun start(application: Application) {
        FirebaseSettings.build?.let { FirebasePushTokens.start(application, it) }
    }

    /**
     * The pushes' tokens: where the server sends Firebase's ([firebaseHere]), Firebase Cloud Messaging's in a build with
     * its settings, on a phone with Google Play services, and none otherwise; on any other server, F-Droid's, a
     * UnifiedPush distributor's endpoint or the inbox.
     */
    fun pushTokens(context: Context): PushTokens? =
        if (firebaseHere(context)) FirebasePushTokens.of(context, FirebaseSettings.build) else webPushTokens(context)

    /**
     * Whether the notifications come through Firebase: on Peek's server, or another holding the build's Firebase
     * [project] ([ServerSetting.sendsAppNotifications]).
     */
    fun firebaseHere(context: Context, project: String? = firebaseProject): Boolean {
        val choice = ServerSetting.storedChoice(PreferencesDefaults.standard(context), BuildSettings.builtIn) ?: return true
        return ServerSetting.sendsAppNotifications(choice.instance, project)
    }

    /** The system's prompt for a rating over `activity`: Play In-App Review, where the iPhone asks StoreKit. */
    fun reviews(activity: Activity): ReviewRequester = PlayReviews(activity)

    /** Play Integrity's standard requests, whose tokens go with the key's registration where the server asks for them. */
    fun standardIntegrity(context: Context): StandardIntegrity? = GooglePlayIntegrity(context)

    /** CameraX and ML Kit's bundled barcode model. */
    val scanner: LabelScanner = CameraLabelScanner

    /**
     * How the notifications reach the phone, which Delivery updates says where it is worth saying: through Firebase,
     * nothing; on another server, the UnifiedPush app or the inbox.
     */
    @Composable
    fun pushRoute(localizer: Localizer): String? = if (firebaseHere(LocalContext.current)) null else webPushRoute(localizer)

    /** Settings' "Rate Peek", which opens Peek's page on Google Play ([PlayListing]). */
    const val rates = true

    /** Settings › Server: another server sends Firebase's notifications if it holds the build's project, else UnifiedPush. */
    const val choosesServer = true

    /** Crash reports, which another server sends to Peek only once the reader agrees (Settings › Server). */
    const val reportsCrashes = true

    /** Peek's relay, on a server that can't send this build's Firebase pushes itself ([PushRelay]): a build with Firebase. */
    val relays: Boolean get() = FirebaseSettings.build != null

    /** The FCM tokens Peek's relay passes another server's notices on to; null without Firebase on the phone. */
    fun relayTokens(context: Context): PushTokens? = FirebasePushTokens.of(context, FirebaseSettings.build)

    /** The build's Firebase project, whose server alone sends its notifications; null in a build without Firebase. */
    val firebaseProject: String? get() = FirebaseSettings.build?.projectId

    /** A notice's Update: Peek's page on Google Play ([PlayListing]). */
    fun openUpdate(context: Context, elsewhere: UriHandler) = PlayListing.open(context, elsewhere)
}
