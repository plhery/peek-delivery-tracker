import Combine
import Foundation

extension Parcel {
    /// A parcel read through a link, as the card and the journal draw it. A hidden number stays empty.
    init(shared package: PublicPackage) {
        let data = package.carrierData
        self.init(
            id: package.id,
            trackingNumber: package.trackingNumber ?? "",
            label: package.label,
            carrier: package.carrier,
            createdAt: package.createdAt,
            expectedDelivery: package.expectedDelivery,
            expectedDeliveryPassed: package.expectedDeliveryPassed,
            pickupDeadline: package.pickupDeadline,
            deliveryRequest: package.deliveryRequest,
            pickupHours: package.pickupHours,
            waitingScan: package.waitingScan,
            returnScan: package.returnScan,
            latestNotice: package.latestNotice,
            needsDetail: package.needsDetail,
            returnReasonScan: package.returnReasonScan,
            sentBack: package.sentBack,
            roundToPickupPoint: package.roundToPickupPoint,
            deliveryRoundEndsAt: package.deliveryRoundEndsAt,
            deliveryRoundOverAt: package.deliveryRoundOverAt,
            peekAi: package.peekAi,
            lastStatusText: package.lastStatusText,
            lastSyncedAt: package.lastSyncedAt,
            checkedAt: package.checkedAt,
            checkingSince: package.checkingSince,
            checkingReason: package.checkingReason,
            checkingQueued: package.checkingQueued,
            syncStatus: package.syncStatus,
            syncError: package.syncError,
            trackingURL: package.trackingURL,
            dpdPostcode: package.dpdPostcode,
            carrierData: CarrierData(
                activeTrackingCarrier: data.activeTrackingCarrier,
                activeTrackingNumber: data.activeTrackingNumber,
                deliveryCarrier: data.deliveryCarrier,
                deliveryTrackingNumber: data.deliveryTrackingNumber,
                deliveryAnnounced: data.deliveryAnnounced,
                deliveryUnlisted: data.deliveryUnlisted,
                canonicalTrackingNumber: data.canonicalTrackingNumber,
                originalCarrier: data.originalCarrier,
                originalTrackingNumber: data.originalTrackingNumber,
                trackingProvider: data.trackingProvider,
                carrierAnswered: data.carrierAnswered,
                autoChangedFrom: data.autoChangedFrom,
                autoChangedTo: data.autoChangedTo,
                autoChangedAt: data.autoChangedAt,
                senderName: data.senderName,
                swissPostReady: data.swissPostReady,
                expectedDeliveryFrom: data.expectedDeliveryFrom,
                pickupPoint: data.pickupPoint,
                dimensionsText: data.dimensionsText,
                weightKg: data.weightKg,
                importCharges: data.importCharges,
                destinationCountry: data.destinationCountry,
                routing: data.likelyCarrier.map { CarrierDataRouting(likelyCarrier: $0) },
                returnHeld: data.returnHeld,
                returnFollowedUntil: data.returnFollowedUntil,
                unconfirmedDeliveryUntil: data.unconfirmedDeliveryUntil
            ),
            archivedAt: package.archivedAt,
            notificationsMuted: package.notificationsMuted,
            trackingEvents: package.trackingEvents,
            plannedEvents: package.plannedEvents,
            writtenAheadBy: package.writtenAheadBy,
            writtenAheadEvents: package.writtenAheadEvents,
            checksStoppedAt: package.checksStoppedAt,
            carrierOutage: package.carrierOutage,
            carrierRefusal: package.carrierRefusal,
            pickupPostcodeAsked: package.pickupPostcodeAsked,
            destinationPlace: package.destinationPlace,
            newsAt: package.newsAt
        )
        shop = package.shop
    }

