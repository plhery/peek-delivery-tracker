import SwiftUI
#if os(iOS)
import UIKit
#endif

struct ParcelDetailView: View {
    let parcelID: UUID
    let transition: Namespace.ID
    /// A made-up parcel, shown as a followed one would be. Nobody follows it, so nothing on it can be changed, shared or
    /// checked, and it asks nothing.
    var sample: Parcel?
    /// Set when the page stands beside the list rather than over it, and lets the parcel go when it leaves the list.
    var release: (() -> Void)?
    /// Told whether the page has something of its own open over it, which the list's keys then leave alone.
    var covering: Binding<Bool>?
    /// The deliveries are in front and the list has nothing open over it. Beside the list, the page asks for no rating
    /// while the list has something open, as the list asks for none while the page has.
    var listFree = true
    /// Someone opened the parcel. The one shown beside the list by itself, so that the column isn't empty, is not read.
    var chosen = true
    /// Opens Add with the number a mistyped one's note suggests, under the parcel's name. Without it, the note only
    /// names the number.
    var trackSuggested: ((_ number: String, _ label: String) -> Void)?

    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var links: ParcelLinkStore
    @EnvironmentObject private var invitation: FriendInvitationStore
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.keyboardInFront) private var keyboardInFront
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.appearsActive) private var appearsActive
    /// The card's globe, share and bell grow with the text, and their buttons with them, keeping the room around each.
    @ScaledMetric(relativeTo: .body) private var cardSymbol: CGFloat = 17
    private var cardButton: CGFloat { cardSymbol + 27 }

    @State private var showingTitleEditor = false
    @State private var editedTitle = ""
    @State private var copiedNumber: String?
    @State private var copiedPickupPoint = false
    @State private var working = false
    @State private var errorMessage: String?
    @State private var carrierEditor: CarrierEditorRequest?
    /// The carrier that couldn't be asked about the postcode just given, while the page says that Peek keeps trying.
    @State private var postcodeKeptFor: CarrierID?
    /// The list opened from "Do you know who delivers it?".
    @State private var pickingCarrier: CarrierAskPicking?
    /// The carrier its reader said delivers it, while it is being asked.
    @State private var askingCarrier: CarrierAsking?
    @State private var showingDeleteConfirmation = false
    @State private var notificationAnimation = 0
    @State private var showingMap = false
    @State private var showingShare = false
    @State private var showingAlerts = false
    @State private var peekAiSheet: PeekAiSheetRequest?
    @State private var emailOffer = DeliveryEmailOffer.Phase.open
    @State private var atlas: WorldAtlas?
    /// Where the delivering carrier's mark and the shop's pill stand on the card, which the map keeps clear of.
    @State private var lowerMarks: CGRect?
    /// The shop's pill stands beside the first mark, where the card takes no room for it.
    @State private var shopBeside = false
    /// Where the globe, share and bell buttons stand on the card, which the map's names keep clear of.
    @State private var buttonRow: CGRect?
    /// How tall the card's top row stands, which at the largest text sizes holds the buttons on a line of their own.
    @State private var headerHeight: CGFloat = 0
    /// How wide the card's top row stands, and the least the carriers' marks in it take without breaking a word of a name.
    @State private var headerWidth: CGFloat = 0
    @State private var marksLeast: CGFloat = 0
    /// How wide the page stands, which decides whether the history goes beside the card.
    @State private var pageWidth: CGFloat = 0

    @ObservedObject private var catalog = CarrierCatalog.shared
    @StateObject private var feedback = ParcelFeedbackModel()
    @StateObject private var note = ParcelNoteModel()
    @ObservedObject private var noteRequests = ParcelNoteRequests.shared
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
    @State private var editingNote = false
    /// The sheet was opened on a note that was there, and offers Delete note.
    @State private var noteExisted = false
    /// A note's file shown by Quick Look.
    @State private var noteFile: URL?
    /// The parcel whose line on a code from an email no carrier has confirmed was last counted as it showed.
    @State private var toVerifyCounted: UUID?
    /// The menu opened the question held back again (`ParcelFeedbackModel.reopen`): the page brings it into view.
    @State private var reportAsked = 0
    /// The page showed its parcel, so one missing since has left the list (`ParcelAbsence`).
    @State private var had = false
    /// The parcel whose "Already have it?" line under the quiet note was last counted as shown, once per opening.
    @State private var quietLineCounted: UUID?

    var body: some View {
        ZStack {
            ExperimentalBackdrop()
            if let parcel {
                let columns = ParcelPageColumns.fit(width: pageWidth, besideList: release != nil,
                                                    largeText: typeSize.isAccessibilitySize, history: showsHistory(parcel))
                ScrollViewReader { scroller in
                ScrollView {
                    VStack(spacing: 26) {
                        // Given the room, the history stands beside the card rather than under it.
                        let layout = columns
                            ? AnyLayout(HStackLayout(alignment: .top, spacing: ParcelPageColumns.gap))
                            : AnyLayout(VStackLayout(alignment: .leading, spacing: 20))
                        layout {
                            liveParcelPass(parcel, divided: !columns)
                                .frame(maxWidth: .infinity, alignment: .leading)
                            VStack(alignment: .leading, spacing: 20) {
                                if showsHistory(parcel) {
                                    ParcelJournal(parcel: parcel, tint: identity(parcel).ink,
                                                  checkingWith: check(parcel)?.sweeping == true ? checkedCarrier(parcel) : nil)
                                }
                                syncStatus(parcel, tint: identity(parcel).ink)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        .animation(reduceMotion ? nil : .easeInOut(duration: 0.2), value: emailOffer)
                        .padding(18)
                        .background(Brand.paper, in: RoundedRectangle(cornerRadius: 26))
                        // Below the page, on the ground it lies on, Pip asks whether it is right. Once its reader
                        // answered, nothing stands there until the parcel's next update, but the line naming the carrier
                        // to contact after an answer a delivery issue may lie behind; the menu opens it again. While
                        // its carrier is being checked on opening the question waits, then simply appears.
                        if feedback.standing, feedback.moment != .held || feedback.contactLine != nil,
                           check(parcel)?.sweeping != true {
                            ParcelFeedbackQuestionView(model: feedback)
                                .padding(.horizontal, 8)
                                .frame(maxWidth: 640 - 32)
                                .id(ParcelFeedbackQuestionView.place)
                        }
                    }
                    .padding(.horizontal, 16)
                    .frame(maxWidth: columns ? ParcelPageColumns.widest : 640)
                    .frame(maxWidth: .infinity)
                    .padding(.top, 10)
                    .padding(.bottom, 36)
                }
                .onChange(of: reportAsked) {
                    // The question comes in where the page ends, once it stands there again.
                    Task {
                        try? await Task.sleep(for: .milliseconds(100))
                        withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.35)) {
                            scroller.scrollTo(ParcelFeedbackQuestionView.place, anchor: .bottom)
                        }
                    }
                }
                }
                .scrollIndicators(.hidden)
                .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { pageWidth = $0 }
                .softTopEdge()
                #if DEBUG
                // The question stands where the page ends: a look at it starts there.
                .defaultScrollAnchor(ParcelFeedbackPreview.variant == nil ? nil : .bottom)
                #endif
            } else {
                AbsentParcelView(had: had)
            }
        }
        .onChange(of: parcel != nil, initial: true) { _, here in if here { had = true } }
        .background { if keyboard { keys } }
        .focusedSceneValue(\.parcelMenu, MenuBar.shown && keyboard ? parcelMenu : nil)
        .onChange(of: covered, initial: true) { _, covered in covering?.wrappedValue = covered }
        .onDisappear { covering?.wrappedValue = false }
        .parcelFeedback(feedback, busy: showingShare || showingAlerts || showingMap || carrierEditor != nil || pickingCarrier != nil
            || showingTitleEditor || showingDeleteConfirmation || errorMessage != nil || editingNote || noteFile != nil)
        // Whether the carrier its reader named for it turned out to have it, counted once its scans are here.
        .onChange(of: answeredCarrier, initial: true) { _, carrier in
            if let carrier, let parcel { CarrierPicks().settle(parcel.trackingNumber, answered: carrier) }
        }
        .onChange(of: parcel.flatMap(feedbackPage), initial: true) { _, page in
            feedback.show(page, through: parcel.map { store.feedbackClient(for: $0) })
        }
        // A "Yes" that was the moment to ask for a rating: once its thanks has gone and nothing else is over the page.
        .askingForReview(due: feedback.reviewDue, ready: reviewReady) { feedback.takeReviewMoment() }
        .navigationTitle(windowTitle)
        .navigationBarTitleDisplayMode(.inline)
        // The card says which parcel this is: no bar names the page over it.
        .toolbar(removing: .title)
        .navigationTransition(.zoom(sourceID: parcelID, in: transition))
        // Over the list, the page has the screen to itself; beside it, the tabs stay at hand.
        .toolbar(release == nil ? .hidden : .automatic, for: .tabBar)
        .toolbar {
            if let parcel, sample == nil {
                ToolbarItem(placement: .topBarTrailing) {
                    let items = ParcelMenuItem.menu(for: parcel, onCard: false, reader: store.viewerLink(for: parcel) != nil,
                                                    frozen: store.isFrozen(parcel),
                                                    help: catalog.helpLink(for: parcel, language: localizer.language)?.name,
                                                    report: feedback.standing && feedback.moment == .held,
                                                    notes: takesNote(parcel), own: store.ownsDelivery(parcel),
                                                    shopPage: store.offersShopPage(parcel))
                    Menu {
                        ParcelMenuButtons(items: items, busy: working, shortcuts: keyboard) { chose($0, on: parcel) }
                    } label: {
                        Image(systemName: "ellipsis")
                    }
                    .accessibilityLabel(localizer.text("detail.parcelActions"))
                    #if os(macOS)
                    .menuIndicator(.hidden)
                    #endif
                    // The menu opens with "Mark as delivered" or the shop's order page in it.
                    .onMenuOpen {
                        for item in items.joined() {
                            switch item {
                            case .markDelivered: DeliveryAnalytics.shared.action("parcel-mark-delivered-menu-shown")
                            case .shopPage: ShopOrderPage.shown(.parcel, shop: parcel.badgeShop)
                            default: break
                            }
                        }
                    }
                    // On an iPad the question is a popover: off the menu, not off the page, where it covered the list.
                    .parcelDeleteConfirmation(isPresented: $showingDeleteConfirmation, popover: .deleteParcel) { delete(parcel) }
                }
            }
        }
        .alert(localizer.text("native.errorTitle"), isPresented: Binding(
            get: { errorMessage != nil },
            set: { if !$0 { errorMessage = nil } }
        )) {
            Button(localizer.text("common.close"), role: .cancel) { errorMessage = nil }
        } message: {
            Text(errorMessage ?? "")
        }
        .task(id: needsMap) {
            guard needsMap, atlas == nil else { return }
            let loaded = await WorldAtlas.bundled.value
            withAnimation(.easeOut(duration: 0.5)) { atlas = loaded }
        }
        // The page in front of the reader shows the parcel's news: it is seen, as it opens and whenever more arrives.
        // The store sees it through, also once the page has closed.
        .onChange(of: unseenNews, initial: true) { _, news in
            guard let news, let id = parcel?.id else { return }
            Task { await store.markSeen(id, newsAt: news) }
        }
        .fullScreenCover(isPresented: $showingMap) {
            if let parcel, let atlas {
                ParcelMapScreen(
                    atlas: atlas, route: ParcelRoute(parcel: parcel, atlas: atlas, language: localizer.language),
                    stage: parcel.currentStage, returning: parcel.returnInProgress, accent: identity(parcel).ink
                )
                .environmentObject(localizer)
            }
        }
        .sheet(item: $carrierEditor) { request in
            if let parcel {
                ChangeCarrierView(parcel: parcel, initialCarrier: request.initialCarrier, asked: request.asked) { postcodeKeptFor = $0 }
                    .environmentObject(store)
                    .environmentObject(localizer)
            }
        }
        .sheet(isPresented: $showingShare) {
            if let parcel {
                ParcelShareSheet(parcel: parcel, client: store.shareClient(for: parcel), demo: store.isDemo)
                    .environmentObject(localizer)
            }
        }
        .sheet(isPresented: $showingAlerts) {
            if let parcel {
                ParcelAlertsSheet(parcelID: parcel.id)
                    .environmentObject(store)
                    .environmentObject(localizer)
            }
        }
        .sheet(item: $peekAiSheet) { _ in
            // The parcel as it is now: the sheet goes once its estimate does.
            PeekAiSheet(parcel: parcel)
                .environmentObject(store)
                .environmentObject(localizer)
        }
        .sheet(isPresented: $editingNote) {
            if let parcel {
                ParcelNoteSheet(parcel: parcel, model: note, guest: store.isGuest, existing: noteExisted,
                                open: { openNoteFile($0, of: parcel) }, saved: { editingNote = false }, deleted: { editingNote = false })
                    .environmentObject(store)
                    .environmentObject(localizer)
                    .quickLookPreview($noteFile)
            }
        }
        .quickLookPreview(editingNote ? .constant(nil) : $noteFile)
        .overlay(alignment: .bottom) { passingWord }
        .onChange(of: voiceOver, initial: true) { _, on in note.assisted = on }
        .onChange(of: [noteRequests.parcelID, parcel?.id], initial: true) { _, _ in
            guard let parcel, let asked = noteRequests.parcelID, asked == parcel.id || asked == parcelID else { return }
            noteRequests.parcelID = nil
            Task {
                // Once the page has come in.
                try? await Task.sleep(for: .milliseconds(450))
                openNote(parcel)
            }
        }
        // A removal waiting for its Undo is sent as the page goes, or the app.
        .onDisappear { note.commitNow() }
        .onChange(of: scenePhase) { _, phase in
            if phase == .background { note.commitNow() }
        }
        .task(id: parcel?.files?.map(\.expiresAt)) {
            if let parcel { await store.freshenNoteFiles(parcel) }
        }
        #if DEBUG
        .task {
            if ParcelSharePreview.variant != nil { showingShare = true }
        }
        #endif
        .parcelRenameAlert(isPresented: $showingTitleEditor, name: $editedTitle) { label in
            if let parcel { run { try await store.rename(parcel, label: label) } }
        }
    }

    private var parcel: Parcel? {
        sample ?? store.parcels.first {
            $0.id == parcelID || $0.carrierData?.originalPackageID == parcelID || $0.carrierData?.mergedPackageID == parcelID
        }
    }

    /// The news of the parcel on the page that the list still marks as new, while the reader is looking at the page:
    /// a parcel someone opened, in front with nothing over it, in the focused window on a Mac.
    private var unseenNews: String? {
        guard sample == nil, chosen, listFree, scenePhase == .active, appearsActive, !covered,
              let parcel, parcel.hasNewUpdate else { return nil }
        return parcel.newsAt
    }

    /// The check its opening brought forward, for a parcel of the account's own (`ParcelStore.parcelChecks`).
    private func check(_ parcel: Parcel) -> ParcelCheck? {
        sample == nil && !store.isFrozen(parcel) ? store.parcelChecks[parcel.id] : nil
    }

    /// The carrier a check on opening asks, as the page names it.
    private func checkedCarrier(_ parcel: Parcel) -> String {
        catalog.info(for: parcel.displayedCarrier, language: localizer.language).displayName
    }

    /// The page shows what the carrier answered: a carrier is being asked, or one has answered.
    private func showsHistory(_ parcel: Parcel) -> Bool {
        catalog.tracksAutomatically(parcel.activeTrackingCarrier) || parcel.hasCarrierUpdate
    }

    /// What the question at the end of the page is asked about, or nil while it asks nothing.
    private func feedbackPage(_ parcel: Parcel) -> ParcelFeedbackModel.Page? {
        // A copy no longer updated is past asking about, and a server that keeps no answers asks nothing.
        if store.isFrozen(parcel) || !store.configuration.asksParcelFeedback { return nil }
        // The demo's stories and the sample are made up: nothing is asked of them.
        var madeUp = store.isDemo || sample != nil
        #if DEBUG
        if ParcelFeedbackPreview.variant != nil { madeUp = false }
        #endif
        return ParcelFeedbackModel.Page(
            parcel: parcel, subject: .parcel(parcel.id), showsHistory: showsHistory(parcel), madeUp: madeUp,
            carrier: catalog.info(for: parcel.displayedCarrier, language: localizer.language).displayName,
            language: localizer.language, marks: sample == nil && store.markDeliveredItem(parcel) == .markDelivered
        )
    }

    /// The page could ask for a rating now (`ReviewPrompt`): it is in front of the reader with nothing over it, nothing
    /// said at its foot and no offer of the delivery email, and nothing in the app stands in the way.
    private var reviewReady: Bool {
        guard let parcel, sample == nil, listFree, scenePhase == .active, !covered, feedback.word == nil else { return false }
        if let email = store.deliveryEmail, emailOffer == .accepted || email.isOffered(on: parcel) { return false }
        return ReviewPrompt.settled(session: session, store: store, links: links, invitation: invitation)
    }

    /// The card, from its top left corner: where its map is drawn from.
    private static let cardSpace = "parcel-card"

    /// A scan has a place, so the card shows the route once the map data has loaded.
    private var needsMap: Bool { parcel?.trackingEvents.contains { $0.place != nil } ?? false }

    private func openMap() {
        DeliveryAnalytics.shared.action("parcel-map-open")
        showingMap = true
    }

    private func identity(_ parcel: Parcel) -> CarrierVisualIdentity {
        CarrierVisualIdentity.shown(for: parcel, catalog: catalog, localizer: localizer)
    }

    /// The card and what is known of the shipment, ruled off from the history under it when `divided`.
    private func liveParcelPass(_ parcel: Parcel, divided: Bool) -> some View {
        let branding = identity(parcel)
        let carrier = catalog.info(for: parcel.activeTrackingCarrier, language: localizer.language)
        // Handed from one carrier to another, or about to be, the card carries both marks and says who delivers, as its card in the list does.
        let delivering = parcel.deliveringCarrier
        let delivery = delivering.map { CarrierVisualIdentity.of($0, catalog: catalog, language: localizer.language) }
        // The shop it was bought from, in a pill beside the carrier or under it.
        let shop = parcel.badgeShop
        let placed = parcel.hasMappedPlace
        // Over its map, a second mark or the shop's pill under the first takes no room of its own: the card is taller by
        // theirs, all of it map. A pill beside the first mark adds nothing. At the largest text sizes they stand above the
        // buttons' line, which `lower` makes room for, and so they do in a card too narrow for the buttons beside a name
        // whole: a small phone with larger text.
        let stacks = typeSize.isAccessibilitySize
            || (marksLeast > 0 && headerWidth > 0 && headerWidth - (buttonRow?.width ?? 0) - 8 < marksLeast)
        let over = placed && !stacks
        let room = over ? ParcelPageMarks.room(delivery: delivery != nil, pillUnder: shop != nil && !shopBeside) : 0
        // The buttons' line under the marks pushes the map down by as much as it adds.
        let lower = stacks ? max(0, headerHeight - 44) : 0
        let deliveryLine = delivering.map {
            localizer.text(parcel.deliveryLineKey, ["carrier": catalog.info(for: $0, language: localizer.language).displayName])
        }
        // A made-up number has no page at its carrier, and neither has one a link hides.
        let trackingLinks = sample == nil && !parcel.trackingNumber.isEmpty ? parcel.linksBesideTrouble(catalog.trackingLinks(for: parcel, language: localizer.language)) : []
        let route = placed ? atlas.map { ParcelRoute(parcel: parcel, atlas: $0, language: localizer.language) } : nil
        let email = store.deliveryEmail
        // While the account's email is on, the bell opens the parcel's alerts instead of muting.
        let opensAlerts = email?.bellOpensAlerts(for: parcel) == true
        // Someone else's parcel, followed through its link: the link is shared as it is, and the carrier is theirs to change.
        let readerLink = store.viewerLink(for: parcel)
        // A lookup the service forgot is this iPhone's copy alone: nothing on it can be shared, changed or notified any more.
        let frozen = store.isFrozen(parcel)
        let editable = sample == nil && readerLink == nil && !frozen
        // Peek AI doubts the carrier's date: a "?" after it.
        let doubted = !frozen && localizer.parcelPeekAiDoubts(parcel, shown: store.showPeekAi)
        // While a check on opening runs the status and the arrival shimmer, with a line under the status from 10 seconds;
        // VoiceOver hears each of its states, the carrier's silence included.
        let check = self.check(parcel)
        let sweeping = check?.sweeping == true
        // A lookup without an account keeps its postcode off the parcel: the iPhone notes only whether it had one.
        let postcodeGiven = store.postcodeGiven(for: parcel)
        // Its page asks its owner for the house number its carrier needs, in place of the error that says so.
        let asksHouseNumber = editable && parcel.asksHouseNumber(catalog, linked: store.isGuest)
        // Or for the phone digits its carrier refused.
        let refusedDigits = editable && parcel.isActive ? parcel.refusedPhoneDigits : nil
        // Its carrier waits for the right address; a copy no longer updated asks nothing of its reader any more.
        let request = frozen ? nil : parcel.openRequest()

        // While the parcel waits, its pickup point gets a card; afterwards it is a plain fact.
        let waitingAt = parcel.currentStage == .readyForPickup ? PickupPoint(parcel.carrierData?.pickupPoint) : nil
        // Each part of the card, and each part after it, is its own AnyView. As one type the page nested so deep
        // that resolving it overflowed an iPhone's 1 MB main-thread stack, and 1.1.20 closed on opening any parcel.
        return VStack(alignment: .leading, spacing: 12) {
            AnyView(VStack(alignment: .leading, spacing: 16) {
                // The buttons sit a tap apart, as on the web, which leaves a long carrier name its line. At the
                // largest text sizes, and where it would break inside a word, the name takes the whole line, and the
                // buttons go under it.
                let header = stacks
                    ? AnyLayout(VStackLayout(alignment: .leading, spacing: 4)) : AnyLayout(HStackLayout(alignment: .firstMark, spacing: 0))
                AnyView(header {
                    // The delivering carrier's mark under the first mark, which stays where every card has it, and the
                    // shop's pill beside the first in the room before the buttons, or under the marks.
                    let marks = ParcelPageMarks(
                        identity: branding, delivery: delivery, shop: shop,
                        ink: placed ? branding.mapInk(backing: 0.07) : branding.ink, over: over, space: Self.cardSpace,
                        shopBeside: { shopBeside = $0 }
                    ) { lowerMarks = $0 }
                    if editable {
                        let label = [
                            localizer.text("detail.changeCarrierFrom", ["carrier": branding.fullName]),
                            deliveryLine,
                            shop.map { localizer.text("parcel.fromShop", ["shop": $0.name]) },
                        ].compactMap { $0 }.joined(separator: ". ")
                        Button { carrierEditor = CarrierEditorRequest() } label: {
                            // A finger's height, and all of it: beside a letter, the tap would open the map behind.
                            marks.contentShape(Rectangle().inset(by: -13))
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel(label)
                        // Voice Control answers to the carrier names the marks show, as well as to the label.
                        .accessibilityInputLabels([branding.name, delivery?.name, label].compactMap { $0 })
                        .layoutPriority(1)
                    } else {
                        marks.layoutPriority(1)
                    }
                    if !stacks { Spacer(minLength: 8) }
                    HStack(spacing: 0) {
                        if placed {
                            Button(action: openMap) {
                                Image(systemName: "globe")
                                    .font(.system(size: cardSymbol))
                                    .frame(width: cardButton, height: cardButton)
                                    .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                            .foregroundStyle(branding.ink.opacity(0.75))
                            .disabled(route == nil)
                            .accessibilityLabel(localizer.text("map.open"))
                        }
                        if let readerLink {
                            ShareLink(item: ParcelLinkRoute.address(id: readerLink)) {
                                Image(systemName: "square.and.arrow.up")
                                    .font(.system(size: cardSymbol * 16 / 17))
                                    .frame(width: cardButton, height: cardButton)
                                    .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                            .foregroundStyle(branding.ink.opacity(0.75))
                            .accessibilityLabel(localizer.text("link.shareAria"))
                        } else if sample == nil, !frozen {
                            Button { showingShare = true } label: {
                                Image(systemName: "square.and.arrow.up")
                                    .font(.system(size: cardSymbol * 16 / 17))
                                    .frame(width: cardButton, height: cardButton)
                                    .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                            .foregroundStyle(branding.ink.opacity(0.75))
                            .accessibilityLabel(localizer.text("link.shareAria"))
                        }
                        // Without an account, the bell turns the parcel's notifications on this iPhone off or on.
                        if sample == nil, !frozen {
                            Button {
                                if opensAlerts {
                                    showingAlerts = true
                                    return
                                }
                                let muting = !parcel.notificationsMuted
                                run {
                                    try await store.setMuted(parcel, muted: muting)
                                    notificationAnimation += 1
                                    Haptics.selection()
                                    AccessibilityNotification.Announcement(
                                        localizer.text(muting ? "detail.mutedAnnouncement" : "detail.unmutedAnnouncement")).post()
                                }
                            } label: {
                                ParcelNotificationBell(muted: opensAlerts ? parcel.allAlertsMuted : parcel.notificationsMuted,
                                                       trigger: notificationAnimation, size: cardSymbol * 18 / 17)
                                    .frame(width: cardButton, height: cardButton)
                                    .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                            .foregroundStyle(branding.ink.opacity(0.75))
                            .disabled(working)
                            .accessibilityLabel(localizer.text(opensAlerts ? "email.parcel.open"
                                : parcel.notificationsMuted ? "detail.unmute" : "detail.mute"))
                        }
                    }
                    .onGeometryChange(for: CGRect.self) { $0.frame(in: .named(Self.cardSpace)) } action: { buttonRow = $0 }
                }
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { headerHeight = $0 }
                .frame(maxWidth: .infinity, alignment: .leading)
                .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { headerWidth = $0 }
                .background(alignment: .topLeading) {
                    ZStack {
                        CarrierFleetMark.Narrowest(identity: branding)
                        if let delivery { CarrierFleetMark.Narrowest(identity: delivery) }
                    }
                    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { marksLeast = $0 }
                }
                .countsShopBadge(parcel, shop: sample == nil ? shop : nil, action: "shop-badge-page-shown"))
                AnyView(Group {
                    if placed {
                        // Room for the route engraved behind this part of the card.
                        Color.clear.frame(height: 68 + room).allowsHitTesting(false)
                    }
                    AutomaticCarrierNotice(parcel: parcel)
                    if editable, sample == nil, !store.isDemo, !store.isGuest {
                        SameParcelNotice(parcel: parcel, suggested: parcel.carrierData?.sameParcelAs.flatMap { id in
                            store.parcels.first { $0.id == id && !$0.isArchived }
                        }, tint: branding.ink, working: working) { answer in
                            run { try await store.answerSameParcel(parcel, answer) }
                        }
                    }
                    if editable, let needed = parcel.carrierData?.routing?.providerInputNeeded, !parcel.isArchived {
                        let refused = parcel.providerRefusedPostcode
                        let asked = refused == nil ? "detail.inputNeededAction" : "detail.editPostcode"
                        VStack(alignment: .leading, spacing: 8) {
                            Text(localizer.providerRequest(needed.provider, refused: refused))
                            Button(localizer.text(asked)) { carrierEditor = CarrierEditorRequest(asked: asked) }
                        }.font(.footnote)
                    }
                    if editable {
                        if let needed = parcel.inputNeededPrompt {
                            inputNeededPrompt(needed.carrier, text: needed.carrier == parcel.carrier
                                ? "detail.carrierInputNeeded" : "detail.inputNeeded", tint: branding.ink)
                        } else if parcel.carrierAsk == nil, let suggested = parcel.inputSuggestedPrompt {
                            switch suggested.field {
                            case .dpdPostcode:
                                inputNeededPrompt(suggested.carrier, text: "detail.inputSuggested", tint: branding.ink)
                            case .phoneDigits:
                                inputNeededPrompt(suggested.carrier, text: "detail.phoneDigitsSuggested", action: "detail.phoneDigitsAction",
                                                  tint: branding.ink)
                            }
                        } else if let shape = parcel.nonTrackingShape {
                            nonTrackingPrompt(shape, label: parcel.label, tint: branding.ink)
                        }
                    }
                })
                AnyView(Group {
                    HStack(alignment: .center, spacing: 18) {
                        let name = Text(parcel.label.nonEmpty ?? localizer.text("common.parcel"))
                            .font(.title2.weight(.semibold))
                            .fixedSize(horizontal: false, vertical: true)
                        // The name is tapped to change it, as the ••• menu's item does.
                        Group {
                            if sample == nil {
                                Button { chose(.rename, on: parcel) } label: { name.multilineTextAlignment(.leading) }
                                    .buttonStyle(.plain)
                                    .accessibilityHint(localizer.text("detail.editTitle"))
                            } else {
                                name
                            }
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        DeliveryPostageStamp(parcel: parcel, identity: branding, width: 50, appeared: true)
                    }
                    // A lookup's page without an account counts the postcode it asks its owner for, by why, as the
                    // website's does.
                    .task(id: editable && store.isGuest ? parcel.postcodeAsk : nil) {
                        guard editable, store.isGuest, let ask = parcel.postcodeAsk else { return }
                        DeliveryAnalytics.shared.action("parcel-link-postcode-shown", reason: ask)
                    }
                    let sender = parcel.carrierData?.senderName?.nonEmpty
                    if sender != nil || deliveryLine != nil {
                        VStack(alignment: .leading, spacing: 2) {
                            if let sender { Text(localizer.text("parcel.sender", ["sender": sender])) }
                            if let deliveryLine { Text(deliveryLine) }
                        }
                        .font(.caption).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                    }
                    if let postcode = parcel.refusedPostcode
                        ?? (parcel.carrierData?.dpdPostcodeVerified == false ? parcel.dpdPostcode?.nonEmpty : nil) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(localizer.text(parcel.refusedPostcode == nil ? "detail.postcodeNotVerified" : "detail.postcodeRefused",
                                                ["carrier": carrier.displayName, "postcode": postcode]))
                                .font(.caption).foregroundStyle(Brand.secondaryText)
                                .fixedSize(horizontal: false, vertical: true)
                            if parcel.archivedAt == nil, editable {
                                Button(localizer.text("detail.editPostcode")) { carrierEditor = CarrierEditorRequest(asked: "detail.editPostcode") }
                                    .font(.caption.weight(.semibold))
                            }
                        }
                    }
                    let namesPickup = parcel.asksPickupPostcode(catalog)
                    if editable, namesPickup || parcel.showsMoreWithPostcode(catalog, postcodeGiven: postcodeGiven) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(localizer.text(namesPickup ? "detail.postcodeNamesPickup" : "detail.postcodeShowsMore",
                                                ["carrier": catalog.info(for: parcel.carrier, language: localizer.language).displayName]))
                                .font(.caption).foregroundStyle(Brand.secondaryText)
                                .fixedSize(horizontal: false, vertical: true)
                            Button(localizer.text("detail.inputNeededAction")) {
                                carrierEditor = CarrierEditorRequest(asked: "detail.inputNeededAction")
                            }
                                .font(.caption.weight(.semibold))
                                .multilineTextAlignment(.leading)
                        }
                        // Counted as the website counts it: among a lookup's postcode asks without an account.
                        .task(id: namesPickup) {
                            guard namesPickup else { return }
                            if store.isGuest { DeliveryAnalytics.shared.action("parcel-link-postcode-shown", reason: "pickup") }
                            else { DeliveryAnalytics.shared.action("pickup-postcode-shown") }
                        }
                    } else if editable, parcel.showsMoreWithPhoneDigits(catalog, knowsInputs: store.knowsPhoneDigits(for: parcel),
                                                                         postcodeGiven: postcodeGiven) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(localizer.text("detail.phoneDigitsShowsMore",
                                                ["carrier": catalog.info(for: parcel.carrier, language: localizer.language).displayName]))
                                .font(.caption).foregroundStyle(Brand.secondaryText)
                                .fixedSize(horizontal: false, vertical: true)
                            Button(localizer.text("detail.phoneDigitsAction")) {
                                carrierEditor = CarrierEditorRequest(asked: "detail.phoneDigitsAction")
                            }
                                .font(.caption.weight(.semibold))
                                .multilineTextAlignment(.leading)
                        }
                    }
                    if let refusedDigits {
                        RefusedDigitsNote(carrier: catalog.info(for: parcel.carrier, language: localizer.language).displayName,
                                          digits: refusedDigits) {
                            carrierEditor = CarrierEditorRequest(asked: "detail.editPhoneDigits")
                        }
                    }
                    if asksHouseNumber {
                        HouseNumberAsk(carrier: catalog.info(for: parcel.carrier, language: localizer.language).displayName) {
                            carrierEditor = CarrierEditorRequest(asked: "detail.houseNumberAction")
                        }
                    }
                    // Its shop's site no longer read, and only this phone's reads follow it: why, and the way to read it again.
                    if sample == nil, let stopped = parcel.shopStopped, let site = parcel.shop?.site {
                        ShopStoppedNotice(parcel: parcel, pause: stopped, site: site, tint: branding.ink)
                    }
                    if frozen {
                        ParcelFlag(text: parcel.answeredAt.flatMap(DateParser.date).map {
                            localizer.text("link.frozen.banner", ["time": localizer.abbreviatedDateTime($0)])
                        } ?? localizer.text("link.frozen.label"), symbol: "info.circle", calm: true)
                    }
                })
                AnyView(Group {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(localizer.parcelStatus(parcel))
                            .font(.subheadline)
                            .checkSweep(sweeping)
                            .checkHeard(check.map { localizer.checkLine($0, carrier: checkedCarrier(parcel)) })
                        // The shop's word for where it stands, from its order page, apart from the carrier's: before the
                        // carrier's first scan, or once the shop cancelled it (`Parcel.shopSays`).
                        if let says = parcel.shopSays {
                            Text(localizer.shopStageLine(says, shop: shop))
                                .font(.caption).foregroundStyle(Brand.secondaryText)
                                .fixedSize(horizontal: false, vertical: true)
                                .accessibilityIdentifier("parcel.shopStage")
                                .onAppear { if sample == nil { ShopOrderPage.stageShown(parcel.id, shop: shop) } }
                        }
                        if check == .slow {
                            Text(localizer.checkLine(.slow, carrier: checkedCarrier(parcel)))
                                .font(.caption)
                                .fixedSize(horizontal: false, vertical: true)
                                .accessibilityHidden(true)
                        }
                        // A round that is over names its day in the status, and says no delivery was recorded since, in place of
                        // the estimate it passed (`parcelPageDate`).
                        if parcel.roundOver() {
                            Text(localizer.text("attention.noDeliveryYet")).font(.caption).foregroundStyle(Brand.secondaryText)
                                .accessibilityIdentifier("parcel.roundOver")
                        }
                        // A carrier that wrote its route ahead: that it posts a schedule.
                        if !frozen, let line = localizer.writtenAheadLine(for: parcel) {
                            Text(line).font(.caption).foregroundStyle(Brand.secondaryText)
                                .fixedSize(horizontal: false, vertical: true)
                                .accessibilityIdentifier("parcel.writtenAhead")
                        }
                        // Once Peek stopped checking it on its schedule, a second line says so.
                        if !frozen, let line = localizer.checksStoppedLine(for: parcel) {
                            Text(line).font(.caption).foregroundStyle(Brand.secondaryText)
                                .fixedSize(horizontal: false, vertical: true)
                                .accessibilityIdentifier("parcel.checksStopped")
                        }
                        if let date = localizer.parcelPageDate(parcel, frozen: frozen) {
                            if date.passed {
                                Text(date.text).font(.caption).foregroundStyle(Brand.secondaryText)
                                    .accessibilityIdentifier("parcel.wasExpected")
                            } else {
                                // Peek AI's doubt on the carrier's date: a "?" after it, and its card under this one says how often.
                                Text(date.text).font(.caption).fullDateHelp(localizer.parcelCompletionFullDate(parcel))
                                    .peekAiDoubt(doubted ? localizer.peekAiDoubtSaid : nil)
                                    .checkSweep(sweeping)
                            }
                        }
                        if !frozen, let collectBy = localizer.parcelCollectBy(parcel) {
                            Text(localizer.capitalized(collectBy)).font(.caption).checkSweep(sweeping)
                                .accessibilityIdentifier("parcel.collectBy")
                        }
                        // Or since when, after three weeks without a word from its carrier.
                        if !frozen, let longWait = localizer.parcelLongWait(parcel) {
                            Text(longWait).font(.caption).checkSweep(sweeping)
                                .accessibilityIdentifier("parcel.longWait")
                        }
                    }
                    .foregroundStyle(branding.ink)
                    .fixedSize(horizontal: false, vertical: true)
                    .countsRoundOver(parcel)
                    .countsCollectBy(parcel, shown: !frozen && localizer.parcelCollectBy(parcel) != nil)
                    .countsLongWait(parcel, shown: !frozen && localizer.parcelLongWait(parcel) != nil)
                    .countsReturning(parcel)
                    .countsWrittenAhead(parcel, shown: frozen ? nil : parcel.writtenAheadLine)
                    .countsPeekAiDoubt(parcel, shown: doubted)
                    // A label a day old or more: the sender still has the parcel, and the carrier can tell nothing until they hand it over;
                    // unless the carrier wrote the rest of its timeline ahead, whose line in the history says the rest are predictions.
                    if !parcel.isArchived, !frozen, parcel.awaitingHandover(), parcel.writtenAheadBy == nil {
                        Text(localizer.text("parcel.awaitingHandover",
                                            ["carrier": catalog.info(for: parcel.displayedCarrier, language: localizer.language).displayName]))
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    // A delivery its carrier writes on a schedule, or wrote in advance and its site now shows: those are
                    // estimates, and the seller or the carrier is who to ask.
                    if parcel.scheduledDelivery {
                        Text(catalog.estimatesNote(parcel.displayedCarrier, localizer: localizer))
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    // Under the line that says the carrier posts a schedule, only who to ask.
                    if !parcel.isArchived, !frozen, parcel.writtenDelivery, let writer = parcel.writtenAheadBy {
                        Text(catalog.estimatesNote(writer, localizer: localizer, askOnly: parcel.writtenAheadLine != nil))
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                            .accessibilityIdentifier("parcel.estimates")
                    }
                    // A return the carrier still scans on its way back stays returned, and Peek keeps following it. One in
                    // progress sends the reader to the sender.
                    if !parcel.isArchived, !frozen, parcel.returnShop == nil, parcel.heldReturn || parcel.returnInProgress {
                        Text(localizer.text(parcel.returnInProgress ? "link.returning" : "parcel.returnUnderWay",
                                            ["carrier": catalog.info(for: parcel.returningCarrier, language: localizer.language).displayName]))
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    if let waits = parcel.carrierWaits {
                        ParcelFlag(text: localizer.text((waits.recipientAction.map { ParcelAttention($0) }
                                                         ?? parcel.openRequest().map { ParcelAttention($0.kind) })?.localizationKey
                                                        ?? (waits.stage == .failedAttempt ? "attention.failed_attempt" : "attention.exception")),
                                   symbol: "exclamationmark.triangle")
                    }
                    if parcel.attention() == .generated {
                        ParcelFlag(text: localizer.text("attention.generated"), symbol: "exclamationmark.triangle")
                        Text(localizer.text("link.generated",
                                            ["carrier": catalog.info(for: parcel.displayedCarrier, language: localizer.language).displayName]))
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    ExperimentalJourneyRail(stage: parcel.currentStage, written: frozen ? nil : parcel.writtenAheadStep?.stage,
                                            returning: parcel.returnInProgress, sentBack: parcel.wasSentBack,
                                            toPoint: parcel.goesToPickupPoint,
                                            tint: branding.ink.opacity(0.45), compact: true)
                })
            }
            .padding(18)
            .coordinateSpace(.named(Self.cardSpace))
            .background(alignment: .top) {
                // A map that keeps clear of the second mark, the pill and the buttons waits to know where they stand, rather than moving
                // once it does.
                let marked = delivery != nil || shop != nil
                if let atlas, let route, !marked || lowerMarks != nil, buttonRow != nil,
                   !stacks || headerHeight > 0 {
                    // The title is written over the bottom of the map, so Pip stays above it.
                    RouteEngraving(atlas: atlas, route: route, stage: parcel.currentStage, returning: parcel.returnInProgress,
                                   identity: branding, floor: 160 + room + lower,
                                   covered: marked ? lowerMarks : nil, buttons: buttonRow, room: room + lower)
                        .frame(height: 176 + room + lower)
                        .clipShape(UnevenRoundedRectangle(topLeadingRadius: 18, topTrailingRadius: 18))
                        .contentShape(Rectangle())
                        .onTapGesture(perform: openMap)
                        .transition(.opacity)
                }
            }
            .cardEdge(RoundedRectangle(cornerRadius: 18))
            .background(branding.surface, in: RoundedRectangle(cornerRadius: 18)))

            // No carrier was found for it yet: its owner may say who delivers it, and that carrier is asked at once.
            if editable, let question = parcel.carrierAsk {
                AnyView(CarrierQuestionView(
                    question: question, reason: parcel.carrierAskReason(question.kind),
                    note: question.kind == .none ? "link.unknown.noFit" : parcel.unfoundForAWeek() ? "link.unknown.week" : nil,
                    parcelID: parcel.id, used: CarrierPickerSearch.usedCarriers(store.parcels, catalog: catalog),
                    asking: askingCarrier, disabled: working, picking: $pickingCarrier
                ) { askCarrier($0, spot: $1, reason: parcel.carrierAskReason(question.kind), of: parcel) })
            }

            AnyView(Group {
                // Peek AI's own estimate while it holds; none on a copy no longer updated.
                if store.showPeekAi, !frozen, parcel.shownPeekAi() != nil {
                    PeekAiPageCard(parcel: parcel) { peekAiSheet = $0 }
                }

                // Offered once, on a delivered parcel. Accepted, it stays as one line until the parcel is closed.
                if sample == nil, let email, emailOffer == .accepted || email.isOffered(on: parcel) {
                    DeliveryEmailOffer(address: email.address, phase: emailOffer,
                                       turnOn: { answerEmailOffer(true) }, notNow: { answerEmailOffer(false) })
                        .transition(DeliveryEmailOffer.leaving)
                }

                if let waitingAt {
                    pickupPointCard(waitingAt, of: parcel, identity: branding)
                }
                if let request {
                    DeliveryRequestNote(parcel: parcel, request: request, owner: readerLink == nil, tint: branding.ink)
                }
                if let words = parcel.carrierWords {
                    let says = catalog.info(for: parcel.quotedCarrier(else: parcel.activeTrackingCarrier), language: localizer.language).displayName
                    CarrierSaysNote(words: words, carrier: parcel.returnInProgress ? parcel.returnShop ?? says : says)
                }
                // A carrier known: without one, Peek is still finding who has the parcel, as its status says. A label waiting
                // for its handover has not gone quiet on the way: the card says the sender still has it.
                if !parcel.isArchived, !frozen, parcel.displayedCarrier != .unknown, parcel.attention() == .stalled, !parcel.awaitingHandover() {
                    // Under it, on a parcel the menu would mark, "Already have it?" marks it.
                    let marks = sample == nil && store.markDeliveredItem(parcel) == .markDelivered
                    ParcelQuietNote(parcel: parcel, tint: branding.ink,
                                    markDelivered: marks ? { markDelivered(parcel, from: "parcel-mark-delivered-quiet") } : nil)
                        .task(id: marks ? parcel.id : nil) {
                            guard marks, quietLineCounted != parcel.id else { return }
                            quietLineCounted = parcel.id
                            DeliveryAnalytics.shared.action("parcel-mark-delivered-quiet-shown")
                        }
                }
                // The reader's own note, after what Peek AI, the pickup point and the carrier say.
                // What a shop's email listed shows at its top, even with no note of the reader's: an account's parcels only.
                // So does the line on a code from an email that no carrier has confirmed yet, counted once for the parcel.
                let emailNote = takesNote(parcel) && store.takesEmailNote(parcel) ? parcel.emailNote : nil
                let toVerify = showsToVerify(parcel)
                if takesNote(parcel), note.shown(parcel) || emailNote != nil || toVerify {
                    ParcelNoteCard(text: note.text(of: parcel), files: note.files(of: parcel), fileURL: store.noteFileURL,
                                   edit: { openNote(parcel) }, open: { openNoteFile($0, of: parcel) },
                                   remove: { note.removeFile($0, of: parcel, in: store) },
                                   emailNote: emailNote, keepsEmailNote: !note.hidesText,
                                   changeEmailNote: { keep in try await changeEmailNote(of: parcel, keep: keep) },
                                   toVerify: toVerify)
                        .task(id: toVerify ? parcel.id : nil) {
                            guard toVerify else { return }
                            ParcelToVerify.countShown(parcel, counted: &toVerifyCounted) { DeliveryAnalytics.shared.action($0) }
                        }
                }
            })
            AnyView(Group {
                shipmentIdentity(parcel, links: trackingLinks, tint: branding.ink)
                if let details = parcel.carrierData {
                    let receivedBy = localizer.receivedBy(parcel), address = parcel.deliveryAddress
                    VStack(alignment: .leading, spacing: 10) {
                        if let charges = localizer.importCharges(parcel) {
                            VStack(alignment: .leading, spacing: 0) {
                                shipmentFact("detail.importCharges", value: charges.text)
                                if !frozen, let page = parcel.paymentPage {
                                    PaymentPageLink(parcel: parcel, page: page, tint: branding.ink)
                                }
                            }
                        }
                        if waitingAt == nil, let value = details.pickupPoint?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty {
                            shipmentFact(parcel.currentStage == .delivered ? "detail.collectedAt" : "detail.pickupPoint", value: value)
                        }
                        if let receivedBy { shipmentFact("detail.receivedBy", value: receivedBy) }
                        if let value = details.receiverName?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty {
                            shipmentFact("detail.recipient", value: value)
                        }
                        if let address { shipmentFact("detail.deliveryAddress", value: address) }
                        if let weight = details.weightKg, weight.isFinite, weight > 0 {
                            shipmentFact("detail.weight", value: localizer.weight(kilograms: weight))
                        }
                        if let value = details.dimensionsText?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty {
                            shipmentFact("detail.dimensions", value: localizer.dimensions(value))
                        }
                    }
                    .countsDeliveryFacts(parcel, receivedBy: receivedBy != nil, address: address != nil)
                }
                if catalog.tracksAutomatically(parcel.activeTrackingCarrier), !parcel.amazonShippingHistoryExpired,
                   let served = parcel.servedElsewhere {
                    // The carrier picked by hand refuses the number; the one that tracked it before still has news of it.
                    Text(localizer.text("detail.pickedCarrierSilent", [
                        "picked": carrier.displayName,
                        "carrier": catalog.info(for: served, language: localizer.language).displayName,
                    ]))
                    .font(.footnote).foregroundStyle(Brand.secondaryText)
                    .accessibilityIdentifier("parcel.pickedCarrierSilent")
                }
                if !catalog.tracksAutomatically(parcel.activeTrackingCarrier) || parcel.amazonShippingHistoryExpired {
                    VStack(alignment: .leading, spacing: 10) {
                        Text(localizer.text(parcel.amazonShippingHistoryExpired ? "add.amazonHistoryExpired" : catalog.trackingHintKey(for: parcel.activeTrackingCarrier), ["carrier": carrier.displayName]))
                            .font(.footnote).foregroundStyle(Brand.secondaryText)
                        if catalog.requiresAmazonAccount(parcel.activeTrackingCarrier) && !parcel.amazonShippingHistoryExpired,
                           let guide = catalog.amazonGuideURL(base: session.configuration.apiBaseURL, language: localizer.language) {
                            // The guide shows where Amazon names the carrier and number that track the parcel instead.
                            Link(destination: guide) {
                                HStack(spacing: 6) {
                                    Text(localizer.text("add.amazonGuide"))
                                    OutwardArrow()
                                }
                                .font(.footnote)
                                .frame(minHeight: 44, alignment: .leading)
                            }
                            .buttonStyle(.plain)
                            .foregroundStyle(branding.ink)
                            .accessibilityIdentifier("parcel.amazonGuide")
                        }
                        if editable, !catalog.requiresAmazonAccount(parcel.activeTrackingCarrier) && !parcel.amazonShippingHistoryExpired {
                            Button(localizer.text("detail.changeCarrier")) { carrierEditor = CarrierEditorRequest() }
                                .font(.footnote).foregroundStyle(branding.ink)
                        }
                    }
                } else if let trouble = parcel.shownCarrierTrouble {
                    // The carrier's own site is down for every parcel, not this one's fault: its page shows the reader so. One
                    // that refuses Peek's checks answers the reader there.
                    let name = catalog.info(for: trouble.carrier, language: localizer.language).displayName
                    Text(trouble.note(name, localizer: localizer))
                        .font(.footnote).foregroundStyle(Brand.secondaryText)
                        .countsRefusal(parcel, shown: trouble.refused)
                    if let url = trouble.trackingURL.flatMap(URL.init(string:)), ["https", "http"].contains(url.scheme) {
                        Link(destination: url) {
                            HStack(spacing: 6) {
                                Text(localizer.text("parcel.carrierOutageLink", ["carrier": name]))
                                OutwardArrow()
                            }
                            .font(.footnote)
                            .frame(minHeight: 44, alignment: .leading)
                        }
                        .buttonStyle(.plain)
                        .foregroundStyle(branding.ink)
                        .simultaneousGesture(TapGesture().onEnded {
                            trouble.countLink()
                            feedback.visited(name)
                        })
                    }
                } else if let error = parcel.syncError, !((asksHouseNumber || refusedDigits != nil) && error == "carrier:input_required") {
                    // A number the parcel's carrier refuses, whose shape and check digit name one other carrier: the warning names it.
                    let claiming = error == "carrier:refused_number"
                        ? catalog.claimingCarrier(for: parcel.trackingNumber, besides: parcel.carrier) : nil
                    let awaited = parcel.awaitedCarrier
                    Text(claiming.map { localizer.text("detail.refusedNumberLooksLike", [
                        "carrier": catalog.info(for: $0, language: localizer.language).displayName,
                    ]) } ?? awaited.map(localizer.waitingForCarrier) ?? localizer.trackingFailureMessage(error, website: catalog.hasWebsite(parcel.activeTrackingCarrier)))
                        .font(.footnote).foregroundStyle(Brand.warning)
                    if editable, ["carrier:input_required", "carrier:invalid_input"].contains(error), parcel.activeTrackingCarrier == parcel.carrier,
                       !catalog.requirements(for: parcel.carrier, trackingNumber: parcel.trackingNumber).isEmpty {
                        Button(localizer.text("detail.updateTrackingDetails")) {
                            carrierEditor = CarrierEditorRequest(asked: "detail.updateTrackingDetails")
                        }
                            .font(.footnote).foregroundStyle(branding.ink)
                    }
                    if editable, let claiming {
                        Button(localizer.text("detail.switchCarrier", [
                            "carrier": catalog.info(for: claiming, language: localizer.language).displayName,
                        ])) { switchCarrier(parcel, to: claiming) }
                            .font(.footnote.weight(.semibold)).foregroundStyle(branding.ink)
                            .disabled(working)
                    }
                    if editable, error == "carrier:refused_number" || parcel.stoppedWaiting {
                        Button(localizer.text("detail.changeCarrier")) { carrierEditor = CarrierEditorRequest() }
                            .font(.footnote).foregroundStyle(branding.ink)
                    }
                    // Two days on, its carrier still doesn't know or show the number: the parcel can go for good, as from the ••• menu.
                    if sample == nil, parcel.stoppedWaiting {
                        Button(localizer.text("detail.delete")) { showingDeleteConfirmation = true }
                            .font(.footnote).foregroundStyle(branding.ink)
                            .disabled(working)
                    }
                }
                if divided { Divider() }
            })
        }
        .accessibilityElement(children: .contain)
    }

    /// Recognition found the carrier, the number points to one, or the parcel's own carrier needs the postcode to find it;
    /// or the number points to a carrier that shows it only with the last 4 digits of a phone. `action` opens the carrier
    /// change on that carrier, its field ready.
    private func inputNeededPrompt(_ carrier: CarrierID, text key: String, action: String = "detail.inputNeededAction",
                                   tint: Color) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(localizer.text(key, [
                "carrier": catalog.info(for: carrier, language: localizer.language).displayName,
            ]))
            .font(.footnote)
            .fixedSize(horizontal: false, vertical: true)
            Button {
                carrierEditor = CarrierEditorRequest(initialCarrier: carrier, asked: action)
            } label: {
                Text(localizer.text(action))
                    .font(.footnote.weight(.semibold))
                    .frame(minHeight: 44, alignment: .leading)
                    .contentShape(Rectangle())
            }
            .buttonStyle(TactileButtonStyle())
        }
        .foregroundStyle(tint)
        .accessibilityElement(children: .contain)
    }

    /// A number that looks like a shop's order number, an order reference or a shipping container's, one carrier's
    /// with a character missing or one too many, a post's with a digit, or is shorter than tracking numbers are: where
    /// the tracking number is, or that it may be mistyped, and the way to choose the carrier. A digit typed twice names
    /// the number without it, with a way to add that one.
    private func nonTrackingPrompt(_ shape: NonTrackingShape, label: String, tint: Color) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            switch shape {
            case .order(let shop):
                // Counted once as it shows, by shop, never with the number, as the Shein package number's.
                Text(NonTrackingShape.orderNote(shop, localizer: localizer))
                    .onAppear { DeliveryAnalytics.shared.action("parcel-order-hint-\(shop)") }
            case .sheinPackage:
                Text(localizer.text("link.notTracking.sheinPackage"))
                    .onAppear { DeliveryAnalytics.shared.action("parcel-shein-package-hint") }
            case .orderReference:
                Text(localizer.text("link.notTracking.orderReference"))
                    .onAppear { DeliveryAnalytics.shared.action("parcel-order-reference-hint") }
            case .container:
                Text(localizer.text("link.notTracking.container"))
            case .mistyped(let carrier, _, _, let suggestion?):
                Text(localizer.text("link.notTracking.extraSuggested", [
                    "carrier": catalog.info(for: carrier, language: localizer.language).displayName, "number": suggestion,
                ]))
                if let trackSuggested {
                    Button {
                        DeliveryAnalytics.shared.action("parcel-track-suggested")
                        trackSuggested(suggestion, label)
                    } label: {
                        Text(localizer.text("link.notTracking.trackSuggested", ["number": suggestion]))
                            .font(.footnote.weight(.semibold))
                            .frame(minHeight: 44, alignment: .leading)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(TactileButtonStyle())
                }
            case .mistyped(let carrier, let change, let postal, nil):
                Text(localizer.text(NonTrackingShape.mistypedKey(change, postal: postal),
                                    ["carrier": catalog.info(for: carrier, language: localizer.language).displayName]))
            case .short:
                Text(localizer.text("link.notTracking.short"))
            }
            Button {
                carrierEditor = CarrierEditorRequest()
            } label: {
                Text(localizer.text("link.chooseCarrier"))
                    .font(.footnote.weight(.semibold))
                    .frame(minHeight: 44, alignment: .leading)
                    .contentShape(Rectangle())
            }
            .buttonStyle(TactileButtonStyle())
        }
        .font(.footnote)
        .fixedSize(horizontal: false, vertical: true)
        .foregroundStyle(tint)
        .accessibilityElement(children: .contain)
    }

    /// Where the parcel waits for collection and when that point is open, with a way to get there.
    private func pickupPointCard(_ point: PickupPoint, of parcel: Parcel, identity: CarrierVisualIdentity) -> some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .top, spacing: 12) {
                if !typeSize.isAccessibilitySize {
                    Image(systemName: "storefront")
                        .font(.system(size: 17))
                        .foregroundStyle(identity.ink)
                        .frame(width: 40, height: 40)
                        .background(identity.surface, in: RoundedRectangle(cornerRadius: 12))
                        .accessibilityHidden(true)
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text(localizer.text("detail.pickupPoint")).font(.caption).foregroundStyle(Brand.secondaryText)
                    Text(point.name).font(.callout.weight(.semibold))
                    if let address = point.address {
                        Text(address).font(.footnote)
                    }
                    if parcel.pickupHours != nil { PickupHoursText(parcel: parcel) }
                }
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityElement(children: .combine)
            }
            // Side by side while each label reads on one line in its half; otherwise, as at the largest text sizes, one
            // under the other, each across the card.
            ViewThatFits(in: .horizontal) {
                if !typeSize.isAccessibilitySize {
                    EqualWidthRow(spacing: 8) { pickupButtons(point, identity: identity, oneLine: true) }
                }
                VStack(spacing: 8) { pickupButtons(point, identity: identity, oneLine: false) }
            }
        }
        .padding(16)
        .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(identity.ink.opacity(0.18)))
        .accessibilityElement(children: .contain)
    }

    @ViewBuilder private func pickupButtons(_ point: PickupPoint, identity: CarrierVisualIdentity, oneLine: Bool) -> some View {
        Button {
            DeliveryAnalytics.shared.action("parcel-pickup-directions")
            if let url = point.mapsURL { openURL(url) }
        } label: {
            Label(localizer.text(point.address == nil ? "detail.pickupShowOnMap" : "detail.pickupDirections"),
                  systemImage: point.address == nil ? "magnifyingglass" : "location.fill")
                .font(.subheadline.weight(.semibold))
                .lineLimit(oneLine ? 1 : nil)
                .padding(.horizontal, 10)
                .frame(maxWidth: .infinity, minHeight: 44)
                .foregroundStyle(identity.surface)
                .background(identity.ink, in: RoundedRectangle(cornerRadius: 12))
                .contentShape(RoundedRectangle(cornerRadius: 12))
        }
        .buttonStyle(TactileButtonStyle())
        if point.address != nil {
            Button { copyPickupPoint(point) } label: {
                // It keeps the size of its own words while it says it copied them, so the buttons stay where they are.
                Label(localizer.text("detail.pickupCopyAddress"), systemImage: "doc.on.doc")
                    .opacity(copiedPickupPoint ? 0 : 1)
                    .overlay {
                        if copiedPickupPoint { Label(localizer.text("detail.copied"), systemImage: "checkmark").fixedSize() }
                    }
                    .font(.subheadline)
                    .lineLimit(oneLine ? 1 : nil)
                    .padding(.horizontal, 10)
                    .frame(maxWidth: .infinity, minHeight: 44)
                    .foregroundStyle(.primary)
                    .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(Color.secondary.opacity(0.3)))
                    .contentShape(RoundedRectangle(cornerRadius: 12))
            }
            .buttonStyle(TactileButtonStyle())
            .accessibilityLabel(localizer.text(copiedPickupPoint ? "detail.copied" : "detail.pickupCopyAddress"))
        }
    }

    private func copyPickupPoint(_ point: PickupPoint) {
        DeliveryAnalytics.shared.action("parcel-pickup-copy", .success)
        Clipboard.string = point.query
        Haptics.success()
        copiedPickupPoint = true
        AccessibilityNotification.Announcement(localizer.text("detail.copied")).post()
        Task {
            try? await Task.sleep(for: .seconds(2))
            copiedPickupPoint = false
        }
    }

    private func shipmentFact(_ key: String, value: String) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(localizer.text(key)).font(.caption2).foregroundStyle(Brand.secondaryText)
            Text(value).font(.footnote).fixedSize(horizontal: false, vertical: true)
        }
    }

    private func shipmentIdentity(_ parcel: Parcel, links: [ParcelTrackingLink], tint: Color) -> some View {
        // A number the link of someone else's parcel hides is not shown.
        let numbers = parcel.trackingNumbers.filter { !$0.number.isEmpty }
        let pages = ParcelTrackingLink.byNumber(links, numbers: numbers)
        return VStack(alignment: .leading, spacing: 0) {
            // At the largest text sizes the number takes the line, and its button goes under it.
            let row = typeSize.isAccessibilitySize
                ? AnyLayout(VStackLayout(alignment: .leading, spacing: 0)) : AnyLayout(HStackLayout(alignment: .center, spacing: 8))
            ForEach(Array(numbers.enumerated()), id: \.element.number) { index, entry in
                row {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(parcel.trackingNumberLabel(entry, localizer: localizer))
                            .font(.caption2).foregroundStyle(Brand.secondaryText)
                        Text(CarrierCatalog.format(entry.number, carrier: entry.carrier))
                            .font(.system(.caption, design: .monospaced))
                            .fixedSize(horizontal: false, vertical: true)
                            .textSelection(.enabled)
                    }
                    if !typeSize.isAccessibilitySize { Spacer(minLength: 0) }
                    Button { copy(entry.number, carrier: entry.carrier) } label: {
                        let symbol = copiedNumber == entry.number ? "checkmark" : "doc.on.doc"
                        if typeSize.isAccessibilitySize {
                            // Under the number, the button says what it does.
                            Label { WholeWords(localizer.text(copiedNumber == entry.number ? "detail.copied" : "detail.copyTracking")) } icon: { Image(systemName: symbol) }
                                .font(.footnote)
                                .frame(minHeight: 44).contentShape(Rectangle())
                        } else {
                            Image(systemName: symbol)
                                .font(.system(size: 14, weight: .regular))
                                .frame(width: 44, height: 44).contentShape(Rectangle())
                        }
                    }
                    .buttonStyle(.plain).foregroundStyle(Brand.secondaryText)
                    .accessibilityLabel(localizer.text(copiedNumber == entry.number ? "detail.copied" : "detail.copyTracking")
                        + (numbers.count > 1 ? " — " + parcel.trackingNumberLabel(entry, localizer: localizer) : ""))
                }
                carrierLinks(pages.own[index], of: parcel, own: true, tint: tint)
            }
            carrierLinks(pages.loose, of: parcel, own: false, tint: tint)
        }
        .padding(.horizontal, 2)
    }

    /// The carriers' own pages, each with what it is to the parcel where that needs saying (`trackingLinkNote`).
    private func carrierLinks(_ links: [ParcelTrackingLink], of parcel: Parcel, own: Bool, tint: Color) -> some View {
        ForEach(links) { link in
            let role = parcel.trackingLinkNote(link, own: own).map { localizer.text($0) }
            Link(destination: link.url) {
                HStack(spacing: 6) {
                    Text(localizer.text("detail.carrierWebsite", ["carrier": link.name]))
                    OutwardArrow()
                    if let role {
                        Spacer(minLength: 4)
                        Text(role).font(.caption2).foregroundStyle(Brand.secondaryText)
                    }
                }
                .font(.caption)
                .padding(.vertical, 10)
                .frame(minHeight: 44, alignment: .leading)
            }
            .buttonStyle(.plain)
            .foregroundStyle(tint)
            .simultaneousGesture(TapGesture().onEnded {
                DeliveryAnalytics.shared.action("parcel-carrier-link")
                feedback.visited(link.name)
            })
        }
    }

    private func syncStatus(_ parcel: Parcel, tint: Color) -> some View {
        // A copy no longer updated is never checked again.
        let frozen = store.isFrozen(parcel)
        return HStack(spacing: 7) {
            // When the carrier last answered and last said something, as the web says them.
            VStack(alignment: .leading, spacing: 3) {
                // The carrier didn't answer the check its opening brought forward: said first, in the warning's orange.
                if check(parcel) == .failed {
                    Text(localizer.checkLine(.failed, carrier: checkedCarrier(parcel)))
                        .foregroundStyle(Brand.warning)
                        .fixedSize(horizontal: false, vertical: true)
                }
                if let next = parcel.carrierData?.routing?.nextCheckAt.flatMap(DateParser.date), !parcel.isArchived, !frozen {
                    Text(localizer.text("detail.nextCheckAfter", ["date": localizer.abbreviatedDateTime(next)]))
                        .font(.caption)
                }
                if let checked = localizer.lastChecked(parcel) {
                    Text(checked)
                }
                // The carrier's latest scan: a delivery its owner marked is none.
                if let current = parcel.currentScan, current.stage != .pending {
                    Text(localizer.text("detail.lastUpdate", ["date": localizer.relativeTime(of: current)]))
                }
            }

            if sample == nil && !parcel.isArchived && !frozen && catalog.tracksAutomatically(parcel.activeTrackingCarrier) {
                Button {
                    run {
                        let before = store.parcels.filter { $0.id == parcel.id }
                        do {
                            try await store.refresh(parcel)
                        } catch DeliveryAPIError.refreshTimeout {
                            // Still checking after 10 s: no failure. The parcel says so from here, and settles as its check
                            // lands.
                            AccessibilityNotification.Announcement(localizer.text("app.refreshTimeout")).post()
                            return
                        }
                        let after = store.parcels.filter { $0.id == parcel.id || $0.carrierData?.originalPackageID == parcel.id }
                        // What the check found, for a reader who can't see the page change, as the web's status line says.
                        AccessibilityNotification.Announcement(localizer.text(Parcel.trackingChanged(from: before, to: after)
                            ? "app.refreshComplete" : "app.refreshUnchanged")).post()
                    }
                } label: {
                    // The arrow turns while it checks, as the list's Refresh does.
                    Image(systemName: "arrow.clockwise")
                        .font(.caption)
                        .symbolEffect(.rotate, isActive: working && !reduceMotion)
                        .symbolEffect(.pulse, isActive: working && reduceMotion)
                        .frame(width: 26, height: 26)
                        .contentShape(Circle())
                }
                .buttonStyle(.plain)
                .foregroundStyle(tint)
                .disabled(working)
                .accessibilityLabel(localizer.text(working ? "app.refreshing" : "detail.checkNow"))
            }
        }
        .font(.caption.weight(.medium))
        .foregroundStyle(Brand.secondaryText)
    }

    /// Something of the page's own stands over it: a sheet, the map, an alert or a question.
    private var covered: Bool {
        showingTitleEditor || showingDeleteConfirmation || showingShare || showingAlerts || showingMap
            || carrierEditor != nil || pickingCarrier != nil || errorMessage != nil || feedback.words != nil
            || editingNote || noteFile != nil || peekAiSheet != nil
    }

    /// Whether the keyboard reaches the page: its screen is in front, and nothing stands over the page.
    private var keyboard: Bool { keyboardInFront && !covered }

    /// The keys of the ••• menu's items that have one, and Esc back to the list from a page over it.
    private var keys: some View {
        KeyboardShortcuts {
            if let parcel, sample == nil {
                ForEach(ParcelMenuItem.menu(for: parcel, onCard: false, reader: store.viewerLink(for: parcel) != nil,
                                            frozen: store.isFrozen(parcel))
                    .joined().filter { $0.shortcut != nil }, id: \.self) { item in
                    Button(localizer.text(item.titleKey)) { chose(item, on: parcel) }
                        .keyboardShortcut(item.shortcut)
                        .disabled(working && item == .delete)
                }
            }
            if release == nil {
                Button(localizer.text("detail.back")) { dismiss() }.keyboardShortcut(.escape, modifiers: [])
            }
        }
    }

    /// What the page is called where no bar shows it: a Mac's window names the parcel, in the Window menu and to
    /// VoiceOver, as Mail's names the message.
    private var windowTitle: String {
        #if os(macOS)
        parcel.map { $0.label.nonEmpty ?? localizer.text("common.parcel") } ?? localizer.text("detail.label")
        #else
        localizer.text("detail.label")
        #endif
    }

    /// The menu bar's Parcel menu, which the page answers.
    private var parcelMenu: ParcelMenu? {
        guard let parcel, sample == nil else { return nil }
        return ParcelMenu(items: ParcelMenu.items(for: parcel, reader: store.viewerLink(for: parcel) != nil,
                                                  frozen: store.isFrozen(parcel), notes: takesNote(parcel)), busy: working) {
            chose($0, on: parcel)
        }
    }

    /// What the ••• menu asked of the parcel. The page is open already.
    private func chose(_ item: ParcelMenuItem, on parcel: Parcel) {
        switch item {
        case .open: break
        case .rename:
            editedTitle = parcel.label
            showingTitleEditor = true
        case .note: openNote(parcel)
        case .share: showingShare = true
        case .copyTrackingNumber:
            let entry = parcel.trackingNumbers[0]
            copy(entry.number, carrier: entry.carrier)
        case .changeCarrier: carrierEditor = CarrierEditorRequest()
        case .archive: archive(parcel)
        case .restore: restore(parcel)
        case .delete: showingDeleteConfirmation = true
        case .contactCarrier:
            guard let help = catalog.helpLink(for: parcel, language: localizer.language) else { return }
            DeliveryAnalytics.shared.action("parcel-carrier-help")
            openURL(help.url)
        case .reportProblem:
            feedback.reopen()
            reportAsked += 1
        case .markDelivered: markDelivered(parcel, from: "parcel-mark-delivered-menu")
        case .unmarkDelivered: markDelivered(parcel, false, from: "parcel-mark-delivered-undo")
        case .shopPage: openShopPage(parcel)
        }
    }

    /// Opens the shop's order page Peek keeps for the parcel in the reader's browser, where their session with the shop
    /// is. The link is read now and forgotten once opened; a failure says the page couldn't be opened.
    private func openShopPage(_ parcel: Parcel) {
        errorMessage = nil
        Task {
            do {
                try await ShopOrderPage.open(.parcel, shop: parcel.badgeShop, read: { try await store.shopPage(for: parcel) },
                                             browse: { await openURL.taking($0) })
            } catch where error.isCancellation {
            } catch {
                errorMessage = localizer.text("shopPage.failed")
            }
        }
    }

    /// Marks the parcel delivered, or takes the mark back, counted under `action` with how it went. The page shows the
    /// answered parcel at once; a failure says it wasn't saved.
    private func markDelivered(_ parcel: Parcel, _ marked: Bool = true, from action: String) {
        guard !working else { return }
        working = true
        errorMessage = nil
        Task {
            do {
                try await store.setMarkedDelivered(parcel, marked)
                DeliveryAnalytics.shared.action(action, .success)
                if marked { Haptics.success() }
            } catch {
                DeliveryAnalytics.shared.action(action, .error)
                errorMessage = localizer.text("parcel.markFailed")
                ReviewPrompt().noteBadMoment(at: Date())
            }
            working = false
        }
    }

    private func copy(_ value: String, carrier: CarrierID) {
        TrackingNumberCopy.copy(value, carrier: carrier)
        copiedNumber = value
        AccessibilityNotification.Announcement(localizer.text("detail.copied")).post()
        Task {
            try? await Task.sleep(for: .seconds(2))
            if copiedNumber == value { copiedNumber = nil }
        }
    }

    /// Back to the list: off it, or from beside it.
    private func leave() {
        if let release { release() } else { dismiss() }
    }

    /// One tap moves the parcel to the carrier its number names; one that needs the postcode opens the editor on it.
    private func switchCarrier(_ parcel: Parcel, to carrier: CarrierID) {
        guard catalog.requirements(for: carrier, trackingNumber: parcel.trackingNumber).isEmpty else {
            carrierEditor = CarrierEditorRequest(initialCarrier: carrier)
            return
        }
        run { try await store.changeCarrier(parcel, carrier: carrier, trackingURL: nil, dpdPostcode: nil, dpdPostcodeCountry: nil) }
    }

    /// The carrier whose scans the parcel has; a made-up parcel's say nothing of who delivers it.
    private var answeredCarrier: CarrierID? {
        guard sample == nil, !store.isDemo, let parcel, parcel.hasCarrierUpdate, parcel.carrier != .unknown else { return nil }
        return parcel.carrier
    }

    /// The carrier the reader says delivers the parcel files it, and is asked at once; one that needs a postcode, a house
    /// number, phone digits or a link, or finds the number only with them, has its fields opened instead.
    private func askCarrier(_ carrier: CarrierID, spot: CarrierAskSpot, reason: String, of parcel: Parcel) {
        CarrierPicks().note(parcel.trackingNumber, carrier, spot: spot, reason: reason)
        let needs = catalog.requirements(for: carrier, trackingNumber: parcel.trackingNumber).contains { !$0.isOptional }
            || catalog.addressForm(for: carrier, trackingNumber: parcel.trackingNumber, link: nil) != nil
        if needs || parcel.carrierData?.routing?.inputSuggested?.carrier == carrier {
            carrierEditor = CarrierEditorRequest(initialCarrier: carrier)
            return
        }
        run("detail.changeCarrierFailed") {
            askingCarrier = CarrierAsking(carrier: carrier, spot: spot)
            defer { askingCarrier = nil }
            try await store.changeCarrier(parcel, carrier: carrier, trackingURL: nil, dpdPostcode: nil, dpdPostcodeCountry: nil)
        }
    }

    /// The list reads out an archive with its Undo; a restore or a delete is read out here. Each counts its parcel's line
    /// on a code from an email no carrier has confirmed, where the page showed it.
    private func archive(_ parcel: Parcel) {
        let toVerify = showsToVerify(parcel)
        run {
            try await store.archive(parcel)
            ParcelToVerify.countActed(showing: toVerify) { DeliveryAnalytics.shared.action($0) }
            leave()
        }
    }

    private func restore(_ parcel: Parcel) {
        let toVerify = showsToVerify(parcel)
        run("detail.restoreFailed") {
            try await store.restore(parcel)
            ParcelToVerify.countActed(showing: toVerify) { DeliveryAnalytics.shared.action($0) }
            leave()
            AccessibilityNotification.Announcement(localizer.text("app.restoredAnnouncement", ["name": spokenName(parcel)])).post()
        }
    }

    private func delete(_ parcel: Parcel) {
        let toVerify = showsToVerify(parcel)
        run {
            try await store.permanentlyDelete(parcel)
            ParcelToVerify.countActed(showing: toVerify) { DeliveryAnalytics.shared.action($0) }
            leave()
            AccessibilityNotification.Announcement(localizer.text("app.deletedToast", ["name": spokenName(parcel)])).post()
        }
    }

    private func spokenName(_ parcel: Parcel) -> String { parcel.label.nonEmpty ?? localizer.text("common.parcel") }

    /// The parcel takes a private note here: a real one, of the account, the demo or this device's own lookups.
    private func takesNote(_ parcel: Parcel) -> Bool { sample == nil && store.takesNote(parcel) }

    /// Its note's card says that an email added it from a code no carrier has confirmed yet: an account's parcels only.
    private func showsToVerify(_ parcel: Parcel) -> Bool {
        takesNote(parcel) && ParcelToVerify.shows(parcel, takesEmailNote: store.takesEmailNote(parcel))
    }

    /// Removes what the shop's email said for good; kept, its lines go under the note's words in the same change.
    private func changeEmailNote(of parcel: Parcel, keep: Bool) async throws {
        let current = store.parcels.first { $0.id == parcel.id } ?? parcel
        guard let emailNote = current.emailNote else { return }
        try await store.removeEmailNote(current, keeping: keep ? emailNote.kept(in: note.text(of: current), localizer) : nil)
    }

    /// Opens the note's sheet. A deleted note still waiting for its Undo is deleted now: the sheet starts afresh.
    private func openNote(_ parcel: Parcel) {
        guard takesNote(parcel) else { return }
        note.commitNow()
        noteExisted = note.shown(parcel)
        editingNote = true
    }

    /// Shows a note's file with Quick Look, read again first when its signed address has passed.
    private func openNoteFile(_ file: PackageFile, of parcel: Parcel) {
        Task {
            await store.freshenNoteFiles(parcel)
            let current = store.parcels.first { $0.id == parcel.id }?.files?.first { $0.id == file.id } ?? file
            guard let url = store.noteFileURL(current.url) else { return }
            do {
                noteFile = try await NoteFileOpening.copy(current, from: url)
            } catch {
                errorMessage = localizer.errorMessage(error)
            }
        }
    }

    /// The Undo of a deleted note, or of a file removed from the card, while the sheet is closed; else that the postcode
    /// just given is kept, as its carrier couldn't be reached and Peek keeps trying.
    @ViewBuilder private var passingWord: some View {
        if !editingNote, let toast = note.toast {
            ParcelNoteToast(kind: toast.kind) { note.undo() }
                .padding(.horizontal, 16)
                .padding(.bottom, 12)
                .frame(maxWidth: 560)
                .transition(.move(edge: .bottom).combined(with: .opacity))
                .id(toast.id)
        } else if let carrier = postcodeKeptFor {
            let words = localizer.waitingForCarrier(carrier)
            InlineToast(text: words, button: nil, symbol: "info.circle.fill", tint: Brand.secondaryText, lines: nil, action: nil)
                .padding(.horizontal, 16)
                .padding(.bottom, 12)
                .frame(maxWidth: 560)
                .transition(.move(edge: .bottom).combined(with: .opacity))
                .onAppear { AccessibilityNotification.Announcement(words).post() }
                .task {
                    try? await Task.sleep(for: .seconds(note.undoDelay))
                    postcodeKeptFor = nil
                }
        }
    }

    /// Runs a change of the page's; a failure is said in `fallback`'s words, unless the app words that refusal itself.
    private func run(_ fallback: String? = nil, _ operation: @escaping @MainActor () async throws -> Void) {
        guard !working else { return }
        working = true
        errorMessage = nil
        Task {
            do { try await operation() }
            catch {
                errorMessage = localizer.errorMessage(error, fallback: fallback)
                // What failed in front of the reader keeps a rating from being asked for today.
                ReviewPrompt().noteBadMoment(at: Date())
            }
            working = false
        }
    }

    /// Saves the answer to the email offer. The server remembers either answer, so the
    /// offer leaves once declined, says the email is on once accepted, and stays, saying
    /// so, when the answer could not be saved.
    private func answerEmailOffer(_ accepted: Bool) {
        if case .saving = emailOffer { return }
        DeliveryAnalytics.shared.action(accepted ? "email-offer-accept" : "email-offer-decline")
        emailOffer = .saving(accepted)
        Task {
            do {
                try await store.setEmailOnDelivery(accepted)
                emailOffer = accepted && store.deliveryEmail?.isOn == true ? .accepted : .open
                if emailOffer == .accepted {
                    Haptics.success()
                    AccessibilityNotification.Announcement(
                        localizer.text("email.offer.on", ["place": localizer.deliveryUpdatesPlace])
                    ).post()
                }
            } catch {
                emailOffer = .failed
                AccessibilityNotification.Announcement(localizer.text("email.setting.failed")).post()
            }
        }
    }
}

