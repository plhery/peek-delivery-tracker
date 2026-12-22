import Sentry
import XCTest
@testable import PeekDeliveryTracker

/// What a crash report keeps: the trace, the device model, the OS and app versions, the last popover's name. Nothing a reader typed or a
/// carrier answered.
final class CrashReportsTests: XCTestCase {
    private let dsn = "https://public@o1.ingest.us.sentry.io/2"

    func testStartsOnlyWithADSNOutsideTestsAndDebugOnlyWhenAsked() {
        XCTAssertEqual(CrashReports.dsn(infoValue: " \(dsn)\n", debugBuild: false, optedIn: false, underTests: false), dsn)
        XCTAssertEqual(CrashReports.dsn(infoValue: dsn, debugBuild: true, optedIn: true, underTests: false), dsn)
        XCTAssertNil(CrashReports.dsn(infoValue: dsn, debugBuild: true, optedIn: false, underTests: false))
        XCTAssertNil(CrashReports.dsn(infoValue: dsn, debugBuild: false, optedIn: false, underTests: true))
        XCTAssertNil(CrashReports.dsn(infoValue: "", debugBuild: false, optedIn: false, underTests: false))
        XCTAssertNil(CrashReports.dsn(infoValue: nil, debugBuild: false, optedIn: false, underTests: false))
        XCTAssertNil(CrashReports.dsn(infoValue: "$(SDT_CRASH_REPORTS_DSN)", debugBuild: false, optedIn: false, underTests: false))
        XCTAssertNil(CrashReports.dsn(infoValue: "https:", debugBuild: false, optedIn: false, underTests: false))
    }

    func testKeepsTheSDKCodesSwiftsOwnMessagesAndMemoryDiagnoses() {
        let mach = "Exception 1, Code 2, Subcode 6094848000"
        XCTAssertEqual(CrashReports.keptExceptionValue(mach), mach)
        XCTAssertEqual(CrashReports.keptExceptionValue("Signal 11, Code 0"), "Signal 11, Code 0")
        XCTAssertEqual(CrashReports.keptExceptionValue("\(mach) >\nStack overflow"), "\(mach) >\nStack overflow")
        XCTAssertEqual(
            CrashReports.keptExceptionValue("\(mach) >\nKERN_PROTECTION_FAILURE at 0x16b4fbff0."),
            "\(mach) >\nKERN_PROTECTION_FAILURE at 0x16b4fbff0."
        )
        XCTAssertEqual(
            CrashReports.keptExceptionValue(
                "PeekDeliveryTracker/ParcelDetailView.swift:212: Fatal error: Unexpectedly found nil while unwrapping an Optional value\n"
            ),
            "Fatal error: Unexpectedly found nil while unwrapping an Optional value"
        )
        XCTAssertEqual(
            CrashReports.keptExceptionValue("Swift/ContiguousArrayBuffer.swift:691: Fatal error: Index out of range >\nStack overflow"),
            "Fatal error: Index out of range >\nStack overflow"
        )
    }

    func testDropsMessagesThatCouldQuoteAParcel() {
        XCTAssertNil(CrashReports.keptExceptionValue("PeekDeliveryTracker/Store.swift:40: Fatal error: no carrier for 1Z999AA10123456784"))
        XCTAssertNil(CrashReports.keptExceptionValue("*** -[__NSDictionaryM setObject:forKey:]: object cannot be nil (key: Anna's shoes)"))
        XCTAssertNil(CrashReports.keptExceptionValue("std::out_of_range: JX1234567890"))
        XCTAssertEqual(
            CrashReports.keptExceptionValue("Signal 6, Code 0 >\nApplication threw exception NSInvalidArgumentException: 1Z999AA10123456784"),
            "Signal 6, Code 0"
        )
        XCTAssertEqual(CrashReports.keptExceptionValue("Signal 6, Code 0 >\nPossible zombie in call: -[Parcel name]"), "Signal 6, Code 0")
        XCTAssertNil(CrashReports.keptExceptionValue(nil))
    }

