package com.plhery.peekdeliverytracker.platform

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.plhery.peekdeliverytracker.R
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.ClockPreference
import com.plhery.peekdeliverytracker.core.DeviceParcelFiles
import com.plhery.peekdeliverytracker.core.LittleWords
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NativeRoute
import com.plhery.peekdeliverytracker.core.NotificationDeviceKeys
import java.time.Instant
import java.time.ZoneId
import java.util.Date
import java.util.Locale
import java.util.UUID

/**
 * The notifications the app posts from a push, where the iPhone's come from APNs and `UNUserNotificationCenter`
 * shows them (AppDelegate).
 *
 * Two channels, the parcels' and the friends', both of high importance (a banner with sound, as iOS shows a push) and
 * no actions, as the iPhone's notifications have none: named in the app's language ([updateChannels]), as the app
 * makes its stores and whenever its language changes.
 *
 * [post] takes a push's data as the service sends it (`title`, `body`, `kind`, `friend_id`, `link_id`, `parcel_id`):
 * what Firebase's `onMessageReceived` hands it in Google Play's build (PeekMessagingService), UnifiedPush's `onMessage`
 * and the inbox's check elsewhere (PeekPushService, InboxCheck), each on its own thread, and the debug build's
 * receiver without a server. The parcel's, the link's or the friend's notification replaces the one before for the
 * same (its tag the push's `apns-collapse-id`: the parcel's id, `link-<id>`, `friend-<id>`), and is grouped as iOS
 * threads it (the parcel's id, `link-<id>`, `friends`). One without a collapse id, such as the service's welcome, has a
 * tag of its own, so it stays beside every other, an earlier process's included, as each stays on the iPhone. The
 * friends' are bundled under a summary of their own ([FRIENDS_SUMMARY]), as iOS stacks their thread; a parcel's or a
 * link's group only ever holds one. A friend who accepted while the app is on screen comes into the shade without a
 * sound or a banner (`willPresent`'s `[.list]`) and [friendActivity] refreshes the friends' notices on the main thread
 * (`.didReceiveFriendActivity`). A link's, whatever the app is doing, has [linkArrived] read its parcel on the main
 * thread (`.didReceiveLinkNotification`), posted or not. A parcel's or a link's, posted or not, is handed to
 * [parcelNews] on the push's own thread, which may have the parcel's shop read ([ShopBackgroundReads.nudge]).
 *
 * Opening one opens the app's window with the push's data, whose route the window follows
 * ([com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesInbox]), through [OPENING], an alias of MainActivity that
 * only the app can start: [payload] reads no other intent, so no other app can open a route in the window. The
 * alias's intent reaches the window already open (`onNewIntent`), as Android matches `FLAG_ACTIVITY_CLEAR_TOP` and
 * `singleTop` on the activity an alias stands for.
 *
 * An account that signs out, or is deleted in the app, takes its notifications along ([removeAccount]).
 *
 * The iPhone's badge, which the service sets to 1 and the app clears at launch and on coming back: Android's launcher
 * shows a dot for the notifications in the shade, which opening one or clearing it takes away, and the app sets no count.
 */
