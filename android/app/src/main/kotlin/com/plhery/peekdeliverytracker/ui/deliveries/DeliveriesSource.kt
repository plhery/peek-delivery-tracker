package com.plhery.peekdeliverytracker.ui.deliveries

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.plhery.peekdeliverytracker.AppContainer
import com.plhery.peekdeliverytracker.BuildConfig
import com.plhery.peekdeliverytracker.core.CarrierAddressForm
import com.plhery.peekdeliverytracker.core.CarrierAsking
import com.plhery.peekdeliverytracker.core.CarrierPicks
import com.plhery.peekdeliverytracker.core.NoteFileError
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress
import com.plhery.peekdeliverytracker.core.api.PackageFile
import com.plhery.peekdeliverytracker.core.NoteFileUpload
import com.plhery.peekdeliverytracker.core.AddByEmailStore
import com.plhery.peekdeliverytracker.core.AppNotices
import com.plhery.peekdeliverytracker.core.AssistantsStore
import com.plhery.peekdeliverytracker.core.ShopImportClient
import com.plhery.peekdeliverytracker.core.ShopImportStore
import com.plhery.peekdeliverytracker.core.ShopAddPace
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.ShopImports
import com.plhery.peekdeliverytracker.core.ParcelOrdersStore
import com.plhery.peekdeliverytracker.core.ShopWaitsStore
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeliveryApiClient
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.DeliveryEmail
import com.plhery.peekdeliverytracker.core.DeviceLookupsSpent
import com.plhery.peekdeliverytracker.core.FriendInvitationStore
import com.plhery.peekdeliverytracker.core.FriendsActivityStore
import com.plhery.peekdeliverytracker.core.FriendsClient
import com.plhery.peekdeliverytracker.core.FriendsStore
import com.plhery.peekdeliverytracker.core.GivenPostcode
import com.plhery.peekdeliverytracker.core.ImportChargesPreview
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.MaintenanceNotice
import com.plhery.peekdeliverytracker.core.NativeRoute
import com.plhery.peekdeliverytracker.core.PushKind
import com.plhery.peekdeliverytracker.core.NotificationAuthorizationStatus
import com.plhery.peekdeliverytracker.core.NumberInText
import com.plhery.peekdeliverytracker.core.OnTheWayRecord
import com.plhery.peekdeliverytracker.core.PassportNumbersRecord
import com.plhery.peekdeliverytracker.core.PassportSeenRecord
import com.plhery.peekdeliverytracker.core.ParcelCheck
import com.plhery.peekdeliverytracker.core.ParcelFeedbackClient
import com.plhery.peekdeliverytracker.core.ParcelFeedbackMemory
import com.plhery.peekdeliverytracker.core.ParcelFeedbackModel
import com.plhery.peekdeliverytracker.core.ParcelFeedbackPreview
import com.plhery.peekdeliverytracker.core.ParcelShareModel
import com.plhery.peekdeliverytracker.core.ParcelShareNotes
import com.plhery.peekdeliverytracker.core.ParcelSharePreview
import com.plhery.peekdeliverytracker.core.ParcelStore
import com.plhery.peekdeliverytracker.core.ReviewPrompt
import com.plhery.peekdeliverytracker.core.ReviewRequester
import com.plhery.peekdeliverytracker.core.SeveralChoice
import com.plhery.peekdeliverytracker.core.SharedParcelDraft
import com.plhery.peekdeliverytracker.core.SwipeAction
import com.plhery.peekdeliverytracker.core.WidgetCounting
import com.plhery.peekdeliverytracker.core.linkPostcodeAnswer
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponse
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestCarrierFrom
import com.plhery.peekdeliverytracker.core.api.DeliveryPostcode
import com.plhery.peekdeliverytracker.core.api.NotificationPreferences
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopLinkResponse
import com.plhery.peekdeliverytracker.core.api.ParcelAlertPreset
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackRequestApp
import com.plhery.peekdeliverytracker.core.api.SameParcelRequestAnswer
import com.plhery.peekdeliverytracker.platform.AppFunctionLinks
import com.plhery.peekdeliverytracker.platform.AppNotifications
import com.plhery.peekdeliverytracker.platform.LauncherShortcuts
import com.plhery.peekdeliverytracker.ui.arrival.UnlockReason
import com.plhery.peekdeliverytracker.ui.arrival.UnlockRequests
import com.plhery.peekdeliverytracker.ui.settings.ShopFinds
import com.plhery.peekdeliverytracker.ui.settings.ShopWebPages
import java.io.File
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.transformWhile
import kotlinx.coroutines.launch

/**
 * What the deliveries read and ask of the app's stores: ParcelListView's `store`, `session`, the configuration's pages
 * and `DeliveryAnalytics.shared`.
 */
interface DeliveriesSource {
    /** The app's launch these stores belong to: a window saved in another one comes back after the process died. */
    val launch: UUID

    /**
     * The app's own scope, which outlives the window: the list's changes to the parcels run in it, so that leaving the
     * tab or the window being made again doesn't cancel one half done, which the store would undo.
     */
    val scope: CoroutineScope

    /** What the parcel pages wait for, by page, for as long as the changes they asked for run in [scope]. */
    val pageWork: PageWork

    /** What is being typed on the orders' pages, for every window this process makes ([OrderDrafts]). */
    val orderDrafts: OrderDrafts

    val parcels: StateFlow<List<Parcel>>

    /** `store.unlistedDeviceParcelsFlow`: signed out, this phone's parcels whose saved copy is lost and still to be read again. */
    val unlistedDeviceParcels: StateFlow<Int>
    val loading: StateFlow<Boolean>
    val refreshing: StateFlow<Boolean>
    val errorMessage: StateFlow<String?>

    /** `store.authenticationRequired`: the last load failed as the account's sign-in had expired. */
    val authenticationRequired: StateFlow<Boolean>

    /** `store.usingCachedData`: the parcels shown are those this phone kept from the account's last load. */
    val usingCachedData: StateFlow<Boolean>

    /** `store.serverDown`: the server is down for maintenance, as the edge announced it; the store asks again by itself. */
    val serverDown: StateFlow<MaintenanceNotice?>

    /** `store.listReadAt`: when the parcels shown were last read from the server, for the maintenance notice. */
    val listReadAt: StateFlow<Instant?>

    /** `store.listIsWhole`: the parcels are all there are, so that one missing was deleted. */
    val listIsWhole: Boolean

    /**
     * `store.load(showSpinner: true)`: the account's parcels (or this phone's, for a guest) asked for again, the first
     * load's spinner showing while there are none to show.
     */
    suspend fun reload()

    val session: StateFlow<AuthenticationState>

    /** A debug build's `sdt.debug.storeScreenshots`: the demo shows without its bar ([DemoModeBar]), for the store. */
    val storeScreenshots: Boolean

    /** What a debug build opens at launch, to look at it (`sdt.debug.parcelShare`, `sdt.debug.parcelFeedback`); none in a release. */
    val launchPreviews: LaunchPreviews

    /** The site's landing page and its privacy notice, the foot's links. */
    val homePageUrl: String
    val privacyUrl: String

    /** The parcel archived last, which its toast's Undo brings back (`store.undoParcel`). */
    val undoParcel: StateFlow<Parcel?>

    /**
     * `store.undoParcel = nil` once the toast has had its time: only while it still offers this very Undo (`parcel` as
     * the store gave it), not one archived since, even of the same parcel.
     */
    fun forgetUndo(parcel: Parcel)

    /** How many of this phone's parcels a full account left here, for the list to say once (`store.leftOnDevice`). */
    val leftOnDevice: StateFlow<ParcelStore.LeftOnDevice?>

    /** `store.leftOnDevice = nil` as the list says it: only this very news, not newer news that came meanwhile. */
    fun forgetLeftOnDevice(news: ParcelStore.LeftOnDevice)

    /** What counts the Undo's seven seconds, for every window this process makes ([UndoClock]). */
    val undoClock: UndoClock

    /** The message under the list and its time, for every window this process makes ([ListMessages]). */
    val listMessages: ListMessages

    /**
     * `checkAllParcels()`: checks every parcel and says how it went, waiting for a check the service queued. Null when
     * the check was interrupted, such as by signing out.
     */
    suspend fun checkAllParcels(): ParcelStore.RefreshResult?

    /** `store.refresh(_:)`: asks the parcel's carrier again, then shows what it answered. */
    suspend fun refresh(parcel: Parcel)

    suspend fun archive(parcel: Parcel)

    suspend fun restore(parcel: Parcel)

    suspend fun permanentlyDelete(parcel: Parcel)

    /** `store.rename(_:label:)`: names the parcel `label`, trimmed of whitespace and newlines. */
    suspend fun rename(parcel: Parcel, label: String)

    /**
     * `store.setNote(_:text:)`: the parcel's private note, trimmed and cut to 1,000 characters; nothing left deletes it.
     * In the account, in the demo, or on this phone alone for a guest.
     */
    suspend fun setNote(parcel: Parcel, text: String?)

    /**
     * `store.removeEmailNote(_:note:)`: removes what the shop's emails said on one of the account's parcels, for good;
     * with `note`, keeps that as the parcel's note in the same change.
     */
    suspend fun removeEmailNote(parcel: Parcel, note: String?)

    /**
     * `store.describe(_:shop:note:)`: names the shop the parcel was bought from and writes its whole note, as Import from
     * shops describes a parcel it found in Peek; null leaves either as it is. The demo's aren't.
     */
    suspend fun describe(parcel: Parcel, shop: String?, note: String?)

    /** `store.addFile(_:upload:)`: adds a photo or PDF to the parcel's note; one that can't join says why ([NoteFileError]). */
    suspend fun addNoteFile(parcel: Parcel, upload: NoteFileUpload)

    /** `store.removeFile(_:fileId:)`: removes a file from the parcel's note, once its Undo has passed. */
    suspend fun removeNoteFile(parcel: Parcel, fileId: UUID)

    /** A note's file's bytes, or its thumbnail's ([ParcelStore.noteFileBytes]); null once it has gone. */
    suspend fun noteFileBytes(parcel: Parcel, file: PackageFile, thumbnail: Boolean): ByteArray?

