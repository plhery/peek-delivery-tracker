import SafariServices
import SwiftUI
#if os(iOS)
import UIKit
#else
import ServiceManagement
#endif

struct NotificationPromptView: View {
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @State private var errorMessage: String?
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top, spacing: 12) {
                if !dynamicTypeSize.isAccessibilitySize {
                    Image(systemName: "bell.badge.fill")
                        .font(.system(size: 20, weight: .semibold))
                        .foregroundStyle(Brand.onAccent)
                        .frame(width: 44, height: 44)
                        .background(Brand.accent, in: RoundedRectangle(cornerRadius: 14))
                        .accessibilityHidden(true)
                }
                VStack(alignment: .leading, spacing: 4) {
                    Text(localizer.text("notifications.prompt.title"))
                        .font(.headline)
                        .accessibilityAddTraits(.isHeader)
                    Text(localizer.text("notifications.prompt.description"))
                        .font(.subheadline)
                        .foregroundStyle(Brand.secondaryText)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            if let errorMessage {
                Text(errorMessage)
                    .font(.caption)
                    .foregroundStyle(Brand.warning)
                    .accessibilityIdentifier("notifications.prompt.error")
            }
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 8) { enableButton; dismissButton }
                VStack(spacing: 4) { enableButton; dismissButton }
            }
        }
        .padding(16)
        .foregroundStyle(Brand.ink)
        .background(Brand.paper, in: RoundedRectangle(cornerRadius: 22))
        .overlay { RoundedRectangle(cornerRadius: 22).stroke(Brand.ink.opacity(0.1), lineWidth: 1) }
        .shadow(color: .black.opacity(0.1), radius: 16, y: 4)
        .saysAloud(errorMessage)
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("notifications.prompt")
    }

    private var enableButton: some View {
        Button {
            guard !store.notificationEnableInProgress else { return }
            errorMessage = nil
            Task {
                do { _ = try await store.enableNotifications(language: localizer.language) }
                catch { errorMessage = localizer.text("notifications.error.enable") }
            }
        } label: {
            HStack(spacing: 8) {
                if store.notificationEnableInProgress { ProgressView().tint(Brand.onAccent) }
                Text(localizer.text(store.notificationEnableInProgress ? "notifications.enabling" : "notifications.enable"))
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .font(.subheadline.weight(.semibold))
            .padding(.horizontal, 14)
            .padding(.vertical, 6)
            .frame(maxWidth: .infinity, minHeight: 44)
            .foregroundStyle(Brand.onAccent)
            .background(Brand.accent, in: RoundedRectangle(cornerRadius: 12))
        }
        .buttonStyle(.plain)
        .disabled(store.notificationEnableInProgress)
        .accessibilityIdentifier("notifications.prompt.enable")
    }

    private var dismissButton: some View {
        Button {
            DeliveryAnalytics.shared.action("notifications-defer")
            store.dismissNotificationInvitation()
        } label: {
            Text(localizer.text("onboarding.notifications.notNow"))
                .font(.subheadline.weight(.medium))
                .fixedSize(horizontal: false, vertical: true)
                .padding(.horizontal, 10)
                .frame(minHeight: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .disabled(store.notificationEnableInProgress)
        .accessibilityIdentifier("notifications.prompt.dismiss")
    }
}

struct NotificationSettingsView: View {
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dismiss) private var dismiss
    @State private var draft = NotificationPreferencesDraft()
    @State private var working = false
    @State private var notice: String?
    @State private var errorMessage: String?
    /// The position the email switch was flipped to, until the server has answered.
    @State private var emailChoice: Bool?
    @State private var emailFailed = false
    @State private var showingEmailExample = false
    /// Without an account, the delivery email is a sign-in away, over this page.
    @State private var unlock: UnlockReason?

    var embedded = false

    var body: some View {
        Group {
            if embedded { content }
            else { NavigationStack { content } }
        }
        .tint(Brand.ink)
        .presentationDetents([.large])
        .presentationDragIndicator(.visible)
    }

    private var content: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                SettingsGroup {
                    VStack(alignment: .leading, spacing: 12) {
                        Text(systemStatusText).font(.subheadline).foregroundStyle(Brand.secondaryText)
                        if store.notificationStatus == .denied && !store.isDemo {
                            Button(localizer.text("native.openSettings"), systemImage: "gear") {
                                #if os(macOS)
                                NSWorkspace.shared.open(URL(string: "x-apple.systempreferences:com.apple.Notifications-Settings.extension")!)
                                #else
                                UIApplication.shared.open(URL(string: UIApplication.openSettingsURLString)!)
                                #endif
                            }
                        } else {
                            Toggle(localizer.text("settings.deliveryUpdates"), isOn: Binding(
                                get: { store.notificationsEnabledOnDevice },
                                set: { enabled in
                                    run {
                                        if enabled {
                                            let welcomeSent = try await store.enableNotifications(language: localizer.language)
                                            notice = welcomeSent ? nil : localizer.text("notifications.error.welcome")
                                        } else {
                                            try await store.disableNotifications()
                                            notice = nil
                                        }
                                    }
                                }
                            ))
                            .rowToggle()
                            .tint(settingsGreen)
                        }
                    }
                    .padding(15)
                }
                // Without an account, the preset is the iPhone's own, for every parcel it follows.
                if store.notificationPreferences != nil || store.isGuest {
                    SettingsGroup(title: localizer.text("notifications.preferencesTitle")) {
                        ForEach(NotificationPreset.allCases) { option in
                            if option != NotificationPreset.allCases.first { settingsDivider }
                            Button { draft.preset = option; notice = nil } label: {
                                HStack(alignment: .top, spacing: 12) {
                                    Image(systemName: draft.preset == option ? "largecircle.fill.circle" : "circle")
                                        .font(.system(size: 16, weight: .regular))
                                        .foregroundStyle(draft.preset == option ? settingsGreen : Brand.secondaryText)
                                        .padding(.top, 2)
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text(localizer.text(option.titleKey)).font(.subheadline)
                                        Text(localizer.text(option.descriptionKey)).font(.caption).foregroundStyle(Brand.secondaryText)
                                    }
                                    Spacer(minLength: 0)
                                }
                                .padding(15).contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                            .accessibilityAddTraits(draft.preset == option ? .isSelected : [])
                        }
                    }
                    if store.isGuest {
                        Text(localizer.text("alerts.all.body")).font(.caption).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                            .padding(.top, -15)
                            .accessibilityIdentifier("settings.deliveryUpdates.everyParcel")
                    }
                    Button { savePreferences() } label: {
                        HStack {
                            if working { ProgressView() }
                            Text(localizer.text(working ? "notifications.saving" : "notifications.save"))
                        }
                        .font(.subheadline.weight(.medium))
                        .frame(maxWidth: .infinity).padding(14)
                        .foregroundStyle(Brand.onAccent)
                        .background(Brand.accent, in: RoundedRectangle(cornerRadius: 14))
                    }
                    #if os(macOS)
                    // The button is its yellow shape, without a Mac push button's bezel around it.
                    .buttonStyle(.plain)
                    #endif
                }
                if let notice { Text(notice).font(.caption).foregroundStyle(settingsGreen) }
                if let error = errorMessage ?? store.notificationError {
                    Text(error).font(.caption).foregroundStyle(.red)
                }
                if let email = store.deliveryEmail {
                    DeliveryEmailSettings(
                        address: email.address,
                        isOn: Binding(get: { emailChoice ?? email.isOn }, set: setEmail),
                        saving: emailChoice != nil,
                        failed: emailFailed,
                        privacy: store.configuration.privacyURL,
                        showExample: emailExampleURL == nil ? nil : {
                            DeliveryAnalytics.shared.action("email-example-open")
                            showingEmailExample = true
                        }
                    )
                } else if store.isGuest {
                    SettingsGroup(title: localizer.text("email.section")) {
                        Button { unlock = .email } label: {
                            SettingsRow(title: localizer.text("alerts.email.title"), symbol: "envelope",
                                        detail: localizer.text("alerts.email.body"), chevron: true)
                        }
                        .buttonStyle(.plain)
                        .accessibilityIdentifier("settings.deliveryEmail.signIn")
                    }
                }
                Text(localizer.text("notifications.schedule")).font(.caption).foregroundStyle(Brand.secondaryText)
            }
            .padding(24)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
        }
        .sheetGround()
        // One save at a time: a preset saved while the email switch waits could undo its answer.
        .disabled(working || emailChoice != nil)
        .saysAloud(notice)
        .saysAloud(errorMessage ?? store.notificationError)
        .navigationTitle(localizer.text("settings.deliveryUpdates"))
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            if !embedded {
                ToolbarItem(placement: .confirmationAction) {
                    Button(localizer.text("common.close")) { dismiss() }
                }
            }
        }
        .sheet(isPresented: $showingEmailExample) {
            if let emailExampleURL { SafariPage(url: emailExampleURL).ignoresSafeArea() }
        }
        .unlockSheet($unlock)
        .task {
            // What is already loaded shows at once; a change the reload brings follows below.
            hydrate()
            await store.refreshNotificationState()
            await store.loadNotificationPreferences()
        }
        .onChange(of: store.notificationPreferences) { old, new in
            // The email switch saves on its own: a preset picked but not saved yet stays picked.
            if old?.enabledStages != new?.enabledStages { hydrate() }
            // The choice changed after all, here or from a link in an email: the failure is old news.
            if old?.emailOnDelivery != new?.emailOnDelivery { emailFailed = false }
        }
    }

    private var emailExampleURL: URL? {
        DeliveryEmail.exampleURL(site: store.configuration.apiBaseURL, language: localizer.language)
    }

    private var systemStatusText: String {
        if store.notificationsEnabledOnDevice { return localizer.text("notifications.state.enabled") }
        switch store.notificationStatus {
        case .denied: return localizer.text("notifications.state.blocked")
        case .authorized, .provisional, .ephemeral: return localizer.text("notifications.state.prompt")
        case .notDetermined: return localizer.text("notifications.state.prompt")
        @unknown default: return localizer.text("notifications.state.checking")
        }
    }

    private func hydrate() {
        if store.isGuest {
            draft.preset = .withoutAccount(store.deviceAlertPreset)
            return
        }
        guard let preferences = store.notificationPreferences else { return }
        draft = NotificationPreferencesDraft(preferences: preferences)
    }

    private func savePreferences() {
        if store.isGuest {
            let chosen = draft.preset.alertPreset
            run {
                await store.saveDeviceAlertPreset(chosen)
                notice = localizer.text("notifications.saved")
            }
            return
        }
        let value = draft.preferences(timezone: TimeZone.current.identifier)
        run {
            try await store.saveNotificationPreferences(value)
            notice = localizer.text("notifications.saved")
        }
    }

    /// Saves the email switch at once. It shows the server's answer, and goes back to
    /// what was saved when the server cannot be reached.
    private func setEmail(_ enabled: Bool) {
        guard emailChoice == nil else { return }
        emailChoice = enabled
        emailFailed = false
        notice = nil
        Task {
            do {
                try await store.setEmailOnDelivery(enabled)
                DeliveryAnalytics.shared.action("email-delivery-change", .success)
            } catch {
                emailFailed = true
                DeliveryAnalytics.shared.action("email-delivery-change", .error)
                AccessibilityNotification.Announcement(localizer.text("email.setting.failed")).post()
            }
            emailChoice = nil
        }
    }

    private func run(_ operation: @escaping @MainActor () async throws -> Void) {
        guard !working else { return }
        working = true
        errorMessage = nil
        Task {
            do { try await operation() }
            catch { errorMessage = localizer.errorMessage(error) }
            working = false
        }
    }
}

