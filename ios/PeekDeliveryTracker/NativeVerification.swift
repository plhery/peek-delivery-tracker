import CryptoKit
import DeviceCheck
import Foundation
#if os(iOS)
import UIKit
#endif
import WebKit

struct NativeVerificationFailed: Error {}

/// Apple keeps the private key on the device. These closures also let tests sign synthetic requests.
struct NativeAttestProvider: Sendable {
    var supported: @Sendable () -> Bool
    var generateKey: @Sendable () async throws -> String
    var attest: @Sendable (String, Data) async throws -> Data
    var assert: @Sendable (String, Data) async throws -> Data

    static let live = NativeAttestProvider(
        supported: {
            Bundle.main.object(forInfoDictionaryKey: "SDTAppAttestEnabled") as? String == "YES"
                // A test run never attests: it would register keys with the server the build points at.
                && ProcessInfo.processInfo.environment["XCTestConfigurationFilePath"] == nil
                && DCAppAttestService.shared.isSupported
        },
        generateKey: { try await DCAppAttestService.shared.generateKey() },
        attest: { try await DCAppAttestService.shared.attestKey($0, clientDataHash: $1) },
        assert: { try await DCAppAttestService.shared.generateAssertion($0, clientDataHash: $1) }
    )
}

struct NativeAttestRecord: Codable, Sendable {
    let keyID: String
    let appID: String
    var registered: Bool
}

/// What keeps an installation from asking a server to attest again and again, kept across launches: a pause after a
/// failure, and the server's refusals of this build's registrations in a row (KeystoreAttestation's on Android).
struct NativeAttestBackoff: Codable, Sendable, Equatable {
    /// Until when the server is asked for no attestation.
    var pausedUntil: Date?
    /// Refused registrations in a row on `build`: three stop asking until the system or the app changes.
    var refusals = 0
    var build = ""

    static let maximumRefusals = 3
    static let storageKey = "sdt.appAttest.backoff.v1"

    /// This build of the system and of the app.
    static var currentBuild: String {
        let info = Bundle.main.infoDictionary
        let version = info?["CFBundleShortVersionString"] as? String ?? ""
        let number = info?["CFBundleVersion"] as? String ?? ""
        return "\(ProcessInfo.processInfo.operatingSystemVersionString) \(version) (\(number))"
    }

    static func load() -> [String: NativeAttestBackoff] {
        UserDefaults.standard.data(forKey: storageKey)
            .flatMap { try? JSONDecoder().decode([String: NativeAttestBackoff].self, from: $0) } ?? [:]
    }

    static func save(_ backoffs: [String: NativeAttestBackoff]) {
        if backoffs.isEmpty { UserDefaults.standard.removeObject(forKey: storageKey) }
        else if let data = try? JSONEncoder().encode(backoffs) { UserDefaults.standard.set(data, forKey: storageKey) }
    }
}

