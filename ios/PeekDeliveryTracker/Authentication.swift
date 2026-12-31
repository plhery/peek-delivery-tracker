import AuthenticationServices
import CryptoKit
import Foundation
import Combine
import Security
#if os(iOS)
import UIKit
#endif

struct AuthUser: Codable, Equatable, Sendable {
    let id: UUID
    let email: String?
    let isAnonymous: Bool?
    /// The ways the account signs in. Sessions saved before this was kept have none until they refresh.
    var identities: [Identity]? = nil

    struct Identity: Codable, Equatable, Sendable {
        let provider: String
        var identityData: IdentityData? = nil
    }

    struct IdentityData: Codable, Equatable, Sendable {
        var sub: String? = nil
    }

    /// The Apple user IDs the account signs in with.
    var appleSubjects: [String] {
        (identities ?? []).filter { $0.provider == "apple" }.compactMap { $0.identityData?.sub }
    }
}

struct AuthSession: Codable, Sendable {
    let accessToken: String
    let tokenType: String
    let expiresIn: Int
    let expiresAt: Int?
    let refreshToken: String
    let user: AuthUser

    var expirationDate: Date {
        if let expiresAt { return Date(timeIntervalSince1970: TimeInterval(expiresAt)) }
        return .distantPast // Legacy sessions without an absolute expiry must refresh.
    }
}

enum AuthenticationState {
    case loading
    case welcome
    case demo
    case unconfigured
    case signedOut
    case signedIn(AuthUser)

    var identity: String? {
        switch self {
        case .signedIn(let user): user.id.uuidString
        case .demo: "demo"
        // Nobody is signed in: the parcels this iPhone follows itself.
        case .welcome: "device"
        default: nil
        }
    }
}

protocol SessionPersistence {
    func save<T: Encodable>(_ value: T) throws
    func load<T: Decodable>() -> T?
    func delete()
}

enum AuthenticationError: LocalizedError {
    case notConfigured
    case invalidResponse
    case missingSession
    case oauthCancelled
    case requestFailed(Int)
    case secureRequestFailed
    case sessionSaveFailed
    case otherAppleAccount
    /// The sign-in server's own words, and the status it refused with.
    case server(String, status: Int = 0)

    var errorDescription: String? {
        switch self {
        case .otherAppleAccount: "This Apple Account doesn't sign in to this Peek account."
        case .notConfigured: "Authentication is not configured."
        case .invalidResponse: "The authentication service returned an invalid response."
        case .missingSession: "The sign-in code did not create a session."
        case .oauthCancelled: "Sign-in was cancelled."
        case .requestFailed(let status): "Sign-in failed (\(status))."
        case .secureRequestFailed: "A secure sign-in request could not be created."
        case .sessionSaveFailed: "The secure session could not be saved."
        case .server(let message, _): message
        }
    }
}

/// Why a sign-in with Apple, Google or OIDC failed, in one fixed word for its count (`reason`), never the
/// error's own words: Apple's sheet's error code (`apple-1000`), the sign-in tab's (`web-2`), the sign-in
/// server's refusal by its status (`server-400`), the server down (`server-down`), no network (`network`),
/// an answer the app could not read (`unreadable`), a sign-in the app let go of because the account on this
/// device changed meanwhile (`dropped`), the keychain not keeping it (`keychain`), else `other`.
enum SignInFailure {
    static func reason(_ error: Error) -> String {
        switch error {
        case is CancellationError: return "dropped"
        case AuthenticationError.sessionSaveFailed: return "keychain"
        case AuthenticationError.requestFailed(let status), AuthenticationError.server(_, let status):
            return status > 0 ? "server-\(status)" : "other"
        case AuthenticationError.invalidResponse, is DecodingError: return "unreadable"
        case is ServerDown: return "server-down"
        case is URLError: return "network"
        case let error as ASAuthorizationError: return "apple-\(error.code.rawValue)"
        case let error as ASWebAuthenticationSessionError: return "web-\(error.code.rawValue)"
        default: return "other"
        }
    }
}