/// "By email": the switch for the account's delivery email, with what the email looks
/// like and the privacy notice a tap away.
struct DeliveryEmailSettings: View {
    let address: String
    @Binding var isOn: Bool
    /// The switch waits for the server's answer before it can be flipped again.
    var saving = false
    var failed = false
    let privacy: URL
    /// Opens the example email. Nil when there is no page to open.
    var showExample: (() -> Void)?

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        VStack(alignment: .leading, spacing: 9) {
            SettingsGroup(title: localizer.text("email.section"), badge: localizer.text("email.new")) {
                Toggle(isOn: $isOn) {
                    SettingsRow(title: localizer.text("email.setting.title"), symbol: "envelope",
                                detail: localizer.text("email.setting.body", ["email": address]), padded: false)
                }
                .rowToggle()
                .padding(15)
                .disabled(saving)
                .accessibilityIdentifier("settings.deliveryEmail")
            }
            .tint(settingsGreen)
            if failed {
                Text(localizer.text("email.setting.failed")).font(.caption).foregroundStyle(.red)
                    .fixedSize(horizontal: false, vertical: true)
                    .accessibilityIdentifier("settings.deliveryEmail.error")
            }
            // Quiet links, each with a full-height touch target that takes no extra room.
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 20) { links }
                VStack(alignment: .leading, spacing: 0) { links }
            }
            .buttonStyle(.plain)
            .padding(.leading, 2)
            .padding(.vertical, -10)
        }
    }

    @ViewBuilder private var links: some View {
        if let showExample {
            Button(action: showExample) { quietLink("email.setting.example") }
                .accessibilityIdentifier("settings.deliveryEmail.example")
        }
        Link(destination: privacy) { quietLink("auth.privacyLink") }
            .accessibilityIdentifier("settings.deliveryEmail.privacy")
    }

    private func quietLink(_ key: String) -> some View {
        Text(localizer.text(key)).font(.caption)
            .underline(color: Color(uiColor: .tertiaryLabel))
            .foregroundStyle(Brand.secondaryText)
            .fixedSize(horizontal: false, vertical: true)
            .frame(minHeight: 44)
            .contentShape(Rectangle())
    }
}

struct AccountView: View {
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    @AppStorage(AppAppearance.storageKey) private var appearance = AppAppearance.defaultValue
    @State private var working = false
    /// Signing in happens over Settings, which a guest's parcels stay under.
    @State private var unlock: UnlockReason?
    @State private var exportURL: URL?
    @State private var showingShareSheet = false
    @State private var confirmingDeletion = false
    @State private var confirmingDemoReset = false
    @State private var confirmingForget = false
    @State private var confirmation = ""
    @State private var errorMessage: String?
    @State private var showingHomePage = false
    @State private var showingServer = false
    #if os(iOS)
    @StateObject private var addByEmail = AddByEmailModel()
    @StateObject private var assistants = AssistantsModel()
    @ObservedObject private var shopImport = ShopImportStore.shared
    @State private var showingShops = false
    @State private var showingEmail = false
    @State private var showingAssistants = false
    /// The screen under Import from shops, which it goes back to.
    @State private var beneathShops: String?
    @Environment(\.scenePhase) private var scenePhase
    /// Add's offer of Import from shops asks for a shop's page, which Import from shops pushes.
    @ObservedObject private var resumes = ShopResumes.shared
    /// Add's other ways ask for their page, which Settings pushes.
    @ObservedObject private var ways = AddWays.shared
    #endif

    var body: some View {
        page
        .interactiveDismissDisabled(working)
        .sensoryFeedback(.selection, trigger: appearance)
        .unlockSheet($unlock)
        .sheet(isPresented: $showingShareSheet) {
            if let exportURL { ActivityShareSheet(items: [exportURL]) }
        }
        .alert(forgetQuestion, isPresented: $confirmingForget) {
            Button(localizer.text("common.cancel"), role: .cancel) {}
            Button(localizer.text("door.recents.forget.yes"), role: .destructive) {
                run { await store.forgetDeviceParcels() }
            }
        }
        .alert(localizer.text("native.resetDemoQuestion"), isPresented: $confirmingDemoReset) {
            Button(localizer.text("common.cancel"), role: .cancel) {}
            Button(localizer.text("native.resetDemo")) {
                run {
                    await store.resetDemoData()
                    finish()
                }
            }
        } message: {
            Text(localizer.text("native.resetDemoDescription"))
        }
        .alert(localizer.text("account.deleteQuestion"), isPresented: $confirmingDeletion) {
            if !store.isDemo {
                TextField(
                    localizer.text("account.typeToConfirm", ["email": session.user?.email ?? ""]),
                    text: $confirmation
                )
                .textInputAutocapitalization(.never)
            }
            Button(localizer.text("common.cancel"), role: .cancel) {}
            Button(localizer.text("account.deletePermanent"), role: .destructive) {
                run {
                    try await store.deleteAccount(confirmation: confirmation)
                    finish()
                }
            }
            .disabled(!store.isDemo && confirmation.cleaned != (session.user?.email ?? "").cleaned)
        } message: {
            Text(localizer.text("account.deleteDescription"))
        }
        .tint(Brand.ink)
        .presentationDetents([.large])
        .presentationDragIndicator(.visible)
    }