private struct ParcelNotificationBell: View {
    let muted: Bool
    let trigger: Int
    /// The drawing's side: 18 points at the default text size, growing with the text.
    var size: CGFloat = 18
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private struct Pose {
        var angle = 0.0
        var scale = 1.0
        var waves = 0.0
    }

    var body: some View {
        let reduceMotion = self.reduceMotion
        let size = self.size
        // The slash and the waves are drawn on an 18-point grid, scaled to the drawing.
        let unit = size / 18
        let grid = CGAffineTransform(scaleX: unit, y: unit)
        return Color.clear
            .frame(width: size, height: size)
            .keyframeAnimator(initialValue: Pose(), trigger: trigger) { _, pose in
                ZStack {
                    Image(systemName: "bell")
                        .font(.system(size: 16 * unit, weight: .light))
                        .frame(width: size, height: size)
                        .rotationEffect(.degrees(reduceMotion ? 0 : pose.angle), anchor: UnitPoint(x: 0.5, y: 0.16))
                        .scaleEffect(reduceMotion ? 1 : pose.scale)
                    Path { path in
                        path.move(to: CGPoint(x: 2, y: 2))
                        path.addLine(to: CGPoint(x: 16, y: 16))
                    }
                    .applying(grid)
                    .trim(from: 0, to: muted ? 1 : 0)
                    .stroke(style: StrokeStyle(lineWidth: unit, lineCap: .round))
                    .opacity(muted ? 1 : 0)
                    .animation(reduceMotion ? nil : .easeOut(duration: 0.22), value: muted)
                    Path { path in
                        path.move(to: CGPoint(x: 0, y: 4))
                        path.addQuadCurve(to: CGPoint(x: 0, y: 11), control: CGPoint(x: -2, y: 7.5))
                        path.move(to: CGPoint(x: 18, y: 4))
                        path.addQuadCurve(to: CGPoint(x: 18, y: 11), control: CGPoint(x: 20, y: 7.5))
                    }
                    .applying(grid)
                    .stroke(style: StrokeStyle(lineWidth: 0.9 * unit, lineCap: .round))
                    .opacity(reduceMotion || muted ? 0 : pose.waves)
                }
                .frame(width: size, height: size)
            } keyframes: { _ in
                KeyframeTrack(\.angle) {
                    if muted {
                        CubicKeyframe(-7, duration: 0.112)
                        CubicKeyframe(3, duration: 0.112)
                        CubicKeyframe(0, duration: 0.096)
                    } else {
                        CubicKeyframe(17, duration: 0.115)
                        CubicKeyframe(-14, duration: 0.131)
                        CubicKeyframe(10, duration: 0.131)
                        CubicKeyframe(-6, duration: 0.131)
                        CubicKeyframe(3, duration: 0.132)
                        CubicKeyframe(0, duration: 0.18)
                    }
                }
                KeyframeTrack(\.scale) {
                    CubicKeyframe(muted ? 0.94 : 1, duration: 0.112)
                    CubicKeyframe(muted ? 1.02 : 1, duration: 0.112)
                    CubicKeyframe(1, duration: 0.096)
                }
                KeyframeTrack(\.waves) {
                    CubicKeyframe(muted ? 0 : 0.65, duration: 0.148)
                    CubicKeyframe(muted ? 0 : 0.15, duration: 0.114)
                    CubicKeyframe(muted ? 0 : 0.65, duration: 0.115)
                    CubicKeyframe(0, duration: 0.279)
                }
            }
            .accessibilityHidden(true)
    }
}

