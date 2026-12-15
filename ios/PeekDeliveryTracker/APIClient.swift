import Foundation
#if os(iOS)
import UIKit
#endif

/// The device's country preference helps order carrier queries; it does not select a carrier.
enum ParcelLookupCountry {
    private static let countries = Set(Locale.Region.isoRegions
        .filter { $0.identifier.utf8.count == 2 && $0.subRegions.isEmpty }
        .map(\.identifier))

    static func hint(locale: Locale = .current) -> String? {
        guard let country = locale.region?.identifier,
              country.utf8.allSatisfy({ (65...90).contains($0) }),
              countries.contains(country) else { return nil }
        return country
    }
}

enum DeliveryAPIError: LocalizedError {
    case authenticationExpired
    case duplicateTracking(UUID)
    case invalidResponse
    case labelTooLong
    case notificationsDenied
    case parcelMissing
    case pushTokenUnavailable
    case refreshFailed
    case refreshTimeout
    case rateLimited(TimeInterval)
    /// The account's tracking allowance for the day is used up: it lasts until tomorrow, not a moment.
    case allowanceUsed
    case service(String)
    case serviceFailed(Int)

    var errorDescription: String? {
        switch self {
        case .authenticationExpired: "Your sign-in expired. Please sign in again."
        case .duplicateTracking: "This tracking number is already in your delivery box."
        case .invalidResponse: "The delivery service returned an invalid response."
        case .labelTooLong: "Parcel names can be at most 80 characters."
        case .notificationsDenied: "Notifications were not allowed."
        case .parcelMissing: "This parcel is no longer in your delivery box."
        case .pushTokenUnavailable: "Apple did not return a notification token. Try again on a signed development build."
        case .refreshFailed: "Tracking refresh failed. Try again."
        case .refreshTimeout: "The tracking refresh is taking longer than expected."
        case .rateLimited: "Too many requests. Try again shortly."
        case .allowanceUsed: "Today’s tracking allowance is used up. Try again tomorrow."
        case .service(let message): message
        case .serviceFailed(let status): "Delivery service failed (\(status))."
        }
    }
}

extension HTTPURLResponse {
    /// The service's own answer that what was asked for isn't there: a 404 with its JSON error. Any other 404, such as
    /// the proxy's text while the server is up and the app isn't yet, is the server failing, and forgets nothing.
    func isServiceNotFound(_ data: Data) -> Bool {
        guard statusCode == 404, let payload = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return false }
        return payload["error"] as? String == "Parcel unavailable"
    }
}

extension URLRequest {
    /// The inputs beyond the delivery postcode this app can ask a reader for, which its requests to Peek's API name in
    /// `X-Peek-Inputs`: the service suggests one that may find a parcel (`inputSuggested`) only to apps that name it, as
    /// apps from before it reject an answer with an input they don't know.
    static let peekInputs = "phoneDigits"

    /// Names `peekInputs` to the service, on every request to Peek's API, signed in or not, and the app
    /// (`AppNotices.header`), which the server serves its notice to.
    mutating func namePeekInputs() {
        setValue(Self.peekInputs, forHTTPHeaderField: "X-Peek-Inputs")
        if let app = AppNotices.header { setValue(app, forHTTPHeaderField: AppNotices.headerName) }
    }
}

/// The notice the server sets at the top of the parcel list (`AppNotice`), served to the apps that name themselves in
/// `X-Peek-App`. The account's list and a guest's parcel reads carry it, and the last of them to answer says which
/// notice shows, or that none does (`ParcelStore.appNotice`). Its reader hides one by its id, which the device keeps; the
/// server never changes a notice, so another one has another id and shows.
enum AppNotices {
    static let headerName = "X-Peek-App"

    /// What the server reads in `X-Peek-App` (contracts/openapi.json), for the platforms this app runs on.
    private static let pattern = "^(iphone|ipad|mac) [0-9]{1,4}(\\.[0-9]{1,4}){1,3} [0-9]{1,9}$"

    private static let lock = NSLock()
    nonisolated(unsafe) private static var named: String?

    /// `X-Peek-App` for this app, from launch on (`nameApp()`); nil before, or for a version the server would not read.
    static var header: String? { lock.withLock { named } }

    /// Names the app once at launch, as the platform is read on the main actor.
    @MainActor static func nameApp() {
        let value = header(platform: DeliveryAnalytics.Platform.current, version: AppConfiguration.version, build: AppConfiguration.build)
        lock.withLock { named = value }
    }

    /// `<platform> <version> <build>`, or nil when the server would not read it, and so serve no notice.
    static func header(platform: DeliveryAnalytics.Platform, version: String, build: String) -> String? {
        let value = "\(platform.rawValue) \(version) \(build)"
        return value.range(of: pattern, options: .regularExpression) != nil ? value : nil
    }

    /// The notice in `language`, else in English; nil when it has neither, and so nothing to show. Plain text.
    static func text(_ notice: AppNotice, language: AppLanguage) -> String? {
        func text(_ code: String) -> String? {
            notice.texts.first { $0.language == code }?.text.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty
        }
        return text(language.rawValue) ?? text(AppLanguage.en.rawValue)
    }

    enum Button: Equatable {
        /// "appNotice.update": the app's page in the App Store (`AppConfiguration.storeURL`).
        case update
        /// "appNotice.website" with the `site`'s name: the page at `url`.
        case website(URL, site: String)
    }

    /// The notice's button: none for a value the app does not know, or a page that isn't https.
    static func button(_ notice: AppNotice) -> Button? {
        switch notice.button {
        case "update": return .update
        case "website":
            guard let url = notice.url.flatMap(URL.init(string:)), url.scheme == "https", let host = url.host()?.nonEmpty else { return nil }
            return .website(url, site: host.hasPrefix("www.") ? String(host.dropFirst(4)) : host)
        default: return nil
        }
    }

    /// The device keeps the ids of the notices its reader hid. A notice lasts 30 days at most and few are ever set: the
    /// latest hidden are the only ones that can come back.
    static let hiddenKey = "sdt.appNoticeHidden.v1"
    static let hiddenKept = 20

    static func hidden(in defaults: UserDefaults) -> [UUID] {
        (defaults.stringArray(forKey: hiddenKey) ?? []).compactMap(UUID.init(uuidString:))
    }

    /// Hides the notice for good, on this device.
    static func hide(_ id: UUID, in defaults: UserDefaults) {
        let kept = hidden(in: defaults).filter { $0 != id }.suffix(hiddenKept - 1) + [id]
        defaults.set(kept.map(\.uuidString), forKey: hiddenKey)
    }
}

/// What the edge in front of the server says about a maintenance: announced or not, and the end it gave, if any.
struct MaintenanceNotice: Equatable, Sendable {
    var planned: Bool
    var backAround: Date?

    static let unannounced = MaintenanceNotice(planned: false, backAround: nil)
}