    #if os(macOS)
    /// The Account tab of a Mac's Settings window: who is signed in and their data. General and Notifications have the
    /// rest of the sheet iOS shows.
    private var page: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                profile
                if session.isAuthenticated || store.isGuest { accountData }
                if !store.isDemo { serverGroup }
                SettingsGroup { siteRows }
            }
            .buttonStyle(.plain)
            .padding(24)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
        }
        .sheetGround()
        .disabled(working)
        .sheet(isPresented: $showingHomePage) {
            SafariPage(url: session.configuration.homePageURL)
        }
    }
    #else
    private var page: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 24) {
                    profile
                    // Notifications reach the parcels followed without an account too, where there is a service to
                    // send them.
                    if hasNotifications || addsByEmail || connectsAssistants || shopsOffered {
                        SettingsGroup(title: localizer.text("native.deliveries")) {
                            if hasNotifications {
                                NavigationLink {
                                    NotificationSettingsView(embedded: true).handed(store, session, localizer)
                                } label: {
                                    SettingsRow(title: localizer.text("settings.deliveryUpdates"), symbol: "bell", value: notificationSummary, chevron: true)
                                }
                                .buttonStyle(.plain)
                            }
                            if addsByEmail {
                                if hasNotifications { settingsDivider }
                                Button { showingEmail = true } label: {
                                    SettingsRow(title: localizer.text("inbox.row"), symbol: "envelope", chevron: true)
                                }
                                .buttonStyle(.plain)
                                .accessibilityIdentifier("settings.addByEmail")
                            }
                            if connectsAssistants {
                                if hasNotifications || addsByEmail { settingsDivider }
                                Button { showingAssistants = true } label: {
                                    SettingsRow(title: localizer.text("assistants.row"), symbol: "globe", chevron: true)
                                }
                                .buttonStyle(.plain)
                                .accessibilityIdentifier("settings.assistants")
                            }
                            // Only where the server offers the account, or the guest, a shop to import from.
                            if shopsOffered {
                                if hasNotifications || addsByEmail || connectsAssistants { settingsDivider }
                                let line = shopsLine
                                Button { showingShops = true } label: {
                                    SettingsRow(title: localizer.text("shopImport.title"), symbol: "storefront",
                                                badge: localizer.text("inbox.experimental"), detail: line?.text,
                                                detailWarns: line?.warning ?? false, chevron: true)
                                }
                                .buttonStyle(.plain)
                                .accessibilityIdentifier("settings.shopImport")
                            }
                        }
                        .tint(settingsGreen)
                    }
                    if offersRelay { PushRelayToggle() }
                    else if !session.configuration.appNotifications {
                        Text(localizer.text("server.noAlerts")).font(.footnote).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    SettingsGroup(title: localizer.text("settings.preferences")) {
                        SettingsAppearancePicker(appearance: $appearance)
                        settingsDivider
                        SettingsLanguageRow()
                        settingsDivider
                        SettingsClockRow()
                        settingsDivider
                        SettingsDistanceRow()
                        settingsDivider
                        SettingsWeightRow()
                        settingsDivider
                        SettingsSwipeActionRow()
                        settingsDivider
                        SettingsMarkNewUpdatesRow()
                        // Not on a server with no model, where it would switch nothing.
                        if store.configuration.offersPeekAi {
                            settingsDivider
                            SettingsPeekAiRow()
                        }
                        if store.offersSettingsPostcode {
                            settingsDivider
                            SettingsDeliveryPostcodeRow()
                        }
                    }
                    SettingsGroup {
                        NavigationLink { accountPage.handed(store, session, localizer) } label: {
                            SettingsRow(title: accountTitle, chevron: true)
                        }
                        .buttonStyle(.plain)
                        .accessibilityIdentifier("settings.accountData")
                        settingsDivider
                        siteRows
                    }
                }
                .padding(24)
                .frame(maxWidth: 520)
                .frame(maxWidth: .infinity)
            }
            .sheetGround()
            .navigationTitle(localizer.text("settings.title"))
            .navigationBarTitleDisplayMode(.large)
            .navigationDestination(isPresented: $showingShops) {
                if let account = ShopImportStore.account(store.shopImportOwner) {
                    ShopImportPage(store: shopImport, account: account).handed(store, session, localizer)
                }
            }
            .navigationDestination(isPresented: $showingEmail) {
                AddByEmailPage(model: addByEmail, email: session.user?.email, linkBase: session.configuration.apiBaseURL)
                    .handed(store, session, localizer)
            }
            .navigationDestination(isPresented: $showingAssistants) {
                AssistantsPage(model: assistants).handed(store, session, localizer)
            }
            .sheet(isPresented: $showingHomePage) {
                SafariPage(url: session.configuration.homePageURL).ignoresSafeArea()
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(localizer.text("common.close")) { dismiss() }.disabled(working)
                }
            }
            .task {
                await store.refreshNotificationState()
                await store.loadNotificationPreferences()
            }
            .task(id: "\(session.user?.id.uuidString ?? "-") \(store.isGuest)") {
                addByEmail.configure(store.addByEmailClient())
                assistants.configure(store.assistantsClient())
                async let inbox: Void = addByEmail.load()
                async let connected: Void = assistants.load()
                async let shops: Void = readShops()
                _ = await (inbox, connected, shops)
            }
            .onChange(of: scenePhase) { _, phase in
                if phase == .active { Task { await addByEmail.reloadOnReturn() } }
            }
        }
        // Counted each time Settings opens with Import from shops, or it comes; once the server no longer offers it,
        // its page goes.
        .onChange(of: shopsOffered, initial: true) { _, shown in
            if shown { DeliveryAnalytics.shared.action("shop-import-row-shown") } else { showingShops = false }
        }
        // Add asked for a shop's page: Import from shops opens, once the server offers it, and pushes the page.
        .onChange(of: resumes.shop != nil && shopsOffered, initial: true) { _, asked in
            if asked { showingShops = true }
        }
        // One of Add's other ways asked for its page: it opens, once Settings shows its row.
        .onChange(of: ways.waiting(offers), initial: true) { _, way in
            guard way != nil, let way = ways.take() else { return }
            switch way {
            case .shops: showingShops = true
            case .emails: showingEmail = true
            case .chatgpt: showingAssistants = true
            }
        }
        .onChange(of: showingShops) { _, open in
            if open {
                beneathShops = DeliveryAnalytics.shared.screen
                DeliveryAnalytics.shared.view("shop-import")
            } else {
                leaveShops()
            }
        }
        .onDisappear(perform: leaveShops)
    }

    /// Add parcels by email, for an account from Settings' first frame, before the server answers: only a 404, from a
    /// server not set up for it, takes it away.
    private var addsByEmail: Bool { store.offersAccountPages && !addByEmail.unavailable }

    /// Assistants, on the same terms as Add parcels by email.
    private var connectsAssistants: Bool { store.offersAccountPages && !assistants.unavailable }

    /// Import from shops, where the server offers the account, or a guest, a shop to read from. Not in the demo, but for
    /// a preview.
    private var shopsOffered: Bool {
        shopImport.offersShops(to: ShopImportStore.account(store.shopImportOwner))
    }

    /// Whether Settings shows the row of one of Add's other ways, and its page has the account to read: pushed before
    /// Settings' read begins, the page would wait for a read the push cancels.
    private func offers(_ way: AddWay) -> Bool {
        switch way {
        case .shops: shopsOffered
        case .emails: addsByEmail && addByEmail.configured
        case .chatgpt: connectsAssistants && assistants.configured
        }
    }

    /// Import from shops' second line: a site in trouble, or when a shop was last read (`shopImportLine`), read as
    /// Settings shows again, as when its page goes back.
    private var shopsLine: (text: String, warning: Bool)? {
        guard let account = ShopImportStore.account(store.shopImportOwner) else { return nil }
        return shopImportLine(shopImport.offer(for: account)?.offeredShops ?? [], ShopConnections().connections(account),
                              localizer: localizer)
    }

    /// Which shops the server lets the account, or a guest, import from, kept for the launch (`ShopImportStore`).
    private func readShops() async {
        guard let account = store.shopImportOwner, let client = store.shopImportClient() else { return }
        await shopImport.read(account, client: client)
    }

    /// Back to the screen under Import from shops, as its page goes or Settings closes over it.
    private func leaveShops() {
        guard let beneath = beneathShops else { return }
        beneathShops = nil
        DeliveryAnalytics.shared.view(beneath)
    }
    #endif

    /// The site's landing, which the app itself never shows, the store's page for a review, and a mail to Peek, open at
    /// any time, under the version it would be about.
    @ViewBuilder private var siteRows: some View {
        Button { showingHomePage = true } label: {
            SettingsRow(title: localizer.text("app.homePage"), value: session.configuration.homePageURL.host(), chevron: true)
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("settings.homePage")
        settingsDivider
        // The store's own page: StoreKit's prompt may show nothing after a tap, so ReviewPrompt never asks from one.
        Button {
            DeliveryAnalytics.shared.action("review-link-open")
            openURL(AppConfiguration.reviewURL)
        } label: {
            SettingsRow(title: localizer.text("settings.rate"), chevron: true)
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(.isLink)
        .accessibilityIdentifier("settings.rate")
        settingsDivider
        Link(destination: AppConfiguration.feedbackURL()) {
            SettingsRow(title: localizer.text("settings.sendFeedback"),
                        detail: localizer.text("settings.version", ["version": AppConfiguration.version]), chevron: true)
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("settings.feedback")
    }

    /// Back to what the change shows: iOS closes the sheet. A Mac's Settings window stays open beside the window.
    private func finish() {
        #if os(iOS)
        dismiss()
        #endif
    }

    private var accountTitle: String {
        localizer.text(store.isDemo ? "settings.demoData" : store.isGuest ? "peek.onThisDevice" : "settings.accountData")
    }

    /// "Forget this parcel?", or how many.
    private var forgetQuestion: String {
        localizer.text("door.recents.forget.many", ["count": store.forgottenByForgetAll])
    }

    private var notificationSummary: String {
        guard store.notificationsEnabledOnDevice else { return localizer.text("settings.off") }
        if store.isGuest { return localizer.text(NotificationPreset.withoutAccount(store.deviceAlertPreset).titleKey) }
        guard let preferences = store.notificationPreferences else { return "" }
        return localizer.text(NotificationPreset.matching(preferences.enabledStages).titleKey)
    }

    /// An account's notifications, or those of the parcels followed without one where a service sends them.
    /// A server that can't notify the app says so in their place (`server.noAlerts`).
    private var hasNotifications: Bool { (!store.isGuest || store.tracksWithoutAccount) && session.configuration.appNotifications }
    /// On a server that can't notify the app itself, Peek's relay is offered where its notifications would be.
    private var offersRelay: Bool { (!store.isGuest || store.tracksWithoutAccount) && session.configuration.relayKey != nil }

    /// Nobody signed in gets the way to an account. On a Mac, Settings opens before anyone has.
    @ViewBuilder private var profile: some View {
        if session.isAuthenticated { account } else { signInOffer }
    }

    /// Nobody is signed in: what an account adds, and the way to one.
    private var signInOffer: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 5) {
                Text(localizer.text("link.account.title")).font(.headline)
                Text(localizer.text("link.keep.body")).font(.subheadline).foregroundStyle(Brand.secondaryText)
            }
            .fixedSize(horizontal: false, vertical: true)
            Button { unlock = .account } label: {
                FirstParcelPrimaryLabel(title: localizer.text("arrival.signInTitle"), symbol: nil)
            }
            .buttonStyle(TactileButtonStyle())
            .accessibilityIdentifier("settings.signIn")
        }
        .padding(18)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Brand.raised, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .overlay { RoundedRectangle(cornerRadius: 18, style: .continuous).strokeBorder(Brand.sheetLine(0.3), lineWidth: 0.75) }
    }

    private var account: some View {
        HStack(spacing: 11) {
            Text(accountInitial)
                .font(.caption.weight(.semibold))
                // The tile keeps its size, so its letter stops growing before it outgrows it.
                .dynamicTypeSize(...DynamicTypeSize.accessibility1)
                .frame(width: 37, height: 37)
                .foregroundStyle(Brand.color(light: "#695824", dark: "#E2D08D"))
                .background(Brand.color(light: "#F7EFC9", dark: "#49452A"), in: RoundedRectangle(cornerRadius: 12))
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 4) {
                Text(session.user?.email ?? localizer.text("app.demo")).font(.subheadline.weight(.medium)).textSelection(.enabled)
                if !store.isDemo { Text(localizer.text("account.signedIn")).font(.caption).foregroundStyle(Brand.secondaryText) }
            }
        }
        .padding(.bottom, 2)
    }

    private var accountPage: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                Text(store.isGuest ? localizer.text("native.guest.kept") : session.user?.email ?? localizer.text("app.demo"))
                    .font(.subheadline).foregroundStyle(Brand.secondaryText)
                accountData
                if !store.isDemo { serverGroup }
            }
            .buttonStyle(.plain)
            .padding(24)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
        }
        .sheetGround()
        .disabled(working)
        .interactiveDismissDisabled(working)
        .saysAloud(errorMessage)
        .navigationTitle(accountTitle)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar { if working { ToolbarItem(placement: .topBarTrailing) { ProgressView() } } }
    }

    /// The data kept, then the demo's, the device's or the account's own actions.
    @ViewBuilder private var accountData: some View {
        SettingsGroup(title: localizer.text("settings.yourData")) {
            Button {
                run { exportURL = try await store.exportAccount(); showingShareSheet = true }
            } label: { SettingsRow(title: localizer.text("account.export"), symbol: "square.and.arrow.up") }
            settingsDivider
            Link(destination: session.configuration.privacyURL) {
                SettingsRow(title: localizer.text("account.privacy"), symbol: "hand.raised", chevron: true)
            }
        }
        if store.isDemo {
            SettingsGroup(title: localizer.text("app.demo")) {
                Button { confirmingDemoReset = true } label: {
                    SettingsRow(title: localizer.text("native.resetDemo"), chevron: true)
                }
                settingsDivider
                Button { session.showWelcome(); finish() } label: {
                    SettingsRow(title: localizer.text("native.exitDemo"))
                }
            }
        } else if store.isGuest {
            // Parcels whose saved copy is lost and still to be read again are this iPhone's too, as are the orders kept
            // here: Forget all forgets them, as the web's does.
            if store.forgottenByForgetAll > 0 {
                SettingsGroup {
                    Button { confirmingForget = true } label: {
                        SettingsRow(title: localizer.text("door.recents.forgetAll"))
                    }
                    .accessibilityIdentifier("settings.forgetAll")
                }
            }
        } else {
            SettingsGroup {
                Button { run { try await store.signOut(); finish() } } label: {
                    SettingsRow(title: localizer.text("account.signOut"))
                }
            }
            Button { confirmation = ""; confirmingDeletion = true } label: {
                Text(localizer.text("account.delete"))
                    .font(.caption).foregroundStyle(Brand.warning)
                    .frame(minHeight: 44)
            }
        }
        if let errorMessage { Text(errorMessage).font(.subheadline).foregroundStyle(.red) }
    }

    /// Settings › Account & data › Advanced › Server, signed in, as a guest and signed out, but not in the demo.
    private var serverGroup: some View {
        SettingsGroup(title: localizer.text("server.advanced")) {
            let row = SettingsRow(title: localizer.text("server.title"),
                                  value: ServerSettingsView.name(of: session.configuration, localizer: localizer), chevron: true)
            Button { showingServer = true } label: { row }
                .sheet(isPresented: $showingServer) { ServerSheet() }
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("settings.server")
    }

    private var accountInitial: String {
        String((session.user?.email ?? "D").first ?? "D").uppercased()
    }

    private func run(_ operation: @escaping @MainActor () async throws -> Void) {
        guard !working else { return }
        working = true
        errorMessage = nil
        Task {
            do { try await operation() }
            catch { errorMessage = localizer.errorMessage(error) }
            working = false
        }
    }
}