/// Serialize signing through the response: assertions arriving out of order invalidate their counters.
actor NativeVerification {
    #if DEBUG
    static let shared = NativeVerification(backoffs: NativeAttestBackoff.load(), saveBackoffs: { NativeAttestBackoff.save($0) }, debugBuild: true)
    #else
    static let shared = NativeVerification(backoffs: NativeAttestBackoff.load(), saveBackoffs: { NativeAttestBackoff.save($0) })
    #endif
    typealias Send = @Sendable (URLRequest) async throws -> (Data, HTTPURLResponse)
    typealias Present = @Sendable (URL) async throws -> String
    private struct Configuration: Decodable { let appAttestAppId: String?; let appAttestDevelopment: Bool?; let turnstile: Bool }
    private struct Challenge: Decodable { let challenge: String }
    private struct Proof: Decodable { let proof: String; let expiresAt: Double }

    private let provider: NativeAttestProvider
    private let present: Present
    private let save: @Sendable ([String: NativeAttestRecord]) -> Void
    private var records: [String: NativeAttestRecord]
    private var configurations: [String: (Configuration, Date)] = [:]
    private var proofs: [String: Proof] = [:]
    private var backoffs: [String: NativeAttestBackoff]
    private let saveBackoffs: @Sendable ([String: NativeAttestBackoff]) -> Void
    /// A debug build, whose attestations a server takes only where it takes development ones too.
    private let debugBuild: Bool
    private let build: String
    private var busy = false
    private var waiters: [CheckedContinuation<Void, Never>] = []
    /// Signed-in requests waiting for their signature or their deadline, whichever comes first.
    private var accountWaiters: [UUID: CheckedContinuation<URLRequest?, Never>] = [:]

    init(provider: NativeAttestProvider = .live,
         present: @escaping Present = { try await NativeTurnstilePresenter.shared.token(at: $0) },
         records: [String: NativeAttestRecord]? = nil,
         save: @escaping @Sendable ([String: NativeAttestRecord]) -> Void = {
             try? KeychainStore(service: "com.plhery.PeekDeliveryTracker.appAttest").save($0)
         },
         backoffs: [String: NativeAttestBackoff] = [:],
         saveBackoffs: @escaping @Sendable ([String: NativeAttestBackoff]) -> Void = { _ in },
         debugBuild: Bool = false,
         build: String = NativeAttestBackoff.currentBuild) {
        self.provider = provider
        self.present = present
        self.records = records ?? KeychainStore(service: "com.plhery.PeekDeliveryTracker.appAttest").load() ?? [:]
        self.save = save
        self.backoffs = backoffs
        self.saveBackoffs = saveBackoffs
        self.debugBuild = debugBuild
        self.build = build
    }

    private func acquire() async {
        if busy { await withCheckedContinuation { waiters.append($0) } }
        else { busy = true }
    }
    private func release() {
        if waiters.isEmpty { busy = false } else { waiters.removeFirst().resume() }
    }

    func prepare(baseURL: URL) async {
        let base = baseURL.absoluteString
        guard provider.supported(), mayAttest(base) else { return }
        await acquire()
        defer { release() }
        let transport: Send = { request in
            let (data, response) = try await URLSession.shared.data(for: request)
            guard let response = response as? HTTPURLResponse else { throw DeliveryAPIError.invalidResponse }
            return (data, response)
        }
        do {
            let config = try await configuration(baseURL, using: transport)
            if let appID = attestAppID(config) { _ = try await registeredKey(baseURL, appID: appID, using: transport) }
        } catch {
            guard !error.isCancellation, !error.isUnanswered else { return }
            forgetInvalidKey(error, base: base)
            pause(base)
        }
    }

    func send(_ original: URLRequest, baseURL: URL, allowPresentation: Bool = true, using transport: @escaping Send) async throws -> (Data, HTTPURLResponse) {
        await acquire()
        defer { release() }
        try Task.checkCancellation()
        let base = baseURL.absoluteString
        var request = original
        request.setValue("1", forHTTPHeaderField: "X-Native-Verification")
        if let proof = proofs[base], proof.expiresAt > Date().timeIntervalSince1970 * 1000 + 5_000 {
            request.setValue(proof.proof, forHTTPHeaderField: "X-Lookup-Proof")
        }
        if let appID = configurations[base].flatMap({ attestAppID($0.0) }), records[base]?.appID == appID,
           records[base]?.registered == true, provider.supported(), mayAttest(base) {
            do { request = try await signed(request, baseURL: baseURL, appID: appID, using: transport) }
            catch where error.isCancellation { throw CancellationError() }
            catch {
                forgetInvalidKey(error, base: base)
                if !error.isUnanswered { pause(base) }
            }
        }
        // The initial probe also lets installations work when protection is disabled.
        let first = try await transport(request)
        guard Self.needsVerification(first.1) else { return first }
        proofs[base] = nil
        request.setValue(nil, forHTTPHeaderField: "X-Lookup-Proof")
        let config = try await configuration(baseURL, using: transport)
        if provider.supported(), let appID = attestAppID(config), mayAttest(base) {
            do {
                request = try await signed(request, baseURL: baseURL, appID: appID, using: transport)
                let result = try await transport(request)
                if !Self.needsVerification(result.1) { return result }
                // A reinstall, expired registry entry or rejected key gets a new key after a short backoff.
                records[base] = nil
                save(records)
            } catch where error.isCancellation { throw CancellationError() }
            // The line failed, which a browser check could not load on either: the reader is told so.
            catch where error.isUnanswered { throw error }
            catch {
                forgetInvalidKey(error, base: base)
                // Apple can be unavailable; the browser check remains usable.
            }
            pause(base)
        }
        // Detection runs while typing; only an explicit lookup may interrupt with a sheet.
        guard config.turnstile, allowPresentation else { throw NativeVerificationFailed() }
        for name in ["X-App-Attest-Key-Id", "X-App-Attest-Challenge", "X-App-Attest-Assertion"] {
            request.setValue(nil, forHTTPHeaderField: name)
        }
        var components = URLComponents(url: baseURL.appending(path: "api/public/native/turnstile"), resolvingAgainstBaseURL: false)!
        components.queryItems = [URLQueryItem(name: "language", value: await MainActor.run { AppLanguage.current.rawValue })]
        let token = try await present(components.url!)
        try Task.checkCancellation()
        let proofData = try await api(baseURL, path: "api/public/verification", body: ["token": token], using: transport)
        let proof = try JSONDecoder().decode(Proof.self, from: proofData)
        proofs[base] = proof
        request.setValue(proof.proof, forHTTPHeaderField: "X-Lookup-Proof")
        let result = try await transport(request)
        if Self.needsVerification(result.1) { proofs[base] = nil; throw NativeVerificationFailed() }
        return result
    }

    /// Signs a signed-in request with this installation's registered key and sends it. A device that
    /// cannot sign, a failure or a signature not ready within `limit` sends it unsigned: account budgets
    /// still apply, so these requests never open the browser check or register a key. A refusal gets
    /// one fresh signature; a signed request refused again drops the key for the next launch to replace.
    func sendSignedIn(_ original: URLRequest, baseURL: URL, limit: Duration = .seconds(2), using transport: @escaping Send) async throws -> (Data, HTTPURLResponse) {
        let first = try await attemptSignedIn(original, baseURL: baseURL, limit: limit, using: transport)
        guard Self.needsVerification(first.response.1) else { return first.response }
        try Task.checkCancellation()
        let second = try await attemptSignedIn(original, baseURL: baseURL, limit: limit, using: transport)
        if second.signed, Self.needsVerification(second.response.1) {
            records[baseURL.absoluteString] = nil
            save(records)
        }
        return second.response
    }

    private func attemptSignedIn(_ original: URLRequest, baseURL: URL, limit: Duration, using transport: @escaping Send) async throws -> (signed: Bool, response: (Data, HTTPURLResponse)) {
        var request = original
        request.setValue("1", forHTTPHeaderField: "X-Native-Verification")
        let unsigned = request
        let id = UUID()
        var deadline: Task<Void, Never>?
        let signed: URLRequest? = await withTaskCancellationHandler {
            await withCheckedContinuation { continuation in
                accountWaiters[id] = continuation
                Task.detached { await self.signForAccount(id, unsigned, baseURL: baseURL, using: transport) }
                deadline = Task.detached {
                    try? await Task.sleep(for: limit)
                    await self.answer(id, nil)
                }
            }
        } onCancel: { Task { await self.answer(id, nil) } }
        deadline?.cancel()
        guard let signed else { return (false, try await transport(request)) }
        // The signer holds the lock until this response, so assertions reach the server in order.
        defer { release() }
        return (true, try await transport(signed))
    }

    private func signForAccount(_ id: UUID, _ request: URLRequest, baseURL: URL, using transport: @escaping Send) async {
        guard provider.supported() else { answer(id, nil); return }
        await acquire()
        // Once the deadline has sent the request unsigned, no assertion is spent on it.
        if accountWaiters[id] != nil, let signed = await accountSignature(request, baseURL: baseURL, using: transport), answer(id, signed) {
            return
        }
        answer(id, nil)
        release()
    }

    private func accountSignature(_ request: URLRequest, baseURL: URL, using transport: Send) async -> URLRequest? {
        let base = baseURL.absoluteString
        guard mayAttest(base), let config = try? await configuration(baseURL, using: transport),
              let appID = attestAppID(config), records[base]?.appID == appID, records[base]?.registered == true else { return nil }
        do { return try await signed(request, baseURL: baseURL, appID: appID, using: transport) }
        catch {
            forgetInvalidKey(error, base: base)
            if !error.isUnanswered { pause(base) }
            return nil
        }
    }

    @discardableResult
    private func answer(_ id: UUID, _ request: URLRequest?) -> Bool {
        guard let waiter = accountWaiters.removeValue(forKey: id) else { return false }
        waiter.resume(returning: request)
        return true
    }

    /// The app ID this build attests under on the server: none where the server sets none, nor for a debug build where
    /// the server takes production attestations only, as Peek's does: its refusal would be certain.
    private func attestAppID(_ config: Configuration) -> String? {
        debugBuild && config.appAttestDevelopment != true ? nil : config.appAttestAppId
    }

    /// Whether the server may be asked to attest: not during a pause, nor once it refused this build three times in a
    /// row. A pause that ends more than a day ahead is the clock's change, and over.
    private func mayAttest(_ base: String) -> Bool {
        guard let backoff = backoffs[base] else { return true }
        if backoff.refusals >= NativeAttestBackoff.maximumRefusals, backoff.build == build { return false }
        let until = backoff.pausedUntil ?? .distantPast
        return until <= Date() || until > Date().addingTimeInterval(86_400)
    }

    /// Asks the server for no attestation for 10 minutes, or as long as it said to wait where that is longer.
    private func pause(_ base: String, seconds: TimeInterval = 600) {
        var backoff = backoffs[base] ?? NativeAttestBackoff()
        let until = Date().addingTimeInterval(min(max(seconds, 600), 86_400))
        if backoff.pausedUntil.map({ $0 >= until && $0 <= Date().addingTimeInterval(86_400) }) == true { return }
        backoff.pausedUntil = until
        backoffs[base] = backoff
        saveBackoffs(backoffs)
    }

    private func forgetInvalidKey(_ error: Error, base: String) {
        if let error = error as? DCError, error.code == .invalidKey {
            records[base] = nil
            save(records)
        }
    }

    private func signed(_ original: URLRequest, baseURL: URL, appID: String, using transport: Send) async throws -> URLRequest {
        var request = original
        let key = try await registeredKey(baseURL, appID: appID, using: transport)
        let challenge = try await challenge(baseURL, key: key, purpose: "assertion", using: transport)
        let payload = Self.payload(request, challenge: challenge)
        let assertion = try await provider.assert(key, Data(SHA256.hash(data: Data(payload.utf8))))
        request.setValue(key, forHTTPHeaderField: "X-App-Attest-Key-Id")
        request.setValue(challenge, forHTTPHeaderField: "X-App-Attest-Challenge")
        request.setValue(assertion.base64EncodedString(), forHTTPHeaderField: "X-App-Attest-Assertion")
        return request
    }

    static func payload(_ request: URLRequest, challenge: String) -> String {
        let hash = SHA256.hash(data: request.httpBody ?? Data()).map { String(format: "%02x", $0) }.joined()
        return "native-request-v1\n\(challenge)\n\(request.httpMethod ?? "GET")\n\(request.url!.path)\n\(hash)"
    }
    static func needsVerification(_ response: HTTPURLResponse) -> Bool {
        response.statusCode == 403 && response.value(forHTTPHeaderField: "X-Lookup-Verification") == "required"
    }
    private func configuration(_ baseURL: URL, using transport: Send) async throws -> Configuration {
        let base = baseURL.absoluteString
        if let saved = configurations[base], saved.1 > Date() { return saved.0 }
        let data = try await api(baseURL, path: "api/public/native/verification", using: transport)
        let config = try JSONDecoder().decode(Configuration.self, from: data)
        configurations[base] = (config, Date().addingTimeInterval(600))
        return config
    }
    private func registeredKey(_ baseURL: URL, appID: String, using transport: Send) async throws -> String {
        let base = baseURL.absoluteString
        if records[base]?.appID != appID { records[base] = nil }
        if records[base] == nil {
            records[base] = NativeAttestRecord(keyID: try await provider.generateKey(), appID: appID, registered: false)
            save(records)
        }
        guard var record = records[base] else { throw NativeVerificationFailed() }
        if !record.registered {
            let nonce = try await challenge(baseURL, key: record.keyID, purpose: "attestation", using: transport)
            let attestation = try await provider.attest(record.keyID, Data(SHA256.hash(data: Data(nonce.utf8))))
            let (_, response) = try await transport(try apiRequest(baseURL, path: "api/public/native/verification", body: [
                "keyId": record.keyID, "challenge": nonce, "attestation": attestation.base64EncodedString(),
            ]))
            guard (200..<300).contains(response.statusCode) else {
                registrationFailed(response, base: base)
                throw NativeVerificationFailed()
            }
            record.registered = true
            records[base] = record
            save(records)
            if backoffs.removeValue(forKey: base) != nil { saveBackoffs(backoffs) }
        }
        return record.keyID
    }

    /// A refusal (403), or a body the server can't read (400, 413), drops the key, which the next attempt replaces, as
    /// on Android; a refusal counts toward the three that stop asking. Too many registrations from this network (429)
    /// keep it, and pause as long as the server says.
    private func registrationFailed(_ response: HTTPURLResponse, base: String) {
        if [400, 403, 413].contains(response.statusCode) {
            records[base] = nil
            save(records)
        }
        if response.statusCode == 403 {
            var backoff = backoffs[base] ?? NativeAttestBackoff()
            backoff.refusals = backoff.build == build ? backoff.refusals + 1 : 1
            backoff.build = build
            backoffs[base] = backoff
            saveBackoffs(backoffs)
        }
        if response.statusCode == 429 {
            pause(base, seconds: response.value(forHTTPHeaderField: "Retry-After").flatMap { TimeInterval($0.trimmingCharacters(in: .whitespaces)) } ?? 0)
        }
    }
    private func challenge(_ baseURL: URL, key: String, purpose: String, using transport: Send) async throws -> String {
        let data = try await api(baseURL, path: "api/public/native/challenge", body: ["keyId": key, "purpose": purpose], using: transport)
        return try JSONDecoder().decode(Challenge.self, from: data).challenge
    }
    private func api(_ baseURL: URL, path: String, body: [String: String]? = nil, using transport: Send) async throws -> Data {
        let (data, response) = try await transport(try apiRequest(baseURL, path: path, body: body))
        guard (200..<300).contains(response.statusCode) else { throw NativeVerificationFailed() }
        return data
    }
    private func apiRequest(_ baseURL: URL, path: String, body: [String: String]?) throws -> URLRequest {
        var request = URLRequest(url: baseURL.appending(path: path), cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 15)
        request.httpShouldHandleCookies = false
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        if let body {
            request.httpMethod = "POST"
            request.httpBody = try JSONSerialization.data(withJSONObject: body)
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        return request
    }
}

/// Present above the add-parcel sheet, and accept messages only from the hosted verification page.
@MainActor
final class NativeTurnstilePresenter: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
    static let shared = NativeTurnstilePresenter()
    private var pending: CheckedContinuation<String, Error>?
    #if os(macOS)
    private var sheet: NSWindow?
    #else
    private var navigation: UINavigationController?
    #endif
    private var webView: WKWebView?
    private var page: URL?
    private var timeout: Task<Void, Never>?

    func token(at url: URL) async throws -> String {
        try Task.checkCancellation()
        guard pending == nil, url.scheme == "https" else { throw NativeVerificationFailed() }
        return try await withTaskCancellationHandler {
            try await withCheckedThrowingContinuation { continuation in
                #if os(macOS)
                guard let parent = NSApp.keyWindow ?? NSApp.mainWindow else {
                    continuation.resume(throwing: NativeVerificationFailed()); return
                }
                #else
                guard var parent = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene })
                    .first(where: { $0.activationState == .foregroundActive })?.windows.first(where: \.isKeyWindow)?.rootViewController
                else { continuation.resume(throwing: NativeVerificationFailed()); return }
                while let presented = parent.presentedViewController { parent = presented }
                #endif
                pending = continuation
                page = url
                let localizer = Localizer()
                let configuration = WKWebViewConfiguration()
                configuration.websiteDataStore = .default()
                configuration.userContentController.add(self, name: "peekVerification")
                let web = WKWebView(frame: .zero, configuration: configuration)
                web.navigationDelegate = self
                #if os(macOS)
                sheet = Self.sheet(
                    web, title: localizer.text("native.verification.title"),
                    cancel: localizer.text("common.cancel"), target: self, over: parent
                )
                webView = web
                web.load(URLRequest(url: url))
                #else
                let controller = UIViewController()
                controller.view = web
                controller.title = localizer.text("native.verification.title")
                controller.navigationItem.leftBarButtonItem = UIBarButtonItem(title: localizer.text("common.cancel"), style: .plain, target: self, action: #selector(cancel))
                let nav = UINavigationController(rootViewController: controller)
                nav.modalPresentationStyle = .pageSheet
                navigation = nav
                webView = web
                parent.present(nav, animated: true) {
                    nav.presentationController?.delegate = self
                    web.load(URLRequest(url: url))
                }
                #endif
                timeout = Task { [weak self] in
                    try? await Task.sleep(for: .seconds(90))
                    guard !Task.isCancelled else { return }
                    self?.finish(.failure(NativeVerificationFailed()))
                }
            }
        } onCancel: { Task { @MainActor in self.finish(.failure(CancellationError())) } }
    }
    @objc private func cancel() { finish(.failure(CancellationError())) }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let page, message.frameInfo.isMainFrame,
              message.frameInfo.securityOrigin.protocol == page.scheme,
              message.frameInfo.securityOrigin.host == page.host,
              message.frameInfo.request.url?.path == page.path,
              let body = message.body as? [String: Any] else { return }
        if body["type"] as? String == "token", let token = body["token"] as? String, !token.isEmpty, token.count <= 2048 {
            finish(.success(token))
        } else if body["type"] as? String == "error" { finish(.failure(NativeVerificationFailed())) }
    }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url, let page else { decisionHandler(.cancel); return }
        let own = url.scheme == page.scheme && url.host == page.host && url.port == page.port && url.path == page.path
        let child = navigationAction.targetFrame?.isMainFrame == false
            && ((url.scheme == "https" && url.host == "challenges.cloudflare.com") || url.scheme == "about")
        decisionHandler(own || child ? .allow : .cancel)
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { finish(.failure(NativeVerificationFailed())) }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { finish(.failure(NativeVerificationFailed())) }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { finish(.failure(NativeVerificationFailed())) }
    private func finish(_ result: Result<String, Error>) {
        guard let continuation = pending else { return }
        pending = nil
        timeout?.cancel()
        timeout = nil
        webView?.stopLoading()
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "peekVerification")
        webView?.navigationDelegate = nil
        #if os(macOS)
        if let sheet { sheet.sheetParent?.endSheet(sheet) }
        sheet = nil
        #else
        navigation?.dismiss(animated: true)
        navigation = nil
        #endif
        webView = nil
        page = nil
        continuation.resume(with: result)
    }

    #if os(macOS)
    /// For now the Mac shows the page in a plain sheet on the window in front, with Cancel under it.
    private static func sheet(_ web: WKWebView, title: String, cancel: String, target: AnyObject, over parent: NSWindow) -> NSWindow {
        let window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 480, height: 640),
            styleMask: [.titled], backing: .buffered, defer: true
        )
        window.title = title
        let button = NSButton(title: cancel, target: target, action: #selector(NativeTurnstilePresenter.cancel))
        button.keyEquivalent = "\u{1b}"
        let content = NSView()
        for view in [web, button] as [NSView] {
            view.translatesAutoresizingMaskIntoConstraints = false
            content.addSubview(view)
        }
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: content.topAnchor),
            web.leadingAnchor.constraint(equalTo: content.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: content.trailingAnchor),
            button.topAnchor.constraint(equalTo: web.bottomAnchor, constant: 12),
            button.trailingAnchor.constraint(equalTo: content.trailingAnchor, constant: -16),
            button.bottomAnchor.constraint(equalTo: content.bottomAnchor, constant: -12),
        ])
        window.contentView = content
        parent.beginSheet(window)
        return window
    }
    #endif
}

#if os(iOS)
extension NativeTurnstilePresenter: UIAdaptivePresentationControllerDelegate {
    func presentationControllerDidDismiss(_ presentationController: UIPresentationController) { cancel() }
}
#endif
