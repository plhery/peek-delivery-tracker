#if os(iOS)
import SwiftUI
import UIKit

/// The Passport tab's dot, as on the web and Android (FABLE.md 2.6): the orange ink, 7 across in a 1.5 ring of the paper,
/// by the symbol's top corner on a tab bar with symbols and just after the word on the iPad's bar of words. It pops in
/// 750 ms after it shows (0 to 1.25 in 190 ms, then 1 in 130) and fades out over 150 ms as it goes; under Reduce Motion
/// it fades in over 150 ms.
///
/// SwiftUI's tab view has no room for it, so it stands in UIKit's bar, by the tab's own symbol or label, and moves and
/// hides with the bar. `placed` says whether the bar could be read; where it cannot, the tab keeps the system's dot.
struct PassportTabDot: UIViewRepresentable {
    /// The Passport tab's title, which finds its item in the bar.
    let title: String
    let shows: Bool
    let reduceMotion: Bool
    @Binding var placed: Bool

    func makeUIView(context: Context) -> Anchor { Anchor() }

    func updateUIView(_ anchor: Anchor, context: Context) {
        let placed = $placed
        anchor.configure(title: title, shows: shows, reduceMotion: reduceMotion) { found in
            // Told after the update, never during it.
            DispatchQueue.main.async { if placed.wrappedValue != found { placed.wrappedValue = found } }
        }
    }

    /// An empty view behind the tab view that keeps the dot on the bar: it looks again when SwiftUI updates it, when it
    /// joins a window, and when the window's size or the text size changes, then once more after the bar has laid out.
    final class Anchor: UIView {
        private var title = ""
        private var shows = false
        private var reduceMotion = false
        private var report: (Bool) -> Void = { _ in }
        private var reported: Bool?
        private weak var dot: PassportTabDotView?
        /// The dot has popped in since it last went: one on a bar drawn anew takes its place without popping again.
        private var popped = false

        override init(frame: CGRect) {
            super.init(frame: frame)
            isUserInteractionEnabled = false
            accessibilityElementsHidden = true
            registerForTraitChanges([UITraitPreferredContentSizeCategory.self, UITraitLayoutDirection.self,
                                     UITraitHorizontalSizeClass.self]) { (anchor: Anchor, _: UITraitCollection) in anchor.refreshSoon() }
        }

        required init?(coder: NSCoder) { nil }

        func configure(title: String, shows: Bool, reduceMotion: Bool, report: @escaping (Bool) -> Void) {
            (self.title, self.shows, self.reduceMotion, self.report) = (title, shows, reduceMotion, report)
            refresh()
        }

        override func didMoveToWindow() {
            super.didMoveToWindow()
            refresh()
        }

        override func layoutSubviews() {
            super.layoutSubviews()
            refresh()
            refreshSoon()
        }

        /// After the layout under way, which may move the bar's items after this view's.
        private func refreshSoon() {
            DispatchQueue.main.async { [weak self] in self?.refresh() }
        }

        private func refresh() {
            // Nothing to read until the tab view has its bar.
            guard let window, let bars = PassportTabDotPlacement.bars(in: window) else { return }
            let target = PassportTabDotPlacement.target(in: bars, title: title)
            if reported != (target != nil) {
                reported = target != nil
                report(target != nil)
            }
            guard shows, let target else {
                dot?.leave()
                dot = nil
                if !shows { popped = false }
                return
            }
            if let dot, dot.superview === target.view {
                dot.place(target)
                if target.view.subviews.last !== dot { target.view.bringSubviewToFront(dot) }
                return
            }
            dot?.removeFromSuperview()
            let new = PassportTabDotView()
            target.view.addSubview(new)
            new.place(target)
            if !popped { new.pop(reduceMotion: reduceMotion) }
            popped = true
            dot = new
        }
    }
}

/// Where the Passport tab's dot stands in UIKit's bar.
enum PassportTabDotPlacement {
    /// The dot's 10 across, ring and all.
    static let size: CGFloat = 10

    /// The view the dot stands on, its frame there and how it follows that view's size.
    struct Target {
        let view: UIView
        let frame: CGRect
        let mask: UIView.AutoresizingMask
    }

    /// The tab bars a tab view in `window` draws: what its controller's view holds beside the chosen tab's screen,
    /// whose own titles must not be taken for a tab's. Nil until a tab view is there.
    static func bars(in window: UIWindow) -> [UIView]? {
        var controllers = [window.rootViewController].compactMap { $0 }
        var tabs: UITabBarController?
        while tabs == nil, !controllers.isEmpty {
            let controller = controllers.removeFirst()
            tabs = controller as? UITabBarController
            controllers += controller.children + [controller.presentedViewController].compactMap { $0 }
        }
        guard let tabs else { return nil }
        let screen = tabs.selectedViewController?.viewIfLoaded
        return tabs.view.subviews.filter { bar in screen.map { !$0.isDescendant(of: bar) } ?? true }
    }

