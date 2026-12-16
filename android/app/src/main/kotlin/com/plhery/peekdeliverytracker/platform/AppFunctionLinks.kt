package com.plhery.peekdeliverytracker.platform

import android.content.Context
import android.content.Intent
import android.net.Uri
import com.plhery.peekdeliverytracker.MainActivity

/**
 * The pages Peek's app functions open for an assistant (Google Play's `PeekAppFunctions`): one of the app's own links to
 * the window, which names the function it came from, so the window counts the page opened (`app-function-open`,
 * `DeliveriesInbox.follow`) beside the link itself.
 */
object AppFunctionLinks {
    /** Add, filled with a tracking number. */
    const val ADD_PARCEL = "add-parcel"

    /** A parcel's page. */
    const val OPEN_PARCEL = "open-parcel"

    private const val EXTRA_FUNCTION = "com.plhery.peekdeliverytracker.extra.APP_FUNCTION"

    /** The window opened on `link`, from the function `function`. */
    fun intent(context: Context, link: Uri, function: String): Intent =
        Intent(Intent.ACTION_VIEW, link, context, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            .putExtra(EXTRA_FUNCTION, function)

    /** The function whose page `intent` opens: one of the app's, or null. */
    fun function(intent: Intent): String? {
        val function = try {
            intent.getStringExtra(EXTRA_FUNCTION)
        } catch (_: RuntimeException) {
            // Extras another app sent that don't unparcel.
            null
        }
        return function?.takeIf { it == ADD_PARCEL || it == OPEN_PARCEL }
    }
}
