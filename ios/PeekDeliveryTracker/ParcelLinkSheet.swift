import SwiftUI
#if os(iOS)
import UIKit
#endif

/// A parcel someone shared, opened over whatever was on screen: its card, its history, and one
/// button to keep it, in an account or on this iPhone. Nothing here changes the parcel. A link the
/// site handed over with its owner key comes along by itself.
struct ParcelLinkSheet: View {
    @EnvironmentObject private var links: ParcelLinkStore
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var parcels: ParcelStore
    @EnvironmentObject private var localizer: Localizer

    /// The link handed over with its owner key that was taken along, so it is taken once.
    @State private var handedOver: UUID?
    @State private var refreshing = false
    @State private var errorMessage: String?
    @State private var unlock: UnlockReason?
    @State private var peekAiSheet: PeekAiSheetRequest?
    @StateObject private var feedback = ParcelFeedbackModel()

    var body: some View {
        NavigationStack {
            ZStack {
                SheetGround()
                switch links.phase {
                case .loading:
                    ProgressView().controlSize(.large)
                case .shown(let response):
                    shared(response)
                case .unavailable:
                    nothing(title: "link.gone.title", body: "link.gone.body")
                case .stopped:
                    nothing(title: "share.stopped.title", body: "share.stopped.body")
                case .failed(let failure):
                    failed(failure)
                }
            }
            .environment(\.inSheet, true)
            .parcelFeedback(feedback, busy: links.adding)
            .navigationTitle(title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button(localizer.text("common.close")) { links.close() }.disabled(links.adding)
                }
            }
        }
        .tint(Brand.ink)
        .environment(\.locale, localizer.language.locale)
        .interactiveDismissDisabled(links.adding)
        .unlockSheet($unlock)
        .sheet(item: $peekAiSheet) { request in
            // The parcel as the link shows it now: the sheet goes once its estimate does.
            PeekAiSheet(parcel: shownParcel(request.id))
                .environmentObject(parcels)
                .environmentObject(localizer)
        }
        .task(id: links.presentationID) {
            errorMessage = nil
            await links.load()
            await links.followCheck()
        }
        .task(id: handOver == nil ? nil : links.presentationID) {
            guard let response = handOver, handedOver != links.presentationID else { return }
            handedOver = links.presentationID
            if signedIn { add() } else { follow(response) }
        }
        .onChange(of: feedbackPage, initial: true) { _, page in
            feedback.show(page, through: links.route.map { parcels.feedbackClient(forLink: $0.id) })
        }
    }

    /// What the question under the history is asked about. A gift as its recipient sees it, a
    /// link that shows no parcel, and one whose check opening it queued is on its way (it may still show
    /// the parcel as it stood weeks ago) ask nothing, nor does a server that keeps no answers.
    private var feedbackPage: ParcelFeedbackModel.Page? {
        guard case .shown(let response) = links.phase, let link = links.route, !links.catchingUp,
              response.gift != .wrapped, response.gift != .opened, parcels.configuration.asksParcelFeedback else { return nil }
        let parcel = Parcel(shared: response.package)
        // A build without a server reads no link: what it shows is made up.
        var madeUp = !parcels.tracksWithoutAccount
        #if DEBUG
        if ParcelFeedbackPreview.variant != nil { madeUp = false }
        #endif
        return ParcelFeedbackModel.Page(
            parcel: parcel, subject: .link(link.id), showsHistory: Self.showsHistory(parcel), madeUp: madeUp,
            carrier: CarrierCatalog.shared.info(for: parcel.displayedCarrier, language: localizer.language).displayName,
            language: localizer.language
        )
    }

    private static func showsHistory(_ parcel: Parcel) -> Bool {
        CarrierCatalog.shared.tracksAutomatically(parcel.activeTrackingCarrier) || parcel.hasCarrierUpdate
    }

    /// The parcel the link shows now, while it is the one `id` names.
    private func shownParcel(_ id: UUID) -> Parcel? {
        guard case .shown(let response) = links.phase else { return nil }
        let parcel = marked(response.shownParcel)
        return parcel.id == id ? parcel : nil
    }

    /// The parcel with the delivery its guest owner marked on this iPhone, while the link's scans don't overtake it:
    /// the link's page shows the same delivered step as the board.
    private func marked(_ parcel: Parcel) -> Parcel {
        guard parcel.markedDeliveredAt == nil, let link = links.route,
              let mark = parcels.deviceMarkedDeliveredAt(linkID: link.id, under: parcel.trackingEvents) else { return parcel }
        var parcel = parcel
        parcel.markedDeliveredAt = mark
        return parcel
    }

    /// A gift keeps the sheet to itself; so does a link that shows nothing.
    private var title: String {
        // A parcel the site hands over is the person's own, and the sheet only passes by.
        if links.route?.key != nil { return "" }
        return switch links.phase {
        case .shown(let response): response.gift == .wrapped || response.gift == .opened ? "" : localizer.text("link.shared")
        case .stopped: ""
        case .loading, .unavailable, .failed: localizer.text("link.shared")
        }
    }

    // MARK: - The parcel

    private func shared(_ response: PublicParcelResponse) -> some View {
        let gift = response.gift
        let wrapped = gift == .wrapped
        let parcel = marked(response.shownParcel)
        let identity = CarrierVisualIdentity.of(parcel.displayedCarrier, language: localizer.language)
        let tint = wrapped || gift == .opened ? ExperimentalPalette.lilac : identity.ink
        // Checked with its carrier as the link opened: the card's words shimmer, it says so from 10 s and when the carrier
        // didn't answer, and the history holds a place for the news, as a parcel of the account's own does. A gift's
        // recipient sees none, as the service marks none.
        let check = wrapped || gift == .opened ? nil : links.check
        let sweeping = check?.sweeping == true
        let checkedCarrier = CarrierCatalog.shared.info(for: parcel.displayedCarrier, language: localizer.language).displayName
        return ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                // The shop it was bought from, when its sharer shows it: from the link's address, or a gift's words once
                // it is delivered.
                let shop = wrapped ? nil : FromShop(stored: links.route?.shop)
                Group {
                    if wrapped || gift == .opened {
                        GiftParcelCard(parcel: parcel, opened: gift == .opened, shop: shop, refreshing: refreshing) {
                            Task { await refresh() }
                        }
                    } else {
                        SharedParcelCard(parcel: parcel, name: links.route?.name, shop: shop, numberHint: response.package.numberHint,
                                         gift: gift == .own, check: check, checkedCarrier: checkedCarrier,
                                         showsPeekAi: parcels.showPeekAi, refreshing: refreshing) {
                            Task { await refresh() }
                        }
                    }
                }
                .countsShopBadge(response.package.id, shop: shop, action: "shop-badge-page-shown")
                // Peek AI's own estimate while it holds; a wrapped gift's link has none.
                if !wrapped, parcels.showPeekAi, parcel.shownPeekAi() != nil {
                    PeekAiPageCard(parcel: parcel) { peekAiSheet = $0 }
                }
                if let failure = links.refreshFailure {
                    note(localizer.text(failure.messageKey))
                }
                if wrapped {
                    // Its sender may show the note and who it is from early; what is inside waits for the delivery.
                    let early = response.earlyGiftWords
                    if let early { GiftNote(note: early.note, from: early.from, inside: nil) }
                    GiftSurprise(early: early != nil)
                } else if gift == .opened {
                    // What the link carried all along comes out with the delivery.
                    GiftNote(note: links.route?.note, from: links.route?.from, inside: links.route?.name)
                }
                // Its carrier waits for the right address: who can give it, with the carrier's page for the parcel's owner.
                if !wrapped, let request = parcel.openRequest() {
                    DeliveryRequestNote(parcel: parcel, request: request, owner: response.link.role == .owner, tint: tint)
                }
                // After a missed delivery or a problem, or on a return, the carrier's words say why. A wrapped gift tells none.
                if !wrapped, let words = parcel.carrierWords {
                    let says = CarrierCatalog.shared.info(for: parcel.quotedCarrier(else: parcel.displayedCarrier), language: localizer.language).displayName
                    CarrierSaysNote(words: words, carrier: parcel.returnInProgress ? parcel.returnShop ?? says : says)
                }
                // A gift cannot be kept before it is delivered: that would show its number. Following tells of what comes
                // next: once the journey is over nothing does, as on the web.
                keeping(response, keepable: response.link.canKeep && !wrapped, followable: !wrapped && !DeviceParcels.over(parcel))
                // A label waiting for its handover has not gone quiet on the way, as the card says, until three weeks have passed.
                if !wrapped, parcel.displayedCarrier != .unknown, parcel.attention() == .stalled, parcel.goneQuiet() {
                    ParcelQuietNote(parcel: parcel, tint: tint)
                }
                // Where it waits, when that point is open and a way there, as on its own page. A wrapped gift tells none.
                if !wrapped, let point = parcel.waitingAt {
                    PickupPointCard(point: point, parcel: parcel, identity: identity)
                }
                VStack(alignment: .leading, spacing: 20) {
                    // The number and the carrier's own page would tell where a gift comes from.
                    if !wrapped {
                        SharedParcelNumber(parcel: parcel, hint: response.package.numberHint, tint: tint) { feedback.visited($0.name) }
                    }
                    // A gift's recipient usually pays them at the door.
                    if let charges = localizer.importCharges(parcel) {
                        VStack(alignment: .leading, spacing: 0) {
                            SharedImportCharges(charges: charges, asksForNumber: parcel.trackingNumber.isEmpty)
                            if !wrapped, let page = parcel.paymentPage { PaymentPageLink(parcel: parcel, page: page, tint: tint) }
                        }
                    }
                    if Self.showsHistory(parcel) {
                        ParcelJournal(parcel: parcel, tint: tint, checkingWith: sweeping ? checkedCarrier : nil)
                    }
                    // The question waits while the check runs, then simply appears.
                    if feedback.standing, !sweeping { ParcelFeedbackQuestionView(model: feedback, reportsInPlace: true) }
                }
                .padding(.horizontal, 6)
                .padding(.top, 6)
            }
            .padding(.horizontal, 16)
            .padding(.top, 8)
            .padding(.bottom, 32)
            .frame(maxWidth: 560)
            .frame(maxWidth: .infinity)
        }
        .scrollIndicators(.hidden)
        // SwiftUI cancels a refreshable's own task while the sheet redraws; the read gets its own.
        .refreshable { await Task { await refresh() }.value }
    }

    /// What a link offers: one tap to keep it for someone signed in. Anyone else follows it on
    /// this iPhone, with notifications and no account, or signs in to keep it.
    @ViewBuilder private func keeping(_ response: PublicParcelResponse, keepable: Bool, followable: Bool) -> some View {
        if signedIn {
            if keepable {
                if case .already(let parcelID) = links.claim {
                    alreadyFollowed(parcelID)
                } else {
                    VStack(spacing: 8) {
                        if links.claim == .full { note(localizer.text("linkapp.full")) }
                        if let errorMessage { note(errorMessage) }
                        primaryButton(localizer.text("link.add"), symbol: "plus", busy: links.adding, action: add)
                        hint(localizer.text("link.addHint"))
                    }
                }
            }
        } else if let parcelID = parcels.followedHere(response) {
            alreadyFollowed(parcelID, here: true)
        } else if followable, followsHere {
            VStack(spacing: 8) {
                if let errorMessage { note(errorMessage) }
                primaryButton(localizer.text("native.follow.action"), symbol: "bell", busy: links.adding) { follow(response) }
                hint(localizer.text("native.follow.hint"))
                if keepable, canSignIn {
                    Button(localizer.text("link.signInToAdd"), action: signIn)
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(Brand.ink)
                        .frame(maxWidth: .infinity, minHeight: 44)
                        .disabled(links.adding)
                }
            }
        } else if keepable, canSignIn {
            primaryButton(localizer.text("link.signInToAdd"), symbol: nil, busy: false, action: signIn)
        }
    }

    private func hint(_ text: String) -> some View {
        Text(text)
            .font(.caption)
            .foregroundStyle(Brand.secondaryText)
            .multilineTextAlignment(.center)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity)
    }

    /// Following without an account: a build with a server, once the saved account, if any, has reopened.
    private var followsHere: Bool {
        if case .loading = session.state { return false }
        return parcels.tracksWithoutAccount
    }

    /// The link on screen, read with the owner key the site handed over, and nothing done with it yet.
    private var handOver: PublicParcelResponse? {
        guard case .shown(let response) = links.phase, links.route?.key != nil, response.link.role == .owner else { return nil }
        if case .loading = session.state { return nil }
        return signedIn || followsHere ? response : nil
    }

    /// Not while the saved account is still being reopened, and not in a build with no way to sign in.
    private var canSignIn: Bool {
        if case .loading = session.state { return false }
        return session.configuration.authenticationConfigured
    }

    private var signedIn: Bool {
        #if DEBUG
        if links.previewsSignedIn { return true }
        #endif
        return session.user != nil
    }

    private func primaryButton(_ title: String, symbol: String?, busy: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 9) {
                if busy {
                    ProgressView().tint(Brand.onAccent)
                } else if let symbol {
                    Image(systemName: symbol).font(.body.weight(.semibold)).accessibilityHidden(true)
                }
                Text(title).multilineTextAlignment(.center)
            }
            .font(.headline)
            .foregroundStyle(Brand.onAccent)
            .padding(.horizontal, 20)
            .padding(.vertical, 13)
            .frame(maxWidth: .infinity, minHeight: 50)
            .background(Brand.accent, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .contentShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        }
        .buttonStyle(TactileButtonStyle())
        .disabled(busy)
    }

    /// `here`: the parcel is among the ones this iPhone follows itself, which show when it opens.
    private func alreadyFollowed(_ parcelID: UUID?, here: Bool = false) -> some View {
        let name = parcelID.flatMap { id in parcels.parcels.first { $0.id == id } }?.label.nonEmpty
        return VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .top, spacing: 12) {
                Image(systemName: "checkmark.circle.fill")
                    .font(.body)
                    .foregroundStyle(ExperimentalPalette.delivered)
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 3) {
                    Text(localizer.text("link.already.title")).font(.subheadline.weight(.semibold))
                    if let name {
                        Text(localizer.text("link.already.body", ["name": name]))
                            .font(.footnote).foregroundStyle(Brand.secondaryText)
                    }
                }
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityElement(children: .combine)
            }
            if let parcelID {
                Button {
                    DeliveryAnalytics.shared.action("parcel-link-open-existing")
                    if here { parcels.showDeviceParcels() }
                    links.openExisting(parcelID)
                } label: {
                    HStack(spacing: 6) {
                        Text(localizer.text("link.open"))
                        Image(systemName: "chevron.right").font(.caption.weight(.semibold)).accessibilityHidden(true)
                    }
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(Brand.onAccent)
                    .frame(maxWidth: .infinity, minHeight: 44)
                    .background(Brand.accent, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                    .contentShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                }
                .buttonStyle(TactileButtonStyle())
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Brand.raised, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }

    private func note(_ text: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            Image(systemName: "exclamationmark.circle").accessibilityHidden(true)
            Text(text).fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 0)
        }
        .font(.footnote)
        .foregroundStyle(Brand.warning)
        .padding(12)
        .background(Brand.warningSoft.opacity(0.6), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    // MARK: - No parcel

    /// A link that shows no parcel: forgotten or unknown alike, or one whose owner stopped sharing it.
    private func nothing(title: String, body: String) -> some View {
        VStack(spacing: 12) {
            SmallPip()
                .frame(width: 120)
                .saturation(0.3)
                .opacity(0.8)
                .padding(.bottom, 8)
            Text(localizer.text(title))
                .font(.title2.weight(.semibold))
                .accessibilityAddTraits(.isHeader)
            Text(localizer.text(body))
                .font(.subheadline)
                .foregroundStyle(Brand.secondaryText)
            Button(localizer.text("common.close")) { links.close() }
                .buttonStyle(.borderedProminent)
                .tint(Brand.accent)
                .foregroundStyle(Brand.onAccent)
                .padding(.top, 8)
        }
        .multilineTextAlignment(.center)
        .fixedSize(horizontal: false, vertical: true)
        .padding(.horizontal, 32)
        .frame(maxWidth: 480)
    }

    private func failed(_ failure: ParcelLinkFailure) -> some View {
        VStack(spacing: 12) {
            Image(systemName: failure == .offline ? "wifi.exclamationmark" : "exclamationmark.circle")
                .font(.system(size: 34, weight: .light))
                .foregroundStyle(Brand.secondaryText)
                .accessibilityHidden(true)
            Text(localizer.text(failure.messageKey))
                .font(.subheadline)
                .foregroundStyle(Brand.secondaryText)
            Button(localizer.text("app.tryAgain")) {
                Task { await refresh() }
            }
            .buttonStyle(.borderedProminent)
            .tint(Brand.accent)
            .foregroundStyle(Brand.onAccent)
            .disabled(refreshing)
            .padding(.top, 8)
        }
        .multilineTextAlignment(.center)
        .fixedSize(horizontal: false, vertical: true)
        .padding(.horizontal, 32)
        .frame(maxWidth: 480)
    }

    // MARK: - Actions

    private func refresh() async {
        guard !refreshing else { return }
        refreshing = true
        await links.load()
        refreshing = false
    }

    private func add() {
        guard !links.adding, let link = links.route else { return }
        links.adding = true
        errorMessage = nil
        Task {
            do {
                let claim = try await parcels.keep(link)
                // The person may have closed this link, or opened another, while it was kept.
                if links.route == link { links.resolve(claim) }
            } catch where error.isCancellation {
            } catch {
                errorMessage = localizer.errorMessage(error)
            }
            links.adding = false
        }
    }

    /// Follows the parcel on this iPhone. One that was here already opens.
    private func follow(_ response: PublicParcelResponse) {
        guard !links.adding, let link = links.route else { return }
        DeliveryAnalytics.shared.action("parcel-link-alerts")
        links.adding = true
        errorMessage = nil
        Task {
            do {
                let claim = try await parcels.follow(link, response)
                // The person may have closed this link, or opened another, meanwhile.
                if links.route == link {
                    if case .already(let parcelID?) = claim { links.openExisting(parcelID) } else { links.resolve(claim) }
                }
            } catch where error.isCancellation {
            } catch {
                errorMessage = localizer.errorMessage(error)
            }
            links.adding = false
        }
    }

    /// Signing in happens over the sheet, which then shows the parcel as someone signed in sees it.
    private func signIn() {
        DeliveryAnalytics.shared.action("parcel-link-sign-in")
        links.rememberForSignIn()
        unlock = .account
    }
}