    /// The parcel behind a link this iPhone follows, with the delivery postcode the link asks its owner for
    /// (`link.inputNeeded`, never a viewer's): another carrier holds the parcel, or its own can't find it without one.
    /// Otherwise with the carrier its number points to that may have it and can't be asked without the postcode, or
    /// shows it only with the last 4 digits of a phone (`link.inputSuggested`, the owner's too). The owner's also carries
    /// the postcode the parcel was given, whether its carrier refused it or could not check it (`link.postcode`), the
    /// phone digits its carrier refused (`link.refusedPhoneDigits`), a tracking service's ask for a postcode
    /// (`link.providerInputNeeded`), and the carriers its owner may say deliver a parcel none was found for
    /// (`link.carrierQuestion`). The parcel's page asks for them as an account's does, and
    /// `DeviceParcels.changeCarrier` gives them. The owner's names, as an account's does, who the parcel is for and, once
    /// delivered, who took it and where it was addressed to.
    init(shared package: PublicPackage, link: ParcelLink) {
        self.init(shared: package)
        // The copy this iPhone keeps marks no check: one under way as it was read is long over when it is next shown.
        checkingSince = nil
        checkingReason = nil
        checkingQueued = nil
        guard link.role == .owner else { return }
        carrierData?.receiverName = package.carrierData.receiverName
        carrierData?.receiverAddress = package.carrierData.receiverAddress
        carrierData?.signedBy = package.carrierData.signedBy
        carrierData?.signedByRecipient = package.carrierData.signedByRecipient
        if let given = link.postcode, let postcode = given.postcode.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty {
            dpdPostcode = postcode
            if let country = given.country?.nonEmpty {
                carrierData?.postcodeCountry = PostcodeCountry(postcode: postcode, country: country)
            }
            if given.verified == false { carrierData?.dpdPostcodeVerified = false }
        }
        var routing = carrierData?.routing ?? CarrierDataRouting()
        routing.carrierQuestion = link.carrierQuestion
        var asks = link.carrierQuestion != nil
        if link.postcode?.refused == true, dpdPostcode != nil {
            routing.postcodeRefused = CarrierPostcodeRefused(carrier: carrier)
            asks = true
        }
        if let digits = link.refusedPhoneDigits?.nonEmpty {
            phoneDigits = digits
            routing.phoneDigitsRefused = CarrierPhoneDigitsRefused(carrier: carrier)
            asks = true
        }
        if let asked = link.providerInputNeeded {
            let field: ProviderInputNeededField = switch asked.field { case .dpdPostcode: .dpdPostcode }
            routing.providerInputNeeded = ProviderInputNeeded(provider: asked.provider, field: field,
                                                              refusedPostcode: asked.refusedPostcode?.nonEmpty)
            asks = true
        }
        if let asked = link.inputNeeded {
            let field: CarrierInputNeededField = switch asked.field { case .dpdPostcode: .dpdPostcode }
            routing.inputNeeded = CarrierInputNeeded(carrier: asked.carrier, field: field)
        } else if let suggested = link.inputSuggested {
            let field: CarrierInputSuggestedField = switch suggested.field {
            case .dpdPostcode: .dpdPostcode
            case .phoneDigits: .phoneDigits
            }
            routing.inputSuggested = CarrierInputSuggested(carrier: suggested.carrier, field: field)
        } else if !asks {
            return
        }
        carrierData?.routing = routing
    }

    /// Why the page of a parcel followed without an account asks its owner for a delivery postcode, as the website
    /// counts it (`parcel-link-postcode-shown`, its `PostcodeAskReason`): the carrier that needs one, its own (`own`) or
    /// another (`other`), the one its number points to (`suggested`), a tracking service's ask (`provider`), or another
    /// for the one its carrier refused (`refused`) or could not check (`unverified`). Nil when it asks for none.
    var postcodeAsk: String? {
        if let needed = inputNeededPrompt { return needed.carrier == carrier ? "own" : "other" }
        // Under "Do you know who delivers it?", the postcode is asked for once that carrier is tapped.
        if let suggested = inputSuggestedPrompt { return carrierAsk == nil && suggested.field == .dpdPostcode ? "suggested" : nil }
        guard !isArchived else { return nil }
        if carrierData?.routing?.providerInputNeeded?.field == .dpdPostcode { return "provider" }
        if refusedPostcode != nil { return "refused" }
        if carrierData?.dpdPostcodeVerified == false, dpdPostcode?.nonEmpty != nil { return "unverified" }
        return nil
    }