@MainActor
final class SessionStore: ObservableObject {
    @Published private(set) var state: AuthenticationState = .loading {
        didSet {
            if oldValue.identity != state.identity {
                generation = UUID()
                identityChanges.send()
            }
        }
    }
    private(set) var generation = UUID()
    let identityChanges = PassthroughSubject<Void, Never>()
    /// True only while `identityChanges` announces the account saved on this device
    /// being reopened at launch, as opposed to a sign-in or an account switch.
    private(set) var reopeningSavedAccount = false

    func checkGeneration(_ expected: UUID) throws {
        try Task.checkCancellation()
        guard generation == expected else { throw CancellationError() }
    }

    let configuration: AppConfiguration
    private let keychain: any SessionPersistence
    private let transport: URLSession
    private let appleSignIn: any AppleSignInAuthorizing
    private let experienceKey = "sdt.native.experience.v1"
    private let awaitedCodeKey = "sdt.native.awaited-code.v1"
    private let emailLanguageKey = "sdt.native.email-language.v1"
    private let defaults: UserDefaults
    private var session: AuthSession?
    private var refreshTask: (task: Task<Void, Error>, generation: UUID)?
    private var webAuthenticationSession: ASWebAuthenticationSession?
    private let record: @MainActor (String, DeliveryAnalytics.Outcome?, String?) -> Void

    init(configuration: AppConfiguration = .current, defaults: UserDefaults = .standard,
         persistence: (any SessionPersistence)? = nil, transport: URLSession = .shared,
         appleSignIn: (any AppleSignInAuthorizing)? = nil,
         analytics: @escaping @MainActor (String, DeliveryAnalytics.Outcome?, String?) -> Void = {
             DeliveryAnalytics.shared.action($0, $1, reason: $2)
         }) {
        self.configuration = configuration
        self.defaults = defaults
        self.keychain = persistence ?? KeychainStore(service: "com.plhery.PeekDeliveryTracker.auth")
        self.transport = transport
        self.appleSignIn = appleSignIn ?? AppleSignInAuthorization()
        self.record = analytics
    }

    private func analytics(_ name: String, _ outcome: DeliveryAnalytics.Outcome?, reason: String? = nil) {
        record(name, outcome, reason)
    }

    var user: AuthUser? {
        if case .signedIn(let user) = state { return user }
        return nil
    }

    var isAuthenticated: Bool {
        if case .signedIn = state { return true }
        if case .demo = state { return true }
        return false
    }

    var isDemo: Bool {
        if case .demo = state { return true }
        return false
    }

    /// The server refused the session saved here, and nobody has gone on from the sign-in screen since: it says why it
    /// shows, also once the app opens again.
    var signInExpired: Bool { defaults.string(forKey: experienceKey) == "expired" }

    /// Nobody is signed in, and the app shows the parcels this iPhone follows without an account.
    var isGuest: Bool {
        if case .welcome = state { return true }
        return false
    }

    func bootstrap() async {
        if configuration.authenticationConfigured,
           let stored: AuthSession = keychain.load() {
            guard stored.user.isAnonymous != true else { clearLocalSession(); return }
            session = stored
            forgetAwaitedCode()
            rememberExperience("account")
            // Sent before the state shows the saved list: drawing it holds the main thread, and every request of the
            // account waits for the new token.
            let expires = stored.expirationDate.timeIntervalSinceNow < 60
            let renewal = expires ? try? sendRenewal(stored.refreshToken) : nil
            reopeningSavedAccount = true
            state = .signedIn(stored.user)
            reopeningSavedAccount = false
            if expires {
                // A network outage does not invalidate the saved account or its offline parcels.
                // refreshSession clears credentials only for a definitive refresh rejection.
                try? await refreshSession(sent: renewal)
            }
            return
        }

        switch defaults.string(forKey: experienceKey) {
        case "demo": state = .demo
        case "account", "expired": state = configuration.authenticationConfigured ? .signedOut : .unconfigured
        default: state = .welcome
        }
    }

