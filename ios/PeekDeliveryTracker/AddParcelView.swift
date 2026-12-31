import SwiftUI
#if os(iOS)
import UIKit
#endif
import VisionKit

struct ParcelPhoneInput {
    private var number = ""
    private var carrier: CarrierID?
    private var digits = ""

    subscript(number: String, carrier: CarrierID) -> String {
        get { self.number == number && self.carrier == carrier ? digits : "" }
        set {
            self.number = number
            self.carrier = carrier
            digits = newValue
        }
    }
}

/// What was typed of the delivery address a carrier's link takes (`CarrierAddressForm`): kept for the carrier it is for,
/// and apart beside a pasted link that may bring an address, which nothing typed before it, perhaps for another parcel, may
/// replace.
struct ParcelAddressInput {
    private var typed: [String: TypedAddress] = [:]

    subscript(carrier: CarrierID, link: String?) -> TypedAddress {
        get { typed["\(carrier.rawValue) \(link ?? "")"] ?? TypedAddress() }
        set { typed["\(carrier.rawValue) \(link ?? "")"] = newValue }
    }
}

struct AddParcelView: View {
    let onOpenParcel: (UUID) -> Void
    let onAdded: (UUID) -> Void
    /// The orders and the waits for a shop kept in place of a parcel, by their ids.
    private let onKept: ([UUID]) -> Void
    /// What was shared, linked or pasted from the menu bar to open it.
    private let draft: SharedParcelDraft?
    /// Opens on the camera, for someone who asked to scan a label.
    private let scanning: Bool
    /// The order without a number this sheet was opened for.
    private let openedFor: ParcelOrder?
    /// A number shared or linked while the sheet is open, and whether it is that order's, as the reader says, or another
    /// parcel's.
    private let arriving: ArrivingNumber?
    private let onArriving: (_ forOrder: Bool) -> Void
    /// Opens Import from shops on a shop's page, for a number only the reader's account with that shop tracks; none
    /// where Add can't open it.
    private let onImport: ((String) -> Void)?
    /// Closes Add and opens the page of one of its other ways (`AddWays`); none where Add can't open them.
    private let onWay: ((AddWay) -> Void)?

    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    @State private var label: String
    @State private var trackingInput: String
    @State private var trackingURL = ""
    /// The delivery postcode typed, accepted or filled for each carrier in this sheet, and the country chosen beside it.
    @State private var postcodes = CarrierPostcodes()
    /// The last 4 digits of a phone, for a carrier that shows a parcel only with them; sent only while its field shows.
    @State private var phoneInput = ParcelPhoneInput()
    /// The digits in the field, kept for the carrier it is for.
    private var phoneDigits: String {
        get { phoneInput[normalizedNumber, inputCarrier] }
        nonmutating set { phoneInput[normalizedNumber, inputCarrier] = newValue }
    }
    /// The postcode and house number of the delivery address, for a carrier whose link takes them.
    @State private var addressInput = ParcelAddressInput()
    @State private var showingScanner = false
    @State private var showingCarrierPicker = false
    @State private var didFocusTracking = false
    @State private var saving = false
    @State private var errorMessage: String?
    @State private var duplicateParcelID: UUID?
    /// The error shown is the day's lookups without an account running out: signing in carries on.
    @State private var lookupsSpent = false
    /// What a guest asked for that signing in unlocks, asked over this sheet so what they typed stays.
    @State private var unlock: UnlockReason?
    @State private var carrierOverride: CarrierID?
    @State private var lookupAttempt = 0
    @State private var verifiedCarrier: CarrierDetectionResponse?
    @State private var recognition: CarrierRecognition
    /// The carriers are asked as from the device's region; the reader can pick another country for a number, and the
    /// parcel added from here keeps it. It is never saved as a setting.
    @State private var pickedCountry: (number: String, country: String)?
    @State private var refusedQuestion: NumberRefusalRequest?
    /// The number whose check digit was questioned and then added as typed.
    @State private var asTyped: String?
    /// The ID no carrier recognises whose note was last counted as it showed (`add-unrecognized-shown`).
    @State private var unrecognizedShown: String?
    /// The number a parcel in Peek holds whose note was last counted as it showed (`add-existing-shown`).
    @State private var existingShown: String?
    /// What becomes of each of several numbers in one text.
    @State private var choice = SeveralChoice()
    /// Whether the list of several numbers was counted as it showed (`add-several-shown`): once each time Add opens.
    @State private var severalCounted = false
    /// The order this sheet was opened for took the first of several numbers, and a later one failed.
    @State private var orderTaken = false
    /// Several numbers are being added, one after the other: the last of them is not one left alone.
    @State private var addingTogether = false
    private static let errorPlace = "error"
    /// The number and spot Import from shops' offer was last counted for as it showed (`shop-import-offer-shown`).
    @State private var shopImportShown: String?
    /// What the shop's tracking-page links in the field name (`ShopLinks.swift`).
    @State private var shopLink: ShopLinkField
    /// Whether the other ways under the button were counted as they showed (`add-ways-shown`): once each time Add opens.
    @State private var waysCounted = false
    /// The way a guest pressed that needs an account: it opens once they have signed in over Add.
    @State private var wayAfterSignIn: AddWay?
    @FocusState private var focusedField: Field?

    @ObservedObject private var catalog = CarrierCatalog.shared
    @ObservedObject private var shopImport = ShopImportStore.shared
    @ObservedObject private var ways = AddWays.shared

    fileprivate enum Field: Hashable {
        case label
        case tracking
        case trackingURL
        case deliveryPostcode
        case houseNumber
        case phoneDigits
    }

    init(draft: SharedParcelDraft?, order: ParcelOrder? = nil, arriving: ArrivingNumber? = nil, scanning: Bool = false,
         onOpenParcel: @escaping (UUID) -> Void = { _ in }, onAdded: @escaping (UUID) -> Void = { _ in },
         onArriving: @escaping (_ forOrder: Bool) -> Void = { _ in },
         onKept: @escaping ([UUID]) -> Void = { _ in },
         onImport: ((String) -> Void)? = nil, onWay: ((AddWay) -> Void)? = nil) {
        self.draft = draft
        self.openedFor = order
        self.arriving = arriving
        self.onArriving = onArriving
        self.onImport = onImport
        self.onWay = onWay
        self.scanning = scanning
        self.onOpenParcel = onOpenParcel
        self.onAdded = onAdded
        self.onKept = onKept
        _label = State(initialValue: order?.label ?? draft?.label ?? "")
        _trackingInput = State(initialValue: draft?.trackingInput ?? "")
        // A shared shop link is read as soon as the sheet opens, as a pasted one is.
        _shopLink = State(initialValue: ShopLinkField(arriving: draft?.trackingInput))
        // A shared text is settled as soon as the sheet opens.
        _recognition = State(initialValue: CarrierRecognition(
            settledNumber: draft.map { Self.trackingNumber(in: $0.trackingInput) }
        ))
    }

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                if !dynamicTypeSize.isAccessibilitySize { heading }