    /// The postcode a change of this parcel, followed without an account, gives its link (`POST …/postcode`) rather than
    /// moving it, with why the link asked for it (`postcodeAsk`'s words): the one it asks for, or its suggested carrier
    /// may have it with, given alone for that carrier; another for its own carrier, which refused or could not check the
    /// one it has; the one a tracking service asks for, in the carrier's field or its own (`providerPostcode`). Nil for
    /// any other change, which moves the link.
    func linkPostcodeAnswer(carrier: CarrierID, trackingURL: String?, deliveryAddress: DeliveryAddress? = nil, dpdPostcode: String?,
                            phoneDigits: String?, providerPostcode: String?) -> (postcode: String, ask: String)? {
        let given = { (value: String?) in value?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty }
        guard given(trackingURL) == nil, deliveryAddress == nil, given(phoneDigits) == nil else { return nil }
        let provider = carrier == self.carrier && carrierData?.routing?.providerInputNeeded?.field == .dpdPostcode
        guard let postcode = given(dpdPostcode) ?? (provider ? given(providerPostcode) : nil) else { return nil }
        if let needed = inputNeeded, needed.carrier == carrier, needed.field == .dpdPostcode {
            return (postcode, needed.carrier == self.carrier ? "own" : "other")
        }
        if let suggested = inputSuggestedPrompt, suggested.carrier == carrier, suggested.field == .dpdPostcode {
            return (postcode, "suggested")
        }
        guard carrier == self.carrier else { return nil }
        if provider { return (postcode, "provider") }
        if carrierData?.routing?.postcodeRefused?.carrier == carrier { return (postcode, "refused") }
        if carrierData?.dpdPostcodeVerified == false { return (postcode, "unverified") }
        return nil
    }
}

extension ParcelNumberHint {
    /// How a hidden tracking number reads: "••• 0899".
    var masked: String { "\(head) ••• \(tail)".trimmingCharacters(in: .whitespaces) }

    /// What a link shows of a number it hides, by the service's rule: its last quarter, four
    /// characters at most, and nothing of its start.
    init(hiding trackingNumber: String) {
        let tail = min(4, trackingNumber.count / 4)
        self.init(head: "", tail: String(trackingNumber.suffix(tail)))
    }
}

/// How a link shows a gift. A link that is no gift shows none of these.
enum ParcelLinkGift: Equatable, Sendable {
    /// On its way to someone who is not its sender: the sender, the contents and where it comes
    /// from stay a surprise.
    case wrapped
    /// Delivered: the note, who it is from and what is inside come out.
    case opened
    /// Its sender's own view: the usual parcel, marked as a gift.
    case own

    init?(link: ParcelLink, stage: TrackingStage?) {
        guard link.gift == true else { return nil }
        if link.role == .owner { self = .own } else { self = stage == .delivered ? .opened : .wrapped }
    }
}

extension PublicParcelResponse {
    var gift: ParcelLinkGift? { ParcelLinkGift(link: link, stage: Parcel(shared: package).currentStage) }

    /// A gift on its way whose sender shows its note and who it is from early: those words, never what is inside.
    var earlyGiftWords: GiftWords? {
        guard gift == .wrapped, let words = link.giftWords, words.early == true else { return nil }
        return GiftWords(name: nil, note: words.note?.nonEmpty, from: words.from?.nonEmpty, early: true)
    }

    /// The parcel as the link shows it. A gift on its way tells its hidden beginning once, and nothing of the steps its
    /// carrier planned or wrote ahead, nor the line in its history that says other sites show them.
    var shownParcel: Parcel {
        var parcel = Parcel(shared: package)
        guard gift == .wrapped else { return parcel }
        parcel.trackingEvents = parcel.trackingEvents.collapsingGiftRows()
        parcel.plannedEvents = nil
        parcel.writtenAheadBy = nil
        parcel.writtenAheadEvents = nil
        parcel.checksStoppedAt = nil
        parcel.peekAi = nil
        return parcel
    }
}

extension TrackingEvent {
    /// What the service writes in place of a scan's own words while a gift hides where it comes from.
    static let giftOriginDescription = "Left the sender"
}

extension Array where Element == TrackingEvent {
    /// A gift's journey with its hidden beginning told once: the service blurs every scan made
    /// where the parcel comes from, and scans that follow one another then read the same. The
    /// newest of each run stays.
    func collapsingGiftRows() -> [TrackingEvent] {
        let journey = enumerated().sorted { first, second in
            let a = DateParser.date(first.element.occurredAt) ?? .distantPast
            let b = DateParser.date(second.element.occurredAt) ?? .distantPast
            return a == b ? first.offset < second.offset : a < b
        }.map(\.element)
        var dropped = Set<UUID>()
        for (event, next) in zip(journey, journey.dropFirst())
        where event.description == TrackingEvent.giftOriginDescription && next.description == TrackingEvent.giftOriginDescription
            && (event.location ?? "") == (next.location ?? "") {
            dropped.insert(event.id)
        }
        return filter { !dropped.contains($0.id) }
    }
}

/// How keeping a shared parcel ended.
enum ParcelLinkClaim: Equatable, Sendable {
    /// The parcel is in the account now.
    case added(UUID?)
    /// The account already follows this parcel.
    case already(UUID?)
    /// The account holds as many parcels as it may.
    case full
    case unavailable