    func testKeepsUIKitsWordsOnAPopoverWithoutItsAddressAndNothingElseOfAnException() {
        let kept = "UIPopoverPresentationController should have a non-nil sourceView or barButtonItem set before the presentation occurs."
        func said(_ popover: String) -> String {
            "UIPopoverPresentationController (\(popover)) should have a non-nil sourceView or barButtonItem set before the presentation occurs."
        }
        XCTAssertEqual(CrashReports.keptExceptionValue(said("<UIPopoverPresentationController: 0x10b8432d0>")), kept)
        XCTAssertEqual(CrashReports.keptExceptionValue(said("<UIPopoverPresentationController: 0x10b8432d0; title = Anna's shoes>")), kept)
        // The words alone, or with others around them, are not UIKit's.
        XCTAssertNil(CrashReports.keptExceptionValue(kept))
        XCTAssertNil(CrashReports.keptExceptionValue("\(said("<X: 0x1>")) 1Z999AA10123456784"))
        XCTAssertNil(CrashReports.keptExceptionValue("Anna's shoes: \(said("<X: 0x1>"))"))
        XCTAssertNil(CrashReports.keptExceptionValue("UIPopoverPresentationController (<X: 0x1>) is already presenting 1Z999AA10123456784"))
        XCTAssertNil(CrashReports.keptExceptionValue("Application tried to present a nil modal view controller on target <X: 0x1>."))
    }

    func testKeepsTheNameOfAListedPopoverAndNoOtherTag() throws {
        XCTAssertEqual(Set(CrashReports.Popover.allCases.map(\.rawValue)),
                       ["delete-parcel", "delete-order", "delete-card", "passport-bubble", "friend-bubble", "filters", "share"])
        for popover in CrashReports.Popover.allCases {
            let event = crash(value: "Signal 6, Code 0")
            event.tags = ["popover": popover.rawValue, "tracking_number": "1Z999AA10123456784"]
            XCTAssertEqual(try XCTUnwrap(CrashReports.scrubbed(event)).tags, ["popover": popover.rawValue])
        }
        XCTAssertNil(CrashReports.keptTags(["popover": "Anna's shoes"]))
        XCTAssertNil(CrashReports.keptTags(["popover": "passport-bubble 1Z999AA10123456784"]))
        XCTAssertNil(CrashReports.keptTags(["Popover": "passport-bubble"]))
        XCTAssertNil(CrashReports.keptTags(nil))
    }

    func testKeepsTheDeviceModelAndTheVersionsOnly() {
        let kept = CrashReports.keptContext([
            "device": ["model": "iPhone18,2", "family": "iOS", "arch": "arm64e", "simulator": false,
                       "boot_time": "2026-11-29T08:00:00Z", "timezone": "Europe/Paris", "locale": "fr_FR",
                       "free_storage": 12_345],
            "os": ["name": "iOS", "version": "27.0", "build": "24A5", "kernel_version": "Darwin 27"],
            "app": ["app_version": "1.1.22", "app_build": "7400", "device_app_hash": "abc", "app_start_time": "x"],
            "culture": ["locale": "fr_FR", "timezone": "Europe/Paris"],
            "trace": ["trace_id": "0123"],
        ])
        XCTAssertEqual(keys(kept), ["device", "os", "app"])
        XCTAssertEqual(keys(kept?["device"]), ["model", "family", "arch", "simulator"])
        XCTAssertEqual(keys(kept?["os"]), ["name", "version", "build"])
        XCTAssertEqual(keys(kept?["app"]), ["app_version", "app_build"])
        XCTAssertNil(CrashReports.keptContext(nil))
        XCTAssertNil(CrashReports.keptContext(["culture": ["locale": "fr_FR"]]))
    }

    func testImagePathsLoseTheHomeFolderAndTheInstall() {
        XCTAssertEqual(
            CrashReports.shortImagePath("/private/var/containers/Bundle/Application/4B6E1C1A-0000-4000-8000-000000000000/PeekDeliveryTracker.app/PeekDeliveryTracker"),
            "PeekDeliveryTracker.app/PeekDeliveryTracker"
        )
        XCTAssertEqual(
            CrashReports.shortImagePath("/Users/someone/Downloads/Peek.app/Contents/MacOS/Peek"),
            "Peek.app/Contents/MacOS/Peek"
        )
        XCTAssertEqual(
            CrashReports.shortImagePath("/Users/someone/Library/Developer/CoreSimulator/Devices/X/data/libsomething.dylib"),
            "libsomething.dylib"
        )
        XCTAssertEqual(
            CrashReports.shortImagePath("/System/Library/Frameworks/SwiftUI.framework/SwiftUI"),
            "/System/Library/Frameworks/SwiftUI.framework/SwiftUI"
        )
        XCTAssertEqual(CrashReports.shortImagePath("/usr/lib/libobjc.A.dylib"), "/usr/lib/libobjc.A.dylib")
        XCTAssertNil(CrashReports.shortImagePath(nil))
    }