/// The shared parcel's card: what is happening first, since a shared parcel rarely has a name.
private struct SharedParcelCard: View {
    let parcel: Parcel
    let name: String?
    /// The shop it was bought from, when the link shows it: in a pill beside the carrier or under it.
    var shop: FromShop? = nil
    /// What stands for the number when the link hides it.
    var numberHint: ParcelNumberHint? = nil
    /// The parcel is a gift, seen by its sender: the usual card, marked.
    var gift = false
    /// The check opening the link queued, and the carrier it asks (`ParcelLinkStore.check`).
    var check: ParcelCheck? = nil
    var checkedCarrier = ""
    /// Whether the reader shows Peek AI, whose doubt on the carrier's date is a "?" after it.
    var showsPeekAi = false
    let refreshing: Bool
    let onRefresh: () -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var typeSize
    @ObservedObject private var catalog = CarrierCatalog.shared
    @State private var atlas: WorldAtlas?
    @State private var showingMap = false
    /// How far the box of a parcel that arrived has opened: it is seen closed first, so the opening is seen.
    @State private var open = 0.0
    /// Where the delivering carrier's mark and the shop's pill stand on the card, which the map keeps clear of.
    @State private var lowerMarks: CGRect?
    /// The shop's pill stands beside the first mark, where the card takes no room for it.
    @State private var shopBeside = false
    /// Where the refresh and globe buttons stand on the card, which the map's names keep clear of. Each is measured on its
    /// own, so the row shares out its width as it always has.
    @State private var refreshButton: CGRect?
    @State private var globeButton: CGRect?

