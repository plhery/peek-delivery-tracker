package com.plhery.peekdeliverytracker.platform

import com.plhery.peekdeliverytracker.core.AppleSignInAuthorizing
import com.plhery.peekdeliverytracker.core.AppleSignInCredential
import com.plhery.peekdeliverytracker.core.AuthenticationError

// What the app does not do yet, each in the way its interface allows for a phone that cannot: a refusal, a false or
// nothing at all. Each names the milestone that replaces it.

/**
 * Android has no Apple sheet: not [available], so Sign in with Apple goes through the website's sign-in in the browser
 * (SessionStore.signInWithApple), and an account that uses Apple is deleted without Apple's code, as on the website.
 */
object NoAppleSignIn : AppleSignInAuthorizing {
    override suspend fun credential(nonce: String): AppleSignInCredential = throw AuthenticationError.InvalidResponse()

    override val available: Boolean get() = false
}
