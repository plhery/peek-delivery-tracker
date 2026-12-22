import SwiftUI
#if os(iOS)
import UIKit
#endif

struct FriendsView: View {
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var parcels: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var invitation: FriendInvitationStore
    @EnvironmentObject private var activity: FriendsActivityStore
    /// The reader's own passport, which a friend's page puts theirs beside.
    @EnvironmentObject private var news: PassportNews
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    /// The intro's title keeps its size until the largest text sizes, then grows with them.
    @ScaledMetric(relativeTo: .title) private var titleSize: CGFloat = 26
    /// Whether its tab is the one chosen: leaving it closes what it opened over it.
    var isSelected = true
    @StateObject private var model = FriendsStore()
    @State private var showingAccount = false
    @State private var visible = false
    @State private var panel: FriendsPanel?
    /// The demo's invitation asks to sign in over itself; the demo stays underneath.
    @State private var unlock: UnlockReason?
    /// A friend's page opens out of their card and goes back into it, as a parcel's does.
    @State private var openFriend: UUID?
    @Namespace private var friendTransition
    @State private var noticeKey: String?
    @State private var arrivingID: UUID?
    @State private var cardLanded = false
    @State private var presented: UUID?
    @State private var checkedPresentation: UUID?
    private var focusReady: Bool { active && model.snapshot?.friends.contains(where: { $0.id == activity.focusID }) == true }
    private var active: Bool { visible && scenePhase == .active }
    private func text(_ key: String) -> String { localizer.text(key) }

