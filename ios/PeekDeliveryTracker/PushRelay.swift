import CryptoKit
import Foundation

/// Peek's relay, for a server that can't notify this app itself, once the reader turned it on (Settings › Server). The
/// server sends this device's notices as Web Push to an endpoint Peek's own server made for it, which passes them on
/// through APNs unread; the notification service opens them (`SealedPush`). The server knows the device by a token
/// derived from its APNs token and the keys it encrypts to; Peek's server knows the APNs token, sealed in the endpoint,
/// and never what a notice says.
///
/// Such a server never gets the APNs token itself. Its removals go through the relay's token even once the relay is off,
/// so that a registration left by a round under way, or by a link forgotten while the server was out of reach, still
/// comes off; the keys stay on the device for that, and for the relay turned on again.
struct PushRelay: Sendable {
    /// The server's Web Push key while the relay is on; nil once off, when only removals go through.
    let serverKey: String?
    /// The server's `AppConfiguration.storageSuffix`: each server has its own keys.
    let suffix: String
    var keysFile: URL? = SealedPush.keysFile()
    /// The build's own server, which relays.
    var relay: URL = AppConfiguration.builtIn.apiBaseURL
    var transport: URLSession = .shared

    var isOn: Bool { serverKey != nil }

    static let choiceKey = "sdt.pushRelay"

    /// Whether the reader turned the relay on for a server, by its storage suffix.
    static func chosen(for suffix: String, defaults: UserDefaults = .standard) -> Bool {
        defaults.bool(forKey: choiceKey + suffix)
    }

    static func choose(_ on: Bool, for suffix: String, defaults: UserDefaults = .standard) {
        if on { defaults.set(true, forKey: choiceKey + suffix) } else { defaults.removeObject(forKey: choiceKey + suffix) }
    }

    /// An APNs token's alert, as the server is asked for it: a UnifiedPush device on the relay's endpoint. Off, the relay
    /// signs nothing up.
    func relayed(_ alert: ParcelAppAlertRequest) async throws -> ParcelAppAlertRequest {
        let device = try await device(alert.token, environment: alert.environment, locale: alert.locale)
        return ParcelAppAlertRequest(token: device.token, environment: .production, preset: alert.preset, locale: alert.locale,
                                     transport: .unifiedpush, endpoint: device.endpoint, keys: device.keys, timezone: alert.timezone)
    }

    func relayed(_ registration: NativePushDeviceRequest) async throws -> NativePushDeviceRequest {
        let device = try await device(registration.token, environment: registration.environment, locale: registration.locale)
        var relayed = registration
        relayed.token = device.token
        relayed.environment = .production
        relayed.transport = .unifiedpush
        relayed.endpoint = device.endpoint
        relayed.keys = device.keys
        return relayed
    }

    /// Nil without keys: nothing was ever signed up through the relay.
    func relayed(_ removal: DeleteParcelAppAlertRequest) throws -> DeleteParcelAppAlertRequest? {
        try storedKeys().map { DeleteParcelAppAlertRequest(token: Self.token(for: removal.token, keys: $0), transport: .unifiedpush) }
    }

    func relayed(_ removal: DeleteNativePushDeviceRequest) throws -> DeleteNativePushDeviceRequest? {
        try storedKeys().map { DeleteNativePushDeviceRequest(token: Self.token(for: removal.token, keys: $0), transport: .unifiedpush) }
    }

    // MARK: - The device as the server knows it

    struct Device: Equatable, Sendable {
        let token: String
        let endpoint: String
        let keys: PushSubscriptionKeys
    }

    /// The relay is off for this server: nothing is signed up through it.
    struct Off: Error {}

