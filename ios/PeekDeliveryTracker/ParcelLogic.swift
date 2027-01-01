import Foundation
import SwiftUI

enum ParcelTone: Sendable {
    case normal, warning, complete

    var color: Color {
        switch self {
        case .normal: Brand.accent
        case .warning: Brand.warning
        case .complete: ExperimentalPalette.delivered
        }
    }
}

/// A carrier's pickup point: the first line names it, any further lines give its address.
struct PickupPoint: Equatable, Sendable {
    let name: String
    let address: String?

    init?(_ text: String?) {
        let lines = (text ?? "").components(separatedBy: .newlines)
            .map { $0.trimmingCharacters(in: .whitespaces) }
            .filter { !$0.isEmpty }
        guard let first = lines.first else { return nil }
        name = first
        address = lines.count > 1 ? lines.dropFirst().joined(separator: ", ") : nil
    }

    /// Name and address on one line, for a maps search or the clipboard.
    var query: String { [name, address].compactMap { $0 }.joined(separator: ", ") }

    /// Directions when the carrier gives an address; a search when it only
    /// names the place, so the person can check which one it is.
    var mapsURL: URL? {
        let allowed = CharacterSet.urlQueryAllowed.subtracting(CharacterSet(charactersIn: "&=+?#"))
        guard let value = query.addingPercentEncoding(withAllowedCharacters: allowed) else { return nil }
        return URL(string: "https://maps.apple.com/?\(address == nil ? "q" : "daddr")=\(value)")
    }
}

struct StageMetadata: Sendable {
    let symbol: String
    let tone: ParcelTone
    let progress: Int
}

extension TrackingStage {
    static let core: [TrackingStage] = [
        .pending, .registered, .accepted, .inTransit, .outForDelivery, .delivered,
    ]

    var metadata: StageMetadata {
        switch self {
        case .pending: StageMetadata(symbol: "magnifyingglass", tone: .normal, progress: 0)
        case .registered: StageMetadata(symbol: "doc.text", tone: .normal, progress: 1)
        case .accepted: StageMetadata(symbol: "shippingbox", tone: .normal, progress: 2)
        case .inTransit: StageMetadata(symbol: "truck.box", tone: .normal, progress: 3)
        case .customs: StageMetadata(symbol: "building.columns", tone: .warning, progress: 3)
        case .exception: StageMetadata(symbol: "exclamationmark.circle", tone: .warning, progress: 3)
        case .outForDelivery: StageMetadata(symbol: "bicycle", tone: .normal, progress: 4)
        case .failedAttempt: StageMetadata(symbol: "exclamationmark.triangle", tone: .warning, progress: 4)
        case .readyForPickup: StageMetadata(symbol: "storefront", tone: .warning, progress: 4)
        case .delivered: StageMetadata(symbol: "checkmark.circle.fill", tone: .complete, progress: 5)
        case .returned: StageMetadata(symbol: "arrow.uturn.backward.circle", tone: .warning, progress: 5)
        }
    }

    var eventOrder: Int {
        switch self {
        case .pending: 0
        case .registered: 1
        case .accepted: 2
        case .inTransit: 3
        case .customs: 4
        case .exception: 5
        case .outForDelivery: 6
        case .failedAttempt: 7
        case .readyForPickup: 8
        case .delivered: 9
        case .returned: 10
        }
    }

    var localizationKey: String { "stage.\(rawValue)" }
    var isFinal: Bool { self == .delivered || self == .returned }
}

extension Parcel {
    /// The carrier an automatic correction replaced, for 12 hours. A parcel filed
    /// without a carrier only found one: nothing was swapped.
    func automaticallyChangedFrom(at now: Date = Date()) -> CarrierID? {
        guard let from = carrierData?.autoChangedFrom, from != carrier,
              from != .unknown, from != .internationalPost,
              carrierData?.autoChangedTo == carrier,
              let at = carrierData?.autoChangedAt.flatMap(DateParser.date),
              now >= at, now.timeIntervalSince(at) < 12 * 60 * 60 else { return nil }
        return from
    }

    /// A carrier that knows the number but needs this input before it can track the parcel.
    var inputNeeded: CarrierInputNeeded? { carrierData?.routing?.inputNeeded }

    /// Recognition found another carrier that needs the delivery postcode, or the parcel's own
    /// carrier needs it to find the parcel, which other sources track meanwhile, while it is
    /// still on its way. With nothing tracking it, the sync error asks instead.
    var inputNeededPrompt: CarrierInputNeeded? {
        guard let inputNeeded, inputNeeded.field == .dpdPostcode, isActive,
              inputNeeded.carrier != carrier
                || (dpdPostcode?.nonEmpty == nil && syncError != "carrier:input_required") else { return nil }
        return inputNeeded
    }

    /// The stored postcode the parcel's own carrier refused on its last answer (PostNL finding no
    /// parcel with it), which its owner is asked to check.
    var refusedPostcode: String? {
        guard carrierData?.routing?.postcodeRefused?.carrier == carrier else { return nil }
        return dpdPostcode?.nonEmpty
    }

    /// The phone digits the parcel's own carrier refused on its last answer (J&T Express Mexico and China), which its owner
    /// is asked to check. Digits changed since are asked with at the next check: the refusal was of the old ones.
    var refusedPhoneDigits: String? {
        guard carrierData?.routing?.phoneDigitsRefused?.carrier == carrier, lastSyncedAt != nil else { return nil }
        return phoneDigits?.nonEmpty
    }

    /// The postcode a link to the parcel's carrier fills in, where its page reads one: none once the carrier refused it.
    var linkPostcode: String? {
        guard carrierData?.dpdPostcodeVerified != false, refusedPostcode == nil else { return nil }
        return dpdPostcode?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty
    }

    /// The parcel's own postcode a tracking provider was sent and asked for one all the same (17TRACK's request),
    /// which its owner is asked to check; nil once they have changed it, until the next check answers.
    var providerRefusedPostcode: String? {
        let trimmed = { (value: String?) in value?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty }
        guard let refused = trimmed(carrierData?.routing?.providerInputNeeded?.refusedPostcode),
              refused == trimmed(dpdPostcode) else { return nil }
        return refused
    }

    /// Nobody has answered for the number yet, and its shape points to a carrier that needs the delivery postcode before
    /// it can be asked about it, or shows it only with the last 4 digits of a phone (J&T China's JT numbers). As the
    /// web's `inputSuggested` on the parcel's page.
    var inputSuggestedPrompt: CarrierInputSuggested? {
        guard inputNeededPrompt == nil, let suggested = carrierData?.routing?.inputSuggested,
              carrier == .unknown, !isArchived, currentEvent == nil else { return nil }
        return suggested
    }

    /// Whether the parcel's carrier shows more with the delivery postcode it was saved without. An account's own
    /// postcode is given at the next check, so this asks those who gave none, once the parcel has been checked.
    /// `postcodeGiven` is true for a parcel followed without an account whose lookup had a postcode: the service
    /// never shows it through the link, so the parcel itself has none.
    func showsMoreWithPostcode(_ catalog: CarrierCatalog, postcodeGiven: Bool = false) -> Bool {
        guard !postcodeGiven, inputNeededPrompt == nil, inputSuggestedPrompt == nil, dpdPostcode?.nonEmpty == nil, isActive,
              lastSyncedAt != nil else { return false }
        return catalog.requirements(for: carrier, trackingNumber: trackingNumber)
            .contains { $0.field == .dpdPostcode && $0.showsMore == true }
    }

    /// Whether the parcel's page asks for the delivery postcode, with which its carrier names the place where the parcel
    /// waits (DHL). The service says so while the place is unknown and it can ask for it. As the web's `waitsForPickupPostcode`.
    func asksPickupPostcode(_ catalog: CarrierCatalog) -> Bool {
        pickupPostcodeAsked == true && dpdPostcode?.nonEmpty == nil
            && catalog.pickupPostcodeField(for: carrier, trackingNumber: trackingNumber) != nil
    }

    /// Whether `carrier` asked for the delivery postcode to show the parcel, or refused the one it was given.
    func wasAskedPostcode(by carrier: CarrierID) -> Bool {
        (inputNeeded?.carrier == carrier && inputNeeded?.field == .dpdPostcode)
            || (carrier == self.carrier && (syncError == "carrier:input_required" || syncError == "carrier:invalid_input"))
    }

    /// Whether the parcel's carrier shows its own scans only with the last 4 digits of a phone it was saved without
    /// (J&T Express Mexico and China), once the parcel has been checked, unless the sync error already asks for them or
    /// the postcode is asked for instead. As the web's `phoneDigitsShowsMore`. `knowsInputs` is false for a parcel
    /// followed without an account unless this iPhone noted that its lookup went without digits: the service shows no
    /// lookup's digits through its link. `postcodeGiven` is as for `showsMoreWithPostcode`.
    func showsMoreWithPhoneDigits(_ catalog: CarrierCatalog, knowsInputs: Bool = true, postcodeGiven: Bool = false) -> Bool {
        guard knowsInputs, inputNeededPrompt == nil, inputSuggestedPrompt == nil,
              !showsMoreWithPostcode(catalog, postcodeGiven: postcodeGiven),
              phoneDigits?.nonEmpty == nil, isActive, lastSyncedAt != nil, syncError != "carrier:input_required" else { return false }
        return catalog.requirements(for: carrier, trackingNumber: trackingNumber).contains { $0.field == .phoneDigits }
    }

    /// Whether the parcel's carrier shows it only with the house number of the delivery address, which its link lacks
    /// (trans-o-flex), once the parcel has been checked and while it is on its way. As the web's `houseNumberAsked`. A
    /// parcel followed without an account (`linked`) never shows its link: it is asked for only when the check was.
    func asksHouseNumber(_ catalog: CarrierCatalog, linked: Bool = false) -> Bool {
        guard isActive, lastSyncedAt != nil, !linked || syncError == "carrier:input_required" else { return false }
        return catalog.addressForm(for: carrier, trackingNumber: trackingNumber, link: trackingURL)?.given == false
    }

    /// How long a number may go without a carrier before its reader is asked to check it: nine in ten found later are by then.
    static let unfoundWeek: TimeInterval = 7 * 24 * 60 * 60

    /// No carrier was found for the number yet: the carriers its owner may say deliver it, asked under its card as the
    /// web's `question` on the parcel's page. A postcode asked for goes first.
    var carrierAsk: CarrierQuestion? {
        guard inputNeededPrompt == nil, carrierData?.routing?.providerInputNeeded == nil, carrier == .unknown, !isArchived,
              !hasCarrierUpdate else { return nil }
        return carrierData?.routing?.carrierQuestion
    }

    /// Why the question is shown, as it is counted: what it had to offer, `early-` before it while the first check runs.
    func carrierAskReason(_ kind: CarrierQuestionKind) -> String {
        lastSyncedAt == nil ? "early-\(kind.rawValue)" : kind.rawValue
    }

    /// Whether no carrier has been found for the parcel a week after it was added: its reader is asked to check the number.
    func unfoundForAWeek(now: Date = .now) -> Bool {
        guard carrier == .unknown, !hasCarrierUpdate, let created = DateParser.date(createdAt) else { return false }
        return now.timeIntervalSince(created) >= Self.unfoundWeek
    }

    /// Nobody has answered for the number, its format points to no carrier of its own, and it looks like
    /// a shop's order number, an order reference or a shipping container's, one carrier's with a character
    /// missing or one too many, or is shorter than tracking numbers are: its owner is told where the tracking
    /// number is, or that it may be mistyped, and may choose the carrier. So is the owner of a shop's order
    /// number filed under the shop itself, which is a carrier too: AliExpress's. While the first check of a number under
    /// no carrier runs, only the shapes no carrier uses are told: the others fit some carriers' numbers too
    /// (`unansweredParcelShape` in src/peek/lookup/reading.ts).
    var nonTrackingShape: NonTrackingShape? {
        guard inputNeededPrompt == nil, inputSuggestedPrompt == nil, carrierData?.routing?.likelyCarrier == nil,
              carrierData?.routing?.carrierQuestion == nil, carrier == .unknown || carrier == .aliexpress,
              !isArchived, !hasCarrierUpdate, syncError != "carrier:placeholder_number" else { return nil }
        let number = CarrierCatalog.normalize(trackingNumber)
        let shape = lastSyncedAt != nil || carrier != .unknown
            ? CarrierCatalog.unansweredShape(number) : CarrierCatalog.nonTrackingShape(number)
        return carrier == .unknown || shape == .order(shop: carrier.rawValue) ? shape : nil
    }

    /// The parcel's steps, newest first: its scans, and the delivery its owner marked (`markedStep`) above them.
    var sortedEvents: [TrackingEvent] {
        (markedStep.map { [$0] } ?? []) + trackingEvents.sorted(by: Self.eventPrecedes)
    }

    /// The delivery its owner marked (`markedDeliveredAt`), as a delivered step of its own: the newest, as the server
    /// serves the mark only while no scan is newer and none says delivered or returned. It is made from the row each
    /// time and never kept among the scans (`trackingEvents`), so a row without the mark has none, and what reads the
    /// carrier's scans (the map, the time since the last scan, the quiet note, the feedback) never sees it.
    var markedStep: TrackingEvent? {
        guard let markedDeliveredAt, DateParser.date(markedDeliveredAt) != nil else { return nil }
        return TrackingEvent(id: TrackingEvent.markedID(for: id), packageID: id, stage: .delivered, description: "",
                             occurredAt: markedDeliveredAt)
    }

    /// Whether its owner marked it delivered, a mark no scan has overtaken.
    var isMarkedDelivered: Bool { markedStep != nil }

    /// The journal's rows, newest first. A scan of a relay pair (`relayOf`) is
    /// a line under the scan it names, and keeps a row of its own when that
    /// scan is not there.
    var journalEntries: [JournalEntry] {
        let relays = Self.relayLines(in: trackingEvents)
        let folded = Set(relays.values.joined().map(\.id))
        return sortedEvents.filter { !folded.contains($0.id) }
            .map { JournalEntry(event: $0, relays: (relays[$0.id] ?? []).sorted(by: Self.eventPrecedes)) }
    }

