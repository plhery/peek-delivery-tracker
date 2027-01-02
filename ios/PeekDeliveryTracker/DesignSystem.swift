import GameController
import SwiftUI
#if os(iOS)
import UIKit
typealias PlatformColor = UIColor
typealias PlatformFont = UIFont
typealias PlatformImage = UIImage
#else
typealias PlatformColor = NSColor
typealias PlatformFont = NSFont
typealias PlatformImage = NSImage
#endif

enum Brand {
    // Postal yellow anchors the interface; content surfaces adapt to appearance.
    static let accent = Color(hex: "#F3CF48")
    static let onAccent = Color(hex: "#20251E")
    static let ink = color(light: "#20251E", dark: "#FAF6EB")
    /// The ink's quieter shade, as in the name's tagline: 4.5:1 or more on the page, the paper, the cream and the first
    /// open's card (`ContrastTests`).
    static let inkSoft = color(light: "#485242", dark: "#CEC6B6")
    /// Every quieter word's grey, in place of the system's secondary and placeholder greys, which read under 4.5:1 in
    /// light: it reads at 4.5:1 or more on the page, the paper, the cream, a sheet's grounds and every carrier's card
    /// (`ContrastTests`).
    static let secondaryText = color(light: "#606065", dark: "#BCBCC2")
    static let cream = color(light: "#F0F0E9", dark: "#292620")
    static let paper = color(light: "#FFFFFF", dark: "#1F1C17")
    /// The level above the paper: rows inside a sheet, menus and toasts (the web's `--raised`).
    static let raised = color(light: "#FFFFFF", dark: "#292620")
    static let warning = color(light: "#963E19", dark: "#FFB184")
    /// The tray behind a swiped card, like the web's soft orange.
    static let warningSoft = color(light: "#FFDDC7", dark: "#341F14")
    /// Peek's soft yellow, under the ink: the calm notice while the server is down (the web's `--yellow-soft`).
    static let yellowSoft = color(light: "#FFEBAB", dark: "#413410")
    static let background = color(light: "#F4F5F1", dark: "#13110E")
    static let separator = Color(uiColor: .separator)

    // A sheet stands one step up from the page in dark: a ground of its own under raised rows, with its own controls
    // and lines (the web's `--sheet-*`). The ground is no brighter than the old dark page, so its words keep their
    // contrast. In light each is the page's own colour.
    static let sheet = color(light: "#F4F5F1", dark: "#191612")
    /// A control in a sheet, where the page has the cream.
    static let sheetControl = color(light: "#F0F0E9", dark: "#36322C")
    /// A sheet's round buttons and its copy button: the ink at 7% in light, as on the page, and the control in dark.
    static let sheetButton = keeping(PlatformColor(ink), opacity: 0.07, dark: "#36322C", name: "ink")

    /// A line in a sheet: the system's separator at `opacity` in light, as on the page, and one solid line in dark.
    static func sheetLine(_ opacity: Double) -> Color {
        keeping(.separator, opacity: opacity, dark: "#4A463E", name: "separator")
    }

    /// Cards ask for carrier colors on every render. Returning the same dynamic
    /// color each time lets SwiftUI see that nothing changed.
    private static let dynamicColors = NSCache<NSString, PlatformColor>()

    /// `light` at `opacity` in light, resolved as the page resolves it, and `dark` in dark: a sheet keeps the page's
    /// translucent fills and lines in light and has solid ones in dark.
    private static func keeping(_ light: PlatformColor, opacity: Double, dark: String, name: String) -> Color {
        let key = "\(name)@\(opacity)|\(dark)" as NSString
        if let cached = dynamicColors.object(forKey: key) { return Color(uiColor: cached) }
        let darkColor = PlatformColor(Color(hex: dark))
        #if os(macOS)
        let dynamic = NSColor(name: nil) { appearance in
            let match = appearance.bestMatch(from: [
                .aqua, .darkAqua, .accessibilityHighContrastAqua, .accessibilityHighContrastDarkAqua,
            ])
            if match == .darkAqua { return darkColor }
            if match == .accessibilityHighContrastDarkAqua { return darkColor.usingColorSpace(.sRGB).map(contrasted) ?? darkColor }
            var resolved = light
            appearance.performAsCurrentDrawingAppearance { resolved = light.usingColorSpace(.sRGB) ?? light }
            return resolved.withAlphaComponent(resolved.alphaComponent * opacity)
        }
        #else
        let dynamic = UIColor { traits in
            guard traits.userInterfaceStyle == .dark else {
                let resolved = light.resolvedColor(with: traits)
                return resolved.withAlphaComponent(resolved.cgColor.alpha * opacity)
            }
            return traits.accessibilityContrast == .high ? contrasted(darkColor) : darkColor
        }
        #endif
        dynamicColors.setObject(dynamic, forKey: key)
        return Color(uiColor: dynamic)
    }