/// The server is down for a few minutes of maintenance: the machine restarting, or its database being upgraded.
/// Screens keep what they show, say so calmly and ask again by themselves; nothing signs out or forgets a parcel for it.
struct ServerDown: Error, Equatable {
    /// What the server asked for before asking again, in seconds; 0 when it said nothing.
    var retryAfter: TimeInterval = 0
    /// The edge's own answer says whether the maintenance was announced; a database's or a proxy's does not.
    var notice: MaintenanceNotice?
    /// No answer came at all: the request failed on its way, rather than a proxy or the edge answering for the server.
    var unanswered = false
}

/// Tells the server down for maintenance from the server refusing or failing, as the web app does (docs/ARCHITECTURE.md).
enum Maintenance {
    /// Statuses a proxy or Cloudflare answers with for a server that does not answer itself.
    static let downStatuses: Set<Int> = [502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 527, 530]
    /// The app's own 503s about one part it can't use now, which it words itself: not the server down.
    private static let partUnavailable = "not configured|amazon|carrier|verification"
    /// Errors that say this device has no network: it is offline, not the server down.
    private static let offlineCodes: Set<URLError.Code> = [.notConnectedToInternet, .dataNotAllowed, .internationalRoamingOff, .callIsActive]

    /// Whether an answer means the server is down rather than refusing: a proxy's or Cloudflare's error status (the
    /// database's 502 and the sign-in server's 503 too), or a 404 the app did not write, such as the proxy's
    /// "404 page not found" while the app starts.
    static func isServerDown(status: Int, data: Data) -> Bool {
        let payload = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
        let message = payload?["error"] as? String
        if status == 404 { return message == nil }
        guard downStatuses.contains(status) else { return false }
        guard status == 503, let message, notice(in: data) == nil else { return true }
        return message.range(of: partUnavailable, options: [.regularExpression, .caseInsensitive]) == nil
    }

    /// The server down, with what it asked for and what the edge announced, or nil for any other answer.
    static func serverDown(_ data: Data, _ response: HTTPURLResponse) -> ServerDown? {
        guard isServerDown(status: response.statusCode, data: data) else { return nil }
        let retryAfter = DeliveryAPIClient.retryAfterSeconds(response.value(forHTTPHeaderField: "Retry-After"))
        return ServerDown(retryAfter: retryAfter, notice: notice(in: data))
    }

    /// The maintenance an answer's `maintenance` object announces, or nil.
    static func notice(in data: Data) -> MaintenanceNotice? {
        guard let payload = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let maintenance = payload["maintenance"] as? [String: Any] else { return nil }
        return notice(maintenance)
    }

    private static func notice(_ value: [String: Any]) -> MaintenanceNotice {
        let planned = value["planned"] as? Bool == true
        return MaintenanceNotice(planned: planned, backAround: planned ? (value["backAround"] as? String).flatMap(DateParser.date) : nil)
    }

    /// Whether a request got no answer while the device is online: the network failed or timed out on the way to the
    /// server. Not one that was cancelled, and not a device that is offline, which keeps saying so.
    static func unanswered(_ error: Error) -> Bool {
        guard let error = error as? URLError, error.code != .cancelled else { return false }
        return !offlineCodes.contains(error.code)
    }

    /// The error to throw for a request that failed on its way: the server down when it got no answer.
    static func failure(_ error: Error) -> Error {
        unanswered(error) ? ServerDown(unanswered: true) : error
    }

    /// How long after a request that got no answer it is asked again, before the server counts as down.
    static let unansweredRecheck: TimeInterval = 1

    /// How long to wait before asking again: what the server asked for and the backoff from 5 s, whichever is longer,
    /// at most a minute.
    static func retryDelay(attempt: Int, retryAfter: TimeInterval = 0) -> TimeInterval {
        let backoff = min(60, 5 * pow(2, Double(max(0, min(attempt, 10)))))
        return min(60, max(backoff, retryAfter))
    }

    /// What `/maintenance.json` says, asked only once something failed: nil when it is not there to say (the edge not
    /// in front yet answers the app's own 404 page) or says nothing readable. Never cached.
    static func read(configuration: AppConfiguration = .current, transport: URLSession = .shared) async -> MaintenanceNotice? {
        var request = URLRequest(url: configuration.apiBaseURL.appending(path: "maintenance").appendingPathExtension("json"),
                                 cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 10)
        request.httpShouldHandleCookies = false
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        guard let (data, response) = try? await transport.data(for: request),
              let status = (response as? HTTPURLResponse)?.statusCode, status == 200 || status == 503,
              let payload = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return nil }
        if let maintenance = payload["maintenance"] as? [String: Any] { return notice(maintenance) }
        return payload["planned"] is Bool ? notice(payload) : nil
    }
}

@MainActor
final class DeliveryAPIClient {
    private let configuration: AppConfiguration
    private let session: SessionStore
    private let transport: URLSession
    private let verification: NativeVerification

    init(configuration: AppConfiguration, session: SessionStore, transport: URLSession = .shared, verification: NativeVerification = .shared) {
        self.configuration = configuration
        self.session = session
        self.transport = transport
        self.verification = verification
    }

    func friendsSnapshot() async throws -> FriendsSnapshot {
        try await request("/api/friends")
    }

    func friendsActivity() async throws -> FriendsActivity {
        try await request("/api/friends/activity")
    }

    func friendsAction(_ value: FriendsActionRequest) async throws -> FriendsActionResponse {
        try await request("/api/friends", method: "POST", body: value)
    }