                ScrollViewReader { scroller in
                    ScrollView {
                        VStack(spacing: 0) {
                            // At the largest text sizes the heading wraps and scrolls with the form, leaving room above the keyboard.
                            if dynamicTypeSize.isAccessibilitySize { heading }
                            VStack(alignment: .leading, spacing: 20) {
                                VStack(alignment: .leading, spacing: 6) {
                                    trackingField
                                    if !several.isEmpty {
                                        numberChoice
                                            .transition(reduceMotion ? .opacity : .offset(y: 6).combined(with: .opacity))
                                    }
                                    if !parsed.trackingNumber.isEmpty {
                                        carrierFeedback
                                            .transition(reduceMotion ? .opacity : .offset(y: 6).combined(with: .opacity))
                                    }
                                }

                                if needsRequiredDetails {
                                    requiredDetails
                                        .transition(reduceMotion ? .opacity : .offset(y: 6).combined(with: .opacity))
                                }

                                nameField

                                if let errorMessage {
                                    errorBanner(errorMessage)
                                        .id(Self.errorPlace)
                                        .transition(.opacity)
                                }

                                // At the largest text sizes the other ways scroll with the form too, as the heading does.
                                if dynamicTypeSize.isAccessibilitySize { waysRow }
                            }
                            .disabled(saving)
                            .padding(.horizontal, 20)
                            .padding(.top, 4)
                            .padding(.bottom, 24)
                            .frame(maxWidth: 560)
                            .frame(maxWidth: .infinity)
                        }
                    }
                    .scrollIndicators(.hidden)
                    .scrollDismissesKeyboard(.interactively)
                    .onChange(of: errorMessage) { _, message in
                        guard message != nil else { return }
                        // Under a long list, what went wrong comes in out of view: the form follows it once it has grown.
                        Task {
                            try? await Task.sleep(for: .milliseconds(350))
                            withAnimation(reduceMotion ? nil : .snappy(duration: 0.3)) { scroller.scrollTo(Self.errorPlace) }
                        }
                    }
                }
            }
            .sheetGround()
            .toolbar(.hidden, for: .navigationBar)
            .safeAreaInset(edge: .bottom, spacing: 0) {
                primaryAction
            }
            .interactiveDismissDisabled(saving)
            .animation(reduceMotion ? nil : .snappy(duration: 0.28), value: parsed.trackingNumber.isEmpty)
            .animation(reduceMotion ? nil : .snappy(duration: 0.3), value: requirements)
            .animation(reduceMotion ? nil : .snappy(duration: 0.3), value: errorMessage)
            .animation(reduceMotion ? nil : .snappy(duration: 0.3), value: recognitionStatus)
            .animation(reduceMotion ? nil : .snappy(duration: 0.3), value: shopLinkReading)
            .sensoryFeedback(.selection, trigger: resolvedCarrier) { oldValue, newValue in
                oldValue != newValue && newValue != .unknown
            }
            .sheet(isPresented: $showingCarrierPicker) {
                NavigationStack {
                    CarrierPickerView(
                        selection: carrierOverride,
                        automatic: .init(description: automaticDescription, recommended: !choosingCarrier, busy: checking),
                        sections: pickerSections,
                        tags: pickerTags,
                        onSelect: selectCarrier
                    )
                    .toolbar {
                        ToolbarItem(placement: .cancellationAction) {
                            Button(localizer.text("common.cancel")) { showingCarrierPicker = false }
                        }
                    }
                    .environmentObject(localizer)
                }
                .formOnPad()
            }
            #if os(iOS)
            .fullScreenCover(isPresented: $showingScanner) {
                TrackingScannerView { value in
                    withAnimation(reduceMotion ? nil : .snappy(duration: 0.34)) {
                        trackingInput = value
                        showingScanner = false
                    }
                    focusedField = nil
                    shopLink.arrived(value)
                    recognition.settledNumber = Self.trackingNumber(in: value)
                }
                .environmentObject(localizer)
            }
            #endif
            .task {
                guard !didFocusTracking else { return }
                didFocusTracking = true
                let opening = (notice: spokenNotice, line: spokenCarrierLine)
                // Wait for the full-screen presentation before opening the keyboard, or the camera.
                do { try await Task.sleep(for: .milliseconds(300)) } catch { return }
                if scanning && scannerAvailable { showingScanner = true }
                else { focusedField = .tracking }
                // What a number that opened Add brought is read out once Add is in place, unless it has changed since and
                // was read out then.
                if let notice = opening.notice, notice == spokenNotice { AccessibilityNotification.Announcement.queued(notice).post() }
                if let line = opening.line, line == spokenCarrierLine { AccessibilityNotification.Announcement.queued(line).post() }
            }
            .onChange(of: inputCarrier, initial: true) { _, carrier in
                prepareRequiredDetails(for: carrier)
            }
            // A number that arrives while Add is open takes the field's place, as a paste does.
            .onChange(of: draft) { _, draft in
                if let draft { fill(draft) }
            }
            .onChange(of: focusedField) { previous, current in
                // Leaving the tracking field settles the number, unless it left to save.
                guard previous == .tracking, current != .tracking, !saving else { return }
                recognition.settledNumber = normalizedNumber
            }
            // What went wrong, and the note under the field, are read out as they appear.
            .onChange(of: errorMessage) { _, message in
                if let message { AccessibilityNotification.Announcement(message).post() }
            }
            .unlockSheet($unlock, onDismiss: openWayAfterSignIn)
            // Signed in over this sheet, what they typed is still here, and the guest's limit no longer is.
            .onChange(of: session.user?.id) { _, user in
                if user != nil, lookupsSpent { errorMessage = nil; lookupsSpent = false }
            }
            .onChange(of: spokenNotice) { _, notice in
                if let notice { AccessibilityNotification.Announcement(notice).post() }
            }
            // Then what the carrier line says once the check has answered.
            .onChange(of: spokenCarrierLine) { _, line in
                if let line { AccessibilityNotification.Announcement.queued(line).post() }
            }
            // VoiceOver's escape closes Add as its close button does, which a full-screen cover doesn't do by itself.
            .accessibilityAction(.escape) { if !saving { dismiss() } }
            .task(id: "\(lookupTrackingNumber ?? ""):\(lookupAttempt)") {
                guard let number = lookupTrackingNumber else { return }
                do {
                    try await Task.sleep(for: .milliseconds(350))
                    let result = try await store.detectCarrier(trackingNumber: number, typed: parsed.trackingNumber)
                    guard !Task.isCancelled else { return }
                    guard result.trackingNumber == number else { throw DeliveryAPIError.invalidResponse }
                    verifiedCarrier = result
                } catch {
                    guard !Task.isCancelled else { return }
                    verifiedCarrier = CarrierDetectionResponse(trackingNumber: number, amazonShippingStatus: .unavailable, carrier: .amazonLogistics)
                }
            }
            // Adding the parcel ends the question: without an account one request waits for the other, and the reader for both.
            .task(id: saving ? nil : recognitionQuestion) {
                guard !saving, let question = recognitionQuestion else { return }
                let number = question.trackingNumber
                recognition.failedNumber = nil
                recognition.answer = nil
                recognition.askedSpelling = question.typedNumber
                recognition.askedCountry = question.lookupCountryHint
                do {
                    // As typed: its dashes and spaces tell some carriers' numbers apart.
                    let result = try await store.detectCarrier(trackingNumber: number, typed: question.typedNumber,
                                                               lookupCountry: question.lookupCountryHint)
                    guard !Task.isCancelled else { return }
                    guard result.trackingNumber == number else { throw DeliveryAPIError.invalidResponse }
                    recognition.answer = result
                } catch {
                    guard !Task.isCancelled else { return }
                    recognition.failedNumber = number
                }
            }
            // A shop's tracking-page link with no number beside it: its shop's platform is asked what it names, once
            // typing pauses, or at once for a link pasted or shared.
            .task(id: shopLinkQuestion) {
                guard let question = shopLinkQuestion, shopLink.reading(for: question) == .reading else { return }
                if shopLink.waitsForTyping(trackingInput) {
                    do { try await Task.sleep(for: ShopLinkField.typingPause) } catch { return }
                }
                let outcome = await store.readShopLink(question)
                guard !Task.isCancelled else { return }
                if let found = shopLink.answer(outcome, for: question) { fillNamed(found) }
            }
            // A note that names a shop offers Import from shops for it, and so does Shops under the button, where Settings
            // hasn't asked what it offers yet.
            .task(id: "\(shopImportAccount?.uuidString ?? "-") \(namesShop)") {
                guard namesShop || offersWays else { return }
                await readShops()
            }
            .onChange(of: !shownWays.isEmpty, initial: true) { _, shown in
                if shown { AddWays.counted(shownWays, already: &waysCounted) }
            }
            .task(id: refusalQuestion) {
                guard let question = refusalQuestion else { return }
                let refuses = await NumberRefusals.refuses(question)
                guard !Task.isCancelled else { return }
                refusedQuestion = refuses ? question : nil
            }
        }
        // While Add saves, a number that arrived waits.
        .modifier(ArrivingNumberQuestion(arriving: saving ? nil : arriving, order: orderForNumber, asking: {
            showingCarrierPicker = false
            showingScanner = false
            focusedField = nil
        }, answer: onArriving))
    }

    private var heading: some View {
        HStack(spacing: 12) {
            Text(localizer.text(orderForNumber == nil ? "add.title" : "order.addNumber"))
                .font(.title2.weight(.semibold))
                .tracking(-0.5)
                .accessibilityAddTraits(.isHeader)
            Spacer(minLength: 0)
            Button { dismiss() } label: {
                Image(systemName: "xmark")
                    .font(.body.weight(.medium))
                    .frame(width: 36, height: 36)
                    .background(Brand.sheetControl, in: Circle())
                    .frame(width: 44, height: 44)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(localizer.text("common.close"))
            .accessibilityIdentifier("addParcel.close")
            // Escape closes Add, but not from under the carrier picker, the scanner or the sign-in sheet, which it would
            // close too.
            .keyboardShortcut(showingCarrierPicker || showingScanner || unlock != nil ? nil : KeyboardShortcut(.escape, modifiers: []))
            .disabled(saving)
        }
        .foregroundStyle(Brand.ink)
        .padding(.horizontal, 20)
        .padding(.top, 8)
        .padding(.bottom, 18)
        .frame(maxWidth: 560)
        .frame(maxWidth: .infinity)
    }

    private var nameField: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(localizer.text("design.parcelTitle"))
                    .font(.subheadline.weight(.medium))
                Text(localizer.text("add.optional"))
                    .font(.caption)
                    .foregroundStyle(Brand.secondaryText)
            }
            TextField(placeholder: localizer.text("add.contentsPlaceholder"), text: $label)
                .drawnField()
                .font(.body)
                .accessibilityLabel(localizer.text("design.parcelTitle"))
                .accessibilityIdentifier("addParcel.name")
                .submitLabel(.done)
                .focused($focusedField, equals: .label)
                .onSubmit {
                    if canSave { save() } else if waitForShop { waitForShopToShip() }
                    else if keepingOrder, !trimmedLabel.isEmpty { keepOrder() } else { focusedField = .tracking }
                }
                .onChange(of: label) { _, value in
                    if value.count > 80 { label = String(value.prefix(80)) }
                }
                .padding(14)
                .background(Brand.raised, in: RoundedRectangle(cornerRadius: 14))
                .overlay {
                    RoundedRectangle(cornerRadius: 14)
                        .strokeBorder(focusedField == .label ? ExperimentalPalette.ochre : Brand.sheetLine(0.3), lineWidth: 1)
                }
        }
        .foregroundStyle(Brand.ink)
    }

    private var trackingField: some View {
        VStack(alignment: .leading, spacing: 8) {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 8) {
                    trackingLabel
                    Spacer(minLength: 4)
                    captureActions
                }
                VStack(alignment: .leading, spacing: 0) {
                    trackingLabel
                    captureActions
                }
            }
            // The field's own words keep to one line, cut short at the largest text sizes. There they are drawn in its
            // place on the lines the field has, and the unseen original is still read as the field's placeholder.
            let placeholder = localizer.text("add.trackingPlaceholder")
            let drawsPlaceholder = dynamicTypeSize.isAccessibilitySize
            TextField(
                placeholder,
                text: $trackingInput,
                prompt: Text(placeholder).foregroundStyle(drawsPlaceholder ? Color.clear : Brand.secondaryText),
                axis: .vertical
            )
            .drawnField()
            .font(.body)
            .lineLimit(2...4)
            .overlay(alignment: .topLeading) {
                if drawsPlaceholder && trackingInput.isEmpty {
                    Text(placeholder)
                        .font(.body)
                        .foregroundStyle(Brand.secondaryText)
                        .lineLimit(2)
                        .allowsHitTesting(false)
                        .accessibilityHidden(true)
                }
            }
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .accessibilityLabel(localizer.text("add.tracking"))
            .accessibilityIdentifier("addParcel.tracking")
            .submitLabel(.next)
            .focused($focusedField, equals: .tracking)
            .onSubmit(submitTracking)
            .onChange(of: trackingInput) { _, value in
                duplicateParcelID = nil
                errorMessage = nil
                // A carrier picked by hand goes with the number it was picked for; one a shop's link named stays with its number.
                carrierOverride = shopLink.carrier(for: value)
            }
            .padding(14)
            .background(Brand.raised, in: RoundedRectangle(cornerRadius: 14))
            .overlay {
                RoundedRectangle(cornerRadius: 14)
                    .strokeBorder(focusedField == .tracking ? ExperimentalPalette.ochre : Brand.sheetLine(0.3), lineWidth: 1)
            }

            // While a shop's link is read or answered, its notice says what there is instead.
            if notFound {
                Text(localizer.text("add.notFound"))
                    .font(.caption)
                    .foregroundStyle(Brand.warning)
                    .fixedSize(horizontal: false, vertical: true)
            }
            if let notice = shopLinkNotice { shopLinkNote(notice) }
            // The start of a longer number is still being typed: the notice waits for the number to settle.
            if pickupCode && recognition.settledNumber == normalizedNumber {
                heldBackNote(title: localizer.text("add.pickupCode.title"), body: localizer.text("add.pickupCode.body"))
            }
            if placeholderNumber && recognition.settledNumber == normalizedNumber {
                Text(localizer.text("tracking.failure.placeholderNumber"))
                    .font(.caption)
                    .foregroundStyle(Brand.warning)
                    .fixedSize(horizontal: false, vertical: true)
            }
            // An order number is held back at once, and its notice waits in the same way.
            if let order, recognition.settledNumber == normalizedNumber {
                heldBackNote(title: localizer.text("door.order.\(order.rawValue).title"),
                             body: localizer.text("door.order.\(order.rawValue).body"))
                shopImportOffer(order.rawValue, spot: "order")
                // Only Amazon has an orders page to link to: for Mercado Libre, Shein, Shopee and Temu the note says where to look instead.
                if order == .amazon {
                    OutLink(url: CarrierCatalog.amazonOrdersURL(""), key: "add.openAmazonOrders")
                    amazonGuideLink
                }
            }
            // A check digit that doesn't add up is a question, never a refusal: adding the parcel takes it as typed.
            if let typo, recognition.settledNumber == normalizedNumber {
                heldBackNote(title: localizer.text("door.typo.check"),
                             body: localizer.text(typo.suggestion == nil ? "door.typo.compare" : "door.typo.letter"))
                if let suggestion = typo.suggestion {
                    Button { use(suggestion) } label: {
                        Text(Self.suggestionLabel(suggestion, typed: normalizedNumber) {
                            localizer.text("door.typo.suggest", ["number": $0])
                        })
                    }
                    .font(.subheadline)
                    .accessibilityLabel(localizer.text("door.typo.suggest", ["number": suggestion]))
                }
                Button(localizer.text("door.typo.asTyped")) {
                    asTyped = normalizedNumber
                    save()
                }
                .font(.subheadline)
            }
        }
        .foregroundStyle(Brand.ink)
    }

    /// What Add read once the number has settled, then the note under the field, as VoiceOver reads them out.
    private var spokenNotice: String? {
        if let shopLinkNotice { return shopLinkNotice.spoken }
        if !several.isEmpty { return spokenReading }
        guard recognition.settledNumber == normalizedNumber else { return nil }
        let words = [spokenReading, settledNote].compactMap { $0 }
        return words.isEmpty ? nil : words.joined(separator: "\n")
    }

    /// Several numbers in the text, or the one found in a link or among other words, as the field shows them. The number
    /// is spaced by its own rule, so the words stay the same when the check names its carrier.
    private var spokenReading: String? {
        if !several.isEmpty { return localizer.text("door.several.title.many", ["count": several.count]) }
        guard parsed.source == .link || parsed.source == .text else { return nil }
        return localizer.text(parsed.source == .link ? "add.foundLink" : "add.foundText", [
            "number": CarrierCatalog.format(parsed.trackingNumber, carrier: parsed.carrier),
        ])
    }

    /// The field holds a text that names no number, no order and no shop's page.
    private var notFound: Bool {
        parsed.trackingNumber.isEmpty && several.isEmpty && !cleanedInput.isEmpty && order == nil && shopLinkReading == .none
    }

    /// The note under the settled number: none found, held back, or questioned.
    private var settledNote: String? {
        // A note's title and its words are read one after the other, as two lines.
        let note = { (title: String, body: String) in "\(localizer.text(title))\n\(localizer.text(body))" }
        if notFound { return localizer.text("add.notFound") }
        if pickupCode { return note("add.pickupCode.title", "add.pickupCode.body") }
        if placeholderNumber { return localizer.text("tracking.failure.placeholderNumber") }
        if let order { return note("door.order.\(order.rawValue).title", "door.order.\(order.rawValue).body") }
        if let typo { return note("door.typo.check", typo.suggestion == nil ? "door.typo.compare" : "door.typo.letter") }
        if unrecognizedNotice { return localizer.text("add.unrecognized") }
        return nil
    }

    /// The carrier line once the number has settled and the check has answered: what was found, or what was not. A carrier
    /// picked by hand is read out only when it issues no number like this one.
    private var spokenCarrierLine: String? {
        guard !normalizedNumber.isEmpty, recognition.settledNumber == normalizedNumber, !checking,
              carrierOverride == nil || refused, let detail = lineDetail else { return nil }
        let name = lineCarrier.map { catalog.info(for: $0, language: localizer.language).displayName } ?? localizer.text("add.detect")
        return "\(name), \(detail)"
    }

    /// Why the field holds no number to add, and what to paste instead.
    private func heldBackNote(title: String, body: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.caption.weight(.semibold))
            Text(body).font(.caption)
        }
        .foregroundStyle(Brand.warning)
        .fixedSize(horizontal: false, vertical: true)
        .accessibilityElement(children: .combine)
    }

    /// What a shop's link in the field says: being read or not shipped yet in quiet words, a parcel not shipped yet
    /// being no mistake; a page Peek can't read or that doesn't answer in the warning colour, as the web and Android say it.
    private func shopLinkNote(_ notice: ShopLinkNoticeText) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            if let title = notice.title {
                Text(title).font(.caption.weight(.semibold)).foregroundStyle(Brand.ink)
            }
            Text(notice.body).font(.caption).foregroundStyle(notice.calm ? Brand.secondaryText : Brand.warning)
        }
        .fixedSize(horizontal: false, vertical: true)
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("addParcel.shopLink")
        .transition(.opacity)
    }

    /// "Tracking number or link", and "Optional" beside it where a name alone keeps an order.
    private var trackingLabel: some View {
        HStack(alignment: .firstTextBaseline, spacing: 6) {
            Text(localizer.text("add.tracking"))
                .font(.subheadline.weight(.medium))
                .fixedSize(horizontal: false, vertical: true)
            if ParcelOrders.numberOptional(keepsOrders: store.keepsOrders, addingNumberTo: orderForNumber) {
                Text(localizer.text("add.optional"))
                    .font(.caption)
                    .foregroundStyle(Brand.secondaryText)
                    .fixedSize()
            }
        }
    }

    private var captureActions: some View {
        HStack(spacing: 12) {
            Button(action: paste) {
                Label(localizer.text("add.paste"), systemImage: "doc.on.clipboard")
                    .font(.caption)
                    .fixedSize()
                    .frame(minHeight: 44)
            }
            .accessibilityIdentifier("addParcel.paste")
            if scannerAvailable {
                Button {
                    DeliveryAnalytics.shared.action("parcel-scan")
                    focusedField = nil
                    showingScanner = true
                } label: {
                    Image(systemName: "barcode.viewfinder")
                        .font(.body)
                        .frame(width: 44, height: 44)
                }
                .accessibilityLabel(localizer.text("add.scan"))
            }
        }
        .buttonStyle(.plain)
        .foregroundStyle(Brand.secondaryText)
    }

    private var carrierFeedback: some View {
        let definition = catalog.info(for: resolvedCarrier, language: localizer.language)
        let automatic = catalog.tracksAutomatically(resolvedCarrier)
        let existing = accountNote ? existingParcelID : nil

        return VStack(alignment: .leading, spacing: 10) {
            carrierLine

            // The list shows the one number left of several.
            if several.isEmpty, parsed.source == .link || parsed.source == .text {
                Label { NumberText(CarrierCatalog.format(parsed.trackingNumber, carrier: resolvedCarrier)) } icon: { Image(systemName: "barcode") }
                    .font(.caption.monospaced())
                    .textSelection(.enabled)
                    .accessibilityLabel(localizer.text(parsed.source == .link ? "add.foundLink" : "add.foundText", [
                        "number": CarrierCatalog.format(parsed.trackingNumber, carrier: resolvedCarrier),
                    ]))
            }

            // A number only an Amazon account follows that a parcel in Peek holds already opens that parcel.
            if let existing {
                ExistingParcelNote(number: normalizedNumber, open: { openExisting(existing) }, shown: existingNoteShown)
            }
            // A number only an Amazon account follows says first why Add stays off, then how to follow it all the same.
            if existing == nil, shippingConfirmed || accountNote || (!automatic && !accountRequired) {
                Text(localizer.text(shippingConfirmed ? (currentVerification?.amazonShippingStatus == .expired ? "add.amazonHistoryExpired" : "add.amazonShippingConfirmed") : accountNote ? "add.amazonAccountOnly" : catalog.trackingHintKey(for: resolvedCarrier), ["carrier": definition.displayName]))
                    .font(.caption)
                    .foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
                if accountNote { amazonShareNote }
            }
            // An ID no carrier's rule recognises is added all the same: under automatic detection the line says so once
            // the number settles, and the picker stays one tap away. VoiceOver reads it with the notes under the field.
            if unrecognizedNotice {
                Text(localizer.text("add.unrecognized"))
                    .font(.caption)
                    .foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
                    // Counted once for each ID as it shows, as the web counts it.
                    .task(id: normalizedNumber) {
                        guard unrecognizedShown != normalizedNumber else { return }
                        unrecognizedShown = normalizedNumber
                        DeliveryAnalytics.shared.action("add-unrecognized-shown")
                    }
            }
            if let known = knownElsewhere {
                let name = catalog.info(for: known, language: localizer.language).displayName
                Text(localizer.text("add.carrierKnownElsewhere", ["carrier": name]))
                    .font(.caption)
                    .foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
                Button(localizer.text("add.useCarrier", ["carrier": name])) {
                    carrierOverride = known
                }
                .font(.subheadline)
            }
            if let instead = offeredInstead {
                let name = catalog.info(for: instead, language: localizer.language).displayName
                Text(localizer.text("detail.inputSuggested", ["carrier": name]))
                    .font(.caption)
                    .foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
                Button(localizer.text("add.useCarrier", ["carrier": name])) {
                    carrierOverride = instead
                }
                .font(.subheadline)
            }
            // Amazon's check couldn't answer: it says so in place of the account's note, and can be asked again.
            if amazonCheckUnavailable {
                Text(localizer.text("add.amazonCheckUnavailable"))
                    .font(.caption)
                    .foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
                Button(localizer.text("add.amazonRetry")) {
                    verifiedCarrier = nil
                    lookupAttempt += 1
                }.font(.subheadline)
                OutLink(url: CarrierCatalog.amazonOrdersURL(parsed.trackingNumber), key: "add.openAmazonOrders")
            }
            if accountNote, existing == nil {
                shopImportOffer("amazon", spot: "account")
                OutLink(url: CarrierCatalog.amazonOrdersURL(parsed.trackingNumber), key: "add.openAmazonOrders")
            }
        }
        .foregroundStyle(Brand.ink)
    }

    /// The parcel in Peek that holds a number only an Amazon account follows, as one of its own numbers or the delivery
    /// number listed beside a share link (Import from shops reads it on Amazon's Track page). Its id only: Add's views are
    /// built deep on the main thread's stack, and a whole parcel in their frames overflows it.
    private var existingParcelID: UUID? {
        guard accountRequired, !normalizedNumber.isEmpty else { return nil }
        return store.parcels.first { parcel in
            CarrierCatalog.normalize(parcel.carrierData?.deliveryTrackingNumber ?? "") == normalizedNumber
                || parcel.trackingNumbers.contains { CarrierCatalog.normalize($0.number) == normalizedNumber }
        }?.id
    }

    /// Add opens the parcel in Peek that holds the number, counted as it does (`add-existing-open`).
    private func openExisting(_ id: UUID) {
        DeliveryAnalytics.shared.action("add-existing-open")
        dismiss()
        onOpenParcel(id)
    }

    /// Counts the note for a number a parcel in Peek holds once for each number as it shows (`add-existing-shown`).
    private func existingNoteShown() {
        guard existingShown != normalizedNumber else { return }
        existingShown = normalizedNumber
        DeliveryAnalytics.shared.action("add-existing-shown")
    }

    /// Under each refusal of a number Amazon delivers itself: Amazon's app shares the parcel as a link Peek follows
    /// without the account.
    private var amazonShareNote: some View {
        Text(localizer.text("add.amazonShare"))
            .font(.caption)
            .foregroundStyle(Brand.secondaryText)
            .fixedSize(horizontal: false, vertical: true)
            .accessibilityIdentifier("add.amazonShare")
    }

    /// Whom Import from shops is kept for on this device, as Settings shows it.
    private var shopImportAccount: UUID? { ShopImportStore.account(store.shopImportOwner) }

    /// A note names the shop whose own account follows the number: Amazon's for a number only Amazon's account tracks,
    /// or the shop of an order number once it has settled. Never in the demo, or where Add can't open Import from shops.
    private var namesShop: Bool {
        guard onImport != nil, !store.isDemo else { return false }
        return (accountRequired && !parsed.trackingNumber.isEmpty) || (order != nil && recognition.settledNumber == normalizedNumber)
    }

    /// Whether this Add can offer its other ways: a plain Add, not one giving an order its number, where it can open
    /// their pages, never in the demo.
    private var offersWays: Bool { onWay != nil && orderForNumber == nil && !store.isDemo }

    /// The other ways under the button, each where Settings shows its row (`AddWays`): none while a shop's link is
    /// waited for, whose button stands in Add's.
    private var shownWays: [AddWay] {
        guard offersWays, !waitForShop else { return [] }
        return ways.shown(store: store, session: session, shopImport: shopImport)
    }

    /// "or let Peek add them" and the chips, where there are any.
    @ViewBuilder private var waysRow: some View {
        let shown = shownWays
        if !shown.isEmpty {
            AddWaysRow(ways: shown, stacks: dynamicTypeSize.isAccessibilitySize, onPress: pressWay)
                .disabled(saving)
                .transition(.opacity)
        }
    }

    /// A chip pressed: Add closes on its page, or a guest signs in first over Add for a page an account has, which
    /// opens once they have. Counted (`add-ways-open`).
    private func pressWay(_ way: AddWay) {
        guard let onWay else { return }
        switch AddWays.press(way, signedIn: session.user != nil) {
        case .page:
            onWay(way)
        case .signIn:
            wayAfterSignIn = way
            unlock = .account
        }
    }

    /// The sign-in a chip asked for has closed: signed in, Add closes on the page; Not now leaves Add as it was.
    private func openWayAfterSignIn() {
        guard let way = wayAfterSignIn else { return }
        wayAfterSignIn = nil
        if session.user != nil { onWay?(way) }
    }

    /// Which shops the server lets the account, or a guest, import from, where Settings hasn't asked yet.
    private func readShops() async {
        await AddWays.readShops(store: store, shopImport: shopImport)
    }

    /// Under a note that names `shop`, where Import from shops offers a site of it to connect on this device: "Import
    /// from Amazon" and what it does, as Settings' row looks. Counted as it shows, once for each number and `spot`
    /// (`shop-import-offer-shown`), and tapped (`shop-import-offer-open`), by shop; the tap closes Add and opens
    /// Settings on the shop's page.
    @ViewBuilder private func shopImportOffer(_ shop: String, spot: String) -> some View {
        if let onImport, !store.isDemo, let rules = shopImport.offer(for: shopImportAccount)?.connectable(shop) {
            SettingsGroup {
                Button {
                    DeliveryAnalytics.shared.action("shop-import-offer-open", spot: spot, reason: shop)
                    onImport(shop)
                } label: {
                    SettingsRow(title: localizer.text("add.shopImport.title", ["shop": rules.name]), symbol: "storefront",
                                detail: localizer.text("add.shopImport.line"), chevron: true)
                }
                .buttonStyle(.plain)
                .accessibilityIdentifier("add.shopImport")
            }
            .task(id: "\(spot) \(normalizedNumber)") {
                let key = "\(spot) \(normalizedNumber)"
                guard shopImportShown != key else { return }
                shopImportShown = key
                DeliveryAnalytics.shared.action("shop-import-offer-shown", spot: spot, reason: shop)
            }
        }
    }

    /// Amazon's parcels can be tracked: the guide shows where an order's carrier and tracking number are, in Safari,
    /// when the site serves it.
    @ViewBuilder private var amazonGuideLink: some View {
        if let guide = catalog.amazonGuideURL(base: session.configuration.apiBaseURL, language: localizer.language) {
            OutLink(url: guide, key: "add.amazonGuide")
        }
    }

    /// Several numbers in one text, all added unless one is left out. The one left alone is added as if typed, so the
    /// carriers are asked about it at once.
    private var numberChoice: some View {
        SeveralNumbersList(numbers: several, choice: choice, toggle: toggle, signIn: store.isGuest ? { unlock = .several } : nil)
            .onChange(of: several.map(\.normalized), initial: true) { _, numbers in holdFollowed(among: numbers) }
            .onChange(of: alone?.normalized, initial: true) { _, number in recognition.settledNumber = number ?? "" }
            .onAppear {
                guard !severalCounted else { return }
                severalCounted = true
                DeliveryAnalytics.shared.action("add-several-shown")
            }
    }

    /// Those of `numbers` a parcel in Peek holds already.
    private func holdFollowed(among numbers: [String]) {
        let numbers = Set(numbers)
        choice.hold(store.parcels.flatMap { parcel in
            (parcel.trackingNumbers.map(\.number) + [parcel.carrierData?.deliveryTrackingNumber].compactMap { $0 })
                .map(CarrierCatalog.normalize).filter(numbers.contains)
        })
    }

    /// One quiet line under the number: the carrier once one is known, and
    /// otherwise what the carrier check has found so far. It opens the picker.
    /// While the line names the country the carriers are asked for, that country's menu sits beside its words.
    private var carrierLine: some View {
        let carrier = lineCarrier
        let name = carrier.map { catalog.info(for: $0, language: localizer.language).displayName }
            ?? localizer.text("add.detect")
        let detail = lineDetail
        let country = detail == nil ? nil : lineCountry
        return Button {
            // Leaving the field settles the number, so the check starts as the picker opens.
            focusedField = nil
            showingCarrierPicker = true
        } label: {
            HStack(spacing: 8) {
                Group {
                    if let carrier {
                        CarrierTruckMark(identity: CarrierVisualIdentity.of(carrier, language: localizer.language))
                    } else if checking {
                        ProgressView().controlSize(.mini)
                    } else {
                        Image(systemName: "wand.and.sparkles")
                            .font(.caption)
                            .foregroundStyle(ExperimentalPalette.ochre)
                    }
                }
                // The symbol grows past the mark's width at the largest text sizes.
                .frame(minWidth: 27)
                // At the largest text sizes the words have the line to themselves, and the way to change them goes under.
                if dynamicTypeSize.isAccessibilitySize {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(name).font(.subheadline.weight(.medium))
                        lineDetailText(detail, country: country)
                        lineAction
                    }
                } else if country != nil {
                    // With the country's menu beside them, the words always go under the name: a line fitted one of
                    // two ways would leave the menu's place uncertain.
                    VStack(alignment: .leading, spacing: 2) {
                        Text(name).font(.subheadline.weight(.medium))
                        lineDetailText(detail, country: country)
                    }
                } else {
                    ViewThatFits(in: .horizontal) {
                        HStack(alignment: .firstTextBaseline, spacing: 8) {
                            Text(name).font(.subheadline.weight(.medium))
                            lineDetailText(detail)
                        }
                        VStack(alignment: .leading, spacing: 2) {
                            Text(name).font(.subheadline.weight(.medium))
                            lineDetailText(detail)
                        }
                    }
                }
                Spacer(minLength: 0)
                if !dynamicTypeSize.isAccessibilitySize { lineAction }
            }
            .frame(minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(TactileButtonStyle())
        .accessibilityLabel([name, detail].compactMap { $0 }.joined(separator: ", "))
        // An Amazon number's carrier can't be changed.
        .accessibilityHint(amazonNumber ? "" : localizer.text(choosingCarrier ? "add.line.choose" : "add.line.change"))
        // Voice Control answers to the word that says the line opens the picker, and to the carrier's name.
        .accessibilityInputLabels([
            amazonNumber ? nil : localizer.text(choosingCarrier ? "add.line.choose" : "add.line.change"),
            name,
            [name, detail].compactMap { $0 }.joined(separator: ", "),
        ].compactMap { $0 })
        .accessibilityIdentifier("addParcel.carrier")
        .disabled(amazonNumber)
        // VoiceOver reads the line, then the menu of the country it names.
        .accessibilitySortPriority(1)
        // The menu is drawn over the button, at the place kept for it beside the words, rather than inside its label:
        // a tap on it opens the menu, and anywhere else on the line the picker.
        .overlayPreferenceValue(LookupCountryPlace.self) { place in
            if let place, let country {
                GeometryReader { geometry in
                    let frame = geometry[place]
                    LookupCountryMenu(country: country, home: ParcelLookupCountry.hint(), choose: pickCountry)
                        .equatable()
                        .position(x: frame.midX, y: frame.midY)
                }
            }
        }
        .accessibilityElement(children: .contain)
    }

    /// Says that the line opens the picker. An Amazon number keeps its carrier.
    @ViewBuilder private var lineAction: some View {
        if !amazonNumber {
            Text(localizer.text(choosingCarrier ? "add.line.choose" : "add.line.change"))
                .font(.caption)
                .foregroundStyle(Brand.secondaryText)
                .underline()
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    /// The line's words, and before them the place kept for the menu of the `country` they name.
    @ViewBuilder
    private func lineDetailText(_ detail: String?, country: String? = nil) -> some View {
        if let detail {
            let text = Text(detail)
                .font(.caption)
                .foregroundStyle(choosingCarrier || refused ? ExperimentalPalette.ochre : Brand.secondaryText)
                .fixedSize(horizontal: false, vertical: true)
            if let country {
                HStack(alignment: .firstTextBaseline, spacing: 4) {
                    LookupCountryMenu.label(country)
                        .anchorPreference(key: LookupCountryPlace.self, value: .bounds) { $0 }
                        .opacity(0)
                        .accessibilityHidden(true)
                    text
                }
            } else {
                text
            }
        }
    }

    private var requiredDetails: some View {
        VStack(alignment: .leading, spacing: 20) {
            if let requirement = trackingURLRequirement,
               parsed.trackingURL == nil {
                RequirementField(
                    title: localizer.text("add.requirement.trackingUrl"),
                    help: localizer.text("add.requirement.trackingUrlHelp"),
                    optional: requirement.isOptional
                ) {
                    TextField(placeholder: requirement.placeholder ?? "https://…", text: $trackingURL)
                        .drawnField()
                        .font(.body)
                        .keyboardType(.URL)
                        .textContentType(.URL)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .focused($focusedField, equals: .trackingURL)
                        .accessibilityLabel(localizer.text("add.requirement.trackingUrl"))
                        .submitLabel(.next)
                        .onSubmit(submitTracking)
                        .onChange(of: trackingURL) { _, value in
                            trackingURL = requirement.normalizedValue(value)
                        }
                        .padding(14)
                }
            }

            if let requirement = postcodeRequirement {
                let carrierName = catalog.info(for: inputCarrier, language: localizer.language).displayName
                VStack(alignment: .leading, spacing: 10) {
                    RequirementField(
                        title: localizer.text("add.requirement.dpdPostcode"),
                        // A suggested carrier's field says who may have the parcel, as its page does once it is added. The
                        // line under a house number asked for with the postcode speaks for both.
                        help: address?.together == true ? nil
                            : suggestion != nil
                            ? localizer.text("detail.inputSuggested", ["carrier": carrierName])
                            : requirement.isOptional
                            ? localizer.text(catalog.optionalPostcodeHelpKey(inputCarrier), ["carrier": carrierName])
                            : localizer.text("add.requirement.dpdPostcodeHelp"),
                        optional: requirement.isOptional
                    ) {
                        // Where no country is named beside the field, the example is the reader's.
                        let example = catalog.postcodeExample(for: inputCarrier, requirement: requirement,
                                                              region: requirement.readsCountry == true ? postcodeCountry : CarrierCatalog.deviceCountry())
                        HStack(spacing: 0) {
                            if let country = offeredPostcodeCountry, let carrierRequirement = carrierPostcodeRequirement {
                                PostcodeCountryMenu(carrier: inputCarrier, requirement: carrierRequirement, country: country,
                                                    inset: EdgeInsets(top: 14, leading: 14, bottom: 14, trailing: 10)) {
                                    postcodes.choose($0, for: inputCarrier)
                                }
                                .equatable()
                                Divider().padding(.vertical, 12)
                            }
                            TextField(placeholder: example ?? "", text: Binding(get: { deliveryPostcode }, set: { deliveryPostcode = $0 }))
                                .drawnField()
                                .font(.body.monospacedDigit())
                                .keyboardType(requirement.inputMode == "numeric" ? .numberPad
                                    : requirement.startsWithNumberKeys(example: example) ? .numbersAndPunctuation : .asciiCapable)
                                .textInputAutocapitalization(.characters)
                                .autocorrectionDisabled()
                                .textContentType(.postalCode)
                                .focused($focusedField, equals: .deliveryPostcode)
                                .accessibilityLabel(localizer.text("add.requirement.dpdPostcode"))
                                .onChange(of: deliveryPostcode) { _, value in
                                    deliveryPostcode = requirement.typedValue(value)
                                }
                                .padding(14)
                        }
                    }
                    // An optional postcode is offered, never filled in for the user.
                    if deliveryPostcode.isEmpty, let given = offeredPostcode {
                        Button(localizer.text("add.usePostcode", ["postcode": given.postcode])) {
                            if address != nil { deliveryPostcode = given.postcode }
                            else { postcodes.use(given.postcode, for: inputCarrier, country: given.country) }
                        }
                        .font(.subheadline)
                    }
                    // Without an account every suggestion is this iPhone's own, so it can forget them: no other carrier's
                    // field keeps it either.
                    if store.isGuest, postcodes.holdsFill(inputCarrier), postcodes[inputCarrier] == deliveryPostcode {
                        Button(localizer.text("add.forgetPostcode")) {
                            if let postcode = postcodes.forget(inputCarrier) { store.forgetPostcode(postcode) }
                        }
                        .font(.subheadline)
                    }
                }
            }

            if let requirement = houseNumberRequirement {
                HouseNumberField(
                    carrier: catalog.info(for: inputCarrier, language: localizer.language).displayName,
                    requirement: requirement, together: address?.together == true,
                    houseNumber: Binding(get: { houseNumber }, set: { houseNumber = $0 }), focus: $focusedField,
                    submit: { focusedField = .label }
                )
            }

            if let requirement = phoneDigitsRequirement {
                VStack(alignment: .leading, spacing: 10) {
                    RequirementField(
                        title: localizer.text("add.requirement.phoneDigits"),
                        help: localizer.text("add.requirement.phoneDigitsHelp", [
                            "carrier": catalog.info(for: inputCarrier, language: localizer.language).displayName,
                        ]),
                        optional: requirement.isOptional
                    ) {
                        // Number keys, and no content type: nothing on the iPhone fills in these digits.
                        TextField(placeholder: requirement.placeholder ?? "", text: Binding(get: { phoneDigits }, set: { phoneDigits = $0 }))
                            .drawnField()
                            .font(.body.monospacedDigit())
                            .keyboardType(requirement.inputMode == "numeric" ? .numberPad : .asciiCapable)
                            .autocorrectionDisabled()
                            .focused($focusedField, equals: .phoneDigits)
                            .accessibilityLabel(localizer.text("add.requirement.phoneDigits"))
                            .onChange(of: phoneDigits) { _, value in
                                phoneDigits = requirement.normalizedValue(value)
                            }
                            .padding(14)
                    }
                    // Without an account the parcel has a link, which never shows the digits.
                    if store.isGuest {
                        HStack(alignment: .top, spacing: 7) {
                            Image(systemName: "lock").font(.caption2).padding(.top, 2)
                            Text(localizer.text("door.phoneDigits.private"))
                                .font(.caption)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                        .foregroundStyle(Brand.secondaryText)
                        .accessibilityElement(children: .combine)
                    }
                }
            }
        }
    }

    private func errorBanner(_ message: String) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top, spacing: 12) {
                Image(systemName: "exclamationmark.triangle.fill")
                    .foregroundStyle(.red)
                // A number refused among several is named.
                NumberText(message, naming: several.map { CarrierCatalog.format($0.match.trackingNumber, carrier: $0.match.carrier) })
                    .font(.subheadline.weight(.medium))
                    .fixedSize(horizontal: false, vertical: true)
                Spacer(minLength: 0)
            }
            // The service's refusal of a number Amazon delivers itself (add.amazonAccount): its share line follows.
            if message == localizer.text("add.amazonAccount") { amazonShareNote }
            if let duplicateParcelID {
                Button(localizer.text("add.openExisting")) {
                    dismiss()
                    onOpenParcel(duplicateParcelID)
                }
                .font(.subheadline.weight(.semibold))
                .buttonStyle(.plain)
                .foregroundStyle(Brand.ink)
                .underline()
            } else if lookupsSpent, store.isGuest {
                Button(localizer.text("arrival.signInTitle")) { unlock = .daily }
                    .font(.subheadline.weight(.semibold))
                    .buttonStyle(.plain)
                    .foregroundStyle(Brand.ink)
                    .underline()
                    .accessibilityIdentifier("add.dailySignIn")
            }
        }
        .padding(16)
        .experimentalSurface(fill: ExperimentalPalette.roseSurface, cornerRadius: 20, shadow: false)
    }

    /// The button, with Add's other ways under it, pinned above the keyboard. At the largest text sizes the other ways
    /// scroll with the form instead.
    private var primaryAction: some View {
        VStack(spacing: 14) {
            addButton
            if !dynamicTypeSize.isAccessibilitySize { waysRow }
        }
        .padding(.horizontal, 20)
        .padding(.top, 16)
        .padding(.bottom, shownWays.isEmpty || dynamicTypeSize.isAccessibilitySize ? 16 : 12)
        .frame(maxWidth: 560)
        .frame(maxWidth: .infinity)
        .background(Brand.sheet)
        .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: shownWays)
    }

    private var addButton: some View {
        // Signed in, a shop's link that named no parcel yet is waited for: the button says for which shop.
        let waits = waitForShop
        // For an account, with no number typed, the name alone keeps an order to add the number of later. The button
        // still says "Add parcel": it is off while both fields are empty.
        let keeps = keepingOrder
        let ready = waits || ParcelOrders.canAdd(keepsOrders: store.keepsOrders, addingNumberTo: orderForNumber,
                                                 label: label, input: trackingInput, canSave: canSave)
        return Button(action: waits ? waitForShopToShip : keeps ? keepOrder : picked.count > 1 ? addTogether : save) {
            HStack(spacing: 10) {
                if saving { ProgressView().tint(Brand.onAccent) }
                if waits {
                    Text(ShopLinkNoticeText.waitAction(shopLinkReading, localizer: localizer))
                } else if saving {
                    Text(localizer.text("add.adding"))
                } else if picked.count > 1 {
                    Text(localizer.text("link.bring.add.many", ["count": picked.count]))
                } else {
                    Text(localizer.text(orderForNumber == nil ? "app.addParcel" : "order.addNumber"))
                }
            }
            .font(.headline)
            // Pinned above the keyboard, it keeps to two lines at the largest text sizes, and only a longer title
            // than those hold is made smaller.
            .lineLimit(dynamicTypeSize.isAccessibilitySize ? 2 : nil)
            .minimumScaleFactor(dynamicTypeSize.isAccessibilitySize ? 0.7 : 1)
            .multilineTextAlignment(.center)
            .foregroundStyle(Brand.onAccent)
            .frame(maxWidth: .infinity, minHeight: 50)
            .padding(.horizontal, 16)
            .background(Brand.accent, in: RoundedRectangle(cornerRadius: 14))
            .opacity(ready || saving ? 1 : 0.45)
            .contentTransition(.opacity)
        }
        .buttonStyle(TactileButtonStyle())
        .accessibilityShowsLargeContentViewer()
        .accessibilityIdentifier("addParcel.save")
        .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: canSave)
        .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: waits)
        .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: ready)
        .disabled(!ready || saving)
    }

    private var cleanedInput: String {
        trackingInput.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    private var scannerAvailable: Bool {
        LabelScanner.isAvailable
    }

    /// The parcels' numbers the field names, when it names two or more: all are added, but those left out.
    private var several: [NumberInText] { catalog.severalNumbers(in: trackingInput) }

    /// What stays in the field once those offered are added: the numbers past the most Add offers at once.
    private var textPast: String { several.isEmpty ? "" : catalog.textPastOffered(in: trackingInput) }

    /// The order this sheet adds the number of: the parcel takes its place, named as it is.
    private var orderForNumber: ParcelOrder? { orderTaken ? nil : openedFor }

    /// The numbers of several to add.
    private var picked: [NumberInText] { choice.picked(of: several) }

    /// The numbers past those offered, when none of these is left to add: Add's button goes on with them.
    private var pastNonePicked: String { picked.isEmpty ? textPast : "" }

    /// The one left of several, added as if it were typed alone.
    private var alone: NumberInText? {
        let picked = picked
        return picked.count == 1 && !addingTogether ? picked[0] : nil
    }

    /// The shop whose order number the field holds. No carrier tracks one, so nothing asks about it and it is not saved.
    /// A text that names several numbers is about them.
    private var order: OrderShop? { several.isEmpty ? catalog.order(in: trackingInput) : nil }

    /// The number in play: the one left alone of several, or none for more of them or an order number; an ID of letters
    /// alone that no carrier's rule claims is taken as typed (`CarrierCatalog.readTrackingInput`).
    private var parsed: TrackingInputMatch {
        guard several.isEmpty else { return alone?.match ?? CarrierCatalog.emptyMatch }
        return order == nil ? catalog.readTrackingInput(trackingInput) : CarrierCatalog.emptyMatch
    }

    /// An ID no carrier's rule recognises, while the carrier is left to automatic detection, once settled (the web's
    /// `unrecognizedNotice`): it is added all the same, as typed, and the picker stays one tap away (`add.unrecognized`).
    private var unrecognizedNotice: Bool {
        carrierOverride == nil && parsed.unrecognized && recognition.settledNumber == normalizedNumber
    }

    private var normalizedNumber: String { CarrierCatalog.normalize(parsed.trackingNumber) }

    /// The number Add reads in a text, normalized: none for an order number, or for several.
    static func trackingNumber(in input: String) -> String {
        let catalog = CarrierCatalog.shared
        guard catalog.severalNumbers(in: input).isEmpty else { return "" }
        return catalog.order(in: input) == nil ? CarrierCatalog.normalize(catalog.readTrackingInput(input).trackingNumber) : ""
    }

    private var amazonNumber: Bool { catalog.isAmazonTrackingNumber(parsed.trackingNumber) }

    /// The shop links to read: the field's, when it holds one and no number.
    private var shopLinkQuestion: String? {
        store.readsShopLinks && several.isEmpty ? ShopLinkField.question(in: trackingInput, number: parsed.trackingNumber) : nil
    }

    private var shopLinkReading: ShopLinkReading { shopLink.reading(for: shopLinkQuestion) }

    private var shopLinkNotice: ShopLinkNoticeText? {
        ShopLinkNoticeText(shopLinkReading, signedIn: store.waitsForShops, localizer: localizer)
    }

    /// Signed in, a shop's link that named no parcel yet is waited for rather than added.
    private var waitForShop: Bool { parsed.trackingNumber.isEmpty && shopLinkReading.canWait(signedIn: store.waitsForShops) }

    /// For an account, with no number typed, Add keeps an order by its name, to add the number of when the shop sends it.
    private var keepingOrder: Bool {
        ParcelOrders.keepsOrder(keepsOrders: store.keepsOrders, addingNumberTo: orderForNumber, input: trackingInput)
    }

    private var trimmedLabel: String { label.trimmingCharacters(in: .whitespacesAndNewlines) }

    /// A postal number whose check digit doesn't add up, until it is added as typed. Several numbers are never asked about.
    private var typo: CheckDigitTrouble? {
        normalizedNumber.isEmpty || !several.isEmpty || asTyped == normalizedNumber ? nil : catalog.checkDigitTrouble(normalizedNumber)
    }

    /// "Did you mean …?", with the number set in monospace and each character the suggestion changes marked, as on
    /// the front door.
    static func suggestionLabel(_ suggestion: String, typed: String, sentence: (String) -> String) -> AttributedString {
        let parts = sentence("\u{0}").components(separatedBy: "\u{0}")
        var number = AttributedString()
        let typed = Array(typed)
        for (index, character) in suggestion.enumerated() {
            var piece = AttributedString(String(character))
            if index >= typed.count || typed[index] != character { piece.backgroundColor = ExperimentalPalette.ochreSurface }
            number += piece
        }
        number.font = Font.subheadline.monospaced()
        number.keepWhole(suggestion)
        return AttributedString(parts.first ?? "") + number + AttributedString(parts.dropFirst().joined())
    }

    /// Six digits are a pickup code unless a carrier picked by hand takes them as its number.
    private var pickupCode: Bool { carrierOverride == nil && CarrierCatalog.isPickupCode(normalizedNumber) }

    /// A placeholder, such as the first screen's demo number, is held back in the same way, whichever the carrier:
    /// every lookup refuses it. The demo looks nothing up.
    private var placeholderNumber: Bool { !store.isDemo && !pickupCode && CarrierCatalog.isPlaceholderNumber(normalizedNumber) }

    private var currentVerification: CarrierDetectionResponse? {
        verifiedCarrier?.trackingNumber == normalizedNumber ? verifiedCarrier : nil
    }

    private var recognizable: Bool {
        CarrierRecognition.applies(to: parsed, amazon: amazonNumber, demo: store.isDemo)
    }

    /// The number as typed, when its dashes or spaces spell it otherwise: detection reads them.
    private var typedSpelling: String? {
        CarrierDetectionRequest.typedNumber(parsed.trackingNumber, for: normalizedNumber)
    }

    /// The country picked for the number in the field, which the parcel added from here keeps.
    private var pickedLookupCountry: String? {
        pickedCountry?.number == normalizedNumber ? pickedCountry?.country : nil
    }

    /// The country the carriers are asked for: the one picked for this number, else the device's region.
    private var sentCountry: String? { pickedLookupCountry ?? ParcelLookupCountry.hint() }

    /// The check to run: the number, its spelling and its country, so that the same number typed otherwise or asked
    /// for another country is asked about again and an earlier answer never lands on it.
    private var recognitionQuestion: CarrierDetectionRequest? {
        recognition.request(for: normalizedNumber, spelling: typedSpelling, country: sentCountry, applies: recognizable)
            .map { CarrierDetectionRequest(trackingNumber: $0, lookupCountryHint: sentCountry, typedNumber: typedSpelling) }
    }

    private var recognitionStatus: CarrierRecognition.Status {
        recognition.status(for: normalizedNumber, spelling: typedSpelling, country: sentCountry, applies: recognizable)
    }

    private var checking: Bool {
        guard carrierOverride == nil, case .asking = recognitionStatus else { return false }
        return true
    }

    /// Unrelated carriers all know the number: automatic detection can still save it, but the user should choose.
    private var choosingCarrier: Bool {
        guard carrierOverride == nil, case .several = recognitionStatus else { return false }
        return true
    }

    private var lineCarrier: CarrierID? {
        resolvedCarrier == .unknown ? nil : resolvedCarrier
    }

    /// The carrier a high-confidence rule gives the number, before any check.
    private var numberCarrier: CarrierID? {
        parsed.confidence == .high && parsed.carrier != .unknown && parsed.carrier != .internationalPost ? parsed.carrier : nil
    }

    /// What tracking services said about the number in the field while no carrier knows it.
    private var preflightDetail: String? {
        guard recognizable, let answer = recognition.answer, answer.trackingNumber == normalizedNumber,
              recognition.askedSpelling == typedSpelling, recognition.askedCountry == sentCountry,
              answer.carrier == .unknown else { return nil }
        if answer.trackingFound == true { return localizer.text("add.historyFound") }
        if answer.providers?.contains(where: { $0.outcome == .inputRequired }) == true { return localizer.text("add.providerInputNeeded") }
        return nil
    }

    /// A carrier picked by hand, once the number is settled.
    private var refusalQuestion: NumberRefusalRequest? {
        guard !amazonNumber, recognition.settledNumber == normalizedNumber else { return nil }
        return NumberRefusals.question(carrier: carrierOverride, trackingNumber: normalizedNumber, demo: store.isDemo)
    }

    /// A carrier picked by hand that issues no number of this shape is pointed out before the parcel is added.
    private var refused: Bool {
        refusalQuestion != nil && refusedQuestion == refusalQuestion
    }

    /// The country the carriers are asked for while it decides what the check says, which the line and the picker name.
    private var countryAskedFor: String? {
        recognition.countryAsked(for: normalizedNumber, spelling: typedSpelling, country: sentCountry, applies: recognizable,
                                 preflight: preflightDetail != nil)
    }

    /// The country the line names, with its menu to pick another: while the carrier is left automatic and the line shows
    /// no carrier from the number's shape.
    private var lineCountry: String? {
        carrierOverride == nil && !amazonNumber && !(lineCarrier != nil && lineCarrier != .internationalPost) ? countryAskedFor : nil
    }

    /// The words with the country the carriers are asked for before them, when one is known.
    private func withCountry(_ text: String, _ country: String?) -> String {
        guard let country else { return text }
        return localizer.text("add.line.country", [
            "country": TrackingLocation.countryName(country, language: localizer.language), "text": text,
        ])
    }

    private var lineDetail: String? {
        if carrierOverride != nil { return localizer.text(refused ? "add.line.refused" : "add.line.chosen") }
        if case .recognized = recognitionStatus { return localizer.text("add.line.found") }
        if let preflightDetail { return preflightDetail }
        if amazonNumber || (lineCarrier != nil && lineCarrier != .internationalPost) { return localizer.text("add.detectedCarrier") }
        let detail: String? = switch recognitionStatus {
        case .asking: localizer.text("add.checkingServices")
        case .several(let carriers): localizer.text("add.line.several", ["carriers": carrierNames(carriers)])
        case .notFound: localizer.text("add.line.none")
        case .failed: localizer.text("add.line.failed")
        case .unasked: localizer.text("add.line.later")
        case .idle, .recognized: nil
        }
        return detail.map { withCountry($0, lineCountry) }
    }

    private var automaticDescription: String { withCountry(statusDescription, countryAskedFor) }

    private var statusDescription: String {
        if let preflightDetail { return preflightDetail }
        switch recognitionStatus {
        case .asking: return localizer.text("add.checkingServices")
        case .recognized(let carrier):
            return localizer.text("add.recognized", ["carrier": catalog.info(for: carrier, language: localizer.language).displayName])
        case .several(let carriers): return localizer.text("picker.auto.several", ["carriers": carrierNames(carriers)])
        case .notFound(_, services: true): return localizer.text("picker.auto.servicesNone")
        case .notFound(let carriers, _): return localizer.text("picker.auto.none", ["carriers": carrierNames(carriers)])
        case .failed(_, services: true): return localizer.text("picker.auto.servicesFailed")
        case .failed(let carriers, _):
            return carriers.isEmpty ? localizer.text("add.line.failed")
                : localizer.text("picker.auto.failed", ["carriers": carrierNames(carriers)])
        case .idle, .unasked:
            if let numberCarrier {
                return localizer.text("picker.auto.detected", ["carrier": catalog.info(for: numberCarrier, language: localizer.language).displayName])
            }
            return localizer.text("picker.auto.later")
        }
    }

    /// The picker leads with the carriers that fit the number (the reader's country's first), then the ones used before.
    private var pickerSections: [CarrierPickerView.PickerSection] {
        let knowing: [CarrierID] = if case .several(let carriers) = recognitionStatus { carriers } else { [] }
        let fitting = CarrierPickerSearch.inReaderCountryFirst(
            (numberCarrier.map { [$0] } ?? parsed.candidates).filter { catalog.info(for: $0).selectable },
            country: ParcelLookupCountry.hint(), catalog: catalog)
        return [
            .init(id: "known", title: localizer.text("picker.section.known"), carriers: knowing),
            .init(id: "fits", title: localizer.text(numberCarrier == nil ? "picker.section.fits" : "picker.section.detected"),
                  carriers: fitting.filter { !knowing.contains($0) }),
            .init(id: "used", title: localizer.text("picker.section.used"),
                  carriers: CarrierPickerSearch.usedCarriers(store.parcels, catalog: catalog)
                    .filter { !knowing.contains($0) && !fitting.contains($0) }),
        ]
    }

    private var pickerTags: [CarrierID: CarrierPickerView.Tag] {
        switch recognitionStatus {
        case .recognized(let carrier):
            return [carrier: .init(label: localizer.text("picker.tag.found"), found: true)]
        case .several(let carriers):
            return Dictionary(uniqueKeysWithValues: carriers.map { ($0, .init(label: localizer.text("picker.tag.knows"), found: true)) })
        default:
            return [:]
        }
    }

    private func carrierNames(_ carriers: [CarrierID]) -> String {
        LittleWords.nameList(
            carriers.map { catalog.info(for: $0, language: localizer.language).displayName }, locale: localizer.language.locale)
    }

    private var shippingConfirmed: Bool {
        amazonNumber && currentVerification?.carrier == .amazonShipping && (currentVerification?.amazonShippingStatus == .available || currentVerification?.amazonShippingStatus == .expired)
    }

    private var accountRequired: Bool {
        amazonNumber ? !shippingConfirmed : catalog.requiresAmazonAccount(carrierOverride ?? parsed.carrier)
    }

    /// Amazon's check couldn't answer for this number: it can be asked again.
    private var amazonCheckUnavailable: Bool {
        amazonNumber && currentVerification?.amazonShippingStatus == .unavailable
    }

    /// The note for a number only an Amazon account follows: why Add stays off, Amazon's share, Import from Amazon and
    /// Amazon's orders. An Amazon number waits for Amazon's answer where it is asked, and a placeholder or a check that
    /// couldn't answer says so instead, as on the front door.
    private var accountNote: Bool {
        guard accountRequired else { return false }
        guard amazonNumber else { return true }
        let checking = lookupTrackingNumber != nil && currentVerification == nil
        return !placeholderNumber && !checking && !amazonCheckUnavailable
    }

    private var resolvedCarrier: CarrierID {
        if amazonNumber { return shippingConfirmed ? .amazonShipping : .amazonLogistics }
        if let carrierOverride { return carrierOverride }
        if case .recognized(let carrier) = recognitionStatus { return carrier }
        return parsed.carrier
    }

    /// Amazon numbers must be verified before they can be added.
    /// A placeholder is never asked about: the service refuses it, and its own note says why.
    private var lookupTrackingNumber: String? {
        guard !store.isDemo, amazonNumber, !placeholderNumber else { return nil }
        return normalizedNumber
    }

    /// For a carrier picked by hand that the number cannot belong to (a forwarder
    /// such as Asendia for a DPD number), the carrier recognition found stays a hint.
    private var knownElsewhere: CarrierID? {
        guard let carrierOverride, case .recognized(let carrier) = recognitionStatus,
              carrier != carrierOverride else { return nil }
        return carrier
    }

    /// For a carrier picked by hand that issues no number like this one, the carrier the settled check suggests
    /// instead, which may have it with the delivery postcode.
    private var offeredInstead: CarrierID? {
        SuggestedCarrier.instead(of: carrierOverride, refused: refused, recognition: recognition, number: normalizedNumber,
                                 spelling: typedSpelling, country: sentCountry, applies: recognizable)
    }

    /// The carrier the settled check suggests for a number nobody knew, which cannot be asked without the delivery
    /// postcode or a phone's last 4 digits: its field shows while the carrier is left automatic.
    private var suggestion: SuggestedCarrier? {
        SuggestedCarrier(picked: carrierOverride, shape: parsed.carrier, candidates: parsed.candidates, recognition: recognition,
                         number: normalizedNumber, spelling: typedSpelling, country: sentCountry, applies: recognizable,
                         catalog: catalog)
    }

    /// The carrier the fields are for: the suggested one, otherwise the parcel's.
    private var inputCarrier: CarrierID { suggestion?.carrier ?? resolvedCarrier }

    /// The link pasted for the carrier the fields are for, which may bring the delivery address or stand for the postcode.
    private var addressLink: String? { parsed.carrier == inputCarrier ? parsed.trackingURL : nil }

    /// The postcode and house number a carrier needs together, which go with the parcel in the carrier's own link; a
    /// pasted link that carries them asks for nothing.
    private var address: CarrierAddressForm? {
        guard suggestion == nil else { return nil }
        return catalog.addressForm(for: resolvedCarrier, trackingNumber: parsed.trackingNumber, link: addressLink,
                                   typed: addressInput[resolvedCarrier, addressLink])
    }

    /// The fields to show, before a country shapes the postcode's: the suggested carrier's one field, otherwise the
    /// carrier's own.
    private var carrierRequirements: [CarrierRequirement] {
        if let suggestion { return [suggestion.requirement] }
        if let address { return address.given ? [] : address.requirements }
        return catalog.requirements(for: resolvedCarrier, trackingNumber: parsed.trackingNumber, link: addressLink)
    }

    /// The carrier's fields, the postcode's shaped for the country beside it.
    private var requirements: [CarrierRequirement] {
        let country = postcodeCountry
        return carrierRequirements.map { catalog.postcodeRequirement($0, for: inputCarrier, country: country) }
    }

    private var trackingURLRequirement: CarrierRequirement? {
        requirements.first(where: { $0.field == .trackingURL })
    }

    /// The carrier's postcode field, before the country beside it shapes it.
    private var carrierPostcodeRequirement: CarrierRequirement? {
        carrierRequirements.first(where: { $0.field == .dpdPostcode })
    }

    /// The country the postcode is from: the one chosen for this carrier while its field takes it, otherwise where
    /// the field starts.
    private var postcodeCountry: String? {
        carrierPostcodeRequirement.flatMap {
            postcodes.country(inputCarrier, requirement: $0, shown: deliveryPostcode, catalog: catalog)
        }
    }

    /// The postcode's country, offered beside the field when it takes more than one.
    private var offeredPostcodeCountry: String? {
        guard let requirement = carrierPostcodeRequirement,
              catalog.postcodeCountries(for: inputCarrier, requirement: requirement).count > 1 else { return nil }
        return postcodeCountry
    }

    private var postcodeRequirement: CarrierRequirement? {
        requirements.first(where: { $0.field == .dpdPostcode })
    }

    private var phoneDigitsRequirement: CarrierRequirement? {
        requirements.first(where: { $0.field == .phoneDigits })
    }

    private var houseNumberRequirement: CarrierRequirement? {
        requirements.first(where: { $0.field == .houseNumber })
    }

    /// The house number in the field: the one typed, otherwise the pasted link's.
    private var houseNumber: String {
        get { address?.houseNumber ?? addressInput[inputCarrier, addressLink].houseNumber ?? "" }
        nonmutating set { if newValue != houseNumber { addressInput[inputCarrier, addressLink].houseNumber = newValue } }
    }

    /// The postcode given before that the field offers while it is empty; beside a house number also once it is needed.
    private var offeredPostcode: GivenPostcode? {
        guard var requirement = carrierPostcodeRequirement else { return nil }
        if let address {
            guard address.postcode.isEmpty else { return nil }
            requirement.optional = true
        }
        return postcodes.offering(inputCarrier, requirement: requirement, among: store.givenPostcodes,
                                  settings: store.settingsPostcode, catalog: catalog)
    }

    private var needsRequiredDetails: Bool {
        (trackingURLRequirement != nil && parsed.trackingURL == nil)
            || postcodeRequirement != nil
            || houseNumberRequirement != nil
            || phoneDigitsRequirement != nil
    }

    private var canSave: Bool {
        if picked.count > 1 || !pastNonePicked.isEmpty { return true }
        guard !accountRequired, !pickupCode, !placeholderNumber, !parsed.trackingNumber.isEmpty else { return false }
        if let number = lookupTrackingNumber, verifiedCarrier?.trackingNumber != number { return false }
        for requirement in requirements {
            switch requirement.field {
            case .trackingURL:
                // An optional link or postcode, a suggested carrier's too, holds the parcel back only while what is typed isn't one.
                guard requirement.isSatisfied(byLink: parsed.trackingURL ?? trackingURL) else { return false }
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

    /// The postcode in the field: the current carrier's own, or the suggested one's, the one sent with the parcel. It
    /// starts from the one the pasted link holds. Beside a house number, the one typed or the pasted link's.
    private var deliveryPostcode: String {
        get {
            if let address { return address.postcode }
            let requirement = carrierPostcodeRequirement
            return postcodes.shown(inputCarrier, linked: parsed.linkedPostcode(for: inputCarrier, requirement: requirement),
                                   requirement: requirement)
        }
        nonmutating set {
            if let address {
                if newValue != address.postcode { addressInput[inputCarrier, addressLink].postcode = newValue }
            } else {
                postcodes.type(newValue, for: inputCarrier, shown: deliveryPostcode)
            }
        }
    }

    /// A required postcode starts from the last one that fits; an optional one is
    /// only offered (see `requiredDetails`).
    private func prepareRequiredDetails(for carrier: CarrierID) {
        guard address == nil else { return }
        postcodes.prepare(carrier, requirement: carrierPostcodeRequirement, among: store.givenPostcodes,
                          settings: store.settingsPostcode, catalog: catalog)
    }

    private func paste() {
        DeliveryAnalytics.shared.action("parcel-paste")
        guard let value = Clipboard.string?.trimmingCharacters(
            in: .whitespacesAndNewlines
        ), !value.isEmpty else {
            let failed = localizer.text("add.pasteFailed")
            // A second failure in a row is read out again, though the message stays the same.
            if errorMessage == failed { AccessibilityNotification.Announcement(failed).post() }
            errorMessage = failed
            lookupsSpent = false
            return
        }
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.34)) {
            errorMessage = nil
            trackingInput = value
        }
        focusedField = .tracking
        shopLink.arrived(value)
        recognition.settledNumber = alone?.normalized ?? Self.trackingNumber(in: value)
    }

    /// A number shared, linked or asked for while Add is open is another parcel: nothing typed for the one
    /// before, its name, link, postcode, house number, phone digits or carrier, goes with it.
    private func fill(_ draft: SharedParcelDraft) {
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.34)) {
            errorMessage = nil
            duplicateParcelID = nil
            trackingInput = draft.trackingInput
            // An order given its number keeps its name.
            if orderForNumber == nil || !draft.label.isEmpty { label = draft.label }
            trackingURL = ""
            carrierOverride = nil
            asTyped = nil
            choice = SeveralChoice()
            pickedCountry = nil
            postcodes = CarrierPostcodes()
            phoneInput = ParcelPhoneInput()
            addressInput = ParcelAddressInput()
            shopLink = ShopLinkField(arriving: draft.trackingInput)
        }
        // The same text shared again changes no list, which is what holds those followed.
        holdFollowed(among: several.map(\.normalized))
        recognition.settledNumber = alone?.normalized ?? Self.trackingNumber(in: draft.trackingInput)
        prepareRequiredDetails(for: inputCarrier)
    }

    /// Puts the number a shop's link named in the field, with its carrier when the platform named one Peek knows, as
    /// though it were picked: the carriers are asked about it at once.
    private func fillNamed(_ found: ShopLinkOutcome.Found) {
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.34)) {
            trackingInput = found.filling
            carrierOverride = found.carrier
        }
        recognition.settledNumber = Self.trackingNumber(in: found.filling)
    }

    /// Asks the carriers about the number in the field again as from another country, for this number only.
    private func pickCountry(_ country: String) {
        pickedCountry = (normalizedNumber, country)
    }

    private func selectCarrier(_ carrier: CarrierID?) {
        carrierOverride = carrier
        focusedField = nil
        errorMessage = nil
        duplicateParcelID = nil
    }

    /// Leaves one of several numbers out, or takes it back: the keyboard leaves the list and the button in view.
    private func toggle(_ number: NumberInText) {
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.2)) { choice.toggle(number) }
        focusedField = nil
        carrierOverride = nil
        errorMessage = nil
        duplicateParcelID = nil
    }

    /// Puts the number the check digit suggests in the field, as a paste would.
    private func use(_ suggestion: String) {
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.34)) {
            trackingInput = suggestion
        }
        recognition.settledNumber = Self.trackingNumber(in: suggestion)
    }

    private func submitTracking() {
        if let requirement = trackingURLRequirement,
           parsed.trackingURL == nil,
           !requirement.accepts(trackingURL) {
            focusedField = .trackingURL
        } else if let requirement = postcodeRequirement,
                  !requirement.accepts(deliveryPostcode) {
            focusedField = .deliveryPostcode
        } else if let requirement = houseNumberRequirement,
                  !requirement.accepts(houseNumber) {
            focusedField = .houseNumber
        } else if let requirement = phoneDigitsRequirement,
                  !requirement.accepts(phoneDigits) {
            focusedField = .phoneDigits
        } else {
            focusedField = .label
        }
    }

    /// Asks Peek to wait for the shop to ship the parcels its link names, under the name typed, and closes: the wait
    /// shows on the list, or the order the link gives when it names no parcel yet.
    private func waitForShopToShip() {
        guard waitForShop, !saving, let question = shopLinkQuestion else { return }
        focusedField = nil
        saving = true
        errorMessage = nil
        duplicateParcelID = nil
        lookupsSpent = false
        Task {
            do {
                onKept(try await store.keepShopWait(question, label: label))
                dismiss()
            } catch where error.isCancellation {
                saving = false
            } catch {
                errorMessage = localizer.errorMessage(error)
                saving = false
            }
        }
    }

    /// Keeps an order under the name typed and closes: its card shows on the list. Without a name there is nothing to
    /// keep, and the button is off.
    private func keepOrder() {
        guard keepingOrder, !saving, !trimmedLabel.isEmpty else { return }
        focusedField = nil
        saving = true
        errorMessage = nil
        duplicateParcelID = nil
        lookupsSpent = false
        Task {
            do {
                onKept([try await store.keepOrder(label: trimmedLabel).id])
                dismiss()
            } catch where error.isCancellation {
                saving = false
            } catch {
                errorMessage = localizer.errorMessage(error, fallback: "order.failed")
                saving = false
            }
        }
    }

    /// Once those offered are added, the numbers past them stay in the field under the same name, for Add's next press; once
    /// Add closes, the list shows the first of those added.
    private func goOn(with text: String, added: UUID?) {
        if let added {
            orderTaken = true
            onAdded(added)
        }
        saving = false
        addingTogether = false
        fill(SharedParcelDraft(label: label, trackingInput: text))
    }

    /// Adds the numbers picked, one after the other, all under the name given; the first becomes the order this sheet adds
    /// the number of. One followed already is passed over; where one fails, as at the day's limit, those added say so and
    /// the others stay picked. One that is refused is named, and a new try leaves it for last.
    private func addTogether() {
        let several = several, numbers = picked
        guard numbers.count > 1, !saving else { return }
        let reason = numbers.count == several.count ? "all" : "some"
        let total = choice.addedCount(of: several) + numbers.count
        focusedField = nil
        saving = true
        addingTogether = true
        errorMessage = nil
        duplicateParcelID = nil
        lookupsSpent = false
        Task {
            var first: UUID?
            var trying: NumberInText?
            do {
                for number in numbers {
                    trying = number
                    do {
                        let id = try await add(number, to: first == nil ? orderForNumber?.id : nil)
                        first = first ?? id
                        choice.add(number.normalized)
                    } catch DeliveryAPIError.duplicateTracking {
                        choice.hold([number.normalized])
                    }
                }
                let past = textPast
                DeliveryAnalytics.shared.action("add-several-add", .success, reason: past.isEmpty ? reason : "more")
                guard past.isEmpty else { return goOn(with: past, added: first) }
                guard let first else {
                    saving = false
                    addingTogether = false
                    AccessibilityNotification.Announcement.queued(localizer.text("add.several.held")).post()
                    return
                }
                onAdded(first)
                dismiss()
            } catch {
                // Once Add closes, the list shows the first of those added.
                if let first {
                    orderTaken = true
                    onAdded(first)
                }
                saving = false
                addingTogether = false
                guard !error.isCancellation else { return }
                DeliveryAnalytics.shared.action("add-several-add", .error, reason: reason)
                var message = localizer.errorMessage(error)
                if let trying, (error as? DeliveryAPIError)?.refusesNumber == true {
                    choice.refuse(trying.normalized)
                    let printed = CarrierCatalog.format(trying.match.trackingNumber, carrier: trying.match.carrier)
                    message = localizer.text("add.several.refused", ["number": printed, "message": message])
                }
                let added = choice.addedCount(of: several)
                errorMessage = added == 0 ? message
                    : localizer.text("add.several.stopped", ["count": added, "total": total, "message": message])
                lookupsSpent = error is DeviceLookupsSpent
            }
        }
    }

    /// Adds one of several numbers, to `order` for the first of them.
    private func add(_ number: NumberInText, to order: UUID?) async throws -> UUID {
        let one = catalog.oneOfSeveral(number, given: store.givenPostcodes, settings: store.settingsPostcode)
        let parcel = try await store.add(
            trackingNumber: one.trackingNumber,
            label: label,
            carrier: one.carrier,
            trackingURL: one.trackingURL,
            dpdPostcode: one.postcode,
            dpdPostcodeCountry: one.postcodeCountry,
            orderID: order,
            carrierFrom: one.carrierFrom
        )
        return parcel.id
    }

    private func save() {
        guard canSave, !saving else { return }
        guard pastNonePicked.isEmpty else { return goOn(with: pastNonePicked, added: nil) }
        focusedField = nil
        saving = true
        errorMessage = nil
        duplicateParcelID = nil

        Task {
            do {
                let address = address
                let postcode = address == nil ? postcodeRequirement?.normalizedValue(deliveryPostcode) : nil
                // A suggested carrier goes only with its postcode, the phone's digits or the house number; without them the
                // parcel is added as it would be.
                let added: SuggestedCarrier.Added = suggestion?.added(
                    postcode: deliveryPostcode, country: postcodeCountry, phoneDigits: phoneDigits, houseNumber: houseNumber,
                    otherwise: resolvedCarrier, catalog: catalog
                ) ?? .init(carrier: resolvedCarrier, postcode: postcode,
                           country: catalog.sentPostcodeCountry(postcodeCountry, postcode: postcode, for: resolvedCarrier),
                           // Only while the carrier asks for them.
                           phoneDigits: phoneDigitsRequirement.flatMap { $0.normalizedValue(phoneDigits).nonEmpty },
                           deliveryAddress: address?.deliveryAddress)
                let parcel = try await store.add(
                    trackingNumber: parsed.trackingNumber,
                    label: label,
                    carrier: added.carrier,
                    trackingURL: address != nil ? address?.trackingURL : trackingURLRequirement != nil
                        ? (parsed.trackingURL ?? trackingURL)
                        : catalog.standInLink(for: resolvedCarrier, trackingNumber: parsed.trackingNumber, link: addressLink),
                    deliveryAddress: added.deliveryAddress,
                    dpdPostcode: added.postcode,
                    dpdPostcodeCountry: added.country,
                    phoneDigits: added.phoneDigits,
                    lookupCountry: pickedLookupCountry,
                    orderID: orderForNumber?.id,
                    carrierFrom: .naming(added.carrier, picked: carrierOverride, suggestion: suggestion, status: recognitionStatus,
                                         amazon: amazonNumber, shippingConfirmed: shippingConfirmed),
                    asTyped: parsed.unrecognized
                )
                if parsed.unrecognized { DeliveryAnalytics.shared.action("parcel-add-unrecognized") }
                let past = textPast
                if !several.isEmpty { DeliveryAnalytics.shared.action("add-several-add", .success, reason: past.isEmpty ? "one" : "more") }
                // That one went with a parcel, never the number itself.
                if added.deliveryAddress != nil { DeliveryAnalytics.shared.action("house-number-given", spot: "add") }
                guard past.isEmpty else { return goOn(with: past, added: parcel.id) }
                onAdded(parcel.id)
                dismiss()
            } catch where error.isCancellation {
                saving = false
            } catch {
                if let apiError = error as? DeliveryAPIError,
                   case .duplicateTracking(let packageID) = apiError {
                    duplicateParcelID = packageID
                }
                errorMessage = localizer.errorMessage(error)
                lookupsSpent = error is DeviceLookupsSpent
                saving = false
            }
        }
    }
}