    static func color(light: String, dark: String) -> Color {
        let key = "\(light)|\(dark)" as NSString
        if let cached = dynamicColors.object(forKey: key) { return Color(uiColor: cached) }
        let lightColor = PlatformColor(Color(hex: light))
        let darkColor = PlatformColor(Color(hex: dark))
        #if os(macOS)
        let dynamic = NSColor(name: nil) { appearance in
            let match = appearance.bestMatch(from: [
                .aqua, .darkAqua, .accessibilityHighContrastAqua, .accessibilityHighContrastDarkAqua,
            ])
            let dark = match == .darkAqua || match == .accessibilityHighContrastDarkAqua
            let color = dark ? darkColor : lightColor
            guard match == .accessibilityHighContrastAqua || match == .accessibilityHighContrastDarkAqua,
                  let rgb = color.usingColorSpace(.sRGB) else { return color }
            return contrasted(rgb)
        }
        #else
        let dynamic = UIColor { traits in
            let color = traits.userInterfaceStyle == .dark ? darkColor : lightColor
            guard traits.accessibilityContrast == .high else { return color }
            return contrasted(color)
        }
        #endif
        dynamicColors.setObject(dynamic, forKey: key)
        return Color(uiColor: dynamic)
    }

    /// `ink` (as `color(light:dark:)` resolves it) where it reads at 4.5:1 or more on everything a card's map puts under
    /// words (`MapPalette.tint`): the card's `surface`, land (the ink at `MapPalette.landInk` on the card) and a country
    /// the parcel passed through (at `MapPalette.visitedInk` over that land), each under the ink at `backing` where the
    /// words have a backing of their own. Where it doesn't, it moves toward the label's black or white in steps of 10%,
    /// channel by channel, until it does.
    static func readableOnMap(ink: (light: String, dark: String), surface: (light: String, dark: String), backing: CGFloat = 0) -> Color {
        let key = "map|\(ink.light)|\(ink.dark)|\(surface.light)|\(surface.dark)|\(backing)" as NSString
        if let cached = dynamicColors.object(forKey: key) { return Color(uiColor: cached) }
        func shade(dark: Bool, high: Bool) -> PlatformColor {
            func resolved(_ hex: String) -> [CGFloat] {
                var color = PlatformColor(Color(hex: hex))
                #if os(macOS)
                color = color.usingColorSpace(.sRGB) ?? color
                #endif
                return channels(high ? contrasted(color) : color)
            }
            let shown = readableOnMap(resolved(dark ? ink.dark : ink.light), on: resolved(dark ? surface.dark : surface.light),
                                      label: dark ? 1 : 0, backing: backing)
            return PlatformColor(red: shown[0], green: shown[1], blue: shown[2], alpha: 1)
        }
        let (light, dark) = (shade(dark: false, high: false), shade(dark: true, high: false))
        let (lightHigh, darkHigh) = (shade(dark: false, high: true), shade(dark: true, high: true))
        #if os(macOS)
        let dynamic = NSColor(name: nil) { appearance in
            switch appearance.bestMatch(from: [.aqua, .darkAqua, .accessibilityHighContrastAqua, .accessibilityHighContrastDarkAqua]) {
            case .darkAqua: dark
            case .accessibilityHighContrastAqua: lightHigh
            case .accessibilityHighContrastDarkAqua: darkHigh
            default: light
            }
        }
        #else
        let dynamic = UIColor { traits in
            let high = traits.accessibilityContrast == .high
            return traits.userInterfaceStyle == .dark ? (high ? darkHigh : dark) : (high ? lightHigh : light)
        }
        #endif
        dynamicColors.setObject(dynamic, forKey: key)
        return Color(uiColor: dynamic)
    }

    /// `ink`'s sRGB channels, mixed toward `label` (0 or 1) by the first tenth that reads at 4.5:1 on the card and on
    /// its map's land and visited countries, each under the ink at `backing`.
    static func readableOnMap(_ ink: [CGFloat], on surface: [CGFloat], label: CGFloat, backing: CGFloat = 0) -> [CGFloat] {
        func over(_ ground: [CGFloat], _ opacity: CGFloat) -> [CGFloat] {
            zip(ink, ground).map { $0 * opacity + $1 * (1 - opacity) }
        }
        let land = over(surface, MapPalette.landInk)
        let grounds = [surface, land, over(land, MapPalette.visitedInk)].map { over($0, backing) }
        for tenth in 0...10 {
            let mixed = ink.map { $0 + (label - $0) * CGFloat(tenth) / 10 }
            if grounds.allSatisfy({ contrast(mixed, $0) >= 4.5 }) { return mixed }
        }
        return [label, label, label]
    }

    /// WCAG 2's contrast ratio of two opaque sRGB colours.
    static func contrast(_ first: [CGFloat], _ second: [CGFloat]) -> CGFloat {
        func luminance(_ rgb: [CGFloat]) -> CGFloat {
            let linear = rgb.map { $0 <= 0.04045 ? $0 / 12.92 : pow(($0 + 0.055) / 1.055, 2.4) }
            return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
        }
        let (one, other) = (luminance(first), luminance(second))
        return (max(one, other) + 0.05) / (min(one, other) + 0.05)
    }

    private static func channels(_ color: PlatformColor) -> [CGFloat] {
        var red: CGFloat = 0, green: CGFloat = 0, blue: CGFloat = 0, alpha: CGFloat = 0
        color.getRed(&red, green: &green, blue: &blue, alpha: &alpha)
        return [red, green, blue]
    }

