import Combine
import Foundation
import os
import SwiftUI

/// The device the app lays itself out for. The Mac app follows the iPad's layouts and copy.
enum DeviceIdiom {
    #if os(macOS)
    static let isPad = true
    #else
    static let isPad = UIDevice.current.userInterfaceIdiom == .pad
    #endif
}

/// The system clipboard.
enum Clipboard {
    static var string: String? {
        get {
            #if os(macOS)
            NSPasteboard.general.string(forType: .string)
            #else
            UIPasteboard.general.string
            #endif
        }
        set {
            #if os(macOS)
            NSPasteboard.general.clearContents()
            if let newValue { NSPasteboard.general.setString(newValue, forType: .string) }
            #else
            UIPasteboard.general.string = newValue
            #endif
        }
    }

    static func copy(_ url: URL) {
        #if os(macOS)
        let item = NSPasteboardItem()
        item.setString(url.absoluteString, forType: .URL)
        item.setString(url.absoluteString, forType: .string)
        NSPasteboard.general.clearContents()
        NSPasteboard.general.writeObjects([item])
        #else
        UIPasteboard.general.url = url
        #endif
    }
}

/// The taps a phone gives under the finger. A Mac gives none.
@MainActor enum Haptics {
    static func success() {
        #if os(iOS)
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        #endif
    }

    static func selection() {
        #if os(iOS)
        UISelectionFeedbackGenerator().selectionChanged()
        #endif
    }
}

struct AppConfiguration: Sendable {
    enum Mode: Sendable {
        case demo
        case api
    }

    let mode: Mode
    let apiBaseURL: URL
    let supabaseURL: URL?
    let supabasePublishableKey: String
    let googleAuthEnabled: Bool
    let appleAuthEnabled: Bool
    let emailOTPEnabled: Bool
    let appGroupIdentifier: String
    /// Hosts the site answered on before. Their links still open here; nothing is sent to them.
    var linkHosts: [String] = []
    var oidcProvider: String = ""
    var oidcName: String = ""
    /// Ends the names of what the app keeps for one server, so another server's parcels, ids and caches stay apart:
    /// empty on the build's own server, where nothing moves.
    var storageSuffix: String = ""
    /// Whether the server's own APNs key notifies this app (`ServerSetting.sendsAppNotifications`).
    var serverNotifies = true
    /// The Web Push key of a server that can't notify this app itself, through which Peek's relay may pass its notices on.
    var relayKey: String?
    /// Whether a parcel's page asks if it got the parcel right: on Peek's own server, and on another that says it keeps
    /// the answers (`parcelFeedback`).
    var asksParcelFeedback = true
    /// Whether a guest's invitation to an account holds for its first visits and comes back a month after it is closed:
    /// on Peek's own server, and on another that says so (`accountReminders`). Elsewhere it closes at once, for good.
    var remindsOfAccount = true
    /// Whether Peek AI's switches show, in Settings and in its sheet: on Peek's own server, and on another unless it says
    /// it has no model (`peekAi`), as a self-hosted server does; one older than the answer keeps them.
    var offersPeekAi = true

    /// Whether the app gets the server's notifications: from the server itself, or through Peek's relay once the reader
    /// turned it on. Without them the app asks for no notifications and gives the server no token.
    var appNotifications: Bool { serverNotifies || (relayKey != nil && PushRelay.chosen(for: storageSuffix)) }

    /// How this app's tokens reach a server that can't notify it itself: through Peek's relay, which signs them up only
    /// while on, and takes them off even once off (`PushRelay`). Nil for a server that sends to the app itself.
    var pushRelay: PushRelay? {
        serverNotifies ? nil : PushRelay(serverKey: appNotifications ? relayKey : nil, suffix: storageSuffix)
    }

    /// The server the app works with now: the build's own, or the one chosen in Settings (`ServerSetting.use`).
    static var current: AppConfiguration { ServerSetting.current }

    /// The build's own server and sign-in, from its Info.plist.
    static let builtIn: AppConfiguration = {
        let useAPI = value("SDTUseAPI").uppercased() == "YES"
        let baseURL = URL(string: value("SDTAPIBaseURL"))
            ?? URL(string: "https://peektracker.com")!
        let supabase = URL(string: value("SDTSupabaseURL"))
        return AppConfiguration(
            mode: useAPI ? .api : .demo,
            apiBaseURL: baseURL,
            supabaseURL: supabase,
            supabasePublishableKey: value("SDTSupabasePublishableKey"),
            googleAuthEnabled: value("SDTGoogleAuthEnabled").uppercased() == "YES",
            appleAuthEnabled: value("SDTAppleAuthEnabled").uppercased() == "YES",
            emailOTPEnabled: value("SDTEmailOTPEnabled").uppercased() != "NO",
            appGroupIdentifier: value("SDTAppGroupIdentifier").nonEmpty
                ?? "group.com.plhery.PeekDeliveryTracker",
            linkHosts: linkHosts(in: value("SDTLinkHosts")),
            oidcProvider: value("SDTOIDCProvider"),
            oidcName: value("SDTOIDCName")
        )
    }()