#if os(macOS)
private struct ActivityShareSheet: View {
    let items: [Any]
    var body: some View {
        if let url = items.first as? URL { MacShareSheet(url: url) }
    }
}
#else
private struct ActivityShareSheet: UIViewControllerRepresentable {
    let items: [Any]
    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: items, applicationActivities: nil)
    }
    func updateUIViewController(_ uiViewController: UIActivityViewController, context: Context) {}
}
#endif

/// A web page a list or a row leads to, shown in a sheet.
struct SitePage: Identifiable {
    let url: URL
    var id: URL { url }
}

#if os(macOS)
/// A page of the site. For now the Mac opens it in the default browser, and the sheet closes again.
struct SafariPage: View {
    let url: URL
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        Color.clear
            .frame(width: 1, height: 1)
            .onAppear {
                NSWorkspace.shared.open(url)
                dismiss()
            }
    }
}
#else
/// A page of the site, read without leaving the app. It opens web addresses only.
struct SafariPage: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context: Context) -> SFSafariViewController {
        let controller = SFSafariViewController(url: url)
        controller.dismissButtonStyle = .close
        return controller
    }
    func updateUIViewController(_ controller: SFSafariViewController, context: Context) {}
}
#endif

private extension String {
    var cleaned: String { trimmingCharacters(in: .whitespacesAndNewlines).lowercased() }
}


let settingsGreen = Brand.color(light: "#688363", dark: "#97B084")

/// Peek's relay for a server that can't notify the app itself (`PushRelay`), in its Server settings and where its
/// notifications would be. Turning it off may fail while the server can't be reached; it then stays on and says why.
struct PushRelayToggle: View {
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @State private var relaying = false
    @State private var relayError: String?

    var body: some View {
        Group {
            SettingsGroup {
                Toggle(isOn: Binding(get: { session.configuration.pushRelay?.isOn == true }, set: use)) {
                    SettingsRow(title: localizer.text("server.relay"), detail: localizer.text("server.relayHint"), padded: false)
                }
                .rowToggle()
                .padding(15)
                .disabled(relaying)
                .accessibilityIdentifier("server.relay")
            }
            .tint(settingsGreen)
            if let relayError { Text(relayError).font(.subheadline).foregroundStyle(.red) }
        }
        .saysAloud(relayError)
    }

    private func use(_ on: Bool) {
        guard !relaying else { return }
        relaying = true
        relayError = nil
        Task {
            do { try await store.usePushRelay(on) } catch { relayError = localizer.errorMessage(error) }
            relaying = false
        }
    }
}

var settingsDivider: some View { Rectangle().fill(Brand.sheetLine(0.25)).frame(height: 0.5) }

/// A word that marks a group or a row, such as "New" or "Experimental".
struct SettingsBadge: View {
    let text: String

    var body: some View {
        Text(text.uppercased()).font(.caption2.weight(.bold)).tracking(0.4)
            .foregroundStyle(ExperimentalPalette.ochre)
            .padding(.horizontal, 7).padding(.vertical, 3)
            .background(ExperimentalPalette.ochreSurface, in: RoundedRectangle(cornerRadius: 7))
            .fixedSize()
    }
}

struct SettingsGroup<Content: View>: View {
    var title: String? = nil
    /// A word beside the title, such as "New".
    var badge: String? = nil
    @ViewBuilder let content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 9) {
            if let title {
                HStack(spacing: 8) {
                    Text(title.uppercased()).font(.caption2.weight(.medium)).tracking(1)
                        .foregroundStyle(Brand.secondaryText)
                    if let badge { SettingsBadge(text: badge) }
                }
                .padding(.leading, 2)
                .accessibilityElement(children: .combine)
                .accessibilityAddTraits(.isHeader)
            }
            VStack(spacing: 0) { content }
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Brand.raised, in: RoundedRectangle(cornerRadius: 16))
                .overlay(RoundedRectangle(cornerRadius: 16).stroke(Brand.sheetLine(0.25), lineWidth: 0.5))
        }
    }
}

struct SettingsRow: View {
    let title: String
    var symbol: String? = nil
    /// A word beside the title, such as "Experimental".
    var badge: String? = nil
    var detail: String? = nil
    /// The detail is a warning, in its orange.
    var detailWarns = false
    var value: String? = nil
    var chevron = false
    var padded = true

    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        // At the largest text sizes the value goes under the title, as in the system's settings,
        // and the symbol gives its room to the words.
        let stacked = dynamicTypeSize.isAccessibilitySize
        HStack(spacing: 11) {
            if let symbol, !stacked {
                Image(systemName: symbol).font(.system(size: 15, weight: .light))
                    .foregroundStyle(Brand.secondaryText).frame(width: 17)
            }
            VStack(alignment: .leading, spacing: 4) {
                if let badge {
                    // The badge follows the title, or goes under it when they don't fit side by side.
                    ViewThatFits(in: .horizontal) {
                        HStack(spacing: 8) { titleText; SettingsBadge(text: badge) }
                        VStack(alignment: .leading, spacing: 4) { titleText; SettingsBadge(text: badge) }
                    }
                } else {
                    titleText
                }
                if stacked, let value, !value.isEmpty {
                    // A value of one word, such as an address, gets smaller rather than break in the middle.
                    let oneWord = !value.contains(" ")
                    Text(value).font(.caption).foregroundStyle(Brand.secondaryText)
                        .lineLimit(oneWord ? 1 : nil).minimumScaleFactor(oneWord ? 0.5 : 1)
                        .fixedSize(horizontal: false, vertical: true)
                }
                if let detail {
                    Text(detail).font(.caption).foregroundStyle(detailWarns ? ExperimentalPalette.pickup : Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            Spacer(minLength: 4)
            if !stacked, let value, !value.isEmpty { Text(value).font(.caption).foregroundStyle(Brand.secondaryText).multilineTextAlignment(.trailing) }
            if chevron { Image(systemName: "chevron.right").font(.system(size: 10, weight: .light)).foregroundStyle(Brand.secondaryText) }
        }
        .padding(padded ? 15 : 0)
        .frame(minHeight: padded ? 54 : nil, alignment: .leading)
        .contentShape(Rectangle())
    }

    private var titleText: some View {
        Text(title).font(.subheadline).foregroundStyle(Brand.ink)
    }
}

private struct SettingsLanguageRow: View {
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        let name = localizer.language.nativeName
        SettingsPickerRow(title: localizer.text("language.label"), shown: name, spoken: name, selection: $localizer.language) {
            ForEach(AppLanguage.allCases) { language in Text(language.nativeName).tag(language) }
        }
    }
}

private struct SettingsDistanceRow: View {
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        SettingsPickerRow(title: localizer.text("settings.distanceUnits"), shown: shown(localizer.distance),
                          spoken: label(localizer.distance), selection: $localizer.distance) {
            ForEach(DistancePreference.allCases, id: \.self) { distance in Text(label(distance)).tag(distance) }
        }
        .accessibilityIdentifier("settings.distanceUnits")
    }

    /// Automatic names the unit the system measures in.
    private func label(_ distance: DistancePreference) -> String {
        switch distance {
        case .automatic: return localizer.text("settings.automatic", ["value": systemUnit])
        case .kilometres: return localizer.text("settings.kilometers")
        case .miles: return localizer.text("settings.miles")
        }
    }

    /// The closed picker's words: the unit's symbol, after "Auto" for Automatic.
    private func shown(_ distance: DistancePreference) -> String {
        switch distance {
        case .automatic: return localizer.text("settings.automaticShort", ["value": systemUnit])
        case .kilometres: return localizer.text("settings.kilometersShort")
        case .miles: return localizer.text("settings.milesShort")
        }
    }

    private var systemUnit: String {
        localizer.text(localizer.systemDistanceUnit == .miles ? "settings.milesShort" : "settings.kilometersShort")
    }
}

private struct SettingsWeightRow: View {
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        SettingsPickerRow(title: localizer.text("settings.weightUnits"), shown: shown(localizer.weight),
                          spoken: label(localizer.weight), selection: $localizer.weight) {
            ForEach(WeightPreference.allCases, id: \.self) { weight in Text(label(weight)).tag(weight) }
        }
        .accessibilityIdentifier("settings.weightUnits")
    }

    /// Automatic names the unit the system weighs in.
    private func label(_ weight: WeightPreference) -> String {
        switch weight {
        case .automatic: return localizer.text("settings.automatic", ["value": systemUnit])
        case .kilograms: return localizer.text("settings.kilograms")
        case .pounds: return localizer.text("settings.pounds")
        }
    }

    /// The closed picker's words: the unit's symbol, after "Auto" for Automatic.
    private func shown(_ weight: WeightPreference) -> String {
        switch weight {
        case .automatic: return localizer.text("settings.automaticShort", ["value": systemUnit])
        case .kilograms: return localizer.text("settings.kilogramsShort")
        case .pounds: return localizer.text("settings.poundsShort")
        }
    }

    private var systemUnit: String {
        localizer.text(localizer.systemWeightUnit == .pounds ? "settings.poundsShort" : "settings.kilogramsShort")
    }
}

/// The list's mark on parcels with updates since they were last opened: on or off, for the account where there is one.
private struct SettingsMarkNewUpdatesRow: View {
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        Toggle(isOn: Binding(get: { store.markNewUpdates }, set: { shown in
            store.setMarkNewUpdates(shown)
            DeliveryAnalytics.shared.action(shown ? "new-updates-on" : "new-updates-off")
        })) {
            SettingsRow(title: localizer.text("settings.markNewUpdates"), detail: localizer.text("settings.markNewUpdatesHint"), padded: false)
        }
        .rowToggle()
        .tint(settingsGreen)
        .padding(15)
        .accessibilityIdentifier("settings.markNewUpdates")
    }
}