    /// A little further from the middle grey, for increased contrast.
    private static func contrasted(_ color: PlatformColor) -> PlatformColor {
        var red: CGFloat = 0, green: CGFloat = 0, blue: CGFloat = 0, alpha: CGFloat = 0
        color.getRed(&red, green: &green, blue: &blue, alpha: &alpha)
        let luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722
        let adjustment: CGFloat = luminance > 0.5 ? 0.06 : -0.06
        return PlatformColor(
            red: min(1, max(0, red + adjustment)),
            green: min(1, max(0, green + adjustment)),
            blue: min(1, max(0, blue + adjustment)),
            alpha: alpha
        )
    }
}

enum AppAppearance: String, CaseIterable, Identifiable {
    case system, light, dark

    static let storageKey = "sdt.appearance.v1"
    static let defaultValue = AppAppearance.light
    var id: String { rawValue }
    var titleKey: String { "native.appearance.\(rawValue)" }
    #if os(iOS)
    var interfaceStyle: UIUserInterfaceStyle {
        switch self {
        case .system: .unspecified
        case .light: .light
        case .dark: .dark
        }
    }
    #endif
}

#if os(macOS)
/// Apply the preference to the whole app, so its sheets and windows follow it too.
struct AppWindowAppearance: View {
    let appearance: AppAppearance

    var body: some View {
        Color.clear.frame(width: 0, height: 0)
            .onChange(of: appearance, initial: true) { _, appearance in
                switch appearance {
                case .system: NSApp.appearance = nil
                case .light: NSApp.appearance = NSAppearance(named: .aqua)
                case .dark: NSApp.appearance = NSAppearance(named: .darkAqua)
                }
            }
    }
}
#else
/// Apply the preference to the window so presented sheets follow it too.
/// Clearing a sheet's preferredColorScheme can leave its previous override active.
struct AppWindowAppearance: UIViewRepresentable {
    let appearance: AppAppearance

    func makeUIView(context: Context) -> AppearanceView {
        let view = AppearanceView()
        view.isUserInteractionEnabled = false
        return view
    }

    func updateUIView(_ view: AppearanceView, context: Context) {
        view.appearance = appearance
    }

    final class AppearanceView: UIView {
        var appearance = AppAppearance.defaultValue {
            didSet {
                guard appearance != oldValue else { return }
                // Propagate UIKit traits after SwiftUI finishes its current update.
                DispatchQueue.main.async { [weak self] in self?.applyAppearance() }
            }
        }

        override func didMoveToWindow() {
            super.didMoveToWindow()
            applyAppearance()
        }

        private func applyAppearance() {
            guard let window, window.overrideUserInterfaceStyle != appearance.interfaceStyle else { return }
            window.overrideUserInterfaceStyle = appearance.interfaceStyle
        }
    }
}
#endif

/// The account at a tab's trailing edge. On a Mac it stands on its own tile, off the toolbar's glass, as the mark does.
struct AccountToolbarItem: ToolbarContent {
    let action: () -> Void

    var body: some ToolbarContent {
        #if os(macOS)
        if #available(macOS 26.0, *) {
            ToolbarItem(placement: .topBarTrailing) { AccountToolbarButton(action: action) }
                .sharedBackgroundVisibility(.hidden)
        } else {
            ToolbarItem(placement: .topBarTrailing) { AccountToolbarButton(action: action) }
        }
        #else
        ToolbarItem(placement: .topBarTrailing) { AccountToolbarButton(action: action) }
        #endif
    }
}

extension TextField where Label == Text {
    /// A field whose placeholder is its title in the secondary grey, which reads at 4.5:1: the system's placeholder
    /// is fainter than that.
    init(placeholder title: String, text: Binding<String>, axis: Axis = .horizontal) {
        self.init(title, text: text, prompt: Text(title).foregroundStyle(Brand.secondaryText), axis: axis)
    }
}

extension View {
    /// A field the screen draws itself, as iOS leaves it. A Mac would draw its own bezel inside, and a sheet doesn't
    /// take a field style from the window under it, so each field asks.
    @ViewBuilder func drawnField() -> some View {
        #if os(macOS)
        textFieldStyle(.plain)
        #else
        self
        #endif
    }
}

extension View {
    /// A short date's full form (`Localizer.fullDate`) on a Mac, where the pointer hovering it shows it. iOS shows no
    /// tooltip and would read it out as a hint, so the date stays as it is there.
    @ViewBuilder func fullDateHelp(_ full: String?) -> some View {
        #if os(macOS)
        if let full { help(full) } else { self }
        #else
        self
        #endif
    }
}

extension View {
    /// A button the screen draws itself, as iOS leaves it. A Mac would put a push button's bezel behind it, and take
    /// clicks only on its glyph.
    @ViewBuilder func drawnButton() -> some View {
        #if os(macOS)
        buttonStyle(DrawnButtonStyle())
        #else
        self
        #endif
    }
}

#if os(macOS)
private struct DrawnButtonStyle: ButtonStyle {
    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .contentShape(Rectangle())
            .opacity(isEnabled ? (configuration.isPressed ? 0.6 : 1) : 0.4)
    }
}
#endif

