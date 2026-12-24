package com.plhery.peekdeliverytracker.ui.deliveries

import android.Manifest
import android.app.Activity
import android.content.ClipData
import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.database.Cursor
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.provider.MediaStore
import android.view.accessibility.AccessibilityManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.LocalActivityResultRegistryOwner
import androidx.activity.result.ActivityResultRegistry
import androidx.activity.result.ActivityResultRegistryOwner
import androidx.activity.result.contract.ActivityResultContract
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.click
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.core.app.ActivityOptionsCompat
import androidx.lifecycle.Lifecycle
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.NoteFileAddress
import com.plhery.peekdeliverytracker.core.NoteFileError
import com.plhery.peekdeliverytracker.core.NoteFileProblem
import com.plhery.peekdeliverytracker.core.NoteFileUpload
import com.plhery.peekdeliverytracker.core.ParcelMenuItem
import com.plhery.peekdeliverytracker.core.api.EmailNote
import com.plhery.peekdeliverytracker.core.api.EmailNoteItemsItem
import com.plhery.peekdeliverytracker.core.api.PackageFile
import com.plhery.peekdeliverytracker.core.api.PackageFileType
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.Recreation
import com.plhery.peekdeliverytracker.ui.RootHost
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.IOException
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowContentResolver

/**
 * A parcel's private note: its card on the page, its words made links and folded after four lines, the mark on its
 * card in the list; its sheet from the card's menu over the parcel's page and from the page's pen, saved, left as it
 * was, failed, deleted with its Undo; what is left to type, where a guest's note is kept; files going up, failing with
 * their reason or kept for another try, removed from the sheet or from their tile's menu with their Undo, no more than
 * five, and no more photos chosen than there is room for; a photo full screen, saved with a word for it or not; what the shop's email said, kept in the note or removed; the
 * line on a code from an email no carrier has confirmed yet, and its counts.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ParcelNoteTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState

    private val gift get() = DemoCards.parcel("Birthday gift").id

    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 7), email = "reader@example.com"))

    private val receipt = PackageFile(
        id = UUID(0, 41), name = "receipt.pdf", contentType = PackageFileType.ApplicationPdf, size = 120_000,
        createdAt = "2026-11-20T10:00:00.000Z", url = NoteFileAddress.DEMO + "receipt", expiresAt = NoteFileAddress.NEVER,
    )

    private fun photo(index: Int) = PackageFile(
        id = UUID(0, 50L + index), name = "box-$index.jpg", contentType = PackageFileType.ImageJpeg, size = 800_000, width = 1200, height = 900,
        createdAt = "2026-11-20T10:00:00.000Z", url = NoteFileAddress.DEMO + "box-$index", expiresAt = NoteFileAddress.NEVER,
    )

    /**
     * The demo's parcels, the gift with `note` and `files`, in an account or as a guest; the other apps asked through
     * `registry` where it is given.
     */
    private fun show(
        note: String? = null,
        files: List<PackageFile>? = null,
        guest: Boolean = false,
        registry: ActivityResultRegistry? = null,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        val parcels = DemoCards.parcels().map { if (it.label.startsWith("Birthday gift")) it.copy(note = note, files = files) else it }
        source = FakeDeliveries(parcels, reader).apply {
            isGuest = guest
            prepare()
        }
        compose.waitsForMaps()
        compose.setContent {
            val owner = registry?.let {
                object : ActivityResultRegistryOwner {
                    override val activityResultRegistry: ActivityResultRegistry = it
                }
            } ?: checkNotNull(LocalActivityResultRegistryOwner.current)
            CompositionLocalProvider(LocalActivityResultRegistryOwner provides owner, LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = reader, source = source, reduceMotion = false)
            }
        }
        compose.waitForIdle()
    }

    private fun settle(millis: Long = 1_000) {
        compose.mainClock.advanceTimeBy(millis)
        compose.waitForIdle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun count(tag: String): Int = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().size

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun tap(tag: String) {
        node(tag).performSemanticsAction(SemanticsActions.OnClick)
        compose.waitForIdle()
    }

    private fun shows(tag: String, text: String): Boolean =
        compose.onAllNodes(hasText(text, substring = true) and (hasTestTag(tag) or hasAnyAncestor(hasTestTag(tag)))).fetchSemanticsNodes().isNotEmpty()

    /** The note's toast, which TalkBack reads as one: what it says. */
    private fun toast(): SemanticsNodeInteraction = compose.onNode(hasTestTag(INLINE_TOAST) and hasAnyAncestor(hasTestTag(PARCEL_NOTE_TOAST)))

    private fun toastSays(text: String): Boolean =
        compose.onAllNodes(hasTestTag(INLINE_TOAST) and hasAnyAncestor(hasTestTag(PARCEL_NOTE_TOAST)) and hasContentDescription(text, substring = true))
            .fetchSemanticsNodes().isNotEmpty()

    private fun editable(tag: String): String? = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text

    private fun parcel(): Parcel = source.parcels.value.first { it.id == gift }

    private fun openPage() {
        compose.openCard("Birthday gift")
        settle()
    }

    /** The gift's page, then its note's pen. */
    private fun openSheetOnPage() {
        openPage()
        node(PARCEL_NOTE_CARD).performScrollTo()
        tap(PARCEL_NOTE_EDIT)
        settle()
    }

    private fun openMenu() {
        compose.onNodeWithTag(PARCEL_LIST).performScrollToNode(cardNamed("Birthday gift"))
        compose.card("Birthday gift").performTouchInput { longClick() }
        compose.waitForIdle()
    }

    /** "Add a note" on the gift's card: its page opens, then the note's sheet over it. */
    private fun addNoteFromCard() {
        openMenu()
        tap(menuItemTag(ParcelMenuItem.AddNote))
        settle(2_000)
    }

    private fun type(text: String) {
        node(PARCEL_NOTE_FIELD).performTextReplacement(text)
        compose.waitForIdle()
    }

    private fun outcomes(name: String): List<DeliveryAnalytics.Outcome?> = source.actions.indices.filter { source.actions[it] == name }.map { source.outcomes[it] }

    private fun reasons(name: String): List<String?> = source.actions.indices.filter { source.actions[it] == name }.map { source.reasons[it] }

    /**
     * Chooses the photos `names`, each read and its tile's picture made as this returns: the picture is made off the
     * main thread, which waitForIdle doesn't wait for, and the tile is given its size as the file then goes up.
     */
    private fun add(vararg names: String) {
        compose.runOnUiThread {
            source.notes.add(
                source, parcel(),
                names.map { name -> NotePick(name, pdf = false) { NoteFileUpload(byteArrayOf(1, 2, 3), name, PackageFileType.ImageJpeg, 10, 10) } },
            )
        }
        compose.waitUntil(10_000) { source.notes.uploads(gift).all { it.size != null } }
        compose.waitForIdle()
    }

    // The card and the mark.

    @Test
    fun aNotedParcelsPageShowsItsNoteWithLinksAndFoldsItAfterFourLines() {
        val long = (1..12).joinToString("\n") { "Line $it" } + "\nOrder at https://example.com/order"
        show(note = long)
        openPage()
        assertTrue(exists(PARCEL_NOTE_CARD))
        assertTrue(shows(PARCEL_NOTE_CARD, "Your note"))
        assertTrue(shows(PARCEL_NOTE_TEXT, "Line 1"))
        assertTrue(exists(PARCEL_NOTE_MORE))
        assertTrue(shows(PARCEL_NOTE_MORE, "More"))
        tap(PARCEL_NOTE_MORE)
        assertTrue(shows(PARCEL_NOTE_MORE, "Less"))
    }

    @Test
    fun aParcelWithoutANoteHasNoCard() {
        show()
        openPage()
        assertFalse(exists(PARCEL_NOTE_CARD))
    }

    @Test
    fun aNotedCardSaysSoToTalkBackAfterItsName() {
        show(note = "Door code 1234")
        val label = compose.card("Birthday gift").fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentDescription)?.joinToString()
        assertTrue(label.orEmpty(), label.orEmpty().contains("Birthday gift 🎁, has a note"))
        assertEquals("note.text", noteMarkSymbol(parcel()))
        assertEquals("paperclip", noteMarkSymbol(parcel().copy(files = listOf(receipt))))
        assertNull(noteMarkSymbol(parcel().copy(note = null)))
    }

    // The sheet.

    @Test
    fun theCardsMenuAddsANoteOnItsPage() {
        show()
        addNoteFromCard()
        // The parcel's page opens, then the sheet over it, as on the iPhone.
        assertEquals(gift, deliveries.navigator.navigation.shown)
        assertTrue(exists(PARCEL_NOTE_SHEET))
        assertEquals(gift, deliveries.noting?.parcelId)
        assertEquals(gift, deliveries.noting?.pageId)
        assertNull(deliveries.noteAsked)
        assertTrue(shows(PARCEL_NOTE_LOCK, "Only you can see it"))
        assertFalse(exists(PARCEL_NOTE_DELETE))
        type("  Blue box, door code 1234  ")
        tap(PARCEL_NOTE_SAVE)
        settle()
        assertEquals(listOf(gift to "Blue box, door code 1234"), source.notesSaved)
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Success), outcomes("parcel-note-save"))
        assertFalse(exists(PARCEL_NOTE_SHEET))
        assertNull(deliveries.noting)
        // Its card on the page shows it.
        assertTrue(shows(PARCEL_NOTE_TEXT, "Blue box, door code 1234"))
    }

    @Test
    fun thePenOpensThePagesNoteAndSavingItUnchangedSendsNothing() {
        show(note = "Door code 1234")
        openSheetOnPage()
        assertTrue(exists(PARCEL_NOTE_SHEET))
        assertEquals(gift, deliveries.noting?.pageId)
        assertEquals("Door code 1234", editable(PARCEL_NOTE_FIELD))
        assertTrue(exists(PARCEL_NOTE_DELETE))
        tap(PARCEL_NOTE_SAVE)
        settle()
        assertEquals(emptyList<Any>(), source.notesSaved)
        assertFalse(exists(PARCEL_NOTE_SHEET))
    }

    @Test
    fun aFailedSaveSaysSoAndKeepsTheSheetOpen() {
        show(note = "Door code 1234") { failure = IOException("offline") }
        openSheetOnPage()
        type("Door code 5678")
        tap(PARCEL_NOTE_SAVE)
        settle()
        assertTrue(exists(PARCEL_NOTE_SHEET))
        assertTrue(shows(PARCEL_NOTE_FAILED, "Couldn’t save the note."))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Error), outcomes("parcel-note-save"))
        // Typing again clears it.
        type("Door code 56789")
        assertFalse(exists(PARCEL_NOTE_FAILED))
    }

    @Test
    fun theCountShowsForTheLastHundredCharactersAndTheFieldStopsAtAThousand() {
        show()
        addNoteFromCard()
        type("a".repeat(800))
        assertFalse(exists(PARCEL_NOTE_COUNT))
        type("a".repeat(950))
        assertTrue(shows(PARCEL_NOTE_COUNT, "50 characters left"))
        type("a".repeat(1_200))
        assertEquals(1_000, editable(PARCEL_NOTE_FIELD)?.length)
    }

    @Test
    fun aGuestIsToldTheirNoteStaysOnThisDevice() {
        show(guest = true)
        addNoteFromCard()
        assertTrue(shows(PARCEL_NOTE_LOCK, "Kept on this device only."))
    }

    // What the shop's email said.

    private val said = EmailNote(
        items = listOf(EmailNoteItemsItem("Wool socks", 2, "Green"), EmailNoteItemsItem("Gift card", 1)),
        order = "SYN-1042", pickupCode = "4471", returnDays = 30,
    )

    private val saidLines = "2 × Wool socks, Green\n1 × Gift card\nOrder SYN-1042\nPickup code: 4471\nReturn within 30 days"

    private fun showSaid(note: String? = null, guest: Boolean = false, demo: Boolean = false, prepare: FakeDeliveries.() -> Unit = {}) {
        val parcels = DemoCards.parcels().map { if (it.label.startsWith("Birthday gift")) it.copy(note = note, emailNote = said) else it }
        val state = if (demo) AuthenticationState.Demo else reader
        source = FakeDeliveries(parcels, state).apply {
            isGuest = guest
            prepare()
        }
        compose.waitsForMaps()
        compose.setContent {
            androidx.compose.runtime.CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = state, source = source, reduceMotion = false)
            }
        }
        compose.waitForIdle()
        openPage()
        if (exists(PARCEL_NOTE_CARD)) node(PARCEL_NOTE_CARD).performScrollTo()
    }

    private fun enabled(tag: String): Boolean = !node(tag).fetchSemanticsNode().config.contains(SemanticsProperties.Disabled)

    private fun top(tag: String): Float = node(tag).fetchSemanticsNode().positionInRoot.y

    @Test
    fun anEmailNoteShowsAtTheTopOfTheCardALineEachEvenWithoutANote() {
        showSaid()
        assertTrue(exists(PARCEL_NOTE_CARD))
        assertTrue(shows(PARCEL_NOTE_CARD, "Your note"))
        assertTrue(exists(PARCEL_NOTE_EDIT))
        assertTrue(shows(PARCEL_NOTE_EMAIL, "From your email"))
        for (line in saidLines.split("\n")) assertTrue(line, shows(PARCEL_NOTE_EMAIL, line))
        assertTrue(shows(PARCEL_NOTE_EMAIL_KEEP, "Keep in my note"))
        assertTrue(shows(PARCEL_NOTE_EMAIL_REMOVE, "Remove"))
        assertFalse(exists(PARCEL_NOTE_TEXT))
        assertFalse(exists(PARCEL_NOTE_EMAIL_FAILED))
        // It doesn't make a note of its own: the list's card has no mark.
        assertNull(noteMarkSymbol(parcel()))
    }

    @Test
    fun anEmailNoteStandsAboveTheReadersOwnWords() {
        showSaid(note = "Door code 1234")
        assertTrue(top(PARCEL_NOTE_EDIT) < top(PARCEL_NOTE_EMAIL))
        assertTrue(top(PARCEL_NOTE_EMAIL) < top(PARCEL_NOTE_TEXT))
    }

    /** TalkBack reads the title and the lines as one, the title as a heading, then each button by its words. */
    @Test
    fun talkBackReadsTheBlockAsOneWithItsTitleThenItsButtons() {
        showSaid()
        val block = compose.onAllNodes(hasText("From your email", substring = true) and hasAnyAncestor(hasTestTag(PARCEL_NOTE_EMAIL)))
            .fetchSemanticsNodes().single()
        val words = block.config.getOrNull(SemanticsProperties.Text)?.map { it.text }.orEmpty()
        assertEquals(listOf("From your email") + saidLines.split("\n"), words)
        assertEquals(Role.Button, node(PARCEL_NOTE_EMAIL_KEEP).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Role))
        assertEquals(Role.Button, node(PARCEL_NOTE_EMAIL_REMOVE).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Role))
    }

    @Test
    fun keepPutsTheLinesUnderTheNoteAndRemovesThemInOneChange() {
        showSaid(note = "Door code 1234  \n")
        tap(PARCEL_NOTE_EMAIL_KEEP)
        settle()
        assertEquals(listOf(gift to "Door code 1234\n\n$saidLines"), source.emailNotesRemoved)
        assertEquals(emptyList<Any>(), source.notesSaved)
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Success), outcomes("parcel-email-note-keep"))
        assertFalse(exists(PARCEL_NOTE_EMAIL))
        assertTrue(shows(PARCEL_NOTE_TEXT, "Order SYN-1042"))
    }

    @Test
    fun keepWithoutANoteMakesTheLinesTheNote() {
        showSaid()
        tap(PARCEL_NOTE_EMAIL_KEEP)
        settle()
        assertEquals(listOf(gift to saidLines), source.emailNotesRemoved)
        assertTrue(exists(PARCEL_NOTE_CARD))
        assertTrue(shows(PARCEL_NOTE_TEXT, "2 × Wool socks, Green"))
    }

    @Test
    fun removeTakesTheBlockAwayAndWithNoNoteTheCardGoesToo() {
        showSaid()
        tap(PARCEL_NOTE_EMAIL_REMOVE)
        settle()
        assertEquals(listOf(gift to null), source.emailNotesRemoved)
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Success), outcomes("parcel-email-note-remove"))
        assertNull(parcel().emailNote)
        assertFalse(exists(PARCEL_NOTE_CARD))
    }

    @Test
    fun aFailedChangeSaysSoAndKeepsTheBlock() {
        showSaid(note = "Door code 1234") { failure = IOException("offline") }
        tap(PARCEL_NOTE_EMAIL_REMOVE)
        settle()
        assertTrue(exists(PARCEL_NOTE_EMAIL))
        assertTrue(shows(PARCEL_NOTE_EMAIL_FAILED, "Couldn’t change it. Try again."))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Error), outcomes("parcel-email-note-remove"))
        assertEquals(said, parcel().emailNote)
        // Another try clears it, and goes through.
        source.failure = null
        tap(PARCEL_NOTE_EMAIL_KEEP)
        settle()
        assertFalse(exists(PARCEL_NOTE_EMAIL_FAILED))
        assertFalse(exists(PARCEL_NOTE_EMAIL))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Success), outcomes("parcel-email-note-keep"))
    }

    @Test
    fun whileAChangeIsOnItsWayNeitherButtonActs() {
        showSaid { removingEmailNote = CompletableDeferred() }
        tap(PARCEL_NOTE_EMAIL_REMOVE)
        assertFalse(enabled(PARCEL_NOTE_EMAIL_KEEP))
        assertFalse(enabled(PARCEL_NOTE_EMAIL_REMOVE))
        compose.runOnUiThread { source.removingEmailNote!!.complete(Unit) }
        settle()
        assertEquals(listOf(gift to null), source.emailNotesRemoved)
    }

    /** While the deleted note waits for its Undo its words aren't the note's: Keep waits too, and Remove still acts. */
    @Test
    fun keepWaitsWhileADeletedNoteWaitsForItsUndo() {
        showSaid(note = "Door code 1234")
        tap(PARCEL_NOTE_EDIT)
        settle()
        tap(PARCEL_NOTE_DELETE)
        settle()
        assertTrue(toastSays("Note deleted."))
        assertTrue(exists(PARCEL_NOTE_EMAIL))
        assertFalse(exists(PARCEL_NOTE_TEXT))
        assertFalse(enabled(PARCEL_NOTE_EMAIL_KEEP))
        assertTrue(enabled(PARCEL_NOTE_EMAIL_REMOVE))
        toast().performSemanticsAction(SemanticsActions.OnClick)
        compose.waitForIdle()
        assertTrue(enabled(PARCEL_NOTE_EMAIL_KEEP))
    }

    @Test
    fun aGuestsParcelShowsNoEmailNote() {
        showSaid(guest = true)
        assertFalse(exists(PARCEL_NOTE_EMAIL))
        assertFalse(exists(PARCEL_NOTE_CARD))
    }

    @Test
    fun theDemosParcelShowsNoEmailNote() {
        showSaid(note = "Door code 1234", demo = true)
        assertTrue(exists(PARCEL_NOTE_CARD))
        assertFalse(exists(PARCEL_NOTE_EMAIL))
    }

    // A code from an email that no carrier has confirmed yet.

    private val toVerifyLine = "Peek isn’t sure this code from your email is a tracking number: if no carrier knows it within a week, Peek archives it."

    /** The gift's page, the gift marked to verify when `marked`, with what its email said when `said`. */
    private fun showToVerify(marked: Boolean = true, said: Boolean = false, note: String? = null, guest: Boolean = false, demo: Boolean = false, prepare: FakeDeliveries.() -> Unit = {}) {
        val emailNote = this.said.takeIf { said }
        val parcels = DemoCards.parcels().map {
            if (it.label.startsWith("Birthday gift")) it.copy(note = note, emailNote = emailNote, toVerify = true.takeIf { marked }) else it
        }
        val state = if (demo) AuthenticationState.Demo else reader
        source = FakeDeliveries(parcels, state).apply {
            isGuest = guest
            prepare()
        }
        compose.waitsForMaps()
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = state, source = source, reduceMotion = false)
            }
        }
        compose.waitForIdle()
        openPage()
        if (exists(PARCEL_NOTE_CARD)) node(PARCEL_NOTE_CARD).performScrollTo()
    }

    private fun shownCount(): Int = source.actions.count { it == TO_VERIFY_SHOWN }

    private fun actedCount(): Int = source.actions.count { it == TO_VERIFY_ACTED }

    private fun choose(item: ParcelMenuItem) {
        node(PAGE_MENU_BUTTON).performClick()
        settle()
        node(menuItemTag(item)).performClick()
        settle()
    }

    @Test
    fun aMarkedParcelsPageSaysSoAtTheTopOfTheCardEvenWithoutANote() {
        showToVerify()
        assertTrue(exists(PARCEL_NOTE_CARD))
        assertTrue(shows(PARCEL_NOTE_TO_VERIFY, toVerifyLine))
        assertFalse(exists(PARCEL_NOTE_EMAIL))
        assertFalse(exists(PARCEL_NOTE_TEXT))
        // It doesn't make a note of its own: the list's card has no mark.
        assertNull(noteMarkSymbol(parcel()))
    }

    @Test
    fun theLineStandsAboveWhatTheEmailSaidAndTheReadersWords() {
        showToVerify(said = true, note = "Door code 1234")
        assertTrue(top(PARCEL_NOTE_EDIT) < top(PARCEL_NOTE_TO_VERIFY))
        assertTrue(top(PARCEL_NOTE_TO_VERIFY) < top(PARCEL_NOTE_EMAIL))
        assertTrue(top(PARCEL_NOTE_EMAIL) < top(PARCEL_NOTE_TEXT))
    }

    @Test
    fun anUnmarkedParcelHasNoLineAndNothingCounted() {
        showToVerify(marked = false)
        assertFalse(exists(PARCEL_NOTE_TO_VERIFY))
        assertFalse(exists(PARCEL_NOTE_CARD))
        choose(ParcelMenuItem.Archive)
        assertEquals(listOf(gift), source.archived)
        assertEquals(0, shownCount())
        assertEquals(0, actedCount())
    }

    @Test
    fun aGuestsParcelShowsNoLine() {
        showToVerify(guest = true)
        assertFalse(exists(PARCEL_NOTE_TO_VERIFY))
        assertEquals(0, shownCount())
    }

    @Test
    fun theDemosParcelShowsNoLine() {
        showToVerify(note = "Door code 1234", demo = true)
        assertTrue(exists(PARCEL_NOTE_CARD))
        assertFalse(exists(PARCEL_NOTE_TO_VERIFY))
        assertEquals(0, shownCount())
    }

    @Test
    fun theLineGoesWithTheMark() {
        showToVerify(note = "Door code 1234")
        assertTrue(exists(PARCEL_NOTE_TO_VERIFY))
        compose.runOnUiThread { source.parcels.value = source.parcels.value.map { if (it.id == gift) it.copy(toVerify = null) else it } }
        settle()
        assertFalse(exists(PARCEL_NOTE_TO_VERIFY))
        assertTrue(exists(PARCEL_NOTE_TEXT))
    }

    @Test
    fun theLineIsCountedOnceAsItShowsForTheParcel() {
        showToVerify()
        assertEquals(1, shownCount())
        // Another state of the parcel, or time passing, counts nothing more.
        compose.runOnUiThread { source.parcels.value = source.parcels.value.map { if (it.id == gift) it.copy(note = "Door code 1234") else it } }
        settle(5_000)
        assertTrue(exists(PARCEL_NOTE_TO_VERIFY))
        assertEquals(1, shownCount())
        assertEquals(0, actedCount())
    }

    @Test
    fun archivingAMarkedParcelFromItsPageCountsTheAction() {
        showToVerify()
        choose(ParcelMenuItem.Archive)
        assertEquals(listOf(gift), source.archived)
        assertEquals(1, actedCount())
    }

    @Test
    fun restoringAMarkedParcelFromItsPageCountsTheAction() {
        showToVerify()
        compose.runOnUiThread { deliveries.choseOnPage(gift, ParcelMenuItem.Restore, parcel()) }
        settle()
        assertEquals(listOf(gift), source.restored)
        assertEquals(1, actedCount())
    }

    @Test
    fun deletingAMarkedParcelFromItsPageCountsTheActionOnceItIsDeleted() {
        showToVerify()
        source.failure = IOException("offline")
        choose(ParcelMenuItem.Delete)
        node(DELETE_CONFIRM).performClick()
        settle()
        assertEquals(emptyList<Any>(), source.deleted)
        assertEquals(0, actedCount())
        // Its alert closed, another try goes through.
        compose.runOnUiThread { source.pageWork.dismiss(gift) }
        settle()
        source.failure = null
        choose(ParcelMenuItem.Delete)
        node(DELETE_CONFIRM).performClick()
        settle()
        assertEquals(listOf(gift), source.deleted)
        assertEquals(1, actedCount())
    }

    // Deleting.

    @Test
    fun deletingTheNoteHidesItWithAnUndoThenDeletesItAfterSixSeconds() {
        show(note = "Door code 1234", files = listOf(receipt))
        openSheetOnPage()
        tap(PARCEL_NOTE_DELETE)
        settle()
        assertFalse(exists(PARCEL_NOTE_SHEET))
        assertFalse(exists(PARCEL_NOTE_CARD))
        assertTrue(toastSays("Note deleted."))
        // Undo brings it all back, and sends nothing.
        toast().performSemanticsAction(SemanticsActions.OnClick)
        compose.waitForIdle()
        assertTrue(exists(PARCEL_NOTE_CARD))
        assertFalse(exists(PARCEL_NOTE_TOAST))
        assertEquals(emptyList<Any>(), source.notesSaved)
        // Deleted again and left: after six seconds the words and the file go.
        tap(PARCEL_NOTE_EDIT)
        settle()
        tap(PARCEL_NOTE_DELETE)
        settle(6_500)
        assertEquals(listOf(gift to null), source.notesSaved)
        assertEquals(listOf(gift to receipt.id), source.filesRemoved)
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Success), outcomes("parcel-note-delete"))
        assertFalse(exists(PARCEL_NOTE_TOAST))
        assertFalse(exists(PARCEL_NOTE_CARD))
    }

    @Test
    fun emptyingTheWordsOfANoteWithoutFilesDeletesIt() {
        show(note = "Door code 1234")
        openSheetOnPage()
        type("   ")
        tap(PARCEL_NOTE_SAVE)
        settle()
        assertTrue(toastSays("Note deleted."))
        assertEquals(emptyList<Any>(), source.notesSaved)
        settle(6_500)
        assertEquals(listOf(gift to null), source.notesSaved)
    }

    @Test
    fun leavingThePageSendsTheWaitingDeletionAtOnce() {
        show(note = "Door code 1234")
        openSheetOnPage()
        tap(PARCEL_NOTE_DELETE)
        settle()
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
        assertEquals(listOf(gift to null), source.notesSaved)
    }

    /** As on the iPhone, the sheet opened again sends the deletion still waiting first: the words it then saves stay. */
    @Test
    fun aNoteWrittenWhileItsDeletionWaitsStays() {
        show(note = "Door code 1234")
        openSheetOnPage()
        tap(PARCEL_NOTE_DELETE)
        settle()
        assertTrue(toastSays("Note deleted."))
        compose.runOnUiThread { deliveries.openNote(parcel(), null) }
        settle()
        assertEquals("", editable(PARCEL_NOTE_FIELD))
        assertEquals(listOf(gift to null), source.notesSaved)
        type("Gate code 9876")
        tap(PARCEL_NOTE_SAVE)
        settle(10_000)
        assertEquals(listOf(gift to null, gift to "Gate code 9876"), source.notesSaved)
        assertEquals("Gate code 9876", parcel().note)
    }

    /** As the iPhone's page sends it at `.background`: the app leaving sends what waits for its Undo at once. */
    @Test
    fun theAppLeavingSendsTheWaitingDeletion() {
        show(note = "Door code 1234")
        openSheetOnPage()
        tap(PARCEL_NOTE_DELETE)
        settle()
        assertEquals(emptyList<Any>(), source.notesSaved)
        compose.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        compose.waitForIdle()
        assertEquals(listOf(gift to null), source.notesSaved)
        compose.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
    }

    /** With TalkBack on, the Undo stays twenty seconds, as the iPhone's with VoiceOver, then the deletion goes. */
    @Test
    fun withTalkBackADeletionWaitsTwentySecondsThenGoes() {
        show(note = "Door code 1234")
        val manager = shadowOf(compose.activity.getSystemService(AccessibilityManager::class.java))
        compose.runOnUiThread {
            manager.setEnabled(true)
            manager.setTouchExplorationEnabled(true)
        }
        compose.waitForIdle()
        assertTrue(source.undoClock.held.value)
        openSheetOnPage()
        tap(PARCEL_NOTE_DELETE)
        settle(15_000)
        assertTrue(toastSays("Note deleted."))
        assertEquals(emptyList<Any>(), source.notesSaved)
        settle(6_000)
        assertEquals(listOf(gift to null), source.notesSaved)
        assertFalse(exists(PARCEL_NOTE_TOAST))
    }

    @Test
    fun aDeletionThatFailsComesBackAndSaysSo() {
        show(note = "Door code 1234") { failure = IOException("offline") }
        openSheetOnPage()
        tap(PARCEL_NOTE_DELETE)
        settle(6_500)
        assertTrue(exists(PARCEL_NOTE_CARD))
        assertTrue(toastSays("Couldn’t delete the note."))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Error), outcomes("parcel-note-delete"))
    }

    // Files.

    @Test
    fun aFileChosenGoesUpWithASpinnerAndJoinsTheNote() {
        val going = CompletableDeferred<Unit>()
        show(note = "Door code 1234") { uploading = going }
        openSheetOnPage()
        add("box.jpg")
        assertEquals(1, count(PARCEL_NOTE_UPLOAD))
        going.complete(Unit)
        settle()
        assertEquals(0, count(PARCEL_NOTE_UPLOAD))
        assertEquals(listOf(gift to "box.jpg"), source.filesAdded)
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Success), outcomes("parcel-file-add"))
        assertEquals(1, parcel().files?.size)
    }

    /** A phone with a camera but no app to take a photo (the camera app turned off): nothing opens, and nothing stays. */
    @Test
    fun theCameraWithNoAppToTakeAPhotoOpensNothing() {
        val application = compose.activity.application
        shadowOf(application.packageManager).setSystemFeature(PackageManager.FEATURE_CAMERA_ANY, true)
        shadowOf(application).grantPermissions(Manifest.permission.CAMERA)
        show(note = "Door code 1234")
        openSheetOnPage()
        tap(PARCEL_NOTE_ADD)
        shadowOf(application).checkActivities(true)
        tap(PARCEL_NOTE_CAMERA)
        settle()
        shadowOf(application).checkActivities(false)
        assertTrue(exists(PARCEL_NOTE_SHEET))
        assertEquals(0, count(PARCEL_NOTE_UPLOAD))
        assertEquals(emptyList<String>(), File(application.cacheDir, "notes/camera").list().orEmpty().toList())
    }

    /** Answers for the camera as the system does, from the window's next activity: which request it was asked, and where to write. */
    private class CameraRegistry : ActivityResultRegistry() {
        var asked: Pair<Int, Uri>? = null

        override fun <I, O> onLaunch(requestCode: Int, contract: ActivityResultContract<I, O>, input: I, options: ActivityOptionsCompat?) {
            if (contract is ActivityResultContracts.TakePicture) asked = requestCode to input as Uri
        }
    }

    /**
     * A photo taken while the window goes: in the background with the process living on ("Don't keep activities"), or
     * with the process, as the system ends Peek while the camera is in front. Back from the camera, the sheet is there
     * on the words typed, its page open again, and the photo joins the note.
     */
    private fun takeAPhotoAsTheWindowGoes(processDies: Boolean) {
        val application = compose.activity.application
        shadowOf(application.packageManager).setSystemFeature(PackageManager.FEATURE_CAMERA_ANY, true)
        shadowOf(application).grantPermissions(Manifest.permission.CAMERA)
        val parcels = DemoCards.parcels().map { if (it.id == gift) it.copy(note = "Door code 1234") else it }
        source = FakeDeliveries(parcels, reader)
        var process by mutableStateOf(source)
        var camera by mutableStateOf(CameraRegistry())
        val recreation = Recreation(compose)
        compose.waitsForMaps()
        recreation.setContent {
            val owner = object : ActivityResultRegistryOwner {
                override val activityResultRegistry: ActivityResultRegistry = camera
            }
            CompositionLocalProvider(LocalActivityResultRegistryOwner provides owner, LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = reader, source = process, reduceMotion = false)
            }
        }
        compose.waitForIdle()
        openSheetOnPage()
        type("Leave it with the neighbour")
        tap(PARCEL_NOTE_ADD)
        tap(PARCEL_NOTE_CAMERA)
        val (asked, address) = checkNotNull(camera.asked) { "The camera wasn't asked" }
        // The camera writes its photo to the file it was handed (the FileProvider's camera folder).
        val folder = File(application.cacheDir, "notes/camera")
        val photo = ByteArrayOutputStream().also { Bitmap.createBitmap(8, 6, Bitmap.Config.ARGB_8888).compress(Bitmap.CompressFormat.JPEG, 85, it) }
        File(folder, checkNotNull(address.lastPathSegment)).writeBytes(photo.toByteArray())

        recreation.recreate(parceled = true, inTheBackground = !processDies) {
            val saved = Bundle().also { camera.onSaveInstanceState(it) }
            // The next activity's registry, made from what the last one saved, has the camera's answer waiting.
            camera = CameraRegistry().apply {
                onRestoreInstanceState(saved)
                dispatchResult(asked, Activity.RESULT_OK, null)
            }
            if (processDies) {
                source = source.newProcess()
                process = source
            }
        }
        compose.mainClock.autoAdvance = true
        settle()
        // The page's sheet, over its page.
        assertEquals(gift, deliveries.navigator.navigation.shown)
        assertEquals(gift, deliveries.noting?.pageId)
        assertTrue(exists(PARCEL_NOTE_SHEET))
        assertEquals("Leave it with the neighbour", editable(PARCEL_NOTE_FIELD))
        compose.waitUntil(10_000) { source.filesAdded.isNotEmpty() && source.notes.uploads(gift).isEmpty() }
        assertEquals(gift, source.filesAdded.single().first)
        // Named as the iPhone names a photo taken.
        assertEquals("Photo.jpg", source.filesAdded.single().second)
        // The camera's photo goes once it has been read.
        assertEquals(emptyList<String>(), folder.list().orEmpty().toList())
    }

    @Test
    fun aPhotoTakenAsTheSystemEndsPeekJoinsTheNoteOnTheSheetMadeAgain() = takeAPhotoAsTheWindowGoes(processDies = true)

    @Test
    fun aPhotoTakenAsTheWindowEndsInTheBackgroundJoinsTheNote() = takeAPhotoAsTheWindowGoes(processDies = false)

    @Test
    fun aFileTooBigSaysWhyAndLeaves() {
        show(note = "Door code 1234") { uploadFailure = NoteFileError(NoteFileProblem.TooBig, size = 12_582_912) }
        openSheetOnPage()
        add("box.jpg")
        settle()
        assertEquals(0, count(PARCEL_NOTE_UPLOAD) + count(PARCEL_NOTE_RETRY))
        assertTrue(shows(PARCEL_NOTE_PROBLEM, "Files can be up to 10 MB."))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Error), outcomes("parcel-file-add"))
        assertEquals(listOf<String?>("too-big"), reasons("parcel-file-add"))
    }

    @Test
    fun anOfflineFileKeepsItsTileAndGoesOnRetry() {
        show(note = "Door code 1234") { uploadFailure = IOException("offline") }
        openSheetOnPage()
        add("box.jpg", "label.jpg")
        settle()
        assertEquals(2, count(PARCEL_NOTE_RETRY))
        // Offline is said once, whatever the number of files waiting.
        assertEquals(1, count(PARCEL_NOTE_PROBLEM))
        assertTrue(shows(PARCEL_NOTE_PROBLEM, "You’re offline."))
        source.uploadFailure = null
        compose.runOnUiThread { source.notes.online(source) }
        // Each goes once its tile's picture is made again, off the main thread: there, or stopped again.
        compose.waitUntil(10_000) { source.notes.uploads(gift).all { it.problem != null } }
        settle()
        assertEquals(0, count(PARCEL_NOTE_RETRY))
        // Both go again at once, as they first went, so either may get there first.
        assertEquals(listOf(gift to "box.jpg", gift to "label.jpg"), source.filesAdded.sortedBy { it.second })
    }

    @Test
    fun aNoteHoldsFiveFilesAtMost() {
        show(note = "Door code 1234", files = (1..4).map(::photo))
        openSheetOnPage()
        add("a.jpg", "b.jpg")
        settle()
        assertEquals(listOf(gift to "a.jpg"), source.filesAdded)
        assertTrue(shows(PARCEL_NOTE_PROBLEM, "A parcel holds up to 5 photos or files."))
        assertEquals(listOf("parcel-full"), reasons("parcel-file-add").filterNotNull())
        // With no room left, the button says so too.
        tap(PARCEL_NOTE_ADD)
        assertFalse(exists(PARCEL_NOTE_PHOTOS))
        assertTrue(shows(PARCEL_NOTE_PROBLEM, "A parcel holds up to 5 photos or files."))
    }

    @Test
    fun theAddButtonOffersThePhotosAndTheFiles() {
        show(note = "Door code 1234")
        openSheetOnPage()
        tap(PARCEL_NOTE_ADD)
        assertTrue(exists(PARCEL_NOTE_PHOTOS))
        assertTrue(exists(PARCEL_NOTE_DOCUMENTS))
    }

    @Test
    fun removingAFileInTheSheetHidesItWithItsUndoThenRemovesIt() {
        show(note = "Door code 1234", files = listOf(receipt))
        openSheetOnPage()
        assertEquals(1, count(PARCEL_NOTE_REMOVE))
        tap(PARCEL_NOTE_REMOVE)
        assertEquals(0, count(PARCEL_NOTE_REMOVE))
        assertTrue(toastSays("receipt removed"))
        // The toast is the sheet's, not the page's under it.
        assertEquals(1, count(PARCEL_NOTE_TOAST))
        settle(6_500)
        assertEquals(listOf(gift to receipt.id), source.filesRemoved)
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Success), outcomes("parcel-file-remove"))
        assertTrue(exists(PARCEL_NOTE_SHEET))
    }

    @Test
    fun aFileThatCantBeRemovedComesBackAndSaysSo() {
        show(note = "Door code 1234", files = listOf(receipt)) { failure = IOException("offline") }
        openSheetOnPage()
        tap(PARCEL_NOTE_REMOVE)
        settle(6_500)
        assertEquals(1, count(PARCEL_NOTE_REMOVE))
        assertTrue(toastSays("Couldn’t remove receipt. Try again."))
        assertEquals(1, count(PARCEL_NOTE_TOAST))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Error), outcomes("parcel-file-remove"))
        settle(6_500)
        assertFalse(exists(PARCEL_NOTE_TOAST))
    }

    // The photo's viewer.

    private fun jpeg(): ByteArray = ByteArrayOutputStream().also {
        Bitmap.createBitmap(120, 90, Bitmap.Config.ARGB_8888).compress(Bitmap.CompressFormat.JPEG, 80, it)
    }.toByteArray()

    /** The gift's page, its note's photo open full screen, its picture read. */
    private fun openPhoto() {
        show(note = "Door code 1234", files = listOf(photo(1))) { noteBytes[photo(1).id] = jpeg() }
        openPage()
        node(PARCEL_NOTE_CARD).performScrollTo()
        node(PARCEL_NOTE_FILE).performClick()
        compose.waitUntil(10_000) { hasPicture() }
        settle()
    }

    private fun hasPicture(): Boolean =
        compose.onAllNodes(hasContentDescription("box-1") and hasAnyAncestor(hasTestTag(PARCEL_NOTE_VIEWER))).fetchSemanticsNodes().isNotEmpty()

    @Test
    fun aPhotoSavedSaysSoOnItsButtonAndToTalkBackAndIsSavedOnce() {
        openPhoto()
        assertTrue(shows(PARCEL_NOTE_VIEWER_SAVE, "Save"))
        tap(PARCEL_NOTE_VIEWER_SAVE)
        compose.waitUntil(10_000) { shows(PARCEL_NOTE_VIEWER_SAVE, "Saved") }
        assertEquals(LiveRegionMode.Polite, node(PARCEL_NOTE_VIEWER_SAVE).fetchSemanticsNode().config[SemanticsProperties.LiveRegion])
        tap(PARCEL_NOTE_VIEWER_SAVE)
        settle()
        assertEquals(1, shadowOf(compose.activity.contentResolver).insertStatements.size)
        assertTrue(exists(PARCEL_NOTE_VIEWER))
    }

    @Test
    fun aPhotoThatCantBeSavedClosesTheViewerAndSaysSo() {
        ShadowContentResolver.registerProviderInternal(MediaStore.AUTHORITY, NoRoom())
        openPhoto()
        tap(PARCEL_NOTE_VIEWER_SAVE)
        compose.waitUntil(10_000) { deliveries.actionError != null }
        settle()
        assertEquals("Couldn’t save that. Try again.", deliveries.actionError)
        assertFalse(exists(PARCEL_NOTE_VIEWER))
    }

    /** A photo whose bytes can't be read again: Save says why, as opening it does. */
    @Test
    fun aPhotoThatCantBeReadToBeSavedSaysWhy() {
        openPhoto()
        source.noteReading = IOException("offline")
        tap(PARCEL_NOTE_VIEWER_SAVE)
        settle()
        assertEquals("offline", deliveries.actionError)
        assertFalse(exists(PARCEL_NOTE_VIEWER))
    }

    /** The phone's Downloads taking nothing in. */
    private class NoRoom : ContentProvider() {
        override fun onCreate(): Boolean = true
        override fun insert(uri: Uri, values: ContentValues?): Uri? = null
        override fun query(uri: Uri, projection: Array<out String>?, selection: String?, arguments: Array<out String>?, order: String?): Cursor? = null
        override fun getType(uri: Uri): String? = null
        override fun delete(uri: Uri, selection: String?, arguments: Array<out String>?): Int = 0
        override fun update(uri: Uri, values: ContentValues?, selection: String?, arguments: Array<out String>?): Int = 0
    }

    // A file's menu on the page, and TalkBack's Remove.

    /** The gift's page, its note's file's menu open from a long press on its tile. */
    private fun openFileMenu() {
        openPage()
        node(PARCEL_NOTE_CARD).performScrollTo()
        node(PARCEL_NOTE_FILE).performTouchInput { longClick() }
        settle()
    }

    @Test
    fun aLongPressOnAFileOffersRemoveWhichTakesItOffWithItsUndo() {
        show(note = "Door code 1234", files = listOf(receipt))
        openFileMenu()
        assertTrue(exists(PARCEL_NOTE_FILE_MENU))
        assertTrue(exists(PARCEL_NOTE_FILE_PREVIEW))
        assertTrue(compose.onAllNodes(hasTestTag(PARCEL_NOTE_FILE_REMOVE) and hasContentDescription("Remove")).fetchSemanticsNodes().isNotEmpty())
        tap(PARCEL_NOTE_FILE_REMOVE)
        settle()
        assertFalse(exists(PARCEL_NOTE_FILE_MENU))
        assertNull(deliveries.noteFileMenu)
        assertEquals(0, count(PARCEL_NOTE_FILE))
        assertTrue(toastSays("receipt removed"))
        settle(6_500)
        assertEquals(listOf(gift to receipt.id), source.filesRemoved)
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Success), outcomes("parcel-file-remove"))
    }

    @Test
    fun aTapOutsideTheFilesMenuClosesItAndKeepsTheFile() {
        show(note = "Door code 1234", files = listOf(receipt))
        openFileMenu()
        node(PARCEL_NOTE_FILE_MENU).performTouchInput { click(bottomLeft + Offset(4f, -4f)) }
        settle()
        assertFalse(exists(PARCEL_NOTE_FILE_MENU))
        assertNull(deliveries.noteFileMenu)
        assertEquals(1, count(PARCEL_NOTE_FILE))
        settle(6_500)
        assertEquals(emptyList<Any>(), source.filesRemoved)
    }

    @Test
    fun talkBacksRemoveOnAFileTakesItOffWithItsUndo() {
        show(note = "Door code 1234", files = listOf(receipt))
        openPage()
        node(PARCEL_NOTE_CARD).performScrollTo()
        val actions = node(PARCEL_NOTE_FILE).fetchSemanticsNode().config[SemanticsActions.CustomActions]
        compose.runOnUiThread { actions.single { it.label == "Remove" }.action() }
        compose.waitForIdle()
        assertEquals(0, count(PARCEL_NOTE_FILE))
        assertTrue(toastSays("receipt removed"))
        settle(6_500)
        assertEquals(listOf(gift to receipt.id), source.filesRemoved)
    }

    // The photo picker.

    /** The photo picker as the system is asked for it: the intent it would open. */
    private class PickerRegistry(private val context: Context) : ActivityResultRegistry() {
        var asked: Intent? = null

        override fun <I, O> onLaunch(requestCode: Int, contract: ActivityResultContract<I, O>, input: I, options: ActivityOptionsCompat?) {
            asked = contract.createIntent(context, input)
        }
    }

    private fun pickPhotos(files: Int): Intent {
        val picker = PickerRegistry(compose.activity)
        show(note = "Door code 1234", files = (1..files).map(::photo), registry = picker)
        openSheetOnPage()
        tap(PARCEL_NOTE_ADD)
        tap(PARCEL_NOTE_PHOTOS)
        return checkNotNull(picker.asked) { "The photo picker wasn't asked" }
    }

    @Test
    fun thePhotoPickerChoosesNoMoreThanTheNoteHasRoomFor() {
        val asked = pickPhotos(files = 3)
        assertEquals(MediaStore.ACTION_PICK_IMAGES, asked.action)
        assertEquals(2, asked.getIntExtra(MediaStore.EXTRA_PICK_IMAGES_MAX, 0))
    }

    @Test
    fun withRoomForOnePhotoThePickerChoosesOne() {
        val asked = pickPhotos(files = 4)
        assertEquals(MediaStore.ACTION_PICK_IMAGES, asked.action)
        assertFalse(asked.hasExtra(MediaStore.EXTRA_PICK_IMAGES_MAX))
    }

    /** The sheet takes pictures of any kind and PDFs dropped on it, as the iPhone's `.onDrop(of: [.image, .pdf])`. */
    @Test
    fun theSheetTakesDroppedPicturesAndPdfsAlone() {
        assertTrue(takesNoteFile("image/jpeg"))
        assertTrue(takesNoteFile("image/gif"))
        assertTrue(takesNoteFile("application/pdf"))
        assertFalse(takesNoteFile("text/plain"))
        assertFalse(takesNoteFile("application/zip"))
        val photo = Uri.parse("content://example.files/photo")
        val slip = Uri.parse("content://example.files/slip")
        val untyped = Uri.parse("content://example.files/untyped")
        val archive = Uri.parse("content://example.files/archive")
        val clip = ClipData("drop", arrayOf("image/jpeg", "application/pdf"), ClipData.Item(photo)).apply {
            addItem(ClipData.Item(slip))
            addItem(ClipData.Item("1Z999AA10123456784"))
            addItem(ClipData.Item(archive))
            addItem(ClipData.Item(untyped))
        }
        val types = mapOf(photo to "image/jpeg", slip to "application/pdf", archive to "application/zip")
        // The untyped file stays out too: the drag holds both kinds, so its own can't be told.
        assertEquals(listOf(photo to false, slip to true), droppedNoteFiles(clip) { types[it] })
        val one = ClipData("drop", arrayOf("application/pdf"), ClipData.Item(untyped))
        assertEquals(listOf(untyped to true), droppedNoteFiles(one) { null })
    }

    /** A drop's read access goes once each file the note had room for has been read, and at once where it had none. */
    @Test
    fun aDropsReadAccessGoesOnceItsFilesAreRead() {
        var released = 0
        val access = DropAccess(2) { released += 1 }
        access.read()
        assertEquals(0, released)
        access.read()
        assertEquals(1, released)
        DropAccess(0) { released += 1 }
        assertEquals(2, released)
    }
}