/// The postcode a field was filled with from those given before. While the field still holds
/// it, it can be forgotten; then no other fills the field until its details are prepared again.
struct PostcodeFill: Equatable {
    private(set) var postcode: String?
    private(set) var forgotten = false

    /// What may fill the field: nothing just after a postcode was forgotten in it.
    func offering<Suggestion>(_ suggestion: Suggestion?) -> Suggestion? { forgotten ? nil : suggestion }

    mutating func fill(_ suggestion: String) -> String {
        postcode = suggestion
        return suggestion
    }

    func holds(_ field: String) -> Bool { !field.isEmpty && postcode == field }

    /// The postcode to forget, when the field still holds it.
    mutating func forget(_ field: String) -> String? {
        guard holds(field) else { return nil }
        defer { postcode = nil; forgotten = true }
        return postcode
    }

    /// Another carrier's details: what was given before may fill the field again.
    mutating func prepare() { forgotten = false }
}

/// The delivery postcode the Add sheet holds for each carrier, and the country chosen beside it. One typed,
/// accepted, filled or chosen for a carrier stays with it: another carrier's field shows its own, and switching
/// back shows the first one's again. The Change carrier sheet starts one afresh for each carrier picked.
/// `given` is the postcodes given before, from which the last one that fits is suggested, the carrier's own first.
struct CarrierPostcodes {
    /// What each carrier's field holds; nothing until a postcode is typed, accepted or filled in it.
    private var values: [CarrierID: String] = [:]
    /// What each carrier's field was filled with from the postcodes given before.
    private var fills: [CarrierID: PostcodeFill] = [:]
    /// The country chosen beside each carrier's field.
    private var countries: [CarrierID: String] = [:]
    /// The country of the postcode each carrier's field was filled with, where the field reads it.
    private var filledCountries: [CarrierID: String] = [:]