extension View {
    /// A toggle as an iOS row draws it: the label across the row and a switch at its end. A Mac would put a checkbox
    /// before the label, and a sheet doesn't take a toggle style from the window under it, so each toggle asks.
    @ViewBuilder func rowToggle() -> some View {
        #if os(macOS)
        toggleStyle(RowToggleStyle())
        #else
        self
        #endif
    }
}

#if os(macOS)
private struct RowToggleStyle: ToggleStyle {
    func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 12) {
            configuration.label
                .frame(maxWidth: .infinity, alignment: .leading)
            Toggle("", isOn: configuration.$isOn)
                .toggleStyle(.switch)
                .labelsHidden()
        }
        .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label } }
    }
}
#endif

/// One account entry point, shared by the tabs. ⌘, opens it from the screen in front, as Settings opens elsewhere.
/// On a Mac the account is the Settings window, which ⌘, opens from the app's menu: the button opens it too.
struct AccountToolbarButton: View {
    let action: () -> Void
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.keyboardInFront) private var keyboardInFront

    var body: some View {
        #if os(macOS)
        SettingsLink { badge }
            .buttonStyle(TactileButtonStyle(scale: 0.94))
            .accessibilityLabel(localizer.text("native.account"))
        #else
        Button(action: open) { badge }
            .buttonStyle(TactileButtonStyle(scale: 0.94))
            .keyboardShortcut(keyboardInFront ? MenuKey.account : nil)
            .focusedSceneValue(\.accountMenu, MenuBar.shown && keyboardInFront ? AccountMenu(open: open) : nil)
            .accessibilityLabel(localizer.text("native.account"))
        #endif
    }

    private var badge: some View {
        Group {
            if let initial = session.user?.email?.first {
                Text(String(initial).uppercased())
                    .font(.subheadline.weight(.bold))
            } else {
                Image(systemName: "person.fill")
                    .font(.subheadline.weight(.semibold))
            }
        }
        .foregroundStyle(Brand.onAccent)
        .frame(width: 34, height: 34)
        .background(Brand.accent, in: Circle())
        .frame(width: 44, height: 44)
        .contentShape(Circle())
    }

    /// ⌘, reaches the button under a sheet or a popover of its screen as well: it waits for them.
    private func open() {
        if !PlatformApplication.shared.windowCovered { action() }
    }
}

/// Buttons only a keyboard presses, for what has no button of its own on the screen or has it in a menu. Nothing
/// of them shows; their titles name them where the system lists the app's shortcuts. SwiftUI keeps every shortcut
/// in the window, a tab's behind the tab chosen since and a list's under the page over it, so a screen adds these
/// only while it is in front with nothing over it.
struct KeyboardShortcuts<Content: View>: View {
    @ViewBuilder let content: Content

    var body: some View {
        ZStack { content }.hidden()
    }
}

/// Whether a keyboard is connected. Menus show their items' keys only then: without one, a phone's stay as they were.
@MainActor final class ConnectedKeyboard: ObservableObject {
    static let shared = ConnectedKeyboard()
    @Published private(set) var isConnected = GCKeyboard.coalesced != nil

    private init() {
        NotificationCenter.default.publisher(for: .GCKeyboardDidConnect).map { _ in true }
            .merge(with: NotificationCenter.default.publisher(for: .GCKeyboardDidDisconnect).map { _ in false })
            .receive(on: RunLoop.main)
            .assign(to: &$isConnected)
    }
}

extension EnvironmentValues {
    /// Whether the keyboard acts on the screen: its tab is the one chosen, and nothing of the app's stands over it.
    @Entry var keyboardInFront = true
    /// In a sheet, cards stand on the raised level rather than the paper. Views the page shows too ask.
    @Entry var inSheet = false
    /// Whether a sheet's top edge is lit. Not where it covers the whole screen, as Add does on a phone, nor in a Mac's
    /// Settings window, under its toolbar.
    @Entry var sheetEdgeLit = true
}

/// The warm light that catches a sheet's or a card's top edge in dark.
private let lamplight = Color(red: 1, green: 244 / 255, blue: 220 / 255)

/// A sheet's ground. In dark a lamp catches its top edge: one point of warm light, as on the web's sheets.
struct SheetGround: View {
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.sheetEdgeLit) private var lit

    var body: some View {
        Brand.sheet
            .overlay(alignment: .top) {
                if lit && colorScheme == .dark {
                    lamplight.opacity(0.09).frame(height: 1)
                }
            }
            .ignoresSafeArea()
    }
}

/// A carrier card's top edge in dark: one point of the lamp's light along its top, under what the card shows, which
/// thins away round its corners as the web's inset `--card-edge` does. Nothing in light.
private struct CardEdge<Card: Shape>: ViewModifier {
    let shape: Card
    @Environment(\.colorScheme) private var colorScheme

    func body(content: Content) -> some View {
        content.background {
            if colorScheme == .dark {
                TopEdge(card: shape).fill(lamplight.opacity(0.08)).allowsHitTesting(false)
            }
        }
    }

    /// The card less itself one point lower.
    private struct TopEdge: Shape {
        let card: Card

        func path(in rect: CGRect) -> Path {
            let outline = card.path(in: rect)
            return outline.subtracting(outline.offsetBy(dx: 0, dy: 1))
        }
    }
}

