import CryptoKit
import Foundation
import UserNotifications

/// A notice another server sends this device through Peek's relay. The server encrypts it to this device's Web Push keys
/// (RFC 8291, aes128gcm) as it would for any UnifiedPush device, and the relay passes it on as `sealed`, beside a line
/// the device shows when it can't open it. Only this device holds the keys: one set for each server it uses, in the
/// App Group's container, so that the notification service opens what the app registered for.
enum SealedPush {
    /// This device's Web Push keys for one server: its P-256 private key and 16 bytes of auth secret.
    struct Keys: Codable, Equatable, Sendable {
        var privateKey: Data
        var auth: Data

        static func make() -> Keys {
            var auth = Data(count: 16)
            auth.withUnsafeMutableBytes { _ = SecRandomCopyBytes(kSecRandomDefault, 16, $0.baseAddress!) }
            return Keys(privateKey: P256.KeyAgreement.PrivateKey().rawRepresentation, auth: auth)
        }

        /// The public key a server encrypts to, uncompressed, in unpadded base64url (`p256dh`).
        var p256dh: String? {
            (try? P256.KeyAgreement.PrivateKey(rawRepresentation: privateKey)).map { SealedPush.base64URL($0.publicKey.x963Representation) }
        }

        var authString: String { SealedPush.base64URL(auth) }
    }

    /// The fields of a relayed notice (`title`, `body`, `parcel_id`, …, as FCM data holds them) once opened with any of
    /// the keys, or nil for a push that isn't one or that none of them opens.
    static func fields(_ userInfo: [AnyHashable: Any], keys: some Collection<Keys>) -> [String: String]? {
        guard let sealed = (userInfo["sealed"] as? String).flatMap(data(base64URL:)) else { return nil }
        for set in keys {
            if let plain = open(sealed, with: set),
               let fields = try? JSONDecoder().decode([String: String].self, from: plain) { return fields }
        }
        return nil
    }

    /// Puts a relayed notice's own words in place of the relay's line, and its fields where the app looks for them on a
    /// tap. A push that isn't one, or that none of the keys opens, stays as it came.
    static func reveal(_ content: UNMutableNotificationContent, keys: some Collection<Keys>) {
        var userInfo = content.userInfo
        guard let fields = fields(userInfo, keys: keys) else { return }
        if let title = fields["title"] { content.title = title }
        if let body = fields["body"] { content.body = body }
        if let thread = fields["parcel_id"] ?? fields["link_id"] { content.threadIdentifier = thread }
        for (key, value) in fields where key != "title" && key != "body" { userInfo[key] = value }
        userInfo["sealed"] = nil
        content.userInfo = userInfo
    }

    /// A Web Push message in a single aes128gcm record (RFC 8188) opened with the keys it was encrypted to (RFC 8291), or
    /// nil when it isn't one or they aren't its keys.
    static func open(_ message: Data, with keys: Keys) -> Data? {
        let bytes = [UInt8](message)
        guard bytes.count > 21 else { return nil }
        let salt = Data(bytes[0..<16])
        let recordSize = bytes[16..<20].reduce(0) { $0 << 8 | Int($1) }
        let idLength = Int(bytes[20])
        guard idLength == 65, bytes.count > 21 + idLength + 16, bytes.count - 21 - idLength <= recordSize,
              let receiver = try? P256.KeyAgreement.PrivateKey(rawRepresentation: keys.privateKey),
              let sender = try? P256.KeyAgreement.PublicKey(x963Representation: Data(bytes[21..<(21 + idLength)])),
              let shared = try? receiver.sharedSecretFromKeyAgreement(with: sender) else { return nil }
        let info = Data("WebPush: info".utf8) + [0] + receiver.publicKey.x963Representation + sender.x963Representation
        let secret = shared.hkdfDerivedSymmetricKey(using: SHA256.self, salt: keys.auth, sharedInfo: info, outputByteCount: 32)
        let key = HKDF<SHA256>.deriveKey(inputKeyMaterial: secret, salt: salt, info: Data("Content-Encoding: aes128gcm".utf8) + [0],
                                         outputByteCount: 16)
        let nonce = HKDF<SHA256>.deriveKey(inputKeyMaterial: secret, salt: salt, info: Data("Content-Encoding: nonce".utf8) + [0],
                                           outputByteCount: 12)
        let record = Data(bytes[(21 + idLength)...])
        guard let box = try? AES.GCM.SealedBox(
                nonce: AES.GCM.Nonce(data: nonce.withUnsafeBytes { Data($0) }),
                ciphertext: record.dropLast(16), tag: record.suffix(16)),
              var plain = try? AES.GCM.open(box, using: key) else { return nil }
        // The last record ends with 2, then any padding of zeros.
        while plain.last == 0 { plain.removeLast() }
        guard plain.last == 2 else { return nil }
        return plain.dropLast()
    }

    // MARK: - The keys this device holds

    /// The file that holds each server's keys, by the server's storage suffix, in the App Group's container.
    static func keysFile(bundle: Bundle = .main) -> URL? {
        guard let group = bundle.object(forInfoDictionaryKey: "SDTAppGroupIdentifier") as? String, !group.isEmpty else { return nil }
        return FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group)?.appending(path: "relay-keys.json")
    }

    static func storedKeys(in file: URL?) -> [String: Keys] {
        guard let file else { return [:] }
        return (try? keptKeys(in: file)) ?? [:]
    }

    /// The keys kept in `file`: none without the file, and an error when it is there but can't be read, such as before
    /// the device's first unlock, so that the app neither makes keys over it nor takes a registration off on a guess.
    static func keptKeys(in file: URL) throws -> [String: Keys] {
        guard FileManager.default.fileExists(atPath: file.path) else { return [:] }
        return try JSONDecoder().decode([String: Keys].self, from: Data(contentsOf: file))
    }

    /// Keeps a server's keys, or forgets them with nil.
    static func save(_ keys: Keys?, for suffix: String, in file: URL?) throws {
        guard let file else { return }
        var stored = try keptKeys(in: file)
        stored[suffix] = keys
        if stored.isEmpty {
            try? FileManager.default.removeItem(at: file)
            return
        }
        try JSONEncoder().encode(stored).write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    static func base64URL(_ data: Data) -> String {
        data.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_")
            .replacingOccurrences(of: "=", with: "")
    }

    static func data(base64URL text: String) -> Data? {
        var base64 = text.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        base64 += String(repeating: "=", count: (4 - base64.count % 4) % 4)
        return Data(base64Encoded: base64)
    }
}