    func enterDemo() {
        analytics("demo-start", nil)
        rememberExperience("demo")
        state = .demo
    }

    func showSignIn() {
        rememberExperience("account")
        state = configuration.authenticationConfigured ? .signedOut : .unconfigured
    }

    func showWelcome() {
        if isDemo { analytics("demo-exit", nil) }
        defaults.removeObject(forKey: experienceKey)
        state = .welcome
    }

    /// Emails a sign-in code. The form waits for it (`awaitCode`) from the moment it is asked for: a form closed while
    /// the code is on its way has forgotten it, and its answer then brings nothing back.
    func sendCode(to email: String, unlock: String? = nil, language: AppLanguage) async throws {
        var analyticsSucceeded = false
        analytics("sign-in-code-send", .started)
        defer { analytics("sign-in-code-send", analyticsSucceeded ? .success : .error) }
        let body = ["email": email, "create_user": true, "data": ["locale": language.rawValue]] as [String: Any]
        awaitCode(sentTo: email, unlock: unlock)
        let awaited = awaitedCode
        do {
            _ = try await authRequest(
                path: "otp",
                method: "POST",
                jsonObject: body,
                response: EmptyAuthResponse.self
            )
        } catch {
            // Not one asked for since, by a form opened again.
            if awaitedCode == awaited { forgetAwaitedCode() }
            throw error
        }
        analyticsSucceeded = true
    }

    /// The step the sign-in form waits at while someone reads the emailed code: the address it went to, and what the
    /// sheet a guest signs in from unlocks (`UnlockReason`), nil on the sign-in screen.
    struct AwaitedCode: Codable, Equatable {
        /// As long as a code lasts.
        static let lasts: TimeInterval = 1_800

        let email: String
        let unlock: String?
        let sentAt: Date
    }

    /// The code the form waited for when the system closed the app meanwhile, as long as it lasts: the form opens on it.
    var awaitedCode: AwaitedCode? {
        guard let data = defaults.data(forKey: awaitedCodeKey) else { return nil }
        guard let awaited = try? JSONDecoder().decode(AwaitedCode.self, from: data),
              (0..<AwaitedCode.lasts).contains(Date().timeIntervalSince(awaited.sentAt)) else {
            forgetAwaitedCode()
            return nil
        }
        return awaited
    }

    func awaitCode(sentTo email: String, unlock: String?, now: Date = Date()) {
        guard let data = try? JSONEncoder().encode(AwaitedCode(email: email, unlock: unlock, sentAt: now)) else { return }
        defaults.set(data, forKey: awaitedCodeKey)
    }

    /// The form left the code's step: signed in, closed, or back to another address.
    func forgetAwaitedCode() {
        defaults.removeObject(forKey: awaitedCodeKey)
    }

    func verifyCode(email: String, code: String) async throws {
        var analyticsSucceeded = false
        analytics("sign-in-code-verify", .started)
        defer { analytics("sign-in-code-verify", analyticsSucceeded ? .success : .error) }
        let generation = generation
        let result = try await authRequest(
            path: "verify",
            method: "POST",
            jsonObject: ["email": email, "token": code, "type": "email"],
            response: AuthSession.self
        )
        try checkGeneration(generation)
        try accept(result)
        analytics("sign-in-complete", .success)
        analyticsSucceeded = true
    }

    func signInWithGoogle() async throws {
        try await counted("sign-in-google") { try await signInWithOAuth(provider: "google") }
    }

    func signInWithOIDC() async throws {
        guard configuration.authenticationConfigured, configuration.oidcAuthEnabled else {
            throw AuthenticationError.notConfigured
        }
        try await counted("sign-in-oidc") { try await signInWithOAuth(provider: configuration.oidcProvider) }
    }