#if os(iOS)
/// What swiping a card left does, on this device: archive it, or delete it once the same question as its page's is
/// answered. Not on a Mac, where cards don't swipe.
private struct SettingsSwipeActionRow: View {
    @EnvironmentObject private var localizer: Localizer
    @AppStorage(SwipeAction.storageKey) private var action = SwipeAction.defaultValue

    var body: some View {
        SettingsPickerRow(title: localizer.text("settings.swipeAction"), shown: label(action), spoken: label(action),
                          selection: Binding(get: { action }, set: { chosen in
                              guard chosen != action else { return }
                              action = chosen
                              DeliveryAnalytics.shared.action(chosen.settingEvent)
                          })) {
            ForEach(SwipeAction.allCases, id: \.self) { choice in Text(label(choice)).tag(choice) }
        }
        .accessibilityIdentifier("settings.swipeAction")
        // Counted each time Settings shows the row.
        .onAppear { DeliveryAnalytics.shared.action("swipe-action-shown") }
    }

    private func label(_ action: SwipeAction) -> String {
        localizer.text(action == .archive ? "settings.swipeArchive" : "settings.swipeDelete")
    }
}
#endif

/// Peek AI's own estimates on cards, pages and the widgets: on or off, for the account where there is one.
private struct SettingsPeekAiRow: View {
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @ScaledMetric(relativeTo: .subheadline) private var sparkle: CGFloat = 12

    var body: some View {
        Toggle(isOn: Binding(get: { store.showPeekAi }, set: { shown in
            store.setShowPeekAi(shown)
            DeliveryAnalytics.shared.action(shown ? "peek-ai-on" : "peek-ai-off")
        })) {
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 5) {
                    PeekAiSparkle().frame(width: sparkle, height: sparkle).accessibilityHidden(true)
                    Text(localizer.text("peekAi.name")).font(.subheadline)
                }
                .foregroundStyle(Brand.ink)
                Text(localizer.text("settings.peekAiHint")).font(.caption).foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .rowToggle()
        .tint(settingsGreen)
        .padding(15)
        .accessibilityIdentifier("settings.peekAi")
    }
}

/// The account's delivery postcode and its country, which Peek gives carriers that need a postcode or show more with
/// one, and which a carrier's postcode field starts from where it fits (`CarrierCatalog.settingsPostcode`). One field
/// holds the country, the postcode and, at its end, Save or the ✕ that forgets it.
private struct SettingsDeliveryPostcodeRow: View {
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    /// The country picked and the postcode typed; nil until the reader changes them, so the saved ones show.
    @State private var picked: String?
    @State private var typed: String?
    @State private var working = false
    @State private var message: Message?

    enum Message: Equatable { case saved, invalid(example: String), failed }

    private var saved: DeliveryPostcode? { store.settingsPostcode }

    /// The saved country, otherwise this device's, otherwise none until one is picked.
    private var country: String? {
        picked ?? saved?.country ?? CarrierCatalog.deviceCountry()?.uppercased().nonEmpty.flatMap {
            CarrierCatalog.countries.contains($0) ? $0 : nil
        }
    }

    private var postcode: String { typed ?? saved?.postcode ?? "" }

    private var example: String? { country.flatMap { CarrierCatalog.postcodeExamples[$0] } }

    private var changed: Bool {
        let value = DeliveryPostcode.printed(postcode)
        return country != nil && !value.isEmpty && (value != saved?.postcode || country != saved?.country)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            SettingsRow(title: localizer.text("settings.deliveryPostcode"), detail: localizer.text("settings.deliveryPostcodeHint"),
                        padded: false)
            HStack(spacing: 0) {
                countryMenu
                Divider().padding(.vertical, 10)
                TextField(placeholder: example ?? "", text: Binding(get: { postcode }, set: { value in
                    typed = value.uppercased()
                    if message != .saved { message = nil }
                }))
                .drawnField()
                .font(.body.monospacedDigit())
                .keyboardType(example?.contains(where: \.isLetter) == true ? .asciiCapable : .numbersAndPunctuation)
                .textInputAutocapitalization(.characters)
                .autocorrectionDisabled()
                .textContentType(.postalCode)
                .submitLabel(.done)
                .onSubmit { if changed { save() } }
                .accessibilityLabel(localizer.text("settings.deliveryPostcode"))
                .accessibilityIdentifier("settings.deliveryPostcode.field")
                .padding(12)
                fieldAction
            }
            .frame(minHeight: 44)
            .background(Brand.raised, in: RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(Brand.sheetLine(0.3), lineWidth: 0.7))
            if let message {
                Text(words(message)).font(.caption).foregroundStyle(message == .saved ? settingsGreen : .red)
            }
        }
        .saysAloud(message.map(words))
        .padding(15)
        .accessibilityIdentifier("settings.deliveryPostcode")
        // Counted each time Settings shows the row.
        .onAppear { DeliveryAnalytics.shared.action("delivery-postcode-shown") }
        // The confirmation is short.
        .task(id: message) {
            guard message == .saved else { return }
            try? await Task.sleep(for: .seconds(3))
            if !Task.isCancelled, message == .saved { message = nil }
        }
    }

    private func words(_ message: Message) -> String {
        switch message {
        case .saved: localizer.text("settings.deliveryPostcodeSaved")
        case .invalid(let example): localizer.text("settings.deliveryPostcodeInvalid", ["example": example])
        case .failed: localizer.text("notifications.error.save")
        }
    }

    /// At the field's end: Save once the postcode or its country is not what is saved, otherwise a ✕ that forgets the
    /// saved one, and a spinner while either is sent.
    @ViewBuilder private var fieldAction: some View {
        if working {
            ProgressView().controlSize(.small).padding(.trailing, 14)
        } else if changed {
            Button(action: save) {
                Text(localizer.text("settings.deliveryPostcodeSave"))
                    .font(.subheadline.weight(.medium))
                    .lineLimit(1)
                    .padding(.horizontal, 12).padding(.vertical, 6)
                    .foregroundStyle(Brand.onAccent)
                    .background(Brand.accent, in: Capsule())
                    .frame(minHeight: 44)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .fixedSize()
            .padding(.trailing, 7)
            .accessibilityIdentifier("settings.deliveryPostcode.save")
        } else if saved != nil {
            Button(action: forget) {
                Image(systemName: "xmark.circle.fill").foregroundStyle(.tertiary)
                    .frame(width: 40, height: 44).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(localizer.text("add.forgetPostcode"))
            .accessibilityIdentifier("settings.deliveryPostcode.forget")
        }
    }

    /// The countries by name, a check beside the one chosen; a globe while none is.
    private var countryMenu: some View {
        Menu {
            ForEach(CarrierCatalog.countriesByName(in: localizer.language), id: \.self) { code in
                let name = TrackingLocation.flag(code) + " " + TrackingLocation.countryName(code, language: localizer.language)
                Button {
                    picked = code
                    if message != .saved { message = nil }
                } label: {
                    if code == country { Label(name, systemImage: "checkmark") } else { Text(name) }
                }
            }
        } label: {
            HStack(spacing: 4) {
                if let country {
                    Text(TrackingLocation.flag(country))
                    Text(country).fontWeight(.medium).fixedSize()
                } else {
                    Image(systemName: "globe").foregroundStyle(Brand.secondaryText)
                }
                Image(systemName: "chevron.up.chevron.down")
                    .font(.caption2.weight(.semibold))
                    .foregroundStyle(Brand.secondaryText)
            }
            .foregroundStyle(Brand.ink)
            .padding(EdgeInsets(top: 12, leading: 12, bottom: 12, trailing: 10))
            .contentShape(Rectangle())
        }
        .tint(Brand.ink)
        #if os(macOS)
        .menuStyle(.button)
        .buttonStyle(.plain)
        .menuIndicator(.hidden)
        #endif
        .disabled(working)
        .accessibilityLabel(localizer.text("add.requirement.postcodeCountry"))
        .accessibilityValue(country.map { TrackingLocation.countryName($0, language: localizer.language) } ?? "")
        .accessibilityIdentifier("settings.deliveryPostcode.country")
    }

    /// Checks the shape here, as the server does, before sending; the server's answer becomes what the row shows.
    private func save() {
        guard changed, !working, let country else { return }
        let value = DeliveryPostcode.printed(postcode)
        guard DeliveryPostcode.fits(value) else {
            message = .invalid(example: DeliveryPostcode.example(for: country))
            return
        }
        run(DeliveryPostcode(postcode: value, country: country)) {
            message = .saved
            DeliveryAnalytics.shared.action("delivery-postcode-save")
        }
    }

    private func forget() {
        run(nil) {
            message = nil
            DeliveryAnalytics.shared.action("delivery-postcode-clear")
        }
    }

    private func run(_ value: DeliveryPostcode?, done: @escaping () -> Void) {
        working = true
        message = nil
        Task {
            defer { working = false }
            do {
                try await store.saveDeliveryPostcode(value)
                picked = nil
                typed = nil
                done()
            } catch {
                message = .failed
            }
        }
    }
}

/// The whole row opens its menu; on a Mac, the pop-up button at its end does. The choice sits under the row's name at the
/// largest text sizes. Closed, it shows in a word or two (`shown`) in the rows' small grey, on one line, as other rows
/// show their value; the menu names each choice in full, and VoiceOver reads the full name (`spoken`). A Mac's pop-up
/// button shows the full name.
struct SettingsPickerRow<Value: Hashable, Options: View>: View {
    let title: String
    let shown: String
    let spoken: String
    @Binding var selection: Value
    @ViewBuilder let options: () -> Options
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        #if os(macOS)
        row {
            Picker(title, selection: $selection, content: options)
                .labelsHidden().pickerStyle(.menu).tint(Brand.secondaryText)
        }
        #else
        row {
            HStack(spacing: 4) {
                Text(shown).font(.caption).lineLimit(1)
                Image(systemName: "chevron.up.chevron.down").font(.caption2)
            }
            .foregroundStyle(Brand.secondaryText)
            .frame(minHeight: 44)
        }
        .accessibilityHidden(true)
        // Over the row rather than around it: iOS lifts a menu's label into the menu, and the row's name would go.
        .overlay {
            Menu {
                Picker(title, selection: $selection, content: options)
            } label: {
                Color.clear.contentShape(Rectangle())
            }
            .accessibilityLabel(title)
            .accessibilityValue(spoken)
        }
        #endif
    }

    @ViewBuilder private func row(@ViewBuilder _ choice: () -> some View) -> some View {
        if dynamicTypeSize.isAccessibilitySize {
            VStack(alignment: .leading, spacing: 4) {
                Text(title).font(.subheadline)
                choice()
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(15)
        } else {
            HStack {
                Text(title).font(.subheadline)
                Spacer()
                choice()
            }
            .frame(minHeight: 54)
            .padding(.horizontal, 15)
        }
    }
}

private struct SettingsClockRow: View {
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        SettingsPickerRow(title: localizer.text("settings.timeFormat"), shown: shown(localizer.clock),
                          spoken: label(localizer.clock), selection: $localizer.clock) {
            ForEach(ClockPreference.allCases, id: \.self) { clock in Text(label(clock)).tag(clock) }
        }
        .accessibilityIdentifier("settings.clock")
    }

    /// Automatic names the clock the system writes on.
    private func label(_ clock: ClockPreference) -> String {
        switch clock {
        case .automatic:
            let system = localizer.text(localizer.systemUses24HourTime ? "settings.clock24" : "settings.clock12")
            return localizer.text("settings.automatic", ["value": system])
        case .twentyFourHour: return localizer.text("settings.clock24")
        case .twelveHour: return localizer.text("settings.clock12")
        }
    }

    /// The closed picker's words: "24 h" or "12 h", after "Auto" for Automatic.
    private func shown(_ clock: ClockPreference) -> String {
        switch clock {
        case .automatic:
            let system = localizer.text(localizer.systemUses24HourTime ? "settings.clock24Short" : "settings.clock12Short")
            return localizer.text("settings.automaticShort", ["value": system])
        case .twentyFourHour: return localizer.text("settings.clock24Short")
        case .twelveHour: return localizer.text("settings.clock12Short")
        }
    }
}

