package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.NotificationPreferences
import com.plhery.peekdeliverytracker.core.api.NotificationStage
import com.plhery.peekdeliverytracker.core.api.PackageNotificationRequest
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.util.UUID
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.boolean
import kotlinx.serialization.json.jsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** NotificationLogicTests.swift. The SwiftUI layouts it renders are the app's to test. */
class NotificationLogicTests {
    @Test
    fun presetsMatchStageSetsRegardlessOfOrder() {
        assertEquals(NotificationPreset.All, NotificationPreset.matching(NotificationPreset.All.stages.reversed()))
        assertEquals(NotificationPreset.Important, NotificationPreset.matching(NotificationPreset.Important.stages.shuffled()))
        assertEquals(NotificationPreset.DeliveryDay, NotificationPreset.matching(NotificationPreset.DeliveryDay.stages.reversed()))
    }

    @Test
    fun unknownStageCombinationFallsBackToAllPreset() {
        assertEquals(NotificationPreset.All, NotificationPreset.matching(listOf(NotificationStage.Customs, NotificationStage.Delivered)))
    }

    @Test
    fun savingPresetClearsRetiredQuietHours() {
        val original = NotificationPreferences(
            enabledStages = NotificationPreset.Important.stages,
            quietHoursStart = "23:15", quietHoursEnd = "06:45", timezone = "Europe/Zurich",
        )
        var draft = NotificationPreferencesDraft(preferences = original)
        assertEquals(NotificationPreset.Important, draft.preset)
        draft = draft.copy(preset = NotificationPreset.DeliveryDay)
        val saved = draft.preferences(timezone = original.timezone)
        assertEquals(NotificationPreset.DeliveryDay.stages, saved.enabledStages)
        assertNull(saved.quietHoursStart)
        assertNull(saved.quietHoursEnd)
        assertEquals(original.timezone, saved.timezone)
    }

    @Test
    fun deviceNotificationStateRequiresPermissionRegistrationAndNoOptOut() {
        assertTrue(
            NotificationDevicePolicy.isEnabled(
                isDemo = false,
                status = NotificationAuthorizationStatus.Authorized,
                optedOut = false,
                nativePushRegistered = true,
                demoNotificationsEnabled = false,
            ),
        )
        assertFalse(
            NotificationDevicePolicy.isEnabled(
                isDemo = false,
                status = NotificationAuthorizationStatus.Denied,
                optedOut = false,
                nativePushRegistered = true,
                demoNotificationsEnabled = false,
            ),
        )
        assertFalse(
            NotificationDevicePolicy.isEnabled(
                isDemo = false,
                status = NotificationAuthorizationStatus.Authorized,
                optedOut = true,
                nativePushRegistered = true,
                demoNotificationsEnabled = false,
            ),
        )
        assertFalse(
            NotificationDevicePolicy.isEnabled(
                isDemo = false,
                status = NotificationAuthorizationStatus.Authorized,
                optedOut = false,
                nativePushRegistered = false,
                demoNotificationsEnabled = false,
            ),
        )
    }

    @Test
    fun demoNotificationStateDoesNotDependOnApns() {
        assertTrue(
            NotificationDevicePolicy.isEnabled(
                isDemo = true,
                status = NotificationAuthorizationStatus.Denied,
                optedOut = true,
                nativePushRegistered = false,
                demoNotificationsEnabled = true,
            ),
        )
        assertFalse(
            NotificationDevicePolicy.isEnabled(
                isDemo = true,
                status = NotificationAuthorizationStatus.Authorized,
                optedOut = false,
                nativePushRegistered = true,
                demoNotificationsEnabled = false,
            ),
        )
    }

    @Test
    fun remoteRegistrationPolicyAcceptsProvisionalPermission() {
        assertTrue(
            NotificationDevicePolicy.shouldRegisterForRemoteNotifications(
                status = NotificationAuthorizationStatus.Provisional,
                optedOut = false,
            ),
        )
        assertFalse(
            NotificationDevicePolicy.shouldRegisterForRemoteNotifications(
                status = NotificationAuthorizationStatus.NotDetermined,
                optedOut = false,
            ),
        )
        assertFalse(
            NotificationDevicePolicy.shouldRegisterForRemoteNotifications(
                status = NotificationAuthorizationStatus.Authorized,
                optedOut = true,
            ),
        )
    }

