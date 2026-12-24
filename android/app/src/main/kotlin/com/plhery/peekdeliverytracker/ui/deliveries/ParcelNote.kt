package com.plhery.peekdeliverytracker.ui.deliveries

import android.Manifest
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.net.Network
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContract
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.text.input.InputTransformation
import androidx.compose.foundation.text.input.TextFieldBuffer
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.then
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.Saver
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.foundation.text.InlineTextContent
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.Placeholder
import androidx.compose.ui.text.PlaceholderVerticalAlign
import androidx.compose.ui.unit.em
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withLink
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.core.net.toUri
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.DemoNote
import com.plhery.peekdeliverytracker.core.EMAIL_NOTE_DAY_SHOWN
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NoteFileError
import com.plhery.peekdeliverytracker.core.NoteFileProblem
import com.plhery.peekdeliverytracker.core.NoteFileUpload
import com.plhery.peekdeliverytracker.core.ParcelNotes
import com.plhery.peekdeliverytracker.core.api.EmailNote
import com.plhery.peekdeliverytracker.core.api.PackageFile
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.expectedDate
import com.plhery.peekdeliverytracker.core.fileLabel
import com.plhery.peekdeliverytracker.core.fileProblemLine
import com.plhery.peekdeliverytracker.core.fileTitle
import com.plhery.peekdeliverytracker.core.hasNote
import com.plhery.peekdeliverytracker.core.hidingNote
import com.plhery.peekdeliverytracker.core.isPdf
import com.plhery.peekdeliverytracker.core.keptIn
import com.plhery.peekdeliverytracker.core.lines
import com.plhery.peekdeliverytracker.core.megabytes
import com.plhery.peekdeliverytracker.core.noteFileName
import com.plhery.peekdeliverytracker.core.noteFileProblem
import com.plhery.peekdeliverytracker.core.notePieces
import com.plhery.peekdeliverytracker.platform.NoteFileHandOut
import com.plhery.peekdeliverytracker.platform.NoteFilePreparation
import com.plhery.peekdeliverytracker.ui.KeptTyping
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.draw.ActivityIndicator
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.ground
import com.plhery.peekdeliverytracker.ui.keptFocus
import com.plhery.peekdeliverytracker.ui.sheet.FullScreenCover
import com.plhery.peekdeliverytracker.ui.sheet.KeyboardScrollColumn
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
import com.plhery.peekdeliverytracker.ui.sheet.SheetDetent
import com.plhery.peekdeliverytracker.ui.sheet.sheetBottomInset
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.MaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.MinimumScale
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.testTag
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.toSize
import com.plhery.peekdeliverytracker.ui.tabs.LocalTabOverlay
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.oneLine
import kotlin.math.roundToInt
import java.io.File
import java.util.UUID
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import android.content.ClipData
import android.content.ClipDescription
import androidx.activity.compose.LocalActivity
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.draganddrop.dragAndDropTarget
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.draganddrop.DragAndDropEvent
import androidx.compose.ui.draganddrop.DragAndDropTarget
import androidx.compose.ui.draganddrop.mimeTypes
import androidx.compose.ui.draganddrop.toAndroidDragEvent
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.translate
import com.plhery.peekdeliverytracker.core.ExperimentalPalette

/**
 * The note sheet open over the window (a page's `showingNote`, the list's `prompts.noting`), kept with the window by
 * its [saved] form: its own id, its parcel's, and the page that asked, if one did.
 */
@Immutable
internal data class NoteRequest(val id: UUID, val parcelId: UUID, val pageId: UUID?) {
    val saved: String get() = listOf(id, parcelId, pageId ?: "-").joinToString(" ")

    companion object {
        fun from(saved: String): NoteRequest {
            val (id, parcelId, pageId) = saved.split(" ")
            return NoteRequest(UUID.fromString(id), UUID.fromString(parcelId), pageId.takeIf { it != "-" }?.let(UUID::fromString))
        }
    }
}

/**
 * A note sheet whose person has gone to the camera, the photos or the files: its request, the words typed, whether it
 * opened on a note, the file the camera writes to, whether it went to the [photos], and what came [back] (the camera's
 * file, or the photos and files chosen), null until something did. The system may end Peek while another app is in
 * front, so it is kept past the process ([saver]); back from that app, the sheet opens again on these words and what
 * came back joins the note.
 */
@Immutable
internal data class NoteAway(
    val request: NoteRequest,
    val text: String,
    val openedWithNote: Boolean,
    val camera: String? = null,
    val back: List<String>? = null,
    val photos: Boolean = false,
) {
    companion object {
        val saver: Saver<MutableState<NoteAway?>, Any> = listSaver(
            save = { state ->
                val away = state.value ?: return@listSaver emptyList()
                listOf(away.request.saved, away.text, away.openedWithNote, away.camera, away.back?.joinToString("\n"), away.photos)
            },
            restore = { saved ->
                mutableStateOf(
                    if (saved.isEmpty()) {
                        null
                    } else {
                        NoteAway(
                            NoteRequest.from(saved[0] as String), saved[1] as String, saved[2] as Boolean, saved[3] as String?,
                            (saved[4] as String?)?.split("\n")?.filter { it.isNotEmpty() },
                            saved.getOrNull(5) as Boolean? ?: false,
                        )
                    },
                )
            },
        )
    }
}

/** A file on its way to a note: the chosen photo's picture, a spinner while it goes, or what stopped it. */
@Immutable
internal data class NoteUpload(
    val key: Int,
    val parcelId: UUID,
    val name: String,
    val pdf: Boolean,
    val picture: ImageBitmap? = null,
    val problem: NoteFileProblem? = null,
    val size: Long? = null,
)

/** A problem said in a line of its own, with no file to show: another kind of file, too big, no room left. */
@Immutable
internal data class NoteLine(val key: Int, val parcelId: UUID, val problem: NoteFileProblem, val name: String, val size: Long?)

internal enum class NoteToastKind {
    File,
    Note,
    FileFailed,
    Failed,
    ;

    /** About one file, which the open sheet says itself. */
    val ofFile: Boolean get() = this == File || this == FileFailed

    /** Whether it says that what was removed is back, with nothing to undo. */
    val failure: Boolean get() = this == FileFailed || this == Failed
}

/** The note's toast: a file removed or the note deleted, with Undo, or that either failed. */
@Immutable
internal data class NoteToast(val key: Int, val kind: NoteToastKind, val parcelId: UUID, val pageId: UUID?, val name: String? = null)

/** A file chosen for a note: its name as the chooser gave it, whether it is a PDF, and how it is read and readied. */
internal class NotePick(val name: String, val pdf: Boolean, val read: suspend () -> NoteFileUpload)

/**
 * What one open note sheet keeps: the words typed, cut to 1,000 characters ([ParcelNotes.clip]), whether they are
 * being saved and whether the last save failed, and [done] once it has nothing left to do and closes. A card's sheet
 * keeps the parcel as its menu found it ([parcel]).
 */
@Stable
internal class NoteSheetWork(val request: NoteRequest, opened: String, val openedWithNote: Boolean, val parcel: Parcel?) {
    val textField = TextFieldState(opened)
    val text: String get() = textField.text.toString()

    var saving: Boolean by mutableStateOf(false)
        internal set

    var failed: Boolean by mutableStateOf(false)
        internal set

    var done: Boolean by mutableStateOf(false)
        internal set

    /** The three ways to add a file show under its button. */
    var choosing: Boolean by mutableStateOf(false)

    /** A drag of photos or PDFs is over the sheet ([noteDrop]), which says where to drop them. */
    var dropping: Boolean by mutableStateOf(false)

    /** Whether the field took the focus as the sheet came up: a window made again leaves it to [keptFocus]. */
    var focusAsked: Boolean = false

    /** What is typed, cut to the limit as it comes, and the last save's failure forgotten once the words change. */
    val typing: InputTransformation = KeptTyping(ParcelNotes::clip).then(
        object : InputTransformation {
            override fun TextFieldBuffer.transformInput() {
                if (!asCharSequence().contentEquals(originalText)) failed = false
            }
        },
    )
}

/**
 * The notes' work besides their words, as the web's `useNoteController` does it, for the process: a window made again
 * finds it as it was. Files go up at once, each a tile in the sheet with a spinner, one another try may get through
 * kept with its retry, any other said in a line and gone; back online, those that waited for a connection go. A
 * removal (a file, or the whole note) hides at once and waits six seconds for its Undo ([toast]), twenty while TalkBack
 * or Switch Access is on ([UndoClock]), then goes to the store, or at once as its page goes away, the app leaves, the
 * note's sheet opens again or another removal comes. A deletion that fails comes back, and says so.
 */