    /// The card, from its top left corner: where its map is drawn from.
    private static let cardSpace = "shared-parcel-card"

    private var identity: CarrierVisualIdentity {
        CarrierVisualIdentity.of(parcel.displayedCarrier, catalog: catalog, language: localizer.language)
    }
    /// Scans with places are drawn as a route across the top of the card, as on the parcel's own page.
    private var placed: Bool { parcel.hasMappedPlace }
    /// Without a route, a parcel that arrived shows its open box above the words, as its page does.
    private var arrived: Bool { !placed && parcel.currentStage == .delivered && !typeSize.isAccessibilitySize }
    /// The label on the kraft parcel's side, with the number as the link shows it. A number no carrier knows has none.
    private var label: PipLabel? {
        guard parcel.carrier != .unknown || parcel.hasCarrierUpdate else { return nil }
        return PipLabel(identity: identity, number: numberHint?.masked ?? CarrierCatalog.format(parcel.trackingNumber, carrier: parcel.carrier))
    }

    var body: some View {
        let identity = identity
        let route = placed ? atlas.map { ParcelRoute(parcel: parcel, atlas: $0, language: localizer.language) } : nil
        // Handed from one carrier to another, or about to be, the card carries both marks and says who delivers, as the
        // parcel's own card does.
        let delivering = parcel.deliveringCarrier
        let delivery = delivering.map { CarrierVisualIdentity.of($0, catalog: catalog, language: localizer.language) }
        // With a second mark or the shop's pill under the first over its map, the card is taller by theirs, all of it map.
        // A pill beside the first mark adds nothing.
        let room = ParcelPageMarks.room(delivery: delivery != nil, pillUnder: shop != nil && !shopBeside)
        let deliveryLine = delivering.map {
            localizer.text(parcel.deliveryLineKey, ["carrier": catalog.info(for: $0, language: localizer.language).displayName])
        }
        VStack(alignment: .leading, spacing: 16) {
            HStack(alignment: .firstMark, spacing: 4) {
                // Over the route, the lines under the first mark take no room of their own, and the map keeps clear of
                // them; on a card without one they take their own. The pill stands beside the first mark where the room
                // before the buttons leaves it.
                ParcelPageMarks(identity: identity, delivery: delivery, shop: shop, ink: placed ? identity.mapInk(backing: 0.07) : identity.ink,
                                over: placed, space: Self.cardSpace, shopBeside: { shopBeside = $0 }) { lowerMarks = $0 }
                    .layoutPriority(1)
                Spacer(minLength: 8)
                // Over the map, the ink that reads on its countries.
                LinkRefreshButton(parcel: parcel, refreshing: refreshing, tint: placed ? identity.mapInk : identity.ink, action: onRefresh)
                    .onGeometryChange(for: CGRect.self) { $0.frame(in: .named(Self.cardSpace)) } action: { refreshButton = $0 }
                if placed {
                    Button { showingMap = true } label: {
                        Image(systemName: "globe")
                            .font(.system(size: 17))
                            .frame(width: 44, height: 44)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .foregroundStyle(identity.ink.opacity(0.75))
                    .disabled(route == nil)
                    .accessibilityLabel(localizer.text("map.open"))
                    .onGeometryChange(for: CGRect.self) { $0.frame(in: .named(Self.cardSpace)) } action: { globeButton = $0 }
                }
            }
            .frame(minHeight: 44)
            if placed {
                // Room for the route engraved behind this part of the card.
                Color.clear.frame(height: 68 + room).allowsHitTesting(false)
            }
            if arrived {
                UnwrappingParcel(open: open, celebrating: open > 0, label: label)
                    .frame(width: 230, height: 230 * PipGeometry.frame.height / PipGeometry.frame.width)
                    .padding(.top, -34)
                    .padding(.bottom, -22)
                    .frame(maxWidth: .infinity)
            }
            HStack(alignment: .center, spacing: 12) {
                VStack(alignment: arrived ? .center : .leading, spacing: 6) {
                    if gift {
                        Label(localizer.text("share.gift.marker"), systemImage: "gift")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(ExperimentalPalette.lilac)
                            .padding(.horizontal, 8)
                            .padding(.vertical, 3)
                            .background(Brand.paper.opacity(0.72), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                    }
                    if let name {
                        Text(name).font(.subheadline.weight(.medium))
                    }
                    Text(localizer.parcelStatus(parcel))
                        .font((arrived ? Font.largeTitle : .title).weight(.semibold))
                        .accessibilityAddTraits(.isHeader)
                        .checkSweep(check?.sweeping == true)
                        .checkHeard(check.map { localizer.checkLine($0, carrier: checkedCarrier) })
                    if let detail {
                        let doubted = localizer.parcelPeekAiDoubts(parcel, shown: showsPeekAi)
                        // Peek AI's doubt on the carrier's date: a "?" after it, and its card under this one says how often.
                        Text(detail)
                            .font(.subheadline.weight(.medium))
                            .peekAiDoubt(doubted ? localizer.peekAiDoubtSaid : nil)
                            .foregroundStyle(identity.ink)
                            .checkSweep(check?.sweeping == true)
                            .countsPeekAiDoubt(parcel, shown: doubted)
                    }
                    // At its pickup point for three weeks without a word from its carrier: since when, under the point's name.
                    if !gift, let longWait = localizer.parcelLongWait(parcel) {
                        Text(longWait)
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(identity.ink)
                            .checkSweep(check?.sweeping == true)
                            .accessibilityIdentifier("link.longWait")
                    }
                    // Still at it from 10 s, in the carrier's ink, or the carrier didn't answer, in the warning's orange.
                    // VoiceOver hears it from the status.
                    if let check, check != .checking {
                        Text(localizer.checkLine(check, carrier: checkedCarrier))
                            .font(.caption)
                            .foregroundStyle(check == .failed ? Brand.warning : identity.ink)
                            .accessibilityHidden(true)
                            .accessibilityIdentifier("link.check")
                    }
                    // Customs, a missed delivery or a problem, and what its carrier waits for, which the notes under the card
                    // explain.
                    if let flag = parcel.sharedFlag() {
                        ParcelFlag(text: localizer.text(flag.localizationKey), symbol: "exclamationmark.triangle")
                    }
                    // Why it goes or went back, by the scan that says so.
                    if !gift, let reason = localizer.parcelReturnReason(parcel) {
                        Text(reason)
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .accessibilityIdentifier("link.returnReason")
                            .countsReturnReason(parcel)
                    }
                    // A carrier that wrote its route ahead: that it posts a schedule. The card shows no flag that would
                    // say it already.
                    if !gift, let line = localizer.writtenAheadLine(for: parcel) {
                        Text(line)
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .accessibilityIdentifier("link.writtenAhead")
                            .countsWrittenAhead(parcel, shown: parcel.writtenAheadLine)
                    }
                    // Once Peek stopped checking it on its schedule, a second line says so.
                    if !gift, let line = localizer.checksStoppedLine(for: parcel) {
                        Text(line)
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .accessibilityIdentifier("link.checksStopped")
                    }
                    let sender = parcel.carrierData?.senderName?.nonEmpty
                    let pickedUpAt = parcel.currentStage == .delivered ? PickupPoint(parcel.carrierData?.pickupPoint)?.name : nil
                    if sender != nil || pickedUpAt != nil || deliveryLine != nil {
                        VStack(alignment: arrived ? .center : .leading, spacing: 2) {
                            if let sender { Text(localizer.text("parcel.sender", ["sender": sender])) }
                            if let pickedUpAt { Text(localizer.text("parcel.pickedUpAt", ["place": pickedUpAt])) }
                            if let deliveryLine { Text(deliveryLine) }
                        }
                        .font(.caption).foregroundStyle(Brand.secondaryText)
                    }
                    // A label a day old or more: the sender still has the parcel, and the carrier can tell nothing until they
                    // hand it over, or at a carrier that gets its parcels after a flight, it was announced there from the first
                    // day (`notScannedLine`); unless the carrier wrote the rest of its timeline ahead, whose line in the history
                    // says the rest are predictions.
                    if !gift, let line = parcel.notScannedLine() {
                        Text(localizer.text(line.localizationKey,
                                            ["carrier": catalog.info(for: parcel.displayedCarrier, language: localizer.language).displayName]))
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .countsNotScanned(parcel, shown: line)
                    }
                    // A delivery its carrier writes on a schedule, or wrote in advance and its site now shows: those are
                    // estimates, and the seller or the carrier is who to ask.
                    if !gift, parcel.scheduledDelivery {
                        Text(catalog.estimatesNote(parcel.displayedCarrier, localizer: localizer))
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                    }
                    // Under the line that says the carrier posts a schedule, only who to ask.
                    if !gift, parcel.writtenDelivery, let writer = parcel.writtenAheadBy {
                        Text(catalog.estimatesNote(writer, localizer: localizer, askOnly: parcel.writtenAheadLine != nil))
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                    }
                    // A return the carrier still scans on its way back stays returned, and Peek keeps following it. Any
                    // return sends the reader to the sender.
                    if !gift {
                        let carrier = catalog.info(for: parcel.returningCarrier, language: localizer.language).displayName
                        ForEach(localizer.sharedReturnLines(parcel, carrier: carrier), id: \.self) { line in
                            Text(line).font(.caption).foregroundStyle(Brand.secondaryText)
                        }
                    }
                    // The carrier's own site is down for every parcel, or refuses every check; its page for the number, when the
                    // link shows it.
                    if !gift, let trouble = parcel.shownCarrierTrouble {
                        let name = catalog.info(for: trouble.carrier, language: localizer.language).displayName
                        Text(trouble.note(name, localizer: localizer))
                            .font(.caption).foregroundStyle(Brand.secondaryText)
                            .countsRefusal(parcel, shown: trouble.refused)
                        if let url = trouble.trackingURL.flatMap(URL.init(string:)), ["https", "http"].contains(url.scheme) {
                            Link(localizer.text("parcel.carrierOutageLink", ["carrier": name]), destination: url)
                                .font(.caption.weight(.medium)).foregroundStyle(identity.ink)
                                .simultaneousGesture(TapGesture().onEnded { trouble.countLink() })
                        }
                    }
                }
                .multilineTextAlignment(arrived ? .center : .leading)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: arrived ? .center : .leading)
                // Without a route to draw, the kraft parcel keeps the card company, its carrier's label on its side.
                if !placed, !arrived, !typeSize.isAccessibilitySize {
                    SmallPip(label: label).frame(width: 84)
                }
            }
            ExperimentalJourneyRail(stage: parcel.currentStage, written: gift ? nil : parcel.writtenAheadStep?.stage,
                                    returning: parcel.returnInProgress, sentBack: parcel.wasSentBack,
                                    toPoint: parcel.goesToPickupPoint,
                                    tint: identity.ink.opacity(0.45), compact: true)
                .countsCollectBy(parcel, shown: localizer.parcelCollectBy(parcel) != nil)
                .countsLongWait(parcel, shown: !gift && localizer.parcelLongWait(parcel) != nil)
                .countsReturning(parcel)
                .countsLocalName(parcel, language: localizer.language)
        }
        .padding(18)
        .coordinateSpace(.named(Self.cardSpace))
        .background(alignment: .top) {
            // A map that keeps clear of the second mark, the pill and the buttons waits to know where they stand, rather than moving
            // once it does.
            let marked = delivery != nil || shop != nil
            if let atlas, let route, !marked || lowerMarks != nil, let refreshButton, let globeButton {
                // The status is written over the bottom of the map, so Pip stays above it.
                RouteEngraving(atlas: atlas, route: route, stage: parcel.currentStage, returning: parcel.returnInProgress,
                               identity: identity, floor: 160 + room,
                               covered: marked ? lowerMarks : nil, buttons: refreshButton.union(globeButton), room: room)
                    .frame(height: 176 + room)
                    .clipShape(UnevenRoundedRectangle(topLeadingRadius: 24, topTrailingRadius: 24, style: .continuous))
                    .contentShape(Rectangle())
                    .onTapGesture { showingMap = true }
                    .transition(.opacity)
            }
        }
        .cardEdge(RoundedRectangle(cornerRadius: 24, style: .continuous))
        .background(identity.surface, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
        .accessibilityElement(children: .contain)
        .task(id: placed) {
            guard placed, atlas == nil else { return }
            let loaded = await WorldAtlas.bundled.value
            withAnimation(reduceMotion ? nil : .easeOut(duration: 0.5)) { atlas = loaded }
        }
        .onChange(of: arrived, initial: true) { _, arrived in
            guard arrived else { open = 0; return }
            withAnimation(reduceMotion ? nil : .spring(duration: 0.9, bounce: 0.2).delay(0.25)) { open = 1 }
        }
        .fullScreenCover(isPresented: $showingMap) {
            if let atlas {
                ParcelMapScreen(
                    atlas: atlas, route: ParcelRoute(parcel: parcel, atlas: atlas, language: localizer.language),
                    stage: parcel.currentStage, returning: parcel.returnInProgress, accent: identity.ink
                )
                .environmentObject(localizer)
            }
        }
        .onChange(of: showingMap) { _, open in
            if open { DeliveryAnalytics.shared.action("parcel-map-open") }
        }
    }

    private var detail: String? { localizer.sharedParcelDetail(parcel) }
}

extension Localizer {
    /// Where a shared parcel waits and until when, when it is expected, or the day it arrived.
    func sharedParcelDetail(_ parcel: Parcel, now: Date = Date()) -> String? {
        let day = parcelCompletionDate(parcel, now: now) ?? parcelReturningSince(parcel, now: now) ?? parcelExpectedDay(parcel, now: now) ?? parcelCollectBy(parcel, now: now)
        return capitalized([parcel.pickupPlace, day].compactMap { $0 }.joined(separator: " · ")).nonEmpty
    }

    /// What a shared parcel's card says of its return to the sender, as the web's page does: Peek keeps following one
    /// `carrier` still scans on its way back, and the sender is who to ask. Nothing of one its shop alone says is being
    /// returned (`Parcel.returnShop`): its reader sent it back.
    func sharedReturnLines(_ parcel: Parcel, carrier: String) -> [String] {
        guard parcel.returnShop == nil, parcel.displayedCarrier != .unknown,
              parcel.returnInProgress || parcel.currentStage == .returned else { return [] }
        let sender = text(parcel.heldReturn || parcel.returnInProgress ? "link.returning" : "link.returned", ["carrier": carrier])
        return parcel.heldReturn ? [text("parcel.returnUnderWay", ["carrier": carrier]), sender] : [sender]
    }

    /// "Arrives today, 13:00–17:00" while a gift is on its way; "Delivered today at 14:12" once it is there.
    /// Without a clock time the card's own line gives the day ("Today").
    func giftDetail(_ parcel: Parcel, opened: Bool, now: Date = Date()) -> String? {
        if opened {
            guard let event = parcel.currentEvent, event.stage == .delivered else { return nil }
            if event.calendarDay != nil { return sharedParcelDetail(parcel, now: now) }
            guard let date = DateParser.date(event.occurredAt) else { return nil }
            return text("share.gift.delivered", ["date": deliveryDate(date, now: now), "time": clockTime(date)])
        }
        if let estimate = parcelDeliveryEstimate(parcel, now: now) { return text("share.gift.arrives", ["date": estimate]) }
        // A gift's card names no stage, so it says what out for delivery means.
        return parcelArrivesToday(parcel, now: now) ? text("share.gift.arrives", ["date": text("time.today")]) : nil
    }
}

/// When the carrier last answered; a tap reads the link again. In a narrow card or at large
/// type, the arrow alone stays.
private struct LinkRefreshButton: View {
    let parcel: Parcel
    let refreshing: Bool
    let tint: Color
    let action: () -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        ViewThatFits(in: .horizontal) {
            button(dated: true)
            button(dated: false)
        }
    }

    private func button(dated: Bool) -> some View {
        Button(action: action) {
            HStack(spacing: 6) {
                if dated, parcel.answeredAt != nil {
                    // The age is written out, so it is kept current while the sheet stays open.
                    TimelineView(.periodic(from: .now, by: 60)) { context in
                        Text(localizer.updated(parcel, now: context.date) ?? "")
                    }
                }
                Group {
                    if refreshing { ProgressView().controlSize(.mini) }
                    else { Image(systemName: "arrow.clockwise").font(.caption2.weight(.medium)) }
                }
                .frame(width: 16, height: 16)
            }
            .font(.caption)
            .lineLimit(1)
            .fixedSize()
            .frame(minWidth: 44, minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        // The card's ink, or over its map the ink that reads there: the age is words, and anything fainter reads under
        // 4.5:1 on some cards (`ContrastTests`).
        .foregroundStyle(tint)
        .disabled(refreshing)
        .accessibilityLabel(localizer.text("detail.checkNow"))
        // Voice Control answers to the age the button shows, as well as to its name.
        .accessibilityInputLabels([
            dated ? localizer.updated(parcel) : nil,
            localizer.text("detail.checkNow"),
        ].compactMap { $0 })
        .accessibilityValue(localizer.updated(parcel) ?? "")
    }
}

/// A gift as its recipient sees it: wrapped while it is on its way, with nothing about who
/// sent it or what it is, and the open box once it is delivered.
private struct GiftParcelCard: View {
    let parcel: Parcel
    let opened: Bool
    /// The shop it was bought from, when its sender shows it: once it is delivered, in a pill beside the carrier or under it.
    var shop: FromShop? = nil
    let refreshing: Bool
    let onRefresh: () -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var typeSize
    @ObservedObject private var catalog = CarrierCatalog.shared
    /// How far the box has opened: it is seen closed first, so the opening is seen.
    @State private var open = 0.0

    var body: some View {
        let identity = CarrierVisualIdentity.of(parcel.displayedCarrier, catalog: catalog, language: localizer.language)
        // Handed from one carrier to another, or about to be, a gift carries both marks and says who delivers, as any
        // shared card does: its journey tells the country it comes from anyway, and the one who rings is news.
        let delivering = parcel.deliveringCarrier
        let delivery = delivering.map { CarrierVisualIdentity.of($0, catalog: catalog, language: localizer.language) }
        let deliveryLine = delivering.map {
            localizer.text(parcel.deliveryLineKey, ["carrier": catalog.info(for: $0, language: localizer.language).displayName])
        }
        let tone = ExperimentalPalette.lilac
        let width: CGFloat = typeSize.isAccessibilitySize ? 150 : opened ? 250 : 220
        VStack(spacing: 0) {
            HStack(alignment: .firstMark, spacing: 4) {
                ParcelPageMarks(identity: identity, delivery: delivery, shop: opened ? shop : nil, ink: Brand.ink, over: false,
                                space: "gift-parcel-card")
                    .layoutPriority(1)
                Spacer(minLength: 8)
                LinkRefreshButton(parcel: parcel, refreshing: refreshing, tint: tone, action: onRefresh)
            }
            .frame(minHeight: 44)
            UnwrappingParcel(open: opened ? open : 0, celebrating: opened && open > 0, ribbon: true)
                .frame(width: width, height: width * PipGeometry.frame.height / PipGeometry.frame.width)
                .padding(.top, opened ? -6 : -16)
                .padding(.bottom, opened ? -8 : -6)
            VStack(spacing: 7) {
                Text(localizer.text(opened ? "share.gift.here" : "share.gift.headline"))
                    .font((opened ? Font.largeTitle : .title).weight(.semibold))
                    .accessibilityAddTraits(.isHeader)
                if let detail {
                    Text(detail)
                        .font(.callout.weight(.medium))
                        .foregroundStyle(tone)
                }
                if let deliveryLine {
                    Text(deliveryLine).font(.caption).foregroundStyle(Brand.secondaryText)
                }
            }
            .multilineTextAlignment(.center)
            .fixedSize(horizontal: false, vertical: true)
            if !opened {
                ExperimentalJourneyRail(stage: parcel.currentStage, tint: tone.opacity(0.55), compact: true)
                    .padding(.top, 18)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.horizontal, 18)
        .padding(.top, 10)
        .padding(.bottom, 20)
        .cardEdge(RoundedRectangle(cornerRadius: 24, style: .continuous))
        .background(ExperimentalPalette.lilacSurface, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
        .accessibilityElement(children: .contain)
        .onChange(of: opened, initial: true) { _, opened in
            guard opened else { open = 0; return }
            withAnimation(reduceMotion ? nil : .spring(duration: 0.9, bounce: 0.2).delay(0.25)) { open = 1 }
        }
    }

    private var detail: String? { localizer.giftDetail(parcel, opened: opened) }
}

/// Under a gift on its way: why the sheet says so little. With its note shown early, only what is inside waits.
private struct GiftSurprise: View {
    var early = false

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
            Image(systemName: "gift").accessibilityHidden(true)
            Text(localizer.text(early ? "share.gift.surpriseInside" : "share.gift.surprise")).fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 0)
        }
        .font(.footnote)
        .foregroundStyle(Brand.secondaryText)
        .padding(.horizontal, 6)
    }
}

/// What a gift's link carried all along and shows once the parcel is delivered: the sender's
/// note, who it is from, and what is inside. The note and who it is from may show before, when its sender said so.
private struct GiftNote: View {
    let note: String?
    let from: String?
    let inside: String?

    @EnvironmentObject private var localizer: Localizer

    private static let paper = Brand.color(light: "#FFFDF7", dark: "#2C2A24")
    private static let edge = Brand.color(light: "#EBE5D6", dark: "#45413A")
    private static let fold = Brand.color(light: "#D8CFB8", dark: "#55503F")
    private static let ink = Brand.color(light: "#3B3A33", dark: "#ECE7DA")
    private static let signature = Brand.color(light: "#6B675A", dark: "#B9B3A4")

    var body: some View {
        if note != nil || from != nil || inside != nil {
            VStack(alignment: .leading, spacing: 0) {
                if let note {
                    Text(note)
                        .font(.system(.title3, design: .serif).weight(.semibold).italic())
                        .foregroundStyle(Self.ink)
                        .lineSpacing(4)
                }
                if let from {
                    Text("— " + from)
                        .font(.system(.body, design: .serif).weight(.semibold).italic())
                        .foregroundStyle(Self.signature)
                        .padding(.top, note == nil ? 0 : 10)
                }
                if let inside {
                    let line = LittleWords.around(
                        localizer.text("share.gift.inside"), "name", value: inside, languageCode: localizer.language.rawValue)
                    if note != nil || from != nil {
                        Line()
                            .stroke(Self.fold, style: StrokeStyle(lineWidth: 1, dash: [4, 3]))
                            .frame(height: 1)
                            .padding(.top, 16)
                            .padding(.bottom, 12)
                    }
                    HStack(alignment: .firstTextBaseline, spacing: 8) {
                        Image(systemName: "gift").foregroundStyle(Brand.secondaryText).accessibilityHidden(true)
                        (Text(line.before).foregroundStyle(Brand.secondaryText) + Text(inside).fontWeight(.semibold)
                            + Text(line.after).foregroundStyle(Brand.secondaryText))
                    }
                    .font(.footnote)
                }
            }
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(20)
            .background(Self.paper, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 20, style: .continuous).strokeBorder(Self.edge))
            .rotationEffect(.degrees(-0.8))
            .accessibilityElement(children: .combine)
        }
    }

    private struct Line: Shape {
        func path(in rect: CGRect) -> Path {
            var path = Path()
            path.move(to: CGPoint(x: rect.minX, y: rect.midY))
            path.addLine(to: CGPoint(x: rect.maxX, y: rect.midY))
            return path
        }
    }
}

/// The tracking number as the link shows it: whole, to copy and look up, or with its middle hidden. Each carrier's own
/// page stands under its number.
/// What importing the parcel costs. Charges that can be paid online send a reader without the
/// number, which the carrier asks for, to whoever shared the parcel.
private struct SharedImportCharges: View {
    let charges: ImportChargesLine
    let asksForNumber: Bool

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(localizer.text("detail.importCharges")).font(.caption2).foregroundStyle(Brand.secondaryText)
            Text(charges.text).font(.footnote).fixedSize(horizontal: false, vertical: true)
            if charges.payableOnline && asksForNumber {
                Text(localizer.text("detail.importChargesAskNumber"))
                    .font(.caption).foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.top, 4)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

private struct SharedParcelNumber: View {
    let parcel: Parcel
    let hint: ParcelNumberHint?
    let tint: Color
    /// The reader leaves for a carrier's own page.
    let onVisit: (ParcelTrackingLink) -> Void