extension View {
    /// Lights the top edge of a card shaped `shape` in dark. Put it under the card's own drawings and over its fill.
    func cardEdge(_ shape: some Shape) -> some View {
        modifier(CardEdge(shape: shape))
    }
}

#if os(macOS)
extension NSApplication {
    /// Whether anything stands over the app's window: a sheet or a modal panel. For now popovers don't count.
    var windowCovered: Bool {
        (mainWindow ?? keyWindow)?.attachedSheet != nil || modalWindow != nil
    }
}
#else
extension UIApplication {
    /// Whether anything stands over the app's window: a sheet, a cover, an alert or a popover. The screens under it
    /// keep their keyboard shortcuts, which wait for it.
    var windowCovered: Bool {
        connectedScenes.lazy.compactMap { ($0 as? UIWindowScene)?.keyWindow }.first?
            .rootViewController?.presentedViewController != nil
    }
}
#endif

extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        let value = UInt64(cleaned, radix: 16) ?? 0
        let red = Double((value >> 16) & 0xFF) / 255
        let green = Double((value >> 8) & 0xFF) / 255
        let blue = Double(value & 0xFF) / 255
        self.init(red: red, green: green, blue: blue)
    }
}

extension GeometryProxy {
    /// Where an iPhone Duo folds while it stands half open, in this reader's space: nil when it lies flat or closed,
    /// and on any other device.
    var fold: CGRect? {
        #if os(macOS)
        return nil
        #else
        guard #available(iOS 27.1, *) else { return nil }
        return reservedRegions(kind: .division).first?.frame
        #endif
    }
}

extension View {
    /// What scrolls up under the buttons at the top fades away, rather than passing under a bar that appears for it.
    @ViewBuilder
    func softTopEdge() -> some View {
        if #available(iOS 26.0, macOS 26.0, *) {
            scrollEdgeEffectStyle(.soft, for: .top)
        } else {
            self
        }
    }

    /// In an iPad window, steps aside for the window's buttons in its top leading corner.
    @ViewBuilder
    func clearOfWindowControls() -> some View {
        if #available(iOS 26.0, macOS 26.0, *) {
            containerCornerOffset(.leading)
        } else {
            self
        }
    }

    /// A sheet as tall as what it shows. On a phone, a detent that follows the content, with the room to open fully;
    /// on an iPad, a form fitted to the content, as iPadOS keeps a sheet's detent at the height it opened with.
    @ViewBuilder
    func fittedSheet(height: CGFloat, detent: Binding<PresentationDetent>) -> some View {
        if DeviceIdiom.isPad {
            presentationSizing(.form.fitted(horizontal: false, vertical: true))
        } else {
            presentationDetents([.height(height), .large], selection: detent)
        }
    }

    /// A sheet of choices or settings as a form centred over an iPad's window, rather than a page nearly as large as
    /// it; on a phone, as it always was. A Mac's is as tall as what it shows, as its sheets are, and never shorter than a
    /// list of choices needs to show some: a list has no height of its own.
    @ViewBuilder
    func formOnPad() -> some View {
        #if os(macOS)
        frame(minHeight: 400).presentationSizing(.form.fitted(horizontal: false, vertical: true))
        #else
        if DeviceIdiom.isPad {
            presentationSizing(.form)
        } else {
            self
        }
        #endif
    }

    /// The same form on an iPad; on a phone, these detents. iPadOS would pin a sheet with detents to the window's
    /// bottom edge at their height rather than centre it.
    @ViewBuilder
    func formOnPad(phoneDetents detents: Set<PresentationDetent>, selection: Binding<PresentationDetent>? = nil) -> some View {
        #if os(macOS)
        formOnPad()
        #else
        if DeviceIdiom.isPad {
            presentationSizing(.form)
        } else if let selection {
            presentationDetents(detents, selection: selection)
        } else {
            presentationDetents(detents)
        }
        #endif
    }

    /// Stands what a sheet shows on the sheet's ground, and tells the views in it that they are in a sheet.
    func sheetGround() -> some View {
        background { SheetGround() }.environment(\.inSheet, true)
    }

    @ViewBuilder
    func glassSurface<S: Shape>(in shape: S) -> some View {
        if #available(iOS 26.0, macOS 26.0, *) {
            glassEffect(.regular, in: shape)
        } else {
            background(.ultraThinMaterial, in: shape)
                .overlay(shape.stroke(Brand.separator.opacity(0.72), lineWidth: 0.7))
        }
    }

    func parcelCardSurface(tone: ParcelTone = .normal) -> some View {
        background(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(Brand.paper)
                .overlay(alignment: .top) {
                    tone.color.frame(height: 2)
                }
                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 16, style: .continuous)
                        .stroke(Brand.separator.opacity(0.62), lineWidth: 0.7)
                )
        )
    }
}

struct TactileButtonStyle: ButtonStyle {
    var scale: CGFloat = 0.985
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed && !reduceMotion ? scale : 1)
            .opacity(configuration.isPressed ? 0.94 : 1)
            .animation(reduceMotion ? nil : .easeOut(duration: 0.16), value: configuration.isPressed)
    }
}