    private fun androidStatus(
        sdkInt: Int = 33,
        granted: Boolean = false,
        askedBefore: Boolean = false,
        shouldShowRationale: Boolean = false,
        areNotificationsEnabled: Boolean = granted,
    ): NotificationAuthorizationStatus =
        NotificationAuthorizationStatus.fromAndroid(sdkInt, granted, askedBefore, shouldShowRationale, areNotificationsEnabled)

    /** Android's own: the notification permission of Android 13 and later, as iOS would report it. */
    @Test
    fun notificationPermissionReadsAsIosWouldFromAndroid13() {
        for (sdkInt in listOf(33, 34, 36)) {
            assertEquals(NotificationAuthorizationStatus.NotDetermined, androidStatus(sdkInt))
            // Refused once: the system asks for a rationale and would still ask.
            assertEquals(
                NotificationAuthorizationStatus.NotDetermined,
                androidStatus(sdkInt, askedBefore = true, shouldShowRationale = true),
            )
            // Refused for good: only Settings can turn notifications on.
            assertEquals(NotificationAuthorizationStatus.Denied, androidStatus(sdkInt, askedBefore = true))
            assertEquals(NotificationAuthorizationStatus.Authorized, androidStatus(sdkInt, granted = true, askedBefore = true))
            // Granted without the app asking, as when the phone moved up from Android 12.
            assertEquals(NotificationAuthorizationStatus.Authorized, androidStatus(sdkInt, granted = true))
            assertEquals(
                NotificationAuthorizationStatus.Denied,
                androidStatus(sdkInt, granted = true, askedBefore = true, areNotificationsEnabled = false),
            )
        }
    }

    /** Android's own: before Android 13 an app's notifications are on until the user turns them off. */
    @Test
    fun notificationsOnOrOffReadAsIosWouldOnAndroid12() {
        for (sdkInt in 31..32) {
            assertEquals(NotificationAuthorizationStatus.Authorized, androidStatus(sdkInt, areNotificationsEnabled = true))
            assertEquals(NotificationAuthorizationStatus.Denied, androidStatus(sdkInt, areNotificationsEnabled = false))
            // The permission's facts are Android 13's, and not read.
            assertEquals(
                NotificationAuthorizationStatus.Denied,
                androidStatus(sdkInt, granted = true, askedBefore = true, areNotificationsEnabled = false),
            )
        }
    }

    @Test
    fun androidNeverReportsIosOwnPermissionStates() {
        val facts = listOf(false, true)
        val statuses = (31..36).flatMap { sdkInt ->
            facts.flatMap { granted ->
                facts.flatMap { asked ->
                    facts.flatMap { rationale -> facts.map { enabled -> androidStatus(sdkInt, granted, asked, rationale, enabled) } }
                }
            }
        }
        assertEquals(
            setOf(NotificationAuthorizationStatus.NotDetermined, NotificationAuthorizationStatus.Denied, NotificationAuthorizationStatus.Authorized),
            statuses.toSet(),
        )
    }

    @Test
    fun aDevicesNotificationsBelongToTheAccountThatTurnedThemOn() {
        val owner = UUID.randomUUID()
        assertTrue(NotificationDevicePolicy.belongs(owner, owner))
        // A device from before the owner was kept, or one never turned on.
        assertTrue(NotificationDevicePolicy.belongs(owner, null))
        assertFalse(NotificationDevicePolicy.belongs(UUID.randomUUID(), owner))
        assertFalse(NotificationDevicePolicy.belongs(null, null))
    }