    var body: some View {
        NavigationStack {
            ScrollViewReader { scroll in
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    if let error = model.errorKey, panel == nil { errorView(error) }
                    if let noticeKey {
                        Label(text(noticeKey), systemImage: "checkmark.circle")
                            .font(.subheadline).foregroundStyle(ExperimentalPalette.delivered)
                    }
                    if let data = model.snapshot {
                        if let friendID = activity.focusID, checkedPresentation == activity.presentationID, !data.friends.contains(where: { $0.id == friendID }) {
                            Text(text("friends.friendUnavailable")).font(.footnote).foregroundStyle(Brand.secondaryText)
                        }
                        if data.profile != nil { circle(data) }
                        else {
                            VStack(spacing: 22) {
                                FriendsSample().padding(.bottom, 4)
                                Text(text("friends.title")).font(.system(size: dynamicTypeSize.isAccessibilitySize ? titleSize : 26, weight: .semibold))
                                Text(text("friends.introSideBySide")).font(.subheadline).foregroundStyle(Brand.secondaryText).multilineTextAlignment(.center)
                                Button { panel = .create } label: { Text(text("friends.join")).frame(maxWidth: .infinity, minHeight: 46) }
                                    .buttonStyle(.borderedProminent).tint(Brand.accent).foregroundStyle(Brand.onAccent)
                            }.padding(.vertical, 70).frame(maxWidth: .infinity)
                        }

                    } else if model.errorKey != nil {
                        Button(text("common.retry")) { Task { await model.load(parcels: parcels.parcels) } }.buttonStyle(.bordered)
                    } else { ProgressView().frame(maxWidth: .infinity, minHeight: 260) }
                }
                .padding(20).frame(maxWidth: 680).frame(maxWidth: .infinity)
            }
            .scrollIndicators(.hidden).background(Brand.background)
            .safeAreaInset(edge: .top, spacing: 0) { DemoModeBar() }
            .navigationTitle(text("friends.title")).navigationBarTitleDisplayMode(.inline)
            .toolbar { AccountToolbarItem { showingAccount = true } }
            .refreshable { await model.load(parcels: parcels.parcels) }
            .navigationDestination(item: $openFriend) { friendPage($0) }
            .task(id: focusReady ? activity.presentationID.uuidString : "waiting") {
                guard focusReady, presented != activity.presentationID, let friendID = activity.focusID else { return }
                arrivingID = friendID; cardLanded = false
                activity.consumeArrival()
                guard model.snapshot?.friends.contains(where: { $0.id == friendID }) == true, !Task.isCancelled else { return }
                do {
                    try await Task.sleep(for: .milliseconds(60))
                    scroll.scrollTo(friendID, anchor: .center)
                    try await Task.sleep(for: .milliseconds(60))
                    presented = activity.presentationID
                    cardLanded = true
                    await activity.acknowledge(friendID, session: session)
                    activity.consumeFocus(friendID)
                } catch { }
            }
            }
        }
        .onAppear {
            visible = true; model.configure(session: session)
            if let seed = activity.arrivalSnapshot { model.seed(seed) }
        }
        .onDisappear { visible = false; panel = nil; openFriend = nil; noticeKey = nil; arrivingID = nil; model.clear() }
        .onChange(of: isSelected) { _, selected in if !selected { showingAccount = false; panel = nil; unlock = nil } }
        // Signed in over the demo (`UnlockSheet`): the account's friends, not the demo's. The activity's new presentation
        // reads them.
        .onChange(of: session.user?.id) { _, _ in
            panel = nil; openFriend = nil; noticeKey = nil; arrivingID = nil
            model.clear()
            model.configure(session: session)
        }
        .task(id: active ? activity.presentationID.uuidString : "hidden") {
            guard active else { panel = nil; openFriend = nil; model.clear(); return }
            while !Task.isCancelled {
                await model.load(parcels: parcels.parcels)
                guard !Task.isCancelled else { return }
                checkedPresentation = activity.presentationID
                do { try await Task.sleep(for: .seconds(60)) } catch { return }
            }
        }
        .onChange(of: model.snapshot) { _, data in
            if let openFriend, data?.friends.contains(where: { $0.id == openFriend }) != true { self.openFriend = nil }
        }
        .onChange(of: model.working) { _, working in if working { noticeKey = nil } }
        .sheet(isPresented: $showingAccount) { AccountView().formOnPad() }
        .sheet(item: $panel) { value in
            NavigationStack {
                ScrollView {
                    VStack(alignment: .leading, spacing: 20) {
                        if let error = model.errorKey { errorView(error) }
                        sheetContent(value)
                    }.padding(24)
                }
                .sheetGround()
                .navigationTitle(value.title(localizer)).navigationBarTitleDisplayMode(.inline)
                .toolbar { ToolbarItem(placement: .confirmationAction) { Button(text("common.close")) { panel = nil; model.errorKey = nil }.disabled(model.working) } }
            }
            .formOnPad(phoneDetents: dynamicTypeSize.isAccessibilitySize ? [.large] : value.detents)
            .presentationDragIndicator(.visible).interactiveDismissDisabled(model.working)
            .unlockSheet($unlock)
        }
    }

    @ViewBuilder private func circle(_ data: FriendsSnapshot) -> some View {
        let featured = data.friends.first { $0.id == (arrivingID ?? activity.focusID) }
        let remaining = data.friends.filter { $0.id != featured?.id }
        if let profile = data.profile {
            Button { panel = .profile } label: {
                VStack(alignment: .leading, spacing: 0) {
                    HStack(spacing: 12) {
                        FriendAvatarView(name: profile.nickname, tint: ExperimentalPalette.transit, surface: ExperimentalPalette.transitSurface).frame(width: 31, height: 38)
                        VStack(alignment: .leading, spacing: 3) {
                            Text(text("friends.yourSharing")).font(.subheadline.weight(.medium)).foregroundStyle(Brand.ink)
                            DottedLine(parts: [text(profile.shareStats ? "friends.shareStats" : "friends.privateStats")]
                                       + (profile.shareStats && profile.shareCountries == true ? [text("friends.shareCountries")] : [])
                                       + (profile.shareArrival ? [text("friends.shareArrival")] : [])).font(.caption2).foregroundStyle(Brand.secondaryText)
                        }
                        Spacer(minLength: 6)
                        Image(systemName: "slider.horizontal.3").font(.footnote).foregroundStyle(Brand.secondaryText)
                    }.padding(.bottom, 18)
                    Divider()
                }.frame(maxWidth: .infinity, alignment: .leading)
            }.buttonStyle(.plain).accessibilityLabel(text("friends.settings"))
                // Voice Control answers to the row's title as well as to its name.
                .accessibilityInputLabels([text("friends.yourSharing"), text("friends.settings")])
        }
        if data.friends.isEmpty {
            VStack(spacing: 24) {
                FriendsPostagePair()
                Text(text("friends.emptyTitle")).font(.title3.weight(.semibold))
                Button { noticeKey = nil; panel = .invite } label: { Label(text("friends.invite"), systemImage: "plus").frame(maxWidth: .infinity, minHeight: 46) }
                    .buttonStyle(.borderedProminent).tint(Brand.accent).foregroundStyle(Brand.onAccent)
            }.padding(.vertical, 45).frame(maxWidth: .infinity)
        } else {
            // At the largest text sizes the button goes under the title, across the column.
            let header = dynamicTypeSize.isAccessibilitySize
                ? AnyLayout(VStackLayout(alignment: .leading, spacing: 12))
                : AnyLayout(HStackLayout(alignment: .center))
            header {
                HStack(alignment: .firstTextBaseline, spacing: 4) { Text(text("friends.circle")).font(.subheadline.weight(.semibold)); Text(data.friends.count.formatted()).font(.caption2).foregroundStyle(Brand.secondaryText) }
                if !dynamicTypeSize.isAccessibilitySize { Spacer(minLength: 8) }
                Button { noticeKey = nil; panel = .invite } label: { Label(text("friends.invite"), systemImage: "plus").font(.caption.weight(.medium)).padding(.horizontal, 10).frame(maxWidth: dynamicTypeSize.isAccessibilitySize ? .infinity : nil, minHeight: 36) }
                    .buttonStyle(.plain).foregroundStyle(Brand.onAccent).background(Brand.accent, in: RoundedRectangle(cornerRadius: 11))
            }
            VStack(spacing: 9) {
                if let featured { friendButton(featured) }
                ForEach(remaining) { friendButton($0) }
            }
        }
    }

    private func friendButton(_ friend: FriendCard) -> some View {
        Button { DeliveryAnalytics.shared.action("friend-open"); openFriend = friend.id } label: { FriendCardView(friend: friend).matchedTransitionSource(id: friend.id, in: friendTransition) }
            .buttonStyle(TactileButtonStyle(scale: 0.98)).id(friend.id)
            .modifier(FriendLanding(away: friend.id == (arrivingID ?? activity.focusID) && !cardLanded, reduceMotion: reduceMotion))
    }

    @ViewBuilder private func sheetContent(_ value: FriendsPanel) -> some View {
        switch value {
        case .profile, .create:
            FriendsProfileForm(profile: value.id == "create" ? nil : model.snapshot?.profile, busy: model.working) { profile in
                Task { if await model.act(.saveProfile(profile), parcels: parcels.parcels) != nil { panel = nil } }
            }
        case .invite:
            if session.isDemo {
                FriendsInvitationParcel(nickname: model.snapshot?.profile?.nickname ?? text("friends.you"))
                Text(text("friends.demoInvites")).font(.subheadline).foregroundStyle(Brand.secondaryText)
                Button { unlock = .friends } label: { Text(text("welcome.signInInstead")).frame(maxWidth: .infinity, minHeight: 46) }
                    .buttonStyle(.borderedProminent).tint(Brand.accent).foregroundStyle(Brand.onAccent).accessibilityIdentifier("friends.demoSignIn")
            } else {
                FriendsInvitationView(nickname: model.snapshot?.profile?.nickname ?? text("friends.you"), busy: model.working, act: { await model.act($0, parcels: parcels.parcels) }, completed: { panel = nil })
            }
        }
    }

    private func friendPage(_ id: UUID) -> some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                if let error = model.errorKey { errorView(error) }
                if let friend = model.snapshot?.friends.first(where: { $0.id == id }) {
                    FriendDetailView(friend: friend, book: news.book, busy: model.working) {
                        Task { if await model.act(FriendsActionRequest(action: .removeFriend, friendID: friend.id), parcels: parcels.parcels) != nil { openFriend = nil } }
                    }
                }
            }.padding(24).frame(maxWidth: 680).frame(maxWidth: .infinity)
        }
        .scrollIndicators(.hidden).background(Brand.background)
        .safeAreaInset(edge: .top, spacing: 0) { DemoModeBar() }
        .navigationTitle(text("passport.title")).navigationBarTitleDisplayMode(.inline)
        .navigationTransition(.zoom(sourceID: id, in: friendTransition))
        .toolbar(.hidden, for: .tabBar)
        .navigationBarBackButtonHidden(model.working)
    }
    private func errorView(_ key: String) -> some View { Text(text(key)).font(.subheadline).foregroundStyle(ExperimentalPalette.pickup).padding(14).frame(maxWidth: .infinity, alignment: .leading).background(ExperimentalPalette.pickupSurface, in: RoundedRectangle(cornerRadius: 16)) }
}

private enum FriendsPanel: Identifiable {
    case profile, create, invite
    var id: String { switch self { case .profile: "profile"; case .create: "create"; case .invite: "invite" } }
    var detents: Set<PresentationDetent> { if case .invite = self { [.height(590), .large] } else { [.large] } }
    @MainActor func title(_ localizer: Localizer) -> String {
        switch self { case .profile: localizer.text("friends.settings"); case .create: localizer.text("friends.join"); case .invite: localizer.text("friends.inviteTitle") }
    }
}

