package com.plhery.peekdeliverytracker.ui.deliveries

import android.app.Activity
import android.content.Context
import androidx.compose.runtime.MonotonicFrameClock
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.test.core.app.ApplicationProvider
import com.plhery.peekdeliverytracker.core.AccountInvitationMemory
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierPicks
import com.plhery.peekdeliverytracker.core.GivenPostcode
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.MaintenanceNotice
import com.plhery.peekdeliverytracker.core.ParcelCheck
import com.plhery.peekdeliverytracker.core.ShopAddPace
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.ShopImports
import com.plhery.peekdeliverytracker.core.TurnstilePresenter
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.DeliveryEmail
import com.plhery.peekdeliverytracker.core.FriendInvitationStore
import com.plhery.peekdeliverytracker.core.AddByEmailStore
import com.plhery.peekdeliverytracker.core.AppNotices
import com.plhery.peekdeliverytracker.core.AssistantsStore
import com.plhery.peekdeliverytracker.core.SharedResources
import com.plhery.peekdeliverytracker.core.ShopImportClient
import com.plhery.peekdeliverytracker.core.ShopImportStore
import com.plhery.peekdeliverytracker.core.DeviceOrders
import com.plhery.peekdeliverytracker.core.ParcelOrdersStore
import com.plhery.peekdeliverytracker.core.ShopWaitsStore
import com.plhery.peekdeliverytracker.core.SwipeAction
import com.plhery.peekdeliverytracker.core.FriendsActivityStore
import com.plhery.peekdeliverytracker.core.FriendsStore
import com.plhery.peekdeliverytracker.core.NotificationAuthorizationStatus
import com.plhery.peekdeliverytracker.core.NotificationPreset
import com.plhery.peekdeliverytracker.core.OnTheWayRecord
import com.plhery.peekdeliverytracker.core.PassportNumbersRecord
import com.plhery.peekdeliverytracker.core.PassportSeenRecord
import com.plhery.peekdeliverytracker.core.NoteFileAddress
import com.plhery.peekdeliverytracker.core.NoteFileError
import com.plhery.peekdeliverytracker.core.NoteFileProblem
import com.plhery.peekdeliverytracker.core.NoteFileUpload
import com.plhery.peekdeliverytracker.core.ParcelNotes
import com.plhery.peekdeliverytracker.core.withoutFile
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress
import com.plhery.peekdeliverytracker.core.api.PackageFile
import com.plhery.peekdeliverytracker.core.ParcelFeedbackClient
import com.plhery.peekdeliverytracker.core.ParcelFeedbackMemory
import com.plhery.peekdeliverytracker.core.ParcelFeedbackModel
import com.plhery.peekdeliverytracker.core.ParcelShareModel
import com.plhery.peekdeliverytracker.core.ParcelShareNotes
import com.plhery.peekdeliverytracker.core.ParcelStore
import com.plhery.peekdeliverytracker.core.ReviewPrompt
import com.plhery.peekdeliverytracker.core.ReviewRequester
import com.plhery.peekdeliverytracker.core.UserDefaults
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponse
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestCarrierFrom
import com.plhery.peekdeliverytracker.core.api.DeliveryPostcode
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.NotificationPreferences
import com.plhery.peekdeliverytracker.core.api.NotificationStage
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ParcelAlertPreset
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackRequest
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackRequestApp
import com.plhery.peekdeliverytracker.core.api.ParcelShare
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.SameParcelRequestAnswer
import com.plhery.peekdeliverytracker.core.api.ShopLinkResponse
import com.plhery.peekdeliverytracker.core.api.ShopWait
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.platform.PreferencesDefaults
import com.plhery.peekdeliverytracker.ui.arrival.UnlockRequests
import com.plhery.peekdeliverytracker.ui.friends.FakeFriendsClient
import com.plhery.peekdeliverytracker.ui.settings.FakeAddByEmailClient
import com.plhery.peekdeliverytracker.ui.settings.FakeAssistantsClient
import com.plhery.peekdeliverytracker.ui.settings.FakeShopImportClient
import com.plhery.peekdeliverytracker.ui.settings.ShopFinds
import com.plhery.peekdeliverytracker.ui.settings.FakeShopWebPages
import java.io.File
import java.time.Duration
import java.time.Instant
import java.time.ZoneOffset
import java.util.UUID
import kotlin.coroutines.ContinuationInterceptor
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * The deliveries' stores as a test sets them: its parcels, the session, what loads, and what the list asked of them.
 * A new process is a new `launch`, and the app's scope outlives every window, on the test's clock once `RootHost` shows
 * them ([dispatcher]). Archiving, restoring, deleting, renaming, muting and changing the carrier change the parcels as
 * the store does, or fail with `failure`, an archive once `archiving` lets it go when a test holds it, a mute once
 * `muting` does, an answer to the email's offer once `choosing` does, a carrier change once `changing` does and a
 * parcel's check once `checkingParcel` does; a check of every parcel answers `checkResult`, or waits for `checking`
 * when a test holds it, and finds the parcels as `found` next has them, if it has any. The server refuses the numbers
 * of `refusals`, once `refusing` lets its answer go (or, for one question, `refusingRegardless`). The demo is the
 * demo's session. The rating prompt keeps its days in a store of its own, in UTC, and the system's prompt is a fake
 * that notes each step ([reviewCalls]). The parcels' links are the service's (`shareLinks`), and the words kept for
 * them this device's (`shareDefaults`): both outlast a process, as the service and the device's store do, and so does
 * the record of the parcels the list last showed on their way (`onTheWayDefaults`), and the guest's invitation to an
 * account (`accountInvitationDefaults`), on the pages' clock. The pages' answers go to
 * [feedbackRequests], or fail with `feedbackFailure`, once `feedbackSending` lets them go; their model keeps the time
 * of [now], which a test moves on, and remembers them in a store of its own.
 */