class AppNotifications(
    private val context: Context,
    /** The app is on screen (`willPresent` comes only then). */
    private val onScreen: () -> Boolean = { false },
    /** `.didReceiveFriendActivity`: a friend accepted while the app is on screen. On the main thread. */
    private val friendActivity: () -> Unit = {},
    /**
     * The name this phone gave the parcel behind a link, which the service never learns: read from the file of the
     * server the app works with, on the push's own thread ([DeviceParcelFiles.name]).
     */
    private val parcelName: (String) -> String? = { linkId ->
        DeviceParcelFiles.name(DeviceParcelsFile.of(context, BuildSettings.configuration.storageSuffix).read(), linkId)
    },
    /** Whether an account is signed in, whose packages a shop's read then adds ([NativeRoute.ShopFound]). On the thread that posts. */
    private val signedIn: () -> Boolean = { false },
    /** `.didReceiveLinkNotification`: news of the parcel behind a link, with the link's id. On the main thread. */
    private val linkArrived: (String) -> Unit = {},
    /** News of a parcel: its route, [NativeRoute.Parcel] or [NativeRoute.Link]. On the push's own thread. */
    private val parcelNews: (NativeRoute) -> Unit = {},
    /**
     * An account left this phone while the service couldn't be reached, so what comes for an account is still that
     * one's, until its token is off (`ParcelStore.settleNativePushRevocation`).
     */
    private val accountLeft: () -> Boolean = {
        val key = NotificationDeviceKeys.REVOCATION + BuildSettings.configuration.storageSuffix
        PreferencesDefaults.standard(context).string(forKey = key) != null
    },
) {
    private val manager = NotificationManagerCompat.from(context)
    private val main = Handler(Looper.getMainLooper())

    /** The channels in the language of `localizer`: made, or renamed in place, which keeps what the user set on them. */
    fun updateChannels(localizer: Localizer) {
        val system = context.getSystemService(NotificationManager::class.java)
        system.createNotificationChannels(
            listOf(
                NotificationChannel(PARCELS, localizer.text("native.deliveries"), NotificationManager.IMPORTANCE_HIGH),
                NotificationChannel(FRIENDS, localizer.text("friends.title"), NotificationManager.IMPORTANCE_HIGH),
            ),
        )
    }

    /**
     * Posts the push with data `data`, on the thread it comes on: nothing without a title or a body, nor for an account
     * that has left ([accountLeft]), nor where the phone doesn't allow it, though a link's has its parcel read all the
     * same ([linkArrived]); answers whether it was posted.
     * Its times are on the clock chosen in Settings, else the phone's as it is now ([Device.appUses24HourTime]). A link's
     * line leads with the name this phone gave its parcel ([named]). The channels are made first if the app never made
     * them, in the language last saved.
     */
    fun post(data: Map<String, String>): Boolean {
        val route = NativeRoute(remoteNotification = data)
        if (route is NativeRoute.Link) {
            if (Looper.myLooper() == Looper.getMainLooper()) linkArrived(route.id) else main.post { linkArrived(route.id) }
        }
        if (route is NativeRoute.Parcel || route is NativeRoute.Link) parcelNews(route)
        val title = data["title"].orEmpty()
        val told = deviceClockBody(data, use24HourTime = Device.appUses24HourTime(context)) ?: data["body"].orEmpty()
        if (title.isEmpty() && told.isEmpty()) return false
        // A link's and a shop's are the phone's own, whoever is signed in.
        if (route !is NativeRoute.Link && route !is NativeRoute.ShopFound && accountLeft()) return false
        val friend = route is NativeRoute.Friend
        if (!shows(context, if (friend) FRIENDS else PARCELS)) return false
        val name = data["link_id"]?.let { linkId -> runCatching { parcelName(linkId) }.getOrNull() }
        val body = named(told, name, lowercase = data["after_name"] == "lowercase")
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            return false
        }
        if (manager.getNotificationChannel(PARCELS) == null || manager.getNotificationChannel(FRIENDS) == null) {
            val defaults = PreferencesDefaults.standard(context)
            updateChannels(Localizer(AppLanguage.current(defaults.string(AppLanguage.storageKey), Device.preferredLanguages()), variant = "android"))
        }
        val tag = tag(route) ?: "$OWN_TAG${UUID.randomUUID()}"
        val quiet = friend && onScreen()
        val notification = NotificationCompat.Builder(context, if (friend) FRIENDS else PARCELS)
            .setSmallIcon(R.drawable.ic_notification)
            .setColor(ContextCompat.getColor(context, R.color.mark_yellow))
            .setContentTitle(title.ifEmpty { null })
            .setContentText(body.ifEmpty { null })
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setAutoCancel(true)
            .setGroup(group(route))
            .setSilent(quiet)
            .setContentIntent(opening(data, tag))
            .apply { if (route is NativeRoute.ShopFound && signedIn()) addExtras(Bundle().apply { putBoolean(OF_ACCOUNT, true) }) }
            .build()
        manager.notify(tag, ID, notification)
        if (friend) manager.notify(FRIENDS_SUMMARY, ID, friendsSummary())
        if (quiet) {
            if (Looper.myLooper() == Looper.getMainLooper()) friendActivity() else main.post { friendActivity() }
        }
        return true
    }

    /**
     * `removeDeliveredNotifications` for a friend acknowledged (`FriendsStore.acknowledge`): their notification goes,
     * and the friends' summary with the last of them. The system cancels in its own time, so the shade read straight
     * after may still hold the one just cancelled: it doesn't count.
     */
    fun removeFriend(friendId: UUID) {
        val tag = friendTag(friendId)
        manager.cancel(tag, ID)
        val shown = context.getSystemService(NotificationManager::class.java).activeNotifications
        if (shown.none { it.tag != FRIENDS_SUMMARY && it.tag != tag && it.notification.group == FRIENDS_GROUP }) manager.cancel(FRIENDS_SUMMARY, ID)
    }

    /**
     * An account signed out or deleted here takes its notifications off the phone: its parcels', its friends' with
     * their summary, the service's welcome, which only an account gets, and those of the packages a shop's read added to
     * it. Those of the parcels this phone follows without an account stay, as do a guest's shop's.
     */
    fun removeAccount() {
        context.getSystemService(NotificationManager::class.java).activeNotifications
            .filter { it.id == ID && ofAccount(it.tag.orEmpty(), it.notification) }
            .forEach { manager.cancel(it.tag, it.id) }
    }

    private fun ofAccount(tag: String, notification: Notification): Boolean = when {
        tag == FRIENDS_SUMMARY || tag.startsWith(FRIEND_TAG) || tag.startsWith(OWN_TAG) -> true
        tag.startsWith(SHOP_TAG) -> notification.extras.getBoolean(OF_ACCOUNT)
        else -> runCatching { UUID.fromString(tag) }.isSuccess
    }

    /**
     * The friends' group's summary, which bundles their notifications as iOS stacks the `friends` thread: silent itself
     * (`GROUP_ALERT_CHILDREN`), each friend's sounding and showing its banner as it would alone. It goes with the last
     * friend's: the shade takes it as that one is opened (auto-cancel), the app once the friend is acknowledged
     * ([removeFriend]).
     */
    private fun friendsSummary(): Notification = NotificationCompat.Builder(context, FRIENDS)
        .setSmallIcon(R.drawable.ic_notification)
        .setColor(ContextCompat.getColor(context, R.color.mark_yellow))
        .setContentTitle(manager.getNotificationChannel(FRIENDS)?.name)
        .setGroup(FRIENDS_GROUP)
        .setGroupSummary(true)
        .setGroupAlertBehavior(NotificationCompat.GROUP_ALERT_CHILDREN)
        .setAutoCancel(true)
        .build()

    /**
     * What opens the window with the push's data, through [OPENING], one of its own for each tag, so none takes
     * another's place.
     */
    private fun opening(data: Map<String, String>, tag: String): PendingIntent {
        val extras = Bundle().apply { KEYS.forEach { key -> data[key]?.let { putString(key, it) } } }
        val intent = Intent()
            .setComponent(ComponentName(context, OPENING))
            .setAction(ACTION_OPEN)
            .setIdentifier(tag)
            .putExtras(extras)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }

    companion object {
        /** The parcels' channel: their updates and those of the parcels followed through a link. */
        const val PARCELS = "parcels"

        /** The friends' channel: an invitation accepted. */
        const val FRIENDS = "friends"

        /** Whether the phone shows what is posted in [channel]: the app's notifications are on there, and so is the channel. */
        fun shows(context: Context, channel: String): Boolean {
            val manager = NotificationManagerCompat.from(context)
            return manager.areNotificationsEnabled() && manager.getNotificationChannel(channel)?.importance != NotificationManager.IMPORTANCE_NONE
        }

        /** What a notification opens the window with ([payload]). */
        const val ACTION_OPEN = "com.plhery.peekdeliverytracker.action.OPEN_NOTIFICATION"

        /**
         * The alias of MainActivity a notification opens (the manifest's): not exported and without an intent filter,
         * so only the app's own PendingIntents start it. Android hands the window the intent with the alias as its
         * component.
         */
        const val OPENING = "com.plhery.peekdeliverytracker.NotificationOpening"

        /** The id of every notification: the tag tells them apart. */
        const val ID = 1

        /** The tag of the friends' group's summary. */
        const val FRIENDS_SUMMARY = "friends"

        /**
         * The push's keys the service sends, all strings: `push_kind` says what it is about ([com.plhery.peekdeliverytracker.core.PushKind]).
         * `shop_site` is the app's own notification's, of packages a read added while it was closed ([NativeRoute.ShopFound]).
         */
        val KEYS = listOf("title", "body", "kind", "push_kind", "friend_id", "link_id", "parcel_id", "shop_site")

        /** How the tag of a notification without a collapse id begins, a random UUID after it. */
        private const val OWN_TAG = "push-"

        private const val FRIEND_TAG = "friend-"

        private const val SHOP_TAG = "shop-"

        /** The extra of a shop's notification whose packages went to the account signed in, not to a guest's phone. */
        private const val OF_ACCOUNT = "com.plhery.peekdeliverytracker.extra.OF_ACCOUNT"

        private const val FRIENDS_GROUP = "friends"

        /**
         * The push's data a notification the app posted opened the window with, or null for any other intent: one that
         * came through [OPENING] alone, which no other app can start.
         */
        fun payload(intent: Intent?): Map<String, String>? {
            if (intent?.action != ACTION_OPEN || intent.component?.className != OPENING) return null
            val extras = intent.extras ?: return emptyMap()
            return KEYS.mapNotNull { key -> extras.getString(key)?.let { key to it } }.toMap()
        }

        /** The push's `apns-collapse-id`: the tag of the notification it replaces. */
        fun tag(route: NativeRoute?): String? = when (route) {
            is NativeRoute.Friend -> friendTag(route.id)
            is NativeRoute.Link -> "link-${route.id}"
            is NativeRoute.Parcel -> route.id.toString()
            is NativeRoute.ShopFound -> shopFoundTag(route.site)
            else -> null
        }

        /** The push's `thread-id`. */
        fun group(route: NativeRoute?): String? = when (route) {
            is NativeRoute.Friend -> FRIENDS_GROUP
            is NativeRoute.Link -> "link-${route.id}"
            is NativeRoute.Parcel -> route.id.toString()
            is NativeRoute.ShopFound -> shopFoundTag(route.site)
            else -> null
        }

        /** A site's notification of packages a read added while the app was closed: the next one replaces it. */
        private fun shopFoundTag(site: String): String = "$SHOP_TAG$site"

        private fun friendTag(friendId: UUID): String = "$FRIEND_TAG$friendId"

        /**
         * A delivery's time on the phone's clock, wherever it is now: the service sends the scan's instant (`scan_at`)
         * and the sentence with the time left out, for a delivery on the phone's day and on another (`body_same_day`,
         * `body_other_day`), and the language tag its day is written in (`date_locale`), as `deviceClockFields` in
         * src/server/push.ts sends them. "HH:mm" as the service writes it on a 24-hour clock, else as the app writes a
         * 12-hour time in the day's language ("4:51 PM"), and the day as the browser's push worker does. When it sent
         * none, or a scan this clock calls the future, the service's own words: on a 12-hour clock those it wrote for one
         * (`body_12_hour`), sent where its body gives a time; else null, and its `body` shows.
         */
        fun deviceClockBody(
            data: Map<String, String>,
            now: Instant = AppClock.now(),
            zone: ZoneId = ZoneId.systemDefault(),
            use24HourTime: Boolean = true,
        ): String? {
            val alternate = if (use24HourTime) null else data["body_12_hour"]
            val sameDay = data["body_same_day"] ?: return alternate
            val otherDay = data["body_other_day"] ?: return alternate
            val scanned = data["scan_at"]?.let { runCatching { Instant.parse(it) }.getOrNull() } ?: return alternate
            if (scanned.isAfter(now)) return alternate
            val local = scanned.atZone(zone)
            val locale = data["date_locale"]?.let(Locale::forLanguageTag)?.takeIf { it.language.isNotEmpty() } ?: Locale.getDefault()
            val language = AppLanguage.fromTag(locale.toLanguageTag()) ?: AppLanguage.En
            val time = if (use24HourTime) "%02d:%02d".format(Locale.ROOT, local.hour, local.minute)
                else Localizer(language, clockPreference = ClockPreference.TwelveHour).clockTime(scanned, zone)
            val day = android.icu.text.DateFormat.getInstanceForSkeleton("dMMMM", locale).apply {
                timeZone = android.icu.util.TimeZone.getTimeZone(zone.id)
            }.format(Date.from(scanned))
            val today = local.toLocalDate() == now.atZone(zone).toLocalDate()
            return fill(if (today) sameDay else otherDay, time, LittleWords.firstOfMonth(day, language.rawValue), language, use24HourTime)
        }

        /**
         * A link's line led by the name this phone gave its parcel, as the service leads an account's: "Birthday gift ·
         * one step closer". The service sends the line without it, as it never learns the name; `lowercase` (its
         * `after_name`) says the line's first letter is a capital only because it leads the line. The name is shortened
         * as `notificationText` shortens one, to 80 characters. Without a name, or a line, the line as it came.
         */
        fun named(body: String, name: String?, lowercase: Boolean): String {
            val words = name?.trim()?.split(Regex("\\s+"))?.filter { it.isNotEmpty() }?.joinToString(" ").orEmpty()
            if (words.isEmpty() || body.isEmpty()) return body
            val shortened = if (words.codePointCount(0, words.length) <= MAX_NAME) words
                else words.substring(0, words.offsetByCodePoints(0, MAX_NAME - 1)).trimEnd() + "…"
            val line = if (lowercase) body.replaceFirstChar { it.lowercase(Locale.ROOT) } else body
            return "$shortened · $line"
        }

        /** The longest name a notification leads with, in characters, as the service's (`notificationBody`). */
        private const val MAX_NAME = 80

        /**
         * Writes the time and the day into the sentence alone: the end of the first line, after the parcel's name and
         * its " · " (`notificationBody` in src/server/push.ts), or the whole line without a name. The name and the place
         * on the line under it read as they were written, even with `{{time}}` in them. German's "Uhr" goes with the
         * 24-hour clock alone (`withClockTime` in src/lib/messages.ts).
         */
        private fun fill(body: String, time: String, date: String, language: AppLanguage, use24HourTime: Boolean): String {
            val lineEnd = body.indexOf('\n').takeIf { it >= 0 } ?: body.length
            val start = body.substring(0, lineEnd).lastIndexOf(" · ").takeIf { it >= 0 }?.plus(" · ".length) ?: 0
            val sentence = body.substring(start, lineEnd).let { if (use24HourTime) it else it.replace("{{time}} Uhr", "{{time}}") }
            return body.substring(0, start) +
                LittleWords.filled(sentence, mapOf("time" to time, "date" to date), language.rawValue) + body.substring(lineEnd)
        }
    }
}