    /// Nil when the answer says nothing about this link.
    init?(response: ClaimParcelsResponse, linkID: String) {
        guard let result = response.results.first(where: { $0.id == linkID }) else { return nil }
        switch result.outcome {
        case .kept: self = .added(result.packageID)
        case .already: self = .already(result.packageID)
        case .quota: self = .full
        case .unavailable: self = .unavailable
        }
    }
}

/// The link's owner stopped sharing it.
struct ParcelLinkStopped: Error, Equatable {}

/// Why a link could not be read just now. The link itself may be fine.
enum ParcelLinkFailure: Equatable, Sendable {
    case rateLimited, offline, service

    /// Nil for a read that was cancelled.
    init?(_ error: Error) {
        if error.isCancellation { return nil }
        if error.isUnanswered {
            self = .offline
        } else if case DeliveryAPIError.rateLimited = error {
            self = .rateLimited
        } else {
            self = .service
        }
    }

    var messageKey: String {
        switch self {
        case .rateLimited: "error.rateLimited"
        case .offline: "error.connection"
        case .service: "native.error.serviceFailed"
        }
    }
}

/// The parcel link on screen. Anyone may look at it; a signed-in person keeps the parcel with
/// one tap, and anyone else may follow it on this iPhone. A link opened before signing in is
/// remembered on this device for up to seven days, without the owner key a handed-over link carries.
@MainActor
final class ParcelLinkStore: ObservableObject {
    enum Phase: Equatable {
        case loading
        case shown(PublicParcelResponse)
        /// Forgotten or unknown: the link never says which.
        case unavailable
        /// Its owner stopped sharing it.
        case stopped
        case failed(ParcelLinkFailure)
    }

    /// What the deliveries list does once the sheet has closed.
    enum Arrival: Equatable {
        case added(UUID?)
        case open(UUID)
    }

    /// Reads a link, with its owner key when the site handed the parcel over.
    typealias Reader = @MainActor (_ linkID: String, _ key: String?) async throws -> PublicParcelResponse?

    @Published private(set) var route: ParcelLinkRoute? {
        didSet { if route == nil { forgetCheck() } }
    }
    @Published private(set) var presentationID = UUID()
    @Published private(set) var phase = Phase.loading
    /// A later read failed; the parcel read before stays on screen.
    @Published private(set) var refreshFailure: ParcelLinkFailure?
    /// An answer the sheet shows instead of closing: already followed, or no room.
    @Published private(set) var claim: ParcelLinkClaim?
    @Published private(set) var arrival: Arrival?
    /// The parcel is being kept, in the account or on this iPhone: the sheet stays until it is.
    @Published var adding = false
    /// An answer says a check is queued or under way, as opening a link nobody read for a while queues one, and the
    /// sheet still reads quickly for it (`followCheck`): the parcel it shows may be about to change, so the sheet asks
    /// nothing about it until the check lands or those reads end.
    @Published private(set) var catchingUp = false
    /// What the parcel shows while the check opening its link queued runs (the read's `checking_since`, `ParcelChecks`):
    /// its words shimmer, the card says it is still at it from 10 s, and that the carrier didn't answer. Counted as the
    /// account's parcels count theirs, on the link's screen.
    @Published private(set) var check: ParcelCheck?

    private let defaults: UserDefaults
    private let read: Reader?
    private let now: () -> Date
    private let storageKey = "sdt.pendingParcelLink.v1"
    private var queuedArrival: Arrival?
    private var generation = 0
    /// The quick reads for a check on its way are over for this presentation.
    private var followed = false
    private let onScreen = CurrentValueSubject<Bool, Never>(true)
    private var checks: ParcelChecks
    private let checkClock: ParcelCheckClock
    private var checkTickTask: Task<Void, Never>?
    private struct Pending: Codable {
        let id: String
        let name: String?
        var shop: String? = nil
        var note: String? = nil
        var from: String? = nil
        let receivedAt: Date
    }

    /// A build without a server never reads a link: every link is unavailable there. `checks` and `checkClock` count and
    /// time the check opening a link queued, which a test gives.
    init(defaults: UserDefaults = .standard, configuration: AppConfiguration = .current,
         now: @escaping () -> Date = Date.init, read: Reader? = nil,
         checks: ParcelChecks? = nil, checkClock: ParcelCheckClock = ParcelCheckClock()) {
        self.defaults = defaults
        self.now = now
        self.checks = checks ?? ParcelChecks { DeliveryAnalytics.shared.action($0, reason: $1?.rawValue) }
        self.checkClock = checkClock
        if let read {
            self.read = read
        } else if configuration.mode == .api {
            self.read = { linkID, key in try await DeliveryAPIClient.publicParcel(linkID: linkID, key: key, configuration: configuration) }
        } else {
            self.read = nil
        }
    }