    func device(_ token: String, environment: NativePushEnvironment, locale: NativePushLocale) async throws -> Device {
        guard let serverKey else { throw Off() }
        let keys = try keys()
        guard let p256dh = keys.p256dh else { throw DeliveryAPIError.invalidResponse }
        return Device(token: Self.token(for: token, keys: keys),
                      endpoint: try await endpoint(token, serverKey: serverKey, environment: environment, locale: locale),
                      keys: PushSubscriptionKeys(p256dh: p256dh, auth: keys.authString))
    }

    /// The token the server knows the device by for an APNs token: 32 bytes the server can't tell the APNs token from,
    /// another for a new APNs token, as the device's registrations follow it.
    static func token(for apnsToken: String, keys: SealedPush.Keys) -> String {
        let key = HKDF<SHA256>.deriveKey(inputKeyMaterial: SymmetricKey(data: keys.privateKey),
                                         info: Data("peek-push-relay token".utf8), outputByteCount: 32)
        return SealedPush.base64URL(Data(HMAC<SHA256>.authenticationCode(for: Data(apnsToken.utf8), using: key)))
    }

    private static let lock = NSLock()

    private func storedKeys() throws -> SealedPush.Keys? {
        guard let keysFile else { return nil }
        return try Self.lock.withLock { try SealedPush.keptKeys(in: keysFile)[suffix] }
    }

    /// The server's keys, made the first time and kept where the notification service finds them.
    private func keys() throws -> SealedPush.Keys {
        guard let keysFile else { throw DeliveryAPIError.pushTokenUnavailable }
        return try Self.lock.withLock {
            if let kept = try SealedPush.keptKeys(in: keysFile)[suffix] { return kept }
            let made = SealedPush.Keys.make()
            try SealedPush.save(made, for: suffix, in: keysFile)
            return made
        }
    }

    /// The endpoints the relay made, kept for a day: they hold until Peek's server changes its key, which a relaunch or the
    /// next day's registration then follows, so each link's alert needn't ask again.
    private static let endpoints = Endpoints()

    private actor Endpoints {
        var made: [String: (endpoint: String, at: Date)] = [:]
        func get(_ key: String) -> String? {
            guard let kept = made[key], kept.at.timeIntervalSinceNow > -86_400 else { return nil }
            return kept.endpoint
        }
        func set(_ key: String, _ endpoint: String) { made[key] = (endpoint, Date()) }
    }

    private func endpoint(_ token: String, serverKey: String, environment: NativePushEnvironment,
                          locale: NativePushLocale) async throws -> String {
        let key = [relay.absoluteString, serverKey, token, environment.rawValue, locale.rawValue].joined(separator: " ")
        if let made = await Self.endpoints.get(key) { return made }
        var request = URLRequest(url: relay.appending(path: "api/public/relay"),
                                 cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 30)
        request.httpMethod = "POST"
        request.httpShouldHandleCookies = false
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.namePeekInputs()
        request.httpBody = try JSONEncoder.deliveryTracker.encode(PushRelayRequest(
            transport: .apns, token: token, environment: PushRelayRequestEnvironment(rawValue: environment.rawValue),
            serverKey: serverKey, locale: locale.rawValue))
        let (data, response): (Data, URLResponse)
        do { (data, response) = try await transport.data(for: request) } catch { throw Maintenance.failure(error) }
        guard let response = response as? HTTPURLResponse else { throw DeliveryAPIError.invalidResponse }
        guard response.statusCode == 200 else {
            if response.statusCode == 429 {
                throw DeliveryAPIError.rateLimited(response.value(forHTTPHeaderField: "Retry-After").flatMap(TimeInterval.init) ?? 60)
            }
            if let message = (try? JSONDecoder().decode(ErrorResponse.self, from: data))?.error { throw DeliveryAPIError.service(message) }
            throw DeliveryAPIError.serviceFailed(response.statusCode)
        }
        guard let endpoint = (try? JSONDecoder.deliveryTracker.decode(PushRelayResponse.self, from: data))?.endpoint else {
            throw DeliveryAPIError.invalidResponse
        }
        await Self.endpoints.set(key, endpoint)
        return endpoint
    }
}