struct FriendAvatarView: View {
    let name: String
    var tint = ExperimentalPalette.lilac
    var surface = ExperimentalPalette.lilacSurface
    var body: some View {
        GeometryReader { geometry in
            Text(String(name.prefix(1))).font(.system(size: geometry.size.width * 0.47, weight: .medium))
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(surface.mix(with: tint, by: 0.19), in: DieCutStampShape())
                .overlay(Rectangle().stroke(tint.opacity(0.34), lineWidth: 0.7).padding(5))
                .foregroundStyle(tint).rotationEffect(.degrees(-4))
        }.accessibilityHidden(true)
    }
}

private extension FriendCard {
    /// A friend keeps one colour, on their card and on their page.
    var tone: (tint: Color, surface: Color) {
        let index = Int(id.uuid.0) % 4
        return ([ExperimentalPalette.transit, ExperimentalPalette.lilac, ExperimentalPalette.pickup, ExperimentalPalette.delivered][index],
                [ExperimentalPalette.transitSurface, ExperimentalPalette.lilacSurface, ExperimentalPalette.pickupSurface, ExperimentalPalette.deliveredSurface][index])
    }
}

private struct FriendCardView: View {
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    let friend: FriendCard
    private var tint: Color { friend.tone.tint }
    private var surface: Color { friend.tone.surface }
    var body: some View {
        HStack(spacing: 12) {
            FriendAvatarView(name: friend.nickname, tint: tint, surface: surface).frame(width: 39, height: 48)
            VStack(alignment: .leading, spacing: 4) {
                Text(friend.nickname).font(.system(.title3, weight: .semibold)).foregroundStyle(Brand.ink)
                Text(friend.stats.map { localizer.text("friends.stampCount", ["count": $0.stamps.count]) } ?? localizer.text("friends.privateStats")).font(.caption2).foregroundStyle(tint)
                // At the largest text sizes the words take the line alone: the small dot would read as a stray "·".
                if friend.arrivedThisWeek == true { HStack(spacing: 5) { if !dynamicTypeSize.isAccessibilitySize { Circle().fill(tint).frame(width: 4, height: 4) }; Text(localizer.text("friends.arrived")).font(.caption2).foregroundStyle(tint) }.padding(.top, 1) }
            }
            Spacer(minLength: 0)
        }.padding(.horizontal, 16).padding(.vertical, 14).frame(maxWidth: .infinity, minHeight: 80, alignment: .leading)
            .background(surface, in: RoundedRectangle(cornerRadius: 18))
    }
}

struct FriendPostcardView: View {
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    let nickname: String
    var arrivedThisWeek: Bool? = nil
    var tint: Color = ExperimentalPalette.lilac
    var surface: Color = ExperimentalPalette.lilacSurface
    var body: some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 12) {
                Text(nickname).font(.system(size: 28, weight: .semibold)).tracking(-1)
                if arrivedThisWeek == true { HStack(spacing: 5) { if !dynamicTypeSize.isAccessibilitySize { Circle().fill(tint).frame(width: 4, height: 4) }; Text(localizer.text("friends.arrived")).font(.caption).foregroundStyle(tint) } }
            }
            Spacer(minLength: 0)
            FriendAvatarView(name: nickname, tint: tint, surface: surface).frame(width: 61, height: 74)
        }.padding(22).frame(maxWidth: .infinity, minHeight: 135, alignment: .leading).background(surface, in: RoundedRectangle(cornerRadius: 21))
    }
}

struct FriendSharingPreviewView: View {
    @EnvironmentObject private var localizer: Localizer
    let friend: FriendCard
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack { Text(friend.nickname).font(.headline).foregroundStyle(Brand.ink); Spacer(minLength: 8); FriendAvatarView(name: friend.nickname, tint: ExperimentalPalette.transit, surface: ExperimentalPalette.transitSurface).frame(width: 33, height: 41) }
            DottedLine(parts: summary).font(.caption2).frame(minHeight: 36, alignment: .topLeading).fixedSize(horizontal: false, vertical: true)
            Text(localizer.text(friend.arrivedThisWeek == true ? "friends.arrived" : "friends.noArrival")).font(.caption2).frame(minHeight: 18).opacity(friend.arrivedThisWeek == nil ? 0 : 1).accessibilityHidden(friend.arrivedThisWeek == nil)
        }.foregroundStyle(ExperimentalPalette.transit).padding(16).frame(maxWidth: .infinity, alignment: .leading).background(ExperimentalPalette.transitSurface, in: RoundedRectangle(cornerRadius: 17))
    }
    private var summary: [String] {
        guard let stats = friend.stats else { return [localizer.text("friends.privateStats")] }
        let days = stats.averageDays.map { localizer.text($0 == 1 ? "friends.day" : "friends.days", ["count": $0]) } ?? "—"
        let delivered = localizer.text("passport.delivered", ["count": stats.deliveredCount]).lowercased(with: localizer.language.locale)
        return ["\(stats.deliveredCount) \(delivered)", days, localizer.text("friends.stampCount", ["count": stats.stamps.count])]
            + (stats.countries.map { [localizer.text("friends.countryCount", ["count": $0.count])] } ?? [])
    }
}

/// Words parted by "·" on one line. The dot keeps to the word before it, so a line never starts with it; at the
/// largest text sizes, where the line would break, each part takes a line of its own and the dot goes.
private struct DottedLine: View {
    let parts: [String]
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        if dynamicTypeSize.isAccessibilitySize, parts.count > 1 {
            VStack(alignment: .leading, spacing: 2) {
                ForEach(Array(parts.enumerated()), id: \.offset) { Text($0.element).fixedSize(horizontal: false, vertical: true) }
            }
            .accessibilityElement(children: .combine)
        } else {
            Text(parts.joined(separator: "\u{00A0}· "))
        }
    }
}