    @EnvironmentObject private var localizer: Localizer
    @ObservedObject private var catalog = CarrierCatalog.shared
    @State private var copiedNumber: String?

    var body: some View {
        if let hint {
            // A hidden number cannot be copied; the carrier's page takes one typed in.
            VStack(alignment: .leading, spacing: 0) {
                row(title: Parcel.numberLabel(of: catalog.info(for: parcel.activeTrackingCarrier, language: localizer.language),
                                              several: false, localizer: localizer), number: hint.masked)
                    .accessibilityElement(children: .combine)
                carrierLinks(catalog.searchLink(for: parcel, language: localizer.language).map { [$0] } ?? [], own: true)
            }
        } else if !parcel.trackingNumber.isEmpty {
            let numbers = parcel.trackingNumbers
            let pages = ParcelTrackingLink.byNumber(parcel.linksBesideTrouble(catalog.trackingLinks(for: parcel, language: localizer.language)), numbers: numbers)
            VStack(alignment: .leading, spacing: 0) {
                ForEach(Array(numbers.enumerated()), id: \.element.number) { index, entry in
                    HStack(alignment: .center, spacing: 8) {
                        row(title: parcel.trackingNumberLabel(entry, localizer: localizer),
                            number: CarrierCatalog.format(entry.number, carrier: entry.carrier))
                            .textSelection(.enabled)
                        Spacer(minLength: 0)
                        Button { copy(entry.number, carrier: entry.carrier) } label: {
                            Image(systemName: copiedNumber == entry.number ? "checkmark" : "doc.on.doc")
                                .font(.system(size: 14, weight: .regular))
                                .frame(width: 44, height: 44).contentShape(Rectangle())
                        }
                        .buttonStyle(.plain).foregroundStyle(Brand.secondaryText)
                        .accessibilityLabel(localizer.text(copiedNumber == entry.number ? "detail.copied" : "detail.copyTracking")
                            + (numbers.count > 1 ? " — " + parcel.trackingNumberLabel(entry, localizer: localizer) : ""))
                    }
                    carrierLinks(pages.own[index], own: true)
                }
                carrierLinks(pages.loose, own: false)
            }
        }
    }