    /// Counts one sign-in from its start to its end. One the reader closed before it came back
    /// ends `cancelled`, not `error`; a failed one says why (`SignInFailure`).
    private func counted(_ name: String, _ signIn: () async throws -> Void) async throws {
        analytics(name, .started)
        do {
            try await signIn()
            analytics(name, .success)
        } catch AuthenticationError.oauthCancelled {
            analytics(name, .cancelled)
            throw AuthenticationError.oauthCancelled
        } catch {
            analytics(name, .error, reason: SignInFailure.reason(error))
            throw error
        }
    }

    private func signInWithOAuth(provider: String) async throws {
        let generation = generation
        guard let base = configuration.supabaseURL else { throw AuthenticationError.notConfigured }
        let verifier = try Self.randomVerifier()
        let challenge = Self.codeChallenge(for: verifier)
        guard let authorizationURL = OAuthFlow.authorizationURL(
            baseURL: base,
            provider: provider,
            codeChallenge: challenge
        ) else { throw AuthenticationError.invalidResponse }
        let callback = try await startWebAuthentication(url: authorizationURL)
        if OAuthFlow.declined(from: callback) { throw AuthenticationError.oauthCancelled }
        guard let code = OAuthFlow.authorizationCode(from: callback) else {
            throw AuthenticationError.invalidResponse
        }
        let result = try await authRequest(
            path: "token?grant_type=pkce",
            method: "POST",
            jsonObject: ["auth_code": code, "code_verifier": verifier],
            response: AuthSession.self
        )
        try checkGeneration(generation)
        try accept(result)
        analytics("sign-in-complete", .success)
    }

    func signInWithApple() async throws {
        guard configuration.authenticationConfigured, configuration.appleAuthEnabled else { throw AuthenticationError.notConfigured }
        let generation = generation
        let nonce = try Self.randomVerifier()
        try await counted("sign-in-apple") {
            let credential = try await appleSignIn.credential(nonce: AppleSignInNonce.digest(nonce))
            try checkGeneration(generation)
            let result = try await appleSession(credential, nonce: nonce)
            try checkGeneration(generation)
            try accept(result)
        }
        analytics("sign-in-complete", .success)
    }

    /// Before an account that signs in with Apple is deleted, Apple asks for its tokens to be revoked.
    /// Signing in with Apple again gives the server a code to revoke them with, and counts as the
    /// recent sign-in the deletion needs. Returns nil for an account without Apple.
    func reauthenticateWithAppleBeforeDeletion() async throws -> String? {
        guard configuration.mode == .api, configuration.appleAuthEnabled, let current = user else { return nil }
        if current.identities == nil { _ = try await accessToken(forceRefresh: true) }
        guard let subjects = user?.appleSubjects, !subjects.isEmpty, user?.id == current.id else { return nil }
        let generation = generation
        let nonce = try Self.randomVerifier()
        let credential = try await appleSignIn.credential(nonce: AppleSignInNonce.digest(nonce))
        try checkGeneration(generation)
        // Signing in with another Apple Account would open, or create, a different Peek account.
        guard subjects.contains(credential.user) else { throw AuthenticationError.otherAppleAccount }
        let result = try await appleSession(credential, nonce: nonce)
        try checkGeneration(generation)
        guard result.user.id == current.id else { throw AuthenticationError.otherAppleAccount }
        try accept(result)
        guard let code = credential.authorizationCode, !code.isEmpty else { throw AuthenticationError.invalidResponse }
        return code
    }

    private func appleSession(_ credential: AppleSignInCredential, nonce: String) async throws -> AuthSession {
        guard !credential.identityToken.isEmpty else { throw AuthenticationError.invalidResponse }
        return try await authRequest(
            path: "token?grant_type=id_token", method: "POST",
            jsonObject: ["provider": "apple", "id_token": credential.identityToken, "nonce": nonce],
            response: AuthSession.self
        )
    }