struct FriendsProfileForm: View {
    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var parcels: ParcelStore
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.scenePhase) private var scenePhase
    let profile: FriendProfile?
    let busy: Bool
    let submitKey: String?
    let save: (FriendProfile) -> Void
    @State private var name: String
    @State private var sharing: FriendsSharing
    @State private var magicTrigger = 0
    @State private var settledName: String?
    @FocusState private var nameFocused: Bool
    init(profile: FriendProfile?, busy: Bool, submitKey: String? = nil, save: @escaping (FriendProfile) -> Void) {
        self.profile = profile; self.busy = busy; self.submitKey = submitKey; self.save = save
        _name = State(initialValue: profile?.nickname ?? "")
        _sharing = State(initialValue: FriendsSharing(profile))
    }
    private var value: FriendProfile { sharing.profile(nickname: name.trimmingCharacters(in: .whitespacesAndNewlines)) }
    private var invitesAttention: Bool { profile == nil && !busy && !reduceMotion && scenePhase == .active }
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 8) {
                Text(localizer.text("friends.nickname")).font(.subheadline.weight(.semibold))
                TextField(placeholder: localizer.text("friends.nicknamePlaceholder"), text: $name).textContentType(.nickname).padding(14).background(Brand.raised, in: RoundedRectangle(cornerRadius: 14))
                    .drawnField()
                    .focused($nameFocused).submitLabel(.done).onSubmit { nameFocused = false }
                    .onChange(of: name) { _, next in
                        settledName = nil
                        if next.unicodeScalars.count > 24 { name = String(String.UnicodeScalarView(next.unicodeScalars.prefix(24))) }
                    }
            }
            VStack(alignment: .leading, spacing: 8) {
                Text(localizer.text("friends.preview")).font(.subheadline).foregroundStyle(Brand.secondaryText)
                FriendSharingPreviewView(friend: FriendsStore.ownCard(parcels: parcels.parcels, profile: sharing.profile(nickname: value.nickname.isEmpty ? localizer.text("friends.you") : value.nickname)))
            }
            VStack(spacing: 0) {
                Divider()
                toggle("friends.shareStats", detail: "friends.sharedStatsSummary", value: $sharing.stats)
                Divider()
                // Countries ride on Stats & stamps: the switch sits under it, and rests while it is off.
                toggle("friends.shareCountries", detail: "friends.sharedCountriesSummary",
                       value: Binding(get: { sharing.sharesCountries }, set: { sharing.countries = $0 }), resting: sharing.countriesRest)
                    .padding(.leading, 14)
                Divider()
                toggle("friends.shareArrival", detail: "friends.shareArrivalDetail", value: $sharing.arrival, showsDetail: false)
                Divider()
            }

            Label(localizer.text("friends.privacy"), systemImage: "lock").font(.caption).foregroundStyle(Brand.secondaryText).fixedSize(horizontal: false, vertical: true)
            Button { save(value) } label: { Text(localizer.text(submitKey ?? (profile == nil ? "friends.join" : "friends.save"))).frame(maxWidth: .infinity, minHeight: 46) }
                .buttonStyle(.borderedProminent).tint(Brand.accent).foregroundStyle(Brand.onAccent).disabled(busy || value.nickname.isEmpty)
        }.disabled(busy)
            .sensoryFeedback(.impact(weight: .light, intensity: 0.5), trigger: magicTrigger)
            .onChange(of: sharing) { _, _ in magicTrigger += 1 }
            .task(id: name) {
                guard profile == nil, !value.nickname.isEmpty else { return }
                do { try await Task.sleep(for: .milliseconds(900)) } catch { return }
                guard !Task.isCancelled else { return }
                settledName = value.nickname
            }
    }
    /// A sharing switch with its title, and its detail under it unless `showsDetail` is off; a `resting` one is off, dimmed
    /// and can't change.
    private func toggle(_ title: String, detail: String, value: Binding<Bool>, showsDetail: Bool = true, resting: Bool = false) -> some View {
        Toggle(isOn: value) {
            VStack(alignment: .leading, spacing: 3) {
                Text(localizer.text(title)).font(.footnote.weight(.medium)).foregroundStyle(resting ? Brand.secondaryText : Brand.ink)
                if showsDetail { Text(localizer.text(detail)).font(.caption2).foregroundStyle(Brand.secondaryText) }
            }
        }.rowToggle().toggleStyle(.switch).tint(ExperimentalPalette.delivered).padding(.vertical, 10).accessibilityHint(localizer.text(detail))
            .disabled(resting)
    }
}

/// The profile form's three choices. Countries ride on Stats & stamps: while those are off, the Countries switch shows
/// off and rests, and keeps its own choice for when they are back on. A new profile shares its countries; one saved
/// before the switch, which has no value for it, reads as not sharing them.
struct FriendsSharing: Equatable {
    var stats: Bool
    var countries: Bool
    var arrival: Bool

    init(_ profile: FriendProfile?) {
        stats = profile?.shareStats ?? true
        arrival = profile?.shareArrival ?? false
        countries = profile.map { $0.shareCountries == true } ?? true
    }

    /// What the Countries switch shows.
    var sharesCountries: Bool { stats && countries }
    /// Whether the Countries switch rests: dimmed, and it can't change.
    var countriesRest: Bool { !stats }

    /// The profile the form saves: every save says whether it shares its countries.
    func profile(nickname: String) -> FriendProfile {
        FriendProfile(nickname: nickname, shareStats: stats, shareArrival: arrival, shareCountries: countries)
    }
}

/// Keep the control mounted while its repeating cue starts and stops, preserving text focus.
private struct FriendsAttentionCue: ViewModifier {
    let active: Bool
    let cornerRadius: CGFloat
    let growth: CGFloat
    @State private var startedAt = Date()
    func body(content: Content) -> some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30, paused: !active)) { context in
            let phase = max(0, context.date.timeIntervalSince(startedAt) - 0.2).truncatingRemainder(dividingBy: 2.6)
            let breath = active && phase < 1.6 ? pow(sin(phase / 1.6 * .pi), 2) : 0
            content.scaleEffect(1 + growth * breath)
                .overlay {
                    RoundedRectangle(cornerRadius: cornerRadius)
                        .stroke(Brand.accent.opacity(0.85 * breath), lineWidth: 1.8)
                        .padding(-2 - 2.5 * breath)
                        .allowsHitTesting(false).accessibilityHidden(true)
                }
        }
        .onChange(of: active) { _, next in if next { startedAt = .now } }
    }
}

private struct FriendsSharingToggleStyle: ToggleStyle {
    func makeBody(configuration: Configuration) -> some View {
        Button { configuration.isOn.toggle() } label: {
            HStack(spacing: 7) {
                Image(systemName: configuration.isOn ? "checkmark.square.fill" : "square")
                    .font(.system(size: 17)).foregroundStyle(configuration.isOn ? ExperimentalPalette.delivered : Brand.ink.opacity(0.45))
                configuration.label.fixedSize(horizontal: false, vertical: true)
            }.frame(minHeight: 44).contentShape(Rectangle())
        }.buttonStyle(.plain)
            .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label }.toggleStyle(.switch) }
    }
}

