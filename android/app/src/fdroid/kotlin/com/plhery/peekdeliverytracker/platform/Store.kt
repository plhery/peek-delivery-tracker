package com.plhery.peekdeliverytracker.platform

import android.app.Activity
import android.app.Application
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.UriHandler
import androidx.core.net.toUri
import com.plhery.peekdeliverytracker.core.AppConfiguration
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ReviewRequester
import com.plhery.peekdeliverytracker.core.StandardIntegrity
import com.plhery.peekdeliverytracker.ui.deliveries.LabelScanner
import com.plhery.peekdeliverytracker.ui.deliveries.NoLabelScanner

/**
 * F-Droid's build, without Google's libraries, where Google Play's has Google's services (src/play): the pushes through
 * UnifiedPush or the inbox ([PushRoute]), no rating prompt, no label scanner, no Play Integrity and no crash reports.
 */
internal object Store {
    /** No crash reports: this build has no Sentry. */
    @Suppress("UNUSED_PARAMETER")
    fun reportCrashes(application: Application) = Unit

    /** No crash reports to start or stop. */
    @Suppress("UNUSED_PARAMETER")
    fun followCrashReports(application: Application) = Unit

    /** Nothing to start: the distributor's connector and WorkManager start themselves. */
    @Suppress("UNUSED_PARAMETER")
    fun start(application: Application) = Unit

    /**
     * The pushes' addresses, on any phone: a UnifiedPush distributor's endpoint, or the inbox. None in a build without
     * the service (`SDT_USE_API = NO`), which has nothing to send them, as Google Play's without Firebase's settings.
     */
    fun pushTokens(context: Context): PushTokens? =
        if (BuildSettings.configuration.mode == AppConfiguration.Mode.Api) UnifiedPushTokens(context.applicationContext) else null

    /** No rating prompt: In-App Review is Play's alone, so nothing is ever asked. */
    @Suppress("UNUSED_PARAMETER")
    fun reviews(activity: Activity): ReviewRequester = object : ReviewRequester {
        override suspend fun prepare(): Boolean = false
        override fun launch() = Unit
    }

    /** No Play Integrity: the key's attestation registers it alone. */
    @Suppress("UNUSED_PARAMETER")
    fun standardIntegrity(context: Context): StandardIntegrity? = null

    /** No "Rate Peek" in Settings: Google Play's page rates Play's copies, and this build asks for no rating. */
    const val rates = false

    /** Settings › Server: another server's notifications come through UnifiedPush or the inbox, as Peek's do. */
    const val choosesServer = true

    /** No crash reports to agree to on another server. */
    const val reportsCrashes = false

    /** No Firebase: no server sends this build Firebase's notifications. */
    val firebaseProject: String? = null

    /** No label scanner: ML Kit's barcode model is Google's. */
    val scanner: LabelScanner = NoLabelScanner

    /** How the notifications reach the phone, which Delivery updates says: the distributor app by its name, or the inbox. */
    @Composable
    fun pushRoute(localizer: Localizer): String? {
        val context = LocalContext.current
        val distributor by PushRoute.distributor.collectAsState()
        return distributor?.let { localizer.text("notifications.route.unifiedpush", mapOf("app" to label(context, it))) }
            ?: localizer.text("notifications.route.inbox")
    }

    /**
     * A notice's Update: Peek's page in the app that installed it, or in F-Droid's, either of which takes `market://`
     * addresses; on a phone with neither, such as one where the APK came from GitHub, the latest release there, which
     * F-Droid's repository holds too. Never Google Play, whose copies another key signs.
     */
    fun openUpdate(context: Context, elsewhere: UriHandler) {
        val installer = runCatching { context.packageManager.getInstallSourceInfo(context.packageName).installingPackageName }.getOrNull()
        for (store in listOfNotNull(installer, FDROID).distinct() - PlayListing.STORE_PACKAGE) {
            val page = Intent(Intent.ACTION_VIEW, PlayListing.storeUri(context.packageName).toUri()).setPackage(store)
            if (context !is Activity) page.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            try {
                context.startActivity(page)
                return
            } catch (_: ActivityNotFoundException) {
                continue
            }
        }
        elsewhere.openUri(RELEASES)
    }

    private const val FDROID = "org.fdroid.fdroid"
    private const val RELEASES = "https://github.com/plhery/peek-delivery-tracker/releases/latest"

    private fun label(context: Context, packageName: String): String = try {
        val manager = context.packageManager
        manager.getApplicationLabel(manager.getApplicationInfo(packageName, 0)).toString()
    } catch (_: PackageManager.NameNotFoundException) {
        packageName
    }
}
