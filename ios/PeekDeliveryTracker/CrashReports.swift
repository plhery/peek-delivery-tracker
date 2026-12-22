import Foundation
import Sentry
#if os(iOS)
import UIKit
#endif

/// Reports the app's crashes to Sentry, and nothing else: on the launch after a crash, its trace, the device model,
/// the OS and app versions, and which popover opened last (`Popover`). The app never hands Sentry a parcel or
/// an account, and `scrubbed` drops what the SDK gathers beyond those fields. See docs/OBSERVABILITY.md.
enum CrashReports {
    static let dsnInfoKey = "SDTCrashReportsDSN"
    /// Debug builds report only with `-PeekCrashReports YES`, so a crash while developing opens no issue.
    static let debugOptInKey = "PeekCrashReports"

    /// Called first at launch. Without a DSN, under tests or in a debug build that didn't opt in, it does nothing.
    static func start() {
        #if DEBUG
        let debugBuild = true
        #else
        let debugBuild = false
        #endif
        guard let dsn = dsn(
            infoValue: Bundle.main.object(forInfoDictionaryKey: dsnInfoKey) as? String,
            debugBuild: debugBuild,
            optedIn: UserDefaults.standard.bool(forKey: debugOptInKey),
            underTests: ProcessInfo.processInfo.environment["XCTestConfigurationFilePath"] != nil,
            serverAllows: ServerSetting.reportsCrashes()
        ) else { return }
        SentrySDK.start { options in
            options.dsn = dsn
            options.environment = debugBuild ? "development" : "production"
            options.sendDefaultPii = false
            options.beforeSend = { scrubbed($0) }
            options.beforeBreadcrumb = { _ in nil }
            options.maxBreadcrumbs = 0
            options.enableAutoBreadcrumbTracking = false
            options.enableNetworkBreadcrumbs = false
            options.enableAutoSessionTracking = false
            options.enableWatchdogTerminationTracking = false
            options.enableAppHangTracking = false
            options.enableAutoPerformanceTracing = false
            options.enableNetworkTracking = false
            options.enableFileIOTracing = false
            options.enableDataSwizzling = false
            options.enableCoreDataTracing = false
            options.enableCaptureFailedRequests = false
            options.enableSwizzling = false
            options.sendClientReports = false
            #if os(iOS)
            options.enableUIViewControllerTracing = false
            options.enableUserInteractionTracing = false
            options.attachScreenshot = false
            options.attachViewHierarchy = false
            #endif
        }
        #if DEBUG
        scheduleTestCrashIfAsked()
        #endif
    }

    /// `serverAllows` is false on another server until its reader agreed (`ServerSetting.reportsCrashes`).
    /// After a switch of servers or a change of the reader's consent: reports start or stop as the server allows.
    static func follow() {
        if ServerSetting.reportsCrashes() {
            if !SentrySDK.isEnabled { start() }
        } else if SentrySDK.isEnabled {
            SentrySDK.close()
        }
    }

    /// The popovers a report names: UIKit crashes in its own code on one that has nothing to point at, and the trace
    /// doesn't say which it was. The name says nothing of the parcel, the stamp or the friend it is about.
    enum Popover: String, CaseIterable {
        /// The question before a parcel or an order is deleted, off its page's menu or off its card.
        case deleteParcel = "delete-parcel", deleteOrder = "delete-order", deleteCard = "delete-card"
        case passportBubble = "passport-bubble", friendBubble = "friend-bubble"
        /// The list's filters beside an open parcel, and an iPad's share sheet off the Share button.
        case filters, share
    }

    static let popoverTag = "popover"

    /// Called as `popover` is asked for: a crash from then on names it, until another of them opens.
    static func opens(_ popover: Popover) {
        guard SentrySDK.isEnabled else { return }
        SentrySDK.configureScope { $0.setTag(value: popover.rawValue, key: popoverTag) }
    }