    /// Host names separated by spaces or commas. Anything that is not a plain host name is left out.
    static func linkHosts(in list: String) -> [String] {
        list.lowercased()
            .split(whereSeparator: { $0 == " " || $0 == "," })
            .map(String.init)
            .filter { $0.range(of: #"^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$"#, options: .regularExpression) != nil }
    }

    var authenticationConfigured: Bool {
        supabaseURL != nil && !supabasePublishableKey.isEmpty && oidcConfigurationValid
    }

    var oidcConfigurationValid: Bool {
        if oidcProvider.isEmpty && oidcName.isEmpty { return true }
        return OAuthFlow.validCustomProvider(oidcProvider)
            && !oidcName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    var oidcAuthEnabled: Bool {
        oidcConfigurationValid && !oidcProvider.isEmpty
    }

    var privacyURL: URL {
        apiBaseURL.appending(path: "privacy.html")
    }

    /// The site's landing at its own address, which shows it to someone signed in there too.
    var homePageURL: URL {
        apiBaseURL.appending(path: "home")
    }

    /// Where Peek's code is published.
    static let sourceURL = URL(string: "https://github.com/plhery/peek-delivery-tracker")!

    /// The App Store's page for writing a review of Peek; a Mac opens the Mac App Store's, which sells the same app.
    static let reviewURL: URL = {
        #if os(macOS)
        URL(string: "macappstore://apps.apple.com/app/id6823615370?action=write-review")!
        #else
        URL(string: "https://apps.apple.com/app/id6823615370?action=write-review")!
        #endif
    }()

    /// The App Store's page for Peek, which a notice's Update opens (`AppNotices`); a Mac opens the Mac App Store's.
    static let storeURL: URL = {
        #if os(macOS)
        URL(string: "macappstore://apps.apple.com/app/id6823615370")!
        #else
        URL(string: "https://apps.apple.com/app/id6823615370")!
        #endif
    }()

    /// The app's version, as the App Store shows it.
    static let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""

    /// The build's number: `1` from Xcode, the release's own once it is archived.
    static let build = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? ""

    /// A mail to Peek. Its subject names the version it is about, and nothing else goes with it.
    static func feedbackURL(version: String = version) -> URL {
        var mail = URLComponents()
        mail.scheme = "mailto"
        mail.path = "hello@peektracker.com"
        mail.queryItems = [URLQueryItem(name: "subject", value: "Peek \(version) feedback")]
        return mail.url!
    }

    private static func value(_ key: String) -> String {
        guard let raw = Bundle.main.object(forInfoDictionaryKey: key) as? String else { return "" }
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.contains("$(") ? "" : trimmed
    }
}

/// Another server that runs Peek's code, with what it said it offers at `/api/public/instance`.
struct ServerChoice: Codable, Equatable, Sendable {
    var origin: URL
    var instance: InstanceResponse
}

/// Which server the app works with: the build's own, Peek's, or another one the reader chose
/// (Settings › Account & data › Advanced › Server).
enum ServerSetting {
    /// The oldest API the app accepts from another server; raised when the app relies on something older servers lack.
    static let minimumAPIVersion = 1

    enum Failure: Error, Equatable {
        case unreachable
        case notPeek
        case tooOld

        var messageKey: String {
            switch self {
            case .unreachable: "server.unreachable"
            case .notPeek: "server.notPeek"
            case .tooOld: "server.tooOld"
            }
        }
    }

    /// The origin an address someone typed names, over HTTPS alone: `https://` when no scheme is given, and no path,
    /// query, fragment or credentials.
    static func origin(from text: String) -> URL? {
        var value = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !value.isEmpty, !value.contains(where: \.isWhitespace) else { return nil }
        if !value.contains("://") { value = "https://" + value }
        guard let typed = URLComponents(string: value), typed.scheme?.lowercased() == "https",
              let host = typed.host?.lowercased(), !host.isEmpty, typed.user == nil, typed.password == nil
        else { return nil }
        var origin = URLComponents()
        origin.scheme = "https"
        origin.host = host
        origin.port = typed.port == 443 ? nil : typed.port
        return origin.url
    }

    /// What a server's answer to `/api/public/instance` means. A site that refuses the address, such as with a 404, is
    /// there but not Peek; one that fails, is too busy or timed out may be Peek, down for now.
    static func instance(from data: Data, status: Int) -> Result<InstanceResponse, Failure> {
        guard (200..<300).contains(status) else {
            return .failure((400..<500).contains(status) && status != 408 && status != 429 ? .notPeek : .unreachable)
        }
        guard let instance = try? JSONDecoder().decode(InstanceResponse.self, from: data) else {
            return .failure(.notPeek)
        }
        return instance.apiVersion >= minimumAPIVersion ? .success(instance) : .failure(.tooOld)
    }

    /// Asks a server what it offers.
    static func ask(_ origin: URL, session: URLSession = .shared) async -> Result<InstanceResponse, Failure> {
        var request = URLRequest(url: origin.appending(path: "api/public/instance"), timeoutInterval: 15)
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        guard let (data, response) = try? await session.data(for: request),
              let status = (response as? HTTPURLResponse)?.statusCode else {
            return .failure(.unreachable)
        }
        return instance(from: data, status: status)
    }

    /// The chosen server, with its last answer. Nothing is kept for the build's own server.
    static let choiceKey = "sdt.server.v1"
    /// Whether crashes on another server reach Peek's Sentry. It stays off until the reader turns it on.
    static let crashReportsKey = "sdt.server.crashReports"
    /// The last answer of the server a build is made for, kept when that server isn't Peek's (`ownConfiguration`).
    static let ownAnswerKey = "sdt.server.own.v1"
    /// Peek's own site, whose app asks about parcels and reminds guests of accounts as its pages do.
    static let peekHost = "peektracker.com"

    private static let chosen = OSAllocatedUnfairLock<AppConfiguration?>(initialState: nil)

    /// The configuration on the kept choice, read once and then set by `use`.
    static var current: AppConfiguration {
        chosen.withLock { value in
            if let value { return value }
            let read = configuration(ownConfiguration(.builtIn), choice: storedChoice())
            value = read
            return read
        }
    }

    /// The server chosen on this device, unless it is the build's own or unreadable.
    static func storedChoice(in defaults: UserDefaults = .standard, builtIn: AppConfiguration = .builtIn) -> ServerChoice? {
        guard let data = defaults.data(forKey: choiceKey),
              let choice = try? JSONDecoder().decode(ServerChoice.self, from: data),
              !isBuiltIn(choice.origin, builtIn) else { return nil }
        return choice
    }

    /// Keeps a choice for the next launch; nil, or the build's own server, removes it.
    static func save(_ choice: ServerChoice?, in defaults: UserDefaults = .standard, builtIn: AppConfiguration = .builtIn) {
        guard let choice, !isBuiltIn(choice.origin, builtIn), let data = try? JSONEncoder().encode(choice) else {
            defaults.removeObject(forKey: choiceKey)
            return
        }
        defaults.set(data, forKey: choiceKey)
    }

    /// Switches the app's configuration to a server: the stores made after this call work with it.
    static func use(_ choice: ServerChoice?) {
        save(choice)
        let next = configuration(ownConfiguration(.builtIn), choice: choice)
        chosen.withLock { $0 = next }
    }

    /// A server's answer at launch. A new answer replaces the kept one; an unreachable server keeps it. `tooOld` says
    /// the server now runs a version this app can't use.
    static func refreshed(_ choice: ServerChoice, answer: Result<InstanceResponse, Failure>) -> (choice: ServerChoice, tooOld: Bool) {
        switch answer {
        case .success(let instance): (ServerChoice(origin: choice.origin, instance: instance), false)
        case .failure(.tooOld): (choice, true)
        case .failure: (choice, false)
        }
    }

    /// At launch on another server, asks it again what it offers and keeps the answer for the next launch, so the
    /// stores of this one don't change under the reader. Returns whether the server is now too old for the app.
    static func recheck(session: URLSession = .shared, defaults: UserDefaults = .standard) async -> Bool {
        guard let choice = storedChoice(in: defaults) else { return false }
        let (fresh, tooOld) = refreshed(choice, answer: await ask(choice.origin, session: session))
        // A switch made while the server answered wins.
        if fresh != choice, storedChoice(in: defaults) == choice { save(fresh, in: defaults) }
        return tooOld
    }

    /// Whether the build is made for Peek's own server, as the App Store's is, or for none (the demo).
    static func isPeeks(_ builtIn: AppConfiguration) -> Bool {
        builtIn.mode == .demo || builtIn.apiBaseURL.host?.lowercased() == peekHost
    }

    /// The build's own server as the app works with it. A build made for another server, such as a self-hoster's, asks
    /// about parcels and reminds guests of accounts as that server last said (`recheckOwn`), as the app does on a server
    /// chosen in Settings, and does neither until it has answered; it shows Peek AI's switches until that server says it
    /// has no model. Peek's own build keeps what it always did.
    static func ownConfiguration(_ builtIn: AppConfiguration, defaults: UserDefaults = .standard) -> AppConfiguration {
        if isPeeks(builtIn) { return builtIn }
        let instance = ownAnswer(in: defaults, builtIn: builtIn)
        var own = builtIn
        own.asksParcelFeedback = instance?.parcelFeedback ?? false
        own.remindsOfAccount = instance?.accountReminders ?? false
        // Only a server that says it has no model hides Peek AI's switches.
        own.offersPeekAi = instance?.peekAi ?? true
        return own
    }

    /// What the build's own server last answered, unless the answer came from the server of an earlier build.
    private static func ownAnswer(in defaults: UserDefaults, builtIn: AppConfiguration) -> InstanceResponse? {
        guard let data = defaults.data(forKey: ownAnswerKey),
              let kept = try? JSONDecoder().decode(ServerChoice.self, from: data),
              isBuiltIn(kept.origin, builtIn) else { return nil }
        return kept.instance
    }

    /// At launch on a build made for another server than Peek's, asks that server what it offers and keeps the answer
    /// for the next launch (`ownConfiguration`); an unreachable server keeps the last one. Peek's own build asks nothing.
    static func recheckOwn(session: URLSession = .shared, defaults: UserDefaults = .standard,
                           builtIn: AppConfiguration = .builtIn) async {
        guard !isPeeks(builtIn), case .success(let instance) = await ask(builtIn.apiBaseURL, session: session),
              let data = try? JSONEncoder().encode(ServerChoice(origin: builtIn.apiBaseURL, instance: instance)) else { return }
        defaults.set(data, forKey: ownAnswerKey)
    }

    /// Whether crashes reach Peek's Sentry: always on the build's own server, on another once the reader agreed.
    static func reportsCrashes(_ configuration: AppConfiguration = .current, builtIn: AppConfiguration = .builtIn,
                               defaults: UserDefaults = .standard) -> Bool {
        isBuiltIn(configuration.apiBaseURL, builtIn) || defaults.bool(forKey: crashReportsKey)
    }

    /// Whether an origin is the build's own server, which needs no choice.
    static func isBuiltIn(_ origin: URL, _ builtIn: AppConfiguration) -> Bool {
        origin.host?.lowercased() == builtIn.apiBaseURL.host?.lowercased() && origin.port == builtIn.apiBaseURL.port
    }

    /// The app's configuration on the chosen server. Another server signs in with its own Supabase and the methods its
    /// page offers, never with Apple: deleting an account revokes Apple's tokens with the key of the app's own team.
    static func configuration(_ builtIn: AppConfiguration, choice: ServerChoice?) -> AppConfiguration {
        guard let choice, !isBuiltIn(choice.origin, builtIn) else { return builtIn }
        let auth = choice.instance.auth
        return AppConfiguration(
            mode: .api,
            apiBaseURL: choice.origin,
            supabaseURL: auth.flatMap { URL(string: $0.supabaseURL) },
            supabasePublishableKey: auth?.publishableKey ?? "",
            googleAuthEnabled: auth?.google ?? false,
            appleAuthEnabled: false,
            emailOTPEnabled: auth?.email ?? false,
            appGroupIdentifier: builtIn.appGroupIdentifier,
            oidcProvider: auth?.oidc?.provider ?? "",
            oidcName: auth?.oidc?.name ?? "",
            storageSuffix: storageSuffix(for: choice.origin),
            serverNotifies: sendsAppNotifications(choice.instance),
            relayKey: sendsAppNotifications(choice.instance) ? nil : choice.instance.push.vapidPublicKey,
            // A server that leaves them out, older than them, asks nothing and reminds no one.
            asksParcelFeedback: choice.instance.parcelFeedback ?? false,
            remindsOfAccount: choice.instance.accountReminders ?? false,
            offersPeekAi: choice.instance.peekAi ?? true
        )
    }

    /// What tells another server's data on this device from Peek's: `-host`, with `:port` when the origin names one.
    static func storageSuffix(for origin: URL) -> String {
        "-" + (origin.host?.lowercased() ?? "") + (origin.port.map { ":\($0)" } ?? "")
    }

    /// Whether the server's APNs key sends to this app, which only the app's own team's key does.
    static func sendsAppNotifications(_ instance: InstanceResponse, bundleID: String? = Bundle.main.bundleIdentifier) -> Bool {
        guard let bundleID, let sent = instance.push.apnsBundleID else { return false }
        return sent == bundleID
    }
}

extension String {
    var nonEmpty: String? { isEmpty ? nil : self }
}

enum AppLanguage: String, CaseIterable, Identifiable, Codable, Hashable {
    /// `pt` is European Portuguese and `zh` Simplified Chinese, as on the web.
    case en, de, fr, it, es, pt, ptBR = "pt-br", pl, ru, zh, uk

    var id: String { rawValue }
    var locale: Locale { ExtensionLocalizer.locale(for: rawValue) }

    /// The language a device's language tag names, when Peek speaks it (`ExtensionLocalizer.language(tag:)`).
    init?(tag: String) {
        guard let language = ExtensionLocalizer.language(tag: tag) else { return nil }
        self.init(rawValue: language)
    }

    static let storageKey = "deliveryTrackerLocale"
    /// The chosen language, else the first of the device's languages the app speaks.
    static var current: AppLanguage {
        let saved = UserDefaults.standard.string(forKey: storageKey)
        let preferred = Locale.preferredLanguages.lazy.compactMap(AppLanguage.init(tag:)).first
        return AppLanguage(rawValue: saved ?? "") ?? preferred ?? .en
    }

    /// The language carriers' names and pages are read in, as the web's `catalogLanguage`: Brazilian Portuguese
    /// reads the catalog's Portuguese, and a language the catalog doesn't have its English.
    var catalogLanguage: AppLanguage {
        switch self {
        case .ptBR: .pt
        case .ru, .zh, .uk: .en
        default: self
        }
    }

    var nativeName: String {
        switch self {
        case .en: "English"
        case .de: "Deutsch"
        case .fr: "Français"
        case .it: "Italiano"
        case .es: "Español"
        case .pt: "Português"
        case .ptBR: "Português (Brasil)"
        case .pl: "Polski"
        case .ru: "Русский"
        case .zh: "简体中文"
        case .uk: "Українська"
        }
    }
}

enum DistanceUnit: String, CaseIterable {
    case kilometres = "km"
    case miles = "mi"

    /// Miles where the system measures in them (the US and the UK), else kilometres.
    static func system(_ locale: Locale = .autoupdatingCurrent) -> DistanceUnit {
        locale.measurementSystem == .metric ? .kilometres : .miles
    }
}

/// The unit the app writes distances in: the system's, or one chosen over it. A missing or unknown value is automatic.
enum DistancePreference: String, CaseIterable {
    case automatic = "auto"
    case kilometres = "km"
    case miles = "mi"

    init(stored: String?) { self = stored.flatMap(Self.init(rawValue:)) ?? .automatic }

    func unit(system: DistanceUnit) -> DistanceUnit {
        switch self {
        case .automatic: system
        case .kilometres: .kilometres
        case .miles: .miles
        }
    }
}

/// The unit the app writes weights in, and the sides of parcels with them: the system's, or one chosen over it. A
/// missing or unknown value is automatic.
enum WeightPreference: String, CaseIterable {
    case automatic = "auto"
    case kilograms = "kg"
    case pounds = "lb"

    init(stored: String?) { self = stored.flatMap(Self.init(rawValue:)) ?? .automatic }

    /// The weight unit of a reader who chose none yet: the one their distance units brought before weights had a choice
    /// of their own, kilograms with kilometres and pounds with miles.
    init(carriedFrom distance: DistancePreference) {
        switch distance {
        case .automatic: self = .automatic
        case .kilometres: self = .kilograms
        case .miles: self = .pounds
        }
    }

    func unit(system: WeightUnit) -> WeightUnit {
        switch self {
        case .automatic: system
        case .kilograms: .kilograms
        case .pounds: .pounds
        }
    }
}

enum WeightUnit: String, CaseIterable {
    case kilograms = "kg"
    case pounds = "lb"

    /// Pounds where the system measures in US units (the United States and Liberia), else kilograms, the UK's included,
    /// and Myanmar's, which Apple's data measures as the UK does: miles, but kilograms. The web does the same.
    static func system(_ locale: Locale = .autoupdatingCurrent) -> WeightUnit {
        locale.measurementSystem == .us ? .pounds : .kilograms
    }

    private static let kilogramsPerPound = 0.45359237

    /// A weight Peek read as a number of kilograms, in this unit and `locale`'s digits: kilograms to three decimals,
    /// pounds to one, or to three under a tenth of a pound, as the web and Android apps write it.
    func format(kilograms: Double, locale: Locale) -> String {
        switch self {
        case .kilograms:
            return kilograms.formatted(.number.locale(locale).precision(.fractionLength(0...3))) + " kg"
        case .pounds:
            let pounds = kilograms / Self.kilogramsPerPound
            return pounds.formatted(.number.locale(locale).precision(.fractionLength(0...(pounds < 0.1 ? 3 : 1)))) + " lb"
        }
    }

    private static let centimetresPerInch = 2.54
    /// Two or three sides in centimetres, as the carriers' adapters write them: "40 × 30 × 20 cm", "40 x 30.5 cm".
    private static let sidesInCentimetres = try? NSRegularExpression(
        pattern: #"^(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)(?:\s*[x×]\s*(\d+(?:\.\d+)?))?\s*cm$"#, options: [.caseInsensitive]
    )

    /// A parcel's dimensions as its carrier wrote them, in inches where weights are written in pounds: two or three sides
    /// in centimetres, each to one decimal in `locale`'s digits. Any other text is shown as written, as the web and
    /// Android apps show it.
    func dimensions(_ text: String, locale: Locale) -> String {
        let written = text.trimmingCharacters(in: .whitespacesAndNewlines)
        let range = NSRange(written.startIndex..., in: written)
        guard self == .pounds, let match = Self.sidesInCentimetres?.firstMatch(in: written, range: range) else { return written }
        let sides = (1..<match.numberOfRanges).compactMap { Range(match.range(at: $0), in: written).flatMap { Double(written[$0]) } }
        return sides.map { ($0 / Self.centimetresPerInch).formatted(.number.locale(locale).precision(.fractionLength(0...1))) }
            .joined(separator: " × ") + " in"
    }
}

private struct DistanceUnitKey: EnvironmentKey {
    static let defaultValue = DistanceUnit.kilometres
}

extension EnvironmentValues {
    var distanceUnit: DistanceUnit {
        get { self[DistanceUnitKey.self] }
        set { self[DistanceUnitKey.self] = newValue }
    }
}

@MainActor
final class Localizer: ObservableObject {
    /// The clock chosen in Settings, kept in the App Group too for the notification service extension.
    @Published var clock: ClockPreference {
        didSet {
            defaults.set(clock.rawValue, forKey: DeviceClock.preferenceKey)
            saveSharedClock()
            resolveUnits()
        }
    }
    /// Whether times are written on the 24-hour clock: the one chosen, else the system's.
    @Published private(set) var use24HourTime: Bool
    private static let distanceStorageKey = "sdt.native.distanceUnit"
    @Published var distance: DistancePreference {
        didSet {
            defaults.set(distance.rawValue, forKey: Self.distanceStorageKey)
            resolveUnits()
        }
    }
    /// The unit distances are written in: the one chosen, else the system's.
    @Published private(set) var distanceUnit: DistanceUnit
    private static let weightStorageKey = "sdt.native.weightUnit"
    /// The weight unit chosen in Settings. Where none is saved, the one the distance units saved brought before weights
    /// had their own choice, saved once so that a later change of distance units leaves weights as they are.
    @Published var weight: WeightPreference {
        didSet { defaults.set(weight.rawValue, forKey: Self.weightStorageKey) }
    }
    /// What the system says, which Automatic follows. They change with the device's settings while the app is open.
    @Published private(set) var systemUses24HourTime: Bool
    @Published private(set) var systemDistanceUnit: DistanceUnit
    @Published private(set) var systemWeightUnit: WeightUnit
    private let readSystemClock: () -> Bool
    private let readSystemDistanceUnit: () -> DistanceUnit
    private let readSystemWeightUnit: () -> WeightUnit
    private var systemChanges: AnyCancellable?
    private let defaults: UserDefaults
    private let sharedClockDefaults: UserDefaults?

    @Published var language: AppLanguage {
        didSet {
            UserDefaults.standard.set(language.rawValue, forKey: AppLanguage.storageKey)
            saveSharedLanguage()
        }
    }

    private let dictionaries: [String: [String: String]]
    private struct TrackingMessages: Decodable {
        struct Event: Decodable { let key: String; let variables: [String: String] }
        let events: [String: Event]
        let failures: [String: String]
        /// The common scans' words in every language, by template (the scraper's data/scan-templates.json).
        var templates: [String: [String: String]]? = nil
    }
    private let trackingMessages: TrackingMessages
    /// Where the copy names the iPhone, an iPad reads the key's `.ipad` variant and a Mac its `.mac` one.
    private let variant: String?

    init(
        bundle: Bundle = .main, onPad: Bool = DeviceIdiom.isPad, defaults: UserDefaults = .standard,
        sharedClockDefaults: UserDefaults? = nil,
        systemUses24HourTime: @escaping () -> Bool = { DeviceClock.systemUses24HourTime() },
        systemDistanceUnit: @escaping () -> DistanceUnit = { DistanceUnit.system() },
        systemWeightUnit: @escaping () -> WeightUnit = { WeightUnit.system() }
    ) {
        self.defaults = defaults
        self.sharedClockDefaults = sharedClockDefaults
        readSystemClock = systemUses24HourTime
        readSystemDistanceUnit = systemDistanceUnit
        readSystemWeightUnit = systemWeightUnit
        let clock = ClockPreference(stored: defaults.string(forKey: DeviceClock.preferenceKey))
        let distance = DistancePreference(stored: defaults.string(forKey: Self.distanceStorageKey))
        let systemClock = systemUses24HourTime(), systemUnit = systemDistanceUnit()
        self.clock = clock
        self.distance = distance
        let savedWeight = defaults.string(forKey: Self.weightStorageKey)
        let weight = savedWeight.map(WeightPreference.init(stored:)) ?? WeightPreference(carriedFrom: distance)
        if savedWeight == nil { defaults.set(weight.rawValue, forKey: Self.weightStorageKey) }
        self.weight = weight
        self.systemUses24HourTime = systemClock
        self.systemDistanceUnit = systemUnit
        self.systemWeightUnit = systemWeightUnit()
        use24HourTime = clock.uses24HourTime(system: systemClock)
        distanceUnit = distance.unit(system: systemUnit)
        #if os(macOS)
        variant = "mac"
        #else
        variant = onPad ? "ipad" : nil
        #endif
        if let url = bundle.url(forResource: "TrackingMessages", withExtension: "json"),
           let data = try? Data(contentsOf: url),
           let decoded = try? JSONDecoder().decode(TrackingMessages.self, from: data) {
            trackingMessages = decoded
        } else {
            trackingMessages = TrackingMessages(events: [:], failures: [:])
        }
        language = AppLanguage.current
        // The app's own copy is the one it reads through `ExtensionLocalizer` too, held once.
        if bundle == .main, !ExtensionLocalizer.bundledDictionaries.isEmpty {
            dictionaries = ExtensionLocalizer.bundledDictionaries
        } else if let url = bundle.url(forResource: "Localization", withExtension: "json"),
           let data = try? Data(contentsOf: url),
           let decoded = try? JSONDecoder().decode([String: [String: String]].self, from: data) {
            dictionaries = decoded
        } else {
            dictionaries = ["en": [:]]
        }
        saveSharedLanguage()
        saveSharedClock()
        systemChanges = NotificationCenter.default.publisher(for: NSLocale.currentLocaleDidChangeNotification)
            .receive(on: DispatchQueue.main)
            .sink { [weak self] _ in MainActor.assumeIsolated { self?.systemChanged() } }
    }

    /// Reads the system's clock and unit again, as a change in the device's settings asks.
    func systemChanged() {
        systemUses24HourTime = readSystemClock()
        systemDistanceUnit = readSystemDistanceUnit()
        systemWeightUnit = readSystemWeightUnit()
        resolveUnits()
    }

    /// The unit weights are written in: the one chosen, else the system's.
    var weightUnit: WeightUnit { weight.unit(system: systemWeightUnit) }

    /// A weight Peek read in kilograms, in `weightUnit` and the app language's digits.
    func weight(kilograms: Double) -> String {
        weightUnit.format(kilograms: kilograms, locale: language.locale)
    }

    /// A parcel's dimensions as its carrier wrote them, in inches where `weightUnit` is pounds.
    func dimensions(_ text: String) -> String {
        weightUnit.dimensions(text, locale: language.locale)
    }

    private func resolveUnits() {
        let clock = clock.uses24HourTime(system: systemUses24HourTime)
        if use24HourTime != clock { use24HourTime = clock }
        let unit = distance.unit(system: systemDistanceUnit)
        if distanceUnit != unit { distanceUnit = unit }
    }

    private func saveSharedClock() {
        sharedClockDefaults?.set(clock.rawValue, forKey: DeviceClock.preferenceKey)
    }

    private func saveSharedLanguage() {
        UserDefaults(suiteName: AppConfiguration.current.appGroupIdentifier)?
            .set(language.rawValue, forKey: AppLanguage.storageKey)
    }

    func text(_ key: String, _ variables: [String: CustomStringConvertible] = [:]) -> String {
        let messages = dictionaries[language.rawValue] ?? dictionaries["en"] ?? [:]
        let key = variant.flatMap { messages["\(key).\($0)"] != nil ? "\(key).\($0)" : nil } ?? key
        let count = variables["count"].flatMap { Double($0.description) }
        let category = count.map { Self.countForm($0, in: language) } ?? "other"
        let baseKey = ["one", "few", "many"].first { key.hasSuffix(".\($0)") }
            .map { String(key.dropLast($0.count + 1)) } ?? key
        let pluralKey = "\(baseKey).\(category)"
        let selectedKey = category != "other" && messages[pluralKey] != nil ? pluralKey : key
        let message = messages[selectedKey]
            ?? dictionaries["en"]?[selectedKey]
            ?? key
        return LittleWords.filled(message, variables.mapValues { $0.description }, languageCode: language.rawValue)
    }

    /// The form a count takes, which the extensions pick as the app does.
    static func countForm(_ count: Double, in language: AppLanguage) -> String {
        ExtensionLocalizer.countForm(count, languageCode: language.rawValue)
    }

    /// What a failed Apple or Google sign-in says: what to do when the failure says something the reader can act on (no
    /// connection, maintenance, another Apple Account, a server refusal with its own words), otherwise to try again or
    /// sign in with email. That covers a sign-in the server took but the app then dropped, and a keychain refusal.
    func providerSignInErrorMessage(_ error: Error) -> String {
        switch error {
        case is URLError, is ServerDown, AuthenticationError.otherAppleAccount, AuthenticationError.notConfigured:
            return errorMessage(error)
        case AuthenticationError.server(let message, _):
            let said = serviceErrorMessage(message, fallback: "auth.providerFailed")
            // A code is what email sends: Apple and Google have none to request again.
            return said == text("error.invalidCode") ? text("auth.providerFailed") : said
        default:
            return text("auth.providerFailed")
        }
    }

    /// `fallback`: what a failure the app has no guidance for says, in place of the generic message, such as what the
    /// action that failed was.
    func errorMessage(_ error: Error, fallback: String? = nil) -> String {
        if error is NativeVerificationFailed { return text("door.verification.body") }
        if let error = error as? DeliveryAPIError {
            switch error {
            case .authenticationExpired:
                return text("native.error.authenticationExpired")
            case .duplicateTracking:
                return text("native.error.duplicateTracking")
            case .invalidResponse:
                return text(fallback ?? "native.error.invalidResponse")
            case .labelTooLong:
                return text("native.error.labelTooLong")
            case .notificationsDenied:
                return text("native.notificationsDenied")
            case .parcelMissing:
                return text("native.parcelMissing")
            case .pushTokenUnavailable:
                return text("native.apnsTokenError")
            case .refreshFailed:
                return text("native.error.refreshFailed")
            case .refreshTimeout:
                return text("app.refreshTimeout")
            case .rateLimited:
                return text("native.error.rateLimited")
            case .allowanceUsed:
                return text("error.allowanceUsed")
            case .service(let message):
                return serviceErrorMessage(message, fallback: fallback ?? "error.generic")
            case .serviceFailed(let status):
                return fallback.map { text($0) } ?? text("native.error.serviceFailed", ["status": status])
            }
        }
        if error is DeviceLookupsSpent { return text("peek.dailyLimit") }
        if let refusal = error as? DevicePostcodeRefusal {
            let carrier = ["carrier": CarrierCatalog.shared.info(for: refusal.carrier, language: language).displayName]
            switch refusal {
            case .refused: return text("link.postcode.refused", carrier)
            case .tries(_, let until): return text("link.postcode.tries", ["time": clockTime(until)])
            case .unreachable: return text("link.postcode.unreachable", carrier)
            }
        }
        if let down = error as? ServerDown { return maintenanceText(down.notice ?? .unannounced, readAt: nil) }
        if let error = error as? AuthenticationError {
            switch error {
            case .notConfigured:
                return text("native.auth.notConfigured")
            case .invalidResponse:
                return text("native.auth.invalidResponse")
            case .missingSession:
                return text("native.auth.missingSession")
            case .oauthCancelled:
                return text("native.auth.cancelled")
            case .requestFailed(let status):
                return text("native.auth.requestFailed", ["status": status])
            case .secureRequestFailed:
                return text("native.auth.secureRequest")
            case .sessionSaveFailed:
                return text("native.auth.saveSession")
            case .otherAppleAccount:
                return text("native.auth.otherAppleAccount")
            case .server(let message, _):
                return serviceErrorMessage(message, fallback: "auth.verifyFailed")
            }
        }
        if error is URLError { return text("error.connection") }
        return text(fallback ?? "error.generic")
    }

    private func serviceErrorMessage(_ message: String, fallback: String = "error.generic") -> String {
        let value = message.lowercased()
        let rules: [(String, String)] = [
            // The day's allowance lasts until tomorrow, not a moment.
            ("allowance is used up", "error.allowanceUsed"),
            ("rate.?limit|too many requests", "error.rateLimited"),
            // Auth could not send its email, such as when the mail service's allowance is used up: not the address.
            ("error sending .*email", "auth.sendUnavailable"),
            ("otp_expired|invalid.*(code|token)|(code|token).*expired", "error.invalidCode"),
            ("email.*(invalid|valid)|invalid.*email", "error.invalidEmail"),
            ("amazon shipping could not be checked", "add.amazonCheckUnavailable"),
            ("amazon logistics.*amazon account", "add.amazonAccount"),
            ("postcode|postal code", "error.postcode"),
            ("tracking.*(url|link)|complete.*link", "error.trackingLink"),
            // An account with all the open parcels it can hold. A restore has nothing to "add".
            ("reached its parcel limit",
             ["detail.restoreFailed", "order.restoreFailed"].contains(fallback) ? "detail.restoreFull" : "linkapp.full"),
            ("not a real tracking number", "tracking.failure.placeholderNumber"),
            ("tracking (number|input)|parcel number", "error.trackingNumber"),
            ("80 characters|label.*long", "error.nameTooLong"),
            ("package not found|parcel.*no longer", "native.parcelMissing"),
        ]
        for (pattern, key) in rules where value.range(of: pattern, options: .regularExpression) != nil {
            return text(key)
        }
        return text(fallback)
    }

    func eventDescription(_ description: String) -> String {
        guard let event = trackingMessages.events[description] else { return description }
        return text(event.key, event.variables)
    }

    /// A scan's words for the reader. A common scan the carrier worded in another language than the reader's names its
    /// template, whose words in the reader's language it reads in; the rest read as `eventDescription(_:)` reads them.
    func eventDescription(_ description: String, template: ScanTemplate?) -> String {
        let base = { (language: String) in language.split(separator: "-").first.map(String.init) ?? language }
        if let template, base(template.language) != base(language.rawValue),
           let texts = trackingMessages.templates?[template.id],
           let text = texts[language.rawValue] ?? texts["en"] {
            return text
        }
        return eventDescription(description)
    }

    /// A scan's words, else its stage's, "Sent back" for the return of a parcel that is (`sentBack`, `Parcel.wasSentBack`).
    func eventWording(_ event: TrackingEvent, sentBack: Bool) -> String {
        let stage = sentBack && event.stage == .returned ? Parcel.sentBackKey : event.stage.localizationKey
        return eventDescription(event.description.nonEmpty ?? text(stage), template: event.template)
    }

    /// A planned step's words, as a scan's, else its stage's.
    func plannedWording(_ step: PlannedTrackingEvent) -> String {
        eventDescription(step.description.nonEmpty ?? text(step.stage.localizationKey), template: step.template)
    }

    /// "Yusuda posts a pre-written timeline, not real scans", naming `carrier`, which wrote it (`Parcel.writtenAheadOnly`).
    func writtenAheadLine(_ carrier: CarrierID) -> String {
        text("attention.writtenAhead", ["carrier": CarrierCatalog.shared.info(for: carrier, language: language).displayName])
    }

    /// The card's flag for the written step (`Parcel.writtenAheadStep`), naming its stage and day: "Carrier’s plan:
    /// Delivered 1 Dec (not a scan)", or once Peek stopped checking the parcel (`stopped`, `Parcel.checksStoppedAt`)
    /// "Carrier’s plan: Delivered 1 Dec · Peek stopped checking".
    func writtenAheadStepFlag(_ step: PlannedTrackingEvent, stopped: Bool, now: Date = Date()) -> String {
        text(stopped ? "attention.writtenAheadPlanStopped" : "attention.writtenAheadPlan",
             ["stage": text(step.stage.localizationKey), "date": writtenStepDay(step, now: now)])
    }

    /// The page's line for the written step (`Parcel.writtenAheadStep`), naming `carrier`, which wrote it: "Xinghe
    /// Freight’s plan: Delivered on 1 Dec. Written when the order was made, not a scan."
    func writtenAheadPlanLine(_ carrier: CarrierID, step: PlannedTrackingEvent, now: Date = Date()) -> String {
        text("detail.writtenAheadPlan", ["carrier": CarrierCatalog.shared.info(for: carrier, language: language).displayName,
                                         "stage": text(step.stage.localizationKey), "date": writtenStepDay(step, now: now)])
    }

    /// The day a written step is planned for, on the reader's calendar, without its weekday (`shortDate`): "1 Dec",
    /// "1. Dez", "12月1日". A step dated by its day alone is that day.
    func writtenStepDay(_ step: PlannedTrackingEvent, now: Date = Date()) -> String {
        step.displayDate.map { shortDate($0, now: now, weekday: false) } ?? ""
    }

    /// What the card's flag says of a carrier that writes the parcel's route ahead (`Parcel.writtenAheadLine`): its plan
    /// for the written step and that step's day, adding that Peek stopped checking once it did, or that its timeline is
    /// pre-written. None for another parcel.
    func writtenAheadFlag(for parcel: Parcel, now: Date = Date()) -> String? {
        guard let writer = parcel.writtenAheadBy else { return nil }
        if let step = parcel.writtenAheadStep { return writtenAheadStepFlag(step, stopped: parcel.checksStoppedAt != nil, now: now) }
        return parcel.writtenAheadOnly ? writtenAheadLine(writer) : nil
    }

    /// What the parcel's page says under the status of a carrier that writes the parcel's route ahead
    /// (`Parcel.writtenAheadLine`): its plan for the written step and that step's day, or that its timeline is
    /// pre-written. None for another parcel.
    func writtenAheadLine(for parcel: Parcel, now: Date = Date()) -> String? {
        guard let writer = parcel.writtenAheadBy else { return nil }
        if let step = parcel.writtenAheadStep { return writtenAheadPlanLine(writer, step: step, now: now) }
        return parcel.writtenAheadOnly ? writtenAheadLine(writer) : nil
    }

    /// The page's second line under the carrier's plan once Peek stopped checking the parcel on its schedule
    /// (`Parcel.checksStopped`): "Peek stopped checking: this carrier adds no real scans." None otherwise.
    func checksStoppedLine(for parcel: Parcel) -> String? {
        parcel.checksStopped ? text("detail.checksStopped") : nil
    }

    /// Why a parcel's check failed, from the service's stable code alone: diagnostics never reach the reader. `website` is
    /// false for a carrier the catalog gives no page (`CarrierCatalog.hasWebsite`): no message then sends the reader to
    /// its website.
    func trackingFailureMessage(_ error: String, website: Bool = true) -> String {
        let kind = error.hasPrefix("carrier:") ? String(error.dropFirst("carrier:".count)) : ""
        let key = trackingMessages.failures[kind] ?? "detail.trackingUnavailable"
        return text(website ? key : Self.noWebsiteFailures[key] ?? key)
    }

    /// The failures' copy for a carrier the catalog gives no page: none sends the reader to its website.
    private static let noWebsiteFailures = [
        "detail.trackingUnavailable": "detail.trackingUnavailableNoWebsite",
        "tracking.failure.challenge": "tracking.failure.challengeNoWebsite",
        "tracking.failure.input": "tracking.failure.inputNoWebsite",
    ]

    /// A window between two days, or within one day, which it names once: "Tue 5 Mar, 10:00–14:00". Once its first day
    /// has passed, both ends are dated, each with its hour when the carrier gave one: "Wed 4 Nov – Fri 6 Nov",
    /// "Wed 4 Nov, 16:00 – Fri 6 Nov, 10:00".
    func deliveryWindow(from: String?, to: String, now: Date = Date()) -> String {
        let end = expectedDelivery(to, now: now)
        guard let from, let startDate = DateParser.deliveryDate(from),
              let endDate = DateParser.deliveryDate(to), startDate < endDate else { return end }
        if from.contains("T"), to.contains("T"), let start = DateParser.date(from), let finish = DateParser.date(to),
           Calendar.current.isDate(start, inSameDayAs: finish) {
            let day = formatter("yyyy-MM-dd", posix: true, gregorian: true).string(from: start)
            return dayAndTime(expectedDelivery(day, now: now), "\(clockTime(start))–\(clockTime(finish))")
        }
        if let days = windowDays(from: from, to: to), days.first < Calendar.current.startOfDay(for: now) {
            let starting = from.contains("T") && DateParser.date(from) != nil ? dateTime(from, now: now) : shortDate(days.first, now: now)
            let ending = to.contains("T") && DateParser.date(to) != nil ? dateTime(to, now: now) : shortDate(days.last, now: now)
            return "\(starting) – \(ending)"
        }
        return "\(expectedDelivery(from, now: now)) – \(end)"
    }

    /// The first and last day of a window that spans more than one.
    private func windowDays(from: String?, to: String) -> (first: Date, last: Date)? {
        guard let from, let start = DateParser.deliveryDate(from), let end = DateParser.deliveryDate(to) else { return nil }
        let calendar = Calendar.current
        let (first, last) = (calendar.startOfDay(for: start), calendar.startOfDay(for: end))
        return first < last ? (first, last) : nil
    }

    /// An estimate as short as a card writes it. A window of several days reads whole until it begins, then by the day
    /// it ends, since the parcel may come any day until then: "by Fri 6 Nov". The parcel's page gives the whole window.
    func deliveryEstimate(from: String?, to: String, now: Date = Date()) -> String {
        let calendar = Calendar.current
        let today = calendar.startOfDay(for: now)
        guard let days = windowDays(from: from, to: to), days.first <= today, days.last >= today else {
            return deliveryWindow(from: from, to: to, now: now)
        }
        return byDay(days.last, now: now)
    }

    /// The estimate by its day alone, for a line with no room for its hours or both ends of its window: "tomorrow", "by
    /// Fri 6 Nov".
    func deliveryEstimateDay(from: String?, to: String, now: Date = Date()) -> String {
        if let days = windowDays(from: from, to: to) { return byDay(days.last, now: now) }
        return DateParser.deliveryDate(to).map { deliveryDate($0, now: now) } ?? to
    }

    /// The day a window ends: "today", "by tomorrow", "by Fri 6 Nov".
    private func byDay(_ last: Date, now: Date) -> String {
        let calendar = Calendar.current
        if calendar.isDate(last, inSameDayAs: now) { return text("time.today") }
        if let tomorrow = calendar.date(byAdding: .day, value: 1, to: now), calendar.isDate(last, inSameDayAs: tomorrow) {
            return text("parcel.byTomorrow")
        }
        return text("parcel.byDate", ["date": shortDate(last, now: now)])
    }

    func relativeTime(from value: String, now: Date = Date()) -> String {
        guard let date = DateParser.date(value) else { return "" }
        return relativeTime(date, now: now)
    }

    /// How long before `now` `date` is: just now, then in minutes, hours and days, then its day.
    func relativeTime(_ date: Date, now: Date = Date()) -> String {
        let seconds = now.timeIntervalSince(date)
        if seconds < 60 { return text("time.justNow") }
        if seconds < 3_600 {
            return text("time.minutesAgo", ["count": max(1, Int(seconds / 60))])
        }
        if seconds < 86_400 {
            return text("time.hoursAgo", ["count": max(1, Int(seconds / 3_600))])
        }
        if seconds < 604_800 {
            return text("time.daysAgo", ["count": max(1, Int(seconds / 86_400))])
        }
        return shortDate(date, now: now)
    }

    /// How long ago a scan happened, or its day when the carrier gave no clock time.
    func relativeTime(of event: TrackingEvent, now: Date = Date()) -> String {
        if let day = event.calendarDay { return deliveryDate(day, now: now) }
        return relativeTime(from: event.occurredAt, now: now)
    }

    private static let deliveryWindowPattern = try? NSRegularExpression(
        pattern: "^(\\d{4}-\\d{2}-\\d{2})[ T]+(\\d{2}:\\d{2})(?:[–-](\\d{2}:\\d{2}))?$"
    )

    /// Formatters cost far more to create than to use, and cards format dates on
    /// every render. Keep one per pattern, language and time zone.
    private var formatters: [String: DateFormatter] = [:]

    private func formatter(_ pattern: String, posix: Bool = false, gregorian: Bool = false, timeZone: TimeZone = .current) -> DateFormatter {
        let key = "\(posix ? "posix" : language.rawValue)|\(gregorian)|\(timeZone.identifier)|\(pattern)"
        if let formatter = formatters[key] { return formatter }
        let formatter = DateFormatter()
        formatter.locale = posix ? Locale(identifier: "en_US_POSIX") : language.locale
        if gregorian { formatter.calendar = Calendar(identifier: .gregorian) }
        formatter.timeZone = timeZone
        formatter.dateFormat = pattern
        if !posix, language == .en { (formatter.amSymbol, formatter.pmSymbol) = ("AM", "PM") }
        formatters[key] = formatter
        return formatter
    }

    /// Hours and minutes in the app language, as event rows show them.
    func clockTime(_ date: Date, in timeZone: TimeZone = .current) -> String {
        let pattern = use24HourTime ? "HH:mm" : (language == .zh ? "ah:mm" : "h:mm a")
        return formatter(pattern, timeZone: timeZone).string(from: date)
    }

    func abbreviatedDateTime(_ date: Date) -> String {
        let day = date.formatted(Date.FormatStyle(date: .abbreviated, time: .omitted).locale(language.locale))
        return dayAndTime(LittleWords.firstOfMonth(day, languageCode: language.rawValue), clockTime(date))
    }

    /// A carrier's wall clock ("16:00"), which has no zone, as the reader writes times.
    func deliveryWallClock(_ value: Substring) -> String {
        guard !use24HourTime, let hour = Int(value.prefix(2)), let minute = Int(value.suffix(2)),
              minute < 60, hour < 24 || hour == 24 && minute == 0 else { return String(value) }
        // A carrier's wall clock has no zone. Use UTC to preserve its hours.
        let date = Date(timeIntervalSince1970: TimeInterval(hour * 3_600 + minute * 60))
        return clockTime(date, in: .gmt)
    }

    /// The zone times are shown in, the device's unless `zone` names another, as the app language names it all year
    /// round ("Central European Time"), not by its summer or winter name; the zone's id where the language has none.
    func timeZoneName(_ zone: TimeZone = .current) -> String {
        zone.localizedName(for: .generic, locale: language.locale) ?? zone.identifier.replacingOccurrences(of: "_", with: " ")
    }

    func expectedDelivery(_ value: String, now: Date = Date()) -> String {
        let range = NSRange(value.startIndex..., in: value)
        if let match = Self.deliveryWindowPattern?.firstMatch(in: value, range: range),
           let dayRange = Range(match.range(at: 1), in: value),
           let timeRange = Range(match.range(at: 2), in: value) {
            let day = expectedDelivery(String(value[dayRange]), now: now)
            var window = deliveryWallClock(value[timeRange])
            if match.range(at: 3).location != NSNotFound,
               let endRange = Range(match.range(at: 3), in: value) {
                window += "–\(deliveryWallClock(value[endRange]))"
            }
            return dayAndTime(day, window)
        }

        guard let date = DateParser.deliveryDate(value) else { return value }
        if value.contains("T"), let timestamp = DateParser.date(value) {
            let day = formatter("yyyy-MM-dd", posix: true, gregorian: true).string(from: timestamp)
            return dayAndTime(expectedDelivery(day, now: now), clockTime(timestamp))
        }
        return deliveryDate(date, now: now)
    }

    func deliveryDate(_ date: Date, now: Date = Date()) -> String {
        let calendar = Calendar.current
        if calendar.isDate(date, inSameDayAs: now) { return text("time.today") }
        if let yesterday = calendar.date(byAdding: .day, value: -1, to: now),
           calendar.isDate(date, inSameDayAs: yesterday) {
            return text("time.yesterday")
        }
        if let tomorrow = calendar.date(byAdding: .day, value: 1, to: now),
           calendar.isDate(date, inSameDayAs: tomorrow) {
            return text("time.tomorrow")
        }
        return shortDate(date, now: now)
    }

    /// Compact dates with explicit weekdays and months: "Sat 12 Sep", "Sa 12. Sept", "sam 12 sept", and the year after
    /// them when it is needed (`showsYear`): "Sat 12 Sep 2025". Names keep the language's own case, since the date often
    /// sits mid-sentence, and the day keeps the period German writes after it. Without the weekday (`weekday: false`), as
    /// a carrier's plan names its day: "12 Sep", "12. Sept", "9月12日".
    func shortDate(_ date: Date, now: Date = Date(), weekday: Bool = true) -> String {
        let weekdayName = weekday ? shortWeekday(date) : ""
        let day = formatter("d", gregorian: true).string(from: date)
        let month = formatter("MMM", gregorian: true).string(from: date).replacingOccurrences(of: ".", with: "")
        let year = Self.showsYear(date, now: now) ? formatter("y", gregorian: true).string(from: date) : nil
        // Chinese puts the year and the month first and the weekday last, as the web and Android write it: "9月12日周六",
        // "2025年9月12日周六".
        if language == .zh { return "\(year.map { "\($0)年" } ?? "")\(month)\(day)日\(weekdayName)" }
        return (weekday ? "\(weekdayName) " : "")
            + LittleWords.firstOfMonth("\(day)\(dayPeriod) \(month)", languageCode: language.rawValue) + (year.map { " \($0)" } ?? "")
    }

    /// How many days from today a short date may stand in another year and still go without it.
    nonisolated static let yearlessDays = 31

    /// The calendar short dates are written on: Gregorian, on this device's clock, as their day, month and year are.
    nonisolated static var dateCalendar: Calendar {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = Calendar.current.timeZone
        return calendar
    }

    /// Whether a short date needs its year: only a day in another calendar year than `now`'s and more than
    /// `yearlessDays` whole calendar days from it, past or future. "Sun 28 Dec" read on 3 January stays short, and so
    /// does an estimate for 2 January read on 28 December. The web and Android follow the same rule.
    nonisolated static func showsYear(_ date: Date, now: Date, calendar: Calendar = Localizer.dateCalendar) -> Bool {
        guard calendar.component(.year, from: date) != calendar.component(.year, from: now) else { return false }
        let days = calendar.dateComponents([.day], from: calendar.startOfDay(for: now), to: calendar.startOfDay(for: date)).day ?? 0
        return abs(days) > yearlessDays
    }

    /// A date in full, as a pointer's tooltip gives it on a Mac: weekday, day, month and year in the app language's own
    /// long form, then the time on the reader's clock when `time` says the date has one: "Thursday, November 28, 2024,
    /// 14:32", "Donnerstag, 28. November 2024, 14:32", "2024年11月28日 星期四 14:32".
    func fullDate(_ date: Date, time: Bool = false) -> String {
        let key = "\(language.rawValue)|\(TimeZone.current.identifier)|template|EEEEdMMMMy"
        let formatter: DateFormatter
        if let cached = formatters[key] {
            formatter = cached
        } else {
            formatter = DateFormatter()
            formatter.locale = language.locale
            formatter.calendar = Calendar(identifier: .gregorian)
            formatter.timeZone = .current
            formatter.setLocalizedDateFormatFromTemplate("EEEEdMMMMy")
            formatters[key] = formatter
        }
        let day = LittleWords.firstOfMonth(formatter.string(from: date), languageCode: language.rawValue)
        return time ? dayAndTime(day, clockTime(date)) : day
    }

    /// A weekday's short name without its period, as `shortDate` writes it: "Thu", "jeu", "Do".
    func shortWeekday(_ date: Date) -> String {
        weekdayWord(formatter("EEE", gregorian: true).string(from: date), in: language.locale)
    }

    /// The period the language's own day-and-month pattern puts after the day, as German "12. Sept" does.
    private var dayPeriod: String {
        let key = "\(language.rawValue)|template|dMMM"
        let template: DateFormatter
        if let cached = formatters[key] {
            template = cached
        } else {
            template = DateFormatter()
            template.locale = language.locale
            template.setLocalizedDateFormatFromTemplate("dMMM")
            formatters[key] = template
        }
        return template.dateFormat.contains("d.") ? "." : ""
    }

    func dateTime(_ value: String, now: Date = Date()) -> String {
        guard let date = DateParser.date(value) else { return value }
        return dayAndTime(shortDate(date, now: now), clockTime(date))
    }

    /// When the carrier planned a step: "today", "tomorrow", "yesterday" or the journal's short date, with its year
    /// when it needs one, then its clock time unless the carrier dated it by its day alone: "Fri 6 Nov, 07:54".
    func plannedDate(_ step: PlannedTrackingEvent, now: Date = Date()) -> String {
        guard let date = step.displayDate else { return "" }
        let calendar = Calendar.current
        let day = switch calendar.dateComponents([.day], from: calendar.startOfDay(for: now), to: calendar.startOfDay(for: date)).day {
        case 0: text("time.today")
        case 1: text("time.tomorrow")
        case -1: text("time.yesterday")
        default: shortDate(date, now: now)
        }
        return step.calendarDay == nil ? dayAndTime(day, clockTime(date)) : day
    }

    /// What a step the carrier's site shows that no scan confirms was predicted for: "Predicted for Fri 6 Nov, 07:54"; once
    /// that time has passed, what it was written in advance for: "Written in advance for Fri 6 Nov, 07:54". Nothing for a
    /// step with no readable date.
    func predictedDate(_ step: PlannedTrackingEvent, now: Date = Date()) -> String {
        let when = plannedDate(step, now: now)
        return when.isEmpty ? "" : text(step.isAhead(of: now) ? "timeline.predicted.when" : "timeline.writtenAhead.when", ["when": when])
    }

    /// A moment as a notice gives it: its clock time today, else its day and time ("yesterday, 14:02").
    func moment(_ date: Date, now: Date = Date()) -> String {
        Calendar.current.isDate(date, inSameDayAs: now) ? clockTime(date) : dayAndTime(deliveryDate(date, now: now), clockTime(date))
    }

    /// What the list says while the server is down for maintenance: that Peek is down for a few minutes, or until when
    /// an announced maintenance runs, and how old the parcels below are. Without a time for them, only the first part.
    func maintenanceText(_ notice: MaintenanceNotice, readAt: Date?, now: Date = Date()) -> String {
        let back = notice.planned ? notice.backAround.map { moment($0, now: now) } : nil
        guard let readAt else { return back.map { text("maintenance.shortPlanned", ["back": $0]) } ?? text("maintenance.short") }
        let time = moment(readAt, now: now)
        return back.map { text("maintenance.listPlanned", ["back": $0, "time": time]) } ?? text("maintenance.list", ["time": time])
    }

    /// A day and a time of it, as Chinese writes them without a comma: "9月12日周六 14:05".
    private func dayAndTime(_ day: String, _ time: String) -> String {
        language == .zh ? "\(day) \(time)" : "\(day), \(time)"
    }

    /// The status line, which names the carrier a parcel waits for, and the day of a delivery round that is over with no
    /// scan since (`Parcel.roundOverDay`): "Out for delivery yesterday", "Out for delivery on Fri 4 Dec".
    func parcelStatus(_ parcel: Parcel, now: Date = Date()) -> String {
        let key = parcel.displayStatus.key
        if key == TrackingStage.outForDelivery.localizationKey, let day = parcel.roundOverDay(now: now) {
            return text("status.outForDeliveryOn", ["when": datePhrase(deliveryDate(day, now: now))])
        }
        guard key == "status.waitingFor", let named = parcel.awaitedCarrier else { return text(key) }
        return text(key, ["carrier": CarrierCatalog.shared.info(for: named, language: language).displayName])
    }

    /// The status a widget's row gives the parcel at `now`: in transit again once the day of its round is over with no
    /// scan since (`Parcel.widgetStage`), else the list's.
    func widgetStatus(_ parcel: Parcel, now: Date = Date()) -> String {
        parcel.returnInProgress || parcel.widgetStage(now: now) == parcel.currentStage ? parcelStatus(parcel, now: now) : text(TrackingStage.inTransit.localizationKey)
    }

    /// That status in shorter words, `widget.<its key>`, for a widget's line too narrow for it. None where the language's
    /// are the same or the status has none.
    func widgetShortStatus(_ parcel: Parcel, now: Date = Date()) -> String? {
        let shown = parcel.returnInProgress || parcel.widgetStage(now: now) == parcel.currentStage
        let key = "widget.\(shown ? parcel.displayStatus.key : TrackingStage.inTransit.localizationKey)"
        let short = text(key)
        return short == key || short == widgetStatus(parcel, now: now) ? nil : short
    }

    /// A day as a sentence takes it, as the web's `localizedDatePhrase` does: "yesterday", "today" and "tomorrow" alone,
    /// else "on Fri 4 Dec".
    private func datePhrase(_ day: String) -> String {
        [text("time.yesterday"), text("time.today"), text("time.tomorrow")].contains(day) ? day : text("parcel.onDate", ["date": day])
    }

    /// The estimate a card, a widget or a shared line gives: a window of days that has begun, by the day it ends.
    func parcelDeliveryEstimate(_ parcel: Parcel, now: Date = Date()) -> String? {
        guard let value = shownEstimate(parcel, now: now) else { return nil }
        return deliveryEstimate(from: parcel.carrierData?.expectedDeliveryFrom, to: value, now: now)
    }

    /// The estimate as a list's line or a widget gives it, which says it is expected: "expected today". A bare day
    /// would read as the day the parcel came, as a delivered one's does. With `peekAi`, where the reader shows Peek AI
    /// and the line has no room for its mark, Peek AI's doubt on that day is a "?" after it (`parcelPeekAiDoubts`):
    /// "expected tomorrow?".
    func parcelExpectedDay(_ parcel: Parcel, peekAi: Bool = false, now: Date = Date()) -> String? {
        parcelDeliveryEstimate(parcel, now: now).map { expected(parcel, $0, peekAi: peekAi, now: now) }
    }

    /// `parcelExpectedDay` by its day alone (`deliveryEstimateDay`), for a widget's line too narrow for it: "expected
    /// tomorrow". None where that says the same.
    func parcelExpectedDayAlone(_ parcel: Parcel, peekAi: Bool = false, now: Date = Date()) -> String? {
        guard let value = shownEstimate(parcel, now: now) else { return nil }
        let day = deliveryEstimateDay(from: parcel.carrierData?.expectedDeliveryFrom, to: value, now: now)
        return day == parcelDeliveryEstimate(parcel, now: now) ? nil : expected(parcel, day, peekAi: peekAi, now: now)
    }

    private func expected(_ parcel: Parcel, _ date: String, peekAi: Bool, now: Date) -> String {
        let expected = text("parcel.expectedDay", ["date": date])
        return parcelPeekAiDoubts(parcel, shown: peekAi, now: now) ? text("peekAi.doubted", ["date": expected]) : expected
    }

    /// The estimate the parcel's page gives, with a window of days whole.
    func parcelDeliveryWindow(_ parcel: Parcel, now: Date = Date()) -> String? {
        guard let value = shownEstimate(parcel, now: now) else { return nil }
        return deliveryWindow(from: parcel.carrierData?.expectedDeliveryFrom, to: value, now: now)
    }

    /// "On its way back since Mon 21 Dec", for a parcel whose return is in progress, by the scan that started it. Nil for
    /// one its shop alone says is being returned (`Parcel.returnShop`).
    func parcelReturningSince(_ parcel: Parcel, now: Date = Date()) -> String? {
        guard parcel.returnShop == nil, let day = parcel.returnStart?.displayDate else { return nil }
        return text("link.returningSince", ["date": deliveryDate(day, now: now)])
    }

    /// The date under the status on a parcel's page: the day it ended or its return started, else the window still to come, which says it is
    /// expected ("Expected: Wed 23 Dec"), as a bare day would read as the day the parcel came, else, quieter (`passed`),
    /// when it was expected. A copy no longer updated (`frozen`) has no estimate left to give, nor a day it was expected.
    func parcelPageDate(_ parcel: Parcel, frozen: Bool, now: Date = Date()) -> (text: String, passed: Bool)? {
        if let day = parcelCompletionDate(parcel, now: now) ?? parcelReturningSince(parcel, now: now) { return (day, false) }
        if !frozen, let window = parcelDeliveryWindow(parcel, now: now) { return (text("detail.expected", ["date": window]), false) }
        // Not beside a delivery round that is over, which names its day and says no delivery was recorded since.
        guard !frozen, !parcel.roundOver(now: now), let passed = parcelPassedEstimate(parcel, now: now) else { return nil }
        return (passed, true)
    }

    /// How many days after its expected day the parcel's page still says when the parcel was expected.
    static let passedEstimateDays = 7

    /// When the parcel was expected, on its page alone, once that day has passed and no estimate of its own shows:
    /// "Was expected Tue 17 Nov". The server names the day (`expectedDeliveryPassed`) for a week after it on the
    /// carrier's clock, while the parcel is still on its way. The day must also be before today here, which a server
    /// clock ahead of the device's may not be, and within the week, which a copy no check updates may not be, as on the web.
    func parcelPassedEstimate(_ parcel: Parcel, now: Date = Date()) -> String? {
        guard let value = parcel.expectedDeliveryPassed, !parcel.isArchived, shownEstimate(parcel, now: now) == nil,
              let date = DateParser.deliveryDate(value) else { return nil }
        let calendar = Calendar.current
        let day = calendar.startOfDay(for: date)
        let today = calendar.startOfDay(for: now)
        guard day < today, let oldest = calendar.date(byAdding: .day, value: -Self.passedEstimateDays, to: today),
              day >= oldest else { return nil }
        return text("parcel.wasExpected", ["date": shortDate(day, now: now)])
    }

    /// Until when a parcel waiting at its pickup point can be collected, where its carrier says (`pickupDeadline`):
    /// "collect by Mon 28 Dec", "collect by tomorrow", "last day to collect", and nothing once that day has passed.
    func parcelCollectBy(_ parcel: Parcel, now: Date = Date()) -> String? {
        guard let value = parcel.pickupDeadline, !parcel.isArchived, parcel.currentStage == .readyForPickup,
              let date = DateParser.deliveryDate(value) else { return nil }
        let calendar = Calendar.current
        let day = calendar.startOfDay(for: date)
        let today = calendar.startOfDay(for: now)
        guard day >= today else { return nil }
        if day == today { return text("parcel.collectToday") }
        if day == calendar.date(byAdding: .day, value: 1, to: today) { return text("parcel.collectTomorrow") }
        return text("parcel.collectBy", ["date": shortDate(day, now: now)])
    }

    /// Words that stand on a line of their own, which starts with a capital.
    func capitalized(_ words: String) -> String {
        words.prefix(1).uppercased(with: language.locale) + words.dropFirst()
    }

    /// The carrier's estimate while the parcel is on its way and the estimate's last day has not passed.
    private func liveEstimate(_ parcel: Parcel, now: Date) -> (value: String, date: Date)? {
        guard let value = parcel.expectedDelivery,
              parcel.currentStage?.isFinal != true, !parcel.returnInProgress,
              parcel.currentStage != .readyForPickup, parcel.currentStage != .failedAttempt,
              parcel.currentStage != .exception, parcel.openRequest(now: now) == nil,
              let date = DateParser.deliveryDate(value) else { return nil }
        let calendar = Calendar.current
        guard calendar.startOfDay(for: date) >= calendar.startOfDay(for: now) else { return nil }
        return (value, date)
    }

    /// The carrier's estimate while it still explains what happens next: the parcel is on its way and its last day has not passed.
    /// Out for delivery already says the parcel comes today, so only the hours a carrier gives for today are kept, not a
    /// day, nor the last day of a window.
    func shownEstimate(_ parcel: Parcel, now: Date) -> String? {
        guard let (value, date) = liveEstimate(parcel, now: now) else { return nil }
        if parcel.currentStage == .outForDelivery {
            let calendar = Calendar.current
            let today = calendar.startOfDay(for: now)
            let hours = value.trimmingCharacters(in: .whitespaces).range(of: #"^\S+[ T]\d{2}:\d{2}"#, options: .regularExpression) != nil
            let first = parcel.carrierData?.expectedDeliveryFrom.flatMap(DateParser.deliveryDate).map(calendar.startOfDay(for:))
            guard calendar.isDate(date, inSameDayAs: now), hours, first.map({ $0 >= today }) ?? true else { return nil }
        }
        return value
    }

    /// Whether a parcel out for delivery with an estimate comes today: it was sent out today, whichever day the
    /// estimate named, or the estimate names today. Sent out on an earlier day and due on a later one, it doesn't.
    func parcelArrivesToday(_ parcel: Parcel, now: Date = Date()) -> Bool {
        guard parcel.currentStage == .outForDelivery, let (_, date) = liveEstimate(parcel, now: now) else { return false }
        let calendar = Calendar.current
        return calendar.isDate(date, inSameDayAs: now) || parcel.currentEvent?.displayDate.map { calendar.isDate($0, inSameDayAs: now) } == true
    }

    func parcelCompletionDate(_ parcel: Parcel, now: Date = Date()) -> String? {
        if let event = parcel.currentEvent,
           event.stage.isFinal,
           let date = event.displayDate {
            return deliveryDate(date, now: now)
        }
        return nil
    }

    /// The day `parcelCompletionDate` names, in full, with its time when the carrier gave one, for a Mac's tooltip.
    func parcelCompletionFullDate(_ parcel: Parcel) -> String? {
        guard let event = parcel.currentEvent, event.stage.isFinal, let date = event.displayDate else { return nil }
        return fullDate(date, time: event.showsTime)
    }

    /// What importing the parcel costs: customs with the carrier's fee on delivery, and its lower online
    /// price while it can still be paid that way. Paid charges say so and keep their prices. None when
    /// the carrier lists neither an amount nor a payment.
    func importCharges(_ parcel: Parcel) -> ImportChargesLine? {
        guard let charges = parcel.carrierData?.importCharges else { return nil }
        let paid = charges.paid == true
        let customs = charges.customs ?? 0
        let amount = charges.customs == nil && charges.carrierFee == nil ? nil : customs + (charges.carrierFee ?? 0)
        let lower = charges.carrierFeeOnline.map { customs + $0 }
        // Once delivered, unpaid charges were settled at the door or not at all: the online price no longer applies.
        var online: Double?
        if let amount, let lower, lower < amount, paid || parcel.currentStage != .delivered { online = lower }
        let money = { (value: Double) in value.formatted(.currency(code: charges.currency).locale(self.language.locale)) }
        if paid {
            guard let amount else { return ImportChargesLine(text: text("detail.importChargesPaid"), payableOnline: false) }
            guard let online else { return ImportChargesLine(text: text("detail.importChargesPaidAmount", ["amount": money(amount)]), payableOnline: false) }
            return ImportChargesLine(text: text("detail.importChargesPaidAmounts", ["amount": money(amount), "online": money(online)]), payableOnline: false)
        }
        guard let amount else { return nil }
        guard let online else { return ImportChargesLine(text: money(amount), payableOnline: false) }
        return ImportChargesLine(text: text("detail.importChargesOnline", ["amount": money(amount), "online": money(online)]), payableOnline: true)
    }
}

extension Error {
    /// Work given up on, which says nothing went wrong and shows no message. URLSession ends a cancelled task's request
    /// with URLError.cancelled rather than CancellationError.
    var isCancellation: Bool { self is CancellationError || (self as? URLError)?.code == .cancelled }
}

/// The line a parcel's import charges read as, and whether they can still be paid online.
struct ImportChargesLine: Equatable, Sendable {
    var text: String
    var payableOnline: Bool
}

extension Parcel {
    /// The carrier that follows the parcel now, when it isn't the parcel's own: none while a carrier picked by hand
    /// refuses the number and another one's news fills it (`servedElsewhere`), so the parcel stays shown as the pick, as
    /// on the web.
    var trackingSource: CarrierID? { servedElsewhere == nil ? carrierData?.activeTrackingCarrier : nil }
    var swissPostReady: Bool { carrierData?.swissPostReady == true }
}

extension TrackingEvent {
    /// The day of a scan the carrier dated by its day alone, as a local calendar day. Its
    /// `occurredAt` then only places it in order, from the start of that day in the carrier's zone.
    /// A status Peek saw at a check with no time from the carrier (`observed`) is the check's day:
    /// its `occurredAt` is the check's time, not the carrier's.
    var calendarDay: Date? {
        if let day = day.flatMap(DateParser.deliveryDate) { return day }
        guard observed == true, let seen = DateParser.date(occurredAt) else { return nil }
        return Calendar.current.startOfDay(for: seen)
    }

    /// The date to show for the scan: its day when it has no clock time, else its moment.
    var displayDate: Date? { calendarDay ?? DateParser.date(occurredAt) }

    /// Whether the scan shows a time of day, which is the device's.
    var showsTime: Bool { calendarDay == nil && DateParser.date(occurredAt) != nil }
}

extension PlannedTrackingEvent {
    /// The day of a step the carrier dated by its day alone, as a local calendar day.
    var calendarDay: Date? { day.flatMap(DateParser.deliveryDate) }

    /// The date to show for the step: its day when it has no clock time, else its moment.
    var displayDate: Date? { calendarDay ?? DateParser.date(occurredAt) }

    /// Whether the step shows a time of day, which is the device's.
    var showsTime: Bool { calendarDay == nil && DateParser.date(occurredAt) != nil }

    /// Whether the step's time is still ahead, as the server serves it: a step dated by its day alone stands through
    /// that day, which starts at `occurredAt` in the carrier's zone. So a carrier's pre-written "Delivered" never shows
    /// as planned for a time gone by.
    func isAhead(of now: Date) -> Bool {
        guard let aheadUntil else { return false }
        return aheadUntil > now
    }

    /// The moment the step stops being ahead, when an open journal drops it: for a step dated by its day alone, the
    /// next midnight in the carrier's zone as the server gives it (`expiresAt`), or a day on from its start.
    var aheadUntil: Date? {
        if let end = expiresAt.flatMap(DateParser.date) { return end }
        guard let at = DateParser.date(occurredAt) else { return nil }
        return day == nil ? at : at.addingTimeInterval(24 * 60 * 60)
    }
}

enum DateParser {
    private static let internetWithFraction: ISO8601DateFormatter = {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return formatter
    }()
    private static let internet: ISO8601DateFormatter = {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withInternetDateTime]
        return formatter
    }()
    private static let parsedDates: NSCache<NSString, NSDate> = {
        let cache = NSCache<NSString, NSDate>()
        cache.countLimit = 4_096
        return cache
    }()
    /// Day-only estimates such as "2026-09-27" never parse as timestamps.
    private static let unparsedDates: NSCache<NSString, NSNull> = {
        let cache = NSCache<NSString, NSNull>()
        cache.countLimit = 1_024
        return cache
    }()
    private static let parserLock = NSLock()
    private static let dayFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter
    }()
    /// Days by the time zone they were read in: a card's estimate is read several times at every body.
    private static let parsedDays: NSCache<NSString, NSDate> = {
        let cache = NSCache<NSString, NSDate>()
        cache.countLimit = 1_024
        return cache
    }()
    private static let dayLock = NSLock()

    /// A timestamp's moment. The forms servers and carriers write are read here; the others go to Apple's reader, which
    /// takes 60 µs each and is asked once.
    static func date(_ value: String) -> Date? {
        if let date = plainTimestamp(value) { return date }
        // Rendering asks for the same event timestamps repeatedly. Reconfiguring
        // a formatter here discards its internal state on every comparison.
        let key = value as NSString
        if let cached = parsedDates.object(forKey: key) { return cached as Date }
        if unparsedDates.object(forKey: key) != nil { return nil }
        return parserLock.withLock {
            guard let date = internetWithFraction.date(from: value) ?? internet.date(from: value) else {
                unparsedDates.setObject(NSNull(), forKey: key)
                return nil
            }
            parsedDates.setObject(date as NSDate, forKey: key)
            return date
        }
    }

    /// `2026-12-24T10:00:00Z`, with a fraction of a second or a zone's offset, to the same instant as `internetWithFraction`
    /// and `internet` read, which cut a fraction to the millisecond. `nil` for any other form or a date no calendar has:
    /// theirs to read.
    static func plainTimestamp(_ value: String) -> Date? {
        var value = value
        return value.withUTF8 { text in
            guard text.count >= 20 else { return nil }
            func number(_ at: Int, _ digits: Int) -> Int? {
                var number = 0
                for index in at..<(at + digits) {
                    let digit = Int(text[index]) - 48
                    guard 0...9 ~= digit else { return nil }
                    number = number * 10 + digit
                }
                return number
            }
            guard text[4] == UInt8(ascii: "-"), text[7] == UInt8(ascii: "-"), text[10] == UInt8(ascii: "T"),
                  text[13] == UInt8(ascii: ":"), text[16] == UInt8(ascii: ":"),
                  let year = number(0, 4), 1900...2199 ~= year,
                  let month = number(5, 2), 1...12 ~= month,
                  let day = number(8, 2), 1...daysIn(month, of: year) ~= day,
                  let hour = number(11, 2), hour < 24,
                  let minute = number(14, 2), minute < 60,
                  let second = number(17, 2), second < 60 else { return nil }

            var at = 19
            var milliseconds = 0
            if text[at] == UInt8(ascii: ".") {
                at += 1
                let start = at
                while at < text.count, 48...57 ~= text[at] {
                    if at < start + 3 { milliseconds = milliseconds * 10 + Int(text[at]) - 48 }
                    at += 1
                }
                guard at > start, at < text.count else { return nil }
                for _ in min(at - start, 3)..<3 { milliseconds *= 10 }
            }

            var offset = 0
            switch text[at] {
            case UInt8(ascii: "Z"):
                guard text.count == at + 1 else { return nil }
            case UInt8(ascii: "+"), UInt8(ascii: "-"):
                guard text.count == at + 6, text[at + 3] == UInt8(ascii: ":"),
                      let hours = number(at + 1, 2), hours <= 14,
                      let minutes = number(at + 4, 2), minutes < 60 else { return nil }
                offset = (hours * 60 + minutes) * (text[at] == UInt8(ascii: "+") ? 60 : -60)
            default:
                return nil
            }

            // The days since 1970, counted in years that start in March, so that a leap day ends its year.
            let shifted = month > 2 ? year : year - 1
            let days = shifted * 365 + shifted / 4 - shifted / 100 + shifted / 400
                + (153 * (month > 2 ? month - 3 : month + 9) + 2) / 5 + day - 719_469
            let seconds = days * 86_400 + hour * 3_600 + minute * 60 + second - offset
            return Date(timeIntervalSinceReferenceDate: Double(seconds * 1_000 + milliseconds) / 1_000 - Date.timeIntervalBetween1970AndReferenceDate)
        }
    }

    private static func daysIn(_ month: Int, of year: Int) -> Int {
        switch month {
        case 2: year.isMultiple(of: 4) && (!year.isMultiple(of: 100) || year.isMultiple(of: 400)) ? 29 : 28
        case 4, 6, 9, 11: 30
        default: 31
        }
    }

    /// A timestamp, or the start of the day a date names in its first ten characters, in this device's zone: days are
    /// local, so a time zone change while the app runs reads them again.
    static func deliveryDate(_ value: String) -> Date? { deliveryDate(value, in: TimeZone.current) }

    static func deliveryDate(_ value: String, in zone: TimeZone) -> Date? {
        if let timestamp = date(value) { return timestamp }
        let day = String(value.prefix(10))
        let key = "\(zone.identifier) \(day)" as NSString
        return dayLock.withLock {
            if let known = parsedDays.object(forKey: key) { return known as Date }
            if dayFormatter.timeZone != zone { dayFormatter.timeZone = zone }
            guard let date = dayFormatter.date(from: day) else { return nil }
            parsedDays.setObject(date as NSDate, forKey: key)
            return date
        }
    }

    static func isoString(_ date: Date) -> String {
        ISO8601DateFormatter().string(from: date)
    }
}

extension JSONDecoder {
    static var deliveryTracker: JSONDecoder {
        let decoder = JSONDecoder()
        decoder.keyDecodingStrategy = .convertFromSnakeCase
        return decoder
    }
}

extension JSONEncoder {
    static var deliveryTracker: JSONEncoder {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.sortedKeys]
        return encoder
    }
}
