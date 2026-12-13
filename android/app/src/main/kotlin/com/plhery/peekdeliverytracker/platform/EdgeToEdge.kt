package com.plhery.peekdeliverytracker.platform

import android.os.Build
import android.view.Window
import androidx.core.view.WindowCompat

/**
 * The window edge to edge: its content under the bars, their icons dark where they are over a light app
 * ([lightStatusBar], [lightNavigationBar]) and light over a dark one. What androidx's `enableEdgeToEdge` did, without
 * the calls Android 15 deprecated, which Google Play flags (`Window.setStatusBarColor`, `setNavigationBarColor`, the
 * cutout's short edges): the window's theme makes the bars transparent with no scrim and lays the cutout under
 * (themes.xml), and Android 15 and later lay every window out under the bars.
 */
fun Window.edgeToEdge(lightStatusBar: Boolean, lightNavigationBar: Boolean = lightStatusBar) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) WindowCompat.setDecorFitsSystemWindows(this, false)
    WindowCompat.getInsetsController(this, decorView).apply {
        isAppearanceLightStatusBars = lightStatusBar
        isAppearanceLightNavigationBars = lightNavigationBar
    }
}