@Stable
class ParcelNoteWork(
    private val undoMillis: Long = ParcelNotes.UNDO_MILLIS,
    private val assistedMillis: Long = ParcelNotes.UNDO_ASSISTED_MILLIS,
) {
    private val uploadList = mutableStateListOf<NoteUpload>()
    private val lineList = mutableStateListOf<NoteLine>()
    private val hiddenFiles = mutableStateMapOf<UUID, Unit>()
    private val hiddenText = mutableStateMapOf<UUID, Unit>()
    private val sheets = mutableStateMapOf<UUID, NoteSheetWork>()
    private val picks = HashMap<Int, NotePick>()
    private val prepared = HashMap<Int, NoteFileUpload>()
    private val sending = HashMap<Int, Job>()
    private var waiting: Waiting? = null
    private var serial = 0

    private class Waiting(
        val key: Int,
        val kind: NoteToastKind,
        val parcelId: UUID,
        val pageId: UUID?,
        val name: String?,
        val clock: Job,
        val commit: suspend () -> Unit,
        val undo: () -> Unit,
    )

    internal var toast: NoteToast? by mutableStateOf(null)
        private set

    private val emailBusy = mutableStateMapOf<UUID, Unit>()
    private val emailFailed = mutableStateMapOf<UUID, Unit>()

    /** Whether Keep in my note or Remove is on its way for the parcel's email block. */
    internal fun emailNoteBusy(parcelId: UUID): Boolean = parcelId in emailBusy

    /** Whether the last Keep in my note or Remove of the parcel's email block failed. */
    internal fun emailNoteFailed(parcelId: UUID): Boolean = parcelId in emailFailed

    /** Whether the parcel's deleted note waits for its Undo: its words are not the note's then, and Keep waits too. */
    internal fun noteDeleting(parcelId: UUID): Boolean = toast?.let { it.kind == NoteToastKind.Note && it.parcelId == parcelId } == true

    /**
     * The email block's Keep in my note ([keep]), which saves the note with what the emails said under it ([keptIn]) and
     * removes them in one change, or its Remove. Either is for good: later emails don't bring it back. A failure keeps
     * the block and says so.
     */
    internal fun changeEmailNote(source: DeliveriesSource, parcel: Parcel, keep: Boolean, localizer: Localizer) {
        val emailNote = parcel.emailNote ?: return
        if (parcel.id in emailBusy || (keep && noteDeleting(parcel.id))) return
        val action = if (keep) "parcel-email-note-keep" else "parcel-email-note-remove"
        val note = if (keep) emailNote.keptIn(shown(parcel).note, localizer) else null
        emailBusy[parcel.id] = Unit
        emailFailed.remove(parcel.id)
        source.scope.launch {
            try {
                source.removeEmailNote(parcel, note)
                source.action(action, DeliveryAnalytics.Outcome.Success)
            } catch (error: CancellationException) {
                throw error
            } catch (error: Exception) {
                source.action(action, DeliveryAnalytics.Outcome.Error)
                emailFailed[parcel.id] = Unit
            } finally {
                emailBusy.remove(parcel.id)
            }
        }
    }

    /** The photo shown full screen, from a page's note: its parcel, the file and the page. */
    internal var viewing: NoteViewing? by mutableStateOf(null)

    /** `parcel` as its note shows: without what waits for its Undo. */
    internal fun shown(parcel: Parcel): Parcel {
        val text = parcel.id in hiddenText
        if (!text && hiddenFiles.isEmpty()) return parcel
        return parcel.hidingNote(hiddenFiles.keys.toSet(), text)
    }

    internal fun sheet(id: UUID): NoteSheetWork? = sheets[id]

    internal fun uploads(parcelId: UUID): List<NoteUpload> = uploadList.filter { it.parcelId == parcelId }

    internal fun lines(parcelId: UUID): List<NoteLine> = lineList.filter { it.parcelId == parcelId }

    /** Whether a file waits for the phone to be back online. */
    internal val waitingOnline: Boolean get() = uploadList.any { it.problem == NoteFileProblem.Offline }

    /** Room for more files, counting those on their way. */
    internal fun room(parcel: Parcel): Int = ParcelNotes.FILES_PER_PARCEL - (shown(parcel).files?.size ?: 0) - uploads(parcel.id).size

    /**
     * Opens the sheet asked for as `request` on the note `parcel` shows, its words as they are, or as they were when
     * its person went to another app ([away]).
     */
    internal fun open(request: NoteRequest, parcel: Parcel, keepParcel: Boolean, away: NoteAway? = null) {
        val shown = shown(parcel)
        sheets[request.id] = NoteSheetWork(request, away?.text ?: shown.note.orEmpty(), away?.openedWithNote ?: shown.hasNote, parcel.takeIf { keepParcel })
        lineList.removeAll { it.parcelId == parcel.id }
    }

    /** The sheet asked for as `id` has closed; its files on their way still get there. */
    internal fun close(id: UUID) {
        val sheet = sheets.remove(id) ?: return
        lineList.removeAll { it.parcelId == sheet.request.parcelId }
    }

    /**
     * The sheet's Save: words with no files and nothing on its way left delete the note, with its Undo; words as they
     * were close it; others go to the store, and a failure says so in the sheet.
     */
    internal fun save(source: DeliveriesSource, sheet: NoteSheetWork, parcel: Parcel) {
        if (sheet.saving) return
        val shown = shown(parcel)
        val typed = ParcelNotes.saved(sheet.text)
        val current = ParcelNotes.saved(shown.note)
        val busy = uploads(parcel.id).count { it.problem == null }
        if (typed == null && shown.files.isNullOrEmpty() && busy == 0) {
            if (current != null) deleteNote(source, parcel, sheet.request.pageId)
            sheet.done = true
            return
        }
        if (typed == current) {
            sheet.done = true
            return
        }
        sheet.saving = true
        sheet.failed = false
        source.scope.launch {
            try {
                source.setNote(parcel, typed)
                source.action("parcel-note-save", DeliveryAnalytics.Outcome.Success)
                sheet.done = true
            } catch (error: CancellationException) {
                throw error
            } catch (error: Exception) {
                source.action("parcel-note-save", DeliveryAnalytics.Outcome.Error)
                sheet.failed = true
            } finally {
                sheet.saving = false
            }
        }
    }

    /** Adds the files chosen, each going up at once, as many as the note has room for; the rest are said too many. */
    internal fun add(source: DeliveriesSource, parcel: Parcel, chosen: List<NotePick>) {
        lineList.removeAll { it.parcelId == parcel.id }
        var left = room(parcel)
        for (pick in chosen) {
            if (left <= 0) {
                refuseFull(source, parcel.id)
                break
            }
            left -= 1
            val key = ++serial
            picks[key] = pick
            uploadList += NoteUpload(key, parcel.id, pick.name, pick.pdf)
            send(source, key)
        }
    }

    /** Says the note holds as many files as it can, for a chooser that would add none. */
    internal fun refuseFull(source: DeliveriesSource, parcelId: UUID) {
        source.action("parcel-file-add", DeliveryAnalytics.Outcome.Error, NoteFileProblem.ParcelFull.rawValue)
        lineList.removeAll { it.parcelId == parcelId && it.problem == NoteFileProblem.ParcelFull }
        lineList += NoteLine(++serial, parcelId, NoteFileProblem.ParcelFull, "", null)
    }

    internal fun retry(source: DeliveriesSource, key: Int) = send(source, key)

    /** Back online: what waited for a connection goes. */
    internal fun online(source: DeliveriesSource) {
        uploadList.filter { it.problem == NoteFileProblem.Offline }.forEach { send(source, it.key) }
    }

    /** Lets a file that stopped go, its tile and its line with it. */
    internal fun dismiss(key: Int) {
        drop(key)
        lineList.removeAll { it.key == key }
    }

    private fun update(key: Int, change: (NoteUpload) -> NoteUpload) {
        val index = uploadList.indexOfFirst { it.key == key }
        if (index >= 0) uploadList[index] = change(uploadList[index])
    }

    private fun drop(key: Int, cancel: Boolean = true) {
        uploadList.removeAll { it.key == key }
        sending.remove(key)?.let { if (cancel) it.cancel() }
        picks.remove(key)
        prepared.remove(key)
    }

    private fun send(source: DeliveriesSource, key: Int) {
        val pick = picks[key] ?: return
        val parcelId = uploadList.firstOrNull { it.key == key }?.parcelId ?: return
        update(key) { it.copy(problem = null) }
        sending.remove(key)?.cancel()
        sending[key] = source.scope.launch {
            try {
                val upload = prepared[key] ?: pick.read().also { prepared[key] = it }
                // A retry keeps the picture its tile has.
                val shown = uploadList.firstOrNull { it.key == key }?.picture
                val picture = shown ?: if (upload.type.isPdf) null else withContext(Dispatchers.Default) { tilePicture(upload.bytes) }
                update(key) { it.copy(name = upload.name, pdf = upload.type.isPdf, size = upload.bytes.size.toLong(), picture = it.picture ?: picture) }
                val parcel = source.parcels.value.firstOrNull { it.id == parcelId } ?: throw DeliveryApiError.ParcelMissing()
                source.addNoteFile(parcel, upload)
                source.action("parcel-file-add", DeliveryAnalytics.Outcome.Success)
                uploadList.removeAll { it.key == key }
                picks.remove(key)
                prepared.remove(key)
            } catch (error: CancellationException) {
                throw error
            } catch (error: Exception) {
                fail(source, key, error)
            } finally {
                if (sending[key] === coroutineContext[Job]) sending.remove(key)
            }
        }
    }

    private fun fail(source: DeliveriesSource, key: Int, error: Exception) {
        val upload = uploadList.firstOrNull { it.key == key } ?: return
        val problem = noteFileProblem(error)
        source.action("parcel-file-add", DeliveryAnalytics.Outcome.Error, problem.rawValue)
        val size = (error as? NoteFileError)?.size ?: upload.size
        // A file another try may get through stays in the row with its retry; any other never joined the note.
        if (!problem.retriable) {
            drop(key, cancel = false)
            lineList.removeAll {
                it.parcelId == upload.parcelId && it.problem == problem && !(problem == NoteFileProblem.TooBig && it.name != upload.name)
            }
            lineList += NoteLine(key, upload.parcelId, problem, upload.name, size)
            return
        }
        update(key) { it.copy(problem = problem, size = size) }
    }

    /** Removes `file` from the note at once, and from the parcel once its Undo has passed. */
    internal fun removeFile(source: DeliveriesSource, parcel: Parcel, file: PackageFile, pageId: UUID?) {
        hiddenFiles[file.id] = Unit
        wait(source, NoteToastKind.File, parcel.id, pageId, fileTitle(file.name), commit = {
            source.removeNoteFile(parcel, file.id)
            source.action("parcel-file-remove", DeliveryAnalytics.Outcome.Success)
            hiddenFiles.remove(file.id)
        }) { hiddenFiles.remove(file.id) }
    }

    /** Deletes the words and every file at once, with one Undo for all of it. */
    internal fun deleteNote(source: DeliveriesSource, parcel: Parcel, pageId: UUID?) {
        val shown = shown(parcel)
        val ids = shown.files.orEmpty().map { it.id }
        val hadText = !shown.note.isNullOrBlank()
        hiddenText[parcel.id] = Unit
        ids.forEach { hiddenFiles[it] = Unit }
        val unhide = {
            hiddenText.remove(parcel.id)
            ids.forEach { hiddenFiles.remove(it) }
        }
        wait(source, NoteToastKind.Note, parcel.id, pageId, null, commit = {
            if (hadText) source.setNote(parcel, null)
            for (id in ids) source.removeNoteFile(parcel, id)
            source.action("parcel-note-delete", DeliveryAnalytics.Outcome.Success)
            unhide()
        }, undo = unhide)
    }

    private fun wait(
        source: DeliveriesSource,
        kind: NoteToastKind,
        parcelId: UUID,
        pageId: UUID?,
        name: String?,
        commit: suspend () -> Unit,
        undo: () -> Unit,
    ) {
        commitNow(source)
        val key = ++serial
        val clock = source.scope.launch {
            source.undoClock.held.collectLatest { held ->
                delay(if (held) assistedMillis else undoMillis)
                if (waiting?.key == key) commitNow(source)
            }
        }
        waiting = Waiting(key, kind, parcelId, pageId, name, clock, commit, undo)
        toast = NoteToast(key, kind, parcelId, pageId, name)
    }

    /** Sends what waits for its toast to end, now; one that fails comes back, and says so. */
    internal fun commitNow(source: DeliveriesSource) {
        val entry = waiting ?: return
        waiting = null
        if (toast?.key == entry.key) toast = null
        entry.clock.cancel()
        source.scope.launch {
            try {
                entry.commit()
            } catch (error: CancellationException) {
                throw error
            } catch (error: Exception) {
                entry.undo()
                if (entry.kind == NoteToastKind.Note) {
                    source.action("parcel-note-delete", DeliveryAnalytics.Outcome.Error)
                    failed(source, NoteToastKind.Failed, entry)
                } else {
                    source.action("parcel-file-remove", DeliveryAnalytics.Outcome.Error)
                    failed(source, NoteToastKind.FileFailed, entry)
                }
            }
        }
    }

    /** Says that what [entry] removed is back, unless something removed since waits with its own Undo. */
    private fun failed(source: DeliveriesSource, kind: NoteToastKind, entry: Waiting) {
        if (waiting != null) return
        val key = ++serial
        toast = NoteToast(key, kind, entry.parcelId, entry.pageId, entry.name)
        source.scope.launch {
            delay(undoMillis)
            if (toast?.key == key) toast = null
        }
    }

    /** The page with `pageId` has gone: what it left waiting goes now. */
    internal fun pageLeft(source: DeliveriesSource, pageId: UUID) {
        if (waiting?.pageId == pageId) commitNow(source)
    }

    /** The toast's Undo: what it removed comes back. */
    internal fun undo() {
        val entry = waiting ?: return
        waiting = null
        entry.clock.cancel()
        entry.undo()
        toast = null
    }

    /** A tile's picture of a photo chosen, about 240 pixels on its longer side. */
    private fun tilePicture(bytes: ByteArray): ImageBitmap? = NoteFilePreparation.picture(bytes, TILE_PIXELS)?.asImageBitmap()

    /** Pictures read once for the process, by file and size. */
    internal val pictures = android.util.LruCache<String, ImageBitmap>(24)
}

/** The photo the viewer shows: its parcel, its file's id and the page that opened it. */
@Immutable
internal data class NoteViewing(val parcelId: UUID, val fileId: UUID, val pageId: UUID?)

