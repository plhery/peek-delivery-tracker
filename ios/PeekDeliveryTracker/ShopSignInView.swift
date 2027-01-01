import SwiftUI
import WebKit

// The sign-in frame of Settings › Import from shops: the shop's own page in a sheet, under Peek's bar and its line.
// ShopSignIn.swift holds what it does; Android's is ui/settings/ShopSignInCover.kt and platform/WebViewShopPages.kt.

/// The sign-in sheet over a shop's page in Settings: its grabber, then Peek's bar (Cancel, the page's host after a green
/// lock in its middle, reload), the line on yellow that Peek never sees the password and passkeys don't work here (on
/// the warning's surface, that only the reader can answer the shop's check, by its name, where a read ran into one, or
/// that Google, Facebook or Apple won't sign the reader in here), and the shop's page, always light, with a thin line of
/// its progress while it loads. A page that didn't load says so over it with Try again. A window the page opened covers
/// it, and Cancel closes that first. VoiceOver reads the bar first.
struct ShopSignInSheet: View {
    @ObservedObject var frame: ShopFrame
    let close: () -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        VStack(spacing: 0) {
            bar
            Text(line)
                .font(.footnote.weight(.semibold)).foregroundStyle(Brand.ink)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity)
                .padding(.horizontal, 12).padding(.vertical, 9)
                .background(frame.checking || frame.refusedBy != nil ? Brand.warningSoft : Brand.yellowSoft)
                .accessibilityIdentifier("shopSignIn.line")
            ZStack(alignment: .topLeading) {
                Color.white
                ShopPageView(frame: frame, covered: frame.failed || frame.window != nil)
                    .id(frame.attempt)
                    .accessibilityIdentifier("shopSignIn.page")
                if let window = frame.window as? WebKitShopWindow {
                    ShopWindowView(window: window)
                        .id(ObjectIdentifier(window))
                        .accessibilityIdentifier("shopSignIn.window")
                }
                if (!frame.failed || frame.window != nil) && frame.shownProgress > 0 && frame.shownProgress < 1 {
                    GeometryReader { space in
                        Brand.accent.frame(width: space.size.width * frame.shownProgress, height: 2)
                    }
                    .frame(height: 2)
                    .accessibilityHidden(true)
                }
                if frame.failed && frame.window == nil { failed }
            }
            .ignoresSafeArea(.container, edges: .bottom)
        }
        .shopSheetSize()
        .background(Brand.sheet)
        .presentationDragIndicator(.visible)
        .onDisappear(perform: frame.left)
        .onChange(of: frame.failed && frame.window == nil) { _, failed in
            if failed {
                AccessibilityNotification.Announcement(localizer.text("shopImport.loadFailed", ["shop": frame.rules.name])).post()
            }
        }
        .onChange(of: frame.refusedBy) { _, account in
            if account != nil { AccessibilityNotification.Announcement(line).post() }
        }
    }

    private var line: String {
        if let account = frame.refusedBy {
            return localizer.text("shopImport.accountRefused", ["account": account.label, "shop": frame.rules.name])
        }
        return frame.checking ? localizer.text("shopImport.checkLine", ["shop": frame.rules.name]) : localizer.text("shopImport.frameLine")
    }

    /// Cancel, the host after its lock, reload; 56 tall under the grabber.
    private var bar: some View {
        ZStack {
            HStack {
                Button(localizer.text("common.cancel")) { if frame.window != nil { frame.closeWindow() } else { close() } }
                    .font(.body).foregroundStyle(Brand.ink)
                    .frame(minWidth: 44, minHeight: 44)
                    .accessibilityIdentifier("shopSignIn.close")
                Spacer(minLength: 0)
                Button(action: frame.reload) {
                    Image(systemName: "arrow.clockwise").font(.system(size: 17, weight: .regular))
                        .foregroundStyle(Brand.secondaryText)
                        .frame(width: 44, height: 44)
                }
                .drawnButton()
                .accessibilityLabel(localizer.text("shopImport.reload"))
                .accessibilityIdentifier("shopSignIn.reload")
            }
            HStack(spacing: 4) {
                Image(systemName: "lock.fill").font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(ExperimentalPalette.delivered)
                    .accessibilityHidden(true)
                Text(verbatim: frame.host).font(.subheadline.weight(.semibold)).foregroundStyle(Brand.ink)
                    .lineLimit(1).truncationMode(.middle)
            }
            .padding(.horizontal, 96)
            .accessibilityElement(children: .combine)
            .accessibilityIdentifier("shopSignIn.host")
        }
        .padding(.horizontal, 12)
        .padding(.top, 12)
        .frame(minHeight: 56)
        .accessibilitySortPriority(1)
    }

    /// The page didn't load: it says so, the shop named, with Try again, which makes it afresh at the start.
    private var failed: some View {
        VStack(spacing: 16) {
            Text(localizer.text("shopImport.loadFailed", ["shop": frame.rules.name]))
                .font(.body).foregroundStyle(Brand.ink)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
            Button(localizer.text("app.tryAgain"), action: frame.again)
                .buttonStyle(.borderedProminent)
                .tint(Brand.accent)
                .foregroundStyle(Brand.onAccent)
                .accessibilityIdentifier("shopSignIn.again")
        }
        .padding(24)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Brand.sheet)
        .accessibilityIdentifier("shopSignIn.failed")
    }
}