    @Test
    fun anOffWrittenBeforeAGuestHadItsOwnKeepsThePhonesParcelsQuietOnce() {
        val optOut = NotificationDeviceKeys.OPT_OUT
        val off = NotificationDeviceKeys.DEVICE_ALERTS_OFF
        val turnedOff = MemoryDefaults(mutableMapOf<String, Any>(optOut to true))
        NotificationDevicePolicy.carryDeviceAlertsOff(turnedOff)
        assertTrue(turnedOff.bool(forKey = off))
        assertTrue("An account's off stays as it was", turnedOff.bool(forKey = optOut))
        // Once: turned on again without an account, it stays on.
        turnedOff.removeObject(forKey = off)
        NotificationDevicePolicy.carryDeviceAlertsOff(turnedOff)
        assertFalse(turnedOff.bool(forKey = off))

        val neverOff = MemoryDefaults()
        NotificationDevicePolicy.carryDeviceAlertsOff(neverOff)
        assertFalse(neverOff.bool(forKey = off))
        neverOff.set(true, forKey = optOut)
        NotificationDevicePolicy.carryDeviceAlertsOff(neverOff)
        assertFalse("An account's off written later is its own", neverOff.bool(forKey = off))
    }

    @Test
    fun anOffWrittenByASignOutIsTakenBackOnceAndThePersonsOwnBecomesAQuestion() {
        val optOut = NotificationDeviceKeys.OPT_OUT
        val owner = NotificationDeviceKeys.OWNER
        val demo = NotificationDeviceKeys.DEMO
        // A sign-out never touched the demo's switch: notifications come back for whoever signs in.
        for (values in listOf(mapOf<String, Any>(optOut to true), mapOf<String, Any>(optOut to true, demo to true))) {
            val signedOut = MemoryDefaults(values.toMutableMap())
            NotificationDevicePolicy.repairAccountChangeOptOut(signedOut)
            assertFalse(signedOut.bool(forKey = optOut))
            assertNull(signedOut.string(forKey = owner))
        }
        // The person's own off switched the demo's off too: the next account is asked, not signed up.
        val chosen = MemoryDefaults(mutableMapOf(optOut to true, demo to false))
        NotificationDevicePolicy.repairAccountChangeOptOut(chosen)
        assertFalse(chosen.bool(forKey = optOut))
        assertFalse(NotificationDevicePolicy.belongs(UUID.randomUUID(), chosen.string(forKey = owner)?.let(::uuid)))
        // An off made since the owner is kept is the person's, and the repair runs once.
        val kept = MemoryDefaults(mutableMapOf(optOut to true, owner to UUID.randomUUID().uuidString))
        NotificationDevicePolicy.repairAccountChangeOptOut(kept)
        assertTrue(kept.bool(forKey = optOut))
        val repaired = MemoryDefaults(mutableMapOf(optOut to true))
        NotificationDevicePolicy.repairAccountChangeOptOut(repaired)
        repaired.set(true, forKey = optOut)
        NotificationDevicePolicy.repairAccountChangeOptOut(repaired)
        assertTrue(repaired.bool(forKey = optOut))
    }

    @Test
    fun invitationWaitsForPermissionCheckAndARealAccountWithParcels() {
        assertTrue(invitation())
        assertFalse(invitation(status = null))
        assertFalse(invitation(isAuthenticated = false))
        assertFalse(invitation(isDemo = true))
        assertFalse(invitation(hasParcels = false))
    }

    @Test
    fun invitationRespectsPermissionAndPreviousChoices() {
        assertFalse(invitation(status = NotificationAuthorizationStatus.Denied))
        assertFalse(invitation(status = NotificationAuthorizationStatus.Ephemeral))
        assertFalse(invitation(enabled = true))
        assertFalse(invitation(optedOut = true))
        assertFalse(invitation(dismissed = true))
        // Permission alone does not mean the server has a working push registration.
        assertTrue(invitation(status = NotificationAuthorizationStatus.Authorized))
        assertTrue(invitation(status = NotificationAuthorizationStatus.Provisional))
        // A token on its way to this account needs no question.
        assertFalse(invitation(status = NotificationAuthorizationStatus.Authorized, registering = true))
    }