    /// The scans of relay pairs the journal shows as a line under another, by the scan they name.
    static func relayLines(in events: [TrackingEvent]) -> [UUID: [TrackingEvent]] {
        let byID = Dictionary(events.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        var relays: [UUID: [TrackingEvent]] = [:]
        for event in events {
            guard let scanID = event.relayOf, scanID != event.id, let scan = byID[scanID], scan.relayOf == nil else { continue }
            relays[scanID, default: []].append(event)
        }
        return relays
    }

    /// The country code of the first place the parcel was scanned, which is where it was posted.
    var stampOrigin: String? {
        sortedEvents.last { $0.place != nil }?.place?.country
    }

    /// The day and month the parcel was delivered, as a postmark shows it: 28.09, whichever calendar the phone is set to.
    var stampDeliveryDate: String? {
        guard isDelivered, let event = currentEvent, let date = event.displayDate else { return nil }
        let parts = Localizer.dateCalendar.dateComponents([.day, .month], from: date)
        return String(format: "%02d.%02d", parts.day ?? 0, parts.month ?? 0)
    }

    /// Whether refreshed parcels bring new tracking: a changed timeline, status
    /// line or delivery date, or a last day to collect or a return, which can come
    /// with no new scan (neither ending is news). A parcel that replaced another
    /// is compared with it.
    static func trackingChanged(from before: [Parcel], to after: [Parcel]) -> Bool {
        let earlier = Dictionary(before.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        return after.contains { parcel in
            guard let previous = earlier[parcel.id] ?? parcel.carrierData?.originalPackageID.flatMap({ earlier[$0] })
            else { return true }
            return parcel.trackingEvents != previous.trackingEvents
                || parcel.lastStatusText != previous.lastStatusText
                || parcel.expectedDelivery != previous.expectedDelivery
                || (parcel.pickupDeadline != nil && parcel.pickupDeadline != previous.pickupDeadline)
                || (parcel.returnScan != nil && parcel.returnScan != previous.returnScan)
        }
    }

    /// Newest first; scans of one instant by delivery progress, then in the order their source
    /// listed them (`tieOrder`, a scan without one after those with one), then by id. Customs and
    /// in transit go by the source's order before their progress: a source that lists a clearance
    /// and the leg after it in one second says which came last (the web's `laterAtOneInstant`).
    static func eventPrecedes(_ lhs: TrackingEvent, _ rhs: TrackingEvent) -> Bool {
        let left = DateParser.date(lhs.occurredAt)?.timeIntervalSince1970 ?? 0
        let right = DateParser.date(rhs.occurredAt)?.timeIntervalSince1970 ?? 0
        if left == right {
            let rank = { (stage: TrackingStage) in (stage == .customs ? TrackingStage.inTransit : stage).eventOrder }
            if rank(lhs.stage) != rank(rhs.stage) { return rank(lhs.stage) > rank(rhs.stage) }
            let (leftTie, rightTie) = (max(lhs.tieOrder ?? -1, -1), max(rhs.tieOrder ?? -1, -1))
            if leftTie != rightTie { return leftTie > rightTie }
            if lhs.stage != rhs.stage { return lhs.stage.eventOrder > rhs.stage.eventOrder }
            return lhs.id.uuidString > rhs.id.uuidString
        }
        return left > right
    }

    /// The step the parcel is at: the delivery its owner marked, else its carrier's latest scan (`currentScan`).
    var currentEvent: TrackingEvent? {
        markedStep ?? currentScan
    }

    /// The carrier's latest scan, whatever its owner marked.
    var currentScan: TrackingEvent? {
        LatestEventCache.shared.latest(of: self)
    }

    /// The row the days without an update count from: the current scan, or the newest its carrier dated after it, such as
    /// a notice that a flight is late (`latestNotice`), which leaves the headline on the scan.
    var latestUpdate: TrackingEvent? {
        guard let current = currentEvent, let latestNotice,
              let notice = trackingEvents.first(where: { $0.id == latestNotice }),
              let told = DateParser.date(notice.occurredAt), let scanned = DateParser.date(current.occurredAt),
              told > scanned else { return currentEvent }
        return notice
    }

    var currentStage: TrackingStage? { currentEvent?.stage }
    /// Where a parcel waiting for collection waits: its page gives the point a card, its status line the name alone.
    var waitingAt: PickupPoint? { currentStage == .readyForPickup ? PickupPoint(carrierData?.pickupPoint) : nil }
    var pickupPlace: String? { waitingAt?.name }
    var hasCarrierUpdate: Bool { currentEvent.map { $0.stage != .pending } ?? false }
    var isUnannounced: Bool { !hasCarrierUpdate && syncStatus == .waiting }
    var isArchived: Bool { archivedAt != nil }
    var isDelivered: Bool { currentStage == .delivered }
    /// New since the parcel was last opened: its latest scan arrived after that. Both are moments the server noted,
    /// or, without an account, moments this device kept from the server.
    var hasNewUpdate: Bool {
        guard let newsAt, let seenAt, let news = DateParser.date(newsAt), let seen = DateParser.date(seenAt) else { return false }
        return news > seen
    }
    /// Whether the parcel's card carries the mark for new updates: Settings can switch it off.
    func showsNewUpdate(marking: Bool) -> Bool { marking && hasNewUpdate }
    var isReturned: Bool { currentStage == .returned }
    var isActive: Bool { !isArchived && !(currentStage?.isFinal ?? false) }

    /// The number the parcel is followed by, and the one it was added under when it was handed over since.
    private var followedNumbers: [ParcelNumber] {
        let delivery = (carrier: activeTrackingCarrier, number: carrierData?.activeTrackingNumber?.nonEmpty ?? trackingNumber, tracksAs: false, merged: false)
        let original = (carrier: carrierData?.originalCarrier ?? carrier, number: carrierData?.originalTrackingNumber?.nonEmpty ?? trackingNumber,
                        tracksAs: false, merged: false)
        return delivery.number == original.number ? [delivery] : [delivery, original]
    }

    /// Distinct numbers, the followed one first, then the named delivering carrier's own, and last the number the
    /// followed carrier tracks the parcel by when it is none of them. That one is `tracksAs`: a reference the carrier's
    /// search resolved to a parcel, or a number typed with more or less than the carrier's own, shown so the reader can
    /// tell which parcel the carrier answered for. A number merged into the parcel as the same parcel comes after
    /// them, as `merged`.
    var trackingNumbers: [ParcelNumber] {
        var numbers = followedNumbers
        let delivery = numbers[0]
        if let named = namedDelivery, let number = named.number { numbers.append((carrier: named.carrier, number: number, tracksAs: false, merged: false)) }
        func listed(_ number: String) -> Bool { numbers.contains { CarrierCatalog.normalize($0.number) == CarrierCatalog.normalize(number) } }
        if let canonical = carrierData?.canonicalTrackingNumber?.nonEmpty, !listed(canonical) {
            numbers.append((carrier: delivery.carrier, number: canonical, tracksAs: true, merged: false))
        }
        if let merged = carrierData?.mergedTrackingNumber?.nonEmpty, !listed(merged) {
            numbers.append((carrier: delivery.carrier, number: merged, tracksAs: false, merged: true))
        }
        return numbers
    }

    /// What a number is called beside it: the carrier's name once there are several, what the carrier tracks the
    /// parcel as for the number it resolved the typed one to, and the other number for one merged in. The carrier's Latin
    /// name stands beside it where the page says another, as the carrier's own site and its staff abroad may know it by
    /// that one alone.
    @MainActor func trackingNumberLabel(_ entry: ParcelNumber, localizer: Localizer) -> String {
        if entry.merged { return localizer.text("detail.mergedNumber") }
        let carrier = CarrierCatalog.shared.info(for: entry.carrier, language: localizer.language)
        if entry.tracksAs { return localizer.text("detail.tracksAs", ["carrier": carrier.displayName]) }
        return Self.numberLabel(of: carrier, several: trackingNumbers.filter { !$0.tracksAs && !$0.merged }.count > 1, localizer: localizer)
    }

    @MainActor static func numberLabel(of carrier: CarrierDefinition, several: Bool, localizer: Localizer) -> String {
        [several ? carrier.displayName : localizer.text("detail.trackingNumber"), carrier.latinName].compactMap(\.self).joined(separator: " · ")
    }

    /// A parcel merged into this one as the same parcel: its line, with Undo, stays a week unless closed first.
    func showsMergedLine(at now: Date = Date()) -> Bool {
        guard let data = carrierData, data.mergedPackageID != nil, data.mergedDismissedAt == nil, !isArchived,
              let at = data.mergedAt.flatMap(DateParser.date) else { return false }
        return now.timeIntervalSince(at) < Self.mergedLineDuration
    }

    static let mergedLineDuration: TimeInterval = 7 * 24 * 60 * 60

    var displayedCarrier: CarrierID { carrierData?.originalCarrier ?? activeTrackingCarrier }

    /// The carrier whose news fills a parcel the reader filed under one that refuses its number. The parcel stays filed
    /// and shown under the reader's carrier, and its page says only this one has news of it (`detail.pickedCarrierSilent`).
    var servedElsewhere: CarrierID? {
        guard let served = carrierData?.routing?.servedElsewhere, served.picked == carrier else { return nil }
        return served.carrier
    }

    /// The carrier the followed one names as delivering, while the parcel is not followed there yet, and the number it
    /// gave: the carrier shown, or the one it was handed to, which can hand it on in turn (DHL eCommerce Spain gives CTT
    /// Express the last mile). Once it is followed there, `trackingSource` says so.
    var namedDelivery: (carrier: CarrierID, number: String?)? {
        guard let carrier = carrierData?.deliveryCarrier, carrier != displayedCarrier, carrier != activeTrackingCarrier,
              CarrierCatalog.shared.definitions[carrier] != nil else { return nil }
        let number = carrierData?.deliveryTrackingNumber?.nonEmpty
        return (carrier, followedNumbers.contains { $0.number == number } ? nil : number)
    }

    /// Who delivers when it isn't the carrier shown: the one the followed carrier names, else the one the parcel was
    /// handed to. One that only sends the parcel off (`sendsAbroad`) is nobody the reader waits for.
    var deliveringCarrier: CarrierID? {
        [namedDelivery?.carrier, activeTrackingCarrier].compactMap { $0 }.first { $0 != displayedCarrier && !sendsAbroad($0) }
    }

    /// A carrier at home in China alone, on a parcel that goes elsewhere: it sends the parcel off, and another delivers it.
    private func sendsAbroad(_ carrier: CarrierID) -> Bool {
        guard let destination = carrierData?.destinationCountry?.nonEmpty, destination != "CN" else { return false }
        return CarrierCatalog.shared.definitions[carrier]?.countries == ["CN"]
    }

    /// The words of the card's line on who delivers (`deliveringCarrier`): announced there and not received yet while the
    /// carrier its carrier names lists the parcel without a scan of its own, else who delivers, as on the web. A parcel
    /// delivered or returned waits for no partner: a carrier that writes its delivered step on a schedule (GZYL) keeps the
    /// flag after delivery only to say so (`scheduledDelivery`).
    var deliveryLineKey: String {
        deliveryOnlyAnnounced && currentStage != .delivered && currentStage != .returned
            ? "parcel.deliveryAnnounced" : "parcel.deliveryCarrier"
    }

    /// The carrier its carrier names as delivering lists the parcel without a scan of its own: announced there, and not
    /// received yet.
    var deliveryOnlyAnnounced: Bool {
        guard carrierData?.deliveryAnnounced == true, let named = namedDelivery?.carrier else { return false }
        return named == deliveringCarrier
    }

    /// What a carrier's page is to the parcel, said beside its link: not ready yet, or an earlier journey. Under its own
    /// number (`own`) a link needs no more words, unless its carrier does not know the number yet (`deliveryUnlisted`):
    /// its page then opens on nothing, or on the carrier's home page (Colis Privé).
    func trackingLinkNote(_ link: ParcelTrackingLink, own: Bool) -> String? {
        switch link.role {
        case .active: nil
        case .waiting: !own || carrierData?.deliveryUnlisted == true ? "detail.sourceWaiting" : nil
        case .history: own ? nil : "detail.sourceHistory"
        }
    }

    var amazonShippingHistoryExpired: Bool {
        carrier == .amazonShipping && syncError == "amazon_shipping_history_expired"
    }

    var activeTrackingCarrier: CarrierID {
        if CarrierCatalog.shared.requiresAmazonAccount(carrier, trackingNumber: trackingNumber) { return .amazonLogistics }
        if let trackingSource { return trackingSource }
        return CarrierCatalog.supportsSwissPostHandoff(trackingNumber) ? .aliexpress : carrier
    }

    /// A number its carrier still did not know two days after it first said so, with nothing else answering for it: Peek
    /// stopped waiting, though it still looks now and then, and its first scan clears this.
    static let numberUnknown = "carrier:number_unknown"
    /// The same for a number its carrier holds but shows no tracking for (`tracking_withheld`), in words of its own.
    static let trackingWithheld = "carrier:tracking_withheld"

    /// Whether Peek stopped waiting for the parcel's carrier to know or show its number.
    var stoppedWaiting: Bool { syncError == Self.numberUnknown || syncError == Self.trackingWithheld }

    /// Whether only the owner can make the number trackable: a placeholder, one its carrier does not issue, or one its
    /// carrier has not known, or shown, for two days.
    var numberToCheck: Bool {
        syncError == "carrier:placeholder_number" || syncError == "carrier:refused_number" || stoppedWaiting
    }

    /// Failures only the owner's details can fix. Any other failure of a parcel with no scans is its carrier's.
    private static let ownerFailures: Set<String> = ["carrier:input_required", "carrier:invalid_input", "carrier:several_parcels"]

    /// The carrier a parcel with no scans waits for while nothing is asked of its owner: its own, which has not listed the
    /// number yet or could not be reached. Nil under no carrier, or a postal service not named yet. As the web's `awaitedCarrier`.
    var awaitedCarrier: CarrierID? {
        guard !hasCarrierUpdate, carrier != .unknown, carrier != .internationalPost,
              CarrierCatalog.shared.tracksAutomatically(activeTrackingCarrier) else { return nil }
        let waits = syncStatus == .waiting ? carrierData?.routing?.providerInputNeeded == nil
            : syncStatus == .error && !numberToCheck && !Self.ownerFailures.contains(syncError ?? "")
        return waits ? carrier : nil
    }

    /// What the parcel's carrier needs from its owner before the parcel can show a first scan (`needsDetail`), which its
    /// status says in place of waiting for the carrier or of a failed update. Nil while a check runs, for a number to
    /// check, and once a scan says more. As the web's `awaitedDetail`.
    var awaitedDetail: NeededDetail? {
        guard !hasCarrierUpdate, syncStatus == .waiting || syncStatus == .error, !numberToCheck,
              refusedPostcode == nil, refusedPhoneDigits == nil else { return nil }
        return needsDetail
    }

    /// Whether the parcel is on its way back to its sender (`returnScan`): its carrier announced the return and has not
    /// brought it back yet. The app says "Return in progress" in place of its stage, and it stays among the active
    /// parcels, as on the web and Android.
    var returnInProgress: Bool {
        guard returnScan != nil, let currentStage else { return false }
        return !currentStage.isFinal
    }

    /// The words of a parcel sent back (`wasSentBack`), whose stage is on its way back or `returned`.
    static let sentBackKey = "stage.sent_back"

    /// Whether the parcel reads "Sent back" (`sentBack`): on its way back with a carrier that is not known to say when its
    /// sender has it, so neither "Return in progress", which would never end, nor "Returned", as on the web and Android.
    var wasSentBack: Bool { sentBack == true && (returnInProgress || currentStage == .returned) }

    /// The words of a parcel whose round goes to a pickup point (`goesToPickupPoint`).
    static let toPickupPointKey = "stage.to_pickup_point"

    /// Whether the round the parcel is out on goes to a shop or a locker, as its carrier says (`roundToPickupPoint`): the
    /// app says "On its way to the pickup point" in place of "Out for delivery", as on the web and Android. Its stage
    /// stays out for delivery.
    var goesToPickupPoint: Bool { roundToPickupPoint == true && currentStage == .outForDelivery && !returnInProgress }

    /// The scan that started the return the parcel is on, where its history holds it.
    var returnStart: TrackingEvent? {
        returnInProgress ? trackingEvents.first { $0.id == returnScan } : nil
    }

    /// The scan that says why the parcel goes or went back to its sender (`returnReasonScan`), where its history holds it.
    var returnReason: TrackingEvent? {
        guard let returnReasonScan, returnInProgress || currentStage == .returned else { return nil }
        return trackingEvents.first { $0.id == returnReasonScan }
    }

    /// What the parcel's carrier waits for before it can deliver it (`deliveryRequest`), as it stands at `now`: past the last
    /// moment the carrier takes the recipient's answer, the carrier or the shop is who to ask. None for a parcel archived,
    /// delivered, marked as delivered or on its way back, as on the web.
    func openRequest(now: Date = Date()) -> DeliveryRequest? {
        guard let request = deliveryRequest, isActive, !returnInProgress else { return nil }
        guard request.who == .recipient, let until = request.until.flatMap(DateParser.date), now > until else { return request }
        return DeliveryRequest(kind: request.kind, scan: request.scan, who: .contact, carrier: request.carrier)
    }

    /// After a missed delivery or a problem, or while it (`openRequest`) or customs asks the reader for something, the
    /// carrier waits on the reader: the parcel's page says so and quotes it.
    var carrierWaits: TrackingEvent? {
        guard !isArchived, !returnInProgress, let event = currentEvent,
              event.recipientAction != nil || openRequest() != nil || [.failedAttempt, .exception].contains(event.stage) else { return nil }
        return event
    }

    /// The carrier's words that the parcel's page and a link's sheet quote: those of the scan it waits on the reader for, or,
    /// on a return in progress, of the one that started it, which say why. A later scan can head the parcel while the carrier
    /// waits for an address: the one that asks for it is quoted.
    var carrierWords: String? { quotedScan?.description.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty }

    /// The scan `carrierWords` are of. Where the parcel has scans of more than one carrier, it names whose they are
    /// (`TrackingEvent.carrier`).
    var quotedScan: TrackingEvent? {
        let asking = openRequest().flatMap { request in trackingEvents.first { $0.id == request.scan } }
        return returnInProgress ? (isArchived ? nil : returnStart) : asking ?? carrierWaits
    }

    /// The carrier to name over `carrierWords`: the one whose they are, else the one the page names.
    func quotedCarrier(else named: CarrierID) -> CarrierID { quotedScan?.carrier ?? named }

    /// The carrier that takes the parcel back: the one whose scan tells of its return, which started it while it is in
    /// progress and heads the parcel after, where that scan names it, else the one the card shows.
    var returningCarrier: CarrierID { (returnInProgress ? returnStart : currentEvent)?.carrier ?? displayedCarrier }

    /// What the card of a shared link flags, as the web's page does: what customs or the carrier waits for, a missed delivery,
    /// a problem, or customs, unless the carrier's site is down or refuses every check, which the card says in its place.
    /// Every other thing to say of the parcel has its own line there.
    func sharedFlag(now: Date = Date()) -> ParcelAttention? {
        guard !numberToCheck, let reason = attention(now: now) else { return nil }
        return switch reason {
        case .customsTaxID, .customsDuties, .customsDocuments, .address, .failedAttempt, .exception: reason
        case .customs: shownCarrierTrouble == nil ? reason : nil
        case .returning, .syncError, .readyForPickup, .generated, .stalled, .notAnnounced: nil
        }
    }

    /// The carrier's own page to pay the parcel's import charges on, while they are owed. It names the parcel's number, so
    /// it shows only where the number does.
    var paymentPage: ImportCharges.PaymentPage? {
        isActive && !trackingNumber.isEmpty ? carrierData?.importCharges?.paymentPage : nil
    }

    /// The stage a parcel takes its colours, its symbol and Pip's mood from: a return's from the day it starts.
    var lookStage: TrackingStage? { returnInProgress ? .returned : currentStage }

    var displayStatus: ParcelDisplayStatus {
        if !hasCarrierUpdate && syncStatus == .error && numberToCheck {
            return ParcelDisplayStatus(key: "status.checkNumber", tone: .warning, syncing: false)
        }
        if !hasCarrierUpdate && !CarrierCatalog.shared.tracksAutomatically(activeTrackingCarrier) {
            return ParcelDisplayStatus(key: "status.unsupported", tone: .warning, syncing: false)
        }
        if !hasCarrierUpdate && (syncStatus == .pending || syncStatus == .syncing) {
            return ParcelDisplayStatus(key: "status.syncing", tone: .normal, syncing: true)
        }
        // Its own carrier refused the postcode its owner gave: the owner should check that one, not wait for the carrier.
        if !hasCarrierUpdate && refusedPostcode != nil {
            return ParcelDisplayStatus(key: "status.postcodeRefused", tone: .normal, syncing: false)
        }
        // Or the phone digits.
        if !hasCarrierUpdate && refusedPhoneDigits != nil {
            return ParcelDisplayStatus(key: "status.phoneDigitsRefused", tone: .normal, syncing: false)
        }
        // Its carrier shows nothing before its owner gives a detail: neither waiting nor a failed update.
        if let detail = awaitedDetail {
            return ParcelDisplayStatus(key: detail == .postcode ? "status.inputNeeded" : "status.phoneDigitsNeeded", tone: .warning, syncing: false)
        }
        // Its carrier has not listed the number yet, or could not be reached: Peek keeps asking.
        if awaitedCarrier != nil {
            return ParcelDisplayStatus(key: "status.waitingFor", tone: .normal, syncing: false)
        }
        if !hasCarrierUpdate && syncStatus == .error {
            return ParcelDisplayStatus(key: "status.failed", tone: .warning, syncing: false)
        }
        if !hasCarrierUpdate && syncStatus == .unsupported {
            return ParcelDisplayStatus(key: "status.unsupported", tone: .warning, syncing: false)
        }
        if isUnannounced {
            // A provider that refused the parcel's own postcode asks for it all the same: the owner should check that one.
            let key = providerRefusedPostcode != nil ? "status.postcodeRefused"
                : carrierData?.routing?.providerInputNeeded != nil ? "status.inputNeeded" : carrier != .unknown ? "status.unannounced"
                : "status.noHistory"
            return ParcelDisplayStatus(key: key, tone: .normal, syncing: false)
        }
        guard let currentStage else {
            return ParcelDisplayStatus(key: "status.unannounced", tone: .normal, syncing: false)
        }
        if wasSentBack { return ParcelDisplayStatus(key: Self.sentBackKey, tone: .warning, syncing: false) }
        if returnInProgress { return ParcelDisplayStatus(key: "stage.returning", tone: .warning, syncing: false) }
        if goesToPickupPoint {
            return ParcelDisplayStatus(key: Self.toPickupPointKey, tone: currentStage.metadata.tone, syncing: false)
        }
        return ParcelDisplayStatus(
            key: currentStage.localizationKey,
            tone: currentStage.metadata.tone,
            syncing: false
        )
    }

    /// What a card says the parcel needs: no failed update for a number only the owner can correct, nor that or days
    /// without news for a parcel whose carrier needs a detail from them, which its status says.
    func notice(now: Date = Date()) -> ParcelAttention? {
        let reason = attention(now: now)
        if reason == .syncError && numberToCheck { return nil }
        return (reason == .syncError || reason == .notAnnounced) && awaitedDetail != nil ? nil : reason
    }

    /// Whether a card says the latest update failed: not for a delivered parcel, one its owner marked as delivered among
    /// them, nor for a number only the owner can correct, nor for a parcel with no scans whose carrier needs a detail from
    /// them or could not be reached, whose status says so.
    var updateFailed: Bool { syncStatus == .error && currentStage != .delivered && !numberToCheck && awaitedDetail == nil && awaitedCarrier == nil }

    func attention(now: Date = Date()) -> ParcelAttention? {
        // Its reader has the parcel, by their own word.
        if isMarkedDelivered { return nil }
        // On its way back to its sender, whatever its newest scan says.
        if returnInProgress { return .returning }
        // The carrier waits on the recipient until a later scan says it moved on.
        if let action = currentEvent?.recipientAction { return ParcelAttention(action) }
        // Or for the right address, over the scans that leave it waiting.
        if let request = openRequest(now: now) { return ParcelAttention(request.kind) }
        switch currentStage {
        case .failedAttempt: return .failedAttempt
        case .readyForPickup: return .readyForPickup
        case .exception: return .exception
        case .customs: return .customs
        default: break
        }
        // Made-up moves say nothing of where the parcel is, whether the latest check failed or how old they are.
        if !GeneratedTrack.scans(trackingEvents).isEmpty { return .generated }
        // A parcel with no scans whose carrier could not be reached says it waits for that carrier.
        if syncStatus == .error && awaitedCarrier == nil { return .syncError }
        if let event = currentEvent,
           [.registered, .accepted, .inTransit].contains(event.stage),
           let update = latestUpdate.flatMap({ DateParser.date($0.occurredAt) }),
           now.timeIntervalSince(update) >= 4 * 86_400 {
            return .stalled
        }
        // Out for delivery on a day that has ended on the parcel's clock, with no scan since: that round is over.
        if currentEvent?.stage == .outForDelivery,
           let ends = deliveryRoundEndsAt.flatMap(DateParser.date),
           now >= ends {
            return .stalled
        }
        if isUnannounced,
           let created = DateParser.date(createdAt),
           now.timeIntervalSince(created) >= 2 * 86_400 {
            return .notAnnounced
        }
        return nil
    }

    /// When the parcel's delivery round ends: the end of its out-for-delivery scan's day on the carrier's clock, as the
    /// server gives it (`deliveryRoundEndsAt`). Without it, the end of that scan's day: a scan dated by its day alone
    /// starts that day at `occurredAt` in the carrier's zone, a timed one is read on the device's calendar.
    var deliveryRoundEnd: Date? {
        guard let event = currentEvent, event.stage == .outForDelivery else { return nil }
        if let ends = deliveryRoundEndsAt.flatMap(DateParser.date) { return ends }
        guard let at = DateParser.date(event.occurredAt) else { return nil }
        if event.day != nil { return at.addingTimeInterval(24 * 60 * 60) }
        let calendar = Calendar.current
        return calendar.date(byAdding: .day, value: 1, to: calendar.startOfDay(for: at))
    }

    /// When the day of the parcel's delivery round ends, as the server gives it (`deliveryRoundOverAt`): the round's end
    /// but for a carrier whose round the server lets last days longer (China Post), whose day still ends that night.
    /// Without it, the round's end (`deliveryRoundEnd`).
    var deliveryRoundDayEnd: Date? {
        guard let event = currentEvent, event.stage == .outForDelivery else { return nil }
        return deliveryRoundOverAt.flatMap(DateParser.date) ?? deliveryRoundEnd
    }

    /// The day of the parcel's out-for-delivery scan once that round is over on the parcel's clock (`deliveryRoundEndsAt`)
    /// with no scan since, as the stalled flag reads it; none while the round lasts, nor without the server's end of it,
    /// as on the web and Android.
    func roundOverDay(now: Date = Date()) -> Date? {
        guard let event = currentEvent, event.stage == .outForDelivery,
              let ends = deliveryRoundEndsAt.flatMap(DateParser.date), now >= ends else { return nil }
        return event.displayDate
    }

    /// What the status line says of a round once it is over (`roundOverDay`), by what it says while the round lasts: to
    /// the door, or to a pickup point.
    static let roundOverKeys = [
        TrackingStage.outForDelivery.localizationKey: "status.outForDeliveryOn",
        toPickupPointKey: "status.toPickupPointOn",
    ]

    /// Whether the status line names the day of a delivery round that is over (`roundOverDay`): "Out for delivery on
    /// Fri 4 Dec", "Left for the pickup point on Fri 4 Dec".
    func roundOver(now: Date = Date()) -> Bool {
        Self.roundOverKeys[displayStatus.key] != nil && roundOverDay(now: now) != nil
    }

    /// Whether the parcel is out for delivery on a round whose day has not ended (`deliveryRoundDayEnd`): the widgets put
    /// only such a parcel first. One out for delivery on a day gone by, with no scan since, is not on its way any more,
    /// though it is flagged for no update only once its round has ended.
    func isOnDeliveryRound(now: Date = Date()) -> Bool {
        guard currentStage == .outForDelivery, !returnInProgress else { return false }
        guard let ends = deliveryRoundDayEnd else { return true }
        return now < ends
    }

    /// The stage a widget's row marks the parcel with at `now`: in transit again once the day of its round is over with
    /// no scan since (`isOnDeliveryRound`), where the list's status is that of being out for delivery, and a return's from
    /// the day it starts (`lookStage`).
    func widgetStage(now: Date = Date()) -> TrackingStage? {
        returnInProgress ? lookStage : currentStage == .outForDelivery && !isOnDeliveryRound(now: now)
            && Self.roundOverKeys[displayStatus.key] != nil ? .inTransit : currentStage
    }

    /// Whether the map has a place to draw: a generated track's are left out.
    var hasMappedPlace: Bool { GeneratedTrack.without(trackingEvents).contains { $0.place != nil } }

    /// The scans of a parcel its carrier has only ever announced: its label, and nothing else. Nil for any other, and for
    /// one on its way back.
    private var announcements: [TrackingEvent]? {
        let carrierEvents = trackingEvents.filter { $0.stage != .pending }
        return !returnInProgress && !carrierEvents.isEmpty && carrierEvents.allSatisfy { $0.stage == .registered } ? carrierEvents : nil
    }

    /// Whether the carrier has only ever announced the parcel, its first label at least a day ago: the sender made the
    /// label and still has the parcel. The carrier has nothing more to say until they hand it over. None on its way back.
    func awaitingHandover(now: Date = Date()) -> Bool {
        guard let first = announcements?.compactMap({ DateParser.date($0.occurredAt) }).min() else { return false }
        return now.timeIntervalSince(first) >= 86_400
    }

    /// Carriers that get a parcel after a flight another company made, as the web's `RECEIVES_AFTER_FLIGHT`: their label is
    /// made where the parcel starts, and the sender has often handed it over long before their first scan.
    private static let receivesAfterFlight: Set<CarrierID> = [
        .gofo, .gofoFr, .gofoIt, .gofoCa, .gofoNl, .ywe, .cttExpress, .imile, .posteItaliane, .jAndTMiddleEast,
    ]

    /// What the parcel's page says of one its carrier has only announced: that it was announced there, from the first day,
    /// to a carrier that gets it after a flight; else, a day after its label, that the sender still has it. None where the
    /// carrier writes its timeline ahead, which has its own line. As the web's `notScannedLine`.
    func notScannedLine(now: Date = Date()) -> NotScannedLine? {
        guard writtenAheadBy == nil, announcements != nil else { return nil }
        return Self.receivesAfterFlight.contains(displayedCarrier) ? .flight : awaitingHandover(now: now) ? .sender : nil
    }

    /// Whether the parcel has only ever been announced and got nothing new for three weeks: its reader is told to ask the
    /// seller, as the carrier never had it.
    func announcedLong(now: Date = Date()) -> Bool {
        guard writtenAheadBy == nil, awaitingHandover(now: now),
              let latest = currentScan.flatMap({ DateParser.date($0.occurredAt) }) else { return false }
        return now.timeIntervalSince(latest) >= Self.longQuiet
    }

    /// Whether a parcel flagged as quiet gets the quiet note too. One only announced waits for its sender, or for a flight,
    /// which its card says, until three weeks have passed (`announcedLong`).
    func goneQuiet(now: Date = Date()) -> Bool { !awaitingHandover(now: now) || announcedLong(now: now) }

    /// Carriers whose tracker writes the delivered step on a fixed schedule, with no signature or delivering carrier
    /// behind it: GZYL, and Xinghe Freight, whose parcels GZYL's tracker writes in its own words.
    private static let scheduledDeliveries: Set<CarrierID> = [.gzyl, .xingheFreight]

    /// Whether the parcel's delivered status is such a scheduled step: the reader is told so, and to ask the seller if
    /// nothing came. A carrier it was handed to delivers for real, but not one that has it only as announced.
    var scheduledDelivery: Bool {
        currentStage == .delivered && Self.scheduledDeliveries.contains(displayedCarrier)
            && (deliveringCarrier == nil || deliveryOnlyAnnounced)
    }

    /// Whether the carrier that writes the parcel's route ahead (`writtenAheadBy`) shows on its site a delivery it wrote
    /// in advance whose time has come (`writtenAheadEvents`), while no scan says the parcel arrived or goes back: the
    /// reader is told it is no real scan, and to ask the seller if nothing came, as for a scheduled delivery.
    var writtenDelivery: Bool {
        writtenAheadBy != nil && currentStage != .delivered && currentStage != .returned && !returnInProgress
            && (writtenAheadEvents ?? []).contains { $0.stage == .delivered }
    }

    /// Whether the carrier writes the parcel's whole timeline in advance (`writtenAheadBy`) and nothing past the order's
    /// registration is confirmed: the stage stays registered, or waiting without the registration, and one line
    /// says why, on the card in place of the stalled or not-announced flag's words (`Localizer.writtenAheadFlag`) and on
    /// the page under the status (`Localizer.writtenAheadLine`), where the history shows the carrier's pre-written steps
    /// open. Open parcels only.
    var writtenAheadOnly: Bool {
        writtenAheadBy != nil && !isArchived && [nil, .pending, .registered].contains(currentStage)
    }

    /// How far the route the carrier wrote in advance (`writtenAheadBy`) takes the parcel past its scans: the newest of
    /// the written steps whose time has passed (`writtenAheadEvents`), dated after every scan the carrier made and no step
    /// back from the parcel's stage; of two at one time, the later in the list. Readers expect to see the parcel move, so
    /// the progress rail draws it dashed and the history shows the written steps open, while the card's flag and the page
    /// say that the carrier posts a schedule (`Localizer.writtenAheadFlag`, `Localizer.writtenAheadLine`). Every carrier
    /// that writes its route ahead alike, as on the web (`writtenAheadStep`). Open parcels only, and none on its way
    /// back.
    var writtenAheadStep: PlannedTrackingEvent? {
        guard writtenAheadBy != nil, !isArchived, !returnInProgress, let written = writtenAheadEvents, !written.isEmpty else { return nil }
        let current = currentStage
        if current == .delivered || current == .returned { return nil }
        // A status seen at a check carries the check's time, not the carrier's.
        let scanned = trackingEvents.filter { $0.stage != .pending && $0.observed != true }
            .compactMap(\.displayDate).max() ?? .distantPast
        let reached = current?.metadata.progress ?? -1
        var furthest: (step: PlannedTrackingEvent, at: Date)?
        for step in written {
            guard let at = step.displayDate, at > scanned, step.stage.metadata.progress >= reached else { continue }
            if furthest.map({ at >= $0.at }) ?? true { furthest = (step, at) }
        }
        return furthest?.step
    }

    /// Whether the parcel's card and page say that its carrier posts a schedule, and what that holds: a step past the
    /// scans (`writtenAheadStep`), else nothing confirmed past the registration (`writtenAheadOnly`). The words are
    /// `Localizer.writtenAheadFlag(for:)` on the card and `Localizer.writtenAheadLine(for:)` on the page.
    var writtenAheadLine: WrittenAheadLine? {
        writtenAheadStep != nil ? .step : writtenAheadOnly ? .timeline : nil
    }

    /// Whether Peek stopped checking the parcel on its schedule (`checksStoppedAt`: 30 days after the delivery its
    /// carrier wrote in advance, with no real scan since) while a written step reaches past the scans
    /// (`writtenAheadStep`): the page then says so under that its carrier posts a schedule
    /// (`Localizer.checksStoppedLine`). A refresh or a link opened still checks it, and a real scan clears it.
    var checksStopped: Bool {
        checksStoppedAt != nil && writtenAheadStep != nil
    }

    /// What the history opens with when the carrier's site shows steps no scan confirms: those it planned whose time is
    /// still ahead (`plannedEvents`), and those it wrote in advance whose time has passed (`writtenAheadEvents`), newest
    /// first behind one line that says they're only predictions. A carrier that writes its route ahead (`writtenAheadBy`)
    /// gets the line even with no step to list; another carrier with none, nothing.
    func predictedLine(now: Date = Date()) -> PredictedLine? {
        let planned = (plannedEvents ?? []).filter { $0.isAhead(of: now) }
        let steps = (planned + (writtenAheadEvents ?? [])).enumerated().sorted { a, b in
            let (first, second) = (a.element.displayDate ?? .distantPast, b.element.displayDate ?? .distantPast)
            return first != second ? first > second : a.offset < b.offset
        }.map(\.element)
        if !steps.isEmpty { return .steps(steps) }
        return writtenAheadBy == nil ? nil : .note
    }

    /// A parcel this long without a scan may be lost: its quiet note says to ask the seller.
    static let longQuiet: TimeInterval = 21 * 86_400

    /// The words of the note for a parcel that went quiet: why parcels go quiet, or, three weeks on, to ask the seller
    /// if it hasn't arrived.
    func quietNoteKey(now: Date = Date()) -> String {
        let latest = currentScan.flatMap { DateParser.date($0.occurredAt) }
        return latest.map { now.timeIntervalSince($0) >= Self.longQuiet } == true ? "link.quietLong" : "link.quiet"
    }

    /// A parcel still out for delivery once its round is over is on the van, not on a long flight: its quiet note gives
    /// no reasons, only the way to its carrier's support, and none without a help page.
    var quietOnRound: Bool { currentStage == .outForDelivery }

    /// Whether the parcel, shown as returned, is a held return (`return_held`): the carrier is still scanning it on its way
    /// back, and the server keeps checking it. Its views say so under the return.
    var heldReturn: Bool {
        currentStage == .returned && carrierData?.returnHeld == true
    }

    /// Whether the parcel, shown as returned, is still followed (`returnFollowedUntil`): the server checks it hourly for
    /// three days after the return was first read, and keeps alerting on it, in case the carrier calls the return off.
    func followedReturn(at now: Date = Date()) -> Bool {
        guard currentStage == .returned, let until = carrierData?.returnFollowedUntil.flatMap(DateParser.date) else { return false }
        return now < until
    }

    /// Whether the parcel, shown as delivered, was delivered by a tracking service's word alone, which its carrier has not
    /// shown (`unconfirmedDeliveryUntil`): the server checks it daily for three days, and keeps alerting on it, in case the
    /// carrier disputes the delivery.
    func unconfirmedDelivery(at now: Date = Date()) -> Bool {
        guard currentStage == .delivered, let until = carrierData?.unconfirmedDeliveryUntil.flatMap(DateParser.date) else { return false }
        return now < until
    }

    /// The site of the carrier tracking the parcel is down for every parcel (`carrierOutage`), or it refuses every check of
    /// Peek's (`carrierRefusal`), each served while it lasts: the parcel's views say so calmly, in place of a failed update,
    /// with the carrier's page for the number. None once the parcel is delivered or returned.
    var shownCarrierTrouble: CarrierTrouble? {
        guard currentStage != .delivered, currentStage != .returned else { return nil }
        return carrierOutage.map { CarrierTrouble(carrier: $0.carrier, trackingURL: $0.trackingURL, refused: false) }
            ?? carrierRefusal.map { CarrierTrouble(carrier: $0.carrier, trackingURL: $0.trackingURL, refused: true) }
    }

    /// The carriers' pages the parcel's page lists under its number, without the one its words for a carrier that refuses
    /// every check link already (`shownCarrierTrouble`). One whose site is down keeps both.
    func linksBesideTrouble(_ links: [ParcelTrackingLink]) -> [ParcelTrackingLink] {
        guard let trouble = shownCarrierTrouble, trouble.refused, trouble.trackingURL != nil else { return links }
        return links.filter { $0.role != .active || $0.carrier != trouble.carrier }
    }

    private static let expectedDayPattern = try? NSRegularExpression(pattern: "^(\\d{4}-\\d{2}-\\d{2})(?:$|[ T])")

    /// The day a carrier's estimate names, as it wrote it. The reader's own comes from `liveEstimate`.
    var expectedDayKey: String? {
        guard let expectedDelivery = expectedDelivery?.trimmingCharacters(in: .whitespacesAndNewlines) else { return nil }
        let range = NSRange(expectedDelivery.startIndex..., in: expectedDelivery)
        guard let match = Self.expectedDayPattern?.firstMatch(in: expectedDelivery, range: range),
              let swiftRange = Range(match.range(at: 1), in: expectedDelivery) else { return nil }
        return String(expectedDelivery[swiftRange])
    }

    /// The carrier's estimate while the parcel is on its way and the estimate's last day has not passed.
    func liveEstimate(now: Date) -> (value: String, date: Date)? {
        guard let value = expectedDelivery, currentStage?.isFinal != true, !returnInProgress, currentStage != .readyForPickup,
              currentStage != .failedAttempt, currentStage != .exception, openRequest(now: now) == nil,
              let date = DateParser.deliveryDate(value) else { return nil }
        let calendar = Calendar.current
        guard calendar.startOfDay(for: date) >= calendar.startOfDay(for: now) else { return nil }
        return (value, date)
    }

    /// What the list's search reads: the name, number, status and scans, and the note's words and its files' names.
    var searchText: String {
        ([label, trackingNumber, lastStatusText ?? "", noteSearchText]
            + trackingEvents.flatMap { [$0.description, $0.location ?? ""] })
            .joined(separator: " ")
            .lowercased()
    }
}

extension Parcel {
    /// The scans, newest first, without those logged after the delivery they leave current (`deliveryKept`): they are the
    /// round's next stop or a shelf, nowhere the parcel went on to.
    static func withoutScansPastDelivery(_ newestFirst: [TrackingEvent]) -> [TrackingEvent] {
        guard let current = LatestEventCache.current(newestFirst: newestFirst.filter { $0.stage != .pending }), current.stage == .delivered,
              let index = newestFirst.firstIndex(where: { $0.id == current.id }) else { return newestFirst }
        return Array(newestFirst[index...])
    }
}

/// Filters, sorts and every card ask for a parcel's latest event several times
/// per render. Keep each answer until the parcel's history changes: copies of a
/// list share their event arrays, so a hit compares storage, not events.
private final class LatestEventCache: @unchecked Sendable {
    static let shared = LatestEventCache()
    private let lock = NSLock()
    private var entries: [UUID: (events: [TrackingEvent], held: Bool, latest: TrackingEvent?)] = [:]

    func latest(of parcel: Parcel) -> TrackingEvent? {
        let events = parcel.trackingEvents
        let held = parcel.carrierData?.returnHeld == true
        if let entry = lock.withLock({ entries[parcel.id] }), entry.events == events, entry.held == held {
            return entry.latest
        }
        // A line under another scan in the journal is part of that scan's step, whichever is newer.
        let lines = Set(Parcel.relayLines(in: events).values.joined().map(\.id))
        let carrier = events.filter { $0.stage != .pending && !lines.contains($0.id) }.sorted(by: Parcel.eventPrecedes)
        var latest = Self.current(newestFirst: carrier) ?? events.min(by: Parcel.eventPrecedes)
        // While the server holds the return (`return_held`), it stays the parcel's event over a trip scan, customs or
        // a problem, as the server stores it: a row an earlier check dated at the check can sit after it (`src/lib/stages.ts`).
        if held, let current = latest, Self.returnHolding.contains(current.stage) {
            latest = carrier.first { $0.stage == .returned } ?? current
        }
        lock.withLock { entries[parcel.id] = (events, held, latest) }
        return latest
    }

    /// Carrier stages before the parcel moves, in order.
    private static let early: [TrackingStage] = [.registered, .accepted]
    /// Stages of a parcel on its way, short of a final one.
    private static let moving: Set<TrackingStage> = [.inTransit, .customs, .outForDelivery, .failedAttempt, .readyForPickup]

    /// Stages of the scans that carry a parcel back to its sender once its return started.
    private static let returnTrip: Set<TrackingStage> = [.inTransit, .customs]
    /// What the server holds a return over (`return_held`): the trip back, customs, or a problem.
    private static let returnHolding: Set<TrackingStage> = [.inTransit, .customs, .exception]

    /// An announcement or acceptance after the parcel has moved on is a notice
    /// or a reworded scan, not a step back: the scan before it still says where
    /// the parcel is. After a problem, a return or a delivery, a new label starts over. A delivery holds over the
    /// scans on the way the carrier logs within the hour after it (`deliveryKept`).
    static func current(newestFirst carrier: [TrackingEvent]) -> TrackingEvent? {
        guard var current = carrier.first else { return nil }
        for event in carrier.dropFirst() {
            guard let rank = early.firstIndex(of: current.stage) else { break }
            if moving.contains(event.stage) {
                current = event
                break
            }
            guard let earlier = early.firstIndex(of: event.stage) else { break }
            if earlier > rank { current = event }
        }
        let fromCurrent = carrier.drop(while: { $0.id != current.id })
        return returnUnderWay(fromCurrent) ?? deliveryKept(fromCurrent) ?? current
    }

    /// How long after its delivery a scan of the parcel on its way is the round's own bookkeeping rather than news: the
    /// carrier's next stop, or the shelf it was collected from (`MOVED_AFTER_DELIVERY_MS`, `src/lib/stages.ts`).
    private static let movedAfterDelivery: TimeInterval = 3_600

    /// The delivery that the scans on the way after it, newest first, leave current: the newest of them came within
    /// `movedAfterDelivery` of it, and the server keeps such a parcel delivered (`src/lib/stages.ts`). None when that
    /// newest scan has the parcel ready for pickup and nothing had it wait there before the delivery: the carrier told
    /// the drop-off at the point as a delivery, and the parcel waits for its reader.
    private static func deliveryKept(_ newestFirst: ArraySlice<TrackingEvent>) -> TrackingEvent? {
        guard let newest = newestFirst.first, moving.contains(newest.stage),
              let index = newestFirst.firstIndex(where: { !moving.contains($0.stage) }), newestFirst[index].stage == .delivered,
              newest.stage != .readyForPickup || newestFirst[index...].contains(where: { $0.stage == .readyForPickup }),
              let newestAt = DateParser.date(newest.occurredAt), let deliveredAt = DateParser.date(newestFirst[index].occurredAt)
        else { return nil }
        return newestAt.timeIntervalSince(deliveredAt) < movedAfterDelivery ? newestFirst[index] : nil
    }

    /// The scan that returned the parcel to its sender, while the scans after it only carry the
    /// parcel back (in transit, through customs): none of them brings a delivery. A delivery round,
    /// a problem or a new label after the return ends it (`src/lib/stages.ts`).
    private static func returnUnderWay(_ newestFirst: ArraySlice<TrackingEvent>) -> TrackingEvent? {
        guard let newest = newestFirst.first, returnTrip.contains(newest.stage) else { return nil }
        let before = newestFirst.first { !returnTrip.contains($0.stage) }
        return before?.stage == .returned ? before : nil
    }
}

/// A row of the journal: a scan, and the earlier carrier's copies of it.
struct JournalEntry: Identifiable, Equatable, Sendable {
    let event: TrackingEvent
    let relays: [TrackingEvent]
    var id: UUID { event.id }

    /// The first scan of the carrier's run of this very update, shown under it (`firstOfRun`): the parcel sat since then.
    var runStart: TrackingEvent? { event.firstOfRun.flatMap { first in relays.first { $0.id == first } } }
}

struct ParcelDisplayStatus: Sendable {
    let key: String
    let tone: ParcelTone
    let syncing: Bool
}

/// The scans of a generated track, as the web app tells them (`src/lib/generatedTrack.ts`). The parcel's newest scans each
/// moved it on in transit to a new place, each instant at one place, one hour to two days after the scan before and not
/// in whole minutes, and three of those gaps are one interval to within 2 s. The track runs from the oldest move at a
/// repeated interval to the newest scan. No network moves a parcel on at one interval to the second; a carrier that
/// rounds its clock gives whole minutes, and the positions a carrier posts on a timer (`timedPosition`) are left out,
/// their rhythm being the timer's. None unless the newest scan is such a move.
enum GeneratedTrack {
    private struct Instant {
        var scans: [TrackingEvent] = []
        var places: Set<String> = []
        var transit = true
    }

    static func scans(_ events: [TrackingEvent]) -> [TrackingEvent] {
        // Peek's own rows and notices are not the carrier moving the parcel.
        var instants: [TimeInterval: Instant] = [:]
        for event in events where event.stage != .pending && event.timedPosition != true {
            guard let at = DateParser.date(event.occurredAt)?.timeIntervalSince1970 else { continue }
            var instant = instants[at] ?? Instant()
            instant.scans.append(event)
            if let place = event.location?.trimmingCharacters(in: .whitespacesAndNewlines).lowercased(), !place.isEmpty {
                instant.places.insert(place)
            }
            instant.transit = instant.transit && event.stage == .inTransit
            instants[at] = instant
        }
        let newestFirst = instants.sorted { $0.key > $1.key }
        var moves: [(gap: Int, scans: [TrackingEvent])] = []
        for index in newestFirst.indices.dropFirst() {
            let scan = newestFirst[index - 1], previous = newestFirst[index]
            let gap = Int((scan.key - previous.key).rounded())
            let moved = scan.value.transit && previous.value.transit && scan.value.places.count == 1
                && previous.value.places.count == 1 && scan.value.places != previous.value.places
            guard moved, (3_600...172_800).contains(gap), gap % 60 != 0 else { break }
            moves.append((gap, scan.value.scans))
        }
        let repeated = { (gap: Int) in moves.filter { abs($0.gap - gap) <= 2 }.count >= 3 }
        // Moves before the first repeated one may be the carrier's own.
        guard let first = moves.lastIndex(where: { repeated($0.gap) }) else { return [] }
        return moves[...first].flatMap(\.scans)
    }

    /// The scans with a generated track's left out: where the parcel really was last.
    static func without(_ events: [TrackingEvent]) -> [TrackingEvent] {
        let generated = Set(scans(events).map(\.id))
        return generated.isEmpty ? events : events.filter { !generated.contains($0.id) }
    }
}

/// A line counted as shown (`action`) at most once a day for each parcel while the app runs.
@MainActor
final class ShownOnceADay {
    let action: String
    /// Which of the action's lines it is, where it has several.
    let reason: String?
    private var counted = Set<String>()

    init(_ action: String, reason: String? = nil) {
        self.action = action
        self.reason = reason
    }

    /// Whether the parcel's line counts as shown at `now`: once each day on the device's calendar.
    func take(_ parcelID: UUID, now: Date = Date(), calendar: Calendar = .current) -> Bool {
        let day = calendar.dateComponents([.year, .month, .day], from: now)
        return counted.insert("\(parcelID):\(day.year ?? 0)-\(day.month ?? 0)-\(day.day ?? 0)").inserted
    }

    /// Counts the parcel's line as shown, if it shows and was not counted today.
    func count(_ parcelID: UUID, _ shown: Bool) {
        if shown, take(parcelID) { DeliveryAnalytics.shared.action(action, reason: reason) }
    }

    /// Forgets what was counted, for tests.
    func reset() { counted.removeAll() }
}

/// Counts `parcel-round-over-shown` as a card or a parcel's page names the day of a delivery round that is over with no
/// delivery recorded (`Parcel.roundOver`): at most once a day for each parcel while the app runs, as the web counts it on
/// a page load and Android while it runs.
@MainActor let RoundOverShown = ShownOnceADay("parcel-round-over-shown")

/// Counts `parcel-collect-by-shown` as a card or a parcel's page names the last day to collect it
/// (`Localizer.parcelCollectBy`): at most once a day for each parcel while the app runs, as the web counts it on a page
/// load.
@MainActor let CollectByShown = ShownOnceADay("parcel-collect-by-shown")

/// Counts `parcel-returning-shown` as a card or a parcel's page says its return is in progress
/// (`Parcel.returnInProgress`): at most once a day for each parcel while the app runs, as the web counts it on a page
/// load and Android while it runs.
@MainActor let ReturningShown = ShownOnceADay("parcel-returning-shown")

/// Counts `parcel-return-reason-shown` as a parcel's page says why it goes or went back to its sender
/// (`Parcel.returnReason`): as often.
@MainActor let ReturnReasonShown = ShownOnceADay("parcel-return-reason-shown")

/// What a parcel's page says of one no carrier has scanned (`Parcel.notScannedLine`), or that its reader is to ask the
/// seller (`Parcel.announcedLong`), by the name it is counted under.
enum NotScannedLine: String, CaseIterable {
    case sender, flight, seller

    /// The line's words. The seller's are the quiet note's (`Parcel.quietNoteKey`).
    var localizationKey: String {
        switch self {
        case .sender: "parcel.awaitingHandover"
        case .flight: "parcel.deliveryAnnounced"
        case .seller: "link.quietLong"
        }
    }
}

/// Counts `parcel-not-scanned-shown` as a parcel's page says one of these lines, with the line as its reason: each at most
/// once a day for each parcel while the app runs, as the web counts them on a page load.
@MainActor let NotScannedShown = Dictionary(uniqueKeysWithValues: NotScannedLine.allCases.map {
    ($0, ShownOnceADay("parcel-not-scanned-shown", reason: $0.rawValue))
})

/// Counts `parcel-sent-back-shown` as a card or a parcel's page says "Sent back" (`Parcel.wasSentBack`): at most once a
/// day for each parcel while the app runs, as the web counts it on a page load and Android while it runs.
@MainActor let SentBackShown = ShownOnceADay("parcel-sent-back-shown")

/// Counts `parcel-to-point-shown` as a card or a parcel's page says its round goes to a pickup point
/// (`Parcel.goesToPickupPoint`): at most once a day for each parcel while the app runs, as the web counts it on a page
/// load and Android while it runs.
@MainActor let ToPickupPointShown = ShownOnceADay("parcel-to-point-shown")

/// Counts `parcel-long-wait-shown` as a parcel's page says since when it waits at its pickup point
/// (`Localizer.parcelLongWait`): at most once a day for each parcel while the app runs, as the web counts it on a page
/// load and Android while it runs.
@MainActor let LongWaitShown = ShownOnceADay("parcel-long-wait-shown")

/// Counts `parcel-step-name-shown` as a parcel's history names the step over a scan in another language than the reader's
/// (`Localizer.stepsAbove`): at most once a day for each parcel while the app runs, as the web counts it on a page load
/// and Android while it runs.
@MainActor let StepNameShown = ShownOnceADay("parcel-step-name-shown")

/// Counts `parcel-local-name-shown` as a parcel's page names its carrier in the reader's own writing
/// (`CarrierDefinition.latinName`): at most once a day for each parcel while the app runs, as the web counts it on a page
/// load and Android while it runs.
@MainActor let LocalNameShown = ShownOnceADay("parcel-local-name-shown")

/// Counts `parcel-written-ahead-shown` as a card's flag or a parcel's page says the carrier posts a schedule, not real
/// scans, with no planned step past the scans (`Parcel.writtenAheadOnly`): at most once a day for each parcel while the
/// app runs, as the web counts it on a page load and Android while it runs.
@MainActor let WrittenAheadShown = ShownOnceADay("parcel-written-ahead-shown")

/// Counts `parcel-written-ahead-step-shown` as they say so of a schedule that reaches past the scans
/// (`Parcel.writtenAheadStep`), in place of `WrittenAheadShown`: at most once a day for each parcel while the app runs,
/// as the web counts it on a page load.
@MainActor let WrittenAheadStepShown = ShownOnceADay("parcel-written-ahead-step-shown")

/// Counts `carrier-refusal-shown` as a card or a parcel's page says its carrier can't be checked, which refuses every check
/// (`Parcel.shownCarrierTrouble`): at most once a day for each parcel while the app runs, as the web counts it on a page
/// load.
@MainActor let CarrierRefusalShown = ShownOnceADay("carrier-refusal-shown")

/// What keeps a parcel's carrier from telling Peek anything: its own site down, or (`refused`) its refusing every check.
struct CarrierTrouble: Equatable, Sendable {
    var carrier: CarrierID
    /// The carrier's own page for the number.
    var trackingURL: String?
    var refused: Bool

    /// The words of a card for it, with the carrier's name.
    @MainActor func flag(_ name: String, localizer: Localizer) -> String {
        localizer.text(refused ? "attention.carrier_refusal" : "attention.carrier_outage", ["carrier": name])
    }

    /// The words of a parcel's page for it, with the carrier's name.
    @MainActor func note(_ name: String, localizer: Localizer) -> String {
        localizer.text(refused ? "parcel.carrierRefusal" : "parcel.carrierOutage", ["carrier": name])
    }

    /// Counts its link to the carrier's page as followed.
    @MainActor func countLink() { DeliveryAnalytics.shared.action("parcel-carrier-link", reason: refused ? "refusal" : nil) }
}

/// What a carrier's schedule holds where a parcel's card and page say it posts one (`Parcel.writtenAheadLine`).
enum WrittenAheadLine: Sendable {
    /// A planned step past the scans whose time has come (`Parcel.writtenAheadStep`).
    case step
    /// No such step, and nothing confirmed past the order's registration (`Parcel.writtenAheadOnly`).
    case timeline

    /// What counts the line as shown.
    @MainActor var shown: ShownOnceADay { self == .step ? WrittenAheadStepShown : WrittenAheadShown }
}

/// Counts `parcel-received-by-shown` as a delivered parcel's page names who took it (`Localizer.receivedBy`): at most once
/// a day for each parcel while the app runs, as the web counts it on a page load and Android while it runs.
@MainActor let ReceivedByShown = ShownOnceADay("parcel-received-by-shown")

/// Counts `parcel-delivery-address-shown` as that page says where the parcel was addressed to (`Parcel.deliveryAddress`),
/// as `ReceivedByShown`.
@MainActor let DeliveryAddressShown = ShownOnceADay("parcel-delivery-address-shown")

/// Counts `parcel-delivery-request-shown` as a parcel's page says who can give its carrier the right address
/// (`Parcel.openRequest`), with that line as its reason: each at most once a day for each parcel while the app runs, as the
/// web counts them on a page load.
@MainActor let DeliveryRequestShown = Dictionary(uniqueKeysWithValues: DeliveryRequestWho.allCases.map {
    ($0, ShownOnceADay("parcel-delivery-request-shown", reason: $0.rawValue))
})

/// Counts `parcel-import-charges-shown` as that page links the carrier's page to pay the import charges
/// (`Parcel.paymentPage`), as `ReceivedByShown`.
@MainActor let PaymentPageShown = ShownOnceADay("parcel-import-charges-shown")

extension ImportCharges {
    struct PaymentPage: Equatable {
        let url: URL
        let carrier: CarrierID
    }

    /// The sites a carrier's charges are paid on: an address anywhere else is never shown as one to pay at.
    private static let paymentSites: [String: CarrierID] = ["www.laposte.fr": .laPoste]

    /// The carrier's own page for paying the charges online, while they are owed (`paymentURL`).
    var paymentPage: PaymentPage? {
        guard paid != true, let paymentURL, let page = URLComponents(string: paymentURL, encodingInvalidCharacters: false),
              page.scheme?.lowercased() == "https", page.user == nil, page.password == nil, page.port == nil,
              let carrier = page.host.flatMap({ Self.paymentSites[$0.lowercased()] }), let url = page.url else { return nil }
        return PaymentPage(url: url, carrier: carrier)
    }
}

extension Localizer {
    /// Who can give the carrier the right address, and how, in a line under the flag that says it has a wrong one.
    func deliveryRequestLine(_ request: DeliveryRequest, catalog: CarrierCatalog = .shared) -> String {
        if request.who == .sender { return text("request.sender") }
        var line = text("request.contactAny")
        if let carrier = catalog.known(request.carrier) {
            let name = catalog.info(for: carrier, language: language).displayName
            let key = request.who == .contact ? "request.contact" : request.until == nil ? "request.address" : "request.addressToday"
            line = text(key, ["carrier": name])
        }
        // Readers have written their address to Peek: it reaches nobody there.
        return LittleWords.sentences(line, text("request.notHere"))
    }
}

extension Localizer {
    /// Who the carrier says took a delivered parcel: the name or place as it writes it, or "Recipient" where it says only
    /// that the recipient did (`signed_by_recipient`). Nil before delivery and where the carrier names nobody.
    func receivedBy(_ parcel: Parcel) -> String? {
        guard parcel.currentStage == .delivered, let details = parcel.carrierData else { return nil }
        return details.signedBy?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty
            ?? (details.signedByRecipient == true ? text("detail.recipient") : nil)
    }
}

extension Parcel {
    /// Where a delivered parcel was addressed to, as its carrier gives it: often a town or a postcode alone.
    var deliveryAddress: String? {
        guard currentStage == .delivered else { return nil }
        return carrierData?.receiverAddress?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty
    }
}

/// Counts `peek-ai-likely-shown` as a card or a parcel's page adds Peek AI's likeliest day to its words ("by end of next
/// week, most likely Thu 3 Dec"): at most once a day for each parcel while the app runs, as the web counts it on a page
/// load.
@MainActor let PeekAiLikelyShown = ShownOnceADay("peek-ai-likely-shown")

/// Counts `peek-ai-doubt-shown` as a card or a parcel's page marks the carrier's date with Peek AI's "?" ("maybe after that day",
/// `Localizer.parcelPeekAiDoubts`): at most once a day for each parcel while the app runs, as the web counts it on a page
/// load.
@MainActor let PeekAiDoubtShown = ShownOnceADay("peek-ai-doubt-shown")

enum ParcelAttention: String, Sendable {
    /// On its way back to its sender, which the status line says already.
    case returning
    case syncError = "sync_error"
    case failedAttempt = "failed_attempt"
    case customsTaxID = "customs_tax_id"
    case customsDuties = "customs_duties"
    case customsDocuments = "customs_documents"
    /// Its carrier has a wrong or incomplete one (`Parcel.openRequest`).
    case address
    case readyForPickup = "ready_for_pickup"
    case customs, exception, generated, stalled
    case notAnnounced = "not_announced"

    /// What customs asks the recipient for before it lets the parcel go.
    init(_ action: RecipientAction) {
        switch action {
        case .taxID: self = .customsTaxID
        case .duties: self = .customsDuties
        case .documents: self = .customsDocuments
        }
    }

    /// What the carrier waits for before it can deliver.
    init(_ request: DeliveryRequestKind) {
        switch request {
        case .address: self = .address
        }
    }

    var localizationKey: String { self == .returning ? "stage.returning" : "attention.\(rawValue)" }

    /// What a card's flag says of `parcel`. One that went quiet names the day of its latest update ("No tracking update
    /// since Mon 12 Oct", `Parcel.latestUpdate`), so a parcel silent for a month doesn't read as four days; one out for delivery on a round that is
    /// over, that no delivery was recorded yet; one whose carrier wrote its route ahead, that it posts a
    /// schedule (`Localizer.writtenAheadFlag`).
    @MainActor func text(for parcel: Parcel, _ localizer: Localizer, now: Date = Date()) -> String {
        if self == .stalled || self == .notAnnounced, let line = localizer.writtenAheadFlag(for: parcel) { return line }
        // A round that is over names its day in the status line: the flag says only what is missing.
        if self == .stalled, parcel.currentEvent?.stage == .outForDelivery { return localizer.text("attention.noDeliveryYet") }
        guard self == .stalled, let latest = parcel.latestUpdate?.displayDate else {
            return localizer.text(self == .returning && parcel.wasSentBack ? Parcel.sentBackKey : localizationKey)
        }
        return localizer.text("attention.stalledSince", ["date": localizer.shortDate(latest, now: now)])
    }
}

/// The line that opens a parcel's history when its carrier's site shows steps that are no scans.
enum PredictedLine: Equatable {
    /// The line, with these steps behind it, newest first.
    case steps([PlannedTrackingEvent])
    /// The line alone: the carrier writes its route ahead but names no step in words.
    case note

    /// What the line says, as on the web (`TrackingJournal`): for a carrier that writes its route ahead (`writtenAhead`),
    /// that it's that carrier's schedule, not real scans; for another carrier, that they're only predictions.
    static func noteKey(writtenAhead: Bool) -> String {
        writtenAhead ? "timeline.writtenAhead.note" : "timeline.predicted.note"
    }
}

enum ParcelStatusFilter: String, CaseIterable, Identifiable {
    case all, active, attention, today, delivered, archived
    var id: String { rawValue }
    var localizationKey: String { "view.filter.\(rawValue)" }
}

/// The list's orders, the web's (`ParcelSort`). `eta`, Delivery date, is the list's own (`standard`): the soonest
/// expected day first, parcels with no day last, and of those due the same day the one that moved last first.
enum ParcelSort: String, CaseIterable, Identifiable {
    case updated, newest, eta, carrier
    static let standard: ParcelSort = .eta
    var id: String { rawValue }
    var localizationKey: String { "view.sort.\(rawValue)" }
}

enum ParcelSectionKind: String, CaseIterable, Identifiable {
    case attention, today, active, delivered, returned, archived
    var id: String { rawValue }
}

struct ParcelSection: Identifiable {
    let kind: ParcelSectionKind
    let parcels: [Parcel]
    var id: String { kind.id }
}

enum ParcelOrganizer {
    static func visible(
        _ parcels: [Parcel],
        query: String,
        status: ParcelStatusFilter,
        carrier: CarrierID?,
        sort: ParcelSort,
        now: Date = Date(),
        catalog: CarrierCatalog = .shared,
        language: AppLanguage? = nil
    ) -> [Parcel] {
        let trimmed = query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        let compact = trimmed.replacingOccurrences(of: "[\\s.-]", with: "", options: .regularExpression)
        let matching = parcels
            .filter { parcel in
                guard !trimmed.isEmpty else { return true }
                let carrier = catalog.info(for: parcel.carrier, language: language)
                let compactTracking = parcel.trackingNumber.lowercased()
                    .replacingOccurrences(of: "[\\s.-]", with: "", options: .regularExpression)
                return parcel.searchText.contains(trimmed)
                    || carrier.displayName.lowercased().contains(trimmed)
                    || carrier.latinName?.lowercased().contains(trimmed) == true
                    || (!compact.isEmpty && compactTracking.contains(compact))
            }
            .filter { parcel in
                switch status {
                case .all: true
                case .active: parcel.isActive
                case .attention: parcel.isActive && parcel.attention(now: now) != nil
                case .today: parcel.isActive && comesToday(parcel, now: now)
                case .delivered: !parcel.isArchived && parcel.isDelivered
                case .archived: parcel.isArchived
                }
            }
            .filter { carrier == nil || $0.carrier == carrier }
        return sorted(matching, by: sort, now: now, catalog: catalog, language: language)
    }

    /// The day a parcel's card expects it (`Parcel.liveEstimate`), where the reader is. Nil once that day has passed.
    private static func expectedDay(_ parcel: Parcel, now: Date) -> String? {
        parcel.liveEstimate(now: now).map { dayKey($0.date) }
    }

    /// Whether a parcel comes today: its card expects it today, or it is on today's round, whichever day its estimate named.
    private static func comesToday(_ parcel: Parcel, now: Date) -> Bool {
        expectedDay(parcel, now: now) == dayKey(now) || parcel.isOnDeliveryRound(now: now)
    }

    /// Reads each parcel's sort fields once, instead of twice per comparison.
    static func sorted(_ parcels: [Parcel], by sort: ParcelSort, now: Date = Date(), catalog: CarrierCatalog = .shared,
                       language: AppLanguage? = nil) -> [Parcel] {
        parcels.map { SortKey($0, sort: sort, now: now, catalog: catalog, language: language) }
            .sorted { $0.precedes($1) }
            .map(\.parcel)
    }

    /// Feature an arrival or pickup. Issues are shown separately as compact notices.
    static func nextDelivery(from parcels: [Parcel], now: Date = Date()) -> Parcel? {
        let today = dayKey(now)
        let candidates = parcels.filter { parcel in
            guard parcel.isActive else { return false }
            let reason = parcel.attention(now: now)
            return reason == nil || reason == .readyForPickup
                || (reason == .syncError && parcel.currentStage == .outForDelivery)
        }
        func urgency(_ parcel: Parcel) -> Int {
            if parcel.currentStage == .readyForPickup { return 0 }
            return parcel.currentStage == .outForDelivery || expectedDay(parcel, now: now) == today ? 1 : 2
        }
        let next = candidates
            .map { (urgency: urgency($0), placed: $0.trackingEvents.contains { $0.place != nil },
                    key: SortKey($0, sort: .standard, now: now, catalog: .shared)) }
            .min { left, right in
                if left.urgency != right.urgency { return left.urgency < right.urgency }
                // Next up draws the parcel's route: of two due the same day, the one with places to draw goes first.
                if left.key.expected == right.key.expected, left.placed != right.placed { return left.placed }
                return left.key.precedes(right.key)
            }
        return next?.key.parcel
    }

    static func sections(from parcels: [Parcel], now: Date = Date()) -> [ParcelSection] {
        let active = parcels.filter(\.isActive).map { (parcel: $0, attention: $0.attention(now: now)) }
        let attention = active.filter { $0.attention != nil }.map(\.parcel)
        let others = active.filter { $0.attention == nil }.map { (parcel: $0.parcel, today: comesToday($0.parcel, now: now)) }
        let arrivingToday = others.filter(\.today).map(\.parcel)
        let onTheWay = others.filter { !$0.today }.map(\.parcel)
        let archived = sortPastParcels(parcels.filter(\.isArchived))
        let values: [(ParcelSectionKind, [Parcel])] = [
            (.attention, attention),
            (.today, arrivingToday),
            (.active, onTheWay),
            (.delivered, sortPastParcels(parcels.filter { !$0.isArchived && $0.isDelivered })),
            (.returned, sortPastParcels(parcels.filter { !$0.isArchived && $0.isReturned })),
            (.archived, archived),
        ]
        return values.compactMap { $0.1.isEmpty ? nil : ParcelSection(kind: $0.0, parcels: $0.1) }
    }

    private struct SortKey {
        let parcel: Parcel
        let sort: ParcelSort
        /// The day the parcel is expected (`expectedDay`). None comes last, and so does one that has passed.
        let expected: String
        let updated: String
        let carrierName: String
        /// Carriers' names are in Peek's language, and so is their order.
        let locale: Locale

        init(_ parcel: Parcel, sort: ParcelSort, now: Date, catalog: CarrierCatalog, language: AppLanguage? = nil) {
            self.parcel = parcel
            self.sort = sort
            expected = sort == .eta ? expectedDay(parcel, now: now) ?? "9999-99-99" : ""
            updated = sort == .eta || sort == .updated
                ? parcel.currentEvent?.occurredAt ?? parcel.createdAt
                : ""
            carrierName = sort == .carrier ? catalog.info(for: parcel.carrier, language: language).displayName : ""
            locale = language?.locale ?? .current
        }

        func precedes(_ other: SortKey) -> Bool {
            let comparison: ComparisonResult
            switch sort {
            case .updated:
                comparison = other.updated.compare(updated)
            case .newest:
                comparison = other.parcel.createdAt.compare(parcel.createdAt)
            case .eta:
                comparison = expected.compare(other.expected) == .orderedSame
                    ? other.updated.compare(updated)
                    : expected.compare(other.expected)
            case .carrier:
                comparison = carrierName.compare(other.carrierName, options: .caseInsensitive, locale: locale)
            }
            if comparison != .orderedSame { return comparison == .orderedAscending }
            let label = parcel.label.localizedCaseInsensitiveCompare(other.parcel.label)
            return label == .orderedSame
                ? parcel.id.uuidString < other.parcel.id.uuidString
                : label == .orderedAscending
        }
    }

    private static func sortPastParcels(_ parcels: [Parcel]) -> [Parcel] {
        parcels.map { (parcel: $0, date: completionSortDate($0)) }
            .sorted { left, right in
                if left.date == right.date { return left.parcel.id.uuidString < right.parcel.id.uuidString }
                return left.date > right.date
            }
            .map(\.parcel)
    }

    private static func completionSortDate(_ parcel: Parcel) -> Date {
        if let event = parcel.currentEvent,
           event.stage.isFinal,
           let completionDate = DateParser.date(event.occurredAt) {
            return completionDate
        }
        if let archivedAt = parcel.archivedAt.flatMap(DateParser.date) {
            return archivedAt
        }
        if let eventDate = parcel.currentEvent.flatMap({ DateParser.date($0.occurredAt) }) {
            return eventDate
        }
        return DateParser.date(parcel.createdAt) ?? .distantPast
    }

    /// The parcels the list last showed on their way that have since been delivered, as the list
    /// showed them: each keeps that place until its card leaves for the past deliveries.
    static func justDelivered(shown: [Parcel], now: [Parcel]) -> [Parcel] {
        let current = Dictionary(now.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        return shown.filter { was in
            guard was.isActive, let parcel = current[was.id] else { return false }
            return !parcel.isArchived && parcel.isDelivered
        }
    }

    /// The local calendar day as `yyyy-MM-dd`, without building a formatter per call.
    static func dayKey(_ date: Date) -> String {
        let parts = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", parts.year ?? 0, parts.month ?? 0, parts.day ?? 0)
    }
}

/// A parcel delivered since the list was last shown does not jump to the past deliveries: its
/// card first says so where it stands, then travels there. Until then the list keeps the
/// arrangement it had, whatever else the same news changed.
struct DeliveredHold: Equatable {
    /// The parcels that have just arrived.
    private(set) var ids: Set<UUID> = []
    /// The hold began as the list came into view, its parcels having arrived while it was out of it: the list may
    /// still be on its way in.
    private(set) var late = false
    /// The held parcels whose postmark has landed: the list has shown them delivered.
    private(set) var stamped: Set<UUID> = []
    /// Every parcel as the list showed it before they did.
    private var shown: [UUID: Parcel] = [:]

    var isEmpty: Bool { ids.isEmpty }
    func holds(_ id: UUID) -> Bool { ids.contains(id) }
    /// The held parcels the list has yet to show delivered: a hold cut short before then still has them to show.
    var unstamped: Set<UUID> { ids.subtracting(stamped) }
    /// The hold's first postmarks have landed, with their buzz and paper: a parcel that arrives while they still fly has
    /// its own postmark and leaves with the others, without a second buzz or burst cutting the first.
    var celebrated: Bool { !stamped.isEmpty }

    /// The postmark lands on every held card.
    mutating func stamp() {
        if stamped != ids { stamped = ids }
    }

    /// The list is about to show `next` where it showed `before`. A list that nobody is
    /// looking at holds nothing, and changes at once.
    mutating func receive(shown before: [Parcel], next: [Parcel], watching: Bool) {
        guard watching else {
            release()
            return
        }
        let current = Dictionary(next.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        // A held parcel stays in its place for as long as it is still a delivery to show.
        var holding = ids.filter { id in current[id].map { !$0.isArchived && $0.isDelivered } ?? false }
        let arrivals = ParcelOrganizer.justDelivered(shown: before, now: next)
        if holding.isEmpty, !arrivals.isEmpty {
            shown = Dictionary(before.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        } else {
            // One caught up with holds only itself where it stood: the others need theirs.
            for was in arrivals where shown[was.id] == nil { shown[was.id] = was }
        }
        holding.formUnion(arrivals.map(\.id))
        if holding.isEmpty {
            release()
        } else if holding != ids {
            ids = holding
        }
    }

    /// Parcels the list last showed on their way arrived while it was out of view, and arrive on it now that it is in
    /// view: each is held where its journey before the delivery places it, the other cards as they are.
    mutating func catchUp(_ arrivals: [Parcel]) {
        let missed = arrivals.filter { !ids.contains($0.id) && !$0.isArchived && $0.isDelivered }
        guard !missed.isEmpty else { return }
        if ids.isEmpty { late = true }
        for parcel in missed { shown[parcel.id] = parcel.onItsWay }
        ids.formUnion(missed.map(\.id))
    }

    mutating func release() {
        if !ids.isEmpty { ids = [] }
        if !shown.isEmpty { shown = [:] }
        if late { late = false }
        if !stamped.isEmpty { stamped = [] }
    }

    /// The parcels as the list arranges them: as they were shown, but for one archived or brought back since.
    func arranged(_ parcels: [Parcel]) -> [Parcel] {
        guard !ids.isEmpty else { return parcels }
        return parcels.map { parcel in
            guard let was = shown[parcel.id], was.isArchived == parcel.isArchived else { return parcel }
            return was
        }
    }
}

/// The deliveries list's `DeliveredHold`, kept by reference. A hold begins as the store announces its next list, and
/// the list must find it there as it first lays that list out. A state change made at that moment only reached the list
/// on the pass after: for one pass the cards stood where they were about to go, told the list so, and were later
/// pictured and flown from there (a blank where a card stood, a picture of another card, an arrival that faded out).
@MainActor @Observable
final class DeliveredHolding {
    var hold = DeliveredHold()
}

extension Parcel {
    /// The parcel as it stood on its way, before its delivery: its journal without the final scans, nor its owner's mark.
    var onItsWay: Parcel {
        var parcel = self
        parcel.trackingEvents.removeAll { $0.stage.isFinal }
        parcel.markedDeliveredAt = nil
        return parcel
    }
}

/// The parcels the deliveries list last showed on their way, kept on this device across launches and never sent. One
/// that arrives while the list is out of view (its page open, another tab, the app in the background or closed)
/// arrives on the list the next time it is in view, if its delivery is at most a week old: once, as the list then
/// counts it delivered. An archived or deleted parcel never does.
struct OnTheWayRecord {
    /// A delivery older than this is no news by the time the list is seen again.
    static let recent: TimeInterval = 7 * 24 * 60 * 60
    private static let key = "sdt.deliveries.onTheWay.v1"

    private let defaults: UserDefaults

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
    }

    /// The parcels the list showed on their way when it was last in view.
    var ids: Set<UUID> {
        Set((defaults.stringArray(forKey: Self.key) ?? []).compactMap(UUID.init(uuidString:)))
    }

    /// Of `parcels`, those the list last showed on their way that have been delivered since, at most a week before
    /// `now`, and aren't archived.
    func arrivals(in parcels: [Parcel], at now: Date) -> [Parcel] {
        let ids = ids
        guard !ids.isEmpty else { return [] }
        return parcels.filter { parcel in
            guard ids.contains(parcel.id), !parcel.isArchived, parcel.isDelivered,
                  let delivered = parcel.currentEvent.flatMap({ DateParser.date($0.occurredAt) }) else { return false }
            return now.timeIntervalSince(delivered) < Self.recent
        }
    }

    /// The list is in view, showing `parcels`: those on their way are the ones it last showed so, with the ones in
    /// `holding`, delivered and held where they stood but not yet stamped. A list with no parcel, as one still loading
    /// is, changes nothing.
    func seen(_ parcels: [Parcel], holding: Set<UUID> = []) {
        guard !parcels.isEmpty else { return }
        let onTheWay = Set(parcels.lazy.filter(\.isActive).map(\.id)).union(holding)
        store(onTheWay)
    }

    /// These parcels have been shown delivered: the list counts them so.
    func forget(_ arrived: Set<UUID>) {
        let ids = ids
        guard !ids.isDisjoint(with: arrived) else { return }
        store(ids.subtracting(arrived))
    }

    private func store(_ ids: Set<UUID>) {
        let next = ids.map(\.uuidString).sorted()
        if defaults.stringArray(forKey: Self.key) != next { defaults.set(next, forKey: Self.key) }
    }
}

/// How the deliveries stand in their window: a list that opens a parcel over itself, as on a phone, or
/// the list beside the parcel, where both fit side by side.
enum DeliveriesArrangement: Equatable {
    case stacked
    case sideBySide

    /// About an iPhone's width for the list, and for the parcel beside it. At the accessibility text sizes
    /// each needs more, or a parcel's name breaks in the middle of its words.
    static func listWidth(largeText: Bool) -> CGFloat { largeText ? 440 : 320 }
    static func parcelWidth(largeText: Bool) -> CGFloat { largeText ? 480 : 390 }
    /// How far a window resized across the line goes before the arrangement turns, so that it doesn't
    /// turn back and forth while the window is being dragged.
    static let slack: CGFloat = 20

    /// Side by side needs a window that is wide and tall in its own right, as an iPad's or an open
    /// iPhone Duo's, and room for both columns. A phone on its side is wide but short, and keeps its list.
    static func resolve(width: CGFloat, regularWidth: Bool, regularHeight: Bool, largeText: Bool, current: Self) -> Self {
        guard regularWidth, regularHeight else { return .stacked }
        let both = listWidth(largeText: largeText) + parcelWidth(largeText: largeText)
        return width >= (current == .sideBySide ? both - slack : both + slack) ? .sideBySide : .stacked
    }

    /// Pulling refreshes the list. VoiceOver and Switch Control users also get a button, a switch pulling only
    /// through its menu's gestures, and so does a list beside a parcel, where a pointer may be all there is to
    /// pull with, as on the web.
    func showsRefreshButton(voiceOver: Bool, switchControl: Bool) -> Bool {
        voiceOver || switchControl || self == .sideBySide
    }
}

/// A parcel's page beside the list, given room for two columns as wide as a phone's, puts its history beside its
/// card, as the web's parcel page does on a wide screen. Over the list, as on a phone, it keeps one column.
enum ParcelPageColumns {
    /// A column's least width: about a phone's page, more at the accessibility text sizes.
    static func column(largeText: Bool) -> CGFloat { largeText ? 420 : 340 }
    static let gap: CGFloat = 28
    /// The page's margins and the paper's padding, on both sides.
    static let sides: CGFloat = 2 * (16 + 18)
    /// Past this, the columns stop growing and the page stands centred.
    static let widest: CGFloat = 1080

    /// Without a history the second column would only say when the carrier was last asked, and the page keeps one.
    static func fit(width: CGFloat, besideList: Bool, largeText: Bool, history: Bool) -> Bool {
        besideList && history && width >= 2 * column(largeText: largeText) + gap + sides
    }
}

/// The passport lies open on two pages, as it does at an iPhone Duo's fold, in a window wide and tall in its own
/// right with room for two pages as wide as a phone's. A phone, even on its side, keeps one page.
enum PassportSpread {
    /// The pages' margins, on both sides of each.
    static let margins: CGFloat = 2 * 20
    /// As wide as the single page grows.
    static let widest: CGFloat = 480

    static func fits(width: CGFloat, regularWidth: Bool, regularHeight: Bool, largeText: Bool) -> Bool {
        regularWidth && regularHeight && width >= 2 * (ParcelPageColumns.column(largeText: largeText) + margins)
    }
}

/// What a parcel's page says while the deliveries don't have its parcel. An account's can be newer than the list this
/// device read last, one added by email or on the web and opened from its notification: the list is read again before
/// the page says it is gone, and a later read shows it. The demo's parcels and a guest's are all on this device.
enum ParcelAbsence: Equatable {
    /// It is asked for: the account's list hasn't been read since the page came.
    case asked
    /// The list couldn't be read, and why.
    case unread(String)
    /// The list was read without it, or had it and no longer does.
    case gone

    /// `had`: the page showed the parcel before. `account`: someone is signed in. `asking`: the read the page asked for
    /// goes on. `read`: the whole list was read since the page came. `trouble`: why the list couldn't be read.
    init(had: Bool, account: Bool, asking: Bool, read: Bool, trouble: String?) {
        if had || !account || (read && !asking) {
            self = .gone
        } else if !asking, let trouble {
            self = .unread(trouble)
        } else {
            self = .asked
        }
    }
}

/// The parcel the deliveries show, over the list or beside it, and whether someone chose it. Every way a
/// parcel opens comes through here: its card, a notification, a link, the widget, Add finding it followed already.
struct DeliveriesNavigation: Equatable {
    /// The parcels open over the list, the last on top. Beside the list, the last is the one shown.
    var path: [UUID] = []
    /// The parcel shown beside the list that nobody chose, so that the column isn't empty.
    private(set) var automaticPick: UUID?

    var shown: UUID? { path.last }
    var shownAutomatically: Bool { automaticPick != nil && automaticPick == path.last }
    /// The parcel someone opened, if the one shown is theirs.
    var chosen: UUID? { shownAutomatically ? nil : shown }

    /// Opens the parcel someone asked for: over the list, or beside it in place of the one shown there.
    mutating func open(_ parcelID: UUID) {
        path = [parcelID]
        automaticPick = nil
    }

    /// Takes the window's arrangement and the list's `cards`, in order, with the archive's rows after them while
    /// they show. Beside the list, a parcel always shows: the one chosen, else the first card or row, and none only
    /// when the list shows neither. A parcel shown by itself gives way to the first card once it leaves the cards.
    /// Over the list, nothing opens by itself, and a parcel shown by itself goes back into the list: one chosen
    /// stays open over it.
    mutating func settle(_ arrangement: DeliveriesArrangement, cards: [UUID]) {
        switch arrangement {
        case .stacked:
            if shownAutomatically { path = [] }
            automaticPick = nil
        case .sideBySide:
            if let shown, !shownAutomatically || cards.contains(shown) { return }
            pick(cards.first)
        }
    }

    /// Opens the parcel that was open when the system last closed the app, once the parcels are back. True once
    /// that's settled: the parcel is open, it's gone, or someone opened another first. False while there are none yet.
    mutating func restore(_ parcelID: UUID, among parcels: [UUID]) -> Bool {
        if chosen != nil { return true }
        guard !parcels.isEmpty else { return false }
        if parcels.contains(parcelID) { open(parcelID) }
        return true
    }

    /// The parcel shown beside the list has left it, archived, brought back or deleted from its own page or
    /// deleted from its card, and the card after it shows instead: the one before it for the last, the first
    /// for one that had none. `cards` is the list as it was before the parcel left.
    mutating func leave(_ parcelID: UUID, cards: [UUID]) {
        guard shown == parcelID else { return }
        let index = cards.firstIndex(of: parcelID)
        let after = index.flatMap { cards[($0 + 1)...].first }
        let before = index.flatMap { cards[..<$0].last }
        pick(after ?? before ?? cards.first { $0 != parcelID })
    }

    /// Opens beside the list the card `offset` cards on from the parcel shown, in the list's `cards`, as ↑ and ↓
    /// do, and as a tap on that card would: from a parcel with no card, or none, the first card going down and the
    /// last going up. Returns the card, nil past either end, where the parcel shown stays.
    @discardableResult
    mutating func step(_ offset: Int, through cards: [UUID]) -> UUID? {
        let card: UUID?
        if let shown, let index = cards.firstIndex(of: shown) {
            card = cards.indices.contains(index + offset) ? cards[index + offset] : nil
        } else {
            card = offset > 0 ? cards.first : cards.last
        }
        if let card { open(card) }
        return card
    }

    /// The screen to count once the navigation has turned from `before` to this: a parcel someone opened, or
    /// the list they went back to. A parcel shown by itself is nobody's view, and beside the list, the list
    /// was there all along.
    func screen(after before: Self) -> String? {
        if let chosen { return chosen == before.chosen ? nil : "parcel" }
        return shown == nil && before.chosen != nil ? "deliveries" : nil
    }

    private mutating func pick(_ parcelID: UUID?) {
        path = parcelID.map { [$0] } ?? []
        automaticPick = parcelID
    }
}

/// A key the deliveries answer, besides the parcel's own and the refresh button's ⌘R: ⌘N adds, ⌘F finds, Escape
/// closes the search, ⌘Z undoes an archive while its toast shows, and beside a parcel, ↑ and ↓ open the card
/// before or after it and Return opens the one shown by itself.
enum DeliveriesKey: Hashable {
    case add, find, closeSearch, undo, previous, next, open

    /// The keys that act on what is in front. SwiftUI keeps every shortcut in the window, the list's under the
    /// parcel open over it and a tab's behind the tab chosen since, so there are none unless the deliveries are
    /// `free`: in front, with nothing open over the list or its parcel. While someone types in the search, the
    /// field keeps the keys it edits with, and Escape closes the search, which the field doesn't hear.
    static func available(
        free: Bool, searching: Bool, typing: Bool, arrangement: DeliveriesArrangement,
        navigation: DeliveriesNavigation, cards: [UUID], hasParcels: Bool, canUndo: Bool
    ) -> Set<Self> {
        guard free else { return [] }
        let listShown = arrangement == .sideBySide || navigation.chosen == nil
        var keys: Set<Self> = [.add]
        if listShown, hasParcels { keys.insert(.find) }
        if listShown, searching { keys.insert(.closeSearch) }
        guard !typing else { return keys }
        if listShown, canUndo { keys.insert(.undo) }
        if arrangement == .sideBySide, !cards.isEmpty { keys.formUnion([.previous, .next]) }
        if arrangement == .sideBySide, navigation.shownAutomatically { keys.insert(.open) }
        return keys
    }
}

/// What a parcel's menu offers: its page's •••, and its card's under a long press or a secondary click.
enum ParcelMenuItem: Hashable {
    case open, rename, share, copyTrackingNumber, changeCarrier, archive, restore, delete
    /// "Mark as delivered", and "Mark as not delivered" once marked (`Parcel.markDeliveredItem`).
    case markDelivered, unmarkDelivered
    /// The parcel's private note: "Add a note", or "Edit note" once it has one (`edit`).
    case note(edit: Bool)
    /// The help page of the carrier named, as the quiet note links it.
    case contactCarrier(String)
    /// "Report a problem": the question under the page's history, held back by its reader's answer, opened again.
    case reportProblem
    /// "See the order at Amazon", or "at the shop" for a parcel that names none (`nil`): the shop's order page Peek keeps
    /// for an account's parcel (`ShopOrderPage`).
    case shopPage(String?)

    /// The items in groups that a line sets apart. A card's menu also opens the parcel, and shares it as the
    /// page's own button does. Every parcel in the list can be changed, in the demo and without an account as
    /// well: an archived one is brought back rather than archived. A `reader` follows someone else's parcel
    /// through its link: its page shares the link as it is, its carrier is not the reader's to change, and a
    /// number the link hides cannot be copied. A copy no longer updated (`frozen`) has no link left to share and no
    /// carrier to change. The page's menu also leads to the support of a carrier with a help page (`help`, its name),
    /// and opens again the question its reader answered while it waits for the parcel's next update (`report`).
    /// A parcel that takes a private note (`notes`) offers it right under its name. The page's menu of the reader's own
    /// parcel (`own`) marks it delivered, or takes the mark back, beside its archive (`Parcel.markDeliveredItem`). The
    /// page's menu of an account's parcel kept with its shop's order page (`shopPage`) opens that page, named by the shop
    /// its pill names, after the carrier's support.
    static func menu(for parcel: Parcel, onCard: Bool, reader: Bool = false, frozen: Bool = false,
                     help: String? = nil, report: Bool = false, notes: Bool = false, own: Bool = false,
                     shopPage: Bool = false) -> [[Self]] {
        let naming: [Self] = [.rename] + (notes ? [.note(edit: parcel.hasNote)] : [])
        let changes: [Self] = reader || frozen
            ? naming + (parcel.trackingNumber.isEmpty ? [] : [.copyTrackingNumber])
            : naming + (onCard ? [.share] : []) + [.copyTrackingNumber, .changeCarrier]
        let page: [Self] = shopPage && !onCard ? [.shopPage(parcel.badgeShop?.name)] : []
        return (onCard ? [[.open]] : []) + [changes + (help.map { [.contactCarrier($0)] } ?? []) + page + (report ? [.reportProblem] : []),
                                            (parcel.markDeliveredItem(own: own && !onCard && !reader && !frozen).map { [$0] } ?? [])
                                                + [parcel.isArchived ? .restore : .archive], [.delete]]
    }

    var titleKey: String {
        switch self {
        case .open: "detail.open"
        case .rename: "detail.editTitle"
        case .note(let edit): edit ? "note.edit" : "note.add"
        case .share: "share.action"
        case .copyTrackingNumber: "detail.copyTracking"
        case .changeCarrier: "detail.changeCarrier"
        case .archive: "detail.archive"
        case .restore: "detail.restore"
        case .delete: "detail.delete"
        case .contactCarrier: "detail.contactCarrier"
        case .reportProblem: "feedback.report"
        case .markDelivered: "parcel.markDelivered"
        case .unmarkDelivered: "parcel.unmarkDelivered"
        case .shopPage(let shop): shop == nil ? "shopPage.openPlain" : "shopPage.open"
        }
    }

    /// The values its title fills in.
    var titleValues: [String: String] {
        switch self {
        case .contactCarrier(let carrier): ["carrier": carrier]
        case .shopPage(let shop?): ["shop": shop]
        default: [:]
        }
    }

    /// What a keyboard presses for it, as in Mail. It acts on the parcel shown, beside the list or over it.
    var shortcut: KeyboardShortcut? {
        switch self {
        case .copyTrackingNumber: KeyboardShortcut("c", modifiers: [.command, .shift])
        case .archive, .restore: KeyboardShortcut("a", modifiers: [.command, .control])
        case .delete: KeyboardShortcut(.delete, modifiers: .command)
        case .open, .rename, .note, .share, .changeCarrier, .contactCarrier, .reportProblem, .markDelivered, .unmarkDelivered,
             .shopPage: nil
        }
    }

    var symbol: String {
        switch self {
        case .open: "shippingbox"
        case .rename: "pencil"
        case .note: "doc.plaintext"
        case .share: "square.and.arrow.up"
        case .copyTrackingNumber: "doc.on.doc"
        case .changeCarrier: "truck.box"
        case .archive: "archivebox"
        case .restore: "arrow.uturn.backward"
        case .delete: "trash"
        case .contactCarrier: "envelope"
        case .reportProblem: "exclamationmark.circle"
        case .markDelivered: "checkmark.circle"
        case .unmarkDelivered: "xmark.circle"
        case .shopPage: "storefront"
        }
    }
}

extension Parcel {
    /// What the page's menu offers about a delivery its owner saw, on the reader's own parcel (`own`: an account's, or
    /// one this device keeps as its own, never someone else's link nor a copy no longer updated) with a number, not
    /// archived: to take the mark back once marked, else to mark it while no scan says delivered or returned.
    func markDeliveredItem(own: Bool) -> ParcelMenuItem? {
        guard own, !isArchived, !trackingNumber.isEmpty else { return nil }
        if isMarkedDelivered { return .unmarkDelivered }
        return currentScan?.stage.isFinal == true ? nil : .markDelivered
    }

    /// Whether a mark made at `markedAt` still stands over the link's rows, as the server clears an account's mark: the
    /// newest row doesn't say delivered or returned, and none is newer than the mark. One the marked copy (`known`) holds
    /// already doesn't count: its carrier dated it ahead before the parcel was marked.
    static func markStands(_ markedAt: String, scans: [TrackingEvent], known: [TrackingEvent] = []) -> Bool {
        guard let mark = DateParser.date(markedAt) else { return false }
        if scans.min(by: eventPrecedes)?.stage.isFinal == true { return false }
        return !scans.contains { scan in
            guard let at = DateParser.date(scan.occurredAt), at > mark else { return false }
            return !known.contains { $0.stage == scan.stage && $0.occurredAt == scan.occurredAt }
        }
    }
}

extension TrackingEvent {
    /// The id of a parcel's marked step (`Parcel.markedStep`): the parcel's own, every byte turned, so it is stable from
    /// one row to the next and never a scan's.
    static func markedID(for packageID: UUID) -> UUID {
        let bytes = packageID.uuid
        return UUID(uuid: (~bytes.0, ~bytes.1, ~bytes.2, ~bytes.3, ~bytes.4, ~bytes.5, ~bytes.6, ~bytes.7,
                           ~bytes.8, ~bytes.9, ~bytes.10, ~bytes.11, ~bytes.12, ~bytes.13, ~bytes.14, ~bytes.15))
    }

    /// The delivery its owner marked, not a scan of the carrier's.
    var isMarked: Bool { id == Self.markedID(for: packageID) }
}

/// The card a parcel is shown on in the deliveries.
enum DeliveryCardKind: Equatable {
    case next, attention, onTheWay, past
}

/// Everything the Deliveries list shows, derived in one pass per render.
struct DeliveryListLayout {
    let visible: [Parcel]
    let active: [Parcel]
    let next: Parcel?
    let attention: [Parcel]
    let remaining: [Parcel]
    let sections: [ParcelSection]

    init(
        parcels: [Parcel],
        query: String,
        status: ParcelStatusFilter,
        carrier: CarrierID?,
        sort: ParcelSort,
        featuresNext: Bool,
        frozen: Set<UUID> = [],
        now: Date = Date(),
        catalog: CarrierCatalog = .shared,
        language: AppLanguage? = nil
    ) {
        visible = ParcelOrganizer.visible(
            parcels, query: query, status: status, carrier: carrier, sort: sort, now: now, catalog: catalog, language: language
        )
        active = visible.filter(\.isActive)
        // A copy no longer updated (`frozen`) never leads the list, and asks nothing of its reader any more.
        let next = featuresNext ? ParcelOrganizer.nextDelivery(from: active.filter { !frozen.contains($0.id) }, now: now) : nil
        self.next = next
        let others = active.filter { $0.id != next?.id }
            .map { (parcel: $0, attention: frozen.contains($0.id) ? nil : $0.attention(now: now)) }
        attention = others.filter { $0.attention != nil }.map(\.parcel)
        remaining = others.filter { $0.attention == nil }.map(\.parcel)
        sections = ParcelOrganizer.sections(from: visible, now: now).filter {
            $0.kind == .delivered || $0.kind == .returned || $0.kind == .archived
        }
    }

    /// The parcels on cards, in the list's order, the archive left out.
    var cards: [UUID] {
        let past = sections.filter { $0.kind != .archived }.flatMap(\.parcels)
        return ([next].compactMap { $0 } + attention + remaining + past).map(\.id)
    }

    /// The parcels the list shows, in its order: the cards, then the archive's rows while they show, under a
    /// filter or in the opened shelf. Beside the list, the parcel shown by itself is one of these.
    func rows(archiveOpen: Bool) -> [UUID] {
        guard archiveOpen, let archive = sections.last(where: { $0.kind == .archived }) else { return cards }
        return cards + archive.parcels.map(\.id)
    }

    /// The card this parcel is shown on, outside the archive.
    func kind(of id: UUID) -> DeliveryCardKind? {
        if next?.id == id { return .next }
        if attention.contains(where: { $0.id == id }) { return .attention }
        if remaining.contains(where: { $0.id == id }) { return .onTheWay }
        let past = sections.contains { $0.kind != .archived && $0.parcels.contains { $0.id == id } }
        return past ? .past : nil
    }

    /// The parcels whose card is another once the list becomes `next`: those take their new place in front of the reader.
    func changing(into next: DeliveryListLayout) -> [UUID: (was: DeliveryCardKind, becomes: DeliveryCardKind)] {
        var changes: [UUID: (was: DeliveryCardKind, becomes: DeliveryCardKind)] = [:]
        for parcel in visible {
            guard let was = kind(of: parcel.id), let becomes = next.kind(of: parcel.id), was != becomes else { continue }
            changes[parcel.id] = (was, becomes)
        }
        return changes
    }
}

/// One of a parcel's numbers on its page (`Parcel.trackingNumbers`).
typealias ParcelNumber = (carrier: CarrierID, number: String, tracksAs: Bool, merged: Bool)