    init() {}

    /// The parcel's own postcode in its carrier's field, which nothing given before replaces.
    init(parcel: Parcel) {
        if let postcode = parcel.dpdPostcode?.nonEmpty { values[parcel.carrier] = postcode }
    }

    /// What `carrier`'s field holds. Writing what it already shows changes nothing, so a field never given
    /// a postcode, written back as it is shown, can still be filled when it is prepared.
    subscript(carrier: CarrierID) -> String {
        get { values[carrier] ?? "" }
        set { if newValue != self[carrier] { values[carrier] = newValue } }
    }

    /// What the carrier's field shows: the postcode the pasted link holds (`linked`) until the reader types or accepts one
    /// in it, ahead of one given before that a required field started from; otherwise its own.
    func shown(_ carrier: CarrierID, linked: String?, requirement: CarrierRequirement?) -> String {
        guard let linked, values[carrier] == nil || (requirement?.isOptional == false && holdsFill(carrier)) else {
            return self[carrier]
        }
        return linked
    }

    /// The reader's text in the carrier's field, which was `shown` before: writing that back changes nothing. Typed over
    /// a link's postcode, it is the reader's own, even the one the field had started from.
    mutating func type(_ value: String, for carrier: CarrierID, shown: String) {
        guard value != shown else { return }
        if shown != self[carrier] { fills[carrier] = nil }
        values[carrier] = value
    }

