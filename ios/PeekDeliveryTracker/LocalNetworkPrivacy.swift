import Foundation
import Network
#if os(macOS)
import AppKit
#else
import UIKit
#endif

/// Apple's local network privacy (technote TN3179), for a server of the reader's own at home. The system asks the reader
/// by itself at the app's first request there and may fail that request before they have answered; later ones pass or
/// fail by what they chose. The request's own error doesn't say so, but a connection the system holds back does. Where no
/// connection says so, the server only didn't answer, and Settings › Server asks it again by itself or on Try again.
struct LocalNetworkPrivacy: Sendable {
    enum Answer: Equatable {
        /// The system keeps nothing back: the server didn't answer for another reason.
        case open
        /// The reader has just allowed it: ask the server again.
        case allowed
        case refused
    }

    /// Whether the system keeps the app from a server that didn't answer, once the reader has answered its question.
    var answer: @Sendable (URL) async -> Answer

    static let system = LocalNetworkPrivacy { server in
        guard await holdsBack(server) else { return .open }
        // The question comes up over the app a moment later, and the app is inactive until it is answered.
        repeat {
            do { try await Task.sleep(for: .seconds(1)) } catch { return .refused }
        } while await !isActive()
        return await holdsBack(server) ? .refused : .allowed
    }

    /// Whether the system lets no connection through to one of the server's addresses.
    private static func holdsBack(_ server: URL) async -> Bool {
        // The lookup blocks its thread: one still going after 5 seconds is left to end by itself.
        let lookup = AsyncStream<[NWEndpoint]> { found in
            DispatchQueue.global().async { found.yield(endpoints(of: server)) }
            DispatchQueue.global().asyncAfter(deadline: .now() + 5) { found.yield([]) }
        }
        let endpoints = await lookup.first { _ in true } ?? []
        return await withTaskGroup(of: Bool.self) { group in
            for endpoint in endpoints { group.addTask { await holdsBack(endpoint) } }
            return await group.contains(true)
        }
    }

    /// A server's addresses, as the system's refusal is told for an address; its name where it has none, as a `.local`
    /// name the system won't look up.
    private static func endpoints(of server: URL) -> [NWEndpoint] {
        guard let name = server.host(percentEncoded: false),
              let port = NWEndpoint.Port(rawValue: UInt16(clamping: server.port ?? 443)) else { return [] }
        var hints = addrinfo()
        hints.ai_socktype = SOCK_STREAM
        var first: UnsafeMutablePointer<addrinfo>?
        defer { if let first { freeaddrinfo(first) } }
        guard getaddrinfo(name, nil, &hints, &first) == 0 else { return [.hostPort(host: .init(name), port: port)] }
        return sequence(first: first, next: { $0?.pointee.ai_next }).compactMap { $0 }.compactMap { entry in
            var text = [CChar](repeating: 0, count: Int(NI_MAXHOST))
            guard getnameinfo(entry.pointee.ai_addr, entry.pointee.ai_addrlen, &text, socklen_t(text.count), nil, 0, NI_NUMERICHOST) == 0
            else { return nil }
            return .hostPort(host: .init(String(cString: text)), port: port)
        }
    }

    /// Whether the system holds back a connection to an address, which it says at once: a second without its word is a no.
    private static func holdsBack(_ endpoint: NWEndpoint) async -> Bool {
        let connection = NWConnection(to: endpoint, using: .tcp)
        defer { connection.cancel() }
        let held = AsyncStream<Bool> { word in
            connection.stateUpdateHandler = { state in
                switch state {
                case .waiting: if connection.currentPath?.unsatisfiedReason == .localNetworkDenied { word.yield(true) }
                case .ready, .failed: word.yield(false)
                case .cancelled: connection.stateUpdateHandler = nil
                case .setup, .preparing: break
                @unknown default: break
                }
            }
            connection.start(queue: .global())
            DispatchQueue.global().asyncAfter(deadline: .now() + 1) { word.yield(false) }
        }
        return await held.first { _ in true } ?? false
    }

    @MainActor private static func isActive() -> Bool {
        #if os(macOS)
        NSApplication.shared.isActive
        #else
        UIApplication.shared.applicationState == .active
        #endif
    }

    /// Settings, where the reader allows it: the app's own page on iPhone and iPad, Privacy & Security on the Mac.
    @MainActor static func openSettings() {
        #if os(macOS)
        NSWorkspace.shared.open(URL(string: "x-apple.systempreferences:com.apple.settings.PrivacySecurity.extension?Privacy_LocalNetwork")!)
        #else
        UIApplication.shared.open(URL(string: UIApplication.openSettingsURLString)!)
        #endif
    }
}