private struct SettingsAppearancePicker: View {
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    @Binding var appearance: AppAppearance

    var body: some View {
        // At the largest text sizes the choices stand one under the other, without their pictures,
        // so each name has the whole width.
        let layout = dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(spacing: 8))
            : AnyLayout(HStackLayout(spacing: 8))
        VStack(alignment: .leading, spacing: 13) {
            Text(localizer.text("native.appearance.title")).font(.subheadline)
            layout {
                ForEach(AppAppearance.allCases) { option in
                    Button {
                        appearance = option
                        DeliveryAnalytics.shared.action("appearance-change")
                    } label: {
                        VStack(spacing: 8) {
                            if !dynamicTypeSize.isAccessibilitySize {
                                miniature(option).frame(width: 60, height: 43)
                            }
                            Text(localizer.text(option.titleKey)).font(.caption)
                                .foregroundStyle(appearance == option ? Brand.ink : Brand.secondaryText)
                        }
                        .padding(.vertical, 10)
                        .frame(maxWidth: .infinity)
                        .background(Brand.sheet, in: RoundedRectangle(cornerRadius: 12))
                        .overlay(RoundedRectangle(cornerRadius: 12).stroke(appearance == option ? settingsGreen : Brand.sheetLine(0.25), lineWidth: appearance == option ? 1.5 : 0.5))
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(localizer.text(option.titleKey))
                    .accessibilityAddTraits(appearance == option ? .isSelected : [])
                    .accessibilityIdentifier("settings.appearance.\(option.rawValue)")
                }
            }
        }
        .padding(15)
        .accessibilityIdentifier("settings.appearance")
    }

    private func miniature(_ option: AppAppearance) -> some View {
        // The Dark and System pictures show the kraft palette in either appearance.
        let light = Color(hex: "#F2F4EB"), dark = Color(hex: "#1F1C17")
        let lightLine = Color(hex: "#DCE2D1"), darkLine = Color(hex: "#433F38")
        let edge = Color(hex: option == .dark ? "#57524A" : "#69755C")
        return ZStack(alignment: .top) {
            HStack(spacing: 0) {
                (option == .dark ? dark : light)
                (option == .light ? light : dark)
            }
            VStack(spacing: 4) {
                ForEach(0..<2) { _ in
                    HStack(spacing: 0) {
                        (option == .dark ? darkLine : lightLine)
                        (option == .light ? lightLine : darkLine)
                    }
                    .frame(height: 6).clipShape(RoundedRectangle(cornerRadius: 2))
                }
            }.padding(7)
        }
        .clipShape(RoundedRectangle(cornerRadius: 5))
        .overlay(RoundedRectangle(cornerRadius: 5).stroke(edge.opacity(0.35), lineWidth: 0.5))
        .accessibilityHidden(true)
    }
}

#if os(macOS)
/// A Mac's Settings window, where iOS has the Account sheet: General, Notifications (for an account, the demo, or the
/// parcels followed without one), Add parcels by email and Assistants for an account, Import from shops once the server
/// offers it to the account or to guests, then the account.
struct SettingsWindow: View {
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @StateObject private var addByEmail = AddByEmailModel()
    @StateObject private var assistants = AssistantsModel()
    @ObservedObject private var shopImport = ShopImportStore.shared
    /// The screen under Import from shops while its tab is open, which it goes back to.
    @State private var beneathShops: String?
    /// The tab shown: Import from shops' as a parcel's page asks for a site's sign-in, or Add for a shop's page
    /// (`ShopResumes`); the page one of Add's other ways asks for (`AddWays`).
    @State private var tab = SettingsTab.general
    @ObservedObject private var resumes = ShopResumes.shared
    @ObservedObject private var ways = AddWays.shared

    var body: some View {
        TabView(selection: $tab) {
            Tab(localizer.text("settings.general"), systemImage: "gearshape", value: .general) {
                GeneralSettings()
            }
            // Notifications come as pushes to an account, the demo's, or the parcels followed without one.
            if session.isAuthenticated || (store.isGuest && store.tracksWithoutAccount) {
                Tab(localizer.text("settings.deliveryUpdates"), systemImage: "bell.badge", value: .notifications) {
                    if session.configuration.appNotifications {
                        NotificationSettingsView(embedded: true).frame(height: 540)
                    } else if session.configuration.relayKey != nil {
                        VStack(alignment: .leading, spacing: 24) { PushRelayToggle() }
                            .padding(24).frame(width: 460)
                    } else {
                        Text(localizer.text("server.noAlerts")).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                            .padding(24).frame(width: 460)
                    }
                }
            }
            if addsByEmail {
                Tab(localizer.text("inbox.row"), systemImage: "envelope", value: .email) {
                    AddByEmailPage(model: addByEmail, email: session.user?.email, linkBase: session.configuration.apiBaseURL).frame(height: 540)
                }
            }
            if connectsAssistants {
                Tab(localizer.text("assistants.row"), systemImage: "globe", value: .assistants) {
                    AssistantsPage(model: assistants).frame(height: 540)
                }
            }
            // Only where the server lets the account, or guests, import from a shop, which it may still call Beta.
            if shopsOffered {
                Tab(localizer.text("shopImport.title"), systemImage: "storefront", value: .shops) {
                    if let account = ShopImportStore.account(store.shopImportOwner) {
                        NavigationStack { ShopImportPage(store: shopImport, account: account).handed(store, session, localizer) }
                            .frame(height: 540)
                            .onAppear {
                                beneathShops = DeliveryAnalytics.shared.screen
                                DeliveryAnalytics.shared.view("shop-import")
                            }
                            .onDisappear {
                                if let beneath = beneathShops { DeliveryAnalytics.shared.view(beneath) }
                                beneathShops = nil
                            }
                    }
                }
            }
            Tab(localizer.text("native.account"), systemImage: "person.crop.circle", value: .account) {
                AccountView().frame(height: 540)
            }
        }
        .frame(width: 560)
        .onChange(of: (resumes.pending != nil || resumes.shop != nil) && shopsOffered, initial: true) { _, asked in
            if asked { tab = .shops }
        }
        // One of Add's other ways asked for its page: its tab opens, once the window shows it.
        .onChange(of: ways.waiting(offers), initial: true) { _, way in
            guard way != nil, let way = ways.take() else { return }
            switch way {
            case .shops: tab = .shops
            case .emails: tab = .email
            case .chatgpt: tab = .assistants
            }
        }
        // The Account sheet's ground, under the window's toolbar rather than a sheet's edge.
        .environment(\.sheetEdgeLit, false)
        .task(id: "\(session.user?.id.uuidString ?? "-") \(store.isGuest)") {
            addByEmail.configure(store.addByEmailClient())
            assistants.configure(store.assistantsClient())
            async let inbox: Void = addByEmail.load()
            async let connected: Void = assistants.load()
            async let shops: Void = readShops()
            _ = await (inbox, connected, shops)
        }
        // Gmail's confirmation, sent while the reader was in Gmail, shows on coming back.
        .onReceive(NotificationCenter.default.publisher(for: NSApplication.didBecomeActiveNotification)) { _ in
            Task { await addByEmail.reloadOnReturn() }
        }
        // Counted each time the window opens with Import from shops' tab, or the tab comes.
        .onChange(of: shopsOffered, initial: true) { _, shown in
            if shown { DeliveryAnalytics.shared.action("shop-import-row-shown") }
        }
    }

    /// Add parcels by email, for an account from the window's first frame, before the server answers: only a 404, from
    /// a server not set up for it, takes its tab away.
    private var addsByEmail: Bool { store.offersAccountPages && !addByEmail.unavailable }

    /// Assistants, on the same terms as Add parcels by email.
    private var connectsAssistants: Bool { store.offersAccountPages && !assistants.unavailable }

    /// Import from shops, where the server offers the account, or a guest, a shop to read from. Not in the demo, but for
    /// a preview.
    private var shopsOffered: Bool {
        shopImport.offersShops(to: ShopImportStore.account(store.shopImportOwner))
    }

    /// Whether the window shows the tab of one of Add's other ways.
    private func offers(_ way: AddWay) -> Bool {
        switch way {
        case .shops: shopsOffered
        case .emails: addsByEmail
        case .chatgpt: connectsAssistants
        }
    }

    /// Which shops the server lets the account, or a guest, import from, kept for the launch (`ShopImportStore`).
    private func readShops() async {
        guard let account = store.shopImportOwner, let client = store.shopImportClient() else { return }
        await shopImport.read(account, client: client)
    }
}

/// The Mac's Settings window's tabs.
private enum SettingsTab: Hashable {
    case general, notifications, email, assistants, shops, account
}

