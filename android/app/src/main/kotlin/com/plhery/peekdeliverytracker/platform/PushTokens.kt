package com.plhery.peekdeliverytracker.platform

/**
 * What the pushes need of the service that reaches this phone, or of a test: its address in the stores' one string
 * ([com.plhery.peekdeliverytracker.core.PushAddress]), and its removal. Google Play's build asks Firebase Cloud
 * Messaging (FirebasePushTokens, src/play); F-Droid's, and Google Play's on a server without Firebase, the UnifiedPush
 * distributor or the inbox (UnifiedPushTokens). Answers come on the main thread.
 */
interface PushTokens {
    /** `FirebaseMessaging.getToken()`: this phone's address, or why there is none. */
    fun token(answer: (Result<String>) -> Unit)

    /** `FirebaseMessaging.deleteToken()`: the address takes no more pushes, and the next one asked for is new. */
    fun delete()

    /** The address kept on the phone between launches, without asking for it; null where only an ask gives one. */
    val saved: String? get() = null
}