    /// The carrier's field as it is shown: a required postcode starts from the last one given that fits, with its
    /// country, unless the field already holds one from earlier in the sheet; an optional one is only offered.
    /// `requirement` is the field before a country shapes it.
    mutating func prepare(_ carrier: CarrierID, requirement: CarrierRequirement?, among given: [GivenPostcode],
                          settings: DeliveryPostcode? = nil, catalog: CarrierCatalog = .shared) {
        fills[carrier]?.prepare()
        guard let requirement, !requirement.isOptional, values[carrier] == nil,
              let suggestion = suggestion(carrier, requirement: requirement, among: given, settings: settings, catalog: catalog)
        else { return }
        use(suggestion.postcode, for: carrier)
        filledCountries[carrier] = suggestion.country
    }

    /// The postcode offered for an optional field while it is empty, with the country it was given from when the field
    /// reads it: nothing just after a postcode was forgotten in it.
    func offering(_ carrier: CarrierID, requirement: CarrierRequirement, among given: [GivenPostcode],
                  settings: DeliveryPostcode? = nil, catalog: CarrierCatalog = .shared) -> GivenPostcode? {
        guard requirement.isOptional, self[carrier].isEmpty else { return nil }
        return (fills[carrier] ?? PostcodeFill())
            .offering(suggestion(carrier, requirement: requirement, among: given, settings: settings, catalog: catalog))
    }