/// The parcel page's ground, column and bar, for the page of what is not a parcel yet: an order waiting for its number,
/// a parcel a shop has yet to ship. It opens out of its card as a parcel's page does, over the list or beside it.
struct ParcelPageFrame<Content: View>: View {
    let id: UUID
    let transition: Namespace.ID
    let title: String
    /// The bar names the page; a parcel's page leaves that to its card.
    var showsTitle = true
    /// The page stands beside the list, where the tabs stay at hand.
    let besideList: Bool
    @ViewBuilder let content: Content

    var body: some View {
        let page = ZStack {
            ExperimentalBackdrop()
            ScrollView {
                VStack(alignment: .leading, spacing: 20) { content }
                    .padding(18)
                    .background(Brand.paper, in: RoundedRectangle(cornerRadius: 26))
                    .padding(.horizontal, 16)
                    .frame(maxWidth: 640)
                    .frame(maxWidth: .infinity)
                    .padding(.top, 10)
                    .padding(.bottom, 36)
            }
            .scrollIndicators(.hidden)
            .scrollDismissesKeyboard(.interactively)
            .softTopEdge()
        }
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
        .navigationTransition(.zoom(sourceID: id, in: transition))
        .toolbar(besideList ? .automatic : .hidden, for: .tabBar)
        if showsTitle { page } else { page.toolbar(removing: .title) }
    }
}