    /** The notes' files on their way, their problems and the Undo that waits, for as long as this process lasts. */
    val notes: ParcelNoteWork

    /**
     * `store.setMuted(_:muted:)`: switches the parcel's notifications off, or back on; a guest's parcel's on this phone
     * alone.
     */
    suspend fun setMuted(parcel: Parcel, muted: Boolean)

    /** `store.setEmailMuted(_:muted:)`: switches the delivery email off, or back on, for this parcel only. */
    suspend fun setEmailMuted(parcel: Parcel, muted: Boolean)

    /**
     * `store.setMarkedDelivered(_:marked:)`: marks the reader's own parcel delivered by their word, or takes the mark
     * back; on this phone alone for a guest.
     */
    suspend fun setMarkedDelivered(parcel: Parcel, marked: Boolean)

    /**
     * The parcel is its reader's own: an account's, or one this phone follows through its own link that the service
     * still keeps; not one followed through someone else's link. Its page may mark it delivered ([deliveredMarkItem]).
     */
    fun ownsParcel(parcel: Parcel): Boolean = viewerLink(parcel) == null && !isFrozen(parcel)

    /**
     * `store.answerSameParcel(_:_:)`: one parcel under two numbers, an account's only. Merge leaves the kept parcel and
     * Undo brings the other back, and both load the list again; Keep both and Hide change this parcel alone.
     */
    suspend fun answerSameParcel(parcel: Parcel, answer: SameParcelRequestAnswer)

    /**
     * `store.changeCarrier(_:carrier:trackingURL:dpdPostcode:dpdPostcodeCountry:phoneDigits:providerPostcode:)`: moves the
     * parcel to `carrier`, with the link and the postcode it needs, the postcode's country where it isn't the carrier's
     * home, the phone digits it shows the parcel with (none removes them), and the postcode a provider asked for. The
     * page's switch to the carrier its number names sends none of them. `deliveryAddress`: what the carrier's own link is
     * built from, in place of a link or a postcode ([CarrierAddressForm]). `onPostcodeKept`: the postcode of a guest's
     * parcel was kept though the carrier couldn't be asked about it, and Peek asks it again (`postcodeKept`).
     */
    suspend fun changeCarrier(
        parcel: Parcel,
        carrier: CarrierId,
        trackingUrl: String? = null,
        dpdPostcode: String? = null,
        dpdPostcodeCountry: String? = null,
        providerPostcode: String? = null,
        phoneDigits: String? = null,
        deliveryAddress: DeliveryAddress? = null,
        onPostcodeKept: () -> Unit = {},
    )

    /** `store.isDemo`: the demo's parcels, which no server is asked about. */
    val isDemo: Boolean

    /** `store.isGuest`: tracking on this phone, without an account. */
    val isGuest: Boolean

    /**
     * `store.tracksWithoutAccount`: whether tracking without an account works at all. A build without a server has only
     * its demo, which the first open offers in place of its field.
     */
    val tracksWithoutAccount: Boolean

    /**
     * `store.add(trackingNumber:label:carrier:trackingURL:dpdPostcode:dpdPostcodeCountry:phoneDigits:)`: the parcel
     * added, once [parcels] holds it. `lookupCountry`: the country picked on Add for the number; none for the phone's.
     * `order`: the account's order the number is for, which the parcel takes the place of. `carrierFrom`: who named the
     * carrier, kept to count how often Peek does. `asTyped`: an ID no carrier's rule recognises, sent as typed.
     * `deliveryAddress`: as for [changeCarrier]. `delivered`: it arrived, as its shop says.
     */
    suspend fun add(
        trackingNumber: String,
        label: String,
        carrier: CarrierId,
        trackingUrl: String?,
        dpdPostcode: String?,
        dpdPostcodeCountry: String?,
        phoneDigits: String? = null,
        lookupCountry: String? = null,
        order: UUID? = null,
        carrierFrom: CreatePackageRequestCarrierFrom? = null,
        asTyped: Boolean = false,
        shopSite: String? = null,
        deliveryAddress: DeliveryAddress? = null,
        delivered: Boolean = false,
    ): Parcel

    /** `store.joins(parcel:order:)`: whether [parcel] can take the place of [order], whose package it is. */
    fun joins(parcel: Parcel, order: ParcelOrder): Boolean

    /** `store.join(parcel:order:shopSite:)`: that order gives [parcel] its place. */
    suspend fun join(parcel: Parcel, order: ParcelOrder, shopSite: String): Parcel

    /**
     * `store.detectCarrier(trackingNumber:)`: which carrier knows the number, the account's or this phone's lookup.
     * `typed`: the number as typed, whose dashes and spaces tell some carriers' numbers apart. `country`: the country
     * to ask the carriers for, picked on Add; none for the phone's.
     */
    suspend fun detectCarrier(trackingNumber: String, typed: String? = null, country: String? = null): CarrierDetectionResponse

    /** `store.givenPostcodes`: the postcodes Add and Change carrier suggest, the parcels' newest first, then this phone's. */
    val givenPostcodes: List<GivenPostcode>

    /** `store.forgetPostcode(_:)`: this phone stops suggesting the postcode. */
    fun forgetPostcode(postcode: String)

    /**
     * `DeliveryAPIClient.numberRefusal`: whether the server says `question`'s carrier issues no number like its own,
     * which [com.plhery.peekdeliverytracker.core.NumberRefusals] asks once per pair.
     */
    suspend fun numberRefusal(question: NumberRefusalRequest): Boolean

    /**
     * What the shop links in `text` name (`readShopLink`): the account's request signed in, the public one otherwise,
     * the demo's too. The links open the reader's order: they go in the request's body alone.
     */
    suspend fun readShopLink(text: String): ShopLinkResponse

    /**
     * The link of the shop's order page Peek keeps for the account's own `parcel` (`shop_page`), read when its menu's
     * item is pressed; null where none is kept. It opens a page with the buyer's name and address: whoever asks opens
     * it and keeps it nowhere. None without an account.
     */
    suspend fun parcelShopPage(parcel: Parcel): String? = null

    /** The shop's order page Peek keeps for the account's order `orderId`, as [parcelShopPage] reads a parcel's. */
    suspend fun orderShopPage(orderId: UUID): String? = null

    /** `store.deliveryEmail`, as the account's preferences and the session change: null without one. */
    val deliveryEmail: StateFlow<DeliveryEmail?>

    /** `store.notificationPreferences`: the account's, once loaded; null before then and without an account. */
    val notificationPreferences: StateFlow<NotificationPreferences?>

    /**
     * `store.saveDeliveryPostcode(_:)`: saves the account's delivery postcode, or clears it (null); [notificationPreferences]
     * then holds the server's answer. A guest's stays on this phone, which [devicePostcode] then holds. Throws when the
     * save fails.
     */
    suspend fun saveDeliveryPostcode(postcode: DeliveryPostcode?)

    /** `store.settingsPostcode` for a guest: the delivery postcode this phone keeps from Settings, null when none is. */
    val devicePostcode: DeliveryPostcode? get() = null

    /**
     * `store.setEmailOnDelivery(_:)`: switches the account's delivery email on or off, then, once [deliveryEmail] has
     * what was saved ([saveEmailOnDelivery]), says whether the store has it on (`store.deliveryEmail?.isOn`).
     */
    suspend fun setEmailOnDelivery(enabled: Boolean): Boolean

    /** Whether cards mark their parcel's new updates (#72), "Dot on updated parcels" in Settings, off until turned on. */
    val markNewUpdates: StateFlow<Boolean>

    /** Switches "Dot on updated parcels" at once, then saves it with the account's preferences, if there is an account. */
    fun setMarkNewUpdates(enabled: Boolean)

    /** What swiping a parcel's or an order's card left does, "Swipe left on a card" in Settings, kept on this phone. */
    val swipeAction: StateFlow<SwipeAction>

    /** Cards swiped left do [action] from now on. */
    fun setSwipeAction(action: SwipeAction)

    /** Whether cards, pages and widgets show Peek AI's estimates, "Peek AI" in Settings, on until turned off. */
    val showPeekAi: StateFlow<Boolean>

    /** Switches Peek AI at once, then saves it with the account's preferences, if there is an account. */
    fun setShowPeekAi(enabled: Boolean)

    /** `configuration.offersPeekAi`: Settings and Peek AI's sheet offer its switch, unless the server has no model. */
    val offersPeekAi: Boolean get() = true

    /** The parcel's page is in front (#72): a parcel with news is seen now, here and on the account's other devices. */
    suspend fun markSeen(parcel: Parcel)

    /** `store.viewerLink(for:)`: the link someone else's parcel is followed through, which its menu reads. */
    fun viewerLink(parcel: Parcel): String?

    /**
     * `store.isFrozen(parcel)`: whether the service forgot this lookup made without an account, whose last answer the
     * phone still shows, no longer updated: its card says so, and its page and menus offer nothing that needs the
     * service.
     */
    fun isFrozen(parcel: Parcel): Boolean

    /**
     * `store.parcelChecksFlow`: what the parcel shows while the check an opening brought forward runs, its words
     * shimmering, or after its carrier didn't answer ([ParcelCheck]).
     */
    fun parcelCheck(parcel: Parcel): ParcelCheck = ParcelCheck.None

    /**
     * `store.postcodeGiven(for:)`: whether the lookup behind a parcel followed without an account had a postcode, which
     * its link never shows, so its page asks for none.
     */
    fun postcodeGiven(parcel: Parcel): Boolean

    /**
     * `store.knowsPhoneDigits(for:)`: whether the page knows the parcel's phone digits, which the link of a parcel
     * followed without an account never shows; this phone knows only that its lookup went without any.
     */
    fun knowsPhoneDigits(parcel: Parcel): Boolean = !isGuest

    /**
     * `store.shareClient(for:)`: how the share sheet reaches the parcel's link (reads it, makes it, changes what it
     * shows, stops it), through the account, the device's own parcels or the demo's made-up links.
     */
    fun shareClient(parcel: Parcel): ParcelShareModel.Client

    /** `ParcelShareNotes()`: the words this phone keeps for the links it shares, in its preferences, 60 parcels at most. */
    val shareNotes: ParcelShareNotes