    @Test
    fun invitationAsksAgainOnceTheTokenFailsToRegister() {
        val user = UUID.randomUUID()
        val authorized = NotificationAuthorizationStatus.Authorized
        fun registering(owner: UUID?, failed: Boolean) = NotificationDevicePolicy.isRegistering(authorized, user, owner, failed)
        assertTrue(registering(owner = null, failed = false))
        assertTrue(registering(owner = user, failed = false))
        assertFalse(registering(owner = UUID.randomUUID(), failed = false))
        assertFalse(NotificationDevicePolicy.isRegistering(NotificationAuthorizationStatus.NotDetermined, user, user, failed = false))
        // Permission and the account alone do not make a token arrive: once its registration fails, the reader can try.
        assertFalse(registering(owner = user, failed = true))
        assertTrue(invitation(status = authorized, registering = registering(owner = user, failed = true)))
    }

    @Test
    fun invitationDismissalPersistsPerAccount() {
        val defaults = MemoryDefaults()
        val user = UUID.randomUUID()
        assertFalse(NotificationInvitationPreference.isDismissed(user, defaults))
        NotificationInvitationPreference.dismiss(user, defaults)
        assertTrue(NotificationInvitationPreference.isDismissed(user, MemoryDefaults(defaults.values)))
        assertFalse(NotificationInvitationPreference.isDismissed(UUID.randomUUID(), defaults))
    }

    @Test
    fun invitationPreservesPreviousOnboardingChoice() {
        val defaults = MemoryDefaults()
        defaults.set(true, forKey = "sdt.notificationOnboardingCompleted.v1")
        assertTrue(NotificationInvitationPreference.isDismissed(UUID.randomUUID(), defaults))
    }

    @Test
    fun savingPresetHoldsNoEmailChoice() {
        // The email switch saves on its own, so a preset saved later can't put back a choice made since.
        for (choice in listOf(true, false, null)) {
            val saved = preferences(email = choice)
            var draft = NotificationPreferencesDraft(preferences = saved)
            assertEquals(NotificationPreset.Important, draft.preset)
            draft = draft.copy(preset = NotificationPreset.DeliveryDay)
            val next = draft.preferences(timezone = saved.timezone)
            assertEquals(NotificationPreset.DeliveryDay.stages, next.enabledStages)
            assertNull(next.emailOnDelivery)
            assertNull(next.emailAvailable)
        }
    }

    @Test
    fun requestsLeaveOutWhatTheyDoNotChange() {
        val notifications = ApiJson.encodeToJsonElement(PackageNotificationRequest.serializer(), PackageNotificationRequest(muted = true)).jsonObject
        assertEquals(setOf("muted"), notifications.keys)
        assertEquals(true, notifications.boolean("muted"))
        val email = ApiJson.encodeToJsonElement(PackageNotificationRequest.serializer(), PackageNotificationRequest(emailMuted = false)).jsonObject
        assertEquals(setOf("emailMuted"), email.keys)
        assertEquals(false, email.boolean("emailMuted"))
    }

    private fun JsonObject.boolean(key: String): Boolean? = (this[key] as? JsonPrimitive)?.boolean

    @Test
    fun nothingAboutEmailShowsInTheDemoOrUntilTheServerCanWriteToTheAccount() {
        val address = "alex@example.com"
        val email = DeliveryEmail(isDemo = false, preferences = preferences(email = true), address = " $address\n")
        assertEquals(address, email?.address)
        assertEquals(true, email?.isOn)
        assertNull(DeliveryEmail(isDemo = true, preferences = preferences(email = true), address = address))
        assertNull(DeliveryEmail(isDemo = false, preferences = null, address = address))
        assertNull(DeliveryEmail(isDemo = false, preferences = preferences(email = true, available = false), address = address))
        // A server from before the email says nothing about it.
        assertNull(DeliveryEmail(isDemo = false, preferences = preferences(email = null, available = null), address = address))
        assertNull(DeliveryEmail(isDemo = false, preferences = preferences(email = true), address = null))
        assertNull(DeliveryEmail(isDemo = false, preferences = preferences(email = true), address = "  "))
    }