    /// The carriers' own pages, each with what it is to the parcel where that needs saying (`trackingLinkNote`).
    private func carrierLinks(_ links: [ParcelTrackingLink], own: Bool) -> some View {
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
                .frame(minHeight: 44, alignment: .leading)
            }
            .buttonStyle(.plain)
            .foregroundStyle(tint)
            .simultaneousGesture(TapGesture().onEnded {
                DeliveryAnalytics.shared.action("parcel-carrier-link")
                onVisit(link)
            })
        }
    }

    private func row(title: String, number: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.caption2).foregroundStyle(Brand.secondaryText)
            NumberText(number)
                .font(.system(.caption, design: .monospaced))
                .fixedSize(horizontal: false, vertical: true)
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
}

#if os(macOS)
/// On the Mac a parcel link opens as a sheet on the main window.
struct FrontmostSheet<Content: View>: View {
    let isPresented: Bool
    /// The person closed the sheet.
    let onClose: () -> Void
    /// The sheet has left the screen, whoever closed it.
    let onDismiss: () -> Void
    @ViewBuilder let content: () -> Content

    var body: some View {
        Color.clear
            .sheet(isPresented: Binding(get: { isPresented }, set: { if !$0 { onClose() } }), onDismiss: onDismiss, content: content)
    }
}
#else
/// Shows a sheet over whatever is frontmost, so a sheet or screen that was open stays as it
/// was underneath. A SwiftUI sheet on the root view would close it first.
struct FrontmostSheet<Content: View>: UIViewControllerRepresentable {
    let isPresented: Bool
    /// The person swiped the sheet away.
    let onClose: () -> Void
    /// The sheet has left the screen, whoever closed it.
    let onDismiss: () -> Void
    @ViewBuilder let content: () -> Content

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIViewController(context: Context) -> Anchor {
        let anchor = Anchor()
        anchor.view.isUserInteractionEnabled = false
        // The first update can come before the anchor has a window to present in.
        anchor.onAppear = { [weak coordinator = context.coordinator] in coordinator?.sync() }
        context.coordinator.anchor = anchor
        return anchor
    }