private struct FriendsInvitationView: View {
    @EnvironmentObject private var localizer: Localizer
    let nickname: String
    let busy: Bool
    let act: (FriendsActionRequest) async -> FriendsActionResponse?
    let completed: () -> Void
    @State private var code = ""
    @State private var previewId: String?
    @State private var copied = false
    @State private var requestedInvitation = false
    @State private var previousInviteCount = 0
    @State private var previousInvitationsCancelled = false
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            DottedLine(parts: localizer.text("friends.inviteExpiry").components(separatedBy: " · ")).font(.caption2).foregroundStyle(Brand.secondaryText)
            FriendsInvitationParcel(nickname: nickname)
            if code.isEmpty {
                if !requestedInvitation || busy { ProgressView().frame(maxWidth: .infinity, minHeight: 44).accessibilityLabel(localizer.text("friends.link")) }
                else { Button(localizer.text("common.retry")) { Task { await createInvitation() } }.buttonStyle(.borderedProminent) }
            } else {
                let link = FriendInvitationLink.url(code: code, previewId: previewId)
                Text(link.absoluteString).font(.caption2).lineLimit(1).truncationMode(.middle).textSelection(.enabled)
                    .frame(maxWidth: .infinity, alignment: .leading).padding(10).background(Brand.ink.opacity(0.04), in: RoundedRectangle(cornerRadius: 9))
                    .accessibilityLabel(localizer.text("friends.link") + ": " + link.absoluteString).accessibilityIdentifier("friends.invitationURL")
                ShareLink(item: link) { Label(localizer.text("friends.shareLink"), systemImage: "square.and.arrow.up").frame(maxWidth: .infinity, minHeight: 44) }
                    .simultaneousGesture(TapGesture().onEnded { DeliveryAnalytics.shared.action("friend-invite-share", .started) })
                    .buttonStyle(.borderedProminent).tint(Brand.accent).foregroundStyle(Brand.onAccent)
                Button { Clipboard.copy(link); copied = true; DeliveryAnalytics.shared.action("friend-invite-copy", .success) } label: { Label(localizer.text(copied ? "friends.copied" : "friends.copyLink"), systemImage: copied ? "checkmark" : "doc.on.doc").font(.footnote).frame(maxWidth: .infinity, minHeight: 36) }.foregroundStyle(Brand.ink)
                if previousInvitationsCancelled { Label(localizer.text("friends.previousRevoked"), systemImage: "checkmark").font(.caption).foregroundStyle(ExperimentalPalette.delivered) }
                Divider()
                DisclosureGroup {
                    VStack(alignment: .leading, spacing: 0) {
                        Button(localizer.text("friends.revoke")) { Task { if await act(FriendsActionRequest(action: .revokeInvite, code: code)) != nil { completed() } } }.frame(minHeight: 30)
                        if previousInviteCount > 0 {
                            Button(localizer.text("friends.cancelPrevious", ["count": previousInviteCount])) {
                                Task { if await act(FriendsActionRequest(action: .revokePreviousInvites, code: code)) != nil { previousInviteCount = 0; previousInvitationsCancelled = true } }
                            }.frame(minHeight: 30)
                        }
                    }.font(.caption).foregroundStyle(Brand.secondaryText).frame(maxWidth: .infinity, alignment: .leading)
                } label: { Text(localizer.text("friends.manageLinks")).font(.caption).foregroundStyle(Brand.secondaryText) }
            }
        }.disabled(busy).task { guard !requestedInvitation else { return }; requestedInvitation = true; await createInvitation() }
    }
    private func createInvitation() async {
        let result = await act(FriendsActionRequest(action: .createInvite))
        guard !Task.isCancelled else { return }
        previewId = result?.previewID; code = result?.inviteCode ?? ""; previousInviteCount = result?.previousInviteCount ?? 0; previousInvitationsCancelled = false
    }
}

struct FriendsInvitationParcel: View {
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    let nickname: String
    @State private var iteration = 0
    @State private var open = 0.0
    var body: some View {
        content.padding(.leading, 17).padding(.trailing, 8).frame(maxWidth: .infinity, minHeight: 157).background(ExperimentalPalette.deliveredSurface, in: RoundedRectangle(cornerRadius: 16)).clipped()
            .task(id: iteration) {
                var transaction = Transaction(); transaction.disablesAnimations = true
                withTransaction(transaction) { open = 0 }
                do { try await Task.sleep(for: .milliseconds(80)) } catch { return }
                withAnimation(reduceMotion ? .linear(duration: 0.1) : .easeOut(duration: 1.5)) { open = 1 }
            }
    }
    /// At the largest text sizes the name goes under the parcel, with the card's width to itself.
    @ViewBuilder private var content: some View {
        if dynamicTypeSize.isAccessibilitySize {
            VStack(alignment: .leading, spacing: 4) { parcel.frame(maxWidth: .infinity); sender }.padding(.bottom, 18)
        } else {
            HStack(spacing: 0) {
                sender
                Spacer(minLength: 0)
                parcel
            }
        }
    }
    private var sender: some View {
        VStack(alignment: .leading, spacing: 3) { Text(localizer.text("friends.from")).font(.caption2); Text(nickname).font(.subheadline.weight(.semibold)) }.foregroundStyle(ExperimentalPalette.delivered)
    }
    private var parcel: some View {
        Button { iteration += 1 } label: { UnwrappingParcel(open: open, celebrating: open > 0, senderName: nickname).frame(width: 158, height: 163) }
            .buttonStyle(.plain).accessibilityLabel(localizer.text("friends.replayParcel"))
    }
}

struct FriendDetailView: View {
    @EnvironmentObject private var localizer: Localizer
    let friend: FriendCard
    /// The reader's own passport, worked out on this device from their parcels.
    let book: PassportBook
    let busy: Bool
    let remove: () -> Void
    @State private var confirming = false
    var body: some View {
        VStack(alignment: .leading, spacing: 22) {
            FriendPostcardView(nickname: friend.nickname, arrivedThisWeek: friend.arrivedThisWeek, tint: friend.tone.tint, surface: friend.tone.surface)
            if let stats = friend.stats {
                HStack(alignment: .top) {
                    metric(stats.deliveredCount.formatted(), localizer.text("passport.delivered", ["count": stats.deliveredCount]))
                    metric(stats.averageDays.map { localizer.text($0 == 1 ? "friends.day" : "friends.days", ["count": $0]) } ?? "—", localizer.text("passport.average"))
                }
                FriendPassportCompare(friend: friend, stats: stats, book: book).padding(.top, 4)
            } else { Label(localizer.text("friends.privateStats"), systemImage: "lock").font(.footnote).foregroundStyle(Brand.secondaryText) }
            Divider()
            DisclosureGroup {
                if confirming {
                    VStack(alignment: .leading, spacing: 12) {
                        Text(localizer.text("friends.removeTitle", ["name": friend.nickname])).font(.headline)
                        Text(localizer.text("friends.removeDetail")).font(.subheadline).foregroundStyle(Brand.secondaryText)
                        Button(localizer.text("friends.remove"), action: remove).buttonStyle(.bordered).disabled(busy)
                        Button(localizer.text("common.cancel")) { confirming = false }.disabled(busy)
                    }
                } else { Button(localizer.text("friends.remove")) { confirming = true }.font(.footnote).foregroundStyle(Brand.secondaryText).frame(minHeight: 36).disabled(busy) }
            } label: { Text(localizer.text("friends.manageFriendship")).font(.caption).foregroundStyle(Brand.secondaryText) }
        }
    }
    private func metric(_ value: String, _ title: String) -> some View { VStack(alignment: .leading, spacing: 4) { Text(value).font(.title2.weight(.semibold)); Text(title).font(.caption2).foregroundStyle(Brand.secondaryText) }.frame(maxWidth: .infinity, alignment: .leading) }
}