#if os(macOS)
private typealias ShopPageRepresentable = NSViewRepresentable
#else
private typealias ShopPageRepresentable = UIViewRepresentable
#endif

/// The frame's page, made in a web view of the site's own data store and loaded at the start; it stops as it leaves.
/// VoiceOver doesn't read it while something is over it (`covered`): a web view's content ignores SwiftUI's hiding.
private struct ShopPageView: ShopPageRepresentable {
    let frame: ShopFrame
    let covered: Bool

    #if os(macOS)
    func makeNSView(context: Context) -> WKWebView { make() }
    func updateNSView(_ web: WKWebView, context: Context) { web.setAccessibilityHidden(covered) }
    static func dismantleNSView(_ web: WKWebView, coordinator: ()) { web.stopLoading() }
    #else
    func makeUIView(context: Context) -> WKWebView { make() }
    func updateUIView(_ web: WKWebView, context: Context) { web.accessibilityElementsHidden = covered }
    static func dismantleUIView(_ web: WKWebView, coordinator: ()) { web.stopLoading() }
    #endif

    private func make() -> WKWebView {
        let page = WebKitShopPage(owner: frame)
        frame.page = page
        if let start = frame.start { page.load(start) }
        return page.web
    }
}

/// The window the page opened, over it.
private struct ShopWindowView: ShopPageRepresentable {
    let window: WebKitShopWindow

    #if os(macOS)
    func makeNSView(context: Context) -> WKWebView { window.web }
    func updateNSView(_ web: WKWebView, context: Context) {}
    #else
    func makeUIView(context: Context) -> WKWebView { window.web }
    func updateUIView(_ web: WKWebView, context: Context) {}
    #endif
}

/// A window of its own a shop's page opens for the reader, as its "Continue with Google" does: it shares the page's
/// data store, shows over it and goes where `windows` allows. It gives the web view's own name everywhere, also where
/// the shop's page says it is a computer's, and none of Peek's scripts goes into it. It closes as its page asks, or as
/// the reader closes it.
@MainActor
final class WebKitShopWindow: NSObject, ShopSignInWindow, WKNavigationDelegate, WKUIDelegate {
    let web: WKWebView
    let own: Bool
    private weak var windows: (any ShopWindows)?
    /// The main frame's answer was a refusal (HTTP 403), for the navigation under way, then for the page it committed.
    private var answeredRefusal = false
    private var pageIsRefusal = false
    private var watching: [NSKeyValueObservation] = []

    init(_ configuration: WKWebViewConfiguration, _ windows: any ShopWindows, own: Bool) {
        self.own = own
        self.windows = windows
        configuration.userContentController = WKUserContentController()
        web = WKWebView(frame: .zero, configuration: configuration)
        super.init()
        #if os(macOS)
        web.appearance = NSAppearance(named: .aqua)
        #else
        web.overrideUserInterfaceStyle = .light
        #endif
        web.underPageBackgroundColor = .white
        web.allowsLinkPreview = false
        web.navigationDelegate = self
        web.uiDelegate = self
        watching = [
            // A script's address, as Google's steps after the first; a load's waits for its page to commit.
            web.observe(\.url, options: [.new]) { [weak self] web, _ in
                MainActor.assumeIsolated { if !web.isLoading { self?.at(web.url) } }
            },
            web.observe(\.estimatedProgress, options: [.new]) { [weak self] web, _ in
                MainActor.assumeIsolated { if let self { self.windows?.loading(self, web.estimatedProgress) } }
            },
        ]
        windows.opened(self)
    }