/// A parcel's menu, a line between its groups: the page's •••, and its card's in the deliveries.
struct ParcelMenuButtons: View {
    let items: [[ParcelMenuItem]]
    /// Delete waits while another change is saved.
    var busy = false
    /// The items show their keys, on the parcel the keyboard acts on, while a keyboard is connected.
    var shortcuts = false
    let choose: (ParcelMenuItem) -> Void

    @EnvironmentObject private var localizer: Localizer
    @ObservedObject private var keyboard = ConnectedKeyboard.shared

    var body: some View {
        ForEach(Array(items.enumerated()), id: \.offset) { index, group in
            if index > 0 { Divider() }
            ForEach(group, id: \.self) { item in
                Button(localizer.text(item.titleKey, item.titleValues), systemImage: item.symbol) { choose(item) }
                    .keyboardShortcut(shortcuts && keyboard.isConnected ? item.shortcut : nil)
                    .disabled(busy && (item == .delete || item == .markDelivered || item == .unmarkDelivered))
            }
        }
    }
}

extension View {
    /// Hears a bar's `Menu` as it opens, at the touch that opens it. SwiftUI makes the items with the page, so their
    /// `onAppear` doesn't tell. The Mac's menus and VoiceOver open one without a touch: those aren't heard.
    func onMenuOpen(_ opened: @escaping () -> Void) -> some View {
        #if os(macOS)
        self
        #else
        simultaneousGesture(LongPressGesture(minimumDuration: 0).onEnded { _ in opened() })
        #endif
    }
}