/// A friend's stamps and countries beside the reader's (the web's `FriendPassportCompare`): over the twelve stamps
/// Friends shares, in their order, those they both have, those only the friend has and those only the reader has, each
/// group only when it holds one; then the friend's countries, the most-visited first, and how many the reader's parcels
/// went through too.
struct FriendPassportComparison {
    enum Kind { case both, theirs, mine }

    struct Group: Identifiable {
        let kind: Kind
        /// The reader's own progress on each of its stamps.
        let stamps: [PassportBook.StampProgress]
        /// Its first cell's place among the cells rising in.
        let start: Int
        var id: Kind { kind }
    }

    struct Country: Identifiable, Equatable {
        let code: String
        let name: String
        let count: Int
        var id: String { code }
    }

    let groups: [Group]
    let countries: [Country]
    /// How many of the friend's countries the reader's parcels went through too.
    let common: Int
    /// The first country's place among the cells rising in, after the stamps.
    let countriesStart: Int

    init(stats: FriendStats, book: PassportBook, language: AppLanguage) {
        let mine = Dictionary(book.stamps.map { ($0.key, $0) }, uniquingKeysWith: { first, _ in first })
        let theirs = Set(stats.stamps)
        func has(_ stamp: FriendStamp) -> Bool { mine[stamp.rawValue]?.earned == true }
        let kinds: [(Kind, (FriendStamp) -> Bool)] = [
            (.both, { theirs.contains($0) && has($0) }),
            (.theirs, { theirs.contains($0) && !has($0) }),
            (.mine, { !theirs.contains($0) && has($0) }),
        ]
        var start = 0
        var groups: [Group] = []
        for (kind, holds) in kinds {
            let stamps = FriendStamp.allCases.filter(holds).compactMap { mine[$0.rawValue] }
            guard !stamps.isEmpty else { continue }
            groups.append(Group(kind: kind, stamps: stamps, start: start))
            start += stamps.count
        }
        self.groups = groups
        countriesStart = start
        countries = (stats.countries ?? []).map { Country(code: $0.code, name: TrackingLocation.countryName($0.code, language: language), count: $0.count) }
            .sorted { $0.count != $1.count ? $0.count > $1.count : $0.name.compare($1.name, locale: language.locale) == .orderedAscending }
        let reached = Set(book.countries.map(\.code))
        common = countries.filter { reached.contains($0.code) }.count
    }

    /// A group's heading: "You both have", "Only Mila", "Only you".
    @MainActor static func heading(_ kind: Kind, nickname: String, localizer: Localizer) -> String {
        switch kind {
        case .both: localizer.text("friends.bothHave")
        case .theirs: localizer.text("friends.onlyFriend", ["name": nickname])
        case .mine: localizer.text("friends.onlyYou")
        }
    }

    /// How far the reader is on a stamp only the friend has, "You’re at 1 of 10", when it takes more than one.
    @MainActor static func progress(_ stamp: PassportBook.StampProgress, localizer: Localizer) -> String? {
        stamp.total > 1 ? localizer.text("friends.yourProgress", ["count": min(stamp.count, stamp.total), "total": stamp.total]) : nil
    }
}

/// A friend's Passport beside the reader's, as `FriendPassportComparison` sorts it: each stamp is the reader's own seal,
/// with no postmark since a friend's days are not shared, and each country the friend's ink with only its code. The
/// cells rise in as the page opens, the stamps first, then the countries. Each stamp opens what it stands for. With
/// neither of them holding a shared stamp, the friend's collection shows instead.
private struct FriendPassportCompare: View {
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    @ScaledMetric(relativeTo: .headline) private var headingSize: CGFloat = 16
    @ScaledMetric(relativeTo: .caption) private var countryNameSize: CGFloat = 12.5
    @ScaledMetric(relativeTo: .caption2) private var progressSize: CGFloat = 10
    let friend: FriendCard
    let stats: FriendStats
    let book: PassportBook
    /// The cells' width: on a page narrower than 360 points, three stamps to a row; from 560, three countries.
    @State private var width: CGFloat?
    /// The stamp whose bubble is open.
    @State private var stamp: FriendStamp?
    /// The page's margins around the cells.
    private static let margins: CGFloat = 48