private const val TILE_PIXELS = 240
private const val VIEWER_PIXELS = 2_560
private const val COUNT_PAUSE = 900L
private const val FOCUS_PAUSE = 350L

// MARK: - The card on the page

/**
 * "Your note" on the parcel's page (the web's `NoteCard`): its title in footnote semibold and its pen, the words in
 * body with web and e-mail addresses made links, four lines and then More; then its files, 56 across with 10-point
 * corners, a photo opening full screen and a PDF in the phone's viewer. Bordered as the carrier's note is, 18-point
 * continuous corners. Nothing where the note, as shown, has no words and no files, and nothing from an email shows.
 */
@Composable
internal fun ParcelNoteCard(state: DeliveriesState, parcel: Parcel, pageId: UUID) {
    val work = state.source.notes
    val shown = work.shown(parcel)
    // What the shop's emails said is an account's alone: never a guest's or the demo's.
    val emailNote = parcel.emailNote?.takeIf { !state.source.isDemo && !state.source.isGuest }
    // So is the line on a code from an email no carrier has confirmed yet, counted once as it shows for the parcel, the
    // page recreated included.
    val toVerify = state.source.showsToVerify(parcel)
    var toVerifyCounted by rememberSaveable(parcel.id) { mutableStateOf(false) }
    LaunchedEffect(parcel.id, toVerify) {
        if (toVerify && !toVerifyCounted) {
            toVerifyCounted = true
            state.source.action(TO_VERIFY_SHOWN)
        }
    }
    if (!shown.hasNote && emailNote == null && !toVerify) return
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    // The email block shows where the emails said something it has a line for, as the iPhone's does.
    val emailLines = remember(emailNote, localizer) { emailNote?.lines(localizer).orEmpty() }
    Column(
        Modifier
            .fillMaxWidth()
            .testTag(PARCEL_NOTE_CARD)
            .border(1.dp, colors.secondaryLabel.copy(alpha = colors.secondaryLabel.alpha * 0.3f), ContinuousRoundedShape(NOTE_CARD_RADIUS))
            .padding(start = 16.dp, top = 6.dp, end = 4.dp, bottom = 14.dp)
            .semantics { isTraversalGroup = true },
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                localizer.text("note.title"),
                Modifier.weight(1f).semantics { heading() },
                color = colors.secondaryText,
                style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines(),
            )
            val edit = localizer.text("note.edit")
            Box(
                Modifier
                    .size(44.dp)
                    .testTag(PARCEL_NOTE_EDIT)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button, shape = CircleShape) { state.noteOnPage(pageId) }
                    .semantics { contentDescription = edit },
                contentAlignment = Alignment.Center,
            ) {
                PeekSymbol("pencil", font = type.fixed(17f), tint = colors.secondaryText)
            }
        }
        Column(Modifier.padding(end = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            if (toVerify) ToVerifyLine()
            if (emailNote != null && emailLines.isNotEmpty()) EmailNoteBlock(state, parcel, emailNote)
            val text = shown.note?.trim().orEmpty()
            if (text.isNotEmpty()) NoteText(text)
            val files = shown.files.orEmpty()
            if (files.isNotEmpty()) {
                val remove = localizer.text("note.files.removeShort")
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    for (file in files) {
                        var bounds by remember(file.id) { mutableStateOf(Rect.Zero) }
                        // While its menu is open the tile is drawn only lifted, as iOS hides the view it lifts.
                        val lifted = state.noteFileMenu?.fileId == file.id
                        NoteFileTile(
                            state, parcel, file, CARD_TILE,
                            Modifier
                                .testTag(PARCEL_NOTE_FILE)
                                .onGloballyPositioned { bounds = Rect(it.positionInWindow(), it.size.toSize()) }
                                .graphicsLayer { alpha = if (lifted) 0f else 1f }
                                // A long press opens its menu (`.contextMenu`), TalkBack's Remove taking it off at once.
                                .combinedClickable(
                                    interactionSource = null, indication = TilePress, role = Role.Button,
                                    onLongClick = {
                                        if (!state.modal) state.noteFileMenu = NoteFileMenuRequest(pageId, file.id, bounds)
                                    },
                                ) { openNoteFile(scope, context, state, parcel, file, pageId) }
                                .semantics {
                                    contentDescription = localizer.fileLabel(file)
                                    customActions = listOf(
                                        CustomAccessibilityAction(remove) {
                                            work.removeFile(state.source, parcel, file, pageId)
                                            true
                                        },
                                    )
                                },
                        )
                    }
                }
            }
        }
    }
}

/**
 * The file of the page's note whose menu is open (its tile's `.contextMenu`): the page, the file, and where its tile
 * stood in the window, which the menu lifts it from.
 */
@Immutable
internal class NoteFileMenuRequest(val pageId: UUID, val fileId: UUID, val bounds: Rect)

/**
 * The menu of a file of the page's note, over the whole window where the tab shell draws it ([GlassOverlayLayer]), over
 * the page otherwise. Nothing while none is open.
 */
@Composable
internal fun NoteFileMenuHost(state: DeliveriesState) {
    val request = state.noteFileMenu
    val host = LocalTabOverlay.current
    val content: (@Composable () -> Unit)? = request?.let { { NoteFileMenuOverlay(state, it) } }
    if (host == null) {
        content?.invoke()
        return
    }
    GlassOverlayLayer(host, PARCEL_NOTE_FILE_MENU, content)
}

/**
 * A file's menu on the page's note (the tile's `.contextMenu`): the screen dims, the tile lifts from its place, and
 * Remove stands beside it on glass, in red with its trash. Remove takes the file off the note at once, with the note's
 * Undo ([ParcelNoteWork.removeFile]); a tap outside or the back closes the menu. It goes with its page, and with its
 * file, removed meanwhile. TalkBack reaches only the menu, from Remove, and goes back to the page as it closes.
 */
@Composable
private fun NoteFileMenuOverlay(state: DeliveriesState, request: NoteFileMenuRequest) {
    val localizer = LocalLocalizer.current
    val density = LocalDensity.current
    val notes = state.source.notes
    val parcel = state.liveMenuParcel(request.pageId)
    val file = parcel?.let { notes.shown(it).files?.firstOrNull { file -> file.id == request.fileId } }
    val gone = file == null || state.navigator.navigation.shown != request.pageId
    LaunchedEffect(gone) { if (gone) state.noteFileMenu = null }
    if (parcel == null || file == null || gone) return
    val menu = rememberMenuPresence(request) { state.noteFileMenu = null }
    val shown = menu.shown
    val remove = localizer.text("note.files.removeShort")
    BoxWithConstraints(
        Modifier
            .fillMaxSize()
            .testTag(PARCEL_NOTE_FILE_MENU)
            .pointerInput(request) { detectTapGestures { menu.close() } },
    ) {
        val windowWidth = constraints.maxWidth.toFloat()
        val windowHeight = constraints.maxHeight.toFloat()
        val insets = WindowInsets.safeDrawing
        val direction = LocalLayoutDirection.current
        var origin by remember { mutableStateOf(Offset.Zero) }
        var menuHeight by remember(request) { mutableIntStateOf(0) }
        val tile = request.bounds.translate(-origin)
        val safe = with(density) {
            Rect(
                insets.getLeft(this, direction).toFloat(), insets.getTop(this).toFloat(),
                windowWidth - insets.getRight(this, direction), windowHeight - insets.getBottom(this),
            )
        }
        val side = with(density) { PREVIEW_SIDE.toPx() }
        val menuWidth = plainMenuWidth(listOf(remove), room = safe.width - 2 * side)
        val placement = with(density) {
            cardMenuPlacement(tile, menuWidth, menuHeight.toFloat(), safe, margin = MENU_MARGIN.toPx(), gap = MENU_GAP.toPx(), side = side)
        }
        Box(
            Modifier
                .fillMaxSize()
                .onGloballyPositioned { origin = it.positionInWindow() }
                .graphicsLayer { alpha = shown.value }
                .background(DIM),
        )
        // The tile, lifted from its place to the menu's side.
        NoteFileTile(
            state, parcel, file, CARD_TILE,
            Modifier
                .layout { measurable, _ ->
                    val placeable = measurable.measure(Constraints.fixed(tile.width.roundToInt(), tile.height.roundToInt()))
                    layout(placeable.width, placeable.height) { placeable.place(tile.left.roundToInt(), tile.top.roundToInt()) }
                }
                .graphicsLayer {
                    val t = shown.value
                    val scale = 1 + (placement.scale - 1) * t
                    scaleX = scale
                    scaleY = scale
                    translationX = (placement.card.center.x - tile.center.x) * t
                    translationY = (placement.card.center.y - tile.center.y) * t
                }
                .dropShadow(ContinuousRoundedShape(TILE_RADIUS), PREVIEW_SHADOW)
                .clearAndSetSemantics { testTag = PARCEL_NOTE_FILE_PREVIEW },
        )
        GlassSurface(
            ContinuousRoundedShape(MENU_RADIUS),
            Modifier
                .layout { measurable, _ ->
                    val width = menuWidth.roundToInt()
                    val placeable = measurable.measure(Constraints(width, width, 0, placement.menu.height.roundToInt()))
                    layout(placeable.width, placeable.height) {
                        placeable.place(placement.menu.left.roundToInt(), placement.menu.top.roundToInt())
                    }
                }
                .growingMenu(
                    menu,
                    when (placement.side) {
                        MenuSide.Below -> TransformOrigin(0.5f, 0f)
                        MenuSide.Above -> TransformOrigin(0.5f, 1f)
                        MenuSide.Right -> TransformOrigin(0f, 0f)
                        MenuSide.Left -> TransformOrigin(1f, 0f)
                    },
                )
                .pointerInput(Unit) { detectTapGestures { } }
                .semantics { paneTitle = localizer.fileLabel(file) }
                .dropShadow(ContinuousRoundedShape(MENU_RADIUS), MENU_SHADOW),
            dim = DIM.alpha,
        ) {
            Column(
                Modifier
                    .verticalScroll(rememberScrollState())
                    .layout { measurable, constraints ->
                        val placeable = measurable.measure(constraints)
                        menuHeight = placeable.height
                        layout(placeable.width, placeable.height) { placeable.place(0, 0) }
                    }
                    .padding(vertical = MENU_PADDING),
            ) {
                PlainMenuRow(
                    remove, "trash", PARCEL_NOTE_FILE_REMOVE,
                    onClick = {
                        menu.close {
                            // The file as the page has it then; gone meanwhile, nothing.
                            val now = state.menuParcel(request.pageId) ?: return@close
                            val removed = notes.shown(now).files?.firstOrNull { it.id == request.fileId } ?: return@close
                            notes.removeFile(state.source, now, removed, request.pageId)
                        }
                    },
                    ink = PeekTheme.colors.red,
                    modifier = Modifier.accessibilityFocus(menu.first),
                )
            }
        }
    }
}

/**
 * Whether the parcel's page says that an email added it from a code Peek isn't sure is a tracking number, while no
 * carrier has confirmed it (`to_verify`, served to its owner alone until the mark goes): an account's parcels only. As
 * the web counts it, the line counts once as it shows for a parcel ([TO_VERIFY_SHOWN]), and again as its reader archives,
 * restores or deletes the parcel from its page ([TO_VERIFY_ACTED]).
 */
internal fun DeliveriesSource.showsToVerify(parcel: Parcel): Boolean = parcel.toVerify == true && !isDemo && !isGuest

internal const val TO_VERIFY_SHOWN = "parcel-to-verify-shown"
internal const val TO_VERIFY_ACTED = "parcel-to-verify-acted"

/**
 * The line at the top of the note of a parcel an email added from a code no carrier has confirmed yet (the web's
 * `note-verify`): the envelope and one sentence in footnote, in the secondary grey, which TalkBack reads as one.
 */