    /// The sign-in email template reads the account language from user metadata.
    func saveEmailLanguage(_ language: AppLanguage) async {
        guard configuration.mode == .api, let userID = user?.id else { return }
        let key = "\(emailLanguageKey).\(userID.uuidString)"
        guard defaults.string(forKey: key) != language.rawValue else { return }
        do {
            guard let token = try await accessToken(), user?.id == userID else { return }
            _ = try await authRequest(
                path: "user",
                method: "PUT",
                jsonObject: ["data": ["locale": language.rawValue]],
                response: EmptyAuthResponse.self,
                bearer: token
            )
            defaults.set(language.rawValue, forKey: key)
        } catch {
            // A later launch or language change retries.
        }
    }

    func accessToken(forceRefresh: Bool = false) async throws -> String? {
        guard configuration.mode == .api else { return nil }
        guard user != nil, let session else { return nil }
        let generation = generation
        if forceRefresh || session.expirationDate.timeIntervalSinceNow < 60 {
            try await refreshSession()
        }
        try checkGeneration(generation)
        return self.session?.accessToken
    }

    func signOut() async throws {
        analytics("sign-out", nil)
        let ending = session
        clearLocalSession()
        showWelcome()
        guard let ending else { return }
        // The server ends a session only for an access token it still accepts.
        var token = ending.accessToken
        if ending.expirationDate.timeIntervalSinceNow < 60,
           let refreshed = try? await authRequest(
               path: "token?grant_type=refresh_token",
               method: "POST",
               jsonObject: ["refresh_token": ending.refreshToken],
               response: AuthSession.self
           ) {
            token = refreshed.accessToken
        }
        _ = try? await authRequest(
            path: "logout?scope=local",
            method: "POST",
            jsonObject: [:],
            response: EmptyAuthResponse.self,
            bearer: token
        )
    }

    func forceSignOut() {
        clearLocalSession()
    }

    /// The server refused the session: the sign-in screen that follows says so (`signInExpired`). Being offline, or the
    /// server down, never ends it.
    func endRefusedSession() {
        rememberExperience("expired")
        clearLocalSession()
    }

    /// A request on its way, which no longer needs the main thread.
    private typealias SentRequest = Task<(Data, URLResponse), Error>

    private static let renewalPath = "token?grant_type=refresh_token"

    /// Asks for a new token, for `refreshSession` to read the answer.
    private func sendRenewal(_ refreshToken: String) throws -> SentRequest {
        let request = try urlRequest(path: Self.renewalPath, method: "POST", jsonObject: ["refresh_token": refreshToken])
        return Task.detached(priority: .userInitiated) { [transport] in try await transport.data(for: request) }
    }

    /// `sent`: this session's renewal, when it is on its way already.
    private func refreshSession(sent: SentRequest? = nil) async throws {
        let generation = generation
        // A refresh begun before the account changed is not this account's to wait for.
        if let refreshTask, refreshTask.generation == generation {
            try await refreshTask.task.value
            return
        }
        guard let refreshToken = session?.refreshToken else { throw AuthenticationError.missingSession }
        let task = Task<Void, Error> { [weak self] in
            guard let self else { throw AuthenticationError.missingSession }
            let renewal = try sent ?? self.sendRenewal(refreshToken)
            let refreshed = try await self.authAnswer(path: Self.renewalPath, response: AuthSession.self) {
                try await withTaskCancellationHandler { try await renewal.value } onCancel: { renewal.cancel() }
            }
            try self.checkGeneration(generation)
            guard refreshed.user.id == self.session?.user.id else { throw AuthenticationError.missingSession }
            try self.accept(refreshed)
        }
        refreshTask = (task, generation)
        defer { if refreshTask?.task == task { refreshTask = nil } }
        do {
            try await task.value
        } catch {
            if self.generation == generation, case AuthenticationError.missingSession = error {
                endRefusedSession()
            }
            throw error
        }
    }