    /// The postcode that fits the field, from the country chosen beside it once one is: the account's from Settings
    /// (`settings`, signed in only) where it fits, otherwise one given before.
    private func suggestion(_ carrier: CarrierID, requirement: CarrierRequirement, among given: [GivenPostcode],
                            settings: DeliveryPostcode?, catalog: CarrierCatalog) -> GivenPostcode? {
        let chosen = countries[carrier].flatMap { catalog.postcodeCountries(for: carrier, requirement: requirement).contains($0) ? $0 : nil }
        return catalog.rememberedPostcode(for: carrier, requirement: requirement, among: given, chosen: chosen, settings: settings)
    }

    /// Fills the carrier's field with a postcode given before; the country it was given from, when the field reads
    /// it, is chosen beside it, as the reader took it.
    mutating func use(_ postcode: String, for carrier: CarrierID, country: String? = nil) {
        values[carrier] = fills[carrier, default: PostcodeFill()].fill(postcode)
        if let country { countries[carrier] = country }
    }

    /// The carrier's field still holds the postcode it was filled with.
    func holdsFill(_ carrier: CarrierID) -> Bool { fills[carrier]?.holds(self[carrier]) == true }

    /// Empties the carrier's field and returns the postcode it was filled with, to forget. Every other field
    /// holding it, typed or filled, its capitals and spaces aside as this iPhone forgets it, empties too and
    /// fills again from what is left when its carrier comes up.
    mutating func forget(_ carrier: CarrierID) -> String? {
        let field = self[carrier]
        guard let postcode = fills[carrier]?.forget(field) else { return nil }
        values[carrier] = nil
        let forgotten = PostcodeMemory.bare(postcode)
        for (other, value) in values where PostcodeMemory.bare(value) == forgotten {
            values[other] = nil
            fills[other] = nil
        }
        return postcode
    }

    /// The country beside the carrier's field: the one chosen for it while the field takes it, otherwise the one the
    /// postcode it was filled with was given from while it holds it, otherwise where the field starts (see
    /// `CarrierCatalog.initialPostcodeCountry`). `shown` is what the field shows where that is the pasted link's.
    func country(_ carrier: CarrierID, requirement: CarrierRequirement, shown: String? = nil, parcel: Parcel? = nil,
                 region: String? = CarrierCatalog.deviceCountry(), catalog: CarrierCatalog = .shared) -> String? {
        let takes = catalog.postcodeCountries(for: carrier, requirement: requirement)
        if let chosen = countries[carrier], takes.contains(chosen) { return chosen }
        if holdsFill(carrier), shown ?? self[carrier] == self[carrier],
           let filled = filledCountries[carrier], takes.contains(filled) { return filled }
        return catalog.initialPostcodeCountry(for: carrier, requirement: requirement, parcel: parcel, region: region)
    }

    /// Chooses the country beside the carrier's field; the other carriers' stay as they are.
    mutating func choose(_ country: String, for carrier: CarrierID) { countries[carrier] = country }
}

/// The carrier the carrier check suggests for a number nobody knew, which cannot be asked without one field: one that
/// serves the reader's country and takes the delivery postcode and nothing else for this number (Mondial Relay's 8-digit
/// numbers), otherwise one that shows it only with the last 4 digits of a phone (J&T China's JT numbers): the check's, or
/// when it names none (not asked, or failed) the one of the number's candidates that does; otherwise the candidate that
/// shows it only with the house number of the delivery address (trans-o-flex's barcodes). The add sheet shows that
/// field, optional, and the parcel goes to the carrier only with a value the field takes, as if it had been picked and
/// its field filled; otherwise the parcel is added as it would be without. Mirrors `suggested` and `lookupInput` in
/// `src/peek/lookup/machine.ts`.
struct SuggestedCarrier: Equatable {
    /// The carrier, and the postcode and its country, the phone's digits or the delivery address sent with the parcel.
    struct Added: Equatable {
        var carrier: CarrierID
        var postcode: String?
        var country: String?
        var phoneDigits: String?
        var deliveryAddress: DeliveryAddress?
    }

    let carrier: CarrierID
    /// The carrier's one field for the number, optional, before a country shapes a postcode's.
    let requirement: CarrierRequirement
    /// The check's answer named the carrier; otherwise the number's shape did, without the server.
    let found: Bool

    /// Only while the carrier is left automatic (`picked` nil) for a number whose shape names none (`shape`) among its
    /// `candidates`, once the check has settled without a carrier: nobody knew the number, nothing could be asked, or
    /// the check failed. `number`, `spelling`, `country` and `applies` are as `CarrierRecognition.status` takes them.
    init?(picked: CarrierID?, shape: CarrierID, candidates: [CarrierID] = [], recognition: CarrierRecognition, number: String,
          spelling: String? = nil, country: String? = nil, applies: Bool, catalog: CarrierCatalog = .shared) {
        guard picked == nil, shape == .unknown,
              Self.nobodyKnew(recognition, number: number, spelling: spelling, country: country, applies: applies) else { return nil }
        if let suggested = Self.postcodeCarrier(recognition, number: number) {
            guard var field = catalog.requirements(for: suggested, trackingNumber: number)
                .first(where: { $0.field == .dpdPostcode }) else { return nil }
            field.optional = true
            carrier = suggested
            requirement = field
            found = true
        } else if let suggested = Self.phoneDigitsCarrier(recognition, number: number, candidates: candidates, catalog: catalog) {
            carrier = suggested.carrier
            requirement = suggested.requirement
            found = suggested.carrier == Self.suggestedCarrier(recognition, number: number, field: .phoneDigits)
        } else if let suggested = catalog.houseNumberCandidate(candidates, trackingNumber: number) {
            carrier = suggested.carrier
            requirement = suggested.requirement
            found = false
        } else {
            return nil
        }
    }