@Composable
private fun ToVerifyLine() {
    val colors = PeekTheme.colors
    val style = PeekTheme.type.footnote
    Row(
        Modifier.fillMaxWidth().testTag(PARCEL_NOTE_TO_VERIFY).semantics(mergeDescendants = true) {},
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        PeekSymbol("envelope", Modifier.alignByBaseline(), font = style, tint = colors.secondaryText)
        Text(LocalLocalizer.current.text("note.email.toVerify"), Modifier.weight(1f).alignByBaseline(), color = colors.secondaryText, style = style.sfLines())
    }
}

/**
 * What the shop's email said (the web's `EmailBlock`), read-only at the top of the note on a filled 12-point card: the
 * envelope and "From your email" in footnote semibold, a line each in subheadline ([lines]), then Keep in my note and
 * Remove as text buttons, which wrap at large type, and the failure under them. TalkBack reads the title and the lines
 * as one, then each button, and hears the failure as it comes.
 */
@Composable
private fun EmailNoteBlock(state: DeliveriesState, parcel: Parcel, emailNote: EmailNote) {
    val work = state.source.notes
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val busy = work.emailNoteBusy(parcel.id)
    val lines = remember(emailNote, localizer) { emailNote.lines(localizer) }
    // The day the email expected the parcel counts once as it shows for the parcel, the page recreated included, and
    // again for another day, as the web counts it.
    val day = emailNote.expectedDate?.let { emailNote.expectedDay }
    var dayCounted by rememberSaveable(parcel.id) { mutableStateOf<String?>(null) }
    LaunchedEffect(parcel.id, day) {
        if (day != null && dayCounted != day) {
            dayCounted = day
            state.source.action(EMAIL_NOTE_DAY_SHOWN)
        }
    }
    Column(
        Modifier
            .fillMaxWidth()
            .testTag(PARCEL_NOTE_EMAIL)
            .background(colors.sheetControl, ContinuousRoundedShape(12.dp))
            .padding(start = 12.dp, top = 10.dp, end = 12.dp, bottom = 2.dp)
            .semantics { isTraversalGroup = true },
    ) {
        Column(Modifier.semantics(mergeDescendants = true) {}) {
            val title = type.style(IosTextStyle.Footnote, FontWeight.SemiBold)
            Row(Modifier.padding(bottom = 4.dp).semantics { heading() }, horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                PeekSymbol("envelope", font = title, tint = colors.secondaryText)
                Text(localizer.text("note.email.title"), color = colors.secondaryText, style = title.sfLines())
            }
            // Selectable, to copy a line of it (`.textSelection(.enabled)`).
            SelectionContainer {
                Column { for (line in lines) Text(line, color = colors.label, style = type.subheadline.sfLines()) }
            }
        }
        FlowRow(horizontalArrangement = Arrangement.spacedBy(18.dp)) {
            EmailNoteButton(localizer.text("note.email.keep"), PARCEL_NOTE_EMAIL_KEEP, enabled = !busy && !work.noteDeleting(parcel.id)) {
                work.changeEmailNote(state.source, parcel, keep = true, localizer)
            }
            EmailNoteButton(localizer.text("note.email.remove"), PARCEL_NOTE_EMAIL_REMOVE, enabled = !busy) {
                work.changeEmailNote(state.source, parcel, keep = false, localizer)
            }
        }
        if (work.emailNoteFailed(parcel.id)) {
            Text(
                localizer.text("note.email.failed"),
                Modifier
                    .padding(bottom = 8.dp)
                    .testTag(PARCEL_NOTE_EMAIL_FAILED)
                    .semantics { liveRegion = LiveRegionMode.Assertive },
                color = colors.warning,
                style = type.footnote.sfLines(),
            )
        }
    }
}

/** One of the email block's text buttons, in footnote semibold, at least 40 points tall, dimmed while it can't act. */
@Composable
private fun EmailNoteButton(title: String, tag: String, enabled: Boolean, action: () -> Unit) {
    val colors = PeekTheme.colors
    Text(
        title,
        Modifier
            .testTag(tag)
            .heightIn(min = 40.dp)
            .button(interactionSource = null, indication = PlainPress, enabled = enabled, role = Role.Button, onClick = action)
            .wrapContentHeight(Alignment.CenterVertically)
            .padding(vertical = 6.dp),
        color = if (enabled) colors.ink else colors.ink.copy(alpha = colors.ink.alpha * 0.5f),
        style = PeekTheme.type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines(),
    )
}

/**
 * The note's words (the web's `NoteText`): web and e-mail addresses made links in the ink, underlined; four lines and
 * then More, which shows them all and becomes Less. TalkBack hears More as "note.moreLabel". A parcel's can be
 * selected and copied where `selectable` (`.textSelection(.enabled)`), an order's not, as on the iPhone.
 */
@Composable
internal fun NoteText(text: String, selectable: Boolean = true) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    var open by rememberSaveable(text) { mutableStateOf(false) }
    var long by remember(text) { mutableStateOf(false) }
    val ink = colors.ink
    val words = remember(text, ink) { linked(text, ink) }
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
        // Its links still open with a tap.
        Selectable(selectable) {
            Text(
                words,
                Modifier.testTag(PARCEL_NOTE_TEXT),
                color = colors.label,
                style = type.body.sfLines(),
                maxLines = if (open) Int.MAX_VALUE else NOTE_LINES,
                overflow = TextOverflow.Ellipsis,
                onTextLayout = { layout -> if (!open) long = layout.hasVisualOverflow },
            )
        }
        if (long || open) {
            val label = localizer.text("note.moreLabel")
            Text(
                localizer.text(if (open) "note.less" else "note.more"),
                Modifier
                    .testTag(PARCEL_NOTE_MORE)
                    .heightIn(min = 32.dp)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClickLabel = if (open) null else label) { open = !open }
                    .padding(vertical = 6.dp),
                color = ink,
                style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines(),
            )
        }
    }
}

/** `content`, whose text can be selected and copied where `selectable`. */
@Composable
private fun Selectable(selectable: Boolean, content: @Composable () -> Unit) {
    if (selectable) SelectionContainer(content = content) else content()
}

/** The note's text with its addresses as links ([notePieces]). */
private fun linked(text: String, ink: Color): AnnotatedString = buildAnnotatedString {
    for (piece in notePieces(text)) {
        val href = piece.href
        if (href == null) {
            append(piece.text)
        } else {
            withLink(LinkAnnotation.Url(href, TextLinkStyles(SpanStyle(color = ink, textDecoration = TextDecoration.Underline)))) {
                append(piece.text)
            }
        }
    }
}

/**
 * One of the note's files as a tile `side` across with 10-point corners: a photo's thumbnail, read once for the process
 * ([ParcelNoteWork.pictures]); the demo's box drawn; a PDF's page with its "PDF" badge.
 */
@Composable
internal fun NoteFileTile(state: DeliveriesState, parcel: Parcel, file: PackageFile, side: Dp, modifier: Modifier = Modifier) {
    val colors = PeekTheme.colors
    val shape = ContinuousRoundedShape(TILE_RADIUS)
    Box(
        modifier
            .size(side)
            .clip(shape)
            .background(colors.ink.copy(alpha = colors.ink.alpha * 0.06f), shape)
            .border(1.dp, colors.secondaryLabel.copy(alpha = colors.secondaryLabel.alpha * 0.25f), shape),
        contentAlignment = Alignment.Center,
    ) {
        when {
            file.contentType.isPdf -> PdfTile(side)
            file.url == DemoNote.BOX -> DemoBox(side)
            else -> {
                val picture = rememberNotePicture(state, parcel, file, thumbnail = true)
                if (picture is NotePicture.Read) {
                    Image(picture.image, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                } else {
                    PeekSymbol("photo.on.rectangle", font = PeekTheme.type.fixed(side.value * 0.32f), tint = colors.secondaryText)
                }
            }
        }
    }
}

/** A photo's picture as it is read ([rememberNotePicture]): on its way, read, or not read. */
private sealed interface NotePicture {
    data object Loading : NotePicture

    class Read(val image: ImageBitmap) : NotePicture

    /** Not read: [error] says why, null where the file has gone. */
    class Failed(val error: Throwable?) : NotePicture
}

/** A photo's picture, its thumbnail or the photo itself: read once for the process, or why it can't be. */
@Composable
private fun rememberNotePicture(state: DeliveriesState, parcel: Parcel, file: PackageFile, thumbnail: Boolean): NotePicture {
    val work = state.source.notes
    val key = "${file.id}:${if (thumbnail) "thumb" else "full"}"
    val picture by produceState<NotePicture>(work.pictures.get(key)?.let { NotePicture.Read(it) } ?: NotePicture.Loading, key) {
        if (value is NotePicture.Read) return@produceState
        value = try {
            val bytes = state.source.noteFileBytes(parcel, file, thumbnail)
            val read = bytes?.let { data ->
                withContext(Dispatchers.Default) {
                    NoteFilePreparation.picture(data, if (thumbnail) TILE_PIXELS else VIEWER_PIXELS)?.asImageBitmap()
                }
            }
            when {
                read != null -> NotePicture.Read(read).also { work.pictures.put(key, read) }
                bytes == null -> NotePicture.Failed(null)
                else -> NotePicture.Failed(NoteFileError(NoteFileProblem.Unreadable))
            }
        } catch (error: CancellationException) {
            throw error
        } catch (error: Exception) {
            NotePicture.Failed(error)
        }
    }
    return picture
}

/** A PDF's tile: a page with lines on it, and "PDF" on a dark badge at its foot. */
@Composable
private fun PdfTile(side: Dp) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Box(Modifier.fillMaxSize().background(colors.paper), contentAlignment = Alignment.Center) {
        PeekSymbol("doc.text", font = type.fixed(side.value * 0.42f), tint = colors.secondaryText)
        Text(
            localizedPdf(),
            Modifier
                .align(Alignment.BottomStart)
                .padding(start = 6.dp, bottom = 6.dp)
                .background(colors.label.copy(alpha = 0.75f), ContinuousRoundedShape(4.dp))
                .padding(horizontal = 4.dp, vertical = 1.dp),
            color = colors.background,
            style = type.fixed(10f, FontWeight.Bold),
        )
    }
}

@Composable
private fun localizedPdf(): String = LocalLocalizer.current.text("note.files.pdf")

/** The demo's photo of its box, drawn: a parcel on cardboard brown. */
@Composable
private fun DemoBox(side: Dp) {
    Box(Modifier.fillMaxSize().background(DEMO_CARDBOARD), contentAlignment = Alignment.Center) {
        PeekSymbol("shippingbox.fill", font = PeekTheme.type.fixed(side.value * 0.46f), tint = DEMO_BOX)
    }
}

/**
 * Opens a PDF in the phone's viewer, through the app's FileProvider; one the phone can't open is offered to share. One
 * that can't be read says why in the alert (`actionError`), as the iPhone's does; one gone meanwhile opens nothing.
 */
private suspend fun openPdf(context: Context, state: DeliveriesState, parcel: Parcel, file: PackageFile) {
    val uri = try {
        val bytes = state.source.noteFileBytes(parcel, file, thumbnail = false) ?: return
        NoteFileHandOut.write(context, file.name, bytes)
    } catch (error: CancellationException) {
        throw error
    } catch (error: Exception) {
        state.actionError = state.source.errorMessage(error)
        return
    }
    if (!NoteFileHandOut.view(context, uri, file.contentType.rawValue)) NoteFileHandOut.share(context, uri, file.contentType.rawValue, file.name)
}