    func open(_ link: ParcelLinkRoute) {
        generation += 1
        route = link
        presentationID = UUID()
        phase = .loading
        refreshFailure = nil
        claim = nil
        catchingUp = false
        followed = false
        forgetCheck()
    }

    /// Reads the link, again when asked to refresh.
    func load() async {
        guard let route else { return }
        guard let read else { gone(); return }
        generation += 1
        let current = generation
        do {
            let response = try await read(route.id, route.key)
            guard current == generation, !Task.isCancelled else { return }
            refreshFailure = nil
            if let response {
                var next = route
                // A key the link does not answer to as its owner's is no key.
                if response.link.role != .owner { next.key = nil }
                if response.gift != .wrapped, let words = response.link.giftWords {
                    next = ParcelLinkRoute(id: route.id, name: words.name, shop: words.shop.flatMap(ParcelLinkWords.cleanShop),
                                           note: words.note, from: words.from, key: next.key)
                }
                if next != route { self.route = next }
                phase = .shown(response)
                catchingUp = response.checkQueued == true && !followed
                scheduleCheckTick(checks.observe([Parcel(shared: response.package)], now: checkClock.now()))
            } else { gone() }
        } catch is ParcelLinkStopped {
            guard current == generation, !Task.isCancelled else { return }
            gone(.stopped)
        } catch {
            guard current == generation, !Task.isCancelled, let failure = ParcelLinkFailure(error) else { return }
            if case .shown = phase { refreshFailure = failure } else { phase = .failed(failure) }
        }
    }

    /// Reads the link again while its parcel waits for a check: until the first one lands, and while an answer says one
    /// is queued or under way (`checkQueued`, as opening the link queues one when the parcel is due). After 1 s, then
    /// ever more slowly up to 10 s, for about three minutes, as the web page does: the check's result shows as it lands
    /// rather than at the next pull. With the app away from the screen (`setOnScreen`) nothing is read until it is back,
    /// then at once. A link opened again or gone, or the service asking for a pause, ends it, and with it `catchingUp`.
    func followCheck(sleep: @MainActor (Duration) async throws -> Void = { try await Task.sleep(for: $0) }) async {
        let presentation = presentationID
        defer {
            if presentationID == presentation {
                followed = true
                catchingUp = false
            }
        }
        var wait = Self.checkReadFirst
        var waited = Duration.zero
        while waited < Self.checkReadFor, presentationID == presentation, route != nil, refreshFailure != .rateLimited,
              case .shown(let response) = phase, Self.awaitsCheck(response) {
            do { try await sleep(wait) } catch { return }
            await untilOnScreen()
            guard !Task.isCancelled, presentationID == presentation else { return }
            waited += wait
            wait = min(wait * 1.5, Self.checkReadMax)
            await load()
        }
    }

    /// Whether the app is on screen, even when it is not in front, as while iOS asks something over it.
    func setOnScreen(_ shown: Bool) {
        if onScreen.value != shown { onScreen.send(shown) }
    }

    /// Returns once the app is on screen, or its task was cancelled.
    private func untilOnScreen() async {
        for await shown in onScreen.values where shown { return }
    }

    /// Sets the parcel's mark from `checks`, and waits for its next moment (`ParcelChecks.tick`).
    private func scheduleCheckTick(_ next: Date?) {
        let shown = checks.states.values.first
        if check != shown { check = shown }
        checkTickTask?.cancel()
        checkTickTask = next.map { moment in
            let clock = checkClock
            return Task { [weak self] in
                guard (try? await clock.sleep(moment)) != nil, !Task.isCancelled, let self else { return }
                self.checkTickTask = nil
                self.scheduleCheckTick(self.checks.tick(now: clock.now()))
            }
        }
    }

    /// A link opened again, closed or gone shows no check, and counts nothing more of one.
    private func forgetCheck() {
        checkTickTask?.cancel()
        checkTickTask = nil
        checks.forget()
        if check != nil { check = nil }
    }

    static let checkReadFirst = Duration.seconds(1)
    static let checkReadMax = Duration.seconds(10)
    static let checkReadFor = Duration.seconds(ParcelChecks.queuedFor)

    /// The parcel's first check has not landed yet, or the service says a check is on its way.
    static func awaitsCheck(_ response: PublicParcelResponse) -> Bool {
        response.checkQueued == true || response.package.syncStatus == .pending || response.package.syncStatus == .syncing
    }