    @Test
    fun bellOpensAlertsOnlyWhileTheEmailIsOnAndTheParcelIsOnItsWay() {
        val on = email(true)
        val off = email(false)
        val unchosen = email(null)
        for (stage in TrackingStage.entries) {
            val parcel = parcel(stage)
            assertEquals(stage.rawValue, stage != TrackingStage.Delivered && stage != TrackingStage.Returned, on.bellOpensAlerts(parcel))
            assertFalse(stage.rawValue, off.bellOpensAlerts(parcel))
            assertFalse(stage.rawValue, unchosen.bellOpensAlerts(parcel))
        }
        // A parcel no carrier has announced yet is still on its way.
        assertTrue(on.bellOpensAlerts(parcel(null)))
        // So is a held return, which the carrier still scans on its way back and the server still alerts about.
        val held = parcel(TrackingStage.Returned).copy(carrierData = CarrierData(returnHeld = true))
        assertTrue(on.bellOpensAlerts(held))
        assertFalse(off.bellOpensAlerts(held))
        // So is a return read lately, which the server follows a while in case the carrier calls it off, until then.
        val followed = parcel(TrackingStage.Returned).copy(carrierData = CarrierData(returnFollowedUntil = "2999-01-01T00:00:00Z"))
        assertTrue(on.bellOpensAlerts(followed))
        assertFalse(off.bellOpensAlerts(followed))
        assertFalse(on.bellOpensAlerts(followed.copy(carrierData = CarrierData(returnFollowedUntil = "2000-01-01T00:00:00Z"))))
        // A delivery only a tracking service reported keeps a link's alerts, not the account's email, which was sent.
        val unconfirmed = parcel(TrackingStage.Delivered).copy(carrierData = CarrierData(unconfirmedDeliveryUntil = "2999-01-01T00:00:00Z"))
        assertFalse(unconfirmed.isOver())
        assertFalse(on.bellOpensAlerts(unconfirmed))
        assertFalse(on.bellOpensAlerts(parcel(TrackingStage.Returned)))
    }

    @Test
    fun emailIsOfferedOnlyOnADeliveredParcelWhileTheAccountHasNeverChosen() {
        val on = email(true)
        val off = email(false)
        val unchosen = email(null)
        for (stage in TrackingStage.entries) {
            val parcel = parcel(stage)
            assertEquals(stage.rawValue, stage == TrackingStage.Delivered, unchosen.isOffered(parcel))
            assertFalse(stage.rawValue, on.isOffered(parcel))
            assertFalse(stage.rawValue, off.isOffered(parcel))
        }
        assertFalse(unchosen.isOffered(parcel(null)))
    }

    @Test
    fun bellOfAParcelWithAlertsIsStruckThroughOnlyWhenBothAreOff() {
        var parcel = parcel(TrackingStage.InTransit)
        assertFalse(parcel.allAlertsMuted)
        parcel = parcel.copy(notificationsMuted = true)
        // No email mute from the server or a saved list counts as not muted.
        assertNull(parcel.emailMuted)
        assertFalse(parcel.allAlertsMuted)
        parcel = parcel.copy(emailMuted = false)
        assertFalse(parcel.allAlertsMuted)
        parcel = parcel.copy(emailMuted = true)
        assertTrue(parcel.allAlertsMuted)
        parcel = parcel.copy(notificationsMuted = false)
        assertFalse(parcel.allAlertsMuted)
    }

    @Test
    fun exampleEmailOpensOnTheSiteInTheAppLanguage() {
        val site = "https://peek.example"
        assertEquals("https://peek.example/email/example?lang=de", DeliveryEmail.exampleUrl(site = site, language = AppLanguage.De))
        assertEquals(
            "http://localhost:3000/email/example?lang=en",
            DeliveryEmail.exampleUrl(site = "http://localhost:3000/", language = AppLanguage.En),
        )
        // The in-app browser opens web addresses only.
        for (other in listOf("peek.example", "file:///private/example", "peekdeliverytracker://p/example")) {
            assertNotNull(other, UrlComponents.parse(other)?.url)
            assertNull(other, DeliveryEmail.exampleUrl(site = other, language = AppLanguage.En))
        }
    }