    /** The site the parcels' links lead to (`ParcelLinkRoute.address`'s `AppConfiguration.current.apiBaseURL`). */
    val linkBaseUrl: String

    /** The share sheets open, for as long as this process lasts ([ParcelShares]). */
    val shares: ParcelShares

    /** The questions the parcel pages ask, for as long as this process lasts ([ParcelFeedbacks]). */
    val feedbacks: ParcelFeedbacks

    /**
     * A page's question (ParcelDetailView's `ParcelFeedbackModel()`): its answers run in [scope], remembered in this
     * phone's preferences ([ParcelFeedbackMemory], which the store forgets as the account changes), counted with
     * [action], and a "Yes" may make it the moment for [reviewPrompt].
     */
    fun feedbackModel(): ParcelFeedbackModel

    /** `store.feedbackClient(for:)`: how a page sends what its reader says of the parcel. */
    fun feedbackClient(parcel: Parcel): ParcelFeedbackClient

    /** `store.configuration.asksParcelFeedback`: the server keeps what readers answer, so a page asks it. */
    val asksParcelFeedback: Boolean

    /** `localizer.errorMessage(error)`. */
    fun errorMessage(error: Throwable): String

    /** The app's words, in the language it shows, for what is named away from a screen (Import from shops' names). */
    val localizer: Localizer

    /** Leaves the demo for the first screen. */
    fun showWelcome()

    /** `store.showSignIn()`: the sign-in screen over a guest's list, from the first open's masthead. */
    fun showSignIn()

    /**
     * The unlock sheet over the window ([UnlockRequests], [com.plhery.peekdeliverytracker.ui.arrival.UnlockSheetHost]):
     * what nobody signed in can't do without an account (several numbers, the day's lookups, friends, the account
     * itself), with the sign-in, over the screen they were on. One for the process, as its pages' work is.
     */
    val unlock: UnlockRequests

    /** `unlock = reason`: the unlock sheet over the screen, counted as the sign-in's screen, as the iPhone's sheet counts itself. */
    fun askToSignIn(reason: UnlockReason) {
        unlock.ask(reason)
        view("sign-in")
    }

    /** `session.enterDemo()`: the demo, from the first open of a build without a server. */
    fun enterDemo()

    fun view(screen: String)

    /**
     * Counts the action `name`, with its outcome, why it failed in one fixed word ([DeliveryAnalytics.Event.reason]), and
     * where it was, as a card or a page ([DeliveryAnalytics.Event.spot]).
     */
    fun action(name: String, outcome: DeliveryAnalytics.Outcome? = null, reason: String? = null, spot: String? = null)

    /** When the list asks for a rating (ReviewPrompt): the days used, the bad days and the asks, kept on this phone. */
    val reviewPrompt: ReviewPrompt

    /** The carriers this phone's reader said deliver a parcel, until a carrier's scans arrive (`CarrierPicks()`). */
    val carrierPicks: CarrierPicks

    /** Nothing in the app stands in the way of asking for a rating (`ReviewPrompt.settled`). */
    val reviewSettled: StateFlow<Boolean>

    /**
     * `OnTheWayRecord()`: the parcels the list last showed on their way, kept in the app's preferences across launches
     * and never sent, so that one delivered while the list was out of view arrives on it once it is back.
     */
    val onTheWay: OnTheWayRecord

    /**
     * The passport's stamps this device has shown, one list per account and one for a guest ([PassportSeenRecord]),
     * kept in the app's preferences and never sent: what is earned and not in it is new, on its card and the tab.
     */
    val passportSeen: PassportSeenRecord

    /**
     * The passport's numbers as this device last showed them, beside [passportSeen] and with its scopes
     * ([PassportNumbersRecord]), kept in the app's preferences and never sent: one that changed since moves once.
     */
    val passportNumbers: PassportNumbersRecord

    /**
     * The guest's invitation to an account under their parcels, as this visit shows it ([AccountInvitationVisit]): one
     * for the process, over a record kept in the app's preferences and never sent.
     */
    val accountInvitation: AccountInvitationVisit

    /** The system's prompt for a rating, over the window's `activity` (`requestReview`). */
    fun reviews(activity: Activity): ReviewRequester

    /** `AppConfiguration.version`: the version Settings names under its feedback row and in the mail's subject. */
    val version: String

    /**
     * `store.notificationStatus`: what the phone allows the app's notifications, from Android's own setting and
     * permission ([NotificationAuthorizationStatus.fromAndroid]), once [refreshNotificationState] has read it.
     */
    val notificationStatus: StateFlow<NotificationAuthorizationStatus>

    /** `store.notificationsEnabledOnDevice`: pushes registered for this phone. */
    val notificationsEnabledOnDevice: StateFlow<Boolean>

    /**
     * `PushNotifications.available`: whether this phone can receive pushes, which it can't in a build without
     * Firebase's settings. Without them Settings, the bell and the parcel's alerts offer the delivery email alone.
     */
    val pushAvailable: Boolean

    /** `store.shouldInviteNotifications`, as the store changes: the invitation to turn notifications on is due. */
    val shouldInviteNotifications: StateFlow<Boolean>

    /** `store.notificationEnableInProgress`: notifications are being turned on, the phone's question included. */
    val notificationEnableInProgress: StateFlow<Boolean>

    /** `store.dismissNotificationInvitation()`: the invitation stays away for this account. */
    fun dismissNotificationInvitation()

    /** `store.notificationError`: why the account's preferences failed to load or save. */
    val notificationError: StateFlow<String?>

    /** `store.refreshNotificationState()`: reads the phone's notification setting again. */
    suspend fun refreshNotificationState()

    /** `store.loadNotificationPreferences()`: the account's or the demo's preferences; none for a guest. */
    suspend fun loadNotificationPreferences()

    /** `store.enableNotifications(language:)`: whether the welcome notification was sent. */
    suspend fun enableNotifications(): Boolean

    /** `store.disableNotifications()`. */
    suspend fun disableNotifications()

    /** `store.saveNotificationPreferences(_:)`. */
    suspend fun saveNotificationPreferences(value: NotificationPreferences)

    /** `store.deviceAlertPresetFlow`: the preset every parcel this phone follows without an account is signed up with. */
    val deviceAlertPreset: StateFlow<ParcelAlertPreset?>

    /** `store.saveDeviceAlertPreset(_:)`: chooses it from the Delivery updates page without an account. */
    suspend fun saveDeviceAlertPreset(preset: ParcelAlertPreset)

    /** `store.exportAccount()`: the account's, the demo's or this phone's parcels, written to a file to share. */
    suspend fun exportAccount(): File

    /** `store.resetDemoData()`. */
    suspend fun resetDemoData()

    /** `store.forgetDeviceParcels()`: every parcel this phone follows without an account, here and on the service. */
    suspend fun forgetDeviceParcels()

    /** `store.deleteAccount(confirmation:)`: the account and all it keeps, `confirmation` the address typed. */
    suspend fun deleteAccount(confirmation: String)

    /** `store.signOut()`. */
    suspend fun signOut()

    /**
     * FriendsView's `FriendsStore()`, for as long as this process lasts, as the tab's `@StateObject` outlives a change of
     * tab: the circle, what its panels ask and what went wrong, the account's or the demo's.
     */
    val friends: FriendsStore

    /** The app's `FriendsActivityStore()`: the friends who accepted an invitation, and the friend to reveal. */
    val friendsActivity: FriendsActivityStore

    /** The account's friends, which the acceptance's own `FriendsStore()` asks. */
    val friendsClient: FriendsClient

    /** The app's `FriendInvitationStore()`: the invitation a link brought, shown over everything until it goes. */
    val invitation: FriendInvitationStore

    /**
     * Settings' "Add parcels by email" (the web's `useAddByEmail`): the forwarding address the server offers the account
     * signed in, and whether it answered 404, not set up for it, kept for the process.
     */
    val addByEmail: AddByEmailStore

    /**
     * Settings' Assistants (`AssistantsModel`): Peek's address for assistants and the ones connected to the account
     * signed in, with Disconnect, and whether the server answered 404, not set up for them, kept for the process.
     */
    val assistants: AssistantsStore

    /**
     * Settings' Import from shops: whether the server has it, and the rules it reads each shop with, kept for the
     * process.
     */
    val shopImport: ShopImportStore

    /** Import from shops' sign-in frame: each account's sign-in to each site in web data of its own. */
    val shopPages: ShopWebPages

    /** The shops' sites this device is signed in to, for each account. */
    val shopConnections: ShopConnections

    /** What each line added from a shop's list became, on this device, for each account and site. */
    val shopImports: ShopImports

    /** What a read of a shop sends Peek: the Track pages of the parcels the phone follows, and how each read went. */
    val shopImportClient: ShopImportClient

    /**
     * Whom Import from shops reads for while nobody is signed in ([com.plhery.peekdeliverytracker.core.ShopGuest]): an
     * id of this install's own, which keys a guest's sites and lines as an account's id keys its own.
     */
    val shopGuest: UUID

    /** The pace of a guest's lookups, across every read of this process: six a minute, as the server takes them. */
    val shopAddPace: ShopAddPace

    /** The shop reader (ShopReader.js), which a read runs on the shop's pages. */
    val shopReader: String

    /** The list's waits for shops that haven't shipped yet (the web's `useShopWaits`), kept for the process. */
    val shopWaits: ShopWaitsStore

    /** Import from shops' reads on opening, kept for the process: the one under way, and what they found. */
    val shopFinds: ShopFinds

    /** The list's orders without a tracking number yet (the web's `useParcelOrders`), kept for the process. */
    val parcelOrders: ParcelOrdersStore

    /** The notice the server sets at the top of the list, and the ones its reader hid. */
    val appNotices: AppNotices
}

/**
 * What a debug build opens at launch, to look at it: the iPhone's `#if DEBUG` launch arguments, read from the app's
 * defaults under the same names. The question's state on a page (`sdt.debug.parcelFeedback`, on the parcel
 * `sdt.debug.parcelFeedback.parcel` names, [ParcelFeedbackPreview]), the share sheet's (`sdt.debug.parcelShare`,
 * [ParcelSharePreview]) and the page with import charges (`sdt.debug.importCharges`, [ImportChargesPreview]). A release
 * build has none.
 */