    var body: some View {
        let comparison = FriendPassportComparison(stats: stats, book: book, language: localizer.language)
        VStack(alignment: .leading, spacing: 26) {
            if comparison.groups.isEmpty {
                FriendStampCollection(stats: stats)
            } else {
                ForEach(comparison.groups) { group in
                    VStack(alignment: .leading, spacing: 14) {
                        heading(FriendPassportComparison.heading(group.kind, nickname: friend.nickname, localizer: localizer), count: group.stamps.count)
                        PassportGrid(items: group.stamps, columns: stampColumns, spacing: 8, rowSpacing: 14) { stamp in
                            stampCell(stamp, progress: group.kind == .theirs ? FriendPassportComparison.progress(stamp, localizer: localizer) : nil)
                                .modifier(PassportRise(index: group.start + (group.stamps.firstIndex { $0.key == stamp.key } ?? 0)))
                        }
                    }
                }
            }
            if !comparison.countries.isEmpty {
                VStack(alignment: .leading, spacing: 0) {
                    heading(localizer.text("passport.countriesLabel", ["count": comparison.countries.count]), count: comparison.countries.count)
                    if comparison.common > 0 {
                        Text(localizer.text("friends.countriesBoth", ["count": comparison.common])).font(.caption).foregroundStyle(Brand.secondaryText)
                            .padding(.top, 6)
                    }
                    PassportGrid(items: comparison.countries, columns: countryColumns, spacing: 12, rowSpacing: 22) { country in
                        countryCell(country)
                            .modifier(PassportRise(index: comparison.countriesStart + (comparison.countries.firstIndex { $0.code == country.code } ?? 0)))
                    }
                    .padding(.top, 14)
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
        .modifier(FriendStampBubbles(stamp: $stamp))
    }

    /// Four stamps to a row, three on a narrow page; fewer as the text grows, so their names have room.
    private var stampColumns: Int {
        if dynamicTypeSize.isAccessibilitySize { return 2 }
        if dynamicTypeSize >= .xxLarge { return 3 }
        return (width.map { $0 + Self.margins < 360 } ?? false) ? 3 : 4
    }

    /// As the reader's Countries page: two to a row, three on a wider page; one at the largest text sizes on a phone.
    private var countryColumns: Int {
        let wide = width.map { $0 + Self.margins >= 560 } ?? false
        return dynamicTypeSize.isAccessibilitySize ? (wide ? 2 : 1) : (wide ? 3 : 2)
    }

    private func heading(_ title: String, count: Int) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 5) {
            Text(title).font(.system(size: headingSize, weight: .semibold)).foregroundStyle(Brand.ink)
            Text(count, format: .number).font(.system(size: headingSize)).foregroundStyle(Brand.secondaryText)
        }
        .fixedSize(horizontal: false, vertical: true)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
    }

    @ViewBuilder private func stampCell(_ stamp: PassportBook.StampProgress, progress: String?) -> some View {
        if let value = FriendStamp(rawValue: stamp.key) {
            FriendStampButton(value: value, progress: progress, accessibilityLabel: [localizer.text(value.titleKey), progress].compactMap { $0 }.joined(separator: ", "),
                              open: $stamp) {
                VStack(spacing: 6) {
                    PassportSeal(stamp: stamp.stamp, earned: stamp.earned, postmark: false)
                    Text(localizer.text(value.titleKey)).font(.caption2).foregroundStyle(Brand.ink)
                    if let progress { Text(progress).font(.system(size: progressSize)).foregroundStyle(Brand.secondaryText) }
                }
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .top)
            }
        }
    }

    private func countryCell(_ country: FriendPassportComparison.Country) -> some View {
        let parcels = PassportStampCopy(localizer: localizer).parcels(country.count)
        // As the Countries page sets it: the words' alignment stays off the ink, whose canvas sets its own lines.
        return VStack(spacing: 3) {
            CountryInk(code: country.code)
                .padding(.bottom, 6)
            VStack(spacing: 3) {
                Text("\(TrackingLocation.flag(country.code)) \(country.name)")
                    .font(.system(size: countryNameSize))
                    .foregroundStyle(Brand.ink)
                Text(parcels)
                    .font(.caption2)
                    .foregroundStyle(Brand.secondaryText)
            }
            .multilineTextAlignment(.center)
            .fixedSize(horizontal: false, vertical: true)
        }
        .padding(.vertical, 4)
        .frame(maxWidth: .infinity)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(country.name), \(parcels)")
    }
}

/// A friend's stamps alone: the ones they have, then the next three to reach, the rest behind "All stamps". Each opens
/// what it stands for. A friend's page shows it when neither side holds a stamp Friends shares.
private struct FriendStampCollection: View {
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    let stats: FriendStats
    @State private var showAllStamps = false
    @State private var stamp: FriendStamp?
    var body: some View {
        VStack(alignment: .leading, spacing: 22) {
            Text(localizer.text("passport.stamps")).font(.subheadline.weight(.semibold))
            // Fewer stamps to a row as the text grows, so their names have room.
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), alignment: .top), count: dynamicTypeSize.isAccessibilitySize ? 2 : dynamicTypeSize >= .xxLarge ? 3 : 4), spacing: 16) {
                ForEach(visibleStamps(stats.stamps)) { value in
                    let earned = stats.stamps.contains(value)
                    let progress = progress(value, earned: earned, count: stats.deliveredCount)
                    FriendStampButton(value: value, progress: progress, accessibilityLabel: stampLabel(value, earned: earned, progress: progress), open: $stamp) {
                        VStack(spacing: 10) {
                            // The passport's own seal for the stamp, in its tone; no postmark, as a friend's days are not shared.
                            if let seal = PassportData.shared.stamp(value.rawValue) { PassportSeal(stamp: seal, earned: earned, postmark: false) }
                            Text(localizer.text(value.titleKey)).font(.caption2).foregroundStyle(earned ? Brand.ink : Brand.secondaryText).multilineTextAlignment(.center).fixedSize(horizontal: false, vertical: true)
                        }.frame(maxWidth: .infinity, minHeight: 96, alignment: .top)
                    }
                }
            }
            if FriendStamp.allCases.filter({ !stats.stamps.contains($0) }).count > 3 {
                Button(localizer.text(showAllStamps ? "passport.showLess" : "passport.showAll")) { showAllStamps.toggle() }.font(.caption).foregroundStyle(Brand.secondaryText).frame(minHeight: 44).buttonStyle(PassportPressStyle())
            }
        }.modifier(FriendStampBubbles(stamp: $stamp))
    }
    private func visibleStamps(_ earned: [FriendStamp]) -> [FriendStamp] {
        let upcoming = Set(FriendStamp.allCases.filter { !earned.contains($0) }.prefix(3))
        return showAllStamps ? FriendStamp.allCases : FriendStamp.allCases.filter { earned.contains($0) || upcoming.contains($0) }
    }
    /// A stamp is read as Passport reads one: its title, and while it isn't earned, how far along it is, or that it isn't.
    private func stampLabel(_ stamp: FriendStamp, earned: Bool, progress: String?) -> String {
        let title = localizer.text(stamp.titleKey)
        return earned ? title : "\(title), \(progress ?? localizer.text("passport.notEarned"))"
    }
    private func progress(_ stamp: FriendStamp, earned: Bool, count: Int) -> String? {
        guard !earned else { return nil }
        switch stamp { case .first: return "\(min(count, 1)) / 1"; case .ten: return "\(min(count, 10)) / 10"; case .express: return localizer.text("passport.underTwoDays"); case .theRegular: return "\(min(count, 25)) / 25"; default: return nil }
    }
}

/// A stamp on a friend's page, pressed as one on the reader's own Passport: it opens what the stamp stands for in a
/// bubble at the stamp, with how far along it is under that. Words only: no date and no parcel of either side.
private struct FriendStampButton<Label: View>: View {
    @EnvironmentObject private var localizer: Localizer
    let value: FriendStamp
    let progress: String?
    let accessibilityLabel: String
    @Binding var open: FriendStamp?
    @ViewBuilder let label: Label