    static func invitationPreview(code: String, configuration: AppConfiguration = .current, transport: URLSession = .shared) async throws -> String {
        var request = URLRequest(url: configuration.apiBaseURL.appending(path: "api/friends/invite-preview"), cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONSerialization.data(withJSONObject: ["code": code])
        let (data, response) = try await transport.data(for: request)
        guard let response = response as? HTTPURLResponse else { throw DeliveryAPIError.invalidResponse }
        if response.statusCode == 400 || response.statusCode == 404 { throw DeliveryAPIError.service("Invitation unavailable") }
        guard response.statusCode == 200 else { throw DeliveryAPIError.serviceFailed(response.statusCode) }
        let result = try JSONDecoder.deliveryTracker.decode(FriendsActionResponse.self, from: data)
        guard let name = result.previewNickname, !name.isEmpty, name.unicodeScalars.count <= 24 else { throw DeliveryAPIError.invalidResponse }
        return name
    }

    /// Whether a carrier picked by hand refuses the number as one it does not issue. The
    /// server runs the carrier's own check, which sends the number nowhere: no sign-in or cookies.
    static func numberRefusal(_ value: NumberRefusalRequest, configuration: AppConfiguration = .current, transport: URLSession = .shared) async throws -> Bool {
        var request = URLRequest(url: configuration.apiBaseURL.appending(path: "api/public/refusal"),
                                 cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 15)
        request.httpMethod = "POST"
        request.httpShouldHandleCookies = false
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder.deliveryTracker.encode(value)
        let (data, response) = try await transport.data(for: request)
        guard let response = response as? HTTPURLResponse else { throw DeliveryAPIError.invalidResponse }
        guard response.statusCode == 200 else { throw DeliveryAPIError.serviceFailed(response.statusCode) }
        do { return try JSONDecoder.deliveryTracker.decode(NumberRefusalResponse.self, from: data).refused }
        catch { throw DeliveryAPIError.invalidResponse }
    }

    /// Reads a parcel link: no sign-in and no cookies. Nil when the link leads nowhere, whether it
    /// was forgotten or never existed. A link whose owner stopped sharing it throws `ParcelLinkStopped`.
    /// `key`: the link's owner key, only when the site handed the parcel over to this iPhone. It goes in a header alone.
    static func publicParcel(linkID: String, key: String? = nil, configuration: AppConfiguration = .current, transport: URLSession = .shared) async throws -> PublicParcelResponse? {
        var request = URLRequest(url: configuration.apiBaseURL.appending(path: "api/public/parcels").appending(path: linkID),
                                 cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 15)
        request.httpShouldHandleCookies = false
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.namePeekInputs()
        if let key { request.setValue(key, forHTTPHeaderField: "X-Parcel-Key") }
        let (data, response): (Data, URLResponse)
        do { (data, response) = try await transport.data(for: request) } catch { throw Maintenance.failure(error) }
        guard let response = response as? HTTPURLResponse else { throw DeliveryAPIError.invalidResponse }
        switch response.statusCode {
        case 200:
            do { return try JSONDecoder.deliveryTracker.decode(PublicParcelResponse.self, from: data) }
            catch { throw DeliveryAPIError.invalidResponse }
        case 404 where response.isServiceNotFound(data): return nil
        case 410: throw ParcelLinkStopped()
        case 429: throw DeliveryAPIError.rateLimited(retryAfterSeconds(response.value(forHTTPHeaderField: "Retry-After")))
        default: throw Maintenance.serverDown(data, response) ?? DeliveryAPIError.serviceFailed(response.statusCode)
        }
    }

    func claimParcels(_ value: ClaimParcelsRequest) async throws -> ClaimParcelsResponse {
        try await request("/api/packages/claim", method: "POST", body: value)
    }

    /// The link one of the account's parcels is shared through, or nil while it is not shared.
    func parcelShare(id: UUID) async throws -> ParcelShare? {
        let response: ParcelShareResponse = try await request("/api/packages/\(id.uuidString)/share")
        return response.link
    }

    /// Makes the parcel's link when it has none, else changes what the link shows.
    func shareParcel(id: UUID, _ value: ShareParcelRequest) async throws -> ParcelShare {
        let response: ParcelShareResponse = try await request("/api/packages/\(id.uuidString)/share", method: "PUT", body: value)
        guard let link = response.link, ParcelLinkRoute.validID(link.id) else { throw DeliveryAPIError.invalidResponse }
        return link
    }

    /// The link goes blank for good. The answer has no body.
    func stopSharingParcel(id: UUID) async throws {
        _ = try await rawRequest("/api/packages/\(id.uuidString)/share", method: "DELETE")
    }

    /// What its reader says of one of the account's parcels. The answer has no body.
    func sendFeedback(id: UUID, _ value: ParcelFeedbackRequest) async throws {
        _ = try await rawRequest("/api/packages/\(id.uuidString)/feedback", method: "POST", body: try JSONEncoder.deliveryTracker.encode(value))
    }

    /// `hidden`: read with no window on screen, as the menu bar reads it, so the service doesn't count it as a look.
    func listPackages(hidden: Bool = false) async throws -> [Parcel] {
        try await packageList(hidden: hidden).packages
    }

    /// The account's list, with the notice the server sets at its top, if any (`AppNotices`).
    func packageList(hidden: Bool = false) async throws -> PackageListResponse {
        try await request("/api/packages?includeArchived=true\(hidden ? "&hidden=true" : "")")
    }

    /// `typedNumber`: the number as typed, from `CarrierDetectionRequest.typedNumber(_:for:)`. `lookupCountry`: a country
    /// picked for this number, in place of the device's.
    func detectCarrier(trackingNumber: String, typedNumber: String? = nil, lookupCountry: String? = nil) async throws -> CarrierDetectionResponse {
        try await request("/api/carriers/detect", method: "POST",
                          body: CarrierDetectionRequest(trackingNumber: trackingNumber,
                                                        lookupCountryHint: lookupCountry ?? ParcelLookupCountry.hint(),
                                                        typedNumber: typedNumber))
    }

    func add(_ input: CreatePackageRequest) async throws -> CreatePackageResponse {
        try await request("/api/packages", method: "POST", body: input)
    }

    func rename(id: UUID, label: String) async throws -> Parcel {
        try await request(
            "/api/packages/\(id.uuidString)",
            method: "PATCH",
            body: RenamePackageRequest(label: label)
        )
    }

    /// Saves the parcel's private note; nil or blank text deletes it. A change of the note alone is no rename for the
    /// counts (`AnalyticsCatalog.event`).
    func setNote(id: UUID, note: String?) async throws -> Parcel {
        try await request("/api/packages/\(id.uuidString)", method: "PATCH", body: NoteChange(note: note))
    }

    /// Names the shop the parcel was bought from, writes its whole note, or both, in one change: nil leaves either as it
    /// is. Import from shops describes the parcels it finds so (`ParcelStore.describe`).
    func describe(id: UUID, shop: String?, note: String?) async throws -> Parcel {
        try await request("/api/packages/\(id.uuidString)", method: "PATCH", body: RenamePackageRequest(note: note, shop: shop))
    }

    /// Removes what the emails said about the parcel for good; with `keeping`, saves that as its note in the same change.
    func removeEmailNote(id: UUID, keeping note: String?) async throws -> Parcel {
        try await request("/api/packages/\(id.uuidString)", method: "PATCH", body: EmailNoteRemoval(note: note))
    }

    /// Adds a photo or PDF to the parcel's note: its bytes as they are, its type and name in the headers. A refusal is a
    /// `NoteFileError` that says why, with the server's status.
    func addFile(id: UUID, _ file: PreparedNoteFile) async throws -> AddPackageFileResponse {
        let (data, _) = try await rawRequest(
            "/api/packages/\(id.uuidString)/files", method: "POST", body: file.data,
            contentType: file.type.rawValue, headers: ["X-File-Name": NoteChange.headerName(file.name)], timeout: 120,
            refusal: { status, error in NoteFileError(problem: .upload(status: status, code: error?.code), size: file.data.count, status: status) }
        )
        do { return try await Self.decode(AddPackageFileResponse.self, from: data) } catch { throw DeliveryAPIError.invalidResponse }
    }

    /// Removes one of the note's files; one already gone is done.
    func removeFile(id: UUID, fileID: UUID) async throws {
        _ = try await rawRequest("/api/packages/\(id.uuidString)/files/\(fileID.uuidString)", method: "DELETE", accepting: 404)
    }

    func changeCarrier(
        id: UUID,
        carrier: CarrierID,
        trackingURL: String?,
        dpdPostcode: String?,
        dpdPostcodeCountry: String?,
        phoneDigits: String? = nil,
        providerPostcode: String? = nil
    ) async throws -> ChangePackageCarrierResponse {
        try await request(
            "/api/packages/\(id.uuidString)/carrier",
            method: "PATCH",
            body: ChangePackageCarrierRequest(
                carrier: carrier,
                trackingURL: trackingURL,
                dpdPostcode: dpdPostcode,
                dpdPostcodeCountry: dpdPostcodeCountry,
                phoneDigits: phoneDigits,
                providerPostcode: providerPostcode
            )
        )
    }

    /// The parcel was opened, seen as of the news its page showed (`newsAt`), or of now without one: the moment the
    /// server kept, which its mark for new updates is measured from.
    func markSeen(id: UUID, newsAt: String?) async throws -> String {
        // The contract names the field `news_at`, and the generated requests go out under their Swift names.
        let response: PackageSeenResponse = try await request(
            "/api/packages/\(id.uuidString)/seen",
            method: "POST",
            body: newsAt.map { ["news_at": $0] }
        )
        return response.seenAt
    }

    /// The owner's answer about one parcel under two numbers: merge a suggested pair, keep them apart, undo a merge or
    /// close its line. Returns the parcel kept after a merge, and this one otherwise.
    func answerSameParcel(id: UUID, answer: SameParcelRequestAnswer) async throws -> Parcel {
        try await request("/api/packages/\(id.uuidString)/same-parcel", method: "POST", body: SameParcelRequest(answer: answer))
    }

    func setMuted(id: UUID, muted: Bool) async throws -> Parcel {
        try await request(
            "/api/packages/\(id.uuidString)/notifications",
            method: "PATCH",
            body: PackageNotificationRequest(muted: muted)
        )
    }

    /// The parcel's delivery email alone: its notifications stay as they are.
    func setEmailMuted(id: UUID, muted: Bool) async throws -> Parcel {
        try await request(
            "/api/packages/\(id.uuidString)/notifications",
            method: "PATCH",
            body: PackageNotificationRequest(emailMuted: muted)
        )
    }

    func archive(id: UUID) async throws {
        let _: OKResponse = try await request("/api/packages/\(id.uuidString)", method: "DELETE")
    }

    func restore(id: UUID) async throws -> Parcel {
        try await request("/api/packages/\(id.uuidString)/restore", method: "POST")
    }

    /// Its owner says the parcel came (`markPackageDelivered`): marked again, it keeps its first moment.
    func markDelivered(id: UUID) async throws -> Parcel {
        try await request("/api/packages/\(id.uuidString)/delivered", method: "PUT")
    }

    /// Takes the owner's mark back (`unmarkPackageDelivered`).
    func unmarkDelivered(id: UUID) async throws -> Parcel {
        try await request("/api/packages/\(id.uuidString)/delivered", method: "DELETE")
    }

    func permanentlyDelete(id: UUID) async throws {
        let _: OKResponse = try await request(
            "/api/packages/\(id.uuidString)/permanent",
            method: "DELETE"
        )
    }

    /// Queues a check of every parcel; follow it with `waitForJobs`.
    func queueRefreshAll() async throws -> [UUID] {
        let queued: QueueResponse = try await request("/api/sync", method: "POST")
        return queued.jobIDs
    }

    func refresh(id: UUID) async throws {
        let generation = session.generation
        let queued: QueueResponse = try await request(
            "/api/packages/\(id.uuidString)/sync",
            method: "POST"
        )
        try session.checkGeneration(generation)
        try await waitForJobs(queued.jobIDs)
    }

    func waitForJobs(_ jobIds: [UUID]) async throws {
        let generation = session.generation
        var pending = Set(jobIds)
        let deadline = Date().addingTimeInterval(120)
        var interval: TimeInterval = 1
        while !pending.isEmpty && Date() < deadline {
            try session.checkGeneration(generation)
            var retryAfter: TimeInterval = 0
            do {
                let ids = Array(pending.prefix(20))
                let query = ids.map(\.uuidString).joined(separator: ",")
                let response: SyncJobListResponse = try await request("/api/sync/jobs?ids=\(query)")
                try session.checkGeneration(generation)
                guard Set(response.jobs.map(\.id)) == Set(ids) else {
                    throw DeliveryAPIError.invalidResponse
                }
                for job in response.jobs {
                    if job.status == .failed || (job.result?.errors ?? 0) > 0 {
                        if let error = job.error { throw DeliveryAPIError.service(error) }
                        throw DeliveryAPIError.refreshFailed
                    }
                    if job.status == .succeeded { pending.remove(job.id) }
                }
            } catch DeliveryAPIError.rateLimited(let seconds) {
                retryAfter = seconds
            }
            if pending.isEmpty { return }
            try await Task.sleep(for: .seconds(min(max(interval, retryAfter), max(0, deadline.timeIntervalSinceNow))))
            interval = min(interval * 1.5, 10)
        }
        if !pending.isEmpty { throw DeliveryAPIError.refreshTimeout }
    }

    /// Which of the jobs, at most twenty, are still queued or running: one the server no longer knows has ended.
    func runningJobs(_ jobIDs: [UUID]) async throws -> Set<UUID> {
        let query = jobIDs.prefix(20).map(\.uuidString).joined(separator: ",")
        let response: SyncJobListResponse = try await request("/api/sync/jobs?ids=\(query)")
        return Set(response.jobs.filter { $0.status == .queued || $0.status == .running }.map(\.id))
    }

    func notificationPreferences() async throws -> NotificationPreferences {
        try await request("/api/push/preferences")
    }

    /// Saves the display choices that changed, and the phone's time zone, which the delivery email and the
    /// notifications write their times in, as the web's and Android's saves do.
    func saveDisplayPreferences(
        markNewUpdates: Bool? = nil, showPeekAi: Bool? = nil, clock: NotificationPreferencesClock? = nil,
        distance: NotificationPreferencesDistance? = nil, timezone: String = TimeZone.current.identifier
    ) async throws -> NotificationPreferences {
        struct Patch: Encodable {
            let markNewUpdates: Bool?
            let showPeekAi: Bool?
            let clock: NotificationPreferencesClock?
            let distance: NotificationPreferencesDistance?
            let timezone: String
        }
        return try await request("/api/push/preferences", method: "PATCH",
                                 body: Patch(markNewUpdates: markNewUpdates, showPeekAi: showPeekAi, clock: clock, distance: distance,
                                             timezone: timezone))
    }

    /// Saves the events alone, and clears the retired quiet hours: the delivery email and the display choices save
    /// on their own, so a change made to them elsewhere stays.
    func saveNotificationEvents(_ stages: [NotificationStage], timezone: String) async throws -> NotificationPreferences {
        struct Patch: Encodable {
            let enabledStages: [NotificationStage]
            let timezone: String
            enum CodingKeys: String, CodingKey { case enabledStages, quietHoursStart, quietHoursEnd, timezone }
            func encode(to encoder: Encoder) throws {
                var container = encoder.container(keyedBy: CodingKeys.self)
                try container.encode(enabledStages, forKey: .enabledStages)
                try container.encodeNil(forKey: .quietHoursStart)
                try container.encodeNil(forKey: .quietHoursEnd)
                try container.encode(timezone, forKey: .timezone)
            }
        }
        return try await request("/api/push/preferences", method: "PATCH", body: Patch(enabledStages: stages, timezone: timezone))
    }

    /// Saves the account's delivery postcode from Settings, or clears it (nil); the other preferences stay.
    func saveDeliveryPostcode(_ value: DeliveryPostcode?) async throws -> NotificationPreferences {
        try await request("/api/push/preferences", method: "PATCH", body: DeliveryPostcodePatch(deliveryPostcode: value))
    }

    /// Switches the delivery email alone, so events chosen elsewhere stay.
    func saveEmailOnDelivery(_ enabled: Bool, timezone: String) async throws -> NotificationPreferences {
        struct Patch: Encodable {
            let emailOnDelivery: Bool
            let timezone: String
        }
        return try await request("/api/push/preferences", method: "PATCH", body: Patch(emailOnDelivery: enabled, timezone: timezone))
    }

    /// The name the account's device list shows for this one.
    private static var deviceName: String {
        #if os(macOS)
        Host.current().localizedName ?? "Mac"
        #else
        UIDevice.current.name
        #endif
    }

    func registerNativePushToken(
        _ token: String,
        installationID: UUID,
        language: AppLanguage,
        sendTest: Bool
    ) async throws -> Bool {
        var device = NativePushDeviceRequest(
            token: token,
            installationID: installationID,
            environment: .current,
            locale: NativePushLocale(language),
            deviceName: Self.deviceName,
            sendTest: sendTest
        )
        if let relay = configuration.pushRelay { device = try await relay.relayed(device) }
        let response: PushSubscriptionResponse = try await request("/api/push/devices", method: "POST", body: device)
        return response.testSent
    }

    func unregisterNativePushToken(_ token: String) async throws {
        var removal = DeleteNativePushDeviceRequest(token: token)
        if let relay = configuration.pushRelay {
            guard let relayed = try relay.relayed(removal) else { return }
            removal = relayed
        }
        let _: OKResponse = try await request("/api/push/devices", method: "DELETE", body: removal)
    }

    func registerLiveActivityDevice(
        token: String,
        installationID: UUID,
        language: AppLanguage,
        revocationToken: String
    ) async throws {
        #if DEBUG
        let environment = NativePushEnvironment.development
        #else
        let environment = NativePushEnvironment.production
        #endif
        let _: OKResponse = try await request(
            "/api/live-activities/devices",
            method: "POST",
            body: LiveActivityDeviceRequest(
                installationID: installationID,
                token: token,
                environment: environment,
                locale: NativePushLocale(rawValue: language.rawValue) ?? .en,
                revocationToken: revocationToken
            )
        )
    }

    func unregisterLiveActivityDevice(installationID: UUID) async throws {
        let _: OKResponse = try await request(
            "/api/live-activities/devices",
            method: "DELETE",
            body: DeleteLiveActivityDeviceRequest(installationID: installationID)
        )
    }

    func registerLiveActivityUpdateToken(
        activityID: String,
        parcelID: UUID,
        token: String,
        installationID: UUID,
        language: AppLanguage
    ) async throws {
        #if DEBUG
        let environment = NativePushEnvironment.development
        #else
        let environment = NativePushEnvironment.production
        #endif
        let _: OKResponse = try await request(
            "/api/live-activities/activities",
            method: "POST",
            body: LiveActivityUpdateTokenRequest(
                installationID: installationID,
                activityID: activityID,
                parcelID: parcelID,
                token: token,
                environment: environment,
                locale: NativePushLocale(rawValue: language.rawValue) ?? .en
            )
        )
    }

    func unregisterLiveActivityUpdateToken(
        activityID: String,
        installationID: UUID
    ) async throws {
        let _: OKResponse = try await request(
            "/api/live-activities/activities",
            method: "DELETE",
            body: DeleteLiveActivityUpdateTokenRequest(
                installationID: installationID,
                activityID: activityID
            )
        )
    }

    func exportAccount() async throws -> Data {
        try await rawRequest("/api/account/export").0
    }

    /// The account's forwarding address for adding parcels by email. Nil when the server offers none to this account:
    /// it answers 404 until the feature is set up and open to it.
    func addByEmail() async throws -> AddByEmailResponse? {
        let (data, response) = try await rawRequest("/api/account/inbox", accepting: 404)
        return response.statusCode == 404 ? nil : try AddByEmailOffer.decode(data)
    }

    /// Makes the address, or a new one in its place when `renew` is set: the old one stops working at once.
    func openAddByEmail(renew: Bool) async throws -> AddByEmailResponse {
        let body = try JSONEncoder.deliveryTracker.encode(renew ? ["renew": true] : [String: Bool]())
        return try AddByEmailOffer.decode(try await rawRequest("/api/account/inbox", method: "POST", body: body).0)
    }

    /// Switches the notification of each parcel an email adds on or off. The server answers 404 when the account has no
    /// address.
    func setAddByEmailNotify(_ notify: Bool) async throws -> AddByEmailResponse {
        let body = try JSONEncoder.deliveryTracker.encode(["notify": notify])
        return try AddByEmailOffer.decode(try await rawRequest("/api/account/inbox", method: "PATCH", body: body).0)
    }

    /// Switches on or off what an email says going on its parcel's note. The server answers 404 when the account has no
    /// address.
    func setAddByEmailNotes(_ on: Bool) async throws -> AddByEmailResponse {
        let body = try JSONEncoder.deliveryTracker.encode(["emailNotes": on])
        return try AddByEmailOffer.decode(try await rawRequest("/api/account/inbox", method: "PATCH", body: body).0)
    }

    /// Turns adding by email off: emails to the address are dropped. The answer has no body.
    func closeAddByEmail() async throws {
        _ = try await rawRequest("/api/account/inbox", method: "DELETE")
    }

    /// Peek's address for assistants and the ones connected to the account. Nil when assistants may connect to no
    /// account or not to this one: the server answers 404.
    func assistants() async throws -> AssistantsResponse? {
        let (data, response) = try await rawRequest("/api/account/assistants", accepting: 404)
        return response.statusCode == 404 ? nil : try AssistantsOffer.decode(data)
    }

    /// Switches the notification of each parcel an assistant adds on or off, and answers the offer again.
    func setAssistantsNotify(_ on: Bool) async throws -> AssistantsResponse {
        let body = try JSONEncoder.deliveryTracker.encode(["notifyAdded": on])
        return try AssistantsOffer.decode(try await rawRequest("/api/account/assistants", method: "PATCH", body: body).0)
    }

    /// Disconnects an assistant: its tokens stop working at once. One already gone counts as done.
    func revokeAssistant(_ id: UUID) async throws {
        _ = try await rawRequest("/api/account/assistants/\(id.uuidString.lowercased())", method: "DELETE", accepting: 404)
    }

    /// Import from shops' rules for the account (`ShopImport.swift`), in the format this version reads; `tag`, the last
    /// answer's ETag, makes an unchanged answer a 304. The server answers 404 to an account it isn't open to.
    func readShopImport(tag: String?) async throws -> ShopImportAnswer {
        let headers = tag.map { [Self.ifNoneMatch: $0] } ?? [:]
        let (data, response) = try await rawRequest("/api/account/shop-import?schema=\(ShopImportRules.readSchema)",
                                                    accepting: 404, headers: headers)
        switch response.statusCode {
        case 404: return .closed
        case 304: return .unchanged
        default:
            let read = try ShopImportResponseReader.read(data)
            return .rules(read.value, tag: response.value(forHTTPHeaderField: "ETag"), served: read.served)
        }
    }

    /// What the phone read on the Track page of `id`, a parcel it follows from the reader's shop account: the server
    /// keeps it as the parcel's status. The answer's parcel is set aside: the next list brings it.
    func sendShopReading(_ id: UUID, _ value: ShopReadingRequest) async throws {
        let body = try JSONEncoder.deliveryTracker.encode(value)
        _ = try await rawRequest("/api/packages/\(id.uuidString.lowercased())/shop-reading", method: "POST", body: body)
    }

    /// How a read went (`ShopRead.report`), counted for the shop's health: with the census of a page it failed on or
    /// didn't understand.
    func sendShopRead(_ value: ShopReadResultRequest) async throws {
        let body = try JSONEncoder.deliveryTracker.encode(value)
        _ = try await rawRequest("/api/account/shop-import/reads", method: "POST", body: body)
    }

    /// A page of a shop's site the reader chose to send, masked on this device (`ShopRead.sample`): whether Peek kept
    /// it, false once the day's pages are in. A shop that takes none now (409), a page too big (413) and too many sent
    /// this hour (429) are errors.
    func sendShopPage(_ value: ShopPageSampleRequest) async throws -> Bool {
        let body = try JSONEncoder.deliveryTracker.encode(value)
        let (data, _) = try await rawRequest("/api/account/shop-import/samples", method: "POST", body: body, timeout: 90)
        return try JSONDecoder().decode(ShopPageSampleResponse.self, from: data).kept
    }

    /// The request header that sends back an answer's ETag, so that an unchanged answer comes back as a bodiless 304.
    private static let ifNoneMatch = "If-None-Match"

    /// The account's waits for shops to ship (`ShopWaits.swift`).
    func shopWaits() async throws -> [ShopWait] {
        try ShopWaitsOffer.decode(try await rawRequest("/api/shop-waits").0)
    }

    /// What a text's shop links name, read for the account (`ShopLinks.swift`). The text is the links alone.
    func readShopLink(_ links: String) async throws -> ShopLinkAnswer {
        let body = try JSONEncoder.deliveryTracker.encode(ShopLinkRequest(text: links))
        return try ShopLinkAnswer.decode(try await rawRequest("/api/shop-links", method: "POST", body: body).0)
    }

    /// Waits for the parcels of the text's shop links, named `label`, and answers the waits kept for them: none when
    /// the account's waits are full.
    func keepShopWait(_ links: String, label: String) async throws -> [ShopWait] {
        let body = try JSONEncoder.deliveryTracker.encode(ShopWaitRequest(text: links, label: label))
        return try ShopWaitsOffer.decode(try await rawRequest("/api/shop-waits", method: "POST", body: body).0)
    }

    /// What a text's shop links name, read without sign-in or cookies, as the app's other requests without an account
    /// are sent: a JSON body, and neither `Origin` nor `Sec-Fetch-Site`, which the service refuses from another site.
    static func publicShopLink(_ links: String, configuration: AppConfiguration = .current, transport: URLSession = .shared) async throws -> ShopLinkAnswer {
        var request = URLRequest(url: configuration.apiBaseURL.appending(path: "api/public/shop-links"),
                                 cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 30)
        request.httpMethod = "POST"
        request.httpShouldHandleCookies = false
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.namePeekInputs()
        request.httpBody = try JSONEncoder.deliveryTracker.encode(ShopLinkRequest(text: links))
        let (data, response): (Data, URLResponse)
        do { (data, response) = try await transport.data(for: request) } catch { throw Maintenance.failure(error) }
        guard let response = response as? HTTPURLResponse else { throw DeliveryAPIError.invalidResponse }
        switch response.statusCode {
        case 200: return try ShopLinkAnswer.decode(data)
        case 429: throw DeliveryAPIError.rateLimited(retryAfterSeconds(response.value(forHTTPHeaderField: "Retry-After")))
        default: throw Maintenance.serverDown(data, response) ?? DeliveryAPIError.serviceFailed(response.statusCode)
        }
    }

    /// Stops waiting for a shop to ship. One already gone counts as removed.
    func removeShopWait(id: UUID) async throws {
        _ = try await rawRequest("/api/shop-waits/\(id.uuidString.lowercased())", method: "DELETE", accepting: 404)
    }

    /// The account's orders without a tracking number yet, oldest first, the archived ones too (`archived_at`)
    /// (`ParcelOrders.swift`).
    func orders() async throws -> [ParcelOrder] {
        let response: ParcelOrdersResponse = try await request("/api/orders?include=archived")
        return response.orders
    }

    /// Archives an order: it leaves the list for the archive, and no longer counts as an open parcel.
    func archiveOrder(id: UUID) async throws -> ParcelOrder {
        try await request("/api/orders/\(id.uuidString.lowercased())/archive", method: "POST")
    }

    /// Brings an archived order back to the list; refused (409) while the account follows as many open parcels as it may.
    func restoreOrder(id: UUID) async throws -> ParcelOrder {
        try await request("/api/orders/\(id.uuidString.lowercased())/restore", method: "POST")
    }

    /// Keeps an order named `label`, with no number yet, and what a shop's import knows of it.
    func keepOrder(label: String, details: ShopOrderDetails? = nil) async throws -> ParcelOrder {
        try await request("/api/orders", method: "POST", body: ParcelOrderKeep(label: label, details: details))
    }

    /// Brings an order a guest kept on this iPhone into the account (`from_device`), with its note, shop, day and stage:
    /// kept, with the id the account gave it where its answer says, or not kept when the account has no room for it (409).
    func moveOrder(_ order: ParcelOrder) async throws -> (kept: Bool, id: UUID?) {
        let body = try JSONEncoder.deliveryTracker.encode(ParcelOrderKeep(moving: order))
        let (data, response) = try await rawRequest("/api/orders", method: "POST", body: body, accepting: 409)
        guard response.statusCode != 409 else { return (false, nil) }
        let id = ((try? JSONSerialization.jsonObject(with: data)) as? [String: Any])?["id"] as? String
        return (true, id.flatMap(UUID.init(uuidString:)))
    }

    /// Renames an order and sets its note; no note deletes the one it had.
    func changeOrder(id: UUID, label: String, note: String?) async throws -> ParcelOrder {
        try await request("/api/orders/\(id.uuidString.lowercased())", method: "PATCH", body: ParcelOrderChange(label: label, note: note))
    }

    /// Deletes an order for good. One already gone counts as deleted.
    func removeOrder(id: UUID) async throws {
        _ = try await rawRequest("/api/orders/\(id.uuidString.lowercased())", method: "DELETE", accepting: 404)
    }

    /// Adds the order's number as Add adds a parcel: the parcel takes the order's place, its name and its note.
    func addNumber(toOrder id: UUID, _ input: CreatePackageRequest) async throws -> CreatePackageResponse {
        try await request("/api/orders/\(id.uuidString.lowercased())/number", method: "POST", body: input)
    }

    func deleteAccount(confirmation: String, appleAuthorizationCode: String? = nil) async throws {
        let _: OKResponse = try await request(
            "/api/account",
            method: "DELETE",
            body: DeleteAccountRequest(confirmation: confirmation, appleAuthorizationCode: appleAuthorizationCode)
        )
    }

    private func request<T: Decodable & Sendable, Body: Encodable>(
        _ path: String,
        method: String = "GET",
        body: Body?
    ) async throws -> T {
        let encoded = try body.map { try JSONEncoder.deliveryTracker.encode($0) }
        let (data, _) = try await rawRequest(path, method: method, body: encoded)
        do {
            return try await Self.decode(T.self, from: data)
        } catch {
            throw DeliveryAPIError.invalidResponse
        }
    }

    private func request<T: Decodable & Sendable>(
        _ path: String,
        method: String = "GET"
    ) async throws -> T {
        try await request(path, method: method, body: Optional<String>.none)
    }

    /// A full parcel list with its histories is large; decode it off the main thread.
    @concurrent
    private nonisolated static func decode<T: Decodable & Sendable>(_ type: T.Type, from data: Data) async throws -> T {
        try JSONDecoder.deliveryTracker.decode(type, from: data)
    }

    /// `accepted`: a status besides 2xx that the caller reads itself, such as a 404 that means "not offered".
    /// `contentType` and `headers`: a body that isn't JSON, such as a file's bytes. `refusal`: the error for a refusal the
    /// caller words itself, by status and the service's error.
    private func performRawRequest(
        _ path: String,
        method: String = "GET",
        body: Data? = nil,
        accepting accepted: Int? = nil,
        contentType: String = "application/json",
        headers: [String: String] = [:],
        timeout: TimeInterval = 30,
        refusal: (@Sendable (Int, ErrorResponse?) -> Error)? = nil
    ) async throws -> (Data, HTTPURLResponse) {
        let generation = session.generation
        try session.checkGeneration(generation)
        guard session.user != nil else { throw DeliveryAPIError.authenticationExpired }
        guard let url = URL(string: path, relativeTo: configuration.apiBaseURL)?.absoluteURL else {
            throw DeliveryAPIError.invalidResponse
        }

        let send: NativeVerification.Send = { [transport] request in
            let (data, response): (Data, URLResponse)
            do { (data, response) = try await transport.data(for: request) } catch { throw Maintenance.failure(error) }
            guard let http = response as? HTTPURLResponse else { throw DeliveryAPIError.invalidResponse }
            return (data, http)
        }
        let signs = Self.signsWithAppAttest(path, method: method)

        func perform(token: String?) async throws -> (Data, HTTPURLResponse) {
            try session.checkGeneration(generation)
            var request = URLRequest(url: url)
            request.httpMethod = method
            request.httpBody = body
            request.cachePolicy = .reloadIgnoringLocalAndRemoteCacheData
            request.timeoutInterval = timeout
            request.setValue("XMLHttpRequest", forHTTPHeaderField: "X-Requested-With")
            request.setValue("application/json", forHTTPHeaderField: "Accept")
            request.namePeekInputs()
            if body != nil { request.setValue(contentType, forHTTPHeaderField: "Content-Type") }
            for (name, value) in headers { request.setValue(value, forHTTPHeaderField: name) }
            if let token { request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization") }
            let result = signs
                ? try await verification.sendSignedIn(request, baseURL: configuration.apiBaseURL, using: send)
                : try await send(request)
            try session.checkGeneration(generation)
            // An App Attest refusal says nothing about the session, so it never signs the user out.
            if NativeVerification.needsVerification(result.1) { throw NativeVerificationFailed() }
            return result
        }

        var token = try await session.accessToken()
        try session.checkGeneration(generation)
        var result = try await perform(token: token)
        // Only the service's 401 is about the session: its own 403s ask for the device's check, handled above, and a
        // 403 from the network in front of it, such as a firewall's page, says nothing about the sign-in.
        if result.1.statusCode == 401 {
            token = try await session.accessToken(forceRefresh: true)
            try session.checkGeneration(generation)
            if token != nil { result = try await perform(token: token) }
        }
        try session.checkGeneration(generation)
        if result.1.statusCode == 401 {
            session.forceSignOut()
            throw DeliveryAPIError.authenticationExpired
        }
        // A 304 answers a request that sent its last answer's tag: what it asked for hasn't changed.
        let unchanged = result.1.statusCode == 304 && headers[Self.ifNoneMatch] != nil
        guard (200..<300).contains(result.1.statusCode) || result.1.statusCode == accepted || unchanged else {
            if let down = Maintenance.serverDown(result.0, result.1) { throw down }
            let error = try? JSONDecoder().decode(ErrorResponse.self, from: result.0)
            if result.1.statusCode == 429 {
                if let error, Self.allowanceUsed(error) { throw DeliveryAPIError.allowanceUsed }
                throw DeliveryAPIError.rateLimited(Self.retryAfterSeconds(
                    result.1.value(forHTTPHeaderField: "Retry-After")
                ))
            }
            if let refusal { throw refusal(result.1.statusCode, error) }
            if result.1.statusCode == 409, let packageID = error?.packageID {
                throw DeliveryAPIError.duplicateTracking(packageID)
            }
            if let message = error?.error { throw DeliveryAPIError.service(message) }
            throw DeliveryAPIError.serviceFailed(result.1.statusCode)
        }
        return result
    }

    /// Whether a refusal is the day's allowance used up, which lasts until tomorrow, as the web's `userErrorKey` tells it.
    static func allowanceUsed(_ error: ErrorResponse) -> Bool {
        error.scope == .daily || error.error.range(of: "allowance is used up", options: .caseInsensitive) != nil
    }

    /// Requests that have carriers asked or checks queued; the server counts their App Attest signatures.
    static func signsWithAppAttest(_ path: String, method: String) -> Bool {
        guard method == "POST" else { return false }
        let parts = path.split(separator: "/")
        return ["/api/packages", "/api/carriers/detect", "/api/sync"].contains(path)
            || (parts.count == 4 && parts[0] == "api" && parts[1] == "packages" && UUID(uuidString: String(parts[2])) != nil && parts[3] == "sync")
            // An order's number is added as Add adds one.
            || (parts.count == 4 && parts[0] == "api" && parts[1] == "orders" && UUID(uuidString: String(parts[2])) != nil && parts[3] == "number")
    }

    private func rawRequest(
        _ path: String, method: String = "GET", body: Data? = nil, accepting accepted: Int? = nil,
        contentType: String = "application/json", headers: [String: String] = [:], timeout: TimeInterval = 30,
        refusal: (@Sendable (Int, ErrorResponse?) -> Error)? = nil
    ) async throws -> (Data, HTTPURLResponse) {
        // A file's bytes are never read for the counts.
        let event = contentType == "application/json" ? AnalyticsCatalog.bundled?.event(path: path, method: method, body: body) : nil
        do {
            let result = try await performRawRequest(path, method: method, body: body, accepting: accepted, contentType: contentType,
                                                     headers: headers, timeout: timeout, refusal: refusal)
            if let event { DeliveryAnalytics.shared.action(event, result.1.statusCode == 202 ? .accepted : .success) }
            return result
        } catch {
            if let event, !error.isCancellation { DeliveryAnalytics.shared.action(event, .error) }
            throw error
        }
    }

    nonisolated static func retryAfterSeconds(_ value: String?, now: Date = Date()) -> TimeInterval {
        guard let value else { return 0 }
        if let seconds = TimeInterval(value), seconds.isFinite { return max(0, seconds) }
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.timeZone = TimeZone(secondsFromGMT: 0)
        formatter.dateFormat = "EEE, dd MMM yyyy HH:mm:ss zzz"
        return max(0, formatter.date(from: value)?.timeIntervalSince(now) ?? 0)
    }
}


/// Contains only a capability to DELETE one registration, never login credentials.
/// Persist before sending registration so even an interrupted response is recoverable.
@MainActor
final class LiveActivityRevocations {
    struct Registration: Codable, Equatable {
        let ownerID: UUID
        let installationID: UUID
        let revocationToken: String
        var pending: Bool
    }

    private let persistence: any SessionPersistence
    private let configuration: AppConfiguration
    private let transport: URLSession
    private var registrations: [Registration]
    private var retryTask: Task<Void, Never>?

    /// Each server's registrations are kept apart (`AppConfiguration.storageSuffix`).
    static func persistenceService(_ configuration: AppConfiguration) -> String {
        "com.plhery.PeekDeliveryTracker.liveActivityRevocations" + configuration.storageSuffix
    }

    init(configuration: AppConfiguration, transport: URLSession = .shared, persistence: (any SessionPersistence)? = nil) {
        self.configuration = configuration
        self.transport = transport
        let persistence = persistence ?? KeychainStore(service: Self.persistenceService(configuration))
        self.persistence = persistence
        registrations = persistence.load() ?? []
    }

    func registration(ownerID: UUID, installationID: UUID) throws -> Registration {
        if let existing = registrations.first(where: { !$0.pending && $0.ownerID == ownerID && $0.installationID == installationID }) {
            return existing
        }
        let token = (UUID().uuidString + UUID().uuidString).replacingOccurrences(of: "-", with: "").lowercased()
        let value = Registration(ownerID: ownerID, installationID: installationID, revocationToken: token, pending: false)
        try persist(registrations + [value])
        return value
    }

    func queue(except ownerID: UUID? = nil) throws {
        let queued = registrations.map { value in
            var value = value
            if value.ownerID != ownerID { value.pending = true }
            return value
        }
        // Polls with Live Activities off ask again every time; skip the Keychain write.
        guard queued != registrations else { return }
        try persist(queued)
    }

    private func persist(_ values: [Registration]) throws {
        try persistence.save(values)
        registrations = values
    }

    func drain() async {
        for value in registrations where value.pending {
            if Task.isCancelled { return }
            do {
                var request = URLRequest(url: configuration.apiBaseURL.appending(path: "api/live-activities/revoke"))
                request.httpMethod = "POST"
                request.timeoutInterval = 10
                request.cachePolicy = .reloadIgnoringLocalAndRemoteCacheData
                request.setValue("application/json", forHTTPHeaderField: "Content-Type")
                request.httpBody = try JSONEncoder.deliveryTracker.encode(RevokeLiveActivityDeviceRequest(
                    installationID: value.installationID, revocationToken: value.revocationToken
                ))
                let (_, response) = try await transport.data(for: request)
                guard let response = response as? HTTPURLResponse, (200...299).contains(response.statusCode) else { continue }
                try persist(registrations.filter { $0.revocationToken != value.revocationToken })
            } catch { /* Keep the durable revocation for a later network opportunity. */ }
        }
    }

    func retry() {
        guard retryTask == nil, registrations.contains(where: \.pending) else { return }
        retryTask = Task { [weak self] in
            while let self, !Task.isCancelled {
                await self.drain()
                if !self.registrations.contains(where: \.pending) { break }
                do { try await Task.sleep(for: .seconds(30)) } catch { break }
            }
            self?.retryTask = nil
        }
    }
}

extension NativePushEnvironment {
    /// The APNs environment this build's tokens belong to.
    static var current: NativePushEnvironment {
        #if DEBUG
        .development
        #else
        .production
        #endif
    }
}

extension NativePushLocale {
    /// The language notifications are written in: the app's own.
    init(_ language: AppLanguage) {
        self = NativePushLocale(rawValue: language.rawValue) ?? .en
    }
}

/// The save of the account's delivery postcode alone: the postcode and its country, or null, which clears it. A save
/// that leaves the key out, as every other one does, keeps it.
struct DeliveryPostcodePatch: Encodable {
    let deliveryPostcode: DeliveryPostcode?

    enum CodingKeys: String, CodingKey { case deliveryPostcode }

    func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        if let deliveryPostcode { try container.encode(deliveryPostcode, forKey: .deliveryPostcode) }
        else { try container.encodeNil(forKey: .deliveryPostcode) }
    }
}