/// Copies a tracking number as its carrier's site takes it.
enum TrackingNumberCopy {
    static func text(_ number: String, carrier: CarrierID) -> String {
        carrier == .postlogistics ? CarrierCatalog.format(number, carrier: carrier) : number
    }

    @MainActor static func copy(_ number: String, carrier: CarrierID) {
        DeliveryAnalytics.shared.action("parcel-copy-tracking")
        Clipboard.string = text(number, carrier: carrier)
        Haptics.success()
    }
}

extension View {
    /// Asks for a parcel's new name, starting from `name`; `save` gets it trimmed, at most 80 characters. An order's
    /// asks under its own `title`.
    func parcelRenameAlert(isPresented: Binding<Bool>, name: Binding<String>, title: String? = nil,
                           save: @escaping (String) -> Void) -> some View {
        modifier(ParcelRenameAlert(isPresented: isPresented, name: name, title: title, save: save))
    }

    /// The parcel page's card: its room, its lit edge and its carrier's colour.
    func parcelPageCard(_ surface: Color) -> some View {
        padding(18)
            .cardEdge(RoundedRectangle(cornerRadius: 18))
            .background(surface, in: RoundedRectangle(cornerRadius: 18))
    }

    /// Asks before a parcel is deleted for good; an order's (`order`) asks in the same words about an order. `popover` is
    /// what a crash report calls it.
    func parcelDeleteConfirmation(isPresented: Binding<Bool>, order: Bool = false, popover: CrashReports.Popover = .deleteCard,
                                  delete: @escaping () -> Void) -> some View {
        modifier(ParcelDeleteConfirmation(isPresented: isPresented, order: order, popover: popover, delete: delete))
    }
}

private struct ParcelRenameAlert: ViewModifier {
    @Binding var isPresented: Bool
    @Binding var name: String
    let title: String?
    let save: (String) -> Void

    @EnvironmentObject private var localizer: Localizer

    func body(content: Content) -> some View {
        content.alert(title ?? localizer.text("detail.editTitle"), isPresented: $isPresented) {
            TextField(localizer.text("common.parcel"), text: $name)
            Button(localizer.text("common.cancel"), role: .cancel) {}
            Button(localizer.text("detail.saveTitle")) {
                save(String(name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(80)))
            }
        }
    }
}

private struct ParcelDeleteConfirmation: ViewModifier {
    @Binding var isPresented: Bool
    let order: Bool
    let popover: CrashReports.Popover
    let delete: () -> Void

    @EnvironmentObject private var localizer: Localizer

    func body(content: Content) -> some View {
        content.onChange(of: isPresented) { _, asks in if asks { CrashReports.opens(popover) } }.confirmationDialog(
            localizer.text(order ? "order.deleteQuestion" : "detail.deleteQuestion"), isPresented: $isPresented,
            titleVisibility: .visible
        ) {
            Button(localizer.text("detail.delete"), action: delete)
            Button(localizer.text("common.cancel"), role: .cancel) {}
        } message: {
            Text(localizer.text(order ? "order.deleteDescription" : "detail.deleteDescription"))
        }
    }
}

extension Localizer {
    /// A tracking provider's postcode request as the parcel page and the carrier editor word it: the provider needs the
    /// delivery postcode, or found no parcel with the parcel's own (`refused`), which its owner is asked to check.
    func providerRequest(_ provider: String, refused: String?) -> String {
        guard let refused else { return text("detail.providerInputNeeded", ["provider": provider]) }
        return text("detail.postcodeRefused", ["carrier": provider, "postcode": refused])
    }

    /// A carrier that couldn't be reached, for a parcel with no scans yet or about a postcode just given: Peek keeps trying.
    func waitingForCarrier(_ carrier: CarrierID) -> String {
        text("detail.waitingForCarrier", ["carrier": CarrierCatalog.shared.info(for: carrier, language: language).displayName])
    }
}

/// A parcel's carrier shows it only with the house number of the delivery address, which its owner can add. Counted once
/// as it shows.
private struct HouseNumberAsk: View {
    @EnvironmentObject private var localizer: Localizer
    let carrier: String
    let add: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(localizer.text("detail.houseNumberAsked", ["carrier": carrier]))
                .font(.caption).foregroundStyle(Brand.secondaryText)
                .fixedSize(horizontal: false, vertical: true)
            Button(localizer.text("detail.houseNumberAction"), action: add)
                .font(.caption.weight(.semibold))
                .multilineTextAlignment(.leading)
        }
        .task { DeliveryAnalytics.shared.action("house-number-shown", spot: "page") }
    }
}

/// A parcel's carrier refused the phone digits its owner gave: which ones, and the way to give others. Counted once as it
/// shows, never the digits.
private struct RefusedDigitsNote: View {
    @EnvironmentObject private var localizer: Localizer
    let carrier: String
    let digits: String
    let edit: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(localizer.text("detail.phoneDigitsRefused", ["carrier": carrier, "digits": digits]))
                .font(.caption).foregroundStyle(Brand.secondaryText)
                .fixedSize(horizontal: false, vertical: true)
            Button(localizer.text("detail.editPhoneDigits"), action: edit)
                .font(.caption.weight(.semibold))
                .multilineTextAlignment(.leading)
        }
        .task { DeliveryAnalytics.shared.action("phone-digits-refused-shown") }
    }
}