class LaunchPreviews(
    val feedback: String? = null,
    private val feedbackParcel: String? = null,
    val share: String? = null,
    private val importCharges: String? = null,
    /** `ParcelSharePreview.prepare`: the demo's link to a parcel and this phone's words for it, in the share's state. */
    private val prepare: (parcelId: UUID, variant: String) -> Unit = { _, _ -> },
) {
    /** ParcelListView's `#if DEBUG` `.task`: the page that opens at launch, the share's, else the question's, else the charges'. */
    fun parcel(parcels: List<Parcel>): Parcel? = ParcelSharePreview.parcel(parcels, share)
        ?: ParcelFeedbackPreview.parcel(parcels, feedback, feedbackParcel)
        ?: ImportChargesPreview.parcel(parcels, importCharges)

    /** Some page opens at launch: a share's, a question's or the charges'. */
    val opensPage: Boolean get() = share != null || feedback != null || ImportChargesPreview.charges(importCharges) != null

    /** The share sheet's `ParcelSharePreview.prepare(parcel)`, before it reads the link. */
    fun prepareShare(parcelId: UUID) {
        share?.let { prepare(parcelId, it) }
    }

    /** The sheet stops the link once it has read it (`if ParcelSharePreview.variant == "stopped" { await model.stop() }`). */
    val stopsShare: Boolean get() = share == "stopped"
}

/** The deliveries from the app's container. */
class ContainerDeliveries(private val container: AppContainer) : DeliveriesSource {
    override val launch: UUID get() = container.launch
    override val scope: CoroutineScope get() = container.scope
    override val pageWork: PageWork get() = PAGE_WORK
    override val orderDrafts: OrderDrafts get() = ORDER_DRAFTS
    override val parcels get() = container.parcels.parcelsFlow
    override val unlistedDeviceParcels get() = container.parcels.unlistedDeviceParcelsFlow
    override val loading get() = container.parcels.loadingFlow
    override val refreshing get() = container.parcels.refreshingFlow
    override val errorMessage get() = container.parcels.errorMessageFlow
    override val authenticationRequired get() = container.parcels.authenticationRequiredFlow
    override val usingCachedData get() = container.parcels.usingCachedDataFlow
    override val serverDown get() = container.parcels.serverDownFlow
    override val listReadAt get() = container.parcels.listReadAtFlow
    override val listIsWhole get() = container.parcels.listIsWhole

    override suspend fun reload() = container.parcels.load(showSpinner = true)

    override val session get() = container.session.stateFlow
    override val storeScreenshots get() = container.storeScreenshots
    override val launchPreviews get() = container.launchPreviews
    override val homePageUrl get() = container.configuration.homePageUrl
    override val privacyUrl get() = container.configuration.privacyUrl

    override val undoParcel get() = container.parcels.undoParcelFlow

    override fun forgetUndo(parcel: Parcel) {
        if (container.parcels.undoParcel === parcel) container.parcels.undoParcel = null
    }

    override val leftOnDevice get() = container.parcels.leftOnDeviceFlow

    override fun forgetLeftOnDevice(news: ParcelStore.LeftOnDevice) {
        if (container.parcels.leftOnDevice == news) container.parcels.leftOnDevice = null
    }

    override val undoClock: UndoClock get() = UNDO_CLOCK

    override val listMessages: ListMessages get() = LIST_MESSAGES

    override suspend fun checkAllParcels(): ParcelStore.RefreshResult? {
        val store = container.parcels
        val previousOutcome = store.refreshOutcomeFlow.value?.id
        return try {
            when (val start = store.refreshAll()) {
                is ParcelStore.RefreshStart.Completed -> start.result
                else -> {
                    // The store finishes a queued check in the background; wait for its outcome.
                    store.refreshingFlow.first { !it }
                    store.refreshOutcomeFlow.value?.takeIf { it.id != previousOutcome }?.result
                }
            }
        } catch (error: CancellationException) {
            // The caller's own cancellation goes on; the store's, as the account changed, is an interrupted check.
            currentCoroutineContext().ensureActive()
            null
        } catch (error: Exception) {
            ParcelStore.RefreshResult.Failed(container.localizer.errorMessage(error))
        }
    }

    override suspend fun refresh(parcel: Parcel) = container.parcels.refresh(parcel)

    override suspend fun archive(parcel: Parcel) = container.parcels.archive(parcel)

    override suspend fun restore(parcel: Parcel) = container.parcels.restore(parcel)

    override suspend fun permanentlyDelete(parcel: Parcel) = container.parcels.permanentlyDelete(parcel)

    override suspend fun rename(parcel: Parcel, label: String) = container.parcels.rename(parcel, label)

    override suspend fun setNote(parcel: Parcel, text: String?) = container.parcels.setNote(parcel, text)

    override suspend fun removeEmailNote(parcel: Parcel, note: String?) = container.parcels.removeEmailNote(parcel, note)

    override suspend fun describe(parcel: Parcel, shop: String?, note: String?) = container.parcels.describe(parcel, shop, note)

    override suspend fun addNoteFile(parcel: Parcel, upload: NoteFileUpload) {
        container.parcels.addFile(parcel, upload)
    }

    override suspend fun removeNoteFile(parcel: Parcel, fileId: UUID) = container.parcels.removeFile(parcel, fileId)

    override suspend fun noteFileBytes(parcel: Parcel, file: PackageFile, thumbnail: Boolean): ByteArray? =
        container.parcels.noteFileBytes(parcel.id, file, thumbnail)

    override val notes: ParcelNoteWork get() = NOTES

    override suspend fun setMuted(parcel: Parcel, muted: Boolean) = container.parcels.setMuted(parcel, muted)

    override suspend fun setMarkedDelivered(parcel: Parcel, marked: Boolean) = container.parcels.setMarkedDelivered(parcel, marked)

    override suspend fun answerSameParcel(parcel: Parcel, answer: SameParcelRequestAnswer) = container.parcels.answerSameParcel(parcel, answer)