/** Opens one of the note's files: a photo full screen ([NoteViewing]), from the page `pageId` if one; a PDF in the phone's viewer. */
private fun openNoteFile(scope: CoroutineScope, context: Context, state: DeliveriesState, parcel: Parcel, file: PackageFile, pageId: UUID?) {
    if (file.contentType.isPdf) {
        scope.launch { openPdf(context, state, parcel, file) }
    } else {
        state.source.notes.viewing = NoteViewing(parcel.id, file.id, pageId)
    }
}

// MARK: - The list's mark

/** The list's quiet mark after a parcel's name: a note, or a paperclip once it holds a photo or a file. */
internal fun noteMarkSymbol(parcel: Parcel): String? = when {
    !parcel.hasNote -> null
    !parcel.files.isNullOrEmpty() -> "paperclip"
    else -> "note.text"
}

/**
 * A card's name with its note's quiet mark after it ([noteMarkSymbol]) in the secondary ink, held to the name's last
 * word by a no-break space so that it never wraps alone. TalkBack hears "has a note" in the card's label instead.
 */
@Composable
internal fun noteMarked(name: String, parcel: Parcel): Pair<AnnotatedString, Map<String, InlineTextContent>> =
    noteMarked(name, noteMarkSymbol(parcel))

/** A name with the note mark [symbol] after it, as a parcel's card has it; the name alone without one. */
@Composable
internal fun noteMarked(name: String, symbol: String?): Pair<AnnotatedString, Map<String, InlineTextContent>> {
    if (symbol == null) return AnnotatedString(name) to emptyMap()
    val colors = PeekTheme.colors
    val font = PeekTheme.type.footnote
    val text = remember(name) {
        buildAnnotatedString {
            append(name)
            append('\u00A0')
            appendInlineContent(LIST_NOTE_MARK, "\uFFFC")
        }
    }
    val content = mapOf(
        LIST_NOTE_MARK to InlineTextContent(Placeholder(1.2.em, 1.em, PlaceholderVerticalAlign.TextCenter)) {
            Box(Modifier.fillMaxSize().testTag(LIST_NOTE_MARK), contentAlignment = Alignment.Center) {
                PeekSymbol(symbol, font = font, tint = colors.secondaryText)
            }
        },
    )
    return text to content
}

/** What TalkBack hears of the mark, after the name. */
internal fun noteMarkLabel(parcel: Parcel, localizer: Localizer): String? = if (parcel.hasNote) localizer.text("note.hasNote") else null

// MARK: - The sheet

/** What the note sheet shows, kept as it goes down. */
private data class NotingShown(val request: NoteRequest, val work: NoteSheetWork)

/**
 * The note sheet (the web's `NoteSheet`, the iPhone's `ParcelNoteSheet`) over the whole window, where the tab shell
 * draws it: the app's [Sheet], as tall as what it holds and then the large detent. The page's goes with its page and
 * shows nothing once its parcel has gone; a card's shows the parcel as its menu found it. While its words are being
 * saved, nothing sends it away. Then the photo viewer, over the whole window, and the camera's permission and photo.
 */
@Composable
internal fun ParcelNoteHost(state: DeliveriesState) {
    val request = state.noting
    val notes = state.source.notes
    val context = LocalContext.current
    val photo = LocalLocalizer.current.text("note.files.photo")
    val choosers = rememberNoteChoosers(state)
    // Back from the camera or a chooser, what came back joins the note: on the sheet as it was, or on the sheet made
    // again once its parcel is back, where the system ended Peek meanwhile.
    val away = state.noteAway
    LaunchedEffect(away, state.parcels, state.navigator.restoring) {
        val trip = away ?: return@LaunchedEffect
        val back = trip.back ?: return@LaunchedEffect
        val sheet = notes.sheet(trip.request.id)?.takeIf { request?.id == trip.request.id } ?: state.reopenNote(trip) ?: return@LaunchedEffect
        state.noteAway = null
        addBack(state, context, sheet, trip, back, photo)
    }
    val unshown = request?.pageId != null && request.pageId != state.navigator.navigation.shown
    val work = request?.let { notes.sheet(it.id) }
    val current = request != null && work != null && !unshown
    var up by remember { mutableStateOf(false) }
    if (current) up = true
    LaunchedEffect(request?.id, current) {
        if (request == null || current) return@LaunchedEffect
        state.closeNote()
        if (!up) state.noteClosed()
    }
    var kept by remember { mutableStateOf<NotingShown?>(null) }
    if (current) kept = NotingShown(request, work)
    val shown = kept
    val parcel = shown?.let { state.notedParcel(it.request, it.work, state.parcels) }
    val done = work?.takeIf { current }?.done == true
    LaunchedEffect(done) { if (done) state.closeNote() }
    Sheet(
        visible = current,
        onDismiss = { state.closeNote() },
        paneTitle = LocalLocalizer.current.text("note.title"), id = "note",
        detents = listOf(SheetDetent.Fitted, SheetDetent.Large),
        onClosed = {
            up = false
            kept = null
            state.noteClosed()
        },
        dismissible = shown?.work?.saving != true,
        lit = true,
    ) {
        if (shown != null && parcel != null) ParcelNoteSheet(state, shown.work, parcel, choosers)
    }
    NoteViewerHost(state)
    // Back online, what waited for a connection goes.
    val waitingOnline = notes.waitingOnline
    DisposableEffect(waitingOnline) {
        if (!waitingOnline) return@DisposableEffect onDispose {}
        val connectivity = context.getSystemService(ConnectivityManager::class.java)
        val source = state.source
        val callback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                source.scope.launch { notes.online(source) }
            }
        }
        val registered = try {
            connectivity?.registerDefaultNetworkCallback(callback)
            connectivity != null
        } catch (_: Exception) {
            false
        }
        onDispose { if (registered) runCatching { connectivity?.unregisterNetworkCallback(callback) } }
    }
}

/**
 * The sheet's body, 22 in from the sides, 560 wide at most: the parcel's name over "Your note" with its ✕; the field,
 * five lines at least, its placeholder, its words cut at 1,000 characters; the lock line ("note.private", or where a
 * guest's note is kept) with the characters left for the last 100, said to TalkBack once typing pauses; the files, each
 * opening as the card's do, and those on their way, each with its ✕ or its retry; the problems; "Add a photo or file", which opens to the camera,
 * the photos and the files; why the save failed; Save; and Delete where it opened on a note. A file removed says so
 * with its Undo at the sheet's foot. Photos and PDFs dragged from another app can be dropped anywhere on it ([noteDrop]).
 */
@Composable
private fun ParcelNoteSheet(state: DeliveriesState, sheet: NoteSheetWork, parcel: Parcel, choosers: NoteChoosers) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val source = state.source
    val notes = source.notes
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val shown = notes.shown(parcel)
    val bottom = sheetBottomInset()
    val name = parcel.label.ifEmpty { localizer.text("common.parcel") }
    val left = ParcelNotes.leftText(sheet.text, localizer)
    // TalkBack hears the count once typing pauses, not on every key.
    LaunchedEffect(left) {
        if (left == null) return@LaunchedEffect
        delay(COUNT_PAUSE)
        state.announce(left)
    }
    val toast = notes.toast?.takeIf { it.kind.ofFile && it.parcelId == parcel.id }
    Box(Modifier.fillMaxSize().ground(colors.sheet).noteDrop(state, sheet, parcel)) {
        KeyboardScrollColumn(Modifier.fillMaxSize(), bottom = bottom, dismissesKeyboard = true) {
            Column(
                Modifier
                    .testTag(PARCEL_NOTE_SHEET)
                    .fillMaxWidth()
                    .wrapContentWidth()
                    .widthIn(max = NOTE_SHEET_WIDTH)
                    .fillMaxWidth()
                    .padding(start = NOTE_SHEET_SIDE, top = 22.dp, end = NOTE_SHEET_SIDE, bottom = 18.dp + bottom + if (toast != null) 72.dp else 0.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                NoteSheetHeader(name, sheet.saving) { state.closeNote() }
                NoteField(sheet, name)
                LockLine(
                    if (source.isGuest) "iphone" else "lock",
                    localizer.text(if (source.isGuest) "note.guestApp" else "note.private"),
                    left,
                    full = ParcelNotes.length(sheet.text) >= ParcelNotes.MAX_LENGTH,
                )
                val files = shown.files.orEmpty()
                val uploads = notes.uploads(parcel.id)
                if (files.isNotEmpty() || uploads.isNotEmpty()) {
                    Row(Modifier.horizontalScroll(rememberScrollState()).padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        for (file in files) {
                            Box {
                                NoteFileTile(
                                    state, parcel, file, SHEET_TILE,
                                    Modifier
                                        .button(interactionSource = null, indication = PlainPress, role = Role.Button, shape = ContinuousRoundedShape(10.dp)) {
                                            openNoteFile(scope, context, state, parcel, file, sheet.request.pageId)
                                        }
                                        .semantics { contentDescription = localizer.fileLabel(file) },
                                )
                                RemoveBadge(localizer.text("note.files.remove", mapOf("name" to fileTitle(file.name)))) {
                                    notes.removeFile(source, parcel, file, sheet.request.pageId)
                                }
                            }
                        }
                        for (upload in uploads) {
                            Box {
                                UploadTile(upload) { notes.retry(source, upload.key) }
                                RemoveBadge(localizer.text("note.files.remove", mapOf("name" to fileTitle(upload.name)))) { notes.dismiss(upload.key) }
                            }
                        }
                    }
                }
                ProblemLines(state, parcel, uploads)
                AddFiles(state, sheet, parcel, choosers)
                if (sheet.failed) SaveFailure()
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    SaveButton(sheet.saving) { notes.save(source, sheet, parcel) }
                    if (sheet.openedWithNote) {
                        Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                            Text(
                                localizer.text("note.delete"),
                                Modifier
                                    .testTag(PARCEL_NOTE_DELETE)
                                    .heightIn(min = 44.dp)
                                    .button(interactionSource = null, indication = PlainPress, enabled = !sheet.saving, role = Role.Button) {
                                        notes.deleteNote(source, parcel, sheet.request.pageId)
                                        sheet.done = true
                                    }
                                    .plainDisabled(!sheet.saving)
                                    .padding(horizontal = 16.dp, vertical = 11.dp),
                                color = colors.red,
                                style = type.headline.sfLines(),
                            )
                        }
                    }
                }
            }
        }
        if (toast != null) {
            NoteUndoToast(
                state, toast, null,
                Modifier
                    .align(Alignment.BottomCenter)
                    .padding(start = 16.dp, end = 16.dp, bottom = bottom + 12.dp)
                    .widthIn(max = NOTE_TOAST_WIDTH),
            )
        }
        if (sheet.dropping) NoteDropHint()
    }
}

/** The parcel's name in footnote secondary over "Your note" in title2 semibold, and the ✕, off while the words are saved. */
@Composable
private fun NoteSheetHeader(name: String, saving: Boolean, close: () -> Unit) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val closeLabel = localizer.text("common.close")
    Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(name, color = colors.secondaryText, style = type.footnote.sfLines(), maxLines = 2, overflow = TextOverflow.Ellipsis)
            Text(
                localizer.text("note.title"),
                Modifier.testTag(PARCEL_NOTE_TITLE).semantics { heading() },
                color = colors.label,
                style = type.style(IosTextStyle.Title2, FontWeight.SemiBold).sfLines(),
            )
        }
        Box(
            Modifier
                .size(44.dp)
                .testTag(PARCEL_NOTE_CLOSE)
                .button(interactionSource = null, indication = PlainPress, enabled = !saving, role = Role.Button, shape = CircleShape, onClick = close)
                .plainDisabled(!saving)
                .semantics { contentDescription = closeLabel },
            contentAlignment = Alignment.Center,
        ) {
            Box(Modifier.size(36.dp).background(colors.sheetButton, CircleShape), contentAlignment = Alignment.Center) {
                PeekSymbol("xmark", font = type.fixed(13f, FontWeight.SemiBold), tint = colors.label)
            }
        }
    }
}