    private func accept(_ next: AuthSession) throws {
        guard next.user.isAnonymous != true else { throw AuthenticationError.missingSession }
        // An expiry an Int can't hold would trap: it stays at the end of the range instead.
        let expiry = Int(Date().timeIntervalSince1970).addingReportingOverflow(next.expiresIn)
        let saved = AuthSession(accessToken: next.accessToken, tokenType: next.tokenType,
                                expiresIn: next.expiresIn,
                                expiresAt: next.expiresAt ?? (expiry.overflow ? (next.expiresIn < 0 ? .min : .max) : expiry.partialValue),
                                refreshToken: next.refreshToken, user: next.user)
        try keychain.save(saved)
        session = saved
        forgetAwaitedCode()
        rememberExperience("account")
        // The same account's new token changes nothing on screen: no view is drawn again for it.
        if user != next.user { state = .signedIn(next.user) }
    }

    private func clearLocalSession() {
        refreshTask?.task.cancel()
        refreshTask = nil
        session = nil
        keychain.delete()
        state = configuration.authenticationConfigured ? .signedOut : .unconfigured
    }

    private func rememberExperience(_ value: String) {
        defaults.set(value, forKey: experienceKey)
    }

    private func authRequest<T: Decodable>(
        path: String,
        method: String,
        jsonObject: [String: Any],
        response: T.Type,
        bearer: String? = nil
    ) async throws -> T {
        let request = try urlRequest(path: path, method: method, jsonObject: jsonObject, bearer: bearer)
        return try await authAnswer(path: path, response: response) { try await transport.data(for: request) }
    }

    private func urlRequest(path: String, method: String, jsonObject: [String: Any], bearer: String? = nil) throws -> URLRequest {
        guard let base = configuration.supabaseURL else { throw AuthenticationError.notConfigured }
        guard let url = URL(string: "auth/v1/\(path)", relativeTo: base)?.absoluteURL else {
            throw AuthenticationError.invalidResponse
        }
        var request = URLRequest(url: url, timeoutInterval: 30)
        request.httpMethod = method
        request.httpBody = try JSONSerialization.data(withJSONObject: jsonObject)
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(configuration.supabasePublishableKey, forHTTPHeaderField: "apikey")
        // Without it Supabase Auth answers errors in its older shape, with the HTTP status as `code`.
        request.setValue("2024-01-01", forHTTPHeaderField: "X-Supabase-Api-Version")
        if let bearer { request.setValue("Bearer \(bearer)", forHTTPHeaderField: "Authorization") }
        return request
    }

    private func authAnswer<T: Decodable>(path: String, response: T.Type, from send: () async throws -> (Data, URLResponse)) async throws -> T {
        // A sign-in server that is down, or gives no answer, says nothing of the session: it stays, and is asked again.
        let (data, rawResponse): (Data, URLResponse)
        do { (data, rawResponse) = try await send() } catch { throw Maintenance.failure(error) }
        guard let http = rawResponse as? HTTPURLResponse else { throw AuthenticationError.invalidResponse }
        if !(200..<300).contains(http.statusCode) {
            if let down = Maintenance.serverDown(data, http) { throw down }
            let payload = (try? JSONDecoder.deliveryTracker.decode(AuthErrorPayload.self, from: data))
            let renewal = path == Self.renewalPath
            if renewal, Self.invalidRefresh(status: http.statusCode, code: payload?.code ?? payload?.error) {
                throw AuthenticationError.missingSession
            }
            // The words of a refused renewal would have a reader who typed nothing check their code; a limit's say to wait.
            if !renewal || http.statusCode == 429, let message = payload?.errorDescription ?? payload?.message ?? payload?.msg {
                throw AuthenticationError.server(message, status: http.statusCode)
            }
            throw AuthenticationError.requestFailed(http.statusCode)
        }
        if T.self == EmptyAuthResponse.self, data.isEmpty {
            return EmptyAuthResponse() as! T
        }
        return try JSONDecoder.deliveryTracker.decode(T.self, from: data)
    }