    /// For a carrier picked by hand that issues no number like this one (`refused`), the carrier the settled check
    /// suggests instead, which may have it with the delivery postcode: an 8-digit Mondial Relay number filed under
    /// InPost. Picked, it shows its own field.
    static func instead(of picked: CarrierID?, refused: Bool, recognition: CarrierRecognition, number: String,
                        spelling: String? = nil, country: String? = nil, applies: Bool) -> CarrierID? {
        guard let picked, refused,
              nobodyKnew(recognition, number: number, spelling: spelling, country: country, applies: applies),
              let suggested = postcodeCarrier(recognition, number: number), suggested != picked else { return nil }
        return suggested
    }

    /// The check has settled without a carrier: nobody knew the number, nothing could be asked, or the check failed.
    private static func nobodyKnew(_ recognition: CarrierRecognition, number: String, spelling: String?, country: String?,
                                   applies: Bool) -> Bool {
        switch recognition.status(for: number, spelling: spelling, country: country, applies: applies) {
        case .unasked, .notFound, .failed: true
        case .idle, .asking, .recognized, .several: false
        }
    }

    /// The carrier the check's answer for the number says may have it with the delivery postcode.
    private static func postcodeCarrier(_ recognition: CarrierRecognition, number: String) -> CarrierID? {
        suggestedCarrier(recognition, number: number, field: .dpdPostcode)
    }

    /// The carrier the check's answer for the number says may have it with this field.
    private static func suggestedCarrier(_ recognition: CarrierRecognition, number: String,
                                         field: CarrierDetectionInputSuggestedField) -> CarrierID? {
        guard let answer = recognition.answer, answer.trackingNumber == number,
              let suggested = answer.inputSuggested, suggested.field == field else { return nil }
        return suggested.carrier
    }

    /// The carrier that shows the number only with the last 4 digits of a phone, with its field for the number, optional:
    /// the one the check's answer names, otherwise the one of the number's candidates that does, as when the check was
    /// not asked or failed. One without that field in this iPhone's catalog is passed over.
    private static func phoneDigitsCarrier(_ recognition: CarrierRecognition, number: String, candidates: [CarrierID],
                                           catalog: CarrierCatalog) -> (carrier: CarrierID, requirement: CarrierRequirement)? {
        let carriers = [suggestedCarrier(recognition, number: number, field: .phoneDigits),
                        catalog.phoneDigitsCandidate(candidates, trackingNumber: number)].compactMap { $0 }
        for carrier in carriers {
            guard var field = catalog.requirements(for: carrier, trackingNumber: number)
                .first(where: { $0.field == .phoneDigits }) else { continue }
            field.optional = true
            return (carrier, field)
        }
        return nil
    }

    /// What the parcel is added with: this carrier with its field's value, once the field takes what was typed (the
    /// postcode as the field takes it from `country`, and that country as it is sent; the phone's digits; or the house
    /// number); otherwise `otherwise` alone.
    func added(postcode typed: String = "", country: String? = nil, phoneDigits: String = "", houseNumber: String = "",
               otherwise: CarrierID, catalog: CarrierCatalog = .shared) -> Added {
        switch requirement.field {
        case .dpdPostcode:
            let field = catalog.postcodeRequirement(requirement, for: carrier, country: country)
            guard field.accepts(typed) else { return Added(carrier: otherwise) }
            let postcode = field.normalizedValue(typed)
            return Added(carrier: carrier, postcode: postcode,
                         country: catalog.sentPostcodeCountry(country, postcode: postcode, for: carrier))
        case .phoneDigits:
            guard requirement.accepts(phoneDigits) else { return Added(carrier: otherwise) }
            return Added(carrier: carrier, phoneDigits: requirement.normalizedValue(phoneDigits))
        case .houseNumber:
            guard requirement.accepts(houseNumber) else { return Added(carrier: otherwise) }
            return Added(carrier: carrier, deliveryAddress: DeliveryAddress(houseNumber: requirement.normalizedValue(houseNumber)))
        case .trackingURL:
            return Added(carrier: otherwise)
        }
    }
}

extension CarrierRequirement {
    /// `isSatisfied(by:)` for the tracking link's field: a link that is typed must be a secure web address.
    func isSatisfied(byLink rawValue: String) -> Bool {
        let value = normalizedValue(rawValue)
        if isOptional, value.isEmpty { return true }
        guard accepts(value), let url = URL(string: value) else { return false }
        return url.scheme == "https" && url.host != nil
    }
}

extension CreatePackageRequestCarrierFrom {
    /// Who named the carrier a parcel is added with (`added`), kept only to count how often Peek does, as the web's Add
    /// (src/components/AddParcelSheet.tsx): the check of the carriers (`recognized`), the number's shape (`format`) or the
    /// reader (`reader`); `none` for a parcel added without a carrier. A carrier the check found that the reader then
    /// picked (`picked`) is the check's, a suggested carrier is the check's when its answer named it (`suggestion`), and an
    /// Amazon number is the check's once it confirmed Amazon Shipping (`amazon`, `shippingConfirmed`).
    static func naming(_ added: CarrierID, picked: CarrierID?, suggestion: SuggestedCarrier?,
                       status: CarrierRecognition.Status, amazon: Bool, shippingConfirmed: Bool) -> CreatePackageRequestCarrierFrom {
        if added == .unknown { return CreatePackageRequestCarrierFrom.none }
        if amazon { return shippingConfirmed ? .recognized : .format }
        if let suggestion, suggestion.carrier == added { return suggestion.found ? .recognized : .format }
        let found: CarrierID? = if case .recognized(let carrier) = status { carrier } else { nil }
        guard let picked else { return found == nil ? .format : .recognized }
        return found == picked ? .recognized : .reader
    }
}

/// The country a delivery postcode is from, beside its field: its flag and code, opening on the countries the
/// field takes, the carrier's own first.
struct PostcodeCountryMenu: View, Equatable {
    let carrier: CarrierID
    let requirement: CarrierRequirement
    let country: String
    /// Inside the label, so that all of it opens the menu.
    var inset = EdgeInsets()
    let choose: (String) -> Void

    @EnvironmentObject private var localizer: Localizer

    /// The same carrier, field and country make the same menu, whatever `choose`. Used with `.equatable()`, the menu is
    /// left as it is when its screen redraws, as when a check of the parcel comes back: built again, an open menu would
    /// scroll back to its top under the reader's finger.
    static func == (lhs: Self, rhs: Self) -> Bool {
        lhs.carrier == rhs.carrier && lhs.requirement == rhs.requirement && lhs.country == rhs.country && lhs.inset == rhs.inset
    }

    var body: some View {
        let choices = CarrierCatalog.shared.postcodeCountryChoices(for: carrier, requirement: requirement, language: localizer.language)
        let label = localizer.text("add.requirement.postcodeCountry")
        let selection = Binding(get: { country }, set: choose)
        Menu {
            // Two lists, so that a line sets the carrier's own countries apart from the others.
            if !choices.own.isEmpty {
                Picker(label, selection: selection) { options(choices.own) }
            }
            if !choices.others.isEmpty {
                Picker(label, selection: selection) { options(choices.others) }
            }
        } label: {
            HStack(spacing: 4) {
                Text(TrackingLocation.flag(country))
                Text(country).fontWeight(.medium)
                Image(systemName: "chevron.up.chevron.down")
                    .font(.caption2.weight(.semibold))
                    .foregroundStyle(Brand.secondaryText)
            }
            .foregroundStyle(Brand.ink)
            .padding(inset)
            .contentShape(Rectangle())
        }
        .tint(Brand.ink)
        #if os(macOS)
        .menuStyle(.button)
        .buttonStyle(.plain)
        .menuIndicator(.hidden)
        #endif
        .accessibilityLabel(localizer.text("add.requirement.postcodeCountry"))
        .accessibilityValue(TrackingLocation.countryName(country, language: localizer.language))
    }

    private func options(_ countries: [String]) -> some View {
        ForEach(countries, id: \.self) { code in
            Text(TrackingLocation.flag(code) + " " + TrackingLocation.countryName(code, language: localizer.language)).tag(code)
        }
    }
}

/// The country the carriers are asked for, beside the words of the Add sheet's carrier line that name it: its flag,
/// opening on the device's country, then every other by name. Picking one asks again, for this number only.
struct LookupCountryMenu: View, Equatable {
    let country: String
    /// The device's country, first in the list.
    let home: String?
    let choose: (String) -> Void

    @EnvironmentObject private var localizer: Localizer

    /// The same country and home make the same menu, whatever `choose`. Used with `.equatable()`, the menu is left as it
    /// is when the sheet redraws, as when the carriers' answer comes in: built again, an open menu would scroll back to
    /// its top under the reader's finger.
    static func == (lhs: Self, rhs: Self) -> Bool {
        lhs.country == rhs.country && lhs.home == rhs.home
    }

    var body: some View {
        let label = localizer.text("add.lookupCountry")
        let selection = Binding(get: { country }, set: choose)
        Menu {
            // Two lists, so that a line sets the device's country apart from the others.
            if let home {
                Picker(label, selection: selection) { option(home) }
            }
            Picker(label, selection: selection) {
                ForEach(CarrierCatalog.countriesByName(in: localizer.language).filter { $0 != home }, id: \.self) { option($0) }
            }
        } label: {
            // A larger target than the flag, centred on the place kept for it.
            Self.label(country)
                .padding(.horizontal, 6)
                .padding(.vertical, 8)
                .contentShape(Rectangle())
        }
        .tint(Brand.secondaryText)
        #if os(macOS)
        .menuStyle(.button)
        .buttonStyle(.plain)
        .menuIndicator(.hidden)
        #endif
        .accessibilityLabel(localizer.text("add.lookupCountry"))
        .accessibilityValue(TrackingLocation.countryName(country, language: localizer.language))
    }

    /// The country's flag and the sign that it opens a list, as small and quiet as the words beside it.
    static func label(_ country: String) -> some View {
        HStack(spacing: 2) {
            Text(TrackingLocation.flag(country))
            Image(systemName: "chevron.up.chevron.down")
                .font(.caption2.weight(.semibold))
        }
        .font(.caption)
        .foregroundStyle(Brand.secondaryText)
    }

    private func option(_ code: String) -> some View {
        Text(TrackingLocation.flag(code) + " " + TrackingLocation.countryName(code, language: localizer.language)).tag(code)
    }
}

/// Where the carrier line keeps room for the country's menu, which is drawn over the line rather than inside its button.
private struct LookupCountryPlace: PreferenceKey {
    static var defaultValue: Anchor<CGRect>? { nil }

    static func reduce(value: inout Anchor<CGRect>?, nextValue: () -> Anchor<CGRect>?) {
        value = value ?? nextValue()
    }
}

/// Applied outside the card's swipe clipping so the little parcels can leave its edge.
struct ParcelArrivalCelebration: ViewModifier {
    let active: Bool
    var stubInset: CGFloat = 30
    let onFinished: () -> Void
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var progress = 0.0

    func body(content: Content) -> some View {
        content
            .overlay {
                if active {
                    ParcelAddedBurst(stubInset: stubInset, onFinished: onFinished)
                }
            }
            .modifier(ParcelArrivalEffect(progress: progress, reduced: reduceMotion))
            .onChange(of: active, initial: true) { _, active in
                if active {
                    withAnimation(.linear(duration: reduceMotion ? 0.75 : 0.48)) { progress = 1 }
                } else {
                    var transaction = Transaction(animation: nil)
                    transaction.disablesAnimations = true
                    withTransaction(transaction) { progress = 0 }
                }
            }
            .onDisappear { if active { onFinished() } }
    }
}

private struct ParcelArrivalEffect: ViewModifier, Animatable {
    var progress: Double
    let reduced: Bool
    var animatableData: Double {
        get { progress }
        set { progress = newValue }
    }

    func body(content: Content) -> some View {
        let wobble = sin(progress * .pi * 6) * (1 - progress)
        let pulse = sin(progress * .pi)
        content
            .offset(x: reduced ? 0 : wobble * 3)
            .rotationEffect(.degrees(reduced ? 0 : wobble * 1.1))
            .scaleEffect(reduced ? 1 : 1 + pulse * 0.012)
            .brightness(reduced ? pulse * 0.08 : 0)
    }
}

/// Small Pips fly, unevenly, from the new card's stamp; they follow its position while scrolling.
struct ParcelAddedBurst: View {
    let stubInset: CGFloat
    let onFinished: () -> Void
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var started = Date()

    // Horizontal spread, upward impulse, rotation, size, launch delay.
    private static let parcels: [(Double, Double, Double, Double, Double)] = [
        (-1, 90, -80, 19, 0.02), (-0.7, 145, 65, 24, 0),
        (-0.35, 115, -100, 21, 0.05), (0, 155, 85, 25, 0.03),
        (0.35, 120, -55, 20, 0.06), (0.6, 95, 100, 22, 0.01),
    ]

    var body: some View {
        GeometryReader { geometry in
            if !reduceMotion {
                TimelineView(.animation) { timeline in
                    let elapsed = max(0, timeline.date.timeIntervalSince(started))
                    let origin = CGPoint(x: geometry.size.width - stubInset, y: geometry.size.height / 2)
                    let spread = min(geometry.size.width * 0.25, 80)
                    ForEach(Self.parcels.indices, id: \.self) { index in
                        particle(index, elapsed: elapsed, origin: origin, spread: spread)
                    }
                }
            }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
        .task {
            do { try await Task.sleep(for: .seconds(reduceMotion ? 0.75 : 0.95)) }
            catch { return }
            onFinished()
        }
        .onChange(of: reduceMotion) { _, _ in onFinished() }
    }

    private func particle(_ index: Int, elapsed: TimeInterval, origin: CGPoint, spread: CGFloat) -> some View {
        let parcel = Self.parcels[index]
        let progress = max(0, min(1, (elapsed - parcel.4) / 0.8))
        let rotation = parcel.2 * progress + sin(progress * .pi * 2) * 8
        let scale = min(1, progress / 0.12) * (1 - progress * 0.25)
        let opacity = min(1, progress / 0.05) * min(1, (1 - progress) / 0.3)
        let x = origin.x + CGFloat(parcel.0 * (1 - pow(1 - progress, 2))) * spread
        let y = origin.y + CGFloat(-parcel.1 * progress + 120 * progress * progress)
        return SmallPip().frame(width: CGFloat(parcel.3) * 1.25)
            .rotationEffect(.degrees(rotation)).scaleEffect(scale).opacity(opacity)
            .position(x: x, y: y)
    }
}

/// Whether this device scans a label's barcode. The Mac has no scanner.
enum LabelScanner {
    @MainActor static var isAvailable: Bool {
        #if os(iOS)
        DataScannerViewController.isSupported && DataScannerViewController.isAvailable
        #else
        false
        #endif
    }
}

#if os(iOS)
struct TrackingScannerView: View {
    let onScan: (String) -> Void
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            TrackingDataScanner(onScan: onScan)
                .ignoresSafeArea(edges: .bottom)
                .navigationTitle(localizer.text("add.scanTitle"))
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button(localizer.text("common.cancel")) { dismiss() }
                    }
                }
        }
        .accessibilityAction(.escape) { dismiss() }
    }
}

private struct TrackingDataScanner: UIViewControllerRepresentable {
    let onScan: (String) -> Void

    func makeCoordinator() -> Coordinator { Coordinator(onScan: onScan) }