    func testACrashKeepsItsTraceAndLosesEverythingElse() throws {
        let event = crash(value: "PeekDeliveryTracker/X.swift:1: Fatal error: parcel 1Z999AA10123456784 has no carrier")
        let scrubbed = try XCTUnwrap(CrashReports.scrubbed(event))

        let user = try XCTUnwrap(scrubbed.user)
        XCTAssertNil(user.userId)
        XCTAssertNil(user.ipAddress)
        XCTAssertNil(user.email)
        XCTAssertNil(user.geo?.city)
        XCTAssertNil(user.geo?.countryCode)
        XCTAssertNotNil(user.geo, "an empty place keeps Sentry from placing the report by its IP address")
        XCTAssertNil(scrubbed.tags)
        XCTAssertNil(scrubbed.extra)
        XCTAssertNil(scrubbed.breadcrumbs)
        XCTAssertNil(scrubbed.serverName)
        XCTAssertNil(scrubbed.message)
        XCTAssertNil(scrubbed.transaction)
        XCTAssertEqual(keys(scrubbed.context), ["device", "os", "app"])

        let exception = try XCTUnwrap(scrubbed.exceptions?.first)
        XCTAssertEqual(exception.type, "EXC_BAD_ACCESS")
        XCTAssertNil(exception.value)
        XCTAssertNil(exception.mechanism?.desc)
        XCTAssertNil(exception.mechanism?.data)
        XCTAssertEqual(exception.mechanism?.handled?.boolValue, false)
        XCTAssertEqual(exception.stacktrace?.registers, [:])
        XCTAssertEqual(exception.stacktrace?.frames.first?.function, "ParcelDetailView.body.getter")
        XCTAssertEqual(exception.stacktrace?.frames.first?.package, "PeekDeliveryTracker.app/PeekDeliveryTracker")
        XCTAssertNil(exception.stacktrace?.frames.first?.vars)
        XCTAssertEqual(scrubbed.threads?.first?.stacktrace?.registers, [:])
        XCTAssertEqual(scrubbed.debugMeta?.first?.codeFile, "PeekDeliveryTracker.app/PeekDeliveryTracker")
        XCTAssertEqual(scrubbed.debugMeta?.first?.debugID, "8F3C2A10-0000-4000-8000-000000000001")
    }

    func testAnythingButACrashIsDropped() {
        let handled = crash(value: "Signal 6, Code 0")
        handled.exceptions?.first?.mechanism?.handled = true
        XCTAssertNil(CrashReports.scrubbed(handled))
        XCTAssertNil(CrashReports.scrubbed(Event(level: .error)))
    }

    private func keys<Value>(_ dictionary: [String: Value]?) -> Set<String> {
        Set(dictionary?.keys.map { $0 } ?? [])
    }

    private func crash(value: String) -> Event {
        let path = "/private/var/containers/Bundle/Application/4B6E1C1A-0000-4000-8000-000000000000/PeekDeliveryTracker.app/PeekDeliveryTracker"
        let frame = Frame()
        frame.function = "ParcelDetailView.body.getter"
        frame.package = path
        frame.vars = ["parcel": "1Z999AA10123456784"]
        let stacktrace = SentryStacktrace(frames: [frame], registers: ["x0": "0x1"])

        let mechanism = Mechanism(type: "mach")
        mechanism.handled = false
        mechanism.desc = "parcel 1Z999AA10123456784"
        mechanism.data = ["crash_info_messages": ["parcel 1Z999AA10123456784"]]
        let exception = Exception(value: value, type: "EXC_BAD_ACCESS")
        exception.mechanism = mechanism
        exception.stacktrace = stacktrace

        let thread = SentryThread(threadId: 0)
        thread.stacktrace = SentryStacktrace(frames: [frame], registers: ["x0": "0x1"])

        let image = DebugMeta()
        image.codeFile = path
        image.debugID = "8F3C2A10-0000-4000-8000-000000000001"

        let event = Event(level: .fatal)
        event.exceptions = [exception]
        event.threads = [thread]
        event.debugMeta = [image]
        event.user = User(userId: "account-1")
        event.tags = ["tracking_number": "1Z999AA10123456784"]
        event.extra = ["name": "Anna's shoes"]
        event.breadcrumbs = [Breadcrumb(level: .info, category: "ui")]
        event.serverName = "Anna's MacBook"
        event.transaction = "ParcelDetail"
        event.context = [
            "device": ["model": "iPhone18,2", "family": "iOS", "arch": "arm64e", "timezone": "Europe/Paris"],
            "os": ["name": "iOS", "version": "27.0", "build": "24A5"],
            "app": ["app_version": "1.1.22", "app_build": "7400", "device_app_hash": "abc"],
            "culture": ["locale": "fr_FR"],
        ]
        return event
    }
}