    /// The tab whose label reads `title`: by its symbol's top corner on the label's side where the item has one, else
    /// just after the label's words, by their top. Nil where no label reads it.
    ///
    /// The bars draw their items through their glass, which turns whatever the items hold the colour of their symbols,
    /// so the dot stands beside them, as the system's badge does: the iPad's bar of words holds them in a glass view, and
    /// the dot stands in what holds that view; the iPhone's draws them twice, the copy under its lens first, and the dot
    /// stands in the view that holds both, by the copy drawn last.
    static func target(in bars: [UIView], title: String) -> Target? {
        let copies = bars.flatMap(labels).filter { $0.text == title && !$0.isHidden }
        guard let label = copies.last else { return nil }
        var stand: UIView = label
        var offset = CGPoint(x: size / 2 + 1.5, y: 4)
        var item = label.superview
        for _ in 0..<2 {
            if let symbol = item?.subviews.first(where: { $0 is UIImageView && !$0.isHidden }) {
                (stand, offset) = (symbol, CGPoint(x: 1.5, y: 2.5))
                break
            }
            item = item?.superview
        }
        // Up from the label to its bar, no further.
        let holders = Array(sequence(first: label as UIView) { view in bars.contains { $0 === view } ? nil : view.superview })
        var host = stand
        if let glass = holders.last(where: { $0 is UIVisualEffectView }), let holder = glass.superview {
            host = holder
        } else if copies.count > 1 {
            guard let both = holders.first(where: { holder in copies.allSatisfy { $0.isDescendant(of: holder) } }) else { return nil }
            host = both
        }
        return target(on: stand, by: offset, in: host)
    }

    /// The dot centred `offset` past `view`'s top trailing corner, in `host`. On `view` itself it keeps that corner as
    /// `view` changes size.
    static func target(on view: UIView, by offset: CGPoint, in host: UIView? = nil) -> Target {
        let host = host ?? view
        let leftToRight = view.effectiveUserInterfaceLayoutDirection == .leftToRight
        let x = leftToRight ? view.bounds.maxX + offset.x : view.bounds.minX - offset.x
        let centre = view.convert(CGPoint(x: x, y: view.bounds.minY + offset.y), to: host)
        let frame = CGRect(x: centre.x - size / 2, y: centre.y - size / 2, width: size, height: size)
        let mask: UIView.AutoresizingMask = host === view ? [leftToRight ? .flexibleLeftMargin : .flexibleRightMargin, .flexibleBottomMargin] : []
        return Target(view: host, frame: frame, mask: mask)
    }

    private static func labels(in view: UIView) -> [UILabel] {
        ([view as? UILabel].compactMap { $0 }) + view.subviews.flatMap(labels)
    }
}

/// The dot itself: the orange ink in a ring of the paper, which follow light and dark.
final class PassportTabDotView: UIView {
    private let ink = CALayer()

    init() {
        super.init(frame: CGRect(x: 0, y: 0, width: PassportTabDotPlacement.size, height: PassportTabDotPlacement.size))
        isUserInteractionEnabled = false
        isAccessibilityElement = false
        layer.cornerRadius = PassportTabDotPlacement.size / 2
        ink.frame = bounds.insetBy(dx: 1.5, dy: 1.5)
        ink.cornerRadius = ink.frame.width / 2
        layer.addSublayer(ink)
        paint()
        registerForTraitChanges([UITraitUserInterfaceStyle.self]) { (dot: PassportTabDotView, _: UITraitCollection) in dot.paint() }
    }

    required init?(coder: NSCoder) { nil }

    func place(_ target: PassportTabDotPlacement.Target) {
        frame = target.frame
        autoresizingMask = target.mask
    }

    /// 750 ms after it shows: from nothing to 1.25 in 190 ms on `move`, then to 1 in 130 ms on `settle`, while it fades
    /// in over the first 120 ms. Under Reduce Motion, a 150 ms fade and no more.
    func pop(reduceMotion: Bool) {
        let now = layer.convertTime(CACurrentMediaTime(), from: nil)
        if reduceMotion {
            let fade = CABasicAnimation(keyPath: "opacity")
            (fade.fromValue, fade.toValue, fade.duration) = (0, 1, 0.15)
            layer.add(fade, forKey: "pop")
            return
        }
        let scale = CAKeyframeAnimation(keyPath: "transform.scale")
        scale.values = [0, 1.25, 1]
        scale.keyTimes = [0, NSNumber(value: 190.0 / 320), 1]
        scale.timingFunctions = [PassportMotion.move, PassportMotion.settle].map {
            CAMediaTimingFunction(controlPoints: Float($0.x1), Float($0.y1), Float($0.x2), Float($0.y2))
        }
        let fade = CAKeyframeAnimation(keyPath: "opacity")
        fade.values = [0, 1, 1]
        fade.keyTimes = [0, NSNumber(value: 120.0 / 320), 1]
        let pop = CAAnimationGroup()
        pop.animations = [scale, fade]
        (pop.beginTime, pop.duration, pop.fillMode) = (now + 0.75, 0.32, .backwards)
        layer.add(pop, forKey: "pop")
    }

    /// Fades out over 150 ms, then leaves the bar.
    func leave() {
        UIView.animate(withDuration: 0.15, delay: 0, options: [.curveLinear, .beginFromCurrentState]) {
            self.alpha = 0
        } completion: { _ in
            self.removeFromSuperview()
        }
    }

    private func paint() {
        layer.backgroundColor = UIColor(Brand.paper).resolvedColor(with: traitCollection).cgColor
        ink.backgroundColor = UIColor(Brand.warning).resolvedColor(with: traitCollection).cgColor
    }
}
#endif