    /// Takes the trip the page itself was on, under the web view's own name and not the one the page gives.
    func take(_ trip: URLRequest) {
        web.load(Self.unnamed(trip))
    }

    static func unnamed(_ trip: URLRequest) -> URLRequest {
        var trip = trip
        trip.setValue(nil, forHTTPHeaderField: "User-Agent")
        return trip
    }

    func reload() { web.reload() }

    func tearDown() {
        windows = nil
        web.stopLoading()
    }

    private func at(_ url: URL?) {
        if let url { windows?.at(self, url, refused: pageIsRefusal) }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard action.targetFrame?.isMainFrame ?? true, let url = action.request.url else { return .allow }
        if url.isBlankPage || windows?.windowKeeps(url) == true { return .allow }
        if action.request.httpMethod == "POST" {
            windows?.nowhere(self)
        } else {
            windows?.elsewhere(self, url, followed: action.navigationType == .linkActivated)
        }
        return .cancel
    }

    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse) async -> WKNavigationResponsePolicy {
        if response.isForMainFrame { answeredRefusal = (response.response as? HTTPURLResponse)?.statusCode == 403 }
        if response.canShowMIMEType { return .allow }
        if response.isForMainFrame { windows?.failed(self) }
        return .cancel
    }

    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
        pageIsRefusal = answeredRefusal
        answeredRefusal = false
        at(webView.url)
    }

    // Where a script took the address while the page loaded.
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { at(webView.url) }

    // A window of its own opens none: a link to one opens here.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        webView.load(action.request)
        return nil
    }

    func webViewDidClose(_ webView: WKWebView) {
        windows?.closed(self)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if !(error as NSError).isStoppedLoad { windows?.failed(self) }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { windows?.failed(self) }
}

/// How Peek's web views of a shop's site look to the shop. On the Mac as on an iPhone: the iPhone's user agent, so the
/// shop serves the phone pages its rules and the shop reader are written and tested against, and an iPhone's size for
/// a read's page out of sight (`shopReadPageSize`). A shop whose rules ask for a computer's pages (`computer`: the phone
/// pages can't be read) is told a Mac's web view on every device, at the same size.
enum ShopWebLook {
    /// What WKWebView says it is on an iPhone.
    static let phoneUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148"
    /// What WKWebView says it is on a Mac, and on an iPad.
    static let computerUserAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)"
    /// An iPhone's screen, in points.
    static let phoneSize = CGSize(width: 430, height: 932)
    #if os(macOS)
    static let onMac = true
    #else
    static let onMac = false
    #endif
}

extension View {
    /// A read's page out of sight, at an iPhone's size on the Mac (`ShopWebLook`); as laid out elsewhere.
    @ViewBuilder func shopReadPageSize() -> some View {
        #if os(macOS)
        frame(width: ShopWebLook.phoneSize.width, height: ShopWebLook.phoneSize.height)
        #else
        self
        #endif
    }

    /// A shop's sheet, with room for its page or its list on the Mac, whose sheets are only as tall as what they show:
    /// a web view and a list have no height of their own. As laid out elsewhere.
    @ViewBuilder func shopSheetSize() -> some View {
        #if os(macOS)
        frame(minWidth: 460, minHeight: 560)
        #else
        self
        #endif
    }
}

/// A shop's page in a web view whose cookies and storage are its site's and account's alone
/// (`WKWebsiteDataStore(forIdentifier:)`), kept on this device and, on iPhone and iPad, left out of its backups. A
/// browser's defaults where they matter to a shop's sign-in: JavaScript and cookies on, no link previews, and a page
/// always light, as the shop draws it for a light browser. No script of Peek's runs on it but the shop reader, which a
/// read runs in a world of its own, out of the page's scripts' reach.
///
/// The main frame stays where its owner's rules allow (`ShopPageOwner.navigation`): a link off the site the reader
/// followed opens in their browser, anything else off it goes nowhere, and a page asking for a window of its own has one
/// over it where its owner holds windows (`WebKitShopWindow`), else opens in this one where it may. The owner hears each
/// address the main frame is at, as a page commits, as it finishes loading and as a script changes it once loaded, with
/// whether that page is an HTTP error's, how far it has loaded, that the page has loaded, and that a load failed: the
/// main frame's, a certificate refused, an answer no page shows, or the web content process gone.
/// While a page loads, the address the web view shows may be the one it is going to, which isn't the page yet: it is
/// heard as the page commits. The owner also hears that the main frame waits for a page it asked the site for, and that
/// none comes, as the site sent it off the site or a form was posted off it. Why a page didn't come stays in `failure`.
@MainActor
final class WebKitShopPage: NSObject, ShopWebPage, WKNavigationDelegate, WKUIDelegate {
    let web: WKWebView
    /// How many views show a read's page (`ShopReadPageView`).
    var views = 0
    private weak var frame: (any ShopPageOwner)?
    /// The main frame's answer was an HTTP error, for the navigation under way, then for the page it committed.
    private var answeredError: Int?
    private var pageIsError = false
    private(set) var failure: ShopReadFailure?
    /// The main frame asked for a page, whose answer hasn't come.
    private var asking = false
    /// The page asked for last has come: until then, one that finishes is the page before.
    private var came = false
    private var watching: [NSKeyValueObservation] = []