class FakeDeliveries(
    parcels: List<Parcel> = emptyList(),
    session: AuthenticationState = AuthenticationState.Welcome,
    override val launch: UUID = UUID.randomUUID(),
    val shareLinks: MutableMap<UUID, ParcelShare> = mutableMapOf(),
    private val shareDefaults: UserDefaults = PreferencesDefaults(
        ApplicationProvider.getApplicationContext<Context>().getSharedPreferences("share-${UUID.randomUUID()}", Context.MODE_PRIVATE),
    ),
    /** Where a friend's invitation waits, in memory: it outlasts a process ([newProcess]), as the app's defaults do. */
    val invitationDefaults: UserDefaults = MemoryDefaults(),
    /** Where the list keeps the parcels it last showed on their way, in memory: it outlasts a process too. */
    val onTheWayDefaults: UserDefaults = MemoryDefaults(),
    /** Where the guest's invitation to an account keeps its visits, in memory: it outlasts a process too. */
    val accountInvitationDefaults: UserDefaults = MemoryDefaults(),
    /** Where the passport keeps the stamps this device has shown, in memory: it outlasts a process too. */
    val passportDefaults: UserDefaults = MemoryDefaults(),
    /** Where the shops the reader said they'd use are kept, in memory: it outlasts a process too. */
    val shopImportDefaults: UserDefaults = MemoryDefaults(),
) : DeliveriesSource {
    override val parcels = MutableStateFlow(parcels)
    override val unlistedDeviceParcels = MutableStateFlow(0)
    override val loading = MutableStateFlow(false)
    override val refreshing = MutableStateFlow(false)
    override val errorMessage = MutableStateFlow<String?>(null)
    override val authenticationRequired = MutableStateFlow(false)
    override val usingCachedData = MutableStateFlow(false)
    override val serverDown = MutableStateFlow<MaintenanceNotice?>(null)
    override val listReadAt = MutableStateFlow<Instant?>(null)
    override var listIsWhole = true

    /** How many times the list asked for the parcels again (`store.load(showSpinner: true)`). */
    var reloads = 0
        private set

    /** While set, a [reload] waits for it. */
    var reloading: CompletableDeferred<Unit>? = null

    override suspend fun reload() {
        reloads++
        reloading?.await()
    }

    override val session = MutableStateFlow(session)
    override var storeScreenshots = false
    override var launchPreviews = LaunchPreviews()
    override val undoParcel = MutableStateFlow<Parcel?>(null)
    override val leftOnDevice = MutableStateFlow<ParcelStore.LeftOnDevice?>(null)
    override val deliveryEmail = MutableStateFlow<DeliveryEmail?>(null)
    override val notificationPreferences = MutableStateFlow<NotificationPreferences?>(null)
    override val homePageUrl = "https://example.com/"
    override val privacyUrl = "https://example.com/privacy"
    private val job = SupervisorJob()

    /** Where the app's scope runs: the main thread, or the test's clock, which `RootHost` hands in. */
    var dispatcher: ContinuationInterceptor = Dispatchers.Main.immediate

    /** The frames of the window `RootHost` shows, which the delivery email the pages read follows the store by. */
    var frameClock: MonotonicFrameClock? = null

    override val scope: CoroutineScope get() = CoroutineScope(job + dispatcher)

    /** What the pages wait for, for this process: a window made again finds it as it was. */
    override val pageWork = PageWork()
    override val orderDrafts = OrderDrafts()

    /** The screens and actions counted, in their order, and the outcome and reason each action was counted with. */
    val views = mutableListOf<String>()
    val actions = mutableListOf<String>()
    val outcomes = mutableListOf<DeliveryAnalytics.Outcome?>()
    val reasons = mutableListOf<String?>()
    val spots = mutableListOf<String?>()

    /** Each screen counted is told here too, as the app tells the tabs' and the list's to one analytics. */
    var onView: (String) -> Unit = {}

    var refreshes = 0
        private set
    var welcomes = 0
        private set

    /** What a check of every parcel finds, unless `checking` holds it until the test answers. */
    var checkResult: ParcelStore.RefreshResult? = ParcelStore.RefreshResult.Unchanged
    var checking: CompletableDeferred<ParcelStore.RefreshResult?>? = null

    /** The parcels each check of every parcel finds, in their order, as the demo's moves each a stage further. */
    val found = ArrayDeque<List<Parcel>>()

    /** What the store's changes throw, when they fail. */
    var failure: Exception? = null

    /** Holds each archive until the test lets it go, as a slow connection would. */
    var archiving: CompletableDeferred<Unit>? = null

    /** Holds each mute, of the notifications or of the email, until the test lets it go. */
    var muting: CompletableDeferred<Unit>? = null

    /** Holds each answer to the delivery email's offer until the test lets it go. */
    var choosing: CompletableDeferred<Unit>? = null

    /** Whether the server leaves the email off when the account turns it on, as it may. */
    var emailRefused = false

    /** Holds each carrier change until the test lets it go. */
    var changing: CompletableDeferred<Unit>? = null

    /** The id a carrier change files the parcel under, where a guest's change makes it anew, or null for its own. */
    var changedId: UUID? = null

    /** Holds each check of one parcel until the test lets it go. */
    var checkingParcel: CompletableDeferred<Unit>? = null

    /** What a check of one parcel brings it, where it brings something. */
    var checkBrings: ((Parcel) -> Parcel)? = null

    /** The carrier and number pairs the server refuses, and what holds its answer until the test lets it go. */
    var refusals: Set<NumberRefusalRequest> = emptySet()
    var refusing: CompletableDeferred<Unit>? = null

    /** What holds the answer to a question until the test lets it go, deaf to its being called off. */
    val refusingRegardless = mutableMapOf<NumberRefusalRequest, CompletableDeferred<Unit>>()

    /** The refusal questions asked, in their order. */
    val refusalQuestions = mutableListOf<NumberRefusalRequest>()

    /** Each carrier change with all it sent, in its order. */
    val carrierRequests = mutableListOf<CarrierChangeRequest>()

    /** Whether a postcode given is kept though its carrier couldn't be asked about it. */
    var postcodeKept = false

    /**
     * The parcels archived, restored and deleted, in their order, each mute of the notifications or the email asked for
     * with its new setting, each answer to the email's offer, each carrier change with its carrier, each name given, and
     * the parcels checked one by one.
     */
    val archived = mutableListOf<UUID>()
    val restored = mutableListOf<UUID>()
    val deleted = mutableListOf<UUID>()
    val mutes = mutableListOf<Pair<UUID, Boolean>>()
    val emailMutes = mutableListOf<Pair<UUID, Boolean>>()
    val emailChoices = mutableListOf<Boolean>()
    val carrierChanges = mutableListOf<Pair<UUID, CarrierId>>()
    val renames = mutableListOf<Pair<UUID, String>>()
    val checked = mutableListOf<UUID>()

    var viewerLinks: Map<UUID, String> = emptyMap()

    /** The rating prompt's memory, empty for each new source, and the version it asks for. */
    private val reviewDefaults = PreferencesDefaults(
        ApplicationProvider.getApplicationContext<Context>().getSharedPreferences("review-${UUID.randomUUID()}", Context.MODE_PRIVATE),
    )

    override var reviewPrompt = ReviewPrompt(reviewDefaults, version = "1.0", timeZone = { ZoneOffset.UTC })

    /** The carriers the reader named for a parcel, in memory, empty for each new source; how each turned out is counted among the [actions]. */
    override val carrierPicks = CarrierPicks(MemoryDefaults(), { now }) { outcome, spot, reason ->
        action("parcel-carrier-ask-answered", outcome, reason, spot.rawValue)
    }

    /** The parcels the list last showed on their way ([onTheWayDefaults]); its clock is the list's, which the tests set. */
    override val onTheWay = OnTheWayRecord(onTheWayDefaults)

    /** The stamps the passport has shown on this device ([passportDefaults]). */
    override val passportSeen = PassportSeenRecord(passportDefaults)

    /** The numbers the passport last showed on this device, beside them ([passportDefaults]). */
    override val passportNumbers = PassportNumbersRecord(passportDefaults)

    /** Nothing stands in the way of an ask, unless a test says otherwise. */
    override val reviewSettled = MutableStateFlow(true)

    /** Play's two steps as the list took them: `prepare`, then `launch` once the ask was counted. */
    val reviewCalls = mutableListOf<String>()

    /** Whether Play has the review info a prompt needs. */
    var reviewInfo = true

    override fun reviews(activity: Activity): ReviewRequester = object : ReviewRequester {
        override suspend fun prepare(): Boolean {
            reviewCalls += "prepare"
            return reviewInfo
        }

        override fun launch() {
            reviewCalls += "launch"
        }
    }

    override suspend fun checkAllParcels(): ParcelStore.RefreshResult? {
        refreshes++
        refreshing.value = true
        try {
            val result = checking?.await() ?: checkResult
            found.removeFirstOrNull()?.let { parcels.value = it }
            return result
        } finally {
            refreshing.value = false
        }
    }

    override suspend fun refresh(parcel: Parcel) {
        checkingParcel?.await()
        failure?.let { throw it }
        checked += parcel.id
        checkBrings?.let { bring -> parcels.value = parcels.value.map { if (it.id == parcel.id) bring(it) else it } }
    }

    override fun forgetUndo(parcel: Parcel) {
        if (undoParcel.value === parcel) undoParcel.value = null
    }

    override fun forgetLeftOnDevice(news: ParcelStore.LeftOnDevice) {
        if (leftOnDevice.value == news) leftOnDevice.value = null
    }

    override val undoClock = UndoClock()

    override val listMessages = ListMessages()

    override suspend fun archive(parcel: Parcel) {
        archiving?.await()
        failure?.let { throw it }
        archived += parcel.id
        parcels.value = parcels.value.map { if (it.id == parcel.id) it.copy(archivedAt = ARCHIVED_AT) else it }
        undoParcel.value = parcel
    }

    override suspend fun restore(parcel: Parcel) {
        failure?.let { throw it }
        restored += parcel.id
        parcels.value = parcels.value.map { if (it.id == parcel.id) it.copy(archivedAt = null) else it }
        if (undoParcel.value?.id == parcel.id) undoParcel.value = null
    }

    override suspend fun permanentlyDelete(parcel: Parcel) {
        failure?.let { throw it }
        deleted += parcel.id
        parcels.value = parcels.value.filter { it.id != parcel.id }
        if (undoParcel.value?.id == parcel.id) undoParcel.value = null
    }

    override suspend fun rename(parcel: Parcel, label: String) {
        failure?.let { throw it }
        // As the store's guest and demo parcels refuse a parcel gone from them.
        if (parcels.value.none { it.id == parcel.id }) throw DeliveryApiError.ParcelMissing()
        renames += parcel.id to label
        parcels.value = parcels.value.map { if (it.id == parcel.id) it.copy(label = label) else it }
    }

    /** Each note saved, with its parcel's id, as the store got it; and each file added and removed. */
    val notesSaved = mutableListOf<Pair<UUID, String?>>()
    val filesAdded = mutableListOf<Pair<UUID, String>>()
    val filesRemoved = mutableListOf<Pair<UUID, UUID>>()

    /** Holds each file on its way until the test lets it go, and what an upload throws when it fails. */
    var uploading: CompletableDeferred<Unit>? = null
    var uploadFailure: Exception? = null

    /** The bytes of each file the notes hold, by its id: a test may put its own. */
    val noteBytes = mutableMapOf<UUID, ByteArray>()

    override suspend fun setNote(parcel: Parcel, text: String?) {
        failure?.let { throw it }
        if (parcels.value.none { it.id == parcel.id }) throw DeliveryApiError.ParcelMissing()
        val note = ParcelNotes.saved(text)
        notesSaved += parcel.id to note
        parcels.value = parcels.value.map { if (it.id == parcel.id) it.copy(note = note) else it }
    }

    /** Each removal of what the emails said, with its parcel's id and the note kept with it, if any. */
    val emailNotesRemoved = mutableListOf<Pair<UUID, String?>>()

    /** Holds each removal of what the emails said until the test lets it go. */
    var removingEmailNote: CompletableDeferred<Unit>? = null

    override suspend fun removeEmailNote(parcel: Parcel, note: String?) {
        removingEmailNote?.await()
        failure?.let { throw it }
        if (parcels.value.none { it.id == parcel.id }) throw DeliveryApiError.ParcelMissing()
        val kept = note?.let(ParcelNotes::saved)
        emailNotesRemoved += parcel.id to kept
        parcels.value = parcels.value.map {
            if (it.id != parcel.id) it else it.copy(emailNote = null, note = if (note != null) kept else it.note)
        }
    }

    /** Each parcel a read of a shop described: its id, the shop named and the note written. */
    val descriptions = mutableListOf<Triple<UUID, String?, String?>>()

    /** What a description throws, as the service's refusal would. */
    var describeFailure: Exception? = null

    override suspend fun describe(parcel: Parcel, shop: String?, note: String?) {
        describeFailure?.let { throw it }
        if (parcels.value.none { it.id == parcel.id }) throw DeliveryApiError.ParcelMissing()
        descriptions += Triple(parcel.id, shop, note)
        parcels.value = parcels.value.map {
            if (it.id != parcel.id) it else it.copy(fromShop = shop?.let { name -> FromShop(name = name) } ?: it.fromShop, note = note ?: it.note)
        }
    }

    override suspend fun addNoteFile(parcel: Parcel, upload: NoteFileUpload) {
        uploading?.await()
        uploadFailure?.let { throw it }
        val current = parcels.value.firstOrNull { it.id == parcel.id } ?: throw DeliveryApiError.ParcelMissing()
        if ((current.files?.size ?: 0) >= ParcelNotes.FILES_PER_PARCEL) throw NoteFileError(NoteFileProblem.ParcelFull)
        val id = UUID.randomUUID()
        noteBytes[id] = upload.bytes
        filesAdded += parcel.id to upload.name
        val file = PackageFile(
            id = id, name = upload.name, contentType = upload.type, size = upload.bytes.size, width = upload.width, height = upload.height,
            createdAt = "2026-11-20T10:00:00.000Z", url = NoteFileAddress.DEMO + id, expiresAt = NoteFileAddress.NEVER,
        )
        parcels.value = parcels.value.map { if (it.id == parcel.id) it.copy(files = (it.files.orEmpty() + file)) else it }
    }

    override suspend fun removeNoteFile(parcel: Parcel, fileId: UUID) {
        failure?.let { throw it }
        filesRemoved += parcel.id to fileId
        parcels.value = parcels.value.map { if (it.id == parcel.id) it.withoutFile(fileId) else it }
    }

    /** While set, a file's bytes can't be read, for this. */
    var noteReading: Exception? = null

    override suspend fun noteFileBytes(parcel: Parcel, file: PackageFile, thumbnail: Boolean): ByteArray? {
        noteReading?.let { throw it }
        return noteBytes[file.id]
    }

    override val notes = ParcelNoteWork()

    override suspend fun setMuted(parcel: Parcel, muted: Boolean) {
        muting?.await()
        failure?.let { throw it }
        mutes += parcel.id to muted
        parcels.value = parcels.value.map { if (it.id == parcel.id) it.copy(notificationsMuted = muted) else it }
    }

    /** The delivered marks set (true) or taken back (false), in order. */
    val marks = mutableListOf<Pair<UUID, Boolean>>()

    /** Fails the next marks with this, while set; [failure] fails them too. */
    var markFailure: Exception? = null

    override suspend fun setMarkedDelivered(parcel: Parcel, marked: Boolean) {
        muting?.await()
        (markFailure ?: failure)?.let { throw it }
        marks += parcel.id to marked
        val at = DateParser.isoString(AppClock.now())
        parcels.value = parcels.value.map { if (it.id == parcel.id) it.copy(markedDeliveredAt = if (marked) it.markedDeliveredAt ?: at else null) else it }
    }

    /** The answers about one parcel under two numbers, in order, and the parcels the server answers each with. */
    val sameParcelAnswers = mutableListOf<Pair<UUID, SameParcelRequestAnswer>>()
    var sameParcelAnswer: (Parcel, SameParcelRequestAnswer) -> List<Parcel> = { _, _ -> this.parcels.value }

    override suspend fun answerSameParcel(parcel: Parcel, answer: SameParcelRequestAnswer) {
        muting?.await()
        failure?.let { throw it }
        sameParcelAnswers += parcel.id to answer
        parcels.value = sameParcelAnswer(parcel, answer)
    }

    override suspend fun setEmailMuted(parcel: Parcel, muted: Boolean) {
        muting?.await()
        failure?.let { throw it }
        emailMutes += parcel.id to muted
        parcels.value = parcels.value.map { if (it.id == parcel.id) it.copy(emailMuted = muted) else it }
    }

    /** The address the account signed in with, which its delivery email names. */
    private var address: String? = null

    /** `store.deliveryEmail`: what the store has now, which [deliveryEmail] takes a frame after the store changes. */
    private val storedEmail: DeliveryEmail? get() = DeliveryEmail(isDemo = false, preferences = notificationPreferences.value, address = address)

    /**
     * The account signed in as `address`, its preferences on `stages` with the email available, and its delivery email
     * as `choice` says: on, off, or never chosen.
     */
    fun signedInWithEmail(choice: Boolean?, address: String = "reader@example.com", stages: List<NotificationStage> = NotificationPreset.Important.stages) {
        this.address = address
        notificationPreferences.value = NotificationPreferences(enabledStages = stages, timezone = "Europe/Zurich", emailOnDelivery = choice, emailAvailable = true)
        deliveryEmail.value = storedEmail
    }

    /**
     * The choice saved in the store's preferences, which the delivery email the pages read takes on the window's next
     * frame, as the app's `stateIn` does, and what the app's source makes of that ([saveEmailOnDelivery]).
     */
    override suspend fun setEmailOnDelivery(enabled: Boolean): Boolean = saveEmailOnDelivery(deliveryEmail, { storedEmail }) {
        choosing?.await()
        failure?.let { throw it }
        emailChoices += enabled
        val preferences = notificationPreferences.value ?: return@saveEmailOnDelivery
        notificationPreferences.value = preferences.copy(emailOnDelivery = enabled && !emailRefused)
        val saved = storedEmail
        scope.launch {
            frameClock?.withFrameNanos {} ?: delay(FRAME_MILLIS)
            deliveryEmail.value = saved
        }
    }

    override val markNewUpdates = MutableStateFlow(true)

    override fun setMarkNewUpdates(enabled: Boolean) {
        markNewUpdates.value = enabled
    }

    override val swipeAction = MutableStateFlow(SwipeAction.Archive)

    override fun setSwipeAction(action: SwipeAction) {
        swipeAction.value = action
    }

    override val showPeekAi = MutableStateFlow(true)

    override fun setShowPeekAi(enabled: Boolean) {
        showPeekAi.value = enabled
    }

    /** False for a server with no model, whose Peek AI switches don't show. */
    override var offersPeekAi = true

    /** The parcels the pages saw (#72), in order; each is seen at once, as the store marks it. */
    val seen = mutableListOf<UUID>()

    override suspend fun markSeen(parcel: Parcel) {
        seen += parcel.id
        parcels.value = parcels.value.map { if (it.id == parcel.id && it.newsAt != null) it.copy(seenAt = it.newsAt) else it }
    }

    override suspend fun changeCarrier(
        parcel: Parcel,
        carrier: CarrierId,
        trackingUrl: String?,
        dpdPostcode: String?,
        dpdPostcodeCountry: String?,
        providerPostcode: String?,
        phoneDigits: String?,
        deliveryAddress: DeliveryAddress?,
        onPostcodeKept: () -> Unit,
    ) {
        changing?.await()
        if (isGuest) verification?.token(VERIFICATION_PAGE)
        failure?.let { throw it }
        if (trackingUrl != null) linkFailure?.let { throw it }
        if (postcodeKept) onPostcodeKept()
        carrierChanges += parcel.id to carrier
        carrierRequests += CarrierChangeRequest(
            parcel.id, carrier, trackingUrl, dpdPostcode, dpdPostcodeCountry, providerPostcode, phoneDigits, deliveryAddress,
        )
        parcels.value = parcels.value.map {
            if (it.id != parcel.id) {
                it
            } else {
                it.copy(
                    id = changedId ?: it.id, carrier = carrier, syncError = null, trackingUrl = trackingUrl, dpdPostcode = dpdPostcode,
                    phoneDigits = phoneDigits,
                )
            }
        }
    }

    override val isDemo: Boolean get() = session.value == AuthenticationState.Demo

    /** Tracking without an account, as a test sets it. */
    override var isGuest: Boolean = false

    /** Whether the build tracks without an account; a test sets a build without a server. */
    override var tracksWithoutAccount: Boolean = true

    /** Holds an addition until completed; `failure` fails it. */
    var adding: CompletableDeferred<Unit>? = null

    /** The browser check each addition, and a guest's change of carrier, asks for first where a test gives one, as a lookup the server refuses does. */
    var verification: TurnstilePresenter? = null

    /** The id the next parcel added takes, else a random one. */
    var addedId: UUID? = null

    /** What an addition or a change of carrier by a link fails with, while set. */
    var linkFailure: Exception? = null

    /** What the addition of each of these numbers fails with, while set. */
    var additionFailures: Map<String, Exception> = emptyMap()

    /** What each addition sent. */
    val additions = mutableListOf<AdditionRequest>()

    /** Who named the carrier of each of [additions], in turn: counted only, so kept apart from what is added. */
    val carriersFrom = mutableListOf<CreatePackageRequestCarrierFrom?>()

    /** What `detectCarrier` answers for each number, until `detecting` lets it go; a number without one fails. */
    val detections = mutableMapOf<String, CarrierDetectionResponse>()

    /** What `detectCarrier` answers for a number given as typed, before [detections]. */
    val detectionsAsTyped = mutableMapOf<String, CarrierDetectionResponse>()
    var detecting: CompletableDeferred<Unit>? = null
    val detected = mutableListOf<String>()

    /** The numbers whose question ended before its answer came. */
    val undetected = mutableListOf<String>()

    /** The number as typed that went beside each one [detected]. */
    val detectedAsTyped = mutableListOf<String?>()

    /** The country picked for the carriers to be asked for, beside each one [detected]: none for the phone's. */
    val detectedCountries = mutableListOf<String?>()

    /** The shop's site beside each addition: none for one the reader added themselves. */
    val shopSites = mutableListOf<String?>()

    /** The numbers added as delivered, as their shop says. */
    val addedDelivered = mutableListOf<String>()

    /** The sync status each added parcel comes back with, by its number: [SyncStatus.Pending], a carrier's to ask. */
    var addedStatus: (String) -> SyncStatus = { SyncStatus.Pending }

    override suspend fun add(
        trackingNumber: String,
        label: String,
        carrier: CarrierId,
        trackingUrl: String?,
        dpdPostcode: String?,
        dpdPostcodeCountry: String?,
        phoneDigits: String?,
        lookupCountry: String?,
        order: UUID?,
        carrierFrom: CreatePackageRequestCarrierFrom?,
        asTyped: Boolean,
        shopSite: String?,
        deliveryAddress: DeliveryAddress?,
        delivered: Boolean,
    ): Parcel {
        adding?.await()
        verification?.token(VERIFICATION_PAGE)
        (additionFailures[trackingNumber] ?: failure)?.let { throw it }
        if (trackingUrl != null) linkFailure?.let { throw it }
        additions += AdditionRequest(
            trackingNumber, label, carrier, trackingUrl, dpdPostcode, dpdPostcodeCountry, phoneDigits, lookupCountry, order, asTyped, deliveryAddress,
        )
        carriersFrom += carrierFrom
        shopSites += shopSite
        if (delivered) addedDelivered += trackingNumber
        if (order != null) parcelOrdersClient.orders = parcelOrdersClient.orders.filterNot { it.id == order }
        val parcel = Parcel(
            id = addedId ?: UUID.randomUUID(), trackingNumber = CarrierCatalog.normalize(trackingNumber), label = label.trim(),
            carrier = carrier, createdAt = DateParser.isoString(now), syncStatus = addedStatus(trackingNumber), notificationsMuted = false,
            trackingUrl = trackingUrl, dpdPostcode = dpdPostcode, phoneDigits = phoneDigits,
            shop = shopSite?.let { ParcelShop(site = it) },
        )
        parcels.value = parcels.value + parcel
        return parcel
    }

    /** The orders given a parcel in Peek already, by the order, with that parcel and the shop's site. */
    val joins = mutableListOf<Triple<UUID, UUID, String>>()

    override fun joins(parcel: Parcel, order: ParcelOrder): Boolean =
        !isFrozen(parcel) && order.note.orEmpty().let { it.isEmpty() || ParcelNotes.joined(parcel.note, it) != null }

    override suspend fun join(parcel: Parcel, order: ParcelOrder, shopSite: String): Parcel {
        joins += Triple(order.id, parcel.id, shopSite)
        parcelOrdersClient.orders = parcelOrdersClient.orders.filterNot { it.id == order.id }
        return parcel
    }

    override suspend fun detectCarrier(trackingNumber: String, typed: String?, country: String?): CarrierDetectionResponse {
        detected += trackingNumber
        detectedAsTyped += typed
        detectedCountries += country
        try {
            detecting?.await()
        } catch (error: CancellationException) {
            undetected += trackingNumber
            throw error
        }
        return typed?.let(detectionsAsTyped::get) ?: detections[trackingNumber] ?: throw DeliveryApiError.InvalidResponse()
    }

    override var givenPostcodes: List<GivenPostcode> = emptyList()

    val forgottenPostcodes = mutableListOf<String>()

    override fun forgetPostcode(postcode: String) {
        forgottenPostcodes += postcode
        givenPostcodes = givenPostcodes.filter { it.postcode != postcode }
    }

    override suspend fun numberRefusal(question: NumberRefusalRequest): Boolean {
        refusalQuestions += question
        refusing?.await()
        refusingRegardless[question]?.let { held -> withContext(NonCancellable) { held.await() } }
        return question in refusals
    }

    /**
     * What a shop's links name: [shopLinkAnswer], or a failure ([shopLinkFailure]), once [shopLinkHolding] lets it go
     * when a test holds it. [shopLinkReads] notes each read's links and whether the account asked (signed in) or a
     * guest's public request did.
     */
    var shopLinkAnswer: ShopLinkResponse? = null
    var shopLinkFailure: Exception? = null
    var shopLinkHolding: CompletableDeferred<Unit>? = null
    val shopLinkReads = mutableListOf<Pair<String, Boolean>>()

    override suspend fun readShopLink(text: String): ShopLinkResponse {
        shopLinkReads += text to (session.value is AuthenticationState.SignedIn)
        shopLinkHolding?.await()
        shopLinkFailure?.let { throw it }
        return shopLinkAnswer ?: throw DeliveryApiError.ServiceFailed(500)
    }

    /**
     * The shop's order page each parcel or order has (`shop_page`), as the server reads it for the account: its link, or
     * none (404); [shopPageFailure] fails the reads while set. The ids read, in order.
     */
    val keptShopPages = mutableMapOf<UUID, String>()
    var shopPageFailure: Exception? = null
    val shopPageReads = mutableListOf<UUID>()

    override suspend fun parcelShopPage(parcel: Parcel): String? = readShopPage(parcel.id)

    override suspend fun orderShopPage(orderId: UUID): String? = readShopPage(orderId)

    private fun readShopPage(id: UUID): String? {
        shopPageReads += id
        shopPageFailure?.let { throw it }
        return keptShopPages[id]
    }

    override fun viewerLink(parcel: Parcel): String? = viewerLinks[parcel.id]

    /**
     * The parcels whose lookup the service forgot, whose last answer the phone keeps (`store.isFrozen`): state that
     * the list and the page follow as a test changes it.
     */
    var frozen: Set<UUID> by mutableStateOf(emptySet())

    override fun isFrozen(parcel: Parcel): Boolean = parcel.id in frozen

    /** What each parcel shows of a check its opening brought forward (`store.parcelChecksFlow`), none by default. */
    var checks: Map<UUID, ParcelCheck> by mutableStateOf(emptyMap())

    override fun parcelCheck(parcel: Parcel): ParcelCheck = checks[parcel.id] ?: ParcelCheck.None

    /** The parcels followed without an account whose lookup had a postcode. */
    var postcodesGiven: Set<UUID> = emptySet()

    override fun postcodeGiven(parcel: Parcel): Boolean = isGuest && parcel.id in postcodesGiven

    /** Holds each reading of a link, each change and each stop until the test lets it go. */
    var shareLoading: CompletableDeferred<Unit>? = null
    var shareSaving: CompletableDeferred<Unit>? = null
    var shareStopping: CompletableDeferred<Unit>? = null

    /** What reading a link throws, and what changing or stopping one throws, when they fail. */
    var shareLoadFailure: Exception? = null
    var shareFailure: Exception? = null

    /** Each link made or changed, with what it was sent, and each link stopped, in their order. */
    val shareRequests = mutableListOf<Pair<UUID, ParcelShareModel.Settings>>()
    val shareStops = mutableListOf<UUID>()

    private var linksMade = 0

    /** The service's links, in [shareLinks]: a new one for a parcel that has none, with a made-up id. */
    override fun shareClient(parcel: Parcel): ParcelShareModel.Client {
        val id = parcel.id
        return ParcelShareModel.Client(
            current = {
                shareLoading?.await()
                shareLoadFailure?.let { throw it }
                shareLinks[id]
            },
            share = { settings ->
                shareSaving?.await()
                shareFailure?.let { throw it }
                shareRequests += id to settings
                val old = shareLinks[id]
                val link = ParcelShare(
                    id = old?.id ?: "TestLink%04d".format(++linksMade),
                    showNumber = settings.showNumber,
                    gift = settings.gift,
                    createdAt = old?.createdAt ?: SHARED_AT,
                    giftWords = settings.giftWords ?: old?.giftWords,
                )
                shareLinks[id] = link
                link
            },
            stop = {
                shareStopping?.await()
                shareFailure?.let { throw it }
                shareStops += id
                shareLinks.remove(id)
            },
        )
    }

    override val shareNotes = ParcelShareNotes(shareDefaults)
    override val linkBaseUrl = "https://example.com/"
    override val shares = ParcelShares()

    /** The pages' questions' clock: the way back asks once the app has been away a second and a half of it. */
    var now: Instant = CAPTURED

    /**
     * The guest's invitation to an account, on [now], made as the list first asks for it: a test may fill its record
     * first.
     */
    /** Whether the server reminds guests of accounts, read as the invitation is first asked for: off for a self-hosted one. */
    var remindsOfAccount = true

    override val accountInvitation by lazy {
        AccountInvitationVisit(AccountInvitationMemory(accountInvitationDefaults, remindsOfAccount) { now })
    }

    /** Holds each answer until the test lets it go, and what it throws when it fails. */
    var feedbackSending: CompletableDeferred<Unit>? = null
    var feedbackFailure: Exception? = null

    /** Each answer sent, with its parcel's id, in its order. */
    val feedbackRequests = mutableListOf<Pair<UUID, ParcelFeedbackRequest>>()

    /** What the questions remember, empty for each new source. */
    private val feedbackDefaults = PreferencesDefaults(
        ApplicationProvider.getApplicationContext<Context>().getSharedPreferences("feedback-${UUID.randomUUID()}", Context.MODE_PRIVATE),
    )

    override val feedbacks = ParcelFeedbacks()

    override fun feedbackModel(): ParcelFeedbackModel = ParcelFeedbackModel(
        scope = scope, memory = ParcelFeedbackMemory(feedbackDefaults) { now }, now = { now }, report = { name, outcome -> action(name, outcome) },
        review = reviewPrompt, app = ParcelFeedbackRequestApp.Android,
    )

    /** Whether the server keeps answers: a test sets it off for a self-hosted one. */
    override var asksParcelFeedback = true

    override fun feedbackClient(parcel: Parcel): ParcelFeedbackClient = ParcelFeedbackClient { feedback ->
        feedbackSending?.await()
        feedbackFailure?.let { throw it }
        feedbackRequests += parcel.id to feedback
    }

    /** The app's words for an error, where a test gives them ([errorLocalizer]), else the error's own message. */
    override fun errorMessage(error: Throwable): String = errorLocalizer?.errorMessage(error) ?: error.message ?: "error"

    var errorLocalizer: Localizer? = null

    override var localizer: Localizer = Localizer(AppLanguage.En, variant = "android")

    override fun showWelcome() {
        welcomes++
    }

    var signIns = 0

    override fun showSignIn() {
        signIns++
    }

    override val unlock = UnlockRequests()

    var demos = 0

    override fun enterDemo() {
        demos++
    }

    override fun view(screen: String) {
        views += screen
        onView(screen)
    }

    override fun action(name: String, outcome: DeliveryAnalytics.Outcome?, reason: String?, spot: String?) {
        actions += name
        outcomes += outcome
        reasons += reason
        spots += spot
    }

    override val version = "1.0"

    /** The account's friends, which the friends' stores ask ([FakeFriendsClient]). */
    override val friendsClient = FakeFriendsClient()
    override val friends by lazy { FriendsStore(friendsClient) }

    /** Who sent an invitation, as the public preview answers: [inviter], or [inviterFailure], once [previewing] lets it go. */
    var inviter = "Sasha"
    var inviterFailure: Exception? = null
    var previewing: CompletableDeferred<Unit>? = null

    /** The codes the public preview was asked about, in order. */
    val previews = mutableListOf<String>()

    override val invitation by lazy {
        FriendInvitationStore(
            invitationDefaults, INVITATION_BASE, listOf(INVITATION_HOST),
            preview = { code ->
                previews += code
                previewing?.await()
                inviterFailure?.let { throw it }
                inviter
            },
            friends = friendsClient,
        )
    }
    override val friendsActivity by lazy { FriendsActivityStore(friendsClient, signedIn = { this.session.value is AuthenticationState.SignedIn }) }

    /** The forwarding address, on a server not set up for it (404) until a test sets [FakeAddByEmailClient.offer]. */
    val addByEmailClient = FakeAddByEmailClient()
    override val addByEmail by lazy { AddByEmailStore(addByEmailClient) }

    /** Assistants, on a server not set up for them (404) until a test sets [FakeAssistantsClient.offer]. */
    val assistantsClient = FakeAssistantsClient()
    override val assistants by lazy { AssistantsStore(assistantsClient) }

    /** Import from shops, which the server opens to no account until a test sets [FakeShopImportClient.offer]. */
    val shopImportFake = FakeShopImportClient()
    override val shopImport by lazy { ShopImportStore(shopImportFake) }

    /** The sign-in frame's pages, which load nothing: a test drives them. */
    override val shopPages = FakeShopWebPages()
    override val shopConnections by lazy { ShopConnections(shopImportDefaults) }
    override val shopImports by lazy { ShopImports(shopImportDefaults) }
    override val shopImportClient: ShopImportClient get() = shopImportFake

    /** This install's guest owner of the shops' connections and reads. */
    override val shopGuest: UUID = GUEST_SHOP_OWNER

    /** A guest's lookups, paced on the test's clock ([shopPaceClock]); each wait is kept in [shopPaceWaits] and moves the clock on. */
    var shopPaceClock: Instant = Instant.parse("2026-12-14T08:00:00Z")
    val shopPaceWaits = mutableListOf<Duration>()
    override val shopAddPace = ShopAddPace(now = { shopPaceClock }, wait = { shopPaceWaits += it; shopPaceClock = shopPaceClock.plus(it) })

    /** The shop reader as the app ships it. */
    override val shopReader: String by lazy { SharedResources.text("ShopReader.js") }
    override val shopFinds = ShopFinds()

    /** The shop waits, which an account has none of until a test sets [FakeShopWaitsClient.waits]; the demo's wait shows only when a test sets [demoShopWait]. */
    val shopWaitsClient = FakeShopWaitsClient()
    var demoShopWait: (() -> ShopWait)? = null
    override val shopWaits by lazy { ShopWaitsStore(shopWaitsClient, demo = { demoShopWait?.invoke() }) }

    /**
     * The account's orders, none until a test sets [FakeParcelOrdersClient.orders]; a guest's are kept in
     * [deviceOrderDefaults], none until a test saves some there, and counted as the app counts them.
     */
    val parcelOrdersClient = FakeParcelOrdersClient()
    val deviceOrderDefaults: UserDefaults = MemoryDefaults()
    override val parcelOrders by lazy {
        ParcelOrdersStore(
            parcelOrdersClient, DeviceOrders(deviceOrderDefaults),
            deviceParcels = { if (this.session.value == AuthenticationState.Welcome) this.parcels.value.size else 0 },
            analytics = { name, outcome -> action(name, outcome, null) },
        )
    }

    /** No notice until a test hears one ([AppNotices.heard]); the ones hidden are kept in memory. */
    val appNoticeDefaults: UserDefaults = MemoryDefaults()
    override val appNotices by lazy { AppNotices(appNoticeDefaults, header = "android 1.1.30 24") }

    override val notificationStatus = MutableStateFlow(NotificationAuthorizationStatus.NotDetermined)
    override val notificationsEnabledOnDevice = MutableStateFlow(false)

    /** Whether the phone can receive pushes: as the iPhone can, unless a test takes them away as Android's app has none yet. */
    override var pushAvailable = true
    override val notificationError = MutableStateFlow<String?>(null)
    override val shouldInviteNotifications = MutableStateFlow(false)
    override val notificationEnableInProgress = MutableStateFlow(false)

    /** What turning notifications on throws, as the store's does once the phone refuses or no token comes. */
    var enableFailure: Exception? = null

    /** What turning notifications on asks the phone, where a device test asks the real question. */
    var askPhone: suspend () -> Unit = {}

    override fun dismissNotificationInvitation() {
        accountCalls += "dismissNotificationInvitation"
        shouldInviteNotifications.value = false
    }

    /** Holds each of the account's actions (an export, a reset, a forget, a deletion, a sign-out, a save) until the test lets it go. */
    var accountWork: CompletableDeferred<Unit>? = null

    /** What the account's actions throw, when they fail. */
    var accountFailure: Exception? = null

    /** Whether the welcome notification goes out as notifications are turned on. */
    var welcomeSent = true

    /**
     * What the account's actions were asked, in their order: `refreshNotificationState`, `loadNotificationPreferences`,
     * `enableNotifications`, `disableNotifications`, `saveNotificationPreferences`, `saveDeviceAlertPreset`,
     * `exportAccount`, `resetDemoData`, `forgetDeviceParcels`, `deleteAccount:<confirmation>` and `signOut`.
     */
    val accountCalls = mutableListOf<String>()

    /** The preferences each save sent. */
    val savedPreferences = mutableListOf<NotificationPreferences>()

    private suspend fun accountCall(name: String) {
        accountCalls += name
        accountWork?.await()
        accountFailure?.let { throw it }
    }

    override suspend fun refreshNotificationState() {
        accountCalls += "refreshNotificationState"
    }

    override suspend fun loadNotificationPreferences() {
        accountCalls += "loadNotificationPreferences"
    }

    /** As the store's: in progress while the phone asks and the token is awaited, and the invitation gone once on. */
    override suspend fun enableNotifications(): Boolean {
        notificationEnableInProgress.value = true
        try {
            accountCall("enableNotifications")
            askPhone()
            enableFailure?.let { throw it }
        } finally {
            notificationEnableInProgress.value = false
        }
        notificationsEnabledOnDevice.value = true
        shouldInviteNotifications.value = false
        return welcomeSent
    }

    override suspend fun disableNotifications() {
        accountCall("disableNotifications")
        notificationsEnabledOnDevice.value = false
    }

    /** The delivery postcodes saved in Settings, in turn; null for one cleared. */
    val savedDeliveryPostcodes = mutableListOf<DeliveryPostcode?>()

    override suspend fun saveDeliveryPostcode(postcode: DeliveryPostcode?) {
        accountCall("saveDeliveryPostcode")
        savedDeliveryPostcodes += postcode
        if (isGuest) devicePostcode = postcode else notificationPreferences.value = notificationPreferences.value?.copy(deliveryPostcode = postcode)
    }

    override var devicePostcode: DeliveryPostcode? by mutableStateOf(null)

    /** The parcels followed without an account whose lookup this phone noted going without phone digits. */
    val withoutPhoneDigits = mutableSetOf<UUID>()

    override fun knowsPhoneDigits(parcel: Parcel): Boolean = !isGuest || parcel.id in withoutPhoneDigits

    override suspend fun saveNotificationPreferences(value: NotificationPreferences) {
        accountCall("saveNotificationPreferences")
        savedPreferences += value
        // The events alone are saved: the email choice stays as the server had it.
        val stored = notificationPreferences.value
        notificationPreferences.value = value.copy(emailOnDelivery = stored?.emailOnDelivery, emailAvailable = stored?.emailAvailable)
        deliveryEmail.value = storedEmail
    }

    /** The preset chosen for every parcel on this phone without an account; none until a test or a save chooses one. */
    override val deviceAlertPreset = MutableStateFlow<ParcelAlertPreset?>(null)

    override suspend fun saveDeviceAlertPreset(preset: ParcelAlertPreset) {
        accountCall("saveDeviceAlertPreset")
        deviceAlertPreset.value = preset
    }

    /** The export's file, in the folder the app's FileProvider hands out (cacheDir/exports). */
    override suspend fun exportAccount(): File {
        accountCall("exportAccount")
        val folder = File(ApplicationProvider.getApplicationContext<Context>().cacheDir, "exports").apply { mkdirs() }
        return File(folder, "peek-export-2026-05-01.json").apply { writeText("{\"packages\":[]}") }
    }

    override suspend fun resetDemoData() = accountCall("resetDemoData")

    override suspend fun forgetDeviceParcels() {
        accountCall("forgetDeviceParcels")
        parcels.value = emptyList()
        unlistedDeviceParcels.value = 0
        parcelOrders.forgetDevice()
    }

    override suspend fun deleteAccount(confirmation: String) = accountCall("deleteAccount:$confirmation")

    override suspend fun signOut() = accountCall("signOut")

    /** The same stores in a process started again, after the system closed the app. */
    fun newProcess(): FakeDeliveries =
        FakeDeliveries(
            parcels.value, session.value, shareLinks = shareLinks, shareDefaults = shareDefaults, invitationDefaults = invitationDefaults,
            onTheWayDefaults = onTheWayDefaults, accountInvitationDefaults = accountInvitationDefaults, passportDefaults = passportDefaults,
        )

    /**
     * What a carrier change sent: the parcel's id, the carrier, the link, the postcode and its country, a provider's
     * postcode, the phone digits and the delivery address.
     */
    data class CarrierChangeRequest(
        val parcelId: UUID,
        val carrier: CarrierId,
        val trackingUrl: String?,
        val dpdPostcode: String?,
        val dpdPostcodeCountry: String?,
        val providerPostcode: String?,
        val phoneDigits: String? = null,
        val deliveryAddress: DeliveryAddress? = null,
    )

    /**
     * What an addition sent: the number, the name, the carrier, the link, the postcode, its country, the phone digits,
     * the country picked to look the number up for and the delivery address.
     */
    data class AdditionRequest(
        val trackingNumber: String,
        val label: String,
        val carrier: CarrierId,
        val trackingUrl: String?,
        val dpdPostcode: String?,
        val dpdPostcodeCountry: String?,
        val phoneDigits: String? = null,
        val lookupCountry: String? = null,
        val order: UUID? = null,
        val asTyped: Boolean = false,
        val deliveryAddress: DeliveryAddress? = null,
    )

    private companion object {
        val ARCHIVED_AT: String = Instant.parse("2026-05-01T09:00:00Z").toString()
        const val SHARED_AT = "2026-05-01T09:00:00Z"

        /** A frame, where no window gives its own. */
        const val FRAME_MILLIS = 16L
    }
}

/** The browser check's page an addition asks for, on a made-up service. */
const val VERIFICATION_PAGE = "https://peek.example/api/public/native/turnstile?language=en"

/** The made-up site a test's invitations are on, and the host it answered on before. */
const val INVITATION_BASE = "https://peek.example"
const val INVITATION_HOST = "go.peek.example"

/** The guest owner a fake install's shop connections and reads are kept under. */
val GUEST_SHOP_OWNER: UUID = UUID(0, 99)