    /// Keeps the link across sign-in, which happens over the sheet: should the app be relaunched on the way, `resume`
    /// opens it again once someone is signed in.
    func rememberForSignIn() {
        guard let route else { return }
        let pending = Pending(id: route.id, name: route.name, shop: route.shop, note: route.note, from: route.from, receivedAt: now())
        if let data = try? JSONEncoder().encode(pending) { defaults.set(data, forKey: storageKey) }
    }

    /// Opens the remembered link again, once someone is signed in.
    func resume() {
        guard route == nil, let link = remembered else { return }
        open(link)
    }

    /// The link kept for after sign-in, while it is still fresh.
    var remembered: ParcelLinkRoute? {
        guard let data = defaults.data(forKey: storageKey) else { return nil }
        guard let pending = try? JSONDecoder().decode(Pending.self, from: data), ParcelLinkRoute.validID(pending.id),
              now().timeIntervalSince(pending.receivedAt) >= 0, now().timeIntervalSince(pending.receivedAt) < 604_800 else {
            defaults.removeObject(forKey: storageKey)
            return nil
        }
        return ParcelLinkRoute(id: pending.id, name: pending.name, shop: pending.shop, note: pending.note, from: pending.from)
    }

    /// Acts on how keeping the parcel ended. An added parcel closes the sheet, and the list shows it.
    func resolve(_ claim: ParcelLinkClaim) {
        switch claim {
        case .added(let id):
            forget()
            queuedArrival = .added(id)
            route = nil
        case .already:
            forget()
            self.claim = claim
        case .full:
            self.claim = claim
        case .unavailable:
            gone()
        }
    }

    /// Closes the sheet and has the list open the parcel the account already follows.
    func openExisting(_ parcelID: UUID) {
        queuedArrival = .open(parcelID)
        route = nil
    }

    /// The person closed the sheet.
    func close() {
        forget()
        generation += 1
        route = nil
    }

    /// What was asked for from outside, such as a notification's parcel, shows in front: the sheet closes, unless its
    /// parcel is being kept.
    func makeWay() {
        if route != nil, !adding { close() }
    }

    /// The sheet has left the screen, so the list may take over.
    func dismissed() {
        guard let queuedArrival else { return }
        self.queuedArrival = nil
        arrival = queuedArrival
    }

    func consumeArrival() { arrival = nil }

    private func gone(_ reason: Phase = .unavailable) {
        forget()
        forgetCheck()
        phase = reason
        refreshFailure = nil
        claim = nil
    }

    /// A remembered link is dropped once this link is settled; another link's stays.
    private func forget() {
        guard let route, remembered?.id == route.id else { return }
        defaults.removeObject(forKey: storageKey)
    }

    #if DEBUG
    /// Set by `debugPreview`: the sheet shows what a signed-in person sees.
    var previewsSignedIn = false
    #endif
}