/// How Peek looks and speaks, then its place in the menu bar and at login.
private struct GeneralSettings: View {
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @AppStorage(AppAppearance.storageKey) private var appearance = AppAppearance.defaultValue
    @AppStorage(MenuBarExtraSettings.shownKey) private var menuBarShown = true
    @State private var login = SMAppService.mainApp.status
    @State private var loginError: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            SettingsGroup(title: localizer.text("settings.preferences")) {
                SettingsAppearancePicker(appearance: $appearance)
                settingsDivider
                SettingsLanguageRow()
                settingsDivider
                SettingsClockRow()
                settingsDivider
                SettingsDistanceRow()
                settingsDivider
                SettingsWeightRow()
                settingsDivider
                SettingsMarkNewUpdatesRow()
                // Not on a server with no model, where it would switch nothing.
                if store.configuration.offersPeekAi {
                    settingsDivider
                    SettingsPeekAiRow()
                }
                if store.offersSettingsPostcode {
                    settingsDivider
                    SettingsDeliveryPostcodeRow()
                }
            }
            SettingsGroup {
                Toggle(isOn: $menuBarShown) {
                    SettingsRow(title: localizer.text("settings.menuBar"), symbol: "menubar.rectangle",
                                detail: localizer.text("settings.menuBarDescription"), padded: false)
                }
                .rowToggle()
                .padding(15)
                settingsDivider
                Toggle(isOn: Binding(get: { login == .enabled || login == .requiresApproval }, set: openAtLogin)) {
                    SettingsRow(title: localizer.text("settings.openAtLogin"), symbol: "power", padded: false)
                }
                .rowToggle()
                .padding(15)
                // Registered, but the person still has to allow it.
                if login == .requiresApproval {
                    VStack(alignment: .leading, spacing: 10) {
                        Text(localizer.text("settings.openAtLoginApproval"))
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                        Button(localizer.text("native.openSettings")) { SMAppService.openSystemSettingsLoginItems() }
                    }
                    .padding([.horizontal, .bottom], 15)
                }
            }
            .tint(settingsGreen)
            if let loginError { Text(loginError).font(.caption).foregroundStyle(.red) }
        }
        .padding(24)
        .frame(maxWidth: 520)
        .frame(maxWidth: .infinity)
        .sheetGround()
        .saysAloud(loginError)
        // The person may change it in System Settings meanwhile.
        .onReceive(NotificationCenter.default.publisher(for: NSApplication.didBecomeActiveNotification)) { _ in
            login = SMAppService.mainApp.status
        }
    }

    private func openAtLogin(_ on: Bool) {
        loginError = nil
        do {
            if on { try SMAppService.mainApp.register() } else { try SMAppService.mainApp.unregister() }
        } catch {
            loginError = localizer.errorMessage(error)
        }
        login = SMAppService.mainApp.status
    }
}
#endif

/// What the address typed in Server's sheet answered: nothing yet, a check under way, a server, or why not. A check
/// starts once typing pauses (`pause`), or at once on Go; a newer address cancels an older check, whose answer is dropped.
/// A server on the reader's local network waits for the system's question (`LocalNetworkPrivacy`).
@MainActor
final class ServerCheck: ObservableObject {
    enum Phase: Equatable {
        case idle
        case checking(URL)
        case found(ServerChoice)
        case refused(URL, ServerSetting.Failure)
    }

    @Published private(set) var phase: Phase = .idle
    /// The origin the address names, nil while it names none.
    private(set) var origin: URL?
    private let pause: Duration
    private let ask: (URL) async -> Result<InstanceResponse, ServerSetting.Failure>
    private var task: Task<Void, Never>?

    init(pause: Duration = .milliseconds(600),
         ask: @escaping (URL) async -> Result<InstanceResponse, ServerSetting.Failure> = { await ServerSetting.ask($0, localNetwork: .system) }) {
        self.pause = pause
        self.ask = ask
    }

    /// Another address: forgets the last answer and checks the new one once typing pauses.
    func edit(_ text: String) {
        let next = ServerSetting.origin(from: text)
        if next == origin, phase != .idle || task != nil { return }
        origin = next
        task?.cancel()
        task = nil
        phase = .idle
        guard let next else { return }
        let pause = pause
        task = Task { [weak self] in
            do { try await Task.sleep(for: pause) } catch { return }
            await self?.run(next)
        }
    }

    /// Go: checks the address now, unless it is being checked or has answered.
    func submit() {
        guard let origin else { return }
        switch phase {
        case .checking(let asked) where asked == origin: return
        case .found(let choice) where choice.origin == origin: return
        default: break
        }
        task?.cancel()
        task = Task { [weak self] in await self?.run(origin) }
    }

    private func run(_ asked: URL) async {
        guard !Task.isCancelled, asked == origin else { return }
        phase = .checking(asked)
        let answer = await ask(asked)
        guard !Task.isCancelled, asked == origin else { return }
        switch answer {
        case .success(let instance): phase = .found(ServerChoice(origin: asked, instance: instance))
        case .failure(let failure): phase = .refused(asked, failure)
        }
        task = nil
    }
}