    override suspend fun setEmailMuted(parcel: Parcel, muted: Boolean) = container.parcels.setEmailMuted(parcel, muted)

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
        // The postcode a guest's link asks for goes to it, counted by why it was asked as the website counts it.
        val answer = if (isGuest) {
            parcel.linkPostcodeAnswer(carrier, trackingUrl, dpdPostcode, phoneDigits, providerPostcode, deliveryAddress)
        } else {
            null
        }
        try {
            container.parcels.changeCarrier(
                parcel, carrier, trackingUrl, dpdPostcode, dpdPostcodeCountry, providerPostcode, phoneDigits, deliveryAddress,
                onPostcodeKept,
            )
        } catch (error: CancellationException) {
            throw error
        } catch (error: Exception) {
            answer?.let { container.analytics.action("parcel-link-postcode", DeliveryAnalytics.Outcome.Error, reason = it.ask) }
            throw error
        }
        answer?.let { container.analytics.action("parcel-link-postcode", DeliveryAnalytics.Outcome.Success, reason = it.ask) }
    }

    override val isDemo: Boolean get() = container.parcels.isDemo

    override val isGuest: Boolean get() = container.parcels.isGuest

    override val tracksWithoutAccount: Boolean get() = container.parcels.tracksWithoutAccount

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
    ): Parcel = container.parcels.add(
        trackingNumber, label, carrier, trackingUrl, dpdPostcode, dpdPostcodeCountry, phoneDigits, lookupCountry, order, carrierFrom, asTyped,
        shopSite, deliveryAddress, delivered,
    )

    override fun joins(parcel: Parcel, order: ParcelOrder): Boolean = container.parcels.joins(parcel, order)

    override suspend fun join(parcel: Parcel, order: ParcelOrder, shopSite: String): Parcel = container.parcels.join(parcel, order, shopSite)

    override suspend fun detectCarrier(trackingNumber: String, typed: String?, country: String?): CarrierDetectionResponse =
        container.parcels.detectCarrier(trackingNumber, typed, country)

    override val givenPostcodes: List<GivenPostcode> get() = container.parcels.givenPostcodes

    override fun forgetPostcode(postcode: String) = container.parcels.forgetPostcode(postcode)

    override suspend fun numberRefusal(question: NumberRefusalRequest): Boolean =
        DeliveryApiClient.numberRefusal(question, container.configuration, container.transport)

    override suspend fun readShopLink(text: String): ShopLinkResponse = container.readShopLink(text)

    override suspend fun parcelShopPage(parcel: Parcel): String? = container.parcelShopPage(parcel.id)

    override suspend fun orderShopPage(orderId: UUID): String? = container.orderShopPage(orderId)

    override val deliveryEmail get() = container.deliveryEmail

    override val notificationPreferences get() = container.parcels.notificationPreferencesFlow

    override suspend fun saveDeliveryPostcode(postcode: DeliveryPostcode?) {
        container.parcels.saveDeliveryPostcode(postcode)
        devicePostcode = container.parcels.devicePostcode
    }

    override var devicePostcode: DeliveryPostcode? by mutableStateOf(container.parcels.devicePostcode)
        private set

    override suspend fun setEmailOnDelivery(enabled: Boolean): Boolean =
        saveEmailOnDelivery(container.deliveryEmail, { container.parcels.deliveryEmail }) { container.parcels.setEmailOnDelivery(enabled) }

    override val markNewUpdates get() = container.parcels.markNewUpdatesFlow

    override fun setMarkNewUpdates(enabled: Boolean) {
        container.scope.launch { container.parcels.setMarkNewUpdates(enabled) }
    }

    override val swipeAction get() = container.swipeAction

    override fun setSwipeAction(action: SwipeAction) = container.setSwipeAction(action)

    override val showPeekAi get() = container.parcels.showPeekAiFlow
    override val offersPeekAi get() = container.configuration.offersPeekAi

    override fun setShowPeekAi(enabled: Boolean) {
        container.scope.launch { container.parcels.setShowPeekAi(enabled) }
    }

    override suspend fun markSeen(parcel: Parcel) = container.parcels.markSeen(parcel)

    override fun viewerLink(parcel: Parcel): String? = container.parcels.viewerLink(parcel)

    /** The store's [ParcelStore.frozenFlow] as PeekRoot follows it: what reads [isFrozen] is drawn again once a copy freezes. */
    var frozen: Set<UUID> by mutableStateOf(container.parcels.frozenFlow.value)

    override fun isFrozen(parcel: Parcel): Boolean {
        frozen // Read for Compose; the store answers, as the copy above may be a moment behind it.
        return container.parcels.isFrozen(parcel)
    }

    /** The store's [ParcelStore.parcelChecksFlow] as PeekRoot follows it, so what reads [parcelCheck] is drawn again. */
    var checks: Map<UUID, ParcelCheck> by mutableStateOf(container.parcels.parcelChecksFlow.value)

    override fun parcelCheck(parcel: Parcel): ParcelCheck = checks[parcel.id] ?: ParcelCheck.None

    override fun postcodeGiven(parcel: Parcel): Boolean = container.parcels.postcodeGiven(parcel)

    override fun knowsPhoneDigits(parcel: Parcel): Boolean = container.parcels.knowsPhoneDigits(parcel)

    override fun shareClient(parcel: Parcel): ParcelShareModel.Client = container.parcels.shareClient(parcel)

    override val shareNotes: ParcelShareNotes by lazy { ParcelShareNotes(container.defaults) }

    override val linkBaseUrl: String get() = container.configuration.apiBaseUrl

    override val shares: ParcelShares get() = SHARES

    override val feedbacks: ParcelFeedbacks get() = FEEDBACKS

    override fun feedbackModel(): ParcelFeedbackModel = ParcelFeedbackModel(
        scope = container.scope, memory = ParcelFeedbackMemory(container.defaults),
        report = { name, outcome -> container.analytics.action(name, outcome) }, review = container.reviewPrompt, app = FEEDBACK_APP,
    )

    /**
     * Through the account, or this phone's link to the parcel without one; the demo's answers go nowhere and are taken
     * as sent, as on the iPhone.
     */
    override fun feedbackClient(parcel: Parcel): ParcelFeedbackClient = container.parcels.feedbackClient(parcel)

    override val asksParcelFeedback: Boolean get() = container.configuration.asksParcelFeedback

    override fun errorMessage(error: Throwable): String = container.localizer.errorMessage(error)

    override val localizer: Localizer get() = container.localizer

    override fun showWelcome() = container.session.showWelcome()

    override fun showSignIn() = container.parcels.showSignIn()

    override val unlock: UnlockRequests get() = UnlockRequests.process

    override fun enterDemo() = container.session.enterDemo()

    override fun view(screen: String) = container.analytics.view(screen)

    override fun action(name: String, outcome: DeliveryAnalytics.Outcome?, reason: String?, spot: String?) =
        container.analytics.action(name, outcome, spot = spot, reason = reason)

    override val reviewPrompt get() = container.reviewPrompt

    override val carrierPicks get() = container.carrierPicks

    override val reviewSettled get() = container.reviewSettled

    override val onTheWay = OnTheWayRecord(container.defaults)

    override val passportSeen = PassportSeenRecord(container.defaults)

    override val passportNumbers = PassportNumbersRecord(container.defaults)

    override val accountInvitation: AccountInvitationVisit get() = container.accountInvitation

    override fun reviews(activity: Activity): ReviewRequester = container.reviews(activity)

    override val version: String get() = BuildConfig.VERSION_NAME

    override val notificationStatus get() = container.parcels.notificationStatusFlow
    override val shouldInviteNotifications get() = container.notificationInvitation
    override val notificationEnableInProgress get() = container.parcels.notificationEnableInProgressFlow

    override fun dismissNotificationInvitation() = container.parcels.dismissNotificationInvitation()

    override val notificationsEnabledOnDevice get() = container.parcels.notificationsEnabledOnDeviceFlow

    override val pushAvailable: Boolean get() = container.notifications.available

    override val friends: FriendsStore get() = container.friends

    override val friendsActivity: FriendsActivityStore get() = container.friendsActivity

    override val friendsClient: FriendsClient get() = container.friendsClient

    override val invitation: FriendInvitationStore get() = container.invitation

    override val addByEmail: AddByEmailStore get() = container.addByEmail

    override val assistants: AssistantsStore get() = container.assistants

    override val shopImport: ShopImportStore get() = container.shopImport

    override val shopPages: ShopWebPages get() = container.shopPages

    override val shopConnections: ShopConnections get() = container.shopConnections
    override val shopImports: ShopImports get() = container.shopImports
    override val shopImportClient: ShopImportClient get() = container.shopImportClient
    override val shopGuest: UUID get() = container.shopGuest.id
    override val shopAddPace: ShopAddPace get() = container.shopAddPace
    override val shopReader: String get() = container.shopReader

    override val shopWaits: ShopWaitsStore get() = container.shopWaits
    override val shopFinds: ShopFinds get() = container.shopFinds

    override val parcelOrders: ParcelOrdersStore get() = container.parcelOrders

    override val appNotices: AppNotices get() = container.appNotices

    override val notificationError get() = container.parcels.notificationErrorFlow

    override suspend fun refreshNotificationState() = container.parcels.refreshNotificationState()

    override suspend fun loadNotificationPreferences() = container.parcels.loadNotificationPreferences()

    override suspend fun enableNotifications(): Boolean = container.parcels.enableNotifications(container.localizer.language)

    override suspend fun disableNotifications() = container.parcels.disableNotifications()

    override suspend fun saveNotificationPreferences(value: NotificationPreferences) = container.parcels.saveNotificationPreferences(value)

    override val deviceAlertPreset get() = container.parcels.deviceAlertPresetFlow

    override suspend fun saveDeviceAlertPreset(preset: ParcelAlertPreset) = container.parcels.saveDeviceAlertPreset(preset)

    override suspend fun exportAccount(): File = container.parcels.exportAccount()

    override suspend fun resetDemoData() = container.parcels.resetDemoData()

    override suspend fun forgetDeviceParcels() = container.parcels.forgetDeviceParcels()

    override suspend fun deleteAccount(confirmation: String) = container.parcels.deleteAccount(confirmation)

    override suspend fun signOut() = container.parcels.signOut()

    private companion object {
        /** What this process's pages wait for, for every window it makes. */
        val PAGE_WORK = PageWork()

        /** What is being typed on the orders' pages, for every window this process makes. */
        val ORDER_DRAFTS = OrderDrafts()

        /** This process's share sheets, for every window it makes, as its pages' work is. */
        val SHARES = ParcelShares()

        /** The notes' work, for the process ([ParcelNoteWork]). */
        val NOTES = ParcelNoteWork()

        /** This process's pages' questions, for every window it makes, as its pages' work is. */
        val FEEDBACKS = ParcelFeedbacks()

        /** What counts this process's Undo, for every window it makes, as its pages' work is. */
        val UNDO_CLOCK = UndoClock()

        /** This process's message under the list, for every window it makes, as its Undo is. */
        val LIST_MESSAGES = ListMessages()

        /** What a page's answers say they come from, which the service counts them under. */
        val FEEDBACK_APP = ParcelFeedbackRequestApp.Android
    }
}

/**
 * The delivery email's choice saved (`save`), returning once `shown`, the email the pages read, holds what the store
 * now has (`stored`), and whether that has it on (`store.deliveryEmail?.isOn`). The app's `shown` follows the store a
 * frame later; the iPhone sets the store and the offer in one turn (`setEmailOnDelivery`, then `answerEmailOffer`), so
 * an offer answered never shows open again, its answers back, for the frame before the account's choice reaches it.
 */
internal suspend fun saveEmailOnDelivery(shown: StateFlow<DeliveryEmail?>, stored: () -> DeliveryEmail?, save: suspend () -> Unit): Boolean {
    save()
    return shown.first { it == stored() }?.isOn == true
}

/**
 * The seven seconds of an archive's Undo, counted in the app's scope, as the iPhone counts them in a task of its own:
 * leaving the tab or the window being made again doesn't give it seven more. Each archive counts for its own Undo, so
 * one after it, even of the same parcel put back in between, keeps its whole seven. While TalkBack, or Switch Access,
 * is on ([held]), which take longer than seven seconds to reach it, the Undo stays until it is used or another message
 * takes its place, and has its seven once neither is (`.task(id: "\(undoParcel):\(holdsUndo)")`).
 */
@Stable
class UndoClock {
    /** Whether TalkBack, another service that explores by touch, or Switch Access is on, as the window last read it. */
    val held = MutableStateFlow(false)

    /**
     * Counts `undo`'s seven seconds, while it is the Undo `shown` and isn't [held], then has it forgotten: a parcel's, or
     * an order's.
     */
    fun <T : Any> count(undo: T, shown: StateFlow<T?>, scope: CoroutineScope, forget: (T) -> Unit) {
        scope.launch {
            combine(shown, held) { now, held -> if (now === undo) !held else null }
                .distinctUntilChanged()
                // Over once another Undo, or none, shows: the last null cancels what was counting.
                .transformWhile { counting ->
                    emit(counting)
                    counting != null
                }
                .collectLatest { counting ->
                    if (counting != true) return@collectLatest
                    delay(UNDO_DURATION)
                    forget(undo)
                }
        }
    }

    private companion object {
        const val UNDO_DURATION = 7_000L
    }
}

/**
 * The message under the list ([ListToast]): how a check went, a link's parcel added, a number copied, the parcels a full
 * account left on this phone, a carrier that couldn't be asked yet, which its parcel's page says. As the archive's
 * Undo does, it outlives the window that showed it: a window made again (a rotation, a fold, a resize) shows it
 * still, and its four seconds, or eight for the parcels left here, are counted in the app's scope, while it shows and
 * no Undo stands over it, as the window counted them: from when it came, and whole again once an Undo over it has
 * gone. A window made again doesn't give it more.
 */
@Stable
class ListMessages {
    /** The message the list shows, unless an Undo stands over it. */
    internal var toast: ListToast? by mutableStateOf(null)
        private set

    /** [toast], for the clock. */
    private val shown = MutableStateFlow<ListToast?>(null)

    private var count = 0