/// The calm notice shown in place of an error while the server is down for maintenance, in Peek's soft yellow: what is
/// shown stays, and the app asks again by itself, so there is nothing to press.
struct MaintenanceBanner: View {
    let text: String
    var symbol = MaintenanceNotice.unannounced.symbol

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 10) {
            Image(systemName: symbol).font(.subheadline.weight(.semibold)).accessibilityHidden(true)
            Text(text).font(.subheadline).fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 0)
        }
        .foregroundStyle(Brand.ink)
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(Brand.yellowSoft, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("deliveries.maintenance")
    }
}

extension MaintenanceNotice {
    /// A clock for a maintenance; the offline notice's symbol where no answer came.
    var symbol: String { unanswered ? "wifi.exclamationmark" : "clock" }
}

/// The notice the server sets at the top of the parcel list (`AppNotices`), in the maintenance banner's shape: its
/// button under the text, and an × that hides it on this device. Its text is shown as it comes, with no Markdown.
struct AppNoticeBanner: View {
    let text: String
    let buttonTitle: String?
    let closeLabel: String
    let action: () -> Void
    let hide: () -> Void

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 10) {
            Image(systemName: "info.circle").font(.subheadline.weight(.semibold)).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 10) {
                Text(verbatim: text).font(.subheadline).fixedSize(horizontal: false, vertical: true)
                if let buttonTitle {
                    // A capsule on one line; at the largest text sizes its words wrap inside rounded corners.
                    Button(action: action) {
                        Text(buttonTitle)
                            .font(.footnote.weight(.medium))
                            .padding(.horizontal, 14)
                            .padding(.vertical, 8)
                            .frame(minHeight: 34)
                            .background(Brand.paper, in: RoundedRectangle(cornerRadius: 17, style: .continuous))
                            .contentShape(RoundedRectangle(cornerRadius: 17, style: .continuous))
                    }
                    .buttonStyle(.plain)
                    .accessibilityIdentifier("deliveries.appNotice.button")
                }
            }
            Spacer(minLength: 0)
        }
        .foregroundStyle(Brand.ink)
        .padding(.leading, 16)
        // Room for the ×, which sits in the corner.
        .padding(.trailing, 44)
        .padding(.vertical, 12)
        .background(Brand.yellowSoft, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(alignment: .topTrailing) {
            Button(action: hide) {
                Image(systemName: "xmark")
                    .font(.footnote.weight(.semibold))
                    // It keeps to its corner, which the text leaves free.
                    .dynamicTypeSize(...DynamicTypeSize.accessibility1)
                    .foregroundStyle(Brand.ink)
                    .frame(width: 44, height: 44)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(closeLabel)
            .accessibilityIdentifier("deliveries.appNotice.hide")
        }
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("deliveries.appNotice")
    }
}

struct NoticeBanner: View {
    let symbol: String
    let title: String
    let message: String
    var tint: Color = Brand.accent
    var actionTitle: String?
    var action: (() -> Void)?

    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    /// The symbol's circle grows with it.
    @ScaledMetric(relativeTo: .body) private var badge: CGFloat = 28

    var body: some View {
        // At the largest text sizes the symbol stands over the words, which keep the width.
        let layout = dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 8)) : AnyLayout(HStackLayout(alignment: .top, spacing: 12))
        layout {
            Image(systemName: symbol)
                .font(.body.weight(.semibold))
                .foregroundStyle(tint)
                .frame(width: badge, height: badge)
                .background(tint.opacity(0.12), in: Circle())
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 3) {
                Text(title).font(.subheadline.weight(.semibold))
                if !message.isEmpty {
                    Text(message).font(.caption).foregroundStyle(Brand.secondaryText)
                }
                if let actionTitle, let action {
                    Button(actionTitle, action: action)
                        .font(.caption.weight(.semibold))
                        .buttonStyle(.plain)
                        .foregroundStyle(tint)
                        .padding(.top, 3)
                }
            }
            if !dynamicTypeSize.isAccessibilitySize { Spacer(minLength: 0) }
        }
        .frame(maxWidth: dynamicTypeSize.isAccessibilitySize ? .infinity : nil, alignment: .leading)
        .padding(14)
        .background(tint.opacity(0.09), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}

/// A tracking number, a sentence that names some, or an address a reader may type elsewhere. One too long for its line
/// breaks without a hyphen: left to itself, a text puts one inside the number's letters ("DE-MO0000…") or before a dot of
/// the address ("in-.example"), where it reads as part of it. The characters stay the number's own, to copy too, and
/// VoiceOver reads them in the text's own language.
struct NumberText: View {
    private let words: String
    private let numbers: [String]

    init(_ number: String) { self.init(number, naming: [number]) }

    init(_ sentence: String, naming numbers: [String]) {
        words = sentence
        self.numbers = numbers
    }

    #if os(macOS)
    // A Mac puts no hyphen in, and a label beside a text that can be selected crashes there (`readAs`).
    var body: some View { Text(words) }
    #else
    var body: some View {
        var text = AttributedString(words)
        for number in numbers { text.keepWhole(number) }
        return read(Text(text))
    }