/**
 * The note's field: body on the paper, five lines tall at least and growing to twelve, 14 and 12 in, with 14-point
 * continuous corners and a line in the accent while it has the focus. TalkBack names it "note.fieldNamed". It takes
 * the focus 350 ms after the sheet comes up, the keyboard with it and the cursor after the last word, as the iPhone's.
 */
@Composable
private fun NoteField(sheet: NoteSheetWork, name: String) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val style = PeekTheme.type.body.sfLines()
    var focused by remember { mutableStateOf(false) }
    val label = localizer.text("note.fieldNamed", mapOf("name" to name))
    val placeholder = localizer.text("note.placeholder")
    val shape = ContinuousRoundedShape(14.dp)
    val focus = remember { FocusRequester() }
    LaunchedEffect(sheet) {
        if (sheet.focusAsked) return@LaunchedEffect
        delay(FOCUS_PAUSE)
        sheet.focusAsked = true
        focus.requestFocus()
    }
    BasicTextField(
        sheet.textField,
        Modifier
            .fillMaxWidth()
            .testTag(PARCEL_NOTE_FIELD)
            .focusRequester(focus)
            .keptFocus(PARCEL_NOTE_FIELD)
            .onFocusChanged { focused = it.isFocused }
            .semantics { contentDescription = label },
        inputTransformation = sheet.typing,
        textStyle = style.copy(color = colors.label),
        lineLimits = TextFieldLineLimits.MultiLine(minHeightInLines = 5, maxHeightInLines = 12),
        cursorBrush = SolidColor(colors.accent),
        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
        decorator = { text ->
            Box(
                Modifier
                    .background(colors.paper, shape)
                    .border(if (focused) 1.5.dp else 1.dp, if (focused) colors.accent else colors.separator, shape)
                    .padding(horizontal = 14.dp, vertical = 12.dp),
            ) {
                if (sheet.text.isEmpty()) Text(placeholder, Modifier.clearAndSetSemantics {}, color = colors.tertiaryLabel, style = style)
                text()
            }
        },
    )
}

/**
 * The lock, or the phone for a guest's note kept on it ([symbol]), and who can see the note, in footnote secondary; the
 * characters left at the trailing end for the last 100, in the warning colour once none are ([full]).
 */
@Composable
private fun LockLine(symbol: String, text: String, left: String?, full: Boolean) {
    val colors = PeekTheme.colors
    val style = PeekTheme.type.footnote
    Row(Modifier.testTag(PARCEL_NOTE_LOCK), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        PeekSymbol(symbol, Modifier.alignByBaseline(), font = style, tint = colors.secondaryText)
        Text(text, Modifier.weight(1f).alignByBaseline(), color = colors.secondaryText, style = style.sfLines())
        if (left != null) {
            Text(
                left,
                Modifier.alignByBaseline().testTag(PARCEL_NOTE_COUNT),
                color = if (full) colors.warning else colors.secondaryText,
                style = style.sfLines(),
            )
        }
    }
}

/**
 * Why the save failed (the iPhone's `failure`): exclamationmark.circle 8 before "note.failed" in footnote, in the
 * warning colour, 12 in on its soft colour at 60 % with 12-point corners. TalkBack hears it as it comes.
 */
@Composable
private fun SaveFailure() {
    val colors = PeekTheme.colors
    val style = PeekTheme.type.footnote
    Row(
        Modifier
            .fillMaxWidth()
            .testTag(PARCEL_NOTE_FAILED)
            .semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite }
            .background(colors.warningSoft.copy(alpha = colors.warningSoft.alpha * 0.6f), ContinuousRoundedShape(12.dp))
            .padding(12.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        PeekSymbol("exclamationmark.circle", Modifier.alignByBaseline(), font = style, tint = colors.warning)
        Text(LocalLocalizer.current.text("note.failed"), Modifier.weight(1f).alignByBaseline(), color = colors.warning, style = style.sfLines())
    }
}

/** A file on its way: its picture or a PDF's page, dimmed under a spinner, or under its retry once it stopped. */
@Composable
private fun UploadTile(upload: NoteUpload, retry: () -> Unit) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val shape = ContinuousRoundedShape(10.dp)
    val stopped = upload.problem != null
    val label = if (stopped) {
        "${localizer.text("note.files.retry")}: ${upload.name}"
    } else {
        localizer.text("note.files.uploading", mapOf("name" to upload.name))
    }
    Box(
        Modifier
            .size(SHEET_TILE)
            .testTag(if (stopped) PARCEL_NOTE_RETRY else PARCEL_NOTE_UPLOAD)
            .then(
                if (stopped) {
                    Modifier.button(interactionSource = null, indication = PlainPress, role = Role.Button, shape = shape, onClick = retry)
                } else {
                    Modifier
                },
            )
            .clip(shape)
            .background(colors.ink.copy(alpha = colors.ink.alpha * 0.06f), shape)
            .clearAndSetSemantics {
                contentDescription = label
                if (stopped) {
                    role = Role.Button
                    onClick {
                        retry()
                        true
                    }
                }
            },
        contentAlignment = Alignment.Center,
    ) {
        val picture = upload.picture
        when {
            upload.pdf -> PdfTile(SHEET_TILE)
            picture != null -> Image(picture, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop, alpha = 0.55f)
        }
        Box(Modifier.size(34.dp).background(colors.sheet.copy(alpha = 0.9f), CircleShape), contentAlignment = Alignment.Center) {
            if (stopped) {
                PeekSymbol(
                    if (upload.problem == NoteFileProblem.Offline) "wifi.exclamationmark" else "arrow.clockwise",
                    font = PeekTheme.type.fixed(15f, FontWeight.SemiBold), tint = colors.label,
                )
            } else {
                ActivityIndicator(size = 18.dp, tint = colors.label)
            }
        }
    }
}

/** A tile's ✕ at its top trailing corner, 24 across on the label at 80 %, in a touch 44 across. */
@Composable
private fun BoxScope.RemoveBadge(label: String, remove: () -> Unit) {
    val colors = PeekTheme.colors
    Box(
        Modifier
            .align(Alignment.TopEnd)
            .offset(x = 12.dp, y = (-12).dp)
            .size(44.dp)
            .testTag(PARCEL_NOTE_REMOVE)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button, shape = CircleShape, onClick = remove)
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) {
        Box(Modifier.size(24.dp).background(colors.label.copy(alpha = 0.8f), CircleShape), contentAlignment = Alignment.Center) {
            PeekSymbol("xmark", font = PeekTheme.type.fixed(10f, FontWeight.Bold), tint = colors.background)
        }
    }
}

/**
 * The problems, each a line with a warning in the warning colour: the files that never joined; that the phone is
 * offline, said once whatever the number of files waiting; and each file another try may get through, with its retry.
 */
@Composable
private fun ProblemLines(state: DeliveriesState, parcel: Parcel, uploads: List<NoteUpload>) {
    val localizer = LocalLocalizer.current
    val notes = state.source.notes
    val lines = notes.lines(parcel.id)
    val offline = uploads.any { it.problem == NoteFileProblem.Offline }
    val failed = uploads.filter { it.problem != null && it.problem != NoteFileProblem.Offline }
    if (lines.isEmpty() && !offline && failed.isEmpty()) return
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        for (line in lines) ProblemLine(localizer.fileProblemLine(line.problem, line.name, line.size), "exclamationmark.triangle")
        if (offline) ProblemLine(localizer.fileProblemLine(NoteFileProblem.Offline, ""), "wifi.exclamationmark")
        for (upload in failed) {
            ProblemLine(localizer.fileProblemLine(upload.problem ?: NoteFileProblem.Failed, upload.name, upload.size), "exclamationmark.triangle") {
                notes.retry(state.source, upload.key)
            }
        }
    }
}

@Composable
private fun ProblemLine(text: String, symbol: String, retry: (() -> Unit)? = null) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val style = PeekTheme.type.footnote
    Row(
        Modifier.fillMaxWidth().testTag(PARCEL_NOTE_PROBLEM).semantics(mergeDescendants = retry == null) { liveRegion = LiveRegionMode.Polite },
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        PeekSymbol(symbol, Modifier.alignByBaseline(), font = style, tint = colors.warning)
        Text(text, Modifier.weight(1f).alignByBaseline(), color = colors.warning, style = style.sfLines())
        if (retry != null) {
            Text(
                localizer.text("note.files.retry"),
                Modifier.alignByBaseline().button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = retry),
                color = colors.ink,
                style = PeekTheme.type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines(),
            )
        }
    }
}

/**
 * The ways to add a file to a note, each taking its person to another app: taking a photo, where the phone has a
 * camera, choosing photos ([ActivityResultContracts.PickMultipleVisualMedia]) and choosing files
 * ([ActivityResultContracts.OpenMultipleDocuments], PDFs and photos).
 */
@Stable
private class NoteChoosers(val camera: (NoteSheetWork) -> Unit, val photos: (NoteSheetWork, room: Int) -> Unit, val documents: (NoteSheetWork) -> Unit)

/**
 * The photo picker, choosing no more photos than the note has room for (its input, `maxSelectionCount`): the
 * one-photo picker where one more fits, as the system's picker chooses two at least once it takes several.
 */
private class PickPhotos : ActivityResultContract<Int, List<Uri>>() {
    private val one = ActivityResultContracts.PickVisualMedia()
    private val several = ActivityResultContracts.PickMultipleVisualMedia(ParcelNotes.FILES_PER_PARCEL)

    override fun createIntent(context: Context, input: Int): Intent = if (input <= 1) {
        one.createIntent(context, PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
    } else {
        several.createIntent(context, PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly, maxItems = input))
    }

    // One photo or several, the photos chosen are the intent's data and its clip data.
    override fun parseResult(resultCode: Int, intent: Intent?): List<Uri> = several.parseResult(resultCode, intent)
}

/**
 * The note sheet's [NoteChoosers], waiting where the tab shell draws the sheet: a window made again draws them in its
 * first frame and they take what comes back, even where the system ended Peek while the other app was in front. The
 * sheet goes with its person ([DeliveriesState.noteAway]) and comes back with what they took or chose.
 */
@Composable
private fun rememberNoteChoosers(state: DeliveriesState): NoteChoosers {
    val context = LocalContext.current
    fun returned(back: List<String>) {
        state.noteAway = state.noteAway?.copy(back = back)
    }
    val photos = rememberLauncherForActivityResult(remember { PickPhotos() }) { uris ->
        returned(uris.map(Uri::toString))
    }
    val documents = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris -> returned(uris.map(Uri::toString)) }
    val camera = rememberLauncherForActivityResult(ActivityResultContracts.TakePicture()) { taken ->
        val path = state.noteAway?.camera ?: return@rememberLauncherForActivityResult
        if (!taken) File(path).delete()
        returned(if (taken) listOf(path) else emptyList())
    }
    // Where no app takes it (the camera app turned off, or a work profile's policy), nothing opens or stays.
    fun go(sheet: NoteSheetWork, cameraFile: File? = null, photos: Boolean = false, launch: () -> Unit) {
        state.noteAway = NoteAway(sheet.request, sheet.text, sheet.openedWithNote, cameraFile?.path, photos = photos)
        try {
            launch()
        } catch (_: ActivityNotFoundException) {
            state.noteAway = null
            cameraFile?.delete()
        }
    }
    fun takePhoto(sheet: NoteSheetWork) {
        val (file, uri) = NoteFileHandOut.cameraTarget(context)
        go(sheet, file) { camera.launch(uri) }
    }
    val permission = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        val sheet = state.noting?.let { state.source.notes.sheet(it.id) }
        if (granted && sheet != null) takePhoto(sheet)
    }
    return remember(state, context, photos, documents, camera, permission) {
        NoteChoosers(
            camera = { sheet ->
                // A phone that has the camera permission in its manifest must be granted it to hand the camera a photo to take.
                if (ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                    takePhoto(sheet)
                } else {
                    permission.launch(Manifest.permission.CAMERA)
                }
            },
            photos = { sheet, room -> go(sheet, photos = true) { photos.launch(room) } },
            documents = { sheet -> go(sheet) { documents.launch(ParcelNotes.pickerTypes.toTypedArray()) } },
        )
    }
}