    /**
     * Shows a message in place of the one before, a new one even in the same words, and counts its time in `scope`
     * while it shows and `undo` shows none (a parcel's or an order's), then has it go ([end]).
     */
    internal fun show(
        text: String,
        warning: Boolean,
        news: ParcelStore.LeftOnDevice?,
        waiting: Boolean,
        pageId: UUID?,
        undo: Flow<Any?>,
        scope: CoroutineScope,
        end: (ListToast) -> Unit,
    ): ListToast {
        val toast = ListToast(++count, text, warning, news, waiting, pageId)
        set(toast)
        scope.launch {
            combine(shown, undo) { now, undoing -> if (now === toast) undoing == null else null }
                .distinctUntilChanged()
                // Over once another message, or none, shows: the last null cancels what was counting.
                .transformWhile { counting ->
                    emit(counting)
                    counting != null
                }
                .collectLatest { counting ->
                    if (counting != true) return@collectLatest
                    delay(if (toast.leftOnDevice) LEFT_ON_DEVICE_DURATION else TOAST_DURATION)
                    end(toast)
                }
        }
        return toast
    }

    /** The message `id` goes, unless a newer one took its place: the one that went, if it did. */
    internal fun dismiss(id: Int): ListToast? {
        val going = toast?.takeIf { it.id == id } ?: return null
        set(null)
        return going
    }

    private fun set(toast: ListToast?) {
        this.toast = toast
        shown.value = toast
    }

    private companion object {
        const val TOAST_DURATION = 4_000L
        const val LEFT_ON_DEVICE_DURATION = 8_000L
    }
}

/**
 * What each parcel page waits for (ParcelDetailView's `working`) and what came of it, by the page's id: a page's change
 * holds only that page's bell, refresh, switch and delete, and only the page that asked hears why it failed (its
 * `errorMessage`), or leaves once it was saved. Each page's answer to the delivery email's offer stands here too (its
 * `emailOffer`), saved apart from its changes.
 *
 * The source holds it for the launch, as long as the changes run, in the app's scope: a page drawn again as the window
 * is made again (a rotation, a fold) still waits for its change and hears how it went, as the iPhone's `@State` lasts
 * through a rotation. Kept with the window, it would come back as a copy the change, once done, never reaches. A page
 * that goes forgets what it asked for ([forget]), as the iPhone's page goes with its state: the change goes on, and the
 * page opened again starts afresh.
 */
@Stable
class PageWork {
    /** The change each page waits for, each its own: one its page forgot comes to nothing once done. */
    private val runs = mutableStateMapOf<UUID, Any>()
    private val askings = mutableStateMapOf<UUID, CarrierAsking>()
    private val failures = mutableStateMapOf<UUID, String>()
    private val leaves = mutableStateMapOf<UUID, List<UUID>>()
    private val offers = mutableStateMapOf<UUID, EmailOfferPhase>()
    private val offerNews = mutableStateMapOf<UUID, EmailOfferPhase>()
    private val additions = mutableStateMapOf<UUID, UUID>()
    private val duplicates = mutableStateMapOf<UUID, UUID>()
    private val spent = mutableStateMapOf<UUID, Unit>()
    private val choices = mutableStateMapOf<UUID, SeveralChoice>()
    private val together = mutableStateMapOf<UUID, Unit>()
    private val beginnings = mutableStateMapOf<UUID, UUID>()
    private val heldAll = mutableStateMapOf<UUID, Unit>()
    private val exports = mutableStateMapOf<UUID, File>()
    private val emailChoices = mutableStateMapOf<UUID, EmailChoice>()
    private val emailFailures = mutableStateMapOf<UUID, Unit>()

    /** Whether the page with `pageId` waits for a change it asked for. */
    fun working(pageId: UUID): Boolean = pageId in runs

    /** The carrier the page with `pageId` asks since its reader said that one delivers the parcel, while it does. */
    fun asking(pageId: UUID): CarrierAsking? = askings[pageId]

    /**
     * What went wrong with an action of a card, or of the list, until its alert closes (`actionError`): a window made
     * again under the alert, or before the action failed, says it all the same.
     */
    var cardFailure: String? by mutableStateOf(null)

    /** Why the last change the page with `pageId` asked for failed, until its alert closes ([dismiss]). */
    fun failure(pageId: UUID): String? = failures[pageId]

    fun dismiss(pageId: UUID) {
        failures -= pageId
        duplicates -= pageId
        spent -= pageId
    }

    /**
     * The pages whose change was saved and which leave for it, each with the list's cards as they stood when it was
     * asked for: the window that shows them by then takes them ([left]).
     */
    val leaving: Map<UUID, List<UUID>> get() = leaves

    fun left(pageId: UUID) {
        leaves -= pageId
    }

    /**
     * The page's `run`: `work` in `scope` while the page with `pageId` waits, and nothing while it waits for another.
     * Once done, unless the page forgot it: why it failed, in `message`'s words, or the page's leaving, where it leaves
     * once saved (`cards`).
     */
    fun run(pageId: UUID, scope: CoroutineScope, message: (Throwable) -> String, cards: List<UUID>? = null, work: suspend () -> Unit) {
        if (pageId in runs) return
        val run = Any()
        runs[pageId] = run
        failures -= pageId
        scope.launch {
            val failure = try {
                work()
                null
            } catch (error: CancellationException) {
                end(pageId, run)
                throw error
            } catch (error: Exception) {
                message(error)
            }
            if (!end(pageId, run)) return@launch
            if (failure != null) {
                failures[pageId] = failure
            } else if (cards != null) {
                leaves[pageId] = cards
            }
        }
    }

    /** [run] for the carrier the page's reader said delivers the parcel, which the page names meanwhile ([asking]). */
    fun ask(pageId: UUID, asking: CarrierAsking, scope: CoroutineScope, message: (Throwable) -> String, work: suspend () -> Unit) {
        if (pageId in runs) return
        askings[pageId] = asking
        run(pageId, scope, message, work = work)
    }

    /**
     * The account's export the page with `pageId` asked for (AccountView's `exportURL`), once written, until the page
     * has handed it to the share sheet ([shared]).
     */
    fun exported(pageId: UUID): File? = exports[pageId]

    /** Keeps `file` for the page with `pageId` from its change [run] writing it, unless the page forgot that change. */
    fun export(pageId: UUID, file: File) {
        if (pageId in runs) exports[pageId] = file
    }

    fun shared(pageId: UUID) {
        exports -= pageId
    }

    /** The parcel the Add sheet with `id` added, once saved, until it has gone ([forget]). */
    fun added(id: UUID): UUID? = additions[id]

    /** The parcel that has the number the Add sheet with `id` tried to add, with why it failed (`duplicateParcelID`). */
    fun duplicate(id: UUID): UUID? = duplicates[id]

    /** Whether the Add sheet with `id` failed as this network's lookups without an account are spent for today. */
    fun lookupsSpent(id: UUID): Boolean = id in spent

    /**
     * Add's `save()` for the sheet with `id`: `work` adds the parcel in `scope` while the sheet waits, as [run] does.
     * Once saved, the parcel it added ([added]); once failed, why, the parcel that has the number already where that is
     * why ([duplicate]), and whether the day's lookups without an account ran out ([lookupsSpent]).
     */
    fun add(id: UUID, scope: CoroutineScope, message: (Throwable) -> String, work: suspend () -> UUID) {
        if (working(id)) return
        duplicates -= id
        spent -= id
        run(
            id, scope,
            message = { error ->
                if (error is DeliveryApiError.DuplicateTracking && working(id)) duplicates[id] = error.parcelId
                if (error is DeviceLookupsSpent && working(id)) spent[id] = Unit
                message(error)
            },
        ) {
            val parcelId = work()
            if (working(id)) additions[id] = parcelId
        }
    }

    /**
     * What came of the several numbers the Add sheet with `id` was given: those it added, and those a parcel in Peek
     * turned out to hold already.
     */
    fun several(id: UUID): SeveralChoice = choices[id] ?: SeveralChoice()

    /** Whether the Add sheet with `id` adds several numbers, one after the other. */
    fun addingTogether(id: UUID): Boolean = id in together

    /** Whether the numbers the Add sheet with `id` tried last were all followed already. */
    fun allHeld(id: UUID): Boolean = id in heldAll

    /** The first parcel of several the Add sheet with `id` added before a later one failed. */
    fun beganWith(id: UUID): UUID? = beginnings[id]

    /** Another text fills the Add sheet with `id`: nothing came of its numbers yet. */
    fun startSeveral(id: UUID) {
        choices -= id
        heldAll -= id
    }

    /** The Add sheet with `id` stays for the numbers past those it added: what it added is where it began ([beganWith]). */
    fun goOn(id: UUID) {
        additions.remove(id)?.let { beginnings[id] = it }
    }

    /**
     * Add's `addTogether()` for the sheet with `id`: [add] adds each of [numbers] in `scope` while the sheet waits, and
     * hears whether none was added yet. One followed already is passed over; where one fails, those added say so and the
     * others stay picked ([several]), the one refused for last. `message` words why, with the number that failed. Once
     * [done], the sheet leaves for the first of those added ([added]), or stays where all of them were followed already
     * ([allHeld]).
     */
    fun addTogether(
        id: UUID,
        numbers: List<NumberInText>,
        scope: CoroutineScope,
        message: (Throwable, NumberInText?) -> String,
        done: () -> Unit,
        add: suspend (NumberInText, first: Boolean) -> UUID,
    ) {
        if (working(id)) return
        duplicates -= id
        spent -= id
        heldAll -= id
        together[id] = Unit
        var trying: NumberInText? = null
        run(
            id, scope,
            message = { error ->
                if (error is DeviceLookupsSpent && working(id)) spent[id] = Unit
                message(error, trying)
            },
        ) {
            var first: UUID? = null
            try {
                for (number in numbers) {
                    trying = number
                    try {
                        val parcelId = add(number, first == null)
                        first = first ?: parcelId
                        if (working(id)) choices[id] = several(id).adding(number.normalized)
                    } catch (_: DeliveryApiError.DuplicateTracking) {
                        if (working(id)) choices[id] = several(id).holding(setOf(number.normalized))
                    }
                }
            } catch (error: Exception) {
                if (first != null && working(id)) beginnings[id] = first
                val refused = trying?.takeIf { (error as? DeliveryApiError)?.refusesNumber == true }
                if (refused != null && working(id)) choices[id] = several(id).refusing(refused.normalized)
                throw error
            } finally {
                together -= id
            }
            done()
            if (!working(id)) return@run
            if (first != null) additions[id] = first else heldAll[id] = Unit
        }
    }