struct ChangeCarrierView: View {
    let parcel: Parcel
    /// Told the carrier once the sheet closes on a postcode it couldn't be asked about, which is kept.
    private let onPostcodeKept: (CarrierID) -> Void
    /// The carrier it opened on, and what the button that opened it says where it asked for a detail, a postcode say.
    private let openedOn: CarrierID
    private let asked: String?

    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dismiss) private var dismiss
    @Environment(\.dynamicTypeSize) private var typeSize

    /// Nil while automatic detection is chosen.
    @State private var chosenCarrier: CarrierID?
    @State private var trackingURL: String
    /// The postcode in the carrier's field and the country chosen beside it, started afresh for each carrier picked:
    /// the parcel's own in its carrier's field, otherwise filled or offered from the postcodes given before, as in Add.
    @State private var postcodes: CarrierPostcodes
    /// The parcel's own digits while its carrier stays; none for another. Cleared, none are sent, which removes them.
    @State private var phoneDigits: String
    /// What was typed of the address a carrier needs in its link; until then the fields show the link's own.
    @State private var typedAddress = TypedAddress()
    /// The house number the field was left with, and whether the reader is in it: nothing is said while it is typed.
    @State private var leftHouseNumber: String?
    @FocusState private var inHouseNumber: Bool
    @State private var providerPostcode = ""
    @State private var saving = false
    @State private var errorMessage: String?
    @State private var detent: PresentationDetent = .medium
    @State private var refusedQuestion: NumberRefusalRequest?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @ObservedObject private var catalog = CarrierCatalog.shared

    private static let errorPlace = "change-carrier-error"

    /// `initialCarrier` preselects a carrier, such as one that recognized the number and needs a postcode, or one the
    /// number points to that shows it only with a phone's last 4 digits: its field shows. `asked` is the key of the
    /// title, the words of the button that opened it, where that isn't "Change carrier".
    init(parcel: Parcel, initialCarrier: CarrierID? = nil, asked: String? = nil,
         onPostcodeKept: @escaping (CarrierID) -> Void = { _ in }) {
        self.parcel = parcel
        self.onPostcodeKept = onPostcodeKept
        self.asked = asked
        let carrier = initialCarrier ?? parcel.carrier
        openedOn = carrier
        let unfiled = parcel.carrier == .unknown || parcel.carrier == .internationalPost
        _chosenCarrier = State(initialValue: unfiled && carrier == parcel.carrier
            && !CarrierCatalog.shared.isAmazonTrackingNumber(parcel.trackingNumber) ? nil : carrier)
        _trackingURL = State(initialValue: carrier == parcel.carrier ? parcel.trackingURL ?? "" : "")
        _postcodes = State(initialValue: CarrierPostcodes(parcel: parcel))
        _phoneDigits = State(initialValue: carrier == parcel.carrier ? parcel.phoneDigits ?? "" : "")
    }

    var body: some View {
        NavigationStack {
            ScrollViewReader { scroller in
            Form {
                Section {
                    Text(CarrierCatalog.format(parcel.trackingNumber, carrier: parcel.carrier))
                        .font(.system(.body, design: .monospaced, weight: .semibold))
                    if askedNow == nil {
                        Text(localizer.text("detail.changeCarrierDescription", [
                            "number": CarrierCatalog.format(parcel.trackingNumber, carrier: parcel.carrier),
                        ]))
                        .font(.footnote)
                        .foregroundStyle(Brand.secondaryText)
                    }
                }

                Section {
                    NavigationLink {
                        CarrierPickerView(
                            selection: chosenCarrier,
                            automatic: automaticCarrier == nil ? nil : .init(description: automaticDescription, recommended: false, busy: false),
                            sections: pickerSections
                        ) { carrier in
                            chosenCarrier = carrier
                        }
                        // The full list, and room for its letter rail.
                        .onAppear { detent = .large }
                        .environmentObject(localizer)
                    } label: {
                        HStack(spacing: 10) {
                            if automatic {
                                Image(systemName: "wand.and.sparkles")
                                    .foregroundStyle(ExperimentalPalette.ochre)
                                    .frame(minWidth: 27)
                            } else {
                                CarrierTruckMark(identity: CarrierVisualIdentity.of(selectedCarrier, language: localizer.language))
                            }
                            VStack(alignment: .leading, spacing: 2) {
                                Text(carrierName)
                                if refused {
                                    Text(localizer.text("add.line.refused"))
                                        .font(.caption)
                                        .foregroundStyle(ExperimentalPalette.ochre)
                                }
                            }
                        }
                    }
                    .accessibilityLabel(localizer.text("add.carrier"))
                    .accessibilityValue([carrierName,
                                         refused ? localizer.text("add.line.refused") : nil].compactMap { $0 }.joined(separator: ", "))
                    .accessibilityAddTraits(.isButton)
                    Text(automatic ? automaticDescription : localizer.text(catalog.trackingHintKey(for: selectedCarrier), [
                        "carrier": catalog.info(for: selectedCarrier, language: localizer.language).displayName,
                    ]))
                    .font(.footnote)
                    .foregroundStyle(Brand.secondaryText)
                } header: {
                    Text(localizer.text("add.carrier")).foregroundStyle(Brand.secondaryText)
                }

                if !requirements.isEmpty {
                    Section {
                        ForEach(requirements, id: \.field) { requirement in
                            requirementField(requirement)
                        }
                    } footer: {
                        if let help = requirementsHelp {
                            Text(marked(help)).foregroundStyle(Brand.secondaryText)
                        }
                    }
                }

                if let request = providerRequest, !request.inCarrierField {
                    Section {
                        HStack(alignment: .firstTextBaseline, spacing: 6) {
                            TextField(placeholder: localizer.text("add.requirement.dpdPostcode"), text: $providerPostcode)
                                .textContentType(.postalCode).textInputAutocapitalization(.characters).autocorrectionDisabled()
                            if providerOptional {
                                Text(localizer.text("add.optional"))
                                    .font(.caption)
                                    .foregroundStyle(Brand.secondaryText)
                            }
                        }
                    } footer: {
                        Text(localizer.text("detail.providerInputNeeded", ["provider": request.provider]))
                            .foregroundStyle(Brand.secondaryText)
                    }
                }
                if let errorMessage {
                    Section {
                        Label(errorMessage, systemImage: "exclamationmark.triangle.fill")
                            .foregroundStyle(.red)
                            .id(Self.errorPlace)
                    }
                }
            }
            // Why the change failed stands under what a small phone shows: it comes into view, and VoiceOver says it.
            .saysAloud(errorMessage)
            .onChange(of: errorMessage) { _, message in
                guard message != nil else { return }
                Task { withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.25)) { scroller.scrollTo(Self.errorPlace, anchor: .bottom) } }
            }
            }
            .navigationTitle(title)
            .navigationBarTitleDisplayMode(.inline)
            #if os(iOS)
            // Between two long buttons the title takes two lines rather than being cut off.
            .toolbar {
                ToolbarItem(placement: .principal) {
                    ViewThatFits(in: .horizontal) {
                        Text(title).font(.headline).lineLimit(1)
                        Text(title).font(.subheadline.weight(.semibold)).lineLimit(1)
                        Text(title).font(.footnote.weight(.semibold))
                            .multilineTextAlignment(.center).lineLimit(2).fixedSize(horizontal: false, vertical: true)
                    }
                    .accessibilityAddTraits(.isHeader)
                }
            }
            #endif
            #if os(macOS)
            // Sections as iOS draws them, rather than labels in a column beside their fields.
            .formStyle(.grouped)
            #endif
            .interactiveDismissDisabled(saving)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(localizer.text("common.cancel")) { dismiss() }
                        .disabled(saving)
                }
                ToolbarItem(placement: .confirmationAction) {
                    // "Save" alone leaves the title beside it whole on a narrow phone; VoiceOver says what it saves.
                    let saves = localizer.text(saving ? "detail.changingCarrier" : askedNow == nil ? "detail.saveCarrier" : "friends.save")
                    let short = saving ? saves : localizer.text("friends.save")
                    Button(short) { save() }
                        .fontWeight(.semibold)
                        .disabled(!canSave || saving)
                        .accessibilityLabel(saves)
                        .accessibilityInputLabels([short, saves])
                }
            }
        }
        // Inputs and their help sit below the half-height sheet: open fully for them.
        .formOnPad(phoneDetents: [.medium, .large], selection: $detent)
        .presentationDragIndicator(.visible)
        .onChange(of: requirements.isEmpty, initial: true) { _, empty in
            if !empty { detent = .large }
        }
        // Each carrier picked starts afresh: the parcel's own details for its own carrier, none for another. A
        // required postcode then starts from the last one given that fits; an optional one is only offered.
        .onChange(of: selectedCarrier, initial: true) { _, carrier in
            trackingURL = carrier == parcel.carrier ? parcel.trackingURL ?? "" : ""
            phoneDigits = carrier == parcel.carrier ? parcel.phoneDigits ?? "" : ""
            typedAddress = TypedAddress()
            postcodes = CarrierPostcodes(parcel: parcel)
            errorMessage = nil
            guard address == nil else { return }
            postcodes.prepare(carrier, requirement: carrierPostcodeRequirement, among: store.givenPostcodes,
                              settings: store.settingsPostcode, catalog: catalog)
        }
        .task(id: refusalQuestion) {
            guard let question = refusalQuestion else { return }
            let refuses = await NumberRefusals.refuses(question)
            guard !Task.isCancelled else { return }
            refusedQuestion = refuses ? question : nil
        }
        .task(id: lacksHouseNumber) {
            if lacksHouseNumber { DeliveryAnalytics.shared.action("house-number-shown", spot: "change") }
        }
        .onChange(of: inHouseNumber) { _, inside in
            if !inside { leftHouseNumber = address?.houseNumber }
        }
        .onChange(of: houseNumberWrong) { _, wrong in
            if wrong { AccessibilityNotification.Announcement.queued(localizer.text("error.houseNumber")).post() }
        }
    }

    private var unfiled: Bool { parcel.carrier == .unknown || parcel.carrier == .internationalPost }

    /// Automatic detection files the parcel as adding it would: under the carrier its number's
    /// shape names, else under none, and Peek looks for it. A parcel filed under none already is.
    /// An Amazon number is tracked through Amazon Shipping alone.
    private var automaticCarrier: CarrierID? {
        if catalog.isAmazonTrackingNumber(parcel.trackingNumber) { return nil }
        if unfiled { return parcel.carrier }
        let match = catalog.detect(parcel.trackingNumber)
        return match.confidence == .high ? match.carrier : .unknown
    }

    private var automatic: Bool { chosenCarrier == nil }

    /// The carrier the change files the parcel under.
    private var selectedCarrier: CarrierID { chosenCarrier ?? automaticCarrier ?? parcel.carrier }

    /// What it was opened for, as long as the carrier it opened on stays chosen.
    private var askedNow: String? { selectedCarrier == openedOn ? asked : nil }

    private var title: String { localizer.text(askedNow ?? "detail.changeCarrier") }

    private var carrierName: String {
        automatic ? localizer.text("add.detect") : catalog.info(for: selectedCarrier, language: localizer.language).displayName
    }

    private var automaticDescription: String {
        guard let carrier = automaticCarrier, carrier != .unknown, carrier != .internationalPost else {
            return localizer.text("picker.auto.change")
        }
        return localizer.text("picker.auto.detected", ["carrier": catalog.info(for: carrier, language: localizer.language).displayName])
    }

    /// The postcode and house number a carrier needs together, read from the parcel's link and kept in it.
    private var address: CarrierAddressForm? {
        catalog.addressForm(for: selectedCarrier, trackingNumber: parcel.trackingNumber,
                            link: selectedCarrier == parcel.carrier ? parcel.trackingURL : nil, typed: typedAddress)
    }

    private var carrierFields: [CarrierRequirement] {
        address?.requirements ?? catalog.changeRequirements(for: selectedCarrier, parcel: parcel)
    }

    /// The house number is asked for while the parcel's link lacks it; after that its field is there to correct.
    private var lacksHouseNumber: Bool { address?.given == false }

    /// The carrier's fields, the postcode's shaped for the country beside it and required while a provider asks for it.
    private var requirements: [CarrierRequirement] {
        let country = postcodeCountry
        let fields = carrierFields.map {
            catalog.postcodeRequirement($0, for: selectedCarrier, country: country)
        }
        return providerRequest?.requiring(fields) ?? fields
    }

    /// A tracking provider asking for the delivery postcode while the parcel keeps its carrier.
    private var providerRequest: ProviderPostcodeRequest? {
        ProviderPostcodeRequest(parcel: parcel, carrier: selectedCarrier, requirements: carrierFields)
    }

    private var refusalQuestion: NumberRefusalRequest? {
        NumberRefusals.question(carrier: automatic ? nil : selectedCarrier, trackingNumber: CarrierCatalog.normalize(parcel.trackingNumber), demo: store.isDemo)
    }

    /// A carrier that issues no number of this shape is pointed out before the change is saved.
    private var refused: Bool {
        refusalQuestion != nil && refusedQuestion == refusalQuestion
    }

    /// After automatic detection, the parcel's own carrier unless it is filed automatically or
    /// among the carriers its number fits, which come next (the reader's country's first), then the ones used before.
    /// So the carrier it has is in view without scrolling, and one no longer offered is there at all.
    private var pickerSections: [CarrierPickerView.PickerSection] {
        let match = catalog.detect(parcel.trackingNumber)
        let fitting = CarrierPickerSearch.inReaderCountryFirst(
            (match.confidence == .high ? [match.carrier] : match.candidates).filter { catalog.info(for: $0).selectable },
            country: ParcelLookupCountry.hint(), catalog: catalog)
        let own = (automaticCarrier != nil && unfiled) || fitting.contains(parcel.carrier) ? [] : [parcel.carrier]
        return [
            .init(id: "current", title: localizer.text("picker.section.current"), carriers: own),
            .init(id: "fits", title: localizer.text(match.confidence == .high ? "picker.section.detected" : "picker.section.fits"),
                  carriers: fitting),
            .init(id: "used", title: localizer.text("picker.section.used"),
                  carriers: CarrierPickerSearch.usedCarriers(store.parcels, catalog: catalog).filter { !fitting.contains($0) && !own.contains($0) }),
        ]
    }

    private var trackingURLRequirement: CarrierRequirement? {
        requirements.first(where: { $0.field == .trackingURL })
    }

    /// The carrier's postcode field, before the country beside it shapes it.
    private var carrierPostcodeRequirement: CarrierRequirement? {
        carrierFields.first(where: { $0.field == .dpdPostcode })
    }

    /// Where the postcode's country starts: the one saved with the parcel's postcode, or the field's own start.
    private var initialPostcodeCountry: String? {
        carrierPostcodeRequirement.flatMap { catalog.initialPostcodeCountry(for: selectedCarrier, requirement: $0, parcel: parcel) }
    }

    /// The country the postcode is from: the one chosen while this field takes it, otherwise where it starts.
    private var postcodeCountry: String? {
        carrierPostcodeRequirement.flatMap { postcodes.country(selectedCarrier, requirement: $0, parcel: parcel, catalog: catalog) }
    }

    /// The postcode in the field, the one sent; beside a house number, the one typed or the link's.
    private var deliveryPostcode: String {
        get { address?.postcode ?? postcodes[selectedCarrier] }
        nonmutating set {
            if let address {
                if newValue != address.postcode { typedAddress.postcode = newValue }
            } else {
                postcodes[selectedCarrier] = newValue
            }
        }
    }

    /// The house number in the field: the one typed, otherwise the link's.
    private var houseNumber: String {
        get { address?.houseNumber ?? "" }
        nonmutating set { if newValue != houseNumber { typedAddress.houseNumber = newValue } }
    }

    /// The postcode given before that the field offers while it is empty: never filled in for the reader when it is
    /// optional, nor beside a house number.
    private var offeredPostcode: GivenPostcode? {
        guard var requirement = carrierPostcodeRequirement else { return nil }
        if let address {
            guard address.postcode.isEmpty else { return nil }
            requirement.optional = true
        }
        return postcodes.offering(selectedCarrier, requirement: requirement, among: store.givenPostcodes,
                                  settings: store.settingsPostcode, catalog: catalog)
    }

    /// The postcode's country, offered beside the field when it takes more than one.
    private var offeredPostcodeCountry: String? {
        guard let requirement = carrierPostcodeRequirement,
              catalog.postcodeCountries(for: selectedCarrier, requirement: requirement).count > 1 else { return nil }
        return postcodeCountry
    }

    private var postcodeRequirement: CarrierRequirement? {
        requirements.first(where: { $0.field == .dpdPostcode })
    }

    private var phoneDigitsRequirement: CarrierRequirement? {
        requirements.first(where: { $0.field == .phoneDigits })
    }

    /// The house number typed is one no address has, once its field was left with it.
    private var houseNumberWrong: Bool {
        guard let requirement = requirements.first(where: { $0.field == .houseNumber }) else { return false }
        return leftHouseNumber == houseNumber && houseNumber.nonEmpty != nil && !requirement.isSatisfied(by: houseNumber)
    }

    /// Under the fields: where the tracking link is, the provider asking for the postcode or what an optional one gives,
    /// and why a house number or phone digits are asked and where they go. The house number's line speaks for a postcode
    /// beside it.
    private var requirementsHelp: String? {
        let carrier = ["carrier": catalog.info(for: selectedCarrier, language: localizer.language).displayName]
        let postcodeHelp: String? = if let request = providerRequest, request.inCarrierField {
            localizer.providerRequest(request.provider, refused: request.refusedPostcode)
        } else if address == nil, postcodeRequirement?.isOptional == true {
            localizer.text(catalog.changePostcodeHelpKey(for: selectedCarrier, parcel: parcel), carrier)
        } else {
            nil
        }
        return [
            trackingURLRequirement != nil ? localizer.text("add.requirement.trackingUrlHelp") : nil,
            postcodeHelp,
            address.map { address in
                houseNumberWrong ? localizer.text("error.houseNumber")
                    : localizer.text(address.together && providerRequest?.inCarrierField != true
                        ? "add.requirement.addressHelp" : "add.requirement.houseNumberHelp", carrier)
            },
            phoneDigitsRequirement != nil ? localizer.text("add.requirement.phoneDigitsHelp", carrier) : nil,
        ].compactMap { $0 }.joined(separator: "\n").nonEmpty
    }

    /// The help with what is wrong with the house number typed in ochre, as in Add.
    private func marked(_ help: String) -> AttributedString {
        var text = AttributedString(help)
        if houseNumberWrong, let line = text.range(of: localizer.text("error.houseNumber")) {
            text[line].foregroundColor = ExperimentalPalette.ochre
        }
        return text
    }

    /// The provider's request has a field of its own: the carrier takes no postcode.
    private var needsProviderPostcode: Bool { providerRequest?.inCarrierField == false }
    private var normalizedProviderPostcode: String? {
        guard let providerRequest else { return nil }
        return providerRequest.providerPostcode(providerRequest.inCarrierField ? deliveryPostcode : providerPostcode,
                                                besideAddress: address != nil)
    }
    /// A parcel given its carrier's address no longer needs the provider's postcode.
    private var providerOptional: Bool { address != nil && detailsChanged }
    private var canSave: Bool {
        if needsProviderPostcode && normalizedProviderPostcode == nil
            && !(providerOptional && providerPostcode.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty) { return false }
        guard changed else { return false }
        for requirement in requirements {
            switch requirement.field {
            case .trackingURL:
                guard requirement.isSatisfied(byLink: trackingURL) else { return false }
            case .dpdPostcode:
                guard requirement.isSatisfied(by: deliveryPostcode) else { return false }
            case .phoneDigits:
                guard requirement.isSatisfied(by: phoneDigits) else { return false }
            case .houseNumber:
                guard requirement.isSatisfied(by: houseNumber) else { return false }
            }
        }
        return true
    }

    private var changed: Bool { normalizedProviderPostcode != nil || detailsChanged }

    private var detailsChanged: Bool {
        selectedCarrier != parcel.carrier || address?.deliveryAddress != nil
            || normalizedTrackingURL != (parcel.trackingURL ?? "")
            || normalizedPostcode != (parcel.dpdPostcode ?? "")
            || normalizedPhoneDigits != (parcel.phoneDigits ?? "")
            || (!normalizedPostcode.isEmpty && postcodeCountry != initialPostcodeCountry)
    }

    private var normalizedTrackingURL: String {
        if let address { return address.trackingURL ?? "" }
        guard let trackingURLRequirement else { return "" }
        return trackingURLRequirement.normalizedValue(trackingURL)
    }

    /// None beside a house number: that postcode goes into the carrier's link.
    private var normalizedPostcode: String {
        guard address == nil, let postcodeRequirement else { return "" }
        return postcodeRequirement.normalizedValue(deliveryPostcode)
    }

    /// The postcode sent. A field emptied of the parcel's own postcode says so: the service keeps the postcode of a
    /// carrier that lists none (DHL) when a change leaves it out.
    private var sentPostcode: String? {
        let removed = address == nil && postcodeRequirement != nil && selectedCarrier == parcel.carrier && parcel.dpdPostcode?.nonEmpty != nil
        return normalizedPostcode.nonEmpty ?? (removed ? "" : nil)
    }

    /// The digits sent: only while the carrier asks for them.
    private var normalizedPhoneDigits: String {
        guard let phoneDigitsRequirement else { return "" }
        return phoneDigitsRequirement.normalizedValue(phoneDigits)
    }

    /// A field with "Optional" after it, or under it at the largest text sizes, where one line leaves the field too little.
    private func requirementRow(_ requirement: CarrierRequirement, alignment: VerticalAlignment = .firstTextBaseline,
                                @ViewBuilder field: () -> some View) -> some View {
        let layout = typeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 2)) : AnyLayout(HStackLayout(alignment: alignment, spacing: 6))
        return layout {
            HStack(alignment: alignment, spacing: 6) { field() }
            if requirement.isOptional {
                Text(localizer.text("add.optional"))
                    .font(.caption)
                    .foregroundStyle(Brand.secondaryText)
            }
        }
        // The line under the row starts with the field, not with "Optional".
        .alignmentGuide(.listRowSeparatorLeading) { _ in 0 }
    }

    @ViewBuilder
    private func requirementField(_ requirement: CarrierRequirement) -> some View {
        switch requirement.field {
        case .trackingURL:
            // On the row's middle: a field of several lines gives no baseline to line up with.
            requirementRow(requirement, alignment: .center) {
                TextField(placeholder: localizer.text("add.requirement.trackingUrl"), text: $trackingURL, axis: .vertical)
                    .drawnField()
                    .keyboardType(.URL)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
            }
        case .dpdPostcode:
            requirementRow(requirement) {
                if let country = offeredPostcodeCountry, let carrierRequirement = carrierPostcodeRequirement {
                    PostcodeCountryMenu(carrier: selectedCarrier, requirement: carrierRequirement, country: country) {
                        postcodes.choose($0, for: selectedCarrier)
                    }
                    .equatable()
                }
                TextField(
                    placeholder: localizer.text("add.requirement.dpdPostcode"),
                    text: Binding(get: { deliveryPostcode }, set: { deliveryPostcode = $0 })
                )
                .drawnField()
                .keyboardType(requirement.inputMode == "numeric" ? .numberPad
                    : requirement.startsWithNumberKeys(
                        example: catalog.postcodeExample(for: selectedCarrier, requirement: requirement,
                                                      region: requirement.readsCountry == true ? postcodeCountry : CarrierCatalog.deviceCountry())
                    ) ? .numbersAndPunctuation : .asciiCapable)
                .textInputAutocapitalization(.characters)
                .autocorrectionDisabled()
                .textContentType(.postalCode)
                .onChange(of: deliveryPostcode) { _, value in
                    deliveryPostcode = requirement.typedValue(value)
                }
            }
            // An optional postcode is offered, never filled in for the reader.
            if let suggestion = offeredPostcode {
                Button(localizer.text("add.usePostcode", ["postcode": suggestion.postcode])) {
                    if address != nil { deliveryPostcode = suggestion.postcode }
                    else { postcodes.use(suggestion.postcode, for: selectedCarrier, country: suggestion.country) }
                }
                .font(.subheadline)
            }
        case .houseNumber:
            requirementRow(requirement) {
                TextField(placeholder: localizer.text("add.requirement.houseNumber"),
                          text: Binding(get: { houseNumber }, set: { houseNumber = $0 }))
                    .drawnField()
                    .keyboardType(.numbersAndPunctuation)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .focused($inHouseNumber)
                    .onChange(of: houseNumber) { _, value in
                        if let limit = requirement.maxLength, value.count > limit { houseNumber = String(value.prefix(limit)) }
                    }
            }
        case .phoneDigits:
            requirementRow(requirement) {
                // Number keys, and no content type: nothing on the iPhone fills in these digits.
                TextField(placeholder: localizer.text("add.requirement.phoneDigits"), text: $phoneDigits)
                    .drawnField()
                    .font(.body.monospacedDigit())
                    .keyboardType(requirement.inputMode == "numeric" ? .numberPad : .asciiCapable)
                    .autocorrectionDisabled()
                    .onChange(of: phoneDigits) { _, value in
                        phoneDigits = requirement.normalizedValue(value)
                    }
            }
        }
    }

    /// The postcode given for the place where the parcel waits, counted by its outcome: among a lookup's postcodes without
    /// an account, as the website counts it.
    private func countPickupPostcode(_ outcome: DeliveryAnalytics.Outcome) {
        if store.isGuest { DeliveryAnalytics.shared.action("parcel-link-postcode", outcome, reason: "pickup") }
        else { DeliveryAnalytics.shared.action("pickup-postcode-given", outcome) }
    }

    private func save() {
        guard canSave, !saving else { return }
        saving = true
        errorMessage = nil
        // As it is now: the first of two saves brings the parcel back with its new link.
        let change = { [address, selectedCarrier, normalizedTrackingURL, normalizedPostcode, sentPostcode, postcodeCountry, normalizedPhoneDigits] provider in
            try await store.changeCarrier(
                parcel,
                carrier: selectedCarrier,
                trackingURL: normalizedTrackingURL.nonEmpty,
                deliveryAddress: address?.deliveryAddress,
                dpdPostcode: sentPostcode,
                dpdPostcodeCountry: catalog.sentPostcodeCountry(postcodeCountry, postcode: normalizedPostcode, for: selectedCarrier),
                phoneDigits: normalizedPhoneDigits.nonEmpty,
                providerPostcode: provider
            )
        }
        let provider = normalizedProviderPostcode
        let addressChanged = address != nil && detailsChanged
        let givesHouseNumber = lacksHouseNumber && typedAddress.houseNumber?.nonEmpty != nil
        // Other digits for those the parcel's carrier refused.
        let correctsDigits = parcel.refusedPhoneDigits != nil && selectedCarrier == parcel.carrier
            && normalizedPhoneDigits.nonEmpty != nil && normalizedPhoneDigits != parcel.phoneDigits
        // The postcode that names where the parcel waits, which its page asked for.
        let namesPickup = selectedCarrier == parcel.carrier && !normalizedPostcode.isEmpty && parcel.asksPickupPostcode(catalog)
        Task { [selectedCarrier] in
            do {
                var postcodeKept = false
                // The service takes a tracking service's postcode only for a parcel saved with the address its carrier
                // needs; the link of a parcel followed without an account takes one of the two.
                if addressChanged {
                    postcodeKept = try await change(nil)
                    if givesHouseNumber { DeliveryAnalytics.shared.action("house-number-given", spot: "change") }
                }
                if !addressChanged || (provider != nil && !store.isGuest) { postcodeKept = try await change(provider) }
                if correctsDigits { DeliveryAnalytics.shared.action("phone-digits-refused-given", .success) }
                if namesPickup { countPickupPostcode(.success) }
                dismiss()
                if postcodeKept { onPostcodeKept(selectedCarrier) }
            } catch {
                if correctsDigits { DeliveryAnalytics.shared.action("phone-digits-refused-given", .error) }
                if namesPickup { countPickupPostcode(.error) }
                errorMessage = localizer.errorMessage(error)
                saving = false
            }
        }
    }
}