    func updateUIViewController(_ anchor: Anchor, context: Context) {
        let coordinator = context.coordinator
        coordinator.wanted = isPresented
        coordinator.onClose = onClose
        coordinator.onDismiss = onDismiss
        coordinator.content = { AnyView(content()) }
        coordinator.sync()
    }

    final class Anchor: UIViewController {
        var onAppear: (() -> Void)?

        override func viewDidAppear(_ animated: Bool) {
            super.viewDidAppear(animated)
            onAppear?()
        }
    }

    private final class Host: UIHostingController<AnyView> {
        var onGone: (() -> Void)?

        override func viewDidDisappear(_ animated: Bool) {
            super.viewDidDisappear(animated)
            if isBeingDismissed { gone() } else {
                // A screen underneath may have closed and taken this sheet with it.
                DispatchQueue.main.async { [weak self] in
                    if let self, self.presentingViewController == nil { self.gone() }
                }
            }
        }

        private func gone() {
            let report = onGone
            onGone = nil
            report?()
        }
    }

    @MainActor
    final class Coordinator {
        weak var anchor: Anchor?
        var wanted = false
        var onClose: () -> Void = {}
        var onDismiss: () -> Void = {}
        var content: () -> AnyView = { AnyView(EmptyView()) }
        private var sheet: UIViewController?
        private var dismissing = false
        private var retry: Task<Void, Never>?