    /**
     * The JSON is ApiJson's, which writes the API's own keys (`email_muted`) where `JSONEncoder.deliveryTracker`
     * writes the property's name (`emailMuted`): the saved list leaves out both.
     */
    @Test
    fun parcelsSavedBeforeTheEmailKeepDecoding() {
        val list = ListSerializer(Parcel.serializer())
        var parcel = parcel(TrackingStage.InTransit)
        val saved = ApiJson.encodeToString(list, listOf(parcel))
        assertFalse(saved.contains("emailMuted"))
        assertFalse(saved.contains("email_muted"))
        val restored = ApiJson.decodeFromString(list, saved).first()
        assertNull(restored.emailMuted)
        assertFalse(restored.isEmailMuted)
        assertEquals(parcel, restored)

        parcel = parcel.copy(emailMuted = true)
        val muted = ApiJson.decodeFromString(list, ApiJson.encodeToString(list, listOf(parcel)))
        assertEquals(true, muted.firstOrNull()?.emailMuted)

        val row = """
        {"id":"${parcel.id.uuidString}","tracking_number":"1Z999AA10123456784","label":"Test parcel","carrier":"ups",
         "created_at":"2026-08-01T10:00:00Z","sync_status":"ok","notifications_muted":false,"email_muted":true}
        """
        assertTrue(ApiJson.decodeFromString(Parcel.serializer(), row).isEmailMuted)
    }

    @Test
    fun demoParcelsKeepDecodingWithAnEmailMute() {
        val defaults = MemoryDefaults()
        val repo = DemoRepository(defaults, language = { AppLanguage.En })
        val parcels = repo.list()
        assertTrue(parcels.all { it.emailMuted == null })
        val first = parcels.first()
        assertEquals(true, repo.setEmailMuted(first.id, muted = true).emailMuted)
        val reopened = DemoRepository(defaults, language = { AppLanguage.En }).list()
        assertEquals(parcels.size, reopened.size)
        assertEquals(true, reopened.first { it.id == first.id }.emailMuted)
        // The demo's preferences say nothing about email, so nothing about it shows there.
        assertNull(repo.notificationPreferences.emailAvailable)
        assertNull(repo.notificationPreferences.emailOnDelivery)
    }

    private fun preferences(email: Boolean?, available: Boolean? = true): NotificationPreferences = NotificationPreferences(
        enabledStages = NotificationPreset.Important.stages, timezone = "Europe/Zurich",
        emailOnDelivery = email, emailAvailable = available,
    )

    private fun email(choice: Boolean?): DeliveryEmail {
        val email = DeliveryEmail(isDemo = false, preferences = preferences(email = choice), address = "alex@example.com")
        assertNotNull(email)
        return email!!
    }

    /** A made-up parcel whose latest scan is at the given stage, or with no scan at all. */
    private fun parcel(stage: TrackingStage?, label: String = "Test parcel"): Parcel {
        val id = UUID.randomUUID()
        val events = stage?.let {
            listOf(
                TrackingEvent(
                    id = UUID.randomUUID(), packageId = id, stage = it, description = "Update", occurredAt = "2026-09-06T10:00:00Z",
                ),
            )
        } ?: emptyList()
        return Parcel(
            id = id, trackingNumber = "1Z999AA10123456784", label = label, carrier = CarrierId.Ups,
            createdAt = "2026-08-01T10:00:00Z", syncStatus = SyncStatus.Ok, notificationsMuted = false, trackingEvents = events,
        )
    }

    private fun invitation(
        isAuthenticated: Boolean = true,
        isDemo: Boolean = false,
        hasParcels: Boolean = true,
        status: NotificationAuthorizationStatus? = NotificationAuthorizationStatus.NotDetermined,
        enabled: Boolean = false,
        optedOut: Boolean = false,
        dismissed: Boolean = false,
        registering: Boolean = false,
    ): Boolean = NotificationInvitationPolicy.shouldPresent(
        isAuthenticated = isAuthenticated, isDemo = isDemo, hasParcels = hasParcels,
        status = status, enabled = enabled, optedOut = optedOut, dismissed = dismissed, registering = registering,
    )
}