/**
 * What came back to `sheet` from its [trip] joins its note: the photo the camera wrote, read and then deleted, or the
 * photos and files chosen. A photo taken or chosen from the photos is named `photo` ("note.files.photo"), as the
 * iPhone names it; a file chosen keeps its own name. A parcel gone meanwhile takes nothing, and the camera's photo goes.
 */
private fun addBack(state: DeliveriesState, context: Context, sheet: NoteSheetWork, trip: NoteAway, back: List<String>, photo: String) {
    if (back.isEmpty()) return
    val source = state.source
    val camera = trip.camera
    val parcel = state.notedParcel(sheet.request, sheet, source.parcels.value)
    if (parcel == null) {
        camera?.let { File(it).delete() }
        return
    }
    val picks = if (camera != null) {
        val file = File(camera)
        listOf(
            NotePick(photo, pdf = false) {
                withContext(Dispatchers.IO) {
                    val bytes = file.readBytes()
                    file.delete()
                    NoteFilePreparation.prepare(bytes, photo, "image/jpeg")
                }
            },
        )
    } else if (trip.photos) {
        back.map { address ->
            val uri = address.toUri()
            NotePick(photo, pdf = false) { named(NoteFilePreparation.prepare(context, uri), photo) }
        }
    } else {
        back.map { address ->
            val uri = address.toUri()
            val pdf = context.contentResolver.getType(uri) == "application/pdf"
            NotePick(uri.lastPathSegment?.substringAfterLast('/').orEmpty(), pdf) { NoteFilePreparation.prepare(context, uri) }
        }
    }
    source.notes.add(source, parcel, picks)
}

/** `upload` named `name`, with the extension its kind takes; a PDF keeps its own name. */
private fun named(upload: NoteFileUpload, name: String): NoteFileUpload =
    if (upload.type.isPdf) upload else NoteFileUpload(upload.bytes, noteFileName(name, upload.type), upload.type, upload.width, upload.height)

/**
 * Takes photos and PDFs dragged onto the sheet from another app (`.onDrop(of: [.image, .pdf])`), as those chosen from
 * the photos or the files join the note: each keeps the name the app that gave it says, else "photo" or "PDF", as many as
 * the note has room for, the rest said too many. While such a drag is over the sheet ([NoteSheetWork.dropping]), the
 * sheet says where to drop it ([NoteDropHint]). Nothing is taken while the words are being saved. The drop's read access to what it
 * holds is let go once each file taken has been read.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun Modifier.noteDrop(state: DeliveriesState, sheet: NoteSheetWork, parcel: Parcel): Modifier {
    val activity = LocalActivity.current
    val context = LocalContext.current
    val localizer = LocalLocalizer.current
    val dropped by rememberUpdatedState(parcel)
    val words by rememberUpdatedState(localizer)
    val target = remember(state, sheet, activity, context) {
        object : DragAndDropTarget {
            override fun onEntered(event: DragAndDropEvent) {
                sheet.dropping = true
            }

            override fun onExited(event: DragAndDropEvent) {
                sheet.dropping = false
            }

            override fun onEnded(event: DragAndDropEvent) {
                sheet.dropping = false
            }

            override fun onDrop(event: DragAndDropEvent): Boolean {
                sheet.dropping = false
                val drag = event.toAndroidDragEvent()
                val clip = drag.clipData ?: return false
                val permissions = activity?.requestDragAndDropPermissions(drag)
                val files = droppedNoteFiles(clip) { context.contentResolver.getType(it) }
                if (files.isEmpty()) {
                    permissions?.release()
                    return false
                }
                val source = state.source
                val access = DropAccess(minOf(files.size, source.notes.room(dropped))) { permissions?.release() }
                val picks = files.map { (uri, pdf) ->
                    val fallback = words.text(if (pdf) "note.files.pdf" else "note.files.photo")
                    NotePick(fallback, pdf) {
                        try {
                            NoteFilePreparation.prepare(context, uri).let { if (it.name.isBlank()) named(it, fallback) else it }
                        } finally {
                            access.read()
                        }
                    }
                }
                source.notes.add(source, dropped, picks)
                return true
            }
        }
    }
    return dragAndDropTarget(shouldStartDragAndDrop = { event -> !sheet.saving && event.mimeTypes().any(::takesNoteFile) }, target = target)
}

/** Whether a file of `type` can join a note: any picture, which is turned away later if it isn't one a note takes, or a PDF. */
internal fun takesNoteFile(type: String): Boolean = type.startsWith("image/") || type == PDF_TYPE

/**
 * The photos and PDFs [clip] holds, each with whether it is a PDF: by the type its app gives it ([typeOf]), else by the
 * one picture or PDF type the drag says it holds. Text, and files of other kinds, stay out.
 */
internal fun droppedNoteFiles(clip: ClipData, typeOf: (Uri) -> String?): List<Pair<Uri, Boolean>> = (0 until clip.itemCount).mapNotNull { index ->
    val uri = clip.getItemAt(index).uri ?: return@mapNotNull null
    val type = runCatching { typeOf(uri) }.getOrNull() ?: clip.description.singleNoteType()
    type?.takeIf(::takesNoteFile)?.let { uri to (it == PDF_TYPE) }
}

/** The one picture or PDF type a drag says it holds, for a file its app doesn't type. */
private fun ClipDescription.singleNoteType(): String? =
    (0 until mimeTypeCount).map(::getMimeType).filter(::takesNoteFile).distinct().singleOrNull()

/**
 * A drop's read access to the files it holds ([release] lets it go), kept until [left] of them, those the note had room
 * for, have each been read, or failed to be.
 */
internal class DropAccess(private var left: Int, private val release: () -> Unit) {
    init {
        if (left <= 0) release()
    }

    @Synchronized
    fun read() {
        left -= 1
        if (left == 0) release()
    }
}

/**
 * `dropHint`: a paperclip in title over "note.files.drop" in headline, 10 apart, in the ink, filling the sheet 12 in on
 * the soft yellow at 92 %, its corners of 20 traced by a dashed line of ochre 2 wide (8 on, 6 off). TalkBack hears none
 * of it, and touches go through it.
 */
@Composable
private fun NoteDropHint() {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val ochre = colors.resolve(ExperimentalPalette.ochre)
    val shape = ContinuousRoundedShape(20.dp)
    Column(
        Modifier
            .fillMaxSize()
            .padding(12.dp)
            .testTag(PARCEL_NOTE_DROP)
            .clearAndSetSemantics {}
            .background(colors.yellowSoft.copy(alpha = colors.yellowSoft.alpha * 0.92f), shape)
            .drawWithContent {
                drawContent()
                val inset = 1.dp.toPx()
                val outline = shape.createOutline(Size(size.width - 2 * inset, size.height - 2 * inset), layoutDirection, this)
                translate(inset, inset) {
                    drawOutline(outline, ochre, style = Stroke(width = 2.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(8.dp.toPx(), 6.dp.toPx()))))
                }
            },
        verticalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        PeekSymbol("paperclip", font = type.title, tint = colors.ink)
        Text(LocalLocalizer.current.text("note.files.drop"), color = colors.ink, textAlign = TextAlign.Center, style = type.headline.sfLines())
    }
}

/**
 * "Add a photo or file" with its paperclip, an outlined button 44 tall at least; it opens to the [NoteChoosers]:
 * taking a photo, where the phone has a camera, choosing photos and choosing a file. A note with no room says so
 * instead.
 */
@Composable
private fun AddFiles(state: DeliveriesState, sheet: NoteSheetWork, parcel: Parcel, choosers: NoteChoosers) {
    val localizer = LocalLocalizer.current
    val context = LocalContext.current
    val source = state.source
    val notes = source.notes
    val hasCamera = remember { NoteFileHandOut.hasCamera(context) }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedButton(localizer.text("note.files.add"), "paperclip", PARCEL_NOTE_ADD) {
            if (notes.room(parcel) <= 0) notes.refuseFull(source, parcel.id) else sheet.choosing = !sheet.choosing
        }
        if (sheet.choosing) {
            Column(Modifier.padding(start = 12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                if (hasCamera) {
                    ChoiceRow(localizer.text("note.files.camera"), "camera", PARCEL_NOTE_CAMERA) {
                        sheet.choosing = false
                        choosers.camera(sheet)
                    }
                }
                ChoiceRow(localizer.text("note.files.photos"), "photo.on.rectangle", PARCEL_NOTE_PHOTOS) {
                    sheet.choosing = false
                    choosers.photos(sheet, notes.room(parcel))
                }
                ChoiceRow(localizer.text("note.files.documents"), "doc", PARCEL_NOTE_DOCUMENTS) {
                    sheet.choosing = false
                    choosers.documents(sheet)
                }
            }
        }
    }
}

/** One of the ways to add a file: its symbol 10 before its words in body, 44 tall, a plain button. */
@Composable
private fun ChoiceRow(title: String, symbol: String, tag: String, action: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Row(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 44.dp)
            .testTag(tag)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = action)
            .padding(horizontal = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        PeekSymbol(symbol, font = type.body, tint = colors.ink)
        Text(title, color = colors.label, style = type.body.sfLines())
    }
}

/** An outlined button: its symbol 10 before its words in headline, 18 and 11 in, 44 tall at least, 14-point corners. */
@Composable
private fun OutlinedButton(title: String, symbol: String, tag: String, action: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val shape = ContinuousRoundedShape(14.dp)
    Row(
        Modifier
            .testTag(tag)
            .button(interactionSource = null, indication = PressStyle.Tactile, role = Role.Button, shape = shape, onClick = action)
            .background(colors.paper, shape)
            .border(1.dp, colors.separator, shape)
            .heightIn(min = 44.dp)
            .padding(horizontal = 18.dp, vertical = 11.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        PeekSymbol(symbol, font = type.body, tint = colors.label)
        Text(title, color = colors.label, style = type.headline.sfLines())
    }
}

/** "Save note" on the accent across the sheet, 50 tall at least with 16-point corners; a spinner while it saves. */
@Composable
private fun SaveButton(saving: Boolean, save: () -> Unit) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val shape = ContinuousRoundedShape(16.dp)
    Row(
        Modifier
            .fillMaxWidth()
            .testTag(PARCEL_NOTE_SAVE)
            .button(interactionSource = null, indication = PressStyle.Tactile, enabled = !saving, role = Role.Button, shape = shape, onClick = save)
            .background(colors.accent, shape)
            .heightIn(min = 50.dp)
            .padding(horizontal = 20.dp, vertical = 13.dp),
        horizontalArrangement = Arrangement.spacedBy(9.dp, Alignment.CenterHorizontally),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (saving) ActivityIndicator(Modifier.clearAndSetSemantics {}, size = REGULAR_SPINNER, tint = colors.onAccent)
        Text(localizer.text("note.save"), color = colors.onAccent, style = type.headline.sfLines(), textAlign = TextAlign.Center)
    }
}

