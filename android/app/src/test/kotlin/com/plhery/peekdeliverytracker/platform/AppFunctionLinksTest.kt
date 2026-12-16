package com.plhery.peekdeliverytracker.platform

import android.app.Application
import android.content.ComponentName
import android.content.Intent
import android.net.Uri
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.MainActivity
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesInbox
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class AppFunctionLinksTest {
    private val app = ApplicationProvider.getApplicationContext<Application>()

    @Test
    fun aParcelsPageOpensItAndIsCountedByItsFunction() {
        val id = UUID.fromString("5f0c1d2e-3a4b-4c5d-8e6f-7a8b9c0d1e2f")
        val intent = AppFunctionLinks.intent(app, Uri.parse("peekdeliverytracker://parcel/$id"), AppFunctionLinks.OPEN_PARCEL)
        assertEquals(Intent.ACTION_VIEW, intent.action)
        assertEquals(ComponentName(app, MainActivity::class.java), intent.component)

        val opened = mutableListOf<String>()
        var links = 0
        val inbox = DeliveriesInbox(opened = { links++ }, functionOpened = { opened += it })
        inbox.follow(intent)
        assertEquals(id, inbox.parcel.value)
        assertEquals(listOf(AppFunctionLinks.OPEN_PARCEL), opened)
        assertEquals(1, links)
    }

    @Test
    fun addOpensWithTheTrackingNumberAndIsCountedByItsFunction() {
        val link = Uri.Builder().scheme("peekdeliverytracker").authority("add").appendQueryParameter("tracking", "1Z 999 & AA").build()
        val opened = mutableListOf<String>()
        val inbox = DeliveriesInbox(functionOpened = { opened += it })
        inbox.follow(AppFunctionLinks.intent(app, link, AppFunctionLinks.ADD_PARCEL))
        assertEquals("1Z 999 & AA", inbox.add.value?.trackingInput)
        assertEquals(false, inbox.add.value?.shortcut)
        assertEquals(listOf(AppFunctionLinks.ADD_PARCEL), opened)
    }

    @Test
    fun aLinkWithoutOneOfTheFunctionsIsNotCounted() {
        val link = Uri.parse("peekdeliverytracker://add?tracking=1Z")
        val opened = mutableListOf<String>()
        val inbox = DeliveriesInbox(functionOpened = { opened += it })
        inbox.follow(Intent(Intent.ACTION_VIEW, link, app, MainActivity::class.java))
        inbox.follow(AppFunctionLinks.intent(app, link, "delete-parcel"))
        assertEquals(emptyList<String>(), opened)
        assertNull(AppFunctionLinks.function(Intent(Intent.ACTION_VIEW, link)))
    }
}