    /// The view's label, not the text's own, which would be spoken in the number's "language".
    private func read(_ text: some View) -> some View { text.accessibilityLabel(words) }
    #endif
}

extension View {
    /// `accessibilityLabel` for a view that holds a text one can select. On a Mac the view is then one text to VoiceOver:
    /// with its label beside the selectable text's own, SwiftUI asks the two for their role in turns until the app
    /// crashes, as soon as VoiceOver or a window manager reads the window.
    func readAs(_ words: String) -> some View {
        #if os(macOS)
        accessibilityElement(children: .ignore).accessibilityLabel(words).accessibilityAddTraits(.isStaticText)
        #else
        accessibilityLabel(words)
        #endif
    }
}

extension AttributedString {
    /// Lets no hyphen into `trackingNumber` where this text names it: in no language ("zxx") it is no word to hyphenate.
    mutating func keepWhole(_ trackingNumber: String) {
        guard let range = range(of: trackingNumber) else { return }
        self[range].languageIdentifier = "zxx"
    }
}

/// The longest word of a text, unseen: a layout measures it to tell where the text would break inside a word. A script
/// written without spaces breaks anywhere.
struct LongestWord: View {
    private let words: [String]
    private let style: (Text) -> Text

    init(_ text: String, style: @escaping (Text) -> Text) {
        words = Self.words(text)
        self.style = style
    }

    var body: some View {
        ZStack {
            ForEach(words, id: \.self) { style(Text($0)).fixedSize() }
        }
        .hidden()
        .accessibilityHidden(true)
    }

    /// What a line can't break: the text between spaces, a hyphen ending the part before it, once each.
    static func words(_ text: String) -> [String] {
        var words: [String] = []
        for part in text.split(whereSeparator: \.isWhitespace) {
            if part.unicodeScalars.contains(where: \.properties.isIdeographic) { continue }
            var word = ""
            for character in part {
                word.append(character)
                if character == "-" { words.append(word); word = "" }
            }
            if !word.isEmpty { words.append(word) }
        }
        return Array(Set(words))
    }
}

/// A text that at the largest text sizes gets smaller rather than break in the middle of a word: it takes the reader's
/// size, or else the largest under it at which its longest word has room. A word too long for all of them breaks, at the
/// reader's size.
struct WholeWords: View {
    @Environment(\.dynamicTypeSize) private var size
    private let text: String
    private let style: (Text) -> Text

    init(_ text: String, style: @escaping (Text) -> Text = { $0 }) {
        self.text = text
        self.style = style
    }

    var body: some View {
        if size.isAccessibilitySize {
            ViewThatFits(in: .horizontal) {
                ForEach(DynamicTypeSize.allCases.filter { $0 >= .xLarge && $0 <= size }.reversed(), id: \.self) { fitted in
                    // As wide, for whether it fits, as its longest word alone.
                    ZStack {
                        LongestWord(text, style: style)
                        whole.frame(idealWidth: 0)
                    }
                    .dynamicTypeSize(fitted)
                }
                whole
            }
        } else {
            whole
        }
    }

    private var whole: some View { style(Text(text)).fixedSize(horizontal: false, vertical: true) }
}