/// The server the app works with, Peek's or another that runs its code, in a sheet of its own from Settings › Account &
/// data › Advanced › Server and from the sign-in. A card names the server in use; on Peek's, one field checks another
/// address as it is typed and offers to switch to it. On another server, its notifications and crash reports, another
/// server, and the way back. Switch leaves this server and makes the stores again for that one (`AppStores.switchServer`).
struct ServerSettingsView: View {
    @EnvironmentObject private var app: AppStores
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dismiss) private var dismiss
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @AppStorage(ServerSetting.crashReportsKey) private var crashReports = false
    @StateObject private var check = ServerCheck()
    @State private var address = ""
    @State private var choosingAnother = false
    @State private var confirming: Target?
    @State private var switching = false
    @State private var switchError: String?
    /// The system keeps the app from the server in use, on the reader's local network.
    @State private var heldBack = false
    /// How often the reader came back to the app, as from the system's question or from Settings.
    @State private var returns = 0

    /// Where Switch goes: another server, or back to Peek's (nil).
    private struct Target { let choice: ServerChoice? }

    private var onPeek: Bool { session.configuration.storageSuffix.isEmpty }
    private var currentName: String { Self.name(of: session.configuration, localizer: localizer) }

    /// The server the app works with, by name: Peek's, or the one chosen here.
    static func name(of configuration: AppConfiguration, localizer: Localizer) -> String {
        configuration.storageSuffix.isEmpty ? localizer.text("server.peek")
            : ServerSetting.storedChoice()?.instance.name ?? configuration.apiBaseURL.host ?? ""
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                #if os(macOS)
                // A Mac's sheet names itself in line with what it holds, rather than in a bar inset past its edge.
                Text(localizer.text("server.title")).font(.title3.weight(.semibold)).foregroundStyle(Brand.ink)
                    .accessibilityAddTraits(.isHeader)
                    .padding(.top, 12)
                    .padding(.bottom, 14)
                #endif
                currentCard
                if heldBack {
                    failureLine(.localNetwork).accessibilityIdentifier("server.heldBack")
                    settingsButton
                }
                if onPeek || choosingAnother {
                    anotherServer.padding(.top, 22)
                } else {
                    VStack(alignment: .leading, spacing: 16) {
                        // A server that can't notify the app may have Peek's relay pass its notices on.
                        if session.configuration.relayKey != nil { PushRelayToggle() }
                        SettingsGroup {
                            Toggle(isOn: $crashReports) {
                                SettingsRow(title: localizer.text("server.crashReports"), detail: localizer.text("server.crashReportsHint"),
                                            padded: false)
                            }
                            .rowToggle()
                            .padding(15)
                            .accessibilityIdentifier("server.crashReports")
                        }
                        .tint(settingsGreen)
                        SettingsGroup {
                            Button { choosingAnother = true } label: {
                                SettingsRow(title: localizer.text("server.useAnother"), chevron: true)
                            }
                            .accessibilityIdentifier("server.useAnother")
                        }
                    }
                    .padding(.top, 16)
                }
                if !onPeek {
                    Button { confirming = Target(choice: nil) } label: {
                        Text(localizer.text("server.usePeek")).font(.body.weight(.medium)).foregroundStyle(Brand.ink)
                            .frame(maxWidth: .infinity, minHeight: 44)
                            .contentShape(Rectangle())
                    }
                    .padding(.top, 12)
                    .accessibilityIdentifier("server.usePeek")
                }
                if let switchError {
                    Text(switchError).font(.subheadline).foregroundStyle(Brand.warning).padding(.top, 12)
                        .accessibilityIdentifier("server.error")
                }
            }
            .buttonStyle(.plain)
            .padding(.horizontal, 20)
            .padding(.top, 8)
            .padding(.bottom, 24)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
            .animation(reduceMotion ? nil : .snappy(duration: 0.25), value: check.phase)
            .animation(reduceMotion ? nil : .snappy(duration: 0.25), value: choosingAnother)
            .animation(reduceMotion ? nil : .snappy(duration: 0.25), value: heldBack)
        }
        .scrollBounceBehavior(.basedOnSize)
        .sheetGround()
        .disabled(switching)
        .interactiveDismissDisabled(switching)
        .saysAloud(switchError)
        .navigationTitle(localizer.text("server.title"))
        #if os(iOS)
        .navigationBarTitleDisplayMode(.inline)
        #else
        .toolbar(removing: .title)
        #endif
        .toolbar {
            ToolbarItem(placement: .cancellationAction) {
                Button { dismiss() } label: {
                    Label(localizer.text("common.close"), systemImage: "xmark")
                }
                .tint(Brand.ink)
                .disabled(switching)
                .accessibilityIdentifier("server.close")
            }
            if switching { ToolbarItem(placement: .primaryAction) { ProgressView().accessibilityIdentifier("server.working") } }
        }
        .onChange(of: crashReports) { _, _ in CrashReports.follow() }
        .onChange(of: address) { _, text in check.edit(text) }
        .onChange(of: check.phase) { _, phase in announce(phase) }
        .onChange(of: heldBack) { _, held in
            if held { AccessibilityNotification.Announcement(localizer.text(ServerSetting.Failure.localNetwork.messageKey)).post() }
        }
        .onReceive(NotificationCenter.default.publisher(for: PlatformApplication.didBecomeActiveNotification)) { _ in
            returns += 1
            check.returned()
        }
        .task(id: returns) {
            guard !ServerSetting.isPeeks(session.configuration) else { return }
            let answer = await ServerSetting.ask(session.configuration.apiBaseURL, localNetwork: .system)
            if !Task.isCancelled { heldBack = answer == .failure(.localNetwork) }
        }
        .alert(localizer.text("server.switchTitle", ["name": confirming.map(name) ?? ""]),
               isPresented: Binding(get: { confirming != nil }, set: { if !$0 { confirming = nil } }), presenting: confirming) { target in
            Button(localizer.text("common.cancel"), role: .cancel) {}
            Button(localizer.text("server.switch")) { switchServer(target) }
        } message: { _ in
            Text(localizer.text("server.switchBody"))
        }
    }

    /// The server in use: Peek's on its soft yellow with Peek's mark, another on the raised ground with Connected, unless
    /// the system keeps the app from it.
    private var currentCard: some View {
        let stacked = dynamicTypeSize.isAccessibilitySize
        let host = session.configuration.apiBaseURL.host ?? ""
        let names = VStack(alignment: .leading, spacing: 2) {
            Text(currentName).font(.headline).foregroundStyle(Brand.ink)
            Text(host).font(.footnote)
                .foregroundStyle(onPeek ? ExperimentalPalette.ochre : Brand.secondaryText)
                .lineLimit(stacked ? nil : 1)
        }
        let pill = onPeek
            ? ServerPill(text: localizer.text("server.inUse"), foreground: ExperimentalPalette.ochre, background: Brand.paper.opacity(0.6))
            : ServerPill(text: localizer.text("server.connected"), foreground: settingsGreen, background: settingsGreen.opacity(0.16), dot: true)
        return HStack(alignment: stacked ? .top : .center, spacing: 12) {
            Group {
                if onPeek { PeekMark(size: 42) } else { ServerTile(size: 42) }
            }
            if stacked {
                VStack(alignment: .leading, spacing: 8) { names; if !heldBack { pill } }
            } else {
                names
                Spacer(minLength: 8)
                if !heldBack { pill }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .background(onPeek ? Brand.yellowSoft : Brand.raised, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
        .overlay {
            if !onPeek { RoundedRectangle(cornerRadius: 20, style: .continuous).stroke(Brand.sheetLine(0.25), lineWidth: 0.5) }
        }
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("server.inUse")
    }

    /// Another server's address, what it answered, and Switch once it is a server the app can use.
    private var anotherServer: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(localizer.text("server.another").uppercased()).font(.caption2.weight(.medium)).tracking(1)
                .foregroundStyle(Brand.secondaryText)
                .padding(.leading, 2)
                .padding(.bottom, 9)
                .accessibilityAddTraits(.isHeader)
            addressField
            switch check.phase {
            case .idle:
                note(localizer.text("server.intro"))
            case .checking(let origin):
                note(localizer.text("server.checking", ["host": origin.host ?? ""]))
            case .refused(let origin, let failure):
                if failure == .tooOld {
                    ServerFoundRow(name: origin.host ?? "", peek: false, detail: nil, badge: localizer.text("server.olderBadge"))
                        .padding(.top, 10)
                }
                failureLine(failure).accessibilityIdentifier("server.failure")
                if failure == .localNetwork { settingsButton }
                if failure == .unreachable || failure == .localNetwork {
                    wideButton(localizer.text("common.retry")) { check.submitAgain() }
                        .accessibilityIdentifier("server.retry")
                }
            case .found(let choice):
                found(choice)
            }
        }
    }

    private func failureLine(_ failure: ServerSetting.Failure) -> some View {
        Label {
            Text(localizer.text(failure.messageKey))
        } icon: {
            Image(systemName: failure == .tooOld ? "info.circle" : "exclamationmark.triangle")
        }
        .font(.footnote)
        .foregroundStyle(Brand.warning)
        .padding(.top, 10)
        .padding(.horizontal, 3)
        .fixedSize(horizontal: false, vertical: true)
    }

    /// The way to Settings, where the reader allows the local network.
    private var settingsButton: some View {
        wideButton(localizer.text("native.openSettings")) { LocalNetworkPrivacy.openSettings() }
            .accessibilityIdentifier("server.openSettings")
    }

    private func wideButton(_ title: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title).font(.body.weight(.medium)).foregroundStyle(Brand.ink)
                .frame(maxWidth: .infinity, minHeight: 44)
                .background(Brand.sheetControl, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .padding(.top, 14)
    }

    private var addressField: some View {
        let refused: Bool = if case .refused(_, let failure) = check.phase { failure != .tooOld } else { false }
        return HStack(spacing: 6) {
            Text(verbatim: "https://").foregroundStyle(Brand.secondaryText).accessibilityHidden(true)
            TextField(localizer.text("server.address"), text: $address, prompt: Text(verbatim: "your-server.com").foregroundStyle(Brand.secondaryText))
                .drawnField()
                #if os(iOS)
                .keyboardType(.URL)
                .textInputAutocapitalization(.never)
                #endif
                .autocorrectionDisabled()
                .submitLabel(.go)
                .onSubmit { check.submit() }
                .accessibilityLabel(localizer.text("server.address"))
                .accessibilityIdentifier("server.address")
            switch check.phase {
            case .checking: ProgressView().controlSize(.small).accessibilityHidden(true)
            case .found: Image(systemName: "checkmark.circle").foregroundStyle(settingsGreen).accessibilityHidden(true)
            default: EmptyView()
            }
        }
        .font(.body)
        .padding(.horizontal, 14)
        .frame(minHeight: 50)
        .background(Brand.raised, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay {
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .stroke(refused ? Brand.warning : Brand.sheetLine(0.25), lineWidth: refused ? 1.5 : 0.5)
        }
    }

    @ViewBuilder private func found(_ found: ServerChoice) -> some View {
        let inUse = found.origin.host == session.configuration.apiBaseURL.host && found.origin.port == session.configuration.apiBaseURL.port
        let notifies = ServerSetting.isBuiltIn(found.origin, .builtIn) || ServerSetting.sendsAppNotifications(found.instance)
        ServerFoundRow(name: found.instance.name, peek: ServerSetting.isBuiltIn(found.origin, .builtIn),
                       detail: inUse || notifies ? found.origin.host : localizer.text("server.noAlerts"),
                       badge: inUse ? localizer.text("server.inUse") : nil)
            .padding(.top, 10)
            .accessibilityIdentifier("server.found")
        if !inUse {
            let target = ServerSetting.isBuiltIn(found.origin, .builtIn) ? localizer.text("server.peek") : found.instance.name
            Button { confirming = Target(choice: found) } label: {
                SignInPrimaryLabel(title: localizer.text("server.switchTo", ["name": target]), working: switching)
            }
            .buttonStyle(TactileButtonStyle())
            .padding(.top, 16)
            .accessibilityHint(localizer.text("server.signsOut"))
            .accessibilityIdentifier("server.switch")
            Text(localizer.text("server.signsOut")).font(.footnote).foregroundStyle(Brand.secondaryText)
                .frame(maxWidth: .infinity)
                .multilineTextAlignment(.center)
                .padding(.top, 10)
                .accessibilityHidden(true)
        }
    }

    private func note(_ text: String) -> some View {
        Text(text).font(.footnote).foregroundStyle(Brand.secondaryText)
            .fixedSize(horizontal: false, vertical: true)
            .padding(.top, 9)
            .padding(.horizontal, 3)
    }

    /// Says what the address answered, as the line under the field shows it.
    private func announce(_ phase: ServerCheck.Phase) {
        let text: String
        switch phase {
        case .idle: return
        case .checking(let origin): text = localizer.text("server.checking", ["host": origin.host ?? ""])
        case .found(let choice): text = localizer.text("server.found", ["name": choice.instance.name])
        case .refused(_, let failure): text = localizer.text(failure.messageKey)
        }
        AccessibilityNotification.Announcement(text).post()
    }

    private func name(_ target: Target) -> String {
        guard let choice = target.choice, !ServerSetting.isBuiltIn(choice.origin, .builtIn) else { return localizer.text("server.peek") }
        return choice.instance.name
    }

    private func switchServer(_ target: Target) {
        guard !switching else { return }
        switching = true
        switchError = nil
        Task {
            do {
                // The views are made again with the new stores, this one with them.
                try await app.switchServer(to: target.choice)
            } catch {
                switchError = localizer.errorMessage(error)
                switching = false
            }
        }
    }
}

extension ServerCheck {
    /// Try again: the same address, now.
    func submitAgain() {
        if case .refused = phase { phase = .idle }
        submit()
    }

    /// The reader is back in the app, where they may have just allowed the local network: a server that didn't answer is
    /// asked again.
    func returned() {
        switch phase {
        case .refused(_, .localNetwork), .refused(_, .unreachable): submitAgain()
        default: break
        }
    }
}

/// A server's tile beside its name: the rack on the control's ground.
private struct ServerTile: View {
    let size: CGFloat

    var body: some View {
        Image(systemName: "server.rack")
            .font(.system(size: size * 0.4, weight: .regular))
            .foregroundStyle(Brand.ink)
            .frame(width: size, height: size)
            .background(Brand.sheetControl, in: RoundedRectangle(cornerRadius: size * 0.3, style: .continuous))
            .accessibilityHidden(true)
    }
}

/// A word in a capsule beside the server's name: In use, Connected, Needs an update.
private struct ServerPill: View {
    let text: String
    let foreground: Color
    let background: Color
    var dot = false

    var body: some View {
        HStack(spacing: 5) {
            if dot { Circle().frame(width: 7, height: 7).accessibilityHidden(true) }
            Text(text).font(.caption.weight(.semibold))
        }
        .foregroundStyle(foreground)
        .padding(.horizontal, 9)
        .padding(.vertical, 4)
        .background(background, in: Capsule())
        .fixedSize()
    }
}

/// The server an address answered as: its name, a line under it, and a pill when it is in use or too old.
private struct ServerFoundRow: View {
    let name: String
    let peek: Bool
    let detail: String?
    let badge: String?

    var body: some View {
        HStack(spacing: 11) {
            if peek { PeekMark(size: 36) } else { ServerTile(size: 36) }
            VStack(alignment: .leading, spacing: 2) {
                Text(name).font(.subheadline.weight(.semibold)).foregroundStyle(Brand.ink)
                if let detail {
                    Text(detail).font(.caption).foregroundStyle(Brand.secondaryText).fixedSize(horizontal: false, vertical: true)
                }
            }
            Spacer(minLength: 4)
            if let badge { SettingsBadge(text: badge) }
        }
        .padding(12)
        .background(Brand.raised, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).stroke(Brand.sheetLine(0.25), lineWidth: 0.5))
        .accessibilityElement(children: .combine)
    }
}

/// Server's sheet, from Settings and from the sign-in, with its own Close.
struct ServerSheet: View {
    @EnvironmentObject private var app: AppStores
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        NavigationStack { ServerSettingsView().environmentObject(app).environmentObject(session).environmentObject(localizer) }
            .serverSheetDetents(halfHeight: session.configuration.storageSuffix.isEmpty && !dynamicTypeSize.isAccessibilitySize,
                                formSheet: DeviceIdiom.isPad)
    }
}

extension View {
    /// Server's sheet: on an iPhone, half the height on Peek's server at ordinary text sizes and the whole height
    /// otherwise; an iPad keeps its centred form sheet, which detents would turn into a bottom sheet; a Mac gives it a
    /// window-sized sheet.
    @ViewBuilder func serverSheetDetents(halfHeight: Bool, formSheet: Bool) -> some View {
        #if os(macOS)
        frame(minWidth: 460, minHeight: 460)
        #else
        if formSheet { self } else { presentationDetents(halfHeight ? [.medium, .large] : [.large]) }
        #endif
    }
}