#if DEBUG
extension ParcelLinkStore {
    /// Opens the link sheet at launch without a server, to look at it in the simulator:
    /// `-sdt.debug.parcelLink fixture` (the contract fixture: a viewer, number hidden),
    /// `delivered` (the fixture once it has arrived: no route, so its box opens),
    /// `route` (a demo parcel with a route, which may be kept), `gift` (the gift fixture, on its
    /// way), `giftDelivered` (the same gift, delivered, with the words its link carried),
    /// `giftHandover` (the gift on its way, handed to Swiss Post),
    /// `handover` (a parcel AliExpress handed to Swiss Post, on its way from Shenzhen to Zürich), `handoverPlain` (the same
    /// parcel, its scans without a place), `stopped` or `gone`.
    /// `-sdt.debug.parcelLink.signedIn YES` shows it as a signed-in person sees it.
    /// `-sdt.debug.parcelLink.checking YES` has opening it queue a check its carrier never answers.
    /// `-sdt.debug.importCharges` gives the parcel import charges (see `ImportChargesPreview`), and
    /// `-sdt.debug.deliveryRequest` a wrong address (see `DeliveryRequestPreview`).
    static func debugPreview(defaults: UserDefaults = .standard) -> ParcelLinkStore? {
        guard let variant = defaults.string(forKey: "sdt.debug.parcelLink") else { return nil }
        struct Fixtures: Decodable {
            let publicParcel: PublicParcelResponse
            let publicGiftParcel: PublicParcelResponse
        }
        let fixtures = Bundle.main.url(forResource: "ContractFixtures", withExtension: "json")
            .flatMap { try? Data(contentsOf: $0) }
            .flatMap { try? JSONDecoder.deliveryTracker.decode(Fixtures.self, from: $0) }
        var response = variant.hasPrefix("gift") ? fixtures?.publicGiftParcel : fixtures?.publicParcel
        var words = ParcelLinkWords()
        if variant.hasPrefix("gift"), let package = response?.package {
            // The link carries its words from the start; they show only once the gift is there.
            words = ParcelLinkWords(name: "trail running shoes", note: "Happy birthday, Alex! I hope these keep up with you on the trails.", from: "Sam")
            let now = Date()
            if variant == "giftDelivered" {
                response?.link.numberShown = true
                response?.link.canKeep = true
                response?.package.trackingNumber = "TESTPARCEL123789"
                response?.package.numberHint = nil
                response?.package.trackingEvents.insert(TrackingEvent(
                    id: UUID(), packageID: package.id, stage: .delivered, description: "Delivered",
                    location: "Zürich, CH", occurredAt: DateParser.isoString(now.addingTimeInterval(-180))), at: 0)
            } else {
                response?.package.expectedDelivery = ParcelOrganizer.dayKey(now) + " 13:00–17:00"
            }
            if variant == "giftHandover" {
                response?.package.carrierData.originalCarrier = package.carrier
                response?.package.carrierData.activeTrackingCarrier = .swissPost
            }
            response?.package.lastSyncedAt = DateParser.isoString(now.addingTimeInterval(-120))
        }
        if variant == "delivered", let package = response?.package {
            let now = Date()
            response?.package.trackingEvents.insert(TrackingEvent(
                id: UUID(), packageID: package.id, stage: .delivered, description: "Delivered",
                occurredAt: DateParser.isoString(now.addingTimeInterval(-180))), at: 0)
            response?.package.lastSyncedAt = DateParser.isoString(now.addingTimeInterval(-120))
        }
        if variant == "route", let parcel = DemoRepository().list().first(where: { $0.isActive && $0.trackingEvents.contains { $0.place != nil } }) {
            response?.link.numberShown = true
            response?.link.canKeep = true
            response?.package = PublicPackage(
                id: parcel.id, trackingNumber: parcel.trackingNumber, label: "", carrier: parcel.carrier, createdAt: parcel.createdAt,
                expectedDelivery: parcel.expectedDelivery, lastStatusText: parcel.lastStatusText, lastSyncedAt: parcel.lastSyncedAt,
                syncStatus: parcel.syncStatus,
                carrierData: PublicPackageCarrierData(senderName: parcel.carrierData?.senderName, destinationCountry: parcel.carrierData?.destinationCountry),
                notificationsMuted: false, trackingEvents: parcel.trackingEvents
            )
        }
        if variant.hasPrefix("handover"), let package = response?.package {
            let now = Date()
            let stops = [("Shenzhen", "CN", 22.54, 114.06), ("Hong Kong", "HK", 22.32, 114.17), ("Leipzig", "DE", 51.34, 12.37), ("Zürich", "CH", 47.37, 8.54)]
            response?.link.numberShown = true
            response?.package.trackingNumber = "LP00123456789012"
            response?.package.numberHint = nil
            response?.package.carrier = .aliexpress
            response?.package.carrierData = PublicPackageCarrierData(
                activeTrackingCarrier: .swissPost, activeTrackingNumber: "RB123456789CN", originalCarrier: .aliexpress, originalTrackingNumber: "LP00123456789012")
            response?.package.trackingEvents = stops.enumerated().reversed().map { index, stop in
                TrackingEvent(id: UUID(), packageID: package.id, stage: index == 0 ? .accepted : .inTransit, description: "Scan", location: stop.0,
                              occurredAt: DateParser.isoString(now.addingTimeInterval(-Double(stops.count - index) * 43_200)),
                              place: variant == "handover" ? EventPlace(latitude: stop.2, longitude: stop.3, precision: .city, country: stop.1, name: stop.0) : nil)
            }
            response?.package.lastSyncedAt = DateParser.isoString(now.addingTimeInterval(-120))
        }
        if let charges = ImportChargesPreview.charges {
            response?.package.carrier = ImportChargesPreview.carrier
            response?.package.carrierData.importCharges = charges
        }
        if let scan = response?.package.trackingEvents.first?.id, let request = DeliveryRequestPreview.request(scan: scan) {
            response?.package.deliveryRequest = request
        }
        // `-sdt.debug.parcelLink.checking YES`: opening the link queued a check its carrier never answers. The words
        // shimmer, the card says it is still at it from 10 s, and that the carrier didn't answer from 45 s.
        if defaults.bool(forKey: "sdt.debug.parcelLink.checking") {
            response?.package.checkingSince = DateParser.isoString(Date())
            response?.checkQueued = true
        }
        let shown = variant == "gone" ? nil : response
        let store = ParcelLinkStore(defaults: defaults, read: { _, _ in
            if variant == "stopped" { throw ParcelLinkStopped() }
            return shown
        })
        store.previewsSignedIn = defaults.bool(forKey: "sdt.debug.parcelLink.signedIn")
        store.open(ParcelLinkRoute(id: shown?.link.id ?? "22222222222A", name: words.name, note: words.note, from: words.from))
        return store
    }
}