    var body: some View {
        Button { CrashReports.opens(.friendBubble); open = value } label: { label }
            .buttonStyle(PassportPressStyle())
            .accessibilityLabel(accessibilityLabel)
            .accessibilityHint(localizer.text("passport.detailsHint"))
            .popover(isPresented: Binding(get: { open == value }, set: { if !$0 { open = nil } })) {
                VStack(alignment: .leading, spacing: 8) {
                    Text(localizer.text(value.titleKey)).font(.headline)
                    Text([localizer.text(value.explanationKey), progress].compactMap { $0 }.joined(separator: "\n")).font(.subheadline).foregroundStyle(Brand.secondaryText)
                }
                .fixedSize(horizontal: false, vertical: true)
                .frame(idealWidth: 260, maxWidth: 280, alignment: .leading)
                .padding(20)
                .foregroundStyle(Brand.ink)
                .presentationBackground(Brand.raised)
                .presentationCompactAdaptation(.popover)
            }
    }
}

/// Around the stamps that open a bubble: a light touch as one opens or closes, and none stays open over the deliveries,
/// come forward for a notification.
private struct FriendStampBubbles: ViewModifier {
    @Binding var stamp: FriendStamp?

    func body(content: Content) -> some View {
        content
            .sensoryFeedback(.impact(weight: .light, intensity: 0.6), trigger: stamp)
            .onDisappear { stamp = nil }
    }
}

/// Two made-up passports side by side: what Friends shows before anyone has made a profile. They come in from either
/// side and settle, Mila's a moment after Alex's; with Reduce Motion they are simply there.
struct FriendsSample: View {
    private struct Passport {
        let name: String
        let tone: PassportData.Tone
        let delivered: Int
        let days: Int
        let stamps: [String]
    }

    private static let passports = [
        Passport(name: "Alex", tone: .blue, delivered: 10, days: 6, stamps: ["first", "ten", "connected", "express", "rightNextDoor", "pickedUp"]),
        Passport(name: "Mila", tone: .lilac, delivered: 12, days: 3, stamps: ["first", "ten", "connected", "express", "aroundWorld"]),
    ]

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @ScaledMetric(relativeTo: .headline) private var nameSize: CGFloat = 16
    @ScaledMetric(relativeTo: .caption2) private var lineSize: CGFloat = 11
    @State private var landed = false

    var body: some View {
        VStack(spacing: 12) {
            Text(localizer.text("friends.sampleTitle")).font(.caption).foregroundStyle(Brand.secondaryText).multilineTextAlignment(.center)
            HStack(alignment: .top, spacing: 10) {
                ForEach(Self.passports.indices, id: \.self) { passport($0) }
            }
            .fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: 380)
        .onAppear { landed = true }
    }

    private func passport(_ index: Int) -> some View {
        let passport = Self.passports[index]
        let shown = landed || reduceMotion
        let delivered = localizer.text("passport.delivered", ["count": passport.delivered]).lowercased(with: localizer.language.locale)
        return VStack(alignment: .leading, spacing: 3) {
            Text(passport.name).font(.system(size: nameSize, weight: .semibold)).tracking(-0.3).foregroundStyle(Brand.ink)
            Text("\(passport.delivered) \(delivered) · \(localizer.text("friends.days", ["count": passport.days]))")
                .font(.system(size: lineSize)).foregroundStyle(passport.tone.ink)
            PillFlow(spacing: 4) {
                ForEach(passport.stamps, id: \.self) { key in
                    if let stamp = PassportData.shared.stamp(key) { PassportSeal(stamp: stamp, size: .mini) }
                }
            }
            .padding(.top, 5)
            .accessibilityHidden(true)
        }
        .padding(.top, 14).padding(.horizontal, 12).padding(.bottom, 12)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(passport.tone.paper, in: RoundedRectangle(cornerRadius: 16))
        .accessibilityElement(children: .combine)
        .rotationEffect(.degrees(index == 0 ? -2 : 2))
        .offset(x: shown ? 0 : (index == 0 ? -18 : 18), y: shown ? 0 : 10)
        .opacity(shown ? 1 : 0)
        .animation(reduceMotion ? nil : PassportMotion.settle.animation(520, delay: Double(index) * 90), value: landed)
    }
}

struct FriendsPostagePair: View {
    var body: some View { HStack(spacing: -8) { FriendAvatarView(name: "A", tint: ExperimentalPalette.transit, surface: ExperimentalPalette.transitSurface).frame(width: 70, height: 85).rotationEffect(.degrees(-9)); FriendAvatarView(name: "M").frame(width: 70, height: 85).rotationEffect(.degrees(12)).offset(y: 12) }.padding(10).accessibilityHidden(true) }
}

struct FriendAcceptedNotice: View {
    let update: FriendUpdate
    let open: () -> Void
    let dismiss: () -> Void
    @EnvironmentObject private var localizer: Localizer
    var body: some View {
        HStack(spacing: 8) {
            Button(action: open) {
                HStack(spacing: 12) {
                    Image(systemName: "person.2.fill").font(.title3).foregroundStyle(ExperimentalPalette.delivered)
                    Text(localizer.text("friends.invitationAccepted", ["name": update.nickname]))
                        .font(.subheadline.weight(.medium)).multilineTextAlignment(.leading)
                    Spacer(minLength: 4)
                    Image(systemName: "arrow.right").font(.caption.weight(.semibold))
                }.frame(minHeight: 44)
            }.buttonStyle(.plain)
            Button(action: dismiss) { Image(systemName: "xmark").frame(width: 32, height: 44) }
                .buttonStyle(.plain).accessibilityLabel(localizer.text("friends.dismissUpdate"))
        }
        .padding(.horizontal, 16).padding(.vertical, 8)
        .foregroundStyle(Brand.ink).background(Brand.paper, in: RoundedRectangle(cornerRadius: 22))
        .overlay { RoundedRectangle(cornerRadius: 22).stroke(Brand.ink.opacity(0.08)) }
        .shadow(color: .black.opacity(0.12), radius: 18, y: 6)
        .frame(maxWidth: 520)
    }
}

/// A friend revealed lands as the web's card does: from 80 pt to the right of their place, turned 2°, settling over
/// 550 ms on (.2, .8, .25, 1) while fading in over 400 ms, ease-out. Under Reduce Motion they only fade in, over 0.15 s.
/// Leaving, before a landing, is at once.
struct FriendLanding: ViewModifier {
    let away: Bool
    let reduceMotion: Bool

    func body(content: Content) -> some View {
        content
            .offset(x: away && !reduceMotion ? 80 : 0)
            .rotationEffect(.degrees(away && !reduceMotion ? 2 : 0))
            .animation(away || reduceMotion ? nil : .timingCurve(0.2, 0.8, 0.25, 1, duration: 0.55), value: away)
            .opacity(away ? 0 : 1)
            .animation(away ? nil : .easeOut(duration: reduceMotion ? 0.15 : 0.4), value: away)
    }
}