    /// Whether Supabase Auth refused the refresh token itself, by one of its codes. Without one, a 401 is the gateway's in
    /// front of it, refusing the app's public key, and a 403 a firewall's page: neither says a word of the session.
    private static func invalidRefresh(status: Int, code: String?) -> Bool {
        [400, 401, 403].contains(status) && ["invalid_grant", "refresh_token_not_found", "refresh_token_already_used",
                                             "session_not_found", "session_expired", "user_not_found", "user_banned"].contains(code ?? "")
    }

    private func startWebAuthentication(url: URL) async throws -> URL {
        try await withCheckedThrowingContinuation { continuation in
            let session = ASWebAuthenticationSession(
                url: url,
                callbackURLScheme: OAuthFlow.callbackScheme
            ) { [weak self] callback, error in
                defer { self?.webAuthenticationSession = nil }
                if let callback {
                    continuation.resume(returning: callback)
                } else if (error as? ASWebAuthenticationSessionError)?.code == .canceledLogin {
                    continuation.resume(throwing: AuthenticationError.oauthCancelled)
                } else {
                    continuation.resume(throwing: error ?? AuthenticationError.invalidResponse)
                }
            }
            session.presentationContextProvider = AuthenticationAnchorProvider.shared
            session.prefersEphemeralWebBrowserSession = false
            webAuthenticationSession = session
            if !session.start() {
                webAuthenticationSession = nil
                continuation.resume(throwing: AuthenticationError.invalidResponse)
            }
        }
    }

    private static func randomVerifier() throws -> String {
        var bytes = [UInt8](repeating: 0, count: 48)
        let count = bytes.count
        let status = bytes.withUnsafeMutableBytes { buffer in
            SecRandomCopyBytes(kSecRandomDefault, count, buffer.baseAddress!)
        }
        guard status == errSecSuccess else {
            throw AuthenticationError.secureRequestFailed
        }
        return Data(bytes).base64URLEncodedString()
    }

    private static func codeChallenge(for verifier: String) -> String {
        Data(SHA256.hash(data: Data(verifier.utf8))).base64URLEncodedString()
    }
}

enum AppleSignInNonce {
    static func digest(_ nonce: String) -> String {
        SHA256.hash(data: Data(nonce.utf8)).map { String(format: "%02x", $0) }.joined()
    }
}

struct AppleSignInCredential: Sendable {
    let identityToken: String
    /// Single use and valid for five minutes: the server trades it for tokens it can revoke.
    let authorizationCode: String?
    /// The Apple user ID, the `sub` of the identity token.
    let user: String
}

@MainActor
protocol AppleSignInAuthorizing {
    func credential(nonce: String) async throws -> AppleSignInCredential
}

@MainActor
private final class AppleSignInAuthorization: NSObject, AppleSignInAuthorizing, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    private var controller: ASAuthorizationController?
    private var continuation: CheckedContinuation<AppleSignInCredential, Error>?

    func credential(nonce: String) async throws -> AppleSignInCredential {
        guard continuation == nil else { throw AuthenticationError.invalidResponse }
        return try await withCheckedThrowingContinuation { continuation in
            self.continuation = continuation
            let request = ASAuthorizationAppleIDProvider().createRequest()
            // Friends uses a chosen nickname; only request the email needed for the account.
            request.requestedScopes = [.email]
            request.nonce = nonce
            let controller = ASAuthorizationController(authorizationRequests: [request])
            controller.delegate = self
            controller.presentationContextProvider = self
            self.controller = controller
            controller.performRequests()
        }
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let credential = authorization.credential as? ASAuthorizationAppleIDCredential,
              let data = credential.identityToken, let token = String(data: data, encoding: .utf8), !token.isEmpty else {
            finish(.failure(AuthenticationError.invalidResponse)); return
        }
        let code = credential.authorizationCode.flatMap { String(data: $0, encoding: .utf8) }
        finish(.success(AppleSignInCredential(identityToken: token, authorizationCode: code, user: credential.user)))
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        finish(.failure((error as? ASAuthorizationError)?.code == .canceled ? AuthenticationError.oauthCancelled : error))
    }

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        #if os(macOS)
        return NSApp.keyWindow ?? NSApp.mainWindow ?? ASPresentationAnchor()
        #else
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        return scenes.flatMap(\.windows).first(where: \.isKeyWindow) ?? ASPresentationAnchor()
        #endif
    }

    private func finish(_ result: Result<AppleSignInCredential, Error>) {
        let pending = continuation
        continuation = nil
        controller = nil
        pending?.resume(with: result)
    }
}