    static func dsn(infoValue: String?, debugBuild: Bool, optedIn: Bool, underTests: Bool, serverAllows: Bool = true) -> String? {
        guard !underTests, !debugBuild || optedIn, serverAllows else { return nil }
        let dsn = (infoValue ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        guard dsn.hasPrefix("https://"), !dsn.contains("$(") else { return nil }
        return dsn
    }

    /// A crash keeps its exceptions, threads and loaded images (with short paths and no registers), the device's
    /// model, family and architecture, the OS's name, version and build, the app's version and build, and the name of
    /// the last `Popover`. Any other event is dropped.
    static func scrubbed(_ event: Event) -> Event? {
        guard event.exceptions?.contains(where: { $0.mechanism?.handled?.boolValue == false }) == true else {
            return nil
        }
        event.user = placeless()
        event.tags = keptTags(event.tags)
        event.extra = nil
        event.breadcrumbs = nil
        event.request = nil
        event.serverName = nil
        event.message = nil
        event.error = nil
        event.logger = nil
        event.transaction = nil
        event.modules = nil
        event.context = keptContext(event.context)
        for exception in event.exceptions ?? [] {
            exception.value = keptExceptionValue(exception.value)
            exception.mechanism?.desc = nil
            exception.mechanism?.data = nil
            scrub(exception.stacktrace)
        }
        for thread in event.threads ?? [] {
            scrub(thread.stacktrace)
        }
        scrub(event.stacktrace)
        for image in event.debugMeta ?? [] {
            image.codeFile = shortImagePath(image.codeFile)
        }
        return event
    }

    /// A user with an empty place and nothing else. Sentry keeps no IP address, but it places a report by the
    /// connection's address unless the report already has a place.
    private static func placeless() -> User {
        let user = User()
        user.geo = Geo()
        return user
    }

    private static func scrub(_ stacktrace: SentryStacktrace?) {
        guard let stacktrace else { return }
        stacktrace.registers = [:]
        for frame in stacktrace.frames {
            frame.package = shortImagePath(frame.package)
            frame.vars = nil
        }
    }

    static let keptContextKeys: [String: Set<String>] = [
        "device": ["model", "family", "arch", "simulator"],
        "os": ["name", "version", "build"],
        "app": ["app_version", "app_build"],
    ]

    static func keptContext(_ context: [String: [String: Any]]?) -> [String: [String: Any]]? {
        var kept: [String: [String: Any]] = [:]
        for (name, keys) in keptContextKeys {
            let values = (context?[name] ?? [:]).filter { keys.contains($0.key) }
            if !values.isEmpty { kept[name] = values }
        }
        return kept.isEmpty ? nil : kept
    }

    static func keptTags(_ tags: [String: String]?) -> [String: String]? {
        guard let name = tags?[popoverTag], Popover(rawValue: name) != nil else { return nil }
        return [popoverTag: name]
    }

    /// Swift's own messages for a crash. A crash with another message (a `fatalError` written in the app, an
    /// exception's reason) keeps only its type: such a message could quote a parcel.
    static let swiftRuntimeMessages: Set<String> = [
        "Unexpectedly found nil while unwrapping an Optional value",
        "Unexpectedly found nil while implicitly unwrapping an Optional value",
        "Index out of range",
        "Array index is out of range",
        "String index is out of bounds",
        "Range requires lowerBound <= upperBound",
        "Can't form Range with upperBound < lowerBound",
        "Can't remove last element from an empty collection",
        "Can't remove first element from an empty collection",
        "Division by zero",
        "Division results in an overflow",
        "Division by zero in remainder operation",
        "Division results in an overflow in remainder operation",
        "Not enough bits to represent the passed value",
        "Negative value is not representable",
        "Double value cannot be converted to Int because it is either infinite or NaN",
        "Double value cannot be converted to Int because the result would be greater than Int.max",
        "Double value cannot be converted to Int because the result would be less than Int.min",
    ]

    /// UIKit's words on a popover with nothing to point at, without the popover and its address between the two.
    static let popoverMessage = (start: "UIPopoverPresentationController",
                                 end: "should have a non-nil sourceView or barButtonItem set before the presentation occurs.")

    /// The SDK's mach and signal codes, a Swift runtime message, UIKit's words on a popover, and the SDK's diagnosis of
    /// a bad memory access after " >\n".
    static func keptExceptionValue(_ value: String?) -> String? {
        guard let value else { return nil }
        let parts = value.components(separatedBy: " >\n")
        guard let head = keptExceptionHead(parts[0]) else { return nil }
        guard parts.count == 2, parts[1].range(of: diagnosisPattern, options: .regularExpression) != nil else {
            return head
        }
        return "\(head) >\n\(parts[1])"
    }

    private static let diagnosisPattern = #"^(Stack overflow|Attempted to dereference null pointer\.|Rogue memory write has corrupted memory\.|Math error \(usually caused from division by 0\)\.|(KERN_[A-Z_]+|Attempted to dereference garbage pointer) at 0x[0-9a-fA-F]+\.)$"#

    private static func keptExceptionHead(_ head: String) -> String? {
        if head.range(of: #"^(Exception \d+, Code \d+, Subcode \d+|Signal \d+, Code \d+)$"#, options: .regularExpression) != nil {
            return head
        }
        if head.hasPrefix("\(popoverMessage.start) ("), head.hasSuffix(") \(popoverMessage.end)") {
            return "\(popoverMessage.start) \(popoverMessage.end)"
        }
        guard let marker = head.range(of: "Fatal error: ") else { return nil }
        let message = head[marker.upperBound...].trimmingCharacters(in: .whitespacesAndNewlines)
        return swiftRuntimeMessages.contains(message) ? "Fatal error: \(message)" : nil
    }

    /// An image's path from its `.app` on (`Peek.app/Contents/MacOS/Peek`), or its file name when it lies under a
    /// home folder or an app container, whose path names the user or the install. System paths stay whole.
    static func shortImagePath(_ path: String?) -> String? {
        guard let path else { return nil }
        let components = path.split(separator: "/")
        if let app = components.firstIndex(where: { $0.hasSuffix(".app") }) {
            return components[app...].joined(separator: "/")
        }
        guard ["/Users/", "/private/var/", "/var/", "/home/"].contains(where: path.hasPrefix) else { return path }
        return components.last.map(String.init) ?? path
    }

    #if DEBUG
    /// `-PeekCrashTest stackOverflow`, `unwrapNil` or, on iOS, `popover` (with `-PeekCrashReports YES`) crashes the app
    /// two seconds after launch, to check that the next launch reports it.
    private static func scheduleTestCrashIfAsked() {
        guard let test = UserDefaults.standard.string(forKey: "PeekCrashTest") else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
            switch test {
            case "stackOverflow": print(deeper(0))
            case "unwrapNil": print(UserDefaults.standard.string(forKey: "PeekCrashTestMissingValue")!)
            #if os(iOS)
            case "popover":
                opens(.passportBubble)
                let popover = UIViewController()
                popover.modalPresentationStyle = .popover
                popover.popoverPresentationController?.delegate = StaysPopover.shared
                let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
                scenes.compactMap(\.keyWindow).first?.rootViewController?.present(popover, animated: true)
            #endif
            default: break
            }
        }
    }

    #if os(iOS)
    /// Keeps the test's popover one on an iPhone, which would show it as a sheet.
    private final class StaysPopover: NSObject, UIPopoverPresentationControllerDelegate {
        static let shared = StaysPopover()
        func adaptivePresentationStyle(for controller: UIPresentationController, traitCollection: UITraitCollection) -> UIModalPresentationStyle { .none }
    }
    #endif

    @inline(never)
    private static func deeper(_ depth: Int) -> Int {
        depth < Int.max ? deeper(depth + 1) + 1 : depth
    }
    #endif
}