/// A parcel's tracking history, newest first and grouped by day. While its carrier is being checked on opening
/// (`checkingWith`, the carrier's name), a row first under today's heading holds the news's place, under a heading of its
/// own when no scan is from today.
struct ParcelJournal: View {
    let parcel: Parcel
    let tint: Color
    var checkingWith: String?

    @EnvironmentObject private var localizer: Localizer
    @ObservedObject private var catalog = CarrierCatalog.shared
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var typeSize
    @State private var showingFullJourney = true
    /// Whether the steps behind the line that says they're only predictions are shown: not until the reader asks, but
    /// at first while the page says that the carrier posts a schedule (`Parcel.writtenAheadLine`), until a scan takes
    /// the parcel past them.
    @State private var showingPredictions: Bool

    init(parcel: Parcel, tint: Color, checkingWith: String? = nil) {
        self.parcel = parcel
        self.tint = tint
        self.checkingWith = checkingWith
        _showingPredictions = State(initialValue: parcel.writtenAheadLine != nil)
    }
    /// When the journal last woke for a planned step whose time passed while it was open.
    @State private var plannedClock = Date()

    var body: some View {
        let entries = parcel.journalEntries
        let now = max(Date(), plannedClock)
        let groups = journalDays(entries, now: now)
        let eventCount = entries.count
        // A copy the journal shows under its scan is current through that scan.
        let currentEventID = parcel.currentEvent.flatMap { current in
            entries.first { $0.id == current.id || $0.relays.contains(current) }?.id
        }
        let syncing = parcel.displayStatus.syncing
        let nextPlannedEnd = parcel.plannedEvents?.filter { $0.isAhead(of: now) }.compactMap(\.aheadUntil).min()
        // The steps the carrier's site shows that no scan confirms: those it planned and those it wrote in advance.
        let predicted = parcel.predictedLine(now: now)
        let predictedSteps = if case .steps(let steps) = predicted { steps } else { [PlannedTrackingEvent]() }
        // A carrier that writes its route ahead is named: these steps are its schedule.
        let predictedNote = localizer.text(PredictedLine.noteKey(writtenAhead: parcel.writtenAheadBy != nil),
            parcel.writtenAheadBy.map { ["carrier": catalog.info(for: $0, language: localizer.language).displayName] } ?? [:])
        // The times are the device's, wherever the carrier scanned: one quiet line under the history says so.
        let timed = entries.contains { $0.event.showsTime } || predictedSteps.contains { $0.showsTime }
        // Over the scans in another language than the reader's, day by day as the history lists them.
        let steps = groups.reduce(into: [UUID: String]()) { steps, group in
            steps.merge(localizer.stepsAbove(group.entries.map(\.event), sentBack: parcel.wasSentBack)) { step, _ in step }
        }
        let namesSteps = showingFullJourney && !steps.isEmpty
        return VStack(alignment: .leading, spacing: 0) {
            Button {
                withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.2)) { showingFullJourney.toggle() }
            } label: {
                HStack(spacing: 12) {
                    let heading = WholeWords(localizer.text("timeline.label")) { $0.font(.subheadline.weight(.semibold)) }
                    let count = Text(localizer.text(eventCount == 1 ? "detail.updateCount.one" : "detail.updateCount.many", ["count": eventCount]))
                        .font(.caption2).foregroundStyle(Brand.secondaryText)
                    if typeSize.isAccessibilitySize {
                        // At the largest text sizes the count goes under the heading, which would break mid-word beside it.
                        VStack(alignment: .leading, spacing: 2) { heading; count }
                        Spacer(minLength: 4)
                    } else {
                        heading
                        Spacer(minLength: 4)
                        count
                    }
                    Image(systemName: showingFullJourney ? "chevron.up" : "chevron.down")
                        .font(.system(size: 10, weight: .regular)).foregroundStyle(Brand.secondaryText)
                        .accessibilityHidden(true)
                }
                .frame(minHeight: 36)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityValue(localizer.text(showingFullJourney ? "design.lessJourney" : "design.fullJourney"))
            if showingFullJourney {
                switch predicted {
                case .steps(let steps):
                    PredictedSteps(steps: steps, note: predictedNote, open: $showingPredictions)
                        // Once a scan takes the parcel past its registration and the written steps, they fold again.
                        .onChange(of: parcel.writtenAheadLine != nil) { _, written in showingPredictions = written }
                case .note:
                    Text(predictedNote)
                        .font(.caption).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.top, 10).padding(.bottom, 2)
                case nil:
                    EmptyView()
                }
                if groups.isEmpty {
                    Text(localizer.text(syncing ? "timeline.emptySyncing" : "timeline.empty"))
                        .font(.footnote).foregroundStyle(Brand.secondaryText).padding(.vertical, 12)
                }
                // The check's row goes first under today's heading, or under one of its own; VoiceOver hears the check
                // from the page's status line, not here.
                let todayFirst = groups.first?.start.map { Calendar.current.isDate($0, inSameDayAs: now) } == true
                if let checkingWith, !groups.isEmpty, !todayFirst {
                    VStack(alignment: .leading, spacing: 0) {
                        Text(localizer.text("time.today"))
                            .font(.caption2).textCase(.uppercase).tracking(1)
                            .foregroundStyle(Brand.secondaryText)
                            .padding(.top, 22).padding(.bottom, 13)
                        JournalCheckingRow(carrier: checkingWith)
                    }
                    .accessibilityHidden(true)
                }
                ForEach(groups) { group in
                    Text(group.label)
                        .font(.caption2).textCase(.uppercase).tracking(1)
                        .foregroundStyle(Brand.secondaryText)
                        .fullDateHelp(group.start.map { localizer.fullDate($0) })
                        .padding(.top, 22).padding(.bottom, 13)
                        .accessibilityAddTraits(.isHeader)
                    VStack(alignment: .leading, spacing: 18) {
                        if let checkingWith, todayFirst, group.id == groups.first?.id {
                            JournalCheckingRow(carrier: checkingWith)
                        }
                        ForEach(group.entries) { entry in
                            JournalEventRow(event: entry.event, step: steps[entry.id], relays: entry.relays, runStart: entry.runStart, tint: tint,
                                isCurrent: entry.id == currentEventID,
                                syncing: syncing, sentBack: parcel.wasSentBack)
                        }
                    }
                }
                if timed {
                    Text(localizer.text("timeline.timeZone", ["zone": localizer.timeZoneName()]))
                        .font(.caption2).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.top, 22)
                }
            }
        }
        .padding(.horizontal, 2)
        .onAppear { StepNameShown.count(parcel.id, namesSteps) }
        .onChange(of: namesSteps) { _, now in StepNameShown.count(parcel.id, now) }
        // A planned step whose time passes while the journal is open goes then, not at the next refresh.
        .task(id: nextPlannedEnd) {
            guard let nextPlannedEnd else { return }
            while nextPlannedEnd > Date() {
                do { try await Task.sleep(for: .seconds(max(nextPlannedEnd.timeIntervalSinceNow, 0.1))) } catch { return }
            }
            plannedClock = Date()
        }
    }

    private func journalDays(_ entries: [JournalEntry], now: Date) -> [JournalDay] {
        var groups: [JournalDay] = []
        let calendar = Calendar.current
        for entry in entries {
            let event = entry.event
            // A scan dated by its day alone sits under that day, wherever the reader is.
            let date = event.displayDate
            let key = date.map { String(calendar.startOfDay(for: $0).timeIntervalSince1970) } ?? event.occurredAt
            if let index = groups.firstIndex(where: { $0.id == key }) {
                groups[index].entries.append(entry)
            } else {
                let label: String
                if let date {
                    if calendar.isDate(date, inSameDayAs: now) { label = localizer.text("time.today") }
                    else if let yesterday = calendar.date(byAdding: .day, value: -1, to: now),
                            calendar.isDate(date, inSameDayAs: yesterday) { label = localizer.text("time.yesterday") }
                    else { label = localizer.shortDate(date, now: now) }
                } else { label = event.occurredAt }
                groups.append(JournalDay(id: key, label: label, start: date.map { calendar.startOfDay(for: $0) }, entries: [entry]))
            }
        }
        // A scan dated by its day alone can sort among the day before's scans, west of the carrier's zone.
        return groups.enumerated().sorted { a, b in
            let (first, second) = (a.element.start ?? .distantPast, b.element.start ?? .distantPast)
            return first != second ? first > second : a.offset < b.offset
        }.map(\.element)
    }
}

/// What the page says in place of a parcel the deliveries don't have (`ParcelAbsence`): the list's spinner while the
/// account's list is read again, then why it couldn't be read, or that the parcel is gone.
private struct AbsentParcelView: View {
    let had: Bool

    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var localizer: Localizer
    @State private var asking = true
    @State private var readBefore: Date?

    private var absence: ParcelAbsence {
        ParcelAbsence(had: had, account: session.user != nil, asking: asking,
                      read: store.listIsWhole && store.listReadAt != readBefore,
                      trouble: store.serverDown.map { localizer.maintenanceText($0, readAt: nil) } ?? store.errorMessage)
    }

    var body: some View {
        Group {
            switch absence {
            case .asked: ProgressView().controlSize(.large)
            case .unread(let why): unavailable(why)
            case .gone: unavailable(localizer.text("native.parcelMissing"))
            }
        }
        .task {
            guard absence == .asked else { return }
            readBefore = store.listReadAt
            await store.load()
            if !Task.isCancelled { asking = false }
        }
    }

    private func unavailable(_ why: String) -> some View {
        ContentUnavailableView(localizer.text("common.parcel"), systemImage: "shippingbox", description: Text(why))
    }
}

/// The carrier editor opens on a recognized carrier when a prompt asks for its input.
/// Views side by side in equal widths, each as wide as the widest one needs. Short of that room it asks for more than it
/// has, so a `ViewThatFits` passes it by rather than cutting a label.
private struct EqualWidthRow: Layout {
    var spacing: CGFloat

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let widest = subviews.map { $0.sizeThatFits(.unspecified).width }.max() ?? 0
        let width = max(proposal.width ?? 0, widest * CGFloat(subviews.count) + gaps(subviews))
        let column = ProposedViewSize(width: columnWidth(width, subviews), height: proposal.height)
        return CGSize(width: width, height: subviews.map { $0.sizeThatFits(column).height }.max() ?? 0)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let column = columnWidth(bounds.width, subviews)
        for (index, subview) in subviews.enumerated() {
            subview.place(at: CGPoint(x: bounds.minX + CGFloat(index) * (column + spacing), y: bounds.minY),
                          proposal: ProposedViewSize(width: column, height: bounds.height))
        }
    }

    private func gaps(_ subviews: Subviews) -> CGFloat { spacing * CGFloat(max(subviews.count - 1, 0)) }

    private func columnWidth(_ width: CGFloat, _ subviews: Subviews) -> CGFloat {
        subviews.isEmpty ? 0 : (width - gaps(subviews)) / CGFloat(subviews.count)
    }
}

private struct CarrierEditorRequest: Identifiable {
    let id = UUID()
    var initialCarrier: CarrierID?
    /// The key of what the button that opened it says, where it asks for a detail rather than another carrier.
    var asked: String?
}

private struct JournalDay: Identifiable {
    let id: String
    let label: String
    /// The start of the day; nil for scans without a readable date, which stay last.
    let start: Date?
    var entries: [JournalEntry]
}

/// The place the news of a check on opening takes in the history: in the time's column a bar 10 high with round ends in
/// the secondary grey at 18 %, then "Checking with DHL…" in footnote in the secondary grey, shimmering. Hidden from
/// VoiceOver, which hears the check from the page's status line.
private struct JournalCheckingRow: View {
    let carrier: String
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var typeSize
    @ScaledMetric(relativeTo: .caption2) private var timeWidth: CGFloat = 38
    @ScaledMetric(relativeTo: .caption2) private var timeWidthWithPeriod: CGFloat = 64

    var body: some View {
        let layout = typeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 2)) : AnyLayout(HStackLayout(alignment: .center, spacing: 12))
        layout {
            RoundedRectangle(cornerRadius: 5)
                .fill(Brand.secondaryText.opacity(0.18))
                .frame(width: localizer.use24HourTime ? timeWidth : timeWidthWithPeriod, height: 10)
            Text(localizer.text("check.with", ["carrier": carrier]))
                .font(.footnote).foregroundStyle(Brand.secondaryText)
                .fixedSize(horizontal: false, vertical: true)
                .checkSweep(true)
        }
        .accessibilityHidden(true)
    }
}

private struct JournalEventRow: View {
    let event: TrackingEvent
    /// The scan's step in the reader's language, over words in another (`Localizer.stepsAbove`).
    var step: String?
    var relays: [TrackingEvent] = []
    var runStart: TrackingEvent?
    let tint: Color
    let isCurrent: Bool
    let syncing: Bool
    let sentBack: Bool
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var typeSize
    /// The time's column grows with its text; at the largest sizes the time goes above the scan instead.
    @ScaledMetric(relativeTo: .caption2) private var timeWidth: CGFloat = 38
    @ScaledMetric(relativeTo: .caption2) private var timeWidthWithPeriod: CGFloat = 64
    /// The dot a scan without a time has in the time's column, 5 across beside footnote words at the default size, grown
    /// with them.
    @ScaledMetric(relativeTo: .footnote) private var dot: CGFloat = 5

    var body: some View {
        let layout = typeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 2)) : AnyLayout(HStackLayout(alignment: .top, spacing: 12))
        let column = localizer.use24HourTime ? timeWidth : timeWidthWithPeriod
        let timeColor = isCurrent ? tint : Brand.secondaryText
        layout {
            if !time.isEmpty {
                Text(time)
                    .font(.caption2).monospacedDigit()
                    .foregroundStyle(timeColor)
                    .fullDateHelp(event.showsTime ? DateParser.date(event.occurredAt).map { localizer.fullDate($0, time: true) } : nil)
                    .frame(width: typeSize.isAccessibilitySize ? nil : column, alignment: .leading)
                    .padding(.top, 2)
            } else if !typeSize.isAccessibilitySize {
                // Without it the column reads as a time gone missing; a predicted step has its dashed circle there.
                Circle().fill(timeColor)
                    .frame(width: dot, height: dot)
                    .padding(.top, dot * 1.3)
                    .frame(width: column, alignment: .leading)
                    .accessibilityHidden(true)
            }
            VStack(alignment: .leading, spacing: 4) {
                if let step {
                    Text(step)
                        .font(.footnote).fontWeight(.semibold)
                        .fixedSize(horizontal: false, vertical: true)
                }
                Text(syncing && isCurrent && event.stage == .pending
                     ? localizer.text("timeline.syncing")
                     : localizer.journalWording(event, sentBack: sentBack))
                    .font(.footnote)
                    .fixedSize(horizontal: false, vertical: true)
                if let location = event.location?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty {
                    EventLocation(location: location, placed: event.place, written: event.writtenPlace)
                        .font(.caption2).foregroundStyle(Brand.secondaryText)
                }
                // A copy's words stay in sight, in case it was a scan of its own.
                ForEach(localizer.relayedWordings(event, relays: relays, sentBack: sentBack), id: \.self) { line in
                    Text(line)
                        .font(.caption2).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                }
                if let since = localizer.sameSince(event, runStart: runStart) {
                    Text(since)
                        .font(.caption2).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .accessibilityElement(children: .combine)
    }

    /// No clock time for a scan the carrier dated by its day alone, or gave no time: its day heads the group.
    private var time: String {
        if event.calendarDay != nil { return "" }
        guard let date = DateParser.date(event.occurredAt) else { return "—" }
        return localizer.clockTime(date)
    }
}

extension Localizer {
    /// A scan's words in the journal. The delivery its owner marked reads as theirs, not as a carrier's words.
    func journalWording(_ event: TrackingEvent, sentBack: Bool = false) -> String {
        event.isMarked ? text("parcel.markedByYou") : eventWording(event, sentBack: sentBack)
    }

    /// The language a scan's words are in when they show as the carrier wrote them, in another than the reader's.
    func foreignWording(_ event: TrackingEvent) -> String? {
        let base = { (language: String) in language.split(separator: "-").first.map(String.init) ?? language }
        guard !event.isMarked, let words = event.description.nonEmpty,
              let written = event.template?.language ?? event.wordingLanguage, base(written) != base(language.rawValue),
              eventDescription(words, template: event.template) == words else { return nil }
        return written
    }

    /// The step to name over a scan's words in another language than the reader's, by the scan's id, for one day's scans
    /// as the history lists them. A step the line right above already says, or is itself under, isn't said again, and a
    /// notice in no stage has none.
    func stepsAbove(_ events: [TrackingEvent], sentBack: Bool = false) -> [UUID: String] {
        let said = { (words: String) in words.lowercased(with: self.language.locale) }
        var steps: [UUID: String] = [:]
        var above: [String] = []
        for event in events {
            let words = journalWording(event, sentBack: sentBack)
            var step: String?
            if event.stage != .pending, foreignWording(event) != nil {
                step = text(sentBack && event.stage == .returned ? Parcel.sentBackKey : event.stage.localizationKey)
            }
            if let step, said(step) != said(words), !above.contains(said(step)) { steps[event.id] = step }
            above = [words, step].compactMap { $0 }.map(said)
        }
        return steps
    }

    /// The words of the rows under a scan, once each, when they differ from the scan's. One told on another day than the
    /// scan says that day: a carrier's notices stand under the scan the parcel was left at, and the newest of them can be
    /// days younger.
    func relayedWordings(_ event: TrackingEvent, relays: [TrackingEvent], sentBack: Bool = false) -> [String] {
        var seen: Set<String> = [journalWording(event, sentBack: sentBack)]
        return relays.compactMap { row in
            let words = journalWording(row, sentBack: sentBack)
            guard seen.insert(words).inserted else { return nil }
            guard let told = row.displayDate else { return words }
            if let date = event.displayDate, Calendar.current.isDate(told, inSameDayAs: date) { return words }
            return "\(words) · \(shortDate(told))"
        }
    }

    /// Under a carrier's run of the very same update, since when the parcel sat: the run's first scan's time when that
    /// was on this scan's day, its day otherwise. Nil when the row is no such run, or its first scan is dated by this
    /// scan's day alone, which heads the row already.
    func sameSince(_ event: TrackingEvent, runStart: TrackingEvent?) -> String? {
        guard let runStart, let start = runStart.displayDate else { return nil }
        guard let end = event.displayDate, Calendar.current.isDate(start, inSameDayAs: end) else {
            return text("timeline.sameSince.day", ["day": shortDate(start)])
        }
        return runStart.showsTime ? text("timeline.sameSince.time", ["time": clockTime(start)]) : nil
    }
}

/// The steps the carrier's site shows that no scan confirms, behind one line that says they're only predictions (`note`),
/// closed until the reader opens it (`open`). Opened, they list newest first, greyed, each on a dashed mark instead of a
/// time and joined by a dashed rail, with the day it was predicted for, or written in advance for once it has passed, and a
/// dashed line under them. They are no scans and count as no update.
private struct PredictedSteps: View {
    let steps: [PlannedTrackingEvent]
    let note: String
    @Binding var open: Bool
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Button {
                withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.2)) { open.toggle() }
            } label: {
                (Text(note).foregroundStyle(Brand.secondaryText)
                    + Text(verbatim: " ")
                    + Text(localizer.text(open ? "timeline.predicted.hide" : "timeline.predicted.show"))
                    .fontWeight(.semibold).foregroundStyle(.primary).underline(color: Brand.separator))
                    .font(.caption)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.top, 10).padding(.bottom, 2)
                    // Where the line alone would stand, with room below to tap.
                    .frame(maxWidth: .infinity, minHeight: 44, alignment: .topLeading)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("journal.predicted")
            if open {
                VStack(alignment: .leading, spacing: 18) {
                    ForEach(Array(steps.enumerated()), id: \.offset) { index, step in
                        PredictedStepRow(step: step, joinsNext: index < steps.count - 1)
                    }
                }
                .padding(.top, 10)
                DashedRule(axis: .horizontal)
                    .stroke(Brand.separator, style: StrokeStyle(lineWidth: 1, dash: [3, 3]))
                    .frame(height: 1)
                    .padding(.top, 18)
                    .accessibilityHidden(true)
            }
        }
    }
}

