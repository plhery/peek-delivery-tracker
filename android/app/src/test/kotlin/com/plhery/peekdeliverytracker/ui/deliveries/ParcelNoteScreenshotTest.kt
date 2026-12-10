package com.plhery.peekdeliverytracker.ui.deliveries

import android.view.View
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.hasAnyDescendant
import androidx.compose.ui.test.hasScrollAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.Density
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DemoNote
import com.plhery.peekdeliverytracker.core.NoteFileError
import com.plhery.peekdeliverytracker.core.NoteFileProblem
import com.plhery.peekdeliverytracker.core.NoteFileUpload
import com.plhery.peekdeliverytracker.core.api.EmailNote
import com.plhery.peekdeliverytracker.core.api.EmailNoteItemsItem
import com.plhery.peekdeliverytracker.core.api.PackageFileType
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.SHOT
import com.plhery.peekdeliverytracker.ui.screenshot
import java.io.IOException
import java.util.UUID
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The demo's private note, on the record from Round Midnight Records, with the iPhone's bars: its card in the list with
 * the mark after its name, light and dark and at the largest Android text on a 360-wide phone; the card's menu; its
 * page with the note and its two files, and a file's menu; its sheet, an account's and a guest's, and under a drag; the sheet once a file was too big
 * and another waits for a connection; the list searching a word of the note, its few words under the name; and what a
 * shop's email said at the top of an account's note.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class ParcelNoteScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var view: View
    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState

    private val record get() = DemoCards.parcels().first { it.trackingNumber == DemoNote.PARCEL }

    /** The demo's list with the iPhone's bars, in `session`, its stores as `prepare` leaves them. */
    private fun show(
        dark: Boolean = false,
        fontScale: Float = 1f,
        session: AuthenticationState = AuthenticationState.Demo,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        source = FakeDeliveries(DemoCards.parcels(), session).apply(prepare)
        compose.waitsForMaps()
        compose.setContent {
            view = LocalView.current
            val density = LocalDensity.current
            CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale), LocalDeliveriesState provides { deliveries = it }) {
                Box(Modifier.fillMaxSize().testTag(SHOT)) {
                    RootHost(state = session, dark = dark, reduceMotion = false, source = source)
                }
            }
        }
        compose.waitForIdle()
        compose.runOnUiThread {
            val scale = view.resources.displayMetrics.density
            val insets = WindowInsetsCompat.Builder()
                .setInsets(WindowInsetsCompat.Type.statusBars(), Insets.of(0, (62 * scale).toInt(), 0, 0))
                .setInsets(WindowInsetsCompat.Type.navigationBars(), Insets.of(0, 0, 0, (24 * scale).toInt()))
                .setVisible(WindowInsetsCompat.Type.statusBars() or WindowInsetsCompat.Type.navigationBars(), true)
                .build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
        }
        compose.waitForIdle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    /** Scrolls the list until the record's card begins `top` points down the window. */
    private fun scrollToTheRecord(top: Float) {
        val list = compose.onNodeWithTag(PARCEL_LIST)
        list.performScrollToNode(cardNamed(record.label))
        compose.waitForIdle()
        val now = compose.card(record.label).getBoundsInRoot().top.value
        val scale = view.resources.displayMetrics.density
        list.performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, (now - top) * scale) }
        compose.waitForIdle()
    }

    /** The record's page, landed, scrolled to its note: its card tapped clear of the demo's bar over the list. */
    private fun openThePage() {
        scrollToTheRecord(top = 300f)
        compose.card(record.label).performClick()
        settle()
        compose.onNodeWithTag(PARCEL_NOTE_CARD).performScrollTo()
        settle()
    }

    /** The record's note's sheet, from the pen on its card. */
    private fun openTheSheet() {
        openThePage()
        compose.onNodeWithTag(PARCEL_NOTE_EDIT).performSemanticsAction(SemanticsActions.OnClick)
        settle()
    }

    private fun theme(dark: Boolean) = if (dark) "dark" else "light"

    private fun list(dark: Boolean) {
        show(dark = dark)
        scrollToTheRecord(top = 300f)
        compose.screenshot("note_list_${theme(dark)}")
    }

    @Test
    fun theNotedCardInTheList() = list(dark = false)

    @Test
    fun theNotedCardInTheListInDark() = list(dark = true)

    /** On a 360-wide phone at Android's largest text, where the name wraps with its mark. */
    @Test
    @Config(qualifiers = "w360dp-h640dp-xhdpi")
    fun theNotedCardInTheListAtTheLargestTextOnASmallPhone() {
        show(fontScale = 2f)
        scrollToTheRecord(top = 190f)
        compose.screenshot("note_list_small_text2")
    }

    /** The list searching "returns": the note's words under the record's name, both matches marked, and TalkBack hears them. */
    private fun searched(dark: Boolean) {
        show(dark = dark)
        compose.onNodeWithTag(SEARCH_BUTTON).performClick()
        compose.waitForIdle()
        compose.onNodeWithTag(SEARCH_FIELD).performTextInput("returns")
        settle()
        compose.screenshot("search_snippet_${theme(dark)}")
        // From a few words before the first match.
        compose.card("${record.label}, Your note: …paid 39 €. Free returns until 24 Dec at round-midnight.example/returns").assertExists()
    }

    @Test
    fun theListSearchingAWordOfTheNote() = searched(dark = false)

    @Test
    fun theListSearchingAWordOfTheNoteInDark() = searched(dark = true)

    private fun menu(dark: Boolean) {
        show(dark = dark)
        scrollToTheRecord(top = 300f)
        compose.card(record.label).performTouchInput { longClick() }
        compose.waitForIdle()
        compose.screenshot("note_menu_${theme(dark)}")
    }

    @Test
    fun theNotedCardsMenu() = menu(dark = false)

    @Test
    fun theNotedCardsMenuInDark() = menu(dark = true)

    private fun page(dark: Boolean) {
        show(dark = dark)
        openThePage()
        compose.screenshot("note_page_${theme(dark)}")
    }

    @Test
    fun thePageWithTheNoteAndItsFiles() = page(dark = false)

    @Test
    fun thePageWithTheNoteAndItsFilesInDark() = page(dark = true)

    /** A long press on the note's first file: the tile lifted over the dimmed page, and Remove under it in red. */
    private fun fileMenu(dark: Boolean) {
        show(dark = dark)
        openThePage()
        compose.onAllNodesWithTag(PARCEL_NOTE_FILE)[0].performTouchInput { longClick() }
        settle()
        compose.screenshot("note_file_menu_${theme(dark)}")
    }

    @Test
    fun aFilesMenuOnThePage() = fileMenu(dark = false)

    @Test
    fun aFilesMenuOnThePageInDark() = fileMenu(dark = true)

    private fun sheet(dark: Boolean) {
        show(dark = dark)
        openTheSheet()
        compose.screenshot("note_sheet_${theme(dark)}")
    }

    @Test
    fun theSheet() = sheet(dark = false)

    @Test
    fun theSheetInDark() = sheet(dark = true)

    /** A photo or PDF dragged over the sheet from another app: the sheet says where to drop it. */
    private fun dropping(dark: Boolean) {
        show(dark = dark)
        openTheSheet()
        compose.runOnUiThread { source.notes.sheet(deliveries.noting!!.id)!!.dropping = true }
        settle()
        compose.screenshot("note_sheet_drop_${theme(dark)}")
    }

    @Test
    fun theSheetUnderADrag() = dropping(dark = false)

    @Test
    fun theSheetUnderADragInDark() = dropping(dark = true)

    /** A guest's sheet, which says the note stays on this phone until they sign in. */
    private fun guestSheet(dark: Boolean) {
        show(dark = dark, session = AuthenticationState.Welcome) { isGuest = true }
        openTheSheet()
        compose.screenshot("note_sheet_guest_${theme(dark)}")
    }

    @Test
    fun aGuestsSheet() = guestSheet(dark = false)

    @Test
    fun aGuestsSheetInDark() = guestSheet(dark = true)

    /** A photo too big to take, said in a line of its own, and a PDF kept for when the phone is back online. */
    private fun problems(dark: Boolean) {
        show(dark = dark)
        openTheSheet()
        val parcel = source.parcels.value.first { it.trackingNumber == DemoNote.PARCEL }
        // Chosen together, as a new choice clears what the last one said: the photo refused as it is read, the PDF
        // stopped as it goes up.
        source.uploadFailure = IOException("offline")
        val picks = listOf(
            NotePick("Unboxing.jpg", pdf = false) { throw NoteFileError(NoteFileProblem.TooBig, size = 14_680_064) },
            NotePick("Delivery slip.pdf", pdf = true) { NoteFileUpload(DemoNote.receipt, "Delivery slip.pdf", PackageFileType.ApplicationPdf) },
        )
        compose.runOnUiThread { source.notes.add(source, parcel, picks) }
        settle()
        compose.screenshot("note_sheet_problems_${theme(dark)}")
    }

    @Test
    fun theSheetWithAFileTooBigAndOneWaitingForAConnection() = problems(dark = false)

    @Test
    fun theSheetWithAFileTooBigAndOneWaitingForAConnectionInDark() = problems(dark = true)

    /** What a shop's email said on an account's record (synthetic), at the top of its note, over the reader's words. */
    private val said = EmailNote(
        items = listOf(EmailNoteItemsItem("Vinyl record, 180 g", 1, "Midnight blue"), EmailNoteItemsItem("Record sleeve", 2)),
        order = "RM-48213", returnDays = 30,
    )

    private fun showSaid(dark: Boolean = false, fontScale: Float = 1f) {
        val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 7), email = "reader@example.com"))
        show(dark = dark, fontScale = fontScale, session = reader) {
            parcels.value = parcels.value.map { if (it.trackingNumber == DemoNote.PARCEL) it.copy(emailNote = said) else it }
        }
    }

    private fun emailNote(dark: Boolean) {
        showSaid(dark = dark)
        openThePage()
        compose.screenshot("note_page_email_${theme(dark)}")
    }

    @Test
    fun thePageWithWhatTheEmailSaidAtTheTopOfTheNote() = emailNote(dark = false)

    @Test
    fun thePageWithWhatTheEmailSaidAtTheTopOfTheNoteInDark() = emailNote(dark = true)

    /** On a 360-wide phone at Android's largest text, where the lines and the buttons wrap. */
    @Test
    @Config(qualifiers = "w360dp-h640dp-xhdpi")
    fun thePageWithWhatTheEmailSaidAtTheLargestTextOnASmallPhone() {
        showSaid(fontScale = 2f)
        openThePage()
        // Clear of the page's bar: the card's top a little way under it.
        val page = compose.onAllNodes(hasScrollAction() and hasAnyDescendant(hasTestTag(PARCEL_NOTE_EMAIL))).onLast()
        val scale = view.resources.displayMetrics.density
        val top = compose.onNodeWithTag(PARCEL_NOTE_CARD).getBoundsInRoot().top.value
        page.performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, (top - 130f) * scale) }
        settle()
        compose.screenshot("note_page_email_small_text2")
    }
}