/// A toast's symbol, its words, their `LongestWord` and what stands at its end, if anything: in a row, each in its
/// middle. The end goes under the words, which then have the rest of the symbol's line, where the toast `stacks`, as at
/// the largest text sizes, or where the row would break one of the words or take more than `lines` lines for them: a
/// small phone with larger text. The symbol stands there on the words' first line (`byBaseline`) or at their top.
struct ToastLayout: Layout {
    let stacks: Bool
    let spacing: CGFloat
    let byBaseline: Bool
    /// The most lines the words take in a row; nil, as many as they do.
    let lines: Int?

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        arrange(proposal.width, subviews).size
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let frames = arrange(bounds.width, subviews).frames
        for (index, subview) in subviews.enumerated() {
            guard let frame = frames[index] else {
                subview.place(at: bounds.origin, proposal: .unspecified)
                continue
            }
            subview.place(at: CGPoint(x: bounds.minX + frame.minX, y: bounds.minY + frame.minY), proposal: ProposedViewSize(frame.size))
        }
    }

    /// Whether what stands at the end goes under the words, which have `room` beside it: `word` is how wide the longest
    /// one is, `line` how tall one line, `height` how tall they all stand in that room.
    static func goesUnder(word: CGFloat, room: CGFloat, height: CGFloat, line: CGFloat, lines: Int?) -> Bool {
        if word > room + 0.5 { return true }
        guard let lines else { return false }
        return height > (CGFloat(lines) + 0.5) * line
    }

    private func arrange(_ proposed: CGFloat?, _ subviews: Subviews) -> (size: CGSize, frames: [Int: CGRect]) {
        guard subviews.count > 2 else { return (.zero, [:]) }
        let words = subviews[1]
        let end = subviews.count > 3 ? subviews[3] : nil
        let lead = subviews[0].sizeThatFits(.unspecified)
        let whole = words.sizeThatFits(.unspecified)
        let ending = end?.sizeThatFits(.unspecified) ?? .zero
        let start = lead.width + spacing
        let kept = spacing + 4 + (end == nil ? 0 : spacing + ending.width)
        let width = proposed.flatMap { $0.isFinite ? $0 : nil } ?? start + whole.width + kept
        let room = max(0, width - start - kept)
        let beside = words.sizeThatFits(ProposedViewSize(width: room, height: nil))
        let under = stacks || (end != nil && Self.goesUnder(
            word: subviews[2].sizeThatFits(.unspecified).width, room: room, height: beside.height, line: whole.height, lines: lines))
        guard under else {
            // Two lines at the usual text size stand in the toast's least height; more, or larger ones, keep its edges.
            let height = max(lead.height, beside.height + 18, ending.height)
            func middle(_ size: CGSize) -> CGFloat { (height - size.height) / 2 }
            var frames = [0: CGRect(origin: CGPoint(x: 0, y: middle(lead)), size: lead),
                          1: CGRect(origin: CGPoint(x: start, y: middle(beside)), size: beside)]
            if end != nil { frames[3] = CGRect(origin: CGPoint(x: width - ending.width, y: middle(ending)), size: ending) }
            return (CGSize(width: width, height: height), frames)
        }
        let across = ProposedViewSize(width: max(0, width - start), height: nil)
        let text = words.sizeThatFits(across)
        let leadLine = byBaseline ? subviews[0].dimensions(in: .unspecified)[.firstTextBaseline] : 0
        let textLine = byBaseline ? words.dimensions(in: across)[.firstTextBaseline] : 0
        let edge: CGFloat = 12
        let leadTop = edge + max(leadLine, textLine) - leadLine, textTop = edge + max(leadLine, textLine) - textLine
        var bottom = max(leadTop + lead.height, textTop + text.height)
        var frames = [0: CGRect(origin: CGPoint(x: 0, y: leadTop), size: lead), 1: CGRect(origin: CGPoint(x: start, y: textTop), size: text)]
        if let end {
            let size = end.sizeThatFits(ProposedViewSize(width: width, height: nil))
            frames[3] = CGRect(origin: CGPoint(x: 0, y: bottom + 10), size: size)
            bottom += 10 + size.height
        }
        return (CGSize(width: width, height: bottom + edge), frames)
    }
}

struct InlineToast: View {
    /// One of the answers a toast that asks offers.
    struct Answer {
        let title: String
        let action: () -> Void
    }

    let text: String
    let button: String?
    let symbol: String
    let tint: Color
    let action: (() -> Void)?
    /// How many lines the words take at most beside the symbol; nil, as many as they need.
    let lines: Int?
    /// A question's answers, side by side where the one button stands.
    let answers: [Answer]
    /// Who asks the question, where the symbol stands.
    private let asker: AnyView?

    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    init(
        text: String,
        button: String?,
        symbol: String = "checkmark.circle.fill",
        tint: Color = .green,
        lines: Int? = 2,
        action: (() -> Void)?
    ) {
        self.text = text
        self.button = button
        self.symbol = symbol
        self.tint = tint
        self.lines = lines
        self.action = action
        answers = []
        asker = nil
    }

    /// A toast that asks: each answer is a button of its own, and `asker` stands before the words.
    init(text: String, answers: [Answer], @ViewBuilder asker: () -> some View) {
        self.text = text
        button = nil
        symbol = ""
        tint = .primary
        action = nil
        lines = 3
        self.answers = answers
        self.asker = AnyView(asker())
    }

    var body: some View {
        content
            .padding(.leading, asker == nil ? 17 : 11)
            .padding(.trailing, answers.isEmpty ? 17 : 9)
            .frame(minHeight: 54)
            .foregroundStyle(.primary)
            .glassSurface(in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .shadow(color: .black.opacity(0.13), radius: 8, y: 4)
            // One button is the toast's own action; two are reached one by one.
            .accessibilityElement(children: answers.isEmpty ? .combine : .contain)
    }

    /// At the largest text sizes the words take every line they need. A question is never cut: its answers go under it
    /// where `lines` lines beside them aren't enough.
    private var content: some View {
        let large = dynamicTypeSize.isAccessibilitySize
        let font = Font.subheadline.weight(.medium)
        return ToastLayout(stacks: large, spacing: asker == nil ? 14 : 10, byBaseline: asker == nil, lines: asker == nil ? nil : lines) {
            ZStack { if let asker { asker } else { Image(systemName: symbol).foregroundStyle(tint).accessibilityHidden(true) } }
            Text(text).font(font).lineLimit(large || asker != nil ? nil : lines)
            LongestWord(text) { $0.font(font) }
            if let button, let action {
                Button(button, action: action)
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(tint)
            }
            if !answers.isEmpty {
                HStack(spacing: 6) { answerButtons }
            }
        }
    }

    private var answerButtons: some View {
        ForEach(Array(answers.enumerated()), id: \.offset) { _, answer in
            Button(action: answer.action) {
                Text(answer.title)
                    .font(.subheadline.weight(.semibold))
                    .padding(.horizontal, 14)
                    .frame(minHeight: 36)
                    .background(Brand.ink.opacity(0.08), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                    .frame(minHeight: 44)
                    .contentShape(Rectangle())
            }
            .buttonStyle(TactileButtonStyle(scale: 0.96))
        }
    }
}