/// Gives a parcel Poste Italiane's import charges at launch, to look at them in the simulator:
/// `-sdt.debug.importCharges unpaid` (with a lower online price), `closed` (the online window
/// closed) or `paid`, or, with `page`, La Poste's and its page to pay them. In the demo (`-sdt.native.experience.v1 demo`) the page of its first parcel
/// on its way opens with them; a link opened with `-sdt.debug.parcelLink` carries them.
enum ImportChargesPreview {
    static var carrier: CarrierID { charges?.paymentURL == nil ? CarrierID(rawValue: "poste-italiane") : .laPoste }

    static var charges: ImportCharges? {
        var charges = ImportCharges(currency: "EUR", customs: 23.41, carrierFee: 11, carrierFeeOnline: 8.09)
        switch UserDefaults.standard.string(forKey: "sdt.debug.importCharges") {
        case "unpaid": break
        case "closed": charges.carrierFeeOnline = nil; charges.statusCode = "FINESTRA_PAGAMENTO_CHIUSA"
        case "paid": charges.paid = true; charges.statusCode = "PAGATO"
        case "page": charges.carrierFeeOnline = nil; charges.paymentURL = "https://www.laposte.fr/"
        default: return nil
        }
        return charges
    }

    /// The demo's parcels, the first in transit carried by Poste Italiane with the charges.
    static func charging(_ parcels: [Parcel]) -> [Parcel] {
        guard let charges, let index = parcels.firstIndex(where: { $0.currentStage == .inTransit }) ?? parcels.firstIndex(where: \.isActive)
        else { return parcels }
        var parcels = parcels
        parcels[index].carrier = carrier
        var data = parcels[index].carrierData ?? CarrierData()
        data.importCharges = charges
        parcels[index].carrierData = data
        return parcels
    }

    /// The demo parcel whose page opens.
    static func parcel(in parcels: [Parcel]) -> Parcel? {
        charges == nil ? nil : parcels.first { $0.carrierData?.importCharges != nil }
    }
}

/// Has a parcel's carrier wait for the right address at launch, to look at it in the simulator:
/// `-sdt.debug.deliveryRequest recipient` (who can correct it on the carrier's page), `today` (until the end of the day),
/// `sender` or `contact`. In the demo the page of its first parcel on its way opens with it; a link opened with
/// `-sdt.debug.parcelLink` carries it.
enum DeliveryRequestPreview {
    static func request(scan: UUID) -> DeliveryRequest? {
        let page = "https://www.laposte.fr/"
        switch UserDefaults.standard.string(forKey: "sdt.debug.deliveryRequest") {
        case "recipient": return DeliveryRequest(kind: .address, scan: scan, who: .recipient, carrier: .laPoste, url: page)
        case "today":
            let midnight = Calendar.current.startOfDay(for: Date()).addingTimeInterval(86_399)
            return DeliveryRequest(kind: .address, scan: scan, who: .recipient, carrier: .laPoste, url: page, until: DateParser.isoString(midnight))
        case "sender": return DeliveryRequest(kind: .address, scan: scan, who: .sender, carrier: .laPoste)
        case "contact": return DeliveryRequest(kind: .address, scan: scan, who: .contact, carrier: .laPoste)
        default: return nil
        }
    }

    static func asking(_ parcels: [Parcel]) -> [Parcel] {
        guard let index = parcels.firstIndex(where: { $0.currentStage == .inTransit }) ?? parcels.firstIndex(where: \.isActive),
              let scan = parcels[index].currentEvent?.id, let request = request(scan: scan) else { return parcels }
        var parcels = parcels
        parcels[index].deliveryRequest = request
        return parcels
    }

    /// The demo parcel whose page opens.
    static func parcel(in parcels: [Parcel]) -> Parcel? { parcels.first { $0.deliveryRequest != nil } }
}
#endif