    func makeUIViewController(context: Context) -> DataScannerViewController {
        let scanner = DataScannerViewController(
            recognizedDataTypes: [.barcode()],
            qualityLevel: .balanced,
            recognizesMultipleItems: false,
            isHighFrameRateTrackingEnabled: true,
            isPinchToZoomEnabled: true,
            isGuidanceEnabled: true,
            isHighlightingEnabled: true
        )
        scanner.delegate = context.coordinator
        Task { @MainActor in try? scanner.startScanning() }
        return scanner
    }

    func updateUIViewController(_ uiViewController: DataScannerViewController, context: Context) {}

    static func dismantleUIViewController(
        _ uiViewController: DataScannerViewController,
        coordinator: Coordinator
    ) {
        uiViewController.stopScanning()
    }

    @MainActor
    final class Coordinator: NSObject, DataScannerViewControllerDelegate {
        private let onScan: (String) -> Void
        private var delivered = false

        init(onScan: @escaping (String) -> Void) { self.onScan = onScan }

        func dataScanner(
            _ dataScanner: DataScannerViewController,
            didAdd addedItems: [RecognizedItem],
            allItems: [RecognizedItem]
        ) {
            guard !delivered else { return }
            for item in addedItems {
                guard case .barcode(let barcode) = item,
                      let value = barcode.payloadStringValue?.trimmingCharacters(
                        in: .whitespacesAndNewlines
                      ), !value.isEmpty else { continue }
                delivered = true
                onScan(value)
                return
            }
        }
    }
}
#endif

private extension View {
    /// The choices alone, under their section's title, as iOS shows an inline picker. A Mac would title them again.
    @ViewBuilder func choicesOnly() -> some View {
        #if os(macOS)
        labelsHidden()
        #else
        self
        #endif
    }
}

struct ParcelFilterView: View {
    @Binding var status: ParcelStatusFilter
    @Binding var carrier: CarrierID?
    @Binding var sort: ParcelSort
    let carriers: [CarrierID]
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dismiss) private var dismiss
    @ObservedObject private var catalog = CarrierCatalog.shared

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Picker(localizer.text("view.status"), selection: $status) {
                        ForEach(ParcelStatusFilter.allCases) { value in
                            Text(localizer.text(value.localizationKey)).tag(value)
                        }
                    }
                    .pickerStyle(.inline)
                    .choicesOnly()
                } header: { Text(localizer.text("view.status")).foregroundStyle(Brand.secondaryText) }
                Section {
                    Picker(localizer.text("view.carrier"), selection: $carrier) {
                        Text(localizer.text("view.allCarriers")).tag(Optional<CarrierID>.none)
                        ForEach(carriers) { value in
                            Text(catalog.info(for: value, language: localizer.language).displayName).tag(Optional(value))
                        }
                    }
                } header: { Text(localizer.text("view.carrier")).foregroundStyle(Brand.secondaryText) }
                Section {
                    Picker(localizer.text("view.sort"), selection: $sort) {
                        ForEach(ParcelSort.allCases) { value in
                            Text(localizer.text(value.localizationKey)).tag(value)
                        }
                    }
                    .pickerStyle(.inline)
                    .choicesOnly()
                } header: { Text(localizer.text("view.sort")).foregroundStyle(Brand.secondaryText) }
                Section {
                    Button(localizer.text("view.clear"), role: .destructive) {
                        status = .all
                        carrier = nil
                        sort = .standard
                    }
                }
            }
            .navigationTitle(localizer.text("view.sortFilter"))
            .navigationBarTitleDisplayMode(.inline)
            #if os(macOS)
            // Sections as iOS draws them, rather than a label beside each picker, on the app's paper rather than the
            // popover's glass; a popover closes on a click outside it.
            .formStyle(.grouped)
            .presentationBackground(Brand.sheet)
            #else
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button(localizer.text("native.done")) { dismiss() }.fontWeight(.semibold)
                }
            }
            #endif
        }
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible)
    }
}

extension AccessibilityNotification.Announcement {
    /// Words VoiceOver reads once it has finished what it is saying, rather than over it.
    static func queued(_ text: String) -> Self {
        var words = AttributedString(text)
        words.accessibilitySpeechAnnouncementPriority = .low
        return Self(words)
    }
}

extension View {
    /// VoiceOver says `message` as it shows, such as how a save ended, once it has finished what it is saying.
    func saysAloud(_ message: String?) -> some View {
        onChange(of: message) { _, message in
            if let message { AccessibilityNotification.Announcement.queued(message).post() }
        }
    }
}

/// One of Add's other ways under its button (`add.ways.*`): a page of Settings that adds parcels by itself. Its raw value
/// is the `reason` its press is counted with (`add-ways-open`).
enum AddWay: String, CaseIterable, Identifiable {
    /// Import from shops.
    case shops
    /// Add parcels by email.
    case emails
    /// Assistants, ChatGPT among them.
    case chatgpt

    var id: String { rawValue }

    var titleKey: String { "add.ways.\(rawValue)" }

    var symbol: String {
        switch self {
        case .shops: "storefront"
        case .emails: "envelope"
        case .chatgpt: "bubble.left"
        }
    }

    /// Add parcels by email and Assistants are an account's: a guest signs in first.
    var needsAccount: Bool { self != .shops }
}

/// Add's other ways (docs/ARCHITECTURE.md): under Add's button, "or let Peek add them" and a chip for each way the server
/// offers, on the terms of its row in Settings. Shops where Import from shops is offered to the account or the guest;
/// Emails and ChatGPT for an account from Add's first frame, as Settings' rows show, until the server answers 404 for it
/// (`answered`), and for a guest who can sign in, whose press opens sign-in first. A press closes Add and asks Settings
/// for the page (`ask`), which Settings opens as it shows (`take`): in its sheet on the iPhone and iPad, as its window's
/// tab on the Mac.
@MainActor
final class AddWays: ObservableObject {
    static let shared = AddWays()

    /// A page asked for, and when.
    struct Ask: Equatable {
        let way: AddWay
        var at = Date()
    }

    /// What a press does: the page, or sign-in first. Its raw value is the `spot` it is counted with.
    enum Press: String {
        case page
        case signIn = "sign-in"
    }

    /// The page a chip asked for, until Settings takes it.
    @Published private(set) var asked: Ask?
    /// The accounts the server answered 404 for since the app started, by way: Settings' row goes for them, and the chip.
    @Published private(set) var closed: [AddWay: Set<UUID>] = [:]

    /// The chips shown, in their order: Shops where `shops`, as Settings shows Import from shops; Emails and ChatGPT for
    /// `account`, the account Settings shows its account pages to, unless the server closed them for it, or else for
    /// `guest`, a guest who can sign in.
    func shown(shops: Bool, account: UUID?, guest: Bool) -> [AddWay] {
        AddWay.allCases.filter { way in
            switch way {
            case .shops: shops
            case .emails, .chatgpt: account.map { !(closed[way]?.contains($0) ?? false) } ?? guest
            }
        }
    }

    /// The chips Add, or the first screen, shows to the reader `store` and `session` have: Shops where Import from shops
    /// offers a shop to them, Emails and ChatGPT for the account Settings shows its account pages to, or for a guest
    /// who can sign in.
    func shown(store: ParcelStore, session: SessionStore, shopImport: ShopImportStore) -> [AddWay] {
        shown(
            shops: shopImport.offersShops(to: ShopImportStore.account(store.shopImportOwner)),
            account: store.offersAccountPages ? session.user?.id : nil,
            guest: store.isGuest && store.tracksWithoutAccount && session.configuration.authenticationConfigured
        )
    }

    /// Asks which shops the server lets the account, or a guest, import from, where Settings hasn't asked yet: Shops
    /// shows once it has answered.
    static func readShops(store: ParcelStore, shopImport: ShopImportStore) async {
        guard shopImport.offer(for: ShopImportStore.account(store.shopImportOwner)) == nil, let owner = store.shopImportOwner,
              let client = store.shopImportClient() else { return }
        await shopImport.read(owner, client: client)
    }

    /// What the server answered `account` as Settings read `way`'s page: a 404 (`offered` false) takes the chip away
    /// until an answer offers it again.
    func answered(_ way: AddWay, account: UUID, offered: Bool) {
        guard closed[way, default: []].contains(account) == offered else { return }
        if offered { closed[way]?.remove(account) } else { closed[way, default: []].insert(account) }
    }

    /// Asks Settings for `way`'s page.
    func ask(_ way: AddWay, now: Date = Date()) {
        asked = Ask(way: way, at: now)
    }

    /// The page asked for, once `offered` says Settings shows its row; until then none, and the ask waits.
    func waiting(_ offered: (AddWay) -> Bool) -> AddWay? {
        guard let way = asked?.way, offered(way) else { return nil }
        return way
    }

    /// The page asked for, which no other Settings opens then; nil where none was, or one over a minute ago.
    func take(now: Date = Date()) -> AddWay? {
        defer { asked = nil }
        guard let asked, now.timeIntervalSince(asked.at) < 60 else { return nil }
        return asked.way
    }

    /// Counts the row as Add shows `ways` (`add-ways-shown`), or the first screen (`welcome-ways-shown`): once each time
    /// it opens with it, which `already` keeps.
    static func counted(_ ways: [AddWay], already: inout Bool, name: String = "add-ways-shown", send: ((String) -> Void)? = nil) {
        guard !ways.isEmpty, !already else { return }
        already = true
        (send ?? { DeliveryAnalytics.shared.action($0) })(name)
    }

    /// What pressing `way` does: its page, or sign-in first for a guest where it needs an account. Counted
    /// (`add-ways-open`, or the first screen's `welcome-ways-open`) by what it did (`spot`) and by way (`reason`).
    static func press(_ way: AddWay, signedIn: Bool, name: String = "add-ways-open",
                      send: ((_ name: String, _ spot: String, _ reason: String) -> Void)? = nil) -> Press {
        let press: Press = way.needsAccount && !signedIn ? .signIn : .page
        (send ?? { DeliveryAnalytics.shared.action($0, spot: $1, reason: $2) })(name, press.rawValue, way.rawValue)
        return press
    }
}

/// "or let Peek add them", quiet and centred, over a row of small chips, each a symbol and a word. Where the symbols
/// leave no room the words go alone; a row too wide even then scrolls sideways under the button, or `stacks` its chips
/// where it scrolls with the form.
struct AddWaysRow: View {
    let ways: [AddWay]
    var stacks = false
    let onPress: (AddWay) -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        VStack(spacing: 8) {
            Text(localizer.text("add.ways.title"))
                .font(.footnote)
                .foregroundStyle(Brand.secondaryText)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
            ViewThatFits(in: .horizontal) {
                AddWayChips(ways: ways, onPress: onPress)
                AddWayChips(ways: ways, symbols: false, onPress: onPress)
                if stacks {
                    AddWayChips(ways: ways, symbols: false, stacked: true, onPress: onPress)
                } else {
                    ScrollView(.horizontal, showsIndicators: false) { AddWayChips(ways: ways, symbols: false, onPress: onPress) }
                }
            }
        }
        .frame(maxWidth: .infinity)
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("add.ways")
    }
}

/// Add's other ways as chips, side by side or `stacked`, each a word after its symbol or, without `symbols`, alone.
struct AddWayChips: View {
    let ways: [AddWay]
    var symbols = true
    var stacked = false
    let onPress: (AddWay) -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        let layout = stacked ? AnyLayout(VStackLayout(spacing: 8)) : AnyLayout(HStackLayout(spacing: 8))
        layout {
            ForEach(ways) { way in
                Button { onPress(way) } label: {
                    HStack(spacing: 5) {
                        if symbols {
                            Image(systemName: way.symbol)
                                .font(.footnote)
                                .accessibilityHidden(true)
                        }
                        Text(localizer.text(way.titleKey))
                            .font(.subheadline.weight(.medium))
                            .lineLimit(1)
                    }
                    .foregroundStyle(Brand.ink)
                    .padding(.horizontal, 12)
                    .frame(minHeight: 36)
                    .background(Brand.raised, in: Capsule())
                    .overlay(Capsule().strokeBorder(Brand.sheetLine(0.3)))
                    .contentShape(Capsule())
                }
                .buttonStyle(.plain)
                .fixedSize()
                .accessibilityIdentifier("add.ways.\(way.rawValue)")
            }
        }
    }
}

/// One of a carrier's fields in Add: its name, the field and the line under it, none where another field's line speaks
/// for both.
private struct RequirementField<FieldContent: View>: View {
    @EnvironmentObject private var localizer: Localizer
    let title: String
    let help: String?
    /// The line says what is wrong with what was typed.
    var warning = false
    var optional = false
    @ViewBuilder let field: () -> FieldContent

    var body: some View {
        VStack(alignment: .leading, spacing: 7) {
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(title)
                    .font(.subheadline.weight(.semibold))
                if optional {
                    Text(localizer.text("add.optional"))
                        .font(.caption)
                        .foregroundStyle(Brand.secondaryText)
                }
            }
            field()
                .background(Brand.raised, in: RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(Brand.sheetLine(0.3), lineWidth: 0.7))
            if let help {
                Text(help)
                    .font(.caption)
                    .foregroundStyle(warning ? ExperimentalPalette.ochre : Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
    }
}

/// The house number of the delivery address, for a carrier that shows a parcel only with it. One no address has says what
/// to type instead once its field was left. The ask is counted once as it shows. Its own view, so Add's fields don't nest
/// one level deeper.
private struct HouseNumberField: View {
    @EnvironmentObject private var localizer: Localizer
    let carrier: String
    let requirement: CarrierRequirement
    /// The postcode above is asked for with it, and the line under this one speaks for both.
    let together: Bool
    @Binding var houseNumber: String
    let focus: FocusState<AddParcelView.Field?>.Binding
    let submit: () -> Void
    @State private var left: String?

    var body: some View {
        let wrong = left == houseNumber && !requirement.isSatisfied(by: houseNumber) && houseNumber.nonEmpty != nil
        RequirementField(
            title: localizer.text("add.requirement.houseNumber"),
            help: wrong ? localizer.text("error.houseNumber")
                : localizer.text(together ? "add.requirement.addressHelp" : "add.requirement.houseNumberHelp", ["carrier": carrier]),
            warning: wrong,
            optional: requirement.isOptional
        ) {
            TextField(placeholder: requirement.placeholder ?? "", text: $houseNumber)
                .drawnField()
                .font(.body.monospacedDigit())
                .keyboardType(.numbersAndPunctuation)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .focused(focus, equals: .houseNumber)
                .submitLabel(.next)
                .onSubmit(submit)
                .accessibilityLabel(localizer.text("add.requirement.houseNumber"))
                .onChange(of: houseNumber) { _, value in
                    if let limit = requirement.maxLength, value.count > limit { houseNumber = String(value.prefix(limit)) }
                }
                .padding(14)
        }
        .onChange(of: focus.wrappedValue) { previous, _ in
            if previous == .houseNumber { left = houseNumber }
        }
        // The focus has moved on as it shows.
        .onChange(of: wrong) { _, wrong in
            if wrong { AccessibilityNotification.Announcement.queued(localizer.text("error.houseNumber")).post() }
        }
        .task { DeliveryAnalytics.shared.action("house-number-shown", spot: "add") }
    }
}

/// In place of Amazon's account note, for a number a parcel in Peek holds already: says so, and opens that parcel. Its
/// own view, so Add's notes don't nest one level deeper.
private struct ExistingParcelNote: View {
    @EnvironmentObject private var localizer: Localizer
    let number: String
    let open: () -> Void
    let shown: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(localizer.text("add.alreadyExists"))
                .font(.caption)
                .foregroundStyle(Brand.secondaryText)
                .fixedSize(horizontal: false, vertical: true)
            Button(localizer.text("add.openExisting"), action: open)
                .font(.subheadline)
                .accessibilityIdentifier("add.openExisting")
        }
        .task(id: number) { shown() }
    }
}