    /** Where the answer to the delivery email's offer on the page with `pageId` stands (its `emailOffer`). */
    fun emailOffer(pageId: UUID): EmailOfferPhase = offers[pageId] ?: EmailOfferPhase.Open

    /**
     * The answer just saved on the page with `pageId`, accepted or failed, until the page has said so ([heard]): the
     * page shown by then, made again or not, gives the tap and tells TalkBack.
     */
    fun emailOfferNews(pageId: UUID): EmailOfferPhase? = offerNews[pageId]

    fun heard(pageId: UUID) {
        offerNews -= pageId
    }

    /**
     * `answerEmailOffer(_:)` on the page with `pageId`: saves the answer in `scope` (`save`, which says whether the email
     * is on once saved), one at a time, saying it saves meanwhile. Once saved the offer says the email is on where it was
     * turned on and is, and goes back to open otherwise, which leaves the offer once the account has chosen; once failed
     * it says so, for another try. Nothing once the page forgot it.
     */
    fun answerEmailOffer(pageId: UUID, accepted: Boolean, scope: CoroutineScope, save: suspend () -> Boolean) {
        if (offers[pageId] is EmailOfferPhase.Saving) return
        val saving = EmailOfferPhase.Saving(accepted)
        offers[pageId] = saving
        scope.launch {
            val phase = try {
                if (save() && accepted) EmailOfferPhase.Accepted else EmailOfferPhase.Open
            } catch (error: CancellationException) {
                if (offers[pageId] === saving) offers[pageId] = EmailOfferPhase.Open
                throw error
            } catch (_: Exception) {
                EmailOfferPhase.Failed
            }
            if (offers[pageId] !== saving) return@launch
            offers[pageId] = phase
            if (phase != EmailOfferPhase.Open) offerNews[pageId] = phase
        }
    }

    /**
     * The position the delivery email's switch on the page with `pageId` was flipped to, until the server has answered
     * (`emailChoice`).
     */
    fun emailChoice(pageId: UUID): Boolean? = emailChoices[pageId]?.enabled

    /** The last flip of that switch failed (`emailFailed`), until the next one or [emailFailureSeen]. */
    fun emailFailed(pageId: UUID): Boolean = pageId in emailFailures

    fun emailFailureSeen(pageId: UUID) {
        emailFailures -= pageId
    }

    /**
     * Delivery updates' `setEmail(_:)` on the page with `pageId`: `save` in `scope`, one at a time, the switch held at
     * `enabled` meanwhile ([emailChoice]) and, once failed, [emailFailed], then `failed`. Nothing reaches the page once
     * it forgot the flip.
     */
    fun chooseEmail(pageId: UUID, enabled: Boolean, scope: CoroutineScope, failed: () -> Unit, save: suspend () -> Unit) {
        if (pageId in emailChoices) return
        val choice = EmailChoice(enabled)
        emailChoices[pageId] = choice
        emailFailures -= pageId
        scope.launch {
            val ok = try {
                save()
                true
            } catch (error: CancellationException) {
                if (emailChoices[pageId] === choice) emailChoices -= pageId
                throw error
            } catch (_: Exception) {
                false
            }
            if (emailChoices[pageId] !== choice) return@launch
            if (!ok) {
                emailFailures[pageId] = Unit
                failed()
            }
            emailChoices -= pageId
        }
    }

    /** The page with `pageId` has gone: it waits for nothing more, and hears nothing of what it asked for. */
    fun forget(pageId: UUID) {
        runs -= pageId
        askings -= pageId
        failures -= pageId
        leaves -= pageId
        offers -= pageId
        offerNews -= pageId
        additions -= pageId
        duplicates -= pageId
        choices -= pageId
        beginnings -= pageId
        heldAll -= pageId
        exports -= pageId
        emailChoices -= pageId
        emailFailures -= pageId
    }

    /** A flip of the delivery email's switch, each its own: one its page forgot comes to nothing once answered. */
    private class EmailChoice(val enabled: Boolean)

    /** The change `run` of the page with `pageId` is over: whether the page still waited for it. */
    private fun end(pageId: UUID, run: Any): Boolean {
        if (runs[pageId] !== run) return false
        runs -= pageId
        askings -= pageId
        return true
    }
}

/**
 * What reaches a window's deliveries from outside the list: a parcel a link asked for (`.onOpenURL`'s
 * `parcel/<uuid>`), which the list shows and then takes. Each window has its own ([of]), as each iPhone scene follows
 * its own links, so the window the link came to opens it. The tabs bring the deliveries forward while one waits.
 * A friend a link asked for (`friend/<uuid>`) waits here too, for the window's root to take ([friend]), and Add with
 * the text a link gave (`add?tracking=<text>`, or a link to a number on the site, `/track#<number>`), for the
 * deliveries ([add]). The tabs bring the deliveries forward for what another app shared too, while it waits
 * ([sharedDraftWaits]), for them to take ([consumeSharedDrafts]).
 */