    /// `asPhone`: the page shows the shop an iPhone's (`ShopWebLook`), as on the Mac; a computer's where the owner's
    /// rules ask for one.
    init(owner: any ShopPageOwner, asPhone: Bool = ShopWebLook.onMac) {
        frame = owner
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = WKWebsiteDataStore(forIdentifier: owner.store)
        configuration.preferences.javaScriptCanOpenWindowsAutomatically = false
        web = WKWebView(frame: asPhone ? CGRect(origin: .zero, size: ShopWebLook.phoneSize) : .zero, configuration: configuration)
        if owner.rules.computer == true {
            web.customUserAgent = ShopWebLook.computerUserAgent
        } else if asPhone {
            web.customUserAgent = ShopWebLook.phoneUserAgent
        }
        super.init()
        #if os(macOS)
        web.appearance = NSAppearance(named: .aqua)
        #else
        ShopDataStores.leaveOutOfBackups()
        web.overrideUserInterfaceStyle = .light
        #endif
        web.underPageBackgroundColor = .white
        web.allowsLinkPreview = false
        web.allowsBackForwardNavigationGestures = true
        web.navigationDelegate = self
        web.uiDelegate = self
        watching = [
            web.observe(\.url, options: [.new]) { [weak self] web, _ in
                MainActor.assumeIsolated { self?.addressChanged(web.url) }
            },
            web.observe(\.estimatedProgress, options: [.new]) { [weak self] web, _ in
                MainActor.assumeIsolated { self?.frame?.loading(web.estimatedProgress) }
            },
        ]
    }

    func load(_ url: URL) {
        failure = nil
        came = false
        web.load(URLRequest(url: url))
    }

    func reload() {
        if web.url == nil, let start = frame?.start { load(start) } else { web.reload() }
    }

    func evaluate(_ script: String) async -> String? {
        await withCheckedContinuation { answer in
            web.evaluateJavaScript(script, in: nil, in: .defaultClient) { result in
                answer.resume(returning: try? result.get() as? String)
            }
        }
    }

    func picture() async -> CGImage? { await web.shopPicture() }

    // A script's address keeps its page's; a load's waits for its page to commit.
    private func addressChanged(_ url: URL?) {
        guard !web.isLoading, let url else { return }
        frame?.at(url, error: pageIsError)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        let mainFrame = action.targetFrame?.isMainFrame ?? true
        let answer = frame?.navigation(to: action.request.url, mainFrame: mainFrame, followed: action.navigationType == .linkActivated)
        if answer != .allow, let windows = frame?.windows {
            // `createWebViewWith` answers for a window.
            if action.targetFrame == nil {
                if opensWindow(action) { return .allow }
            } else if action.request.httpMethod != "POST", windows.windowTakes(action.request.url) {
                let configuration = WKWebViewConfiguration()
                configuration.websiteDataStore = web.configuration.websiteDataStore
                WebKitShopWindow(configuration, windows, own: true).take(action.request)
                return .cancel
            }
        }
        switch answer {
        case .allow?:
            return .allow
        case .browser?:
            if let url = action.request.url { frame?.elsewhere(url) }
            return .cancel
        case .block?, nil:
            let web = ["http", "https"].contains(action.request.url?.scheme?.lowercased() ?? "")
            // One meant for a window of its own leaves this page as it is.
            if web && action.targetFrame != nil {
                failure = ShopReadFailure(reason: .offSite, host: action.request.url?.host?.lowercased())
                if asking || action.navigationType == .formSubmitted { frame?.refused() }
            }
            return .cancel
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse) async -> WKNavigationResponsePolicy {
        if response.isForMainFrame {
            answeredError = (response.response as? HTTPURLResponse).map(\.statusCode).flatMap { $0 >= 400 ? $0 : nil }
        }
        if response.canShowMIMEType { return .allow }
        if response.isForMainFrame { didntCome(ShopReadFailure(reason: .network)) }
        return .cancel
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        answeredError = nil
        asking = true
        frame?.waiting(true)
    }

    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
        pageIsError = answeredError != nil
        failure = answeredError.map { ShopReadFailure(reason: .http, status: $0) }
        came = true
        stopAsking()
        if let url = webView.url { frame?.at(url, error: pageIsError) }
    }