// MARK: - The toast

/**
 * The note's toast ([ParcelNoteWork.toast]): "{{name}} removed" or "Note deleted." with Undo, in the label's
 * ink; or that either failed, with no button. Drawn where its removal was asked: the sheet, the page, the list.
 */
@Composable
internal fun NoteUndoToast(state: DeliveriesState, toast: NoteToast, backdrop: MaterialBackdrop?, modifier: Modifier = Modifier) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val notes = state.source.notes
    val text = when (toast.kind) {
        NoteToastKind.File -> localizer.text("note.files.removed", mapOf("name" to toast.name.orEmpty()))
        NoteToastKind.Note -> localizer.text("note.deleted")
        NoteToastKind.FileFailed -> localizer.text("note.files.removeFailed", mapOf("name" to toast.name.orEmpty()))
        NoteToastKind.Failed -> localizer.text("note.deleteFailed")
    }
    LaunchedEffect(toast.key) { state.announce(text) }
    Box(modifier.testTag(PARCEL_NOTE_TOAST)) {
        InlineToast(
            text = text,
            button = if (toast.kind.failure) null else localizer.text("app.undo"),
            symbol = if (toast.kind.failure) "exclamationmark.triangle.fill" else "trash",
            tint = if (toast.kind.failure) colors.warning else colors.label,
            action = if (toast.kind.failure) null else notes::undo,
            backdrop = backdrop,
        )
    }
}

// MARK: - The viewer

/**
 * A photo of the note full screen, on black (the web's `NoteFileViewer`): ✕ and its name over "Photo · 1.2 MB" at the
 * top; the photo fitted in the middle; Share, Save (to Downloads) and Remove at the foot, each a third of the width.
 * Save says "Saved" once it has, as TalkBack does, and saves no second copy. Share or Save that fails closes the viewer
 * and says why, as a photo that can't be read does. Remove takes it from the note, with its Undo on the page, and
 * closes the viewer.
 */
@Composable
private fun NoteViewerHost(state: DeliveriesState) {
    val notes = state.source.notes
    val viewing = notes.viewing
    val parcel = viewing?.let { v -> state.parcels.firstOrNull { it.id == v.parcelId } }
    val file = parcel?.let { notes.shown(it) }?.files?.firstOrNull { it.id == viewing.fileId }
    val unshown = viewing?.pageId != null && viewing.pageId != state.navigator.navigation.shown
    LaunchedEffect(viewing, file == null, unshown) { if (viewing != null && (file == null || unshown)) notes.viewing = null }
    var kept by remember { mutableStateOf<Pair<Parcel, PackageFile>?>(null) }
    if (parcel != null && file != null && !unshown) kept = parcel to file
    val localizer = LocalLocalizer.current
    FullScreenCover(
        visible = viewing != null && file != null && !unshown,
        onDismiss = { notes.viewing = null },
        paneTitle = kept?.second?.name?.let(::fileTitle) ?: localizer.text("note.files.photo"),
        id = "noteViewer",
        onClosed = { kept = null },
    ) {
        val shown = kept
        if (shown != null) NoteViewer(state, shown.first, shown.second, viewing?.pageId)
    }
}

@Composable
private fun NoteViewer(state: DeliveriesState, parcel: Parcel, file: PackageFile, pageId: UUID?) {
    val localizer = LocalLocalizer.current
    val type = PeekTheme.type
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val notes = state.source.notes
    val picture = rememberNotePicture(state, parcel, file, thumbnail = false)
    val demo = file.url == DemoNote.BOX
    // A photo that can't be read closes the viewer and says why in the alert (`actionError`), as the iPhone opens no
    // Quick Look on one; one gone meanwhile just closes it.
    LaunchedEffect(picture) {
        val failed = picture as? NotePicture.Failed ?: return@LaunchedEffect
        if (demo || notes.viewing?.fileId != file.id) return@LaunchedEffect
        notes.viewing = null
        failed.error?.let { state.actionError = state.source.errorMessage(it) }
    }
    // What stops Share or Save, which closes the viewer to say it, as above.
    fun stop(why: String?) {
        notes.viewing = null
        why?.let { state.actionError = it }
    }
    suspend fun bytes(): ByteArray? = try {
        state.source.noteFileBytes(parcel, file, thumbnail = false).also { if (it == null) stop(null) }
    } catch (error: CancellationException) {
        throw error
    } catch (error: Exception) {
        stop(state.source.errorMessage(error))
        null
    }
    var saving by remember(file.id) { mutableStateOf(false) }
    var saved by remember(file.id) { mutableStateOf(false) }
    val white = Color.White
    Column(Modifier.fillMaxSize().background(Color.Black).testTag(PARCEL_NOTE_VIEWER).safeDrawingPadding()) {
        Row(
            Modifier.fillMaxWidth().heightIn(min = 64.dp).padding(start = 8.dp, top = 6.dp, end = 8.dp, bottom = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            val close = localizer.text("common.close")
            Box(
                Modifier
                    .size(44.dp)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button, shape = CircleShape) { notes.viewing = null }
                    .semantics { contentDescription = close },
                contentAlignment = Alignment.Center,
            ) {
                PeekSymbol("xmark", font = type.fixed(17f, FontWeight.SemiBold), tint = white)
            }
            Column(Modifier.weight(1f).padding(start = 6.dp)) {
                Text(fileTitle(file.name), color = white, style = type.headline.sfLines().oneLine(), maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(
                    "${localizer.text("note.files.photo")} · ${localizer.megabytes(file.size.toLong())}",
                    color = white.copy(alpha = 0.7f), style = type.footnote.sfLines(),
                )
            }
        }
        Box(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) {
            when {
                picture is NotePicture.Read -> Image(picture.image, fileTitle(file.name), Modifier.fillMaxSize(), contentScale = ContentScale.Fit)
                demo -> Box(Modifier.fillMaxWidth().padding(24.dp).heightIn(min = 240.dp)) { DemoBox(240.dp) }
                picture == NotePicture.Loading -> ActivityIndicator(tint = white)
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = 20.dp, bottom = 8.dp)) {
            ViewerAction(localizer.text("note.files.share"), "square.and.arrow.up", Modifier.weight(1f)) {
                scope.launch {
                    val bytes = bytes() ?: return@launch
                    NoteFileHandOut.share(context, NoteFileHandOut.write(context, file.name, bytes), file.contentType.rawValue, file.name)
                }
            }
            ViewerAction(
                localizer.text(if (saved) "note.files.saved" else "note.files.save"), if (saved) "checkmark" else "square.and.arrow.down",
                Modifier.weight(1f).testTag(PARCEL_NOTE_VIEWER_SAVE)
                    .semantics { if (saving || saved) liveRegion = LiveRegionMode.Polite },
            ) {
                if (saving || saved) return@ViewerAction
                saving = true
                scope.launch {
                    val bytes = bytes() ?: return@launch
                    if (NoteFileHandOut.saveToDownloads(context, file.name, file.contentType.rawValue, bytes)) {
                        saved = true
                    } else {
                        stop(localizer.text("parcel.markFailed"))
                    }
                    saving = false
                }
            }
            ViewerAction(localizer.text("note.files.removeShort"), "trash", Modifier.weight(1f)) {
                notes.viewing = null
                notes.removeFile(state.source, parcel, file, pageId)
            }
        }
    }
}

@Composable
private fun ViewerAction(title: String, symbol: String, modifier: Modifier, action: () -> Unit) {
    val type = PeekTheme.type
    Column(
        modifier
            .heightIn(min = 56.dp)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = action)
            .padding(6.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        PeekSymbol(symbol, font = type.fixed(20f), tint = Color.White)
        val style = type.caption.sfLines()
        Text(
            title, color = Color.White, style = style.oneLine(), maxLines = 1, overflow = TextOverflow.Ellipsis,
            autoSize = MinimumScale(style.fontSize, 0.5f),
        )
    }
}

internal val NOTE_CARD_RADIUS = 18.dp
private val CARD_TILE = 56.dp

/** A file's tile's corners. */
private val TILE_RADIUS = 10.dp

/** A tile on the page, pressed: ringed in its own shape by the keyboard's focus. */
private val TilePress = PlainPress.copy(shape = ContinuousRoundedShape(TILE_RADIUS))
private val SHEET_TILE = 72.dp
private val NOTE_SHEET_WIDTH = 560.dp
private val NOTE_SHEET_SIDE = 22.dp
internal val NOTE_TOAST_WIDTH = 420.dp
internal val NOTE_TOAST_SIDE = 16.dp
internal val NOTE_TOAST_BOTTOM = 12.dp
private const val NOTE_LINES = 4
private val DEMO_CARDBOARD = Color(0xFFD2A877)
private val DEMO_BOX = Color(0xFF8A5A2B)

internal const val PARCEL_NOTE_CARD = "parcelNote.card"
internal const val PARCEL_NOTE_EDIT = "parcelNote.edit"
internal const val PARCEL_NOTE_TEXT = "parcelNote.text"
internal const val PARCEL_NOTE_EMAIL = "parcelNote.email"
internal const val PARCEL_NOTE_TO_VERIFY = "parcelNote.toVerify"
internal const val PARCEL_NOTE_EMAIL_KEEP = "parcelNote.email.keep"
internal const val PARCEL_NOTE_EMAIL_REMOVE = "parcelNote.email.remove"
internal const val PARCEL_NOTE_EMAIL_FAILED = "parcelNote.email.failed"
internal const val PARCEL_NOTE_MORE = "parcelNote.more"
internal const val PARCEL_NOTE_FILE = "parcelNote.file"
internal const val PARCEL_NOTE_SHEET = "parcelNote.sheet"
internal const val PARCEL_NOTE_TITLE = "parcelNote.title"
internal const val PARCEL_NOTE_CLOSE = "parcelNote.close"
internal const val PARCEL_NOTE_FIELD = "parcelNote.field"
internal const val PARCEL_NOTE_LOCK = "parcelNote.lock"
internal const val PARCEL_NOTE_COUNT = "parcelNote.count"
internal const val PARCEL_NOTE_ADD = "parcelNote.add"
internal const val PARCEL_NOTE_DROP = "parcelNote.drop"
internal const val PARCEL_NOTE_CAMERA = "parcelNote.camera"
internal const val PARCEL_NOTE_PHOTOS = "parcelNote.photos"
internal const val PARCEL_NOTE_DOCUMENTS = "parcelNote.documents"
internal const val PARCEL_NOTE_UPLOAD = "parcelNote.upload"
internal const val PARCEL_NOTE_RETRY = "parcelNote.retry"
internal const val PARCEL_NOTE_REMOVE = "parcelNote.remove"
internal const val PARCEL_NOTE_FILE_MENU = "parcelNote.fileMenu"
internal const val PARCEL_NOTE_FILE_PREVIEW = "parcelNote.fileMenu.preview"
internal const val PARCEL_NOTE_FILE_REMOVE = "parcelNote.fileMenu.remove"
internal const val PARCEL_NOTE_PROBLEM = "parcelNote.problem"
internal const val PARCEL_NOTE_FAILED = "parcelNote.failed"
internal const val PARCEL_NOTE_SAVE = "parcelNote.save"
internal const val PARCEL_NOTE_DELETE = "parcelNote.delete"
internal const val PARCEL_NOTE_TOAST = "parcelNote.toast"
internal const val PARCEL_NOTE_VIEWER = "parcelNote.viewer"
internal const val PARCEL_NOTE_VIEWER_SAVE = "parcelNote.viewer.save"
internal const val LIST_NOTE_MARK = "list.noteMark"

private const val PDF_TYPE = "application/pdf"