        func sync() {
            if let sheet {
                guard !wanted, !dismissing else { return }
                dismissing = true
                // Asking the presenter closes the sheet along with anything it opened.
                (sheet.presentingViewController ?? sheet).dismiss(animated: true)
            } else if wanted, retry == nil {
                present()
            }
        }

        private func present() {
            guard let root = anchor?.view.window?.rootViewController else { return }
            var top = root
            while let next = top.presentedViewController, !next.isBeingDismissed { top = next }
            // An alert, or a screen still arriving or leaving, cannot present anything yet.
            guard !(top is UIAlertController), top.transitionCoordinator == nil,
                  !top.isBeingPresented, !top.isBeingDismissed else {
                retry = Task { [weak self] in
                    try? await Task.sleep(for: .milliseconds(350))
                    self?.retry = nil
                    self?.sync()
                }
                return
            }
            let host = Host(rootView: content())
            // A form over an iPad's window, as the page is capped at 560; a phone's sheet as it was.
            if DeviceIdiom.isPad { host.modalPresentationStyle = .formSheet }
            host.onGone = { [weak self] in self?.gone() }
            sheet = host
            dismissing = false
            top.present(host, animated: true)
        }

        private func gone() {
            let closedByPerson = !dismissing
            sheet = nil
            dismissing = false
            if closedByPerson {
                wanted = false
                onClose()
            }
            onDismiss()
            // A link opened while the sheet was leaving gets a sheet of its own.
            Task { [weak self] in self?.sync() }
        }
    }
}
#endif