class DeliveriesInbox(
    parcel: UUID? = null,
    private val parcelLink: (String) -> Boolean = { false },
    private val sharedDrafts: () -> List<SharedParcelDraft> = { emptyList() },
    friend: UUID? = null,
    private val invitationLink: (String) -> Boolean = { false },
    private val opened: () -> Unit = {},
    notifiedFriend: UUID? = null,
    notifiedLink: String? = null,
    private val notificationOpened: (PushKind) -> Unit = {},
    add: AddLink? = null,
    private val repeated: (String) -> Boolean = { false },
    private val shortcutUsed: (String) -> Unit = {},
    private val sharedDraftWaiting: () -> Boolean = { false },
    private val functionOpened: (String) -> Unit = {},
    private val trackLink: (String) -> String? = { null },
    private val widgetOpened: (String) -> Unit = {},
    notifiedShopFound: String? = null,
) {
    private val parcelState = MutableStateFlow(parcel)
    private val addState = MutableStateFlow(add)
    private val friendState = MutableStateFlow(friend)
    private val notifiedFriendState = MutableStateFlow(notifiedFriend)
    private val notifiedLinkState = MutableStateFlow(notifiedLink)
    private val notifiedShopFoundState = MutableStateFlow(notifiedShopFound)
    private val linkAddedState = MutableStateFlow<LinkAdded?>(null)
    private val listState = MutableStateFlow(false)
    private val askedState = MutableStateFlow(false)

    /**
     * Whether a parcel, the list, Add or a shop's list was just asked for ([parcel], [list], [add],
     * [notifiedShopFound]), until the window's root has put away a parcel's link open over the tabs.
     */
    val asked: StateFlow<Boolean> = askedState.asStateFlow()

    /** The window's root has made way for what was asked for. */
    fun consumeAsked() {
        askedState.value = false
    }

    /** The parcel waiting to be shown. */
    val parcel: StateFlow<UUID?> = parcelState.asStateFlow()

    /** A link asked for the parcel. */
    fun open(parcelId: UUID) {
        parcelState.value = parcelId
        askedState.value = true
    }

    /** A link, or the shortcut on the app's icon, asked for Add. */
    private fun open(add: AddLink) {
        addState.value = add
        askedState.value = true
    }

    /** The list has shown the parcel. */
    fun consume(parcelId: UUID) {
        parcelState.compareAndSet(parcelId, null)
    }

    /** Whether the list widget asked for the list ([NativeRoute.Parcels]), until the deliveries have shown it. */
    val list: StateFlow<Boolean> = listState.asStateFlow()

    /** The deliveries have shown the list. */
    fun consumeList() {
        listState.value = false
    }

    /** The friend a link asked to reveal, which the window's root reveals while someone is signed in, and then takes. */
    val friend: StateFlow<UUID?> = friendState.asStateFlow()

    /** The window's root has taken the friend. */
    fun consumeFriend(friendId: UUID) {
        friendState.compareAndSet(friendId, null)
    }

    /**
     * AppDelegate's `pendingFriendID`: the friend whose notification was opened, which the window's root reveals once
     * someone is signed in, and then takes.
     */
    val notifiedFriend: StateFlow<UUID?> = notifiedFriendState.asStateFlow()

    /** `consumePendingFriendID()`. */
    fun consumeNotifiedFriend(friendId: UUID) {
        notifiedFriendState.compareAndSet(friendId, null)
    }

    /**
     * AppDelegate's `pendingLinkID`: the link of a parcel followed without an account whose notification was opened,
     * which the window's root opens once the session is read, and then takes.
     */
    val notifiedLink: StateFlow<String?> = notifiedLinkState.asStateFlow()

    /** `consumePendingLinkID()`. */
    fun consumeNotifiedLink(linkId: String) {
        notifiedLinkState.compareAndSet(linkId, null)
    }

    /**
     * The site whose notification of packages a read added while the app was closed was opened, whose list the
     * reads on opening show over the deliveries ([com.plhery.peekdeliverytracker.ui.settings.ShopOpeningReads]), and
     * then take. The tabs bring the deliveries forward while it waits.
     */
    val notifiedShopFound: StateFlow<String?> = notifiedShopFoundState.asStateFlow()

    fun consumeNotifiedShopFound(site: String) {
        notifiedShopFoundState.compareAndSet(site, null)
    }

    /**
     * `handleURL`'s `.add(trackingInput:)`: Add, filled with the text a link gave, which the deliveries open (or fill,
     * when Add is up already) and then take. The tabs bring the deliveries forward while one waits. A window that shows
     * no list (nobody signed in, or an invitation over everything) lets it go, as the iPhone's has no list to hear it.
     * A link to a number on the site comes the same way ([AddLink.trackLink]).
     */
    val add: StateFlow<AddLink?> = addState.asStateFlow()

    /** The deliveries have opened Add with the link's text, or the window had no list to open it on. */
    fun consume(add: AddLink) {
        addState.compareAndSet(add, null)
    }

    /** A parcel kept or followed from its link, which the list receives as one just added (`Arrival.added`). */
    val linkAdded: StateFlow<LinkAdded?> = linkAddedState.asStateFlow()

    /** The link's sheet has closed on a parcel it added: `parcelId`, when the service said which. */
    fun added(parcelId: UUID?) {
        linkAddedState.value = LinkAdded(parcelId)
    }

    /** The list has received the parcel the link added. */
    fun consume(added: LinkAdded) {
        linkAddedState.compareAndSet(added, null)
    }

    /**
     * `.onOpenURL` (A-L02, A-L14), in `open(_:)`'s order: a parcel's link first, which [parcelLink] opens in its sheet,
     * then `peekdeliverytracker://parcel/<uuid>`, which opens the parcel on the deliveries, then
     * `peekdeliverytracker://friend/<uuid>`, the friend to reveal ([friend]), then `peekdeliverytracker://add`, Add with
     * the link's text ([add]), then a link to a number on the site, `/track#<number>`, Add with the number [trackLink]
     * reads, and last a friend's invitation, which [invitationLink] shows over everything. The app's parcel and
     * invitation links come by ParcelLinkActivity, which keeps them out of the window's intent; one sent to the window
     * itself comes here. Each is counted ([opened], `deep-link-open`), whatever it leads to, as the iPhone's analytics
     * hear every `.onOpenURL`, but for the widget's, counted as `widget-open` ([widgetOpened], [WidgetCounting]). Each is noted as the address seen last ([repeated], `LinkDeliveries.isRepeat`), and the
     * same again within a second isn't followed again where RootView's `open(_:)` would drop it: a parcel's link, a
     * friend, a link to a number, an invitation. The list's own routes, `parcel/<uuid>`, `parcels` and `add`, which
     * ParcelListView's `handleURL` follows unguarded, open again. One of the shortcuts on the app's icon opens one of
     * those, and is reported used ([shortcutUsed], [LauncherShortcuts]). A page an app function gave an assistant is
     * counted by its function ([functionOpened], [AppFunctionLinks]). A notification the app posted, opened, comes
     * before them all ([AppNotifications.payload], which reads the app's own alone).
     */
    fun follow(intent: Intent?) {
        AppNotifications.payload(intent)?.let {
            notificationTapped(it)
            return
        }
        if (intent?.action != Intent.ACTION_VIEW) return
        val url = intent.dataString ?: return
        // A tap on the widget counts as its own, by its spot ([WidgetCounting]).
        WidgetCounting.spot(url)?.let(widgetOpened) ?: opened()
        val shortcut = LauncherShortcuts.shortcut(intent)
        shortcut?.let(shortcutUsed)
        AppFunctionLinks.function(intent)?.let(functionOpened)
        val repeat = repeated(url)
        when (val route = NativeRoute(url)) {
            is NativeRoute.Parcel -> open(route.id)
            NativeRoute.Parcels -> {
                listState.value = true
                askedState.value = true
            }
            is NativeRoute.Add -> open(AddLink(route.trackingInput, shortcut = shortcut == LauncherShortcuts.ADD))
            else -> if (!repeat && !parcelLink(url)) {
                val number = trackLink(url)
                when {
                    route is NativeRoute.Friend -> friendState.value = route.id
                    number != null -> open(AddLink(number, trackLink = number.isNotEmpty()))
                    else -> invitationLink(url)
                }
            }
        }
    }

    /**
     * `userNotificationCenter(_:didReceive:)` (C-W15): the route of the notification opened (`NativeRoute
     * (remoteNotification:)`), held until it is taken, as it is when the window starts with it: a parcel opens on the
     * deliveries as a link's does ([parcel], `openParcel`), a friend waits to be revealed ([notifiedFriend]) and a link
     * to be opened ([notifiedLink]). Each tap is counted here, by what the notification was about, before it is
     * followed, the one that starts the app included ([notificationOpened]); one that names no kind isn't counted.
     */
    private fun notificationTapped(payload: Map<String, String>) {
        PushKind(remoteNotification = payload)?.let(notificationOpened)
        val route = NativeRoute(remoteNotification = payload) ?: return
        when (route) {
            is NativeRoute.Parcel -> open(route.id)
            is NativeRoute.Friend -> notifiedFriendState.value = route.id
            is NativeRoute.Link -> notifiedLinkState.value = route.id
            is NativeRoute.ShopFound -> {
                notifiedShopFoundState.value = route.site
                askedState.value = true
            }
            is NativeRoute.Add, NativeRoute.Parcels -> Unit
        }
    }

    /** `ShareInbox.consume()`: what another app shared with this one through the share card, for Add, once ([sharedDrafts]). */
    fun consumeSharedDrafts(): List<SharedParcelDraft> = sharedDrafts()

    /** `ShareInbox.isPending()`: whether what another app shared waits for [consumeSharedDrafts], left where it is. */
    fun sharedDraftWaits(): Boolean = sharedDraftWaiting()

    companion object {
        private const val SAVED = "deliveries.inbox"
        private const val PARCEL = "parcel"
        private const val FRIEND = "friend"
        private const val NOTIFIED_FRIEND = "notifiedFriend"
        private const val NOTIFIED_LINK = "notifiedLink"
        private const val NOTIFIED_SHOP_FOUND = "notifiedShopFound"
        private const val ADD = "add"
        private const val ADD_SHORTCUT = "addShortcut"
        private const val ADD_TRACK_LINK = "addTrackLink"

        /**
         * The window's inbox, after its `super.onCreate`: it follows the link that started the window, and each link
         * that comes to it after, a parcel's link through [parcelLink], once each, as the iPhone hears a link once.
         * Made again, the window finds the parcel (or the friend) still waiting, and doesn't follow the link that
         * started it again once its list has shown it. Nor does a window that Recents starts again with the link that
         * began its task, after the process or the phone restarted: the system keeps that link as the task's own and
         * hands it over again (`FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY`). The window's intent forgets the link once it has
         * been read, and with it any owner key it carried. What another app shared comes from [sharedDrafts], which
         * takes it away, and [sharedDraftWaiting] says whether it waits. Each link followed is counted once ([opened]), and not again as the window is made again.
         * A notification opened is followed the same way, the window's own or one that comes after, its push's data
         * forgotten once read, and counted once by its kind ([notificationOpened]). Add's text waits as the parcel does. A link
         * the app had just followed, in this window or another, is not followed again ([repeated]). A shortcut on the
         * app's icon that opened the window is reported used once ([shortcutUsed]), and a page an app function gave
         * counted once ([functionOpened]). A link to a number on the site is read by [trackLink], which gives Add's
         * text, null for any other address.
         */
        fun of(
            activity: ComponentActivity,
            sharedDrafts: () -> List<SharedParcelDraft> = { emptyList() },
            sharedDraftWaiting: () -> Boolean = { false },
            parcelLink: (String) -> Boolean = { false },
            invitationLink: (String) -> Boolean = { false },
            opened: () -> Unit = {},
            notificationOpened: (PushKind) -> Unit = {},
            repeated: (String) -> Boolean = { false },
            shortcutUsed: (String) -> Unit = {},
            functionOpened: (String) -> Unit = {},
            trackLink: (String) -> String? = { null },
            widgetOpened: (String) -> Unit = {},
        ): DeliveriesInbox {
            val registry = activity.savedStateRegistry
            val saved = registry.consumeRestoredStateForKey(SAVED)
            val inbox = DeliveriesInbox(
                saved?.getString(PARCEL)?.let(UUID::fromString), parcelLink, sharedDrafts, saved?.getString(FRIEND)?.let(UUID::fromString),
                invitationLink, opened, saved?.getString(NOTIFIED_FRIEND)?.let(UUID::fromString), saved?.getString(NOTIFIED_LINK),
                notificationOpened,
                saved?.getString(ADD)?.let { AddLink(it, saved.getBoolean(ADD_SHORTCUT), saved.getBoolean(ADD_TRACK_LINK)) },
                repeated, shortcutUsed, sharedDraftWaiting, functionOpened, trackLink, widgetOpened,
                saved?.getString(NOTIFIED_SHOP_FOUND),
            )
            registry.registerSavedStateProvider(SAVED) {
                Bundle().apply {
                    putString(PARCEL, inbox.parcel.value?.toString())
                    putString(FRIEND, inbox.friend.value?.toString())
                    putString(NOTIFIED_FRIEND, inbox.notifiedFriend.value?.toString())
                    putString(NOTIFIED_LINK, inbox.notifiedLink.value)
                    putString(NOTIFIED_SHOP_FOUND, inbox.notifiedShopFound.value)
                    putString(ADD, inbox.add.value?.trackingInput)
                    putBoolean(ADD_SHORTCUT, inbox.add.value?.shortcut == true)
                    putBoolean(ADD_TRACK_LINK, inbox.add.value?.trackLink == true)
                }
            }
            val intent = activity.intent
            if (saved == null && intent != null && intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY == 0) inbox.follow(intent)
            if (intent?.data != null) activity.intent = Intent(intent).setData(null)
            if (AppNotifications.payload(intent) != null) activity.intent = Intent(intent).setAction(Intent.ACTION_MAIN).replaceExtras(Bundle())
            activity.addOnNewIntentListener { inbox.follow(it) }
            return inbox
        }
    }
}

/** One parcel a link added, told to the list once ([DeliveriesInbox.added]); a new one for each, even of the same parcel. */
class LinkAdded(val parcelId: UUID?)

/**
 * Add with the text of one `peekdeliverytracker://add` link, opened once ([DeliveriesInbox.add]); a new one for each,
 * even with the same text, as each link makes the iPhone a new `SharedParcelDraft`. The "Add a parcel" shortcut on the
 * app's icon ([shortcut]) brings no text. A link to a number on the site,
 * `/track#<number>`, opens Add as an add link does; one that names a number ([trackLink]) is counted shown there and
 * added once Add saves, and one that names none opens Add empty and counts nothing, as the iPhone's `TrackLinkAdd`.
 */
class AddLink(val trackingInput: String, val shortcut: Boolean = false, val trackLink: Boolean = false)