    // Where a script took the address while the page loaded; then the page has loaded.
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard came, let url = webView.url else { return }
        frame?.at(url, error: pageIsError)
        frame?.finished(url)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        failed(error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        failed(error)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { didntCome(ShopReadFailure(reason: .crashed)) }

    /// A load the frame stopped itself (a navigation it cancelled, one the reader replaced) is no failure.
    private func failed(_ error: Error) {
        let error = error as NSError
        if error.isStoppedLoad {
            if !error.isCancelledLoad || !web.isLoading { stopAsking() }
            return
        }
        didntCome(ShopReadFailure(reason: .network, code: error.domain == NSURLErrorDomain ? error.code : nil))
    }

    private func didntCome(_ why: ShopReadFailure) {
        asking = false
        failure = why
        frame?.loadFailed()
    }

    private func stopAsking() {
        guard asking else { return }
        asking = false
        frame?.waiting(false)
    }

    /// Whether a page asking for a window of its own has one, over it: a script's that says no address yet, or one a
    /// window may go to.
    private func opensWindow(_ action: WKNavigationAction) -> Bool {
        guard let windows = frame?.windows else { return false }
        let url = action.request.url
        return url == nil || ["", "about:blank"].contains(url?.absoluteString) || windows.windowKeeps(url)
    }

    // A page asking for a window of its own that has none: the frame takes it where it may.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let windows = frame?.windows, opensWindow(action) { return WebKitShopWindow(configuration, windows, own: false).web }
        switch frame?.navigation(to: action.request.url, mainFrame: true, followed: action.navigationType == .linkActivated) {
        case .allow?: webView.load(action.request)
        case .browser?: if let url = action.request.url { frame?.elsewhere(url) }
        case .block?, nil: break
        }
        return nil
    }
}

private extension NSError {
    /// A load stopped, or replaced by another.
    var isCancelledLoad: Bool { domain == NSURLErrorDomain && code == NSURLErrorCancelled }

    /// A load the web view's owner stopped: cancelled, or by its policy (WebKitErrorFrameLoadInterruptedByPolicyChange).
    var isStoppedLoad: Bool { isCancelledLoad || ["WebKitErrorDomain", WKError.errorDomain].contains(domain) && code == 102 }
}

extension WKWebView {
    /// The page as the web view shows it, its visible part, once WebKit has drawn what was pending: only while the web
    /// view is in a window at a real size (a read's, under its sheet).
    func shopPicture() async -> CGImage? {
        guard window != nil, bounds.width >= 1, bounds.height >= 1 else { return nil }
        let configuration = WKSnapshotConfiguration()
        configuration.afterScreenUpdates = true
        return await withCheckedContinuation { answer in
            takeSnapshot(with: configuration) { image, _ in
                #if os(macOS)
                answer.resume(returning: image?.cgImage(forProposedRect: nil, context: nil, hints: nil))
                #else
                answer.resume(returning: image?.cgImage)
                #endif
            }
        }
    }
}

#if os(iOS)
/// Where the web views keep the shops' sign-ins.
enum ShopDataStores {
    /// The folder WebKit keeps every website data store in. Where the stores made for an
    /// identifier sit inside it has moved between iOS versions (today
    /// WebKit/<bundle id>/WebsiteDataStore/<identifier>), so the whole folder is left out.
    static var folder: URL {
        FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("WebKit", isDirectory: true)
    }

    /// Keeps the sign-ins out of iCloud and computer backups: they stay on this device.
    static func leaveOutOfBackups() {
        var folder = folder
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try? folder.setResourceValues(values)
    }
}
#endif