/// A predicted step laid out as a scan's row, greyed: a dashed circle where the time goes, a dashed rail down to the next
/// step's, then the words, the day it was predicted for and where. The circle and the rail grow with the words; at the
/// largest sizes the circle keeps a column of its own width beside the words, its rail beside them too.
private struct PredictedStepRow: View {
    let step: PlannedTrackingEvent
    let joinsNext: Bool
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var typeSize
    /// The time column of a scan's row, which the circle stands in.
    @ScaledMetric(relativeTo: .caption2) private var timeWidth: CGFloat = 38
    @ScaledMetric(relativeTo: .caption2) private var timeWidthWithPeriod: CGFloat = 64
    /// The circle, 12 across beside footnote words at the default size, grown with them.
    @ScaledMetric(relativeTo: .footnote) private var mark: CGFloat = 12

    var body: some View {
        let large = typeSize.isAccessibilitySize
        let scale = mark / 12
        let column = localizer.use24HourTime ? timeWidth : timeWidthWithPeriod
        let wording = localizer.plannedWording(step)
        let when = localizer.predictedDate(step)
        let location = step.location?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty
        HStack(alignment: .top, spacing: large ? 10 : 12) {
            Circle()
                .inset(by: 1.4 * scale)
                .stroke(Brand.secondaryText, style: StrokeStyle(lineWidth: 1.2 * scale, dash: [2.4 * scale, 1.9 * scale]))
                .frame(width: mark, height: mark)
                .padding(.top, 3 * scale)
                .frame(width: large ? mark : max(mark, column), alignment: .leading)
            VStack(alignment: .leading, spacing: 0) {
                Text(wording)
                    .font(.footnote).foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
                if !when.isEmpty {
                    Text(when)
                        .font(.caption2).italic().monospacedDigit().foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.top, 3)
                }
                if let location {
                    EventLocation(location: location, placed: step.place, written: step.writtenPlace)
                        .font(.caption2).foregroundStyle(Brand.secondaryText)
                        .padding(.top, 4)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        // The rail runs from just under this step's circle to just over the next one's, 18 below.
        .background(alignment: .topLeading) {
            if joinsNext {
                let width = max(1, 0.7 * scale)
                DashedRule(axis: .vertical)
                    .stroke(Brand.secondaryText.opacity(0.45), style: StrokeStyle(lineWidth: width, dash: [3 * scale, 3 * scale]))
                    .frame(width: width)
                    .padding(.top, 18 * scale).padding(.bottom, -16).padding(.leading, (mark - width) / 2)
                    .accessibilityHidden(true)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel([wording, when, location.map { EventLocation.spoken($0, placed: step.place, written: step.writtenPlace, language: localizer.language) }]
            .compactMap { $0?.nonEmpty }.joined(separator: ", "))
    }
}

/// A dashed line along the middle of its frame, across or down it.
struct DashedRule: Shape {
    let axis: Axis

    func path(in rect: CGRect) -> Path {
        var path = Path()
        if axis == .horizontal {
            path.move(to: CGPoint(x: rect.minX, y: rect.midY))
            path.addLine(to: CGPoint(x: rect.maxX, y: rect.midY))
        } else {
            path.move(to: CGPoint(x: rect.midX, y: rect.minY))
            path.addLine(to: CGPoint(x: rect.midX, y: rect.maxY))
        }
        return path
    }
}

/// The flag leads and the country closes the place, named in the reader's language, as the server read the words. A
/// place written in Chinese, Japanese or Korean script is named by the town it was placed in
/// (`TrackingLocation.place(_:placed:written:language:)`).
struct EventLocation: View {
    let location: String
    /// Where the server placed the scan: its country settles a final code that is also a state or canton.
    let placed: EventPlace?
    /// How the server read the words; without it the app reads them itself.
    var written: WrittenPlace? = nil
    @EnvironmentObject private var localizer: Localizer

    /// What VoiceOver reads of the place: its words without the flag.
    static func spoken(_ location: String, placed: EventPlace?, written: WrittenPlace? = nil, language: AppLanguage) -> String {
        let place = TrackingLocation.place(location, placed: placed, written: written, language: language)
        guard let country = place.country else { return place.name }
        let name = TrackingLocation.countryName(country, language: language)
        return place.name.isEmpty ? name : "\(place.name), \(name)"
    }

    var body: some View {
        let place = TrackingLocation.place(location, placed: placed, written: written, language: localizer.language)
        if let country = place.country {
            let text = Self.spoken(location, placed: placed, written: written, language: localizer.language)
            HStack(alignment: .firstTextBaseline, spacing: 4) {
                Text(TrackingLocation.flag(country)).font(.caption)
                Text(text).fixedSize(horizontal: false, vertical: true)
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(text)
        } else {
            Text(place.name)
        }
    }
}

/// A parcel whose updates stopped (`Parcel.shopStopped`), on its page, where the card says "Updates stopped": "Updates
/// from Amazon stopped" in the warning's orange, why under it ("amazon.fr signed you out. …"), and Sign in, Confirm it's
/// you or Connect, which opens Import from shops' sign-in to the site again, its check or its connection, as Sign in on
/// the site's row in Settings does (`ShopResumes`): in a sheet over the page that closes with it, or on the Mac in
/// Settings' window. Its next good read clears the pause, and the notice goes. The button shows where Import from shops
/// offers the site on this device, whose rules are asked for here where Settings hasn't yet. Counted shown once a launch
/// (`shop-stopped-shown`, spot `page`) and pressed (`shop-stopped-open`), by why.
struct ShopStoppedNotice: View {
    let parcel: Parcel
    let pause: ShopPause
    let site: String
    let tint: Color

    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var store: ParcelStore
    @ObservedObject private var shopImport = ShopImportStore.shared
    #if os(macOS)
    @Environment(\.openSettings) private var openSettings
    #else
    @State private var resuming = false
    #endif

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Image(systemName: "pause.circle").font(.caption.weight(.semibold)).accessibilityHidden(true)
                Text(localizer.text("parcel.shopStopped.title", ["shop": parcel.shopStoppedName]))
                    .fixedSize(horizontal: false, vertical: true)
            }
            .font(.footnote.weight(.semibold))
            .foregroundStyle(Brand.warning)
            .accessibilityAddTraits(.isHeader)
            Text(localizer.text(ShopStoppedWords.line(pause), ["site": site]))
                .font(.footnote).foregroundStyle(Brand.secondaryText)
                .fixedSize(horizontal: false, vertical: true)
            if account != nil, rules != nil {
                Button {
                    ShopStopped.opened(pause)
                    open()
                } label: {
                    Text(localizer.text(ShopStoppedWords.button(pause)))
                        .font(.footnote.weight(.semibold))
                        .frame(minHeight: 44, alignment: .leading)
                        .contentShape(Rectangle())
                }
                .buttonStyle(TactileButtonStyle())
                .foregroundStyle(tint)
                .accessibilityIdentifier("parcel.shopStopped.open")
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("parcel.shopStopped.notice")
        .countsShopStopped(parcel, spot: "page")
        .task(id: account) { await readShops() }
        #if !os(macOS)
        .sheet(isPresented: $resuming) {
            if let account {
                NavigationStack {
                    ShopImportPage(store: shopImport, account: account, onResumed: { resuming = false })
                        .toolbar {
                            ToolbarItem(placement: .cancellationAction) {
                                Button(localizer.text("common.close")) { resuming = false }
                            }
                        }
                        .environmentObject(store)
                        .environmentObject(localizer)
                }
            }
        }
        #endif
    }

    /// Whom Import from shops is kept for on this device, as Settings shows it.
    private var account: UUID? { ShopImportStore.account(store.shopImportOwner) }

    /// The rules of the shop the server opens the site of on this device; nil where it opens it to none.
    private var rules: ShopImportRules? {
        shopImport.offer(for: account)?.offeredShops.first { $0.openSites.contains { $0.site == site } }
    }

    private func open() {
        ShopResumes.shared.ask(site: site, pause: pause)
        #if os(macOS)
        openSettings()
        #else
        resuming = true
        #endif
    }

    /// Which shops the server lets the account, or a guest, import from, where Settings hasn't asked yet.
    private func readShops() async {
        guard shopImport.offer(for: account) == nil, let owner = store.shopImportOwner, let client = store.shopImportClient() else { return }
        await shopImport.read(owner, client: client)
    }
}

struct AutomaticCarrierNotice: View {
    let parcel: Parcel
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        // Only automatic carrier changes need a clock; most cards have none.
        if parcel.carrierData?.autoChangedFrom != nil {
            TimelineView(.periodic(from: .now, by: 60)) { context in
                if let from = parcel.automaticallyChangedFrom(at: context.date) {
                    Text(localizer.text("parcel.autoChangedCarrier", [
                        "carrier": CarrierCatalog.shared.info(for: from, language: localizer.language).displayName,
                    ]))
                    .font(.caption).foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
    }
}

/// One parcel under two numbers: "Merged with …" with Undo and Hide for a week after a merge, unless closed first, or,
/// for a parcel whose scans match another open one's, Merge or Keep both.
struct SameParcelNotice: View {
    let parcel: Parcel
    let suggested: Parcel?
    let tint: Color
    let working: Bool
    let answer: (SameParcelRequestAnswer) -> Void
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        if parcel.carrierData?.mergedPackageID != nil {
            // Only a merge needs a clock: its line goes after a week.
            TimelineView(.periodic(from: .now, by: 60)) { context in
                if parcel.showsMergedLine(at: context.date), let data = parcel.carrierData {
                    let name = data.mergedLabel?.nonEmpty ?? CarrierCatalog.format(data.mergedTrackingNumber ?? "", carrier: parcel.carrier)
                    prompt(localizer.text("parcel.mergedWith", ["name": name]), [("app.undo", .undo), ("parcel.mergedDismiss", .dismiss)])
                }
            }
        } else if let suggested, !parcel.isArchived {
            let name = suggested.label.nonEmpty ?? CarrierCatalog.format(suggested.trackingNumber, carrier: suggested.carrier)
            prompt(localizer.text("parcel.sameParcelAs", ["name": name]), [("parcel.sameParcelMerge", .merge), ("parcel.sameParcelKeepBoth", .keepBoth)])
        }
    }

    private func prompt(_ text: String, _ actions: [(key: String, answer: SameParcelRequestAnswer)]) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(text).font(.footnote).fixedSize(horizontal: false, vertical: true)
            HStack(spacing: 20) {
                ForEach(actions, id: \.key) { action in
                    Button { answer(action.answer) } label: {
                        Text(localizer.text(action.key))
                            .font(.footnote.weight(.semibold))
                            .frame(minHeight: 44, alignment: .leading)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(TactileButtonStyle())
                    .disabled(working)
                }
            }
        }
        .foregroundStyle(tint)
        .accessibilityElement(children: .contain)
    }
}

/// The small arrow after the words of a link that leaves Peek, growing with them.
struct OutwardArrow: View {
    @ScaledMetric(relativeTo: .footnote) private var size: CGFloat = 10

    var body: some View {
        Image(systemName: "arrow.up.right").font(.system(size: size, weight: .regular)).accessibilityHidden(true)
    }
}

/// What the carrier says of the parcel, quoted under its name: what it waits on the reader for, or, on a return in
/// progress, the scan that started it. The parcel's page and a link's sheet show it.
struct CarrierSaysNote: View {
    let words: String
    let carrier: String

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: "info.circle")
                .font(.system(size: 17))
                .foregroundStyle(Brand.secondaryText)
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 3) {
                Text(localizer.text("link.carrierSays", ["carrier": carrier])).font(.footnote.weight(.semibold))
                Text(verbatim: "“\(words)”").font(.footnote).foregroundStyle(Brand.secondaryText)
            }
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.vertical, 14)
        .padding(.horizontal, 16)
        .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(Color.secondary.opacity(0.3)))
        .accessibilityElement(children: .combine)
    }
}

/// Who can give the carrier the right address (`Parcel.openRequest`), under the flag that says it has a wrong one. Only the
/// parcel's owner gets the carrier's page to go on to, and nobody a field to write in: Peek passes no address on.
struct DeliveryRequestNote: View {
    let parcel: Parcel
    let request: DeliveryRequest
    let owner: Bool
    let tint: Color

    @EnvironmentObject private var localizer: Localizer
    @ObservedObject private var catalog = CarrierCatalog.shared

    var body: some View {
        let page = owner ? catalog.requestLink(for: request, language: localizer.language) : nil
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: "exclamationmark.triangle")
                .font(.system(size: 17))
                .foregroundStyle(Brand.secondaryText)
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 4) {
                Text(localizer.deliveryRequestLine(request, catalog: catalog))
                    .font(.footnote)
                    .fixedSize(horizontal: false, vertical: true)
                    .accessibilityIdentifier("parcel.deliveryRequest")
                if let page {
                    CarrierPageLink(url: page.url, label: localizer.text("link.help", ["carrier": page.name]), tint: tint) {
                        DeliveryAnalytics.shared.action("parcel-delivery-request-open", reason: request.who.rawValue)
                    }
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.top, 14)
        // A link's own height leaves room below it.
        .padding(.bottom, page == nil ? 14 : 4)
        .padding(.horizontal, 16)
        .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(Color.secondary.opacity(0.3)))
        .countsDeliveryRequest(parcel, shown: request.who)
    }
}

/// The carrier's own page to pay a parcel's import charges on (`Parcel.paymentPage`), under what they come to.
struct PaymentPageLink: View {
    let parcel: Parcel
    let page: ImportCharges.PaymentPage
    let tint: Color

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        let carrier = CarrierCatalog.shared.info(for: page.carrier, language: localizer.language).displayName
        CarrierPageLink(url: page.url, label: localizer.text("detail.importChargesPay", ["carrier": carrier]), tint: tint) {
            DeliveryAnalytics.shared.action("parcel-import-charges-open")
        }
        .accessibilityIdentifier("parcel.importChargesPay")
        .countsPaymentPage(parcel)
    }
}

/// A line that opens a page of the carrier's.
private struct CarrierPageLink: View {
    let url: URL
    let label: String
    let tint: Color
    let opened: () -> Void

    var body: some View {
        Link(destination: url) {
            HStack(spacing: 6) {
                WholeWords(label)
                OutwardArrow()
            }
            .font(.footnote.weight(.semibold))
            .fixedSize(horizontal: false, vertical: true)
            .frame(minHeight: 44, alignment: .leading)
        }
        .buttonStyle(.plain)
        .foregroundStyle(tint)
        .simultaneousGesture(TapGesture().onEnded(opened))
    }
}

/// What a parcel that stopped moving is told: why parcels go quiet, or, three weeks on, to ask the seller; that its
/// carrier doesn't show its journey in the destination country when it doesn't; and where to ask the carrier. No help
/// page of the carrier's own, no link. A parcel still out for delivery past its round is told only where to ask, and
/// nothing without a help page.
struct ParcelQuietNote: View {
    let parcel: Parcel
    let tint: Color
    /// Marks the parcel delivered, from the line "Already have it? Mark as delivered" under the note. Without it, no line.
    var markDelivered: (() -> Void)? = nil

    @EnvironmentObject private var localizer: Localizer
    @ObservedObject private var catalog = CarrierCatalog.shared

    var body: some View {
        let help = catalog.helpLink(for: parcel, language: localizer.language)
        // On the van past its round: only the way to the carrier's support, and the line that marks it delivered, and
        // nothing without either.
        if parcel.quietOnRound {
            if help != nil || markDelivered != nil {
                HStack(alignment: .center, spacing: 12) {
                    Image(systemName: "info.circle")
                        .font(.system(size: 17))
                        .foregroundStyle(Brand.secondaryText)
                        .accessibilityHidden(true)
                    VStack(alignment: .leading, spacing: 0) {
                        if let help { helpLink(help, label: localizer.text("link.quietRound", ["carrier": help.name])) }
                        haveIt
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .padding(.vertical, 2)
                .padding(.horizontal, 16)
                .background(Color.secondary.opacity(0.08), in: RoundedRectangle(cornerRadius: 16))
            }
        } else {
            let carrier = catalog.info(for: parcel.displayedCarrier, language: localizer.language).displayName
            let active = catalog.info(for: parcel.activeTrackingCarrier, language: localizer.language).displayName
            let abroad = catalog.hidesDestinationLeg(parcel) ? " " + localizer.text("link.quietAbroad", ["carrier": active]) : ""
            HStack(alignment: .top, spacing: 12) {
                Image(systemName: "hourglass")
                    .font(.system(size: 17))
                    .foregroundStyle(Brand.secondaryText)
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 4) {
                    Text(localizer.text(parcel.quietNoteKey(), ["carrier": carrier]) + abroad)
                        .font(.footnote).foregroundStyle(Brand.secondaryText)
                    if let help {
                        helpLink(help, label: localizer.text("link.help", ["carrier": help.name]))
                    }
                    haveIt
                }
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .padding(.top, 14)
            // A link's own height leaves room below it.
            .padding(.bottom, help == nil && markDelivered == nil ? 14 : 4)
            .padding(.horizontal, 16)
            .background(Color.secondary.opacity(0.08), in: RoundedRectangle(cornerRadius: 16))
        }
    }

    /// "Already have it? Mark as delivered", in the help link's style, where the page offers it.
    @ViewBuilder private var haveIt: some View {
        if let markDelivered {
            // Counted, with how it went, by the page that marks it.
            Button(action: markDelivered) {
                Text(localizer.text("link.quietHaveIt"))
                    .font(.footnote.weight(.semibold))
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(minHeight: 44, alignment: .leading)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .foregroundStyle(tint)
        }
    }

    private func helpLink(_ help: ParcelTrackingLink, label: String) -> some View {
        CarrierPageLink(url: help.url, label: label, tint: tint) { DeliveryAnalytics.shared.action("parcel-carrier-help") }
    }
}