private struct EmptyAuthResponse: Codable {
    init() {}
}

private struct AuthErrorPayload: Decodable {
    /// The error code: `code` in the 2024-01-01 shape, `error_code` in the older one, whose `code` is the HTTP status.
    let code: String?
    let error: String?
    let message: String?
    let msg: String?
    let errorDescription: String?

    private enum CodingKeys: String, CodingKey { case code, errorCode, error, message, msg, errorDescription }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        code = (try? container.decodeIfPresent(String.self, forKey: .errorCode)) ?? (try? container.decodeIfPresent(String.self, forKey: .code))
        error = try? container.decodeIfPresent(String.self, forKey: .error)
        message = try? container.decodeIfPresent(String.self, forKey: .message)
        msg = try? container.decodeIfPresent(String.self, forKey: .msg)
        errorDescription = try? container.decodeIfPresent(String.self, forKey: .errorDescription)
    }
}

private final class AuthenticationAnchorProvider: NSObject, ASWebAuthenticationPresentationContextProviding {
    static let shared = AuthenticationAnchorProvider()

    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        #if os(macOS)
        return NSApp.keyWindow ?? NSApp.mainWindow ?? ASPresentationAnchor()
        #else
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        return scenes.flatMap(\.windows).first(where: \.isKeyWindow) ?? ASPresentationAnchor()
        #endif
    }
}

struct KeychainStore: SessionPersistence {
    let service: String
    private let account = "session"

    func save<T: Encodable>(_ value: T) throws {
        let data = try JSONEncoder.deliveryTracker.encode(value)
        let query = item
        let attributes: [String: Any] = [
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
            kSecValueData as String: data,
        ]
        var status = SecItemUpdate(query as CFDictionary, attributes as CFDictionary)
        if status == errSecItemNotFound {
            status = SecItemAdd(query.merging(attributes) { _, new in new } as CFDictionary, nil)
        }
        guard status == errSecSuccess else {
            throw AuthenticationError.sessionSaveFailed
        }
    }

    func load<T: Decodable>() -> T? {
        let query = item.merging([
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne,
        ]) { _, new in new }
        var result: CFTypeRef?
        guard SecItemCopyMatching(query as CFDictionary, &result) == errSecSuccess,
              let data = result as? Data else { return nil }
        return try? JSONDecoder.deliveryTracker.decode(T.self, from: data)
    }

    func delete() {
        SecItemDelete(item as CFDictionary)
    }

    /// The item, which a Mac keeps in the data protection keychain as iOS does: it belongs to the app, signed by
    /// its team, and its accessibility applies. A build signed otherwise finds nothing there, where the login
    /// keychain would ask for the Mac's password.
    private var item: [String: Any] {
        var query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account,
        ]
        #if os(macOS)
        query[kSecUseDataProtectionKeychain as String] = true
        #endif
        return query
    }
}

private extension Data {
    func base64URLEncodedString() -> String {
        base64EncodedString()
            .replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_")
            .replacingOccurrences(of: "=", with: "")
    }
}
