import { amazonOrdersUrl, isAmazonTrackingNumber, requiresAmazonAccount } from '../lib/amazon';
import type { AddWay } from '../lib/addWays';
import { trackAction } from '../lib/analytics';
import { isDemoBuild } from '../lib/buildMode';
import { pasteAdvice, pasteClipboard } from '../lib/clipboard';
import { refusesNumber, userErrorMessage } from '../lib/userMessages';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FocusEvent, type FormEvent } from 'react';
import { createPortal, flushSync } from 'react-dom';
import {
  addressForm,
  carrierInfo,
  carrierRequirements,
  carrierTrackingHintKey,
  type FormField,
  formatTrackingNumber,
  houseNumberCandidate,
  isPickupCode,
  normalizeTrackingNumber,
  notTrackingNumber,
  phoneDigitsCandidate,
  requirementSatisfied,
  standInLink,
  tracksAutomatically,
  typedInputsKey,
  typedRequirementValue,
} from '../lib/carriers';
import { countryName } from 'universal-parcel-scraper/app';
import { deviceCountry, deviceRegion, lettersPostcode, postcodeExample, timeZoneRegion } from '../lib/postcodeExample';
import { countryOfPostcode, initialPostcodeCountry, postcodeCountries, postcodeFieldFor, sentPostcodeCountry } from '../lib/postcodeCountry';
import { linkedPostcode, rememberedPostcodeField, type GivenPostcode } from '../lib/postcodeMemory';
import { canAskCarrier, carrierCheck, carrierChoiceSections, carrierChoiceTags, carrierNameList, shapeCarrier } from '../lib/carrierPicker';
import {
  ParcelAlreadyExistsError,
  type CarrierFrom,
  type CarrierId,
  type NewParcelInput,
} from '../types';
import { useSheetDialog } from '../lib/modal';
import { useI18n } from '../i18n';
import { Icon } from './Icon';
import { CarrierTruck } from './CarrierMark';
import { CarrierPickerSheet } from './CarrierPickerSheet';
import { PostcodeCountry } from './PostcodeCountry';
import { RequirementHelp } from './RequirementHelp';
import { LookupCountrySentence } from './LookupCountry';
import { useTypingPause } from '../lib/typingPause';
import { FoundNumber } from '../peek/lookup/FoundNumber';
import { lookupCarrier } from '../lib/carrierDetection';
import { useNumberRefusal } from '../lib/numberRefusal';
import { isPicked, oneOfSeveral, readNumber, severalNumbers, textPastOffered, withChoice, type SeveralChoices } from '../lib/severalNumbers';
import { countHouseNumberGiven, useHouseNumberShown } from '../lib/houseNumberAsk';
import { useHouseNumberCheck } from '../lib/houseNumberCheck';
import type { ApiAuth } from '../lib/apiClient';
import type { ApiCarrierDetectionResponse, ApiParcelOrder, ApiShopWaitsResponse } from '../generated/apiContract';
import { ShopLinkNotice } from './shopLink/ShopLinkNotice';
import { ShopImportOffer } from './ShopImportOffer';
import { AddWays } from './AddWays';
import { SeveralNumbers, type SeveralStanding } from './SeveralNumbers';
import { useShopLinkReading } from './shopLink/useShopLinkReading';

/** Scroll only the sheet's field list, never the page under the fixed sheet. */
function reveal(list: HTMLElement | null, element: Element | null) {
  if (!list || !element || !list.contains(element)) return;
  const focusRing = 4;
  const visible = list.getBoundingClientRect();
  const target = element.getBoundingClientRect();
  if (target.bottom + focusRing > visible.bottom) list.scrollTop += target.bottom + focusRing - visible.bottom;
  else if (target.top - focusRing < visible.top) list.scrollTop -= visible.top - target.top + focusRing;
}

function revealFocusedField(list: HTMLElement | null) {
  reveal(list, document.activeElement);
}

function isTextField(element: unknown): element is HTMLInputElement | HTMLTextAreaElement {
  return element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement;
}

/** One number with all the reader gave for it: a parcel to add, but for its name and its order. */
type NumberGivenAlone = Omit<NewParcelInput, 'label' | 'orderId'>;

export function AddParcelSheet({
  onAdd,
  onClose: onDismissed,
  postcodes = [],
  initialLabel = '',
  initialTrackingInput = '',
  shareError,
  onOpenParcel,
  onAdded,
  apiAuth,
  usedCarriers = [],
  order,
  onKeepOrder,
  onWaitKept,
  pasteOnOpen = false,
  onWay,
  heldNumbers,
}: {
  onAdd: (input: NewParcelInput) => Promise<{ id: string } | void>;
  onClose: () => void;
  onOpenParcel?: (parcelId: string) => void;
  onAdded?: (parcelId: string) => void;
  /** The postcodes given for earlier parcels, newest first. */
  postcodes?: readonly GivenPostcode[];
  initialLabel?: string;
  initialTrackingInput?: string;
  /** Why something shared to the installed app did not come through, said where a failed paste is. */
  shareError?: string;
  apiAuth?: ApiAuth;
  /** The carriers of the latest parcels, offered first in the picker. */
  usedCarriers?: readonly CarrierId[];
  /** The order without a number this sheet adds the number of: the parcel takes its place, named as it is. */
  order?: ApiParcelOrder;
  /** Keeps an order with only a name, when no number is given: an account's alone (parcelOrdersApi.ts). */
  onKeepOrder?: (label: string) => Promise<void>;
  /** The shop hasn't shipped, and Peek waits for its parcels: the waits kept, and the orders their links gave. */
  onWaitKept?: (kept: ApiShopWaitsResponse) => void;
  /** Opened from the app icon's "Paste tracking number": the clipboard comes in at once, as Paste brings it. */
  pasteOnOpen?: boolean;
  /** Add's other ways, under its button: Emails or ChatGPT pressed closes Add and opens their page. Absent, none show. */
  onWay?: (way: Exclude<AddWay, 'shops'>) => void;
  /**
   * The reader's parcels by each of their numbers (`parcelNumbers`): a number only Amazon's account follows that one of
   * them holds, as Import from shops lists Amazon's own number beside a share link, opens it instead of Amazon's note.
   */
  heldNumbers?: ReadonlyMap<string, string>;
}) {
  const { locale, languageTag, t } = useI18n();
  const [label, setLabel] = useState(order?.label ?? initialLabel);
  const [trackingInputValue, setTrackingInputValue] = useState(initialTrackingInput);
  // The input as it stood when typing last paused, or right after a paste.
  const [settledTrackingInput, setSettledTrackingInput] = useState(initialTrackingInput);
  const [typedUrl, setTypedUrl] = useState('');
  const [phoneInput, setPhoneInput] = useState<{ number: string; carrier: CarrierId; digits: string }>();
  // Each carrier's house number is kept apart, as its postcode is.
  const [houseNumbers, setHouseNumbers] = useState<Partial<Record<string, string>>>({});
  // Each carrier's postcode is kept apart: one typed for a carrier never goes to another.
  const [carrierPostcodes, setCarrierPostcodes] = useState<Partial<Record<string, string>>>({});
  // And the country each is from, chosen beside it.
  const [postcodeCountryChoices, setPostcodeCountryChoices] = useState<Partial<Record<CarrierId, string>>>({});
  const [region] = useState(deviceCountry);
  const [dialling] = useState(deviceRegion);
  /**
   * The carrier picked by hand, for the number that stood there (`at`) and for what it becomes as it is corrected, never
   * for another of several; or the one a shop's link named, which goes for that link's number alone (`number`).
   */
  const [chosenCarrier, setChosenCarrier] = useState<{ carrier: CarrierId | 'auto'; number?: string; at?: string }>({ carrier: 'auto' });
  const [verifiedCarrier, setVerifiedCarrier] = useState<ApiCarrierDetectionResponse>();
  // Carrier recognition: a shape several carriers share is checked with them
  // once the number is settled (the field loses focus, a paste, a shared
  // number), never on each keystroke. It never holds the Add button: after
  // saving, the first sync asks the same carriers again.
  const [recognitionNumber, setRecognitionNumber] = useState(() =>
    normalizeTrackingNumber(readNumber(initialTrackingInput).trackingNumber));
  // Each answer and failure is for a number as asked from a country.
  const [recognition, setRecognition] = useState<{ country: string | null; answer: ApiCarrierDetectionResponse }>();
  const [recognitionFailure, setRecognitionFailure] = useState<{ number: string; country: string | null }>();
  // The carriers are asked as from the browser clock's country, else the server takes the IP's; the reader can
  // pick another for this number, and the parcel added from here keeps it. It is never saved as a setting.
  const [clockCountry] = useState(timeZoneRegion);
  const [pickedCountry, setPickedCountry] = useState<{ number: string; country: string }>();
  const [lookupAttempt, setLookupAttempt] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingParcelId, setExistingParcelId] = useState<string | null>(null);
  const [pasteError, setPasteError] = useState<string | null>(shareError ?? null);
  const trackingInput = useRef<HTMLTextAreaElement>(null);
  const pastingTrackingInput = useRef(false);
  const backdrop = useRef<HTMLDivElement>(null);
  const fields = useRef<HTMLDivElement>(null);
  const failure = useRef<HTMLParagraphElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const refocusing = useRef(false);
  const saved = useRef<string | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  // It stays open while it saves, as in the apps: what was refused is said in it.
  const [dialog, onClose] = useSheetDialog<HTMLDivElement>(true, () => {
    onDismissed();
    if (saved.current) onAdded?.(saved.current);
  }, trackingInput, saving);

  // Once, as the sheet opens: the browser may first ask to let Peek read the clipboard, and a refusal says so where a
  // failed paste does.
  const pasting = useRef(pasteOnOpen);
  useEffect(() => {
    if (!pasting.current) return;
    pasting.current = false;
    // A browser that can't read the clipboard leaves the reader to paste into the field.
    if (typeof navigator.clipboard?.readText === 'function') void pasteTrackingInput();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the sheet opens
  }, []);

  // Mobile keyboards resize the visual viewport without resizing the layout
  // viewport. Keep the full-screen form and its action inside the visible area.
  useEffect(() => {
    const viewport = window.visualViewport;
    const element = backdrop.current;
    if (!viewport || !element) return;
    const update = () => {
      // All read before anything is written: each of them read after a change lays the page out again.
      const { scale, height, offsetTop } = viewport;
      const keyboard = height < window.innerHeight - 100;
      // Leave native pinch zoom alone rather than shrinking the form with it.
      if (scale !== 1) return;
      element.style.setProperty('--add-viewport-height', `${height}px`);
      element.style.setProperty('--add-viewport-top', `${offsetTop}px`);
      // The keyboard covers the home indicator, so its safe-area padding goes.
      element.toggleAttribute('data-keyboard', keyboard);
      revealFocusedField(fields.current);
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, []);

  // Below a long list of numbers, what stopped Add would stand out of sight.
  useEffect(() => { if (error) reveal(fields.current, failure.current); }, [error]);

  // Add is off while it saves, which takes the focus from it: where the sheet stays open, the keyboard goes on from there.
  const wasSaving = useRef(false);
  useEffect(() => {
    const ended = wasSaving.current && !saving;
    wasSaving.current = saving;
    if (!ended || (document.activeElement && document.activeElement !== document.body)) return;
    (addButton.current?.disabled ? dialog.current : addButton.current)?.focus({ preventScroll: true });
  }, [saving, dialog]);

  // One line fits a number; grow for pasted links and shipping messages.
  useLayoutEffect(() => {
    const input = trackingInput.current;
    if (!input) return;
    input.style.height = '';
    input.style.height = `${input.scrollHeight + input.offsetHeight - input.clientHeight}px`;
  }, [trackingInputValue]);

  useTypingPause(trackingInputValue, setSettledTrackingInput);

  // A text that names several parcels offers them all, each to leave out; one left alone is added as if typed.
  const settledSeveral = useMemo(() => severalNumbers(settledTrackingInput, dialling).length > 0, [settledTrackingInput, dialling]);
  const several = useMemo(() => settledSeveral ? severalNumbers(trackingInputValue, dialling) : [], [settledSeveral, trackingInputValue, dialling]);
  const [severalChoices, setSeveralChoices] = useState<SeveralChoices>(new Map());
  /** Those a try has added already, or found followed. */
  const [tried, setTried] = useState<ReadonlyMap<string, SeveralStanding>>(new Map());
  /** Those refused, which a new try leaves for last. */
  const [refusedNumbers, setRefusedNumbers] = useState<ReadonlySet<string>>(new Set());
  /** The text whose picked numbers were all followed already. */
  const [heldText, setHeldText] = useState<string | null>(null);
  /** What the reader gave for one of them while it stood alone, as Add would have sent it. */
  const [givenAlone, setGivenAlone] = useState<ReadonlyMap<string, NumberGivenAlone>>(new Map());
  /** The order became one of them: what is added after it is a parcel of its own. */
  const orderTaken = useRef(false);
  // One added a moment ago is in the reader's parcels too by now.
  const standing = (number: string) => tried.get(number) ?? (heldNumbers?.has(number) ? 'held' : undefined);
  const pickedNumbers = several.filter((number) => isPicked(number, severalChoices) && !standing(number.normalized))
    .sort((a, b) => Number(refusedNumbers.has(a.normalized)) - Number(refusedNumbers.has(b.normalized)));
  const alone = pickedNumbers.length === 1 ? pickedNumbers[0] : undefined;
  const together = several.length > 0 && !alone;
  /** What the text names past those offered, once none of them is left to pick: the button goes on to it. */
  const pastNonePicked = together && !pickedNumbers.length ? textPastOffered(trackingInputValue, dialling) : '';
  const severalCounted = useRef(false);
  const severalShown = several.length > 0;
  useEffect(() => {
    if (!severalShown || severalCounted.current) return;
    severalCounted.current = true;
    trackAction('add-several-shown');
  }, [severalShown]);

  const parsedTracking: ReturnType<typeof readNumber> = alone?.match ?? readNumber(together ? '' : trackingInputValue);
  const trackingNumber = parsedTracking.trackingNumber;
  // Half-typed input is not a mistake: the notice and the carrier picker wait
  // for a pause or a paste, then stay put while editing continues.
  const settledTrackingNumber = alone?.match.trackingNumber ?? readNumber(settledTrackingInput).trackingNumber;
  // A shop's tracking-page link names its parcel through the shop's platform, or says it hasn't shipped yet.
  const shopLink = useShopLinkReading(settledTrackingInput, Boolean(settledTrackingNumber), apiAuth, (filled, carrier) => {
    const number = normalizeTrackingNumber(readNumber(filled).trackingNumber);
    setTrackingInputValue(filled);
    setSettledTrackingInput(filled);
    setRecognitionNumber(number);
    if (carrier) setChosenCarrier({ carrier, number });
  });
  const waitForShop = shopLink.canWait && !trackingNumber && !together;
  // With no number at all, an account keeps the order by its name until the shop sends one.
  const keepingOrder = Boolean(onKeepOrder) && !order && !trackingInputValue.trim();
  const trackingNotFound = Boolean(trackingInputValue.trim() && !together && !trackingNumber
    && settledTrackingInput.trim() && !settledTrackingNumber) && !shopLink.applies;
  const normalizedNumber = normalizeTrackingNumber(trackingNumber);
  const setSelectedCarrier = (carrier: CarrierId | 'auto') => setChosenCarrier({ carrier, at: normalizedNumber });
  const chosenFor = chosenCarrier.number ?? (alone ? chosenCarrier.at : undefined);
  const selectedCarrier = chosenFor && chosenFor !== normalizedNumber ? 'auto' : chosenCarrier.carrier;
  const amazonNumber = isAmazonTrackingNumber(normalizedNumber);
  // Amazon numbers must be verified before they can be added; a placeholder is asked about nowhere.
  const shouldLookup = Boolean(apiAuth) && amazonNumber && !notTrackingNumber(normalizedNumber, dialling);
  const lookingUp = shouldLookup && verifiedCarrier?.trackingNumber !== normalizedNumber;
  const currentVerification = verifiedCarrier?.trackingNumber === normalizedNumber ? verifiedCarrier : undefined;
  // The check keeps running when a carrier is picked by hand meanwhile: its
  // answer then only says when another carrier has the parcel.
  const recognizable = Boolean(apiAuth) && !amazonNumber && canAskCarrier(parsedTracking, normalizedNumber, dialling);
  const picked = pickedCountry?.number === normalizedNumber ? pickedCountry.country : undefined;
  const sentCountry = picked ?? clockCountry;
  const currentRecognition = recognizable && recognition?.answer.trackingNumber === normalizedNumber
    && recognition.country === sentCountry ? recognition.answer : undefined;
  // A number left alone of several was pasted with the others: its carriers are asked at once.
  const asked = alone ? normalizedNumber : recognitionNumber;
  const check = carrierCheck({
    applies: recognizable,
    settled: asked === normalizedNumber,
    answer: currentRecognition,
    failed: recognitionFailure?.number === normalizedNumber && recognitionFailure.country === sentCountry,
  });
  const recognizing = check.status === 'asking';
  // In automatic mode the answer selects the carrier; for a picked one it stays a hint.
  const recognizedCarrier = selectedCarrier === 'auto' && check.status === 'found' ? check.carrier : undefined;
  const shippingConfirmed = amazonNumber && currentVerification?.carrier === 'amazon-shipping'
    && ['available', 'expired'].includes(currentVerification.amazonShippingStatus ?? '');
  const accountRequired = amazonNumber ? !shippingConfirmed : requiresAmazonAccount(selectedCarrier);
  const detectedCarrier = shouldLookup && currentVerification ? currentVerification.carrier
    : recognizedCarrier ?? parsedTracking.carrier;
  const resolvedCarrier = amazonNumber ? shippingConfirmed ? 'amazon-shipping' : 'amazon-logistics'
    : selectedCarrier === 'auto' ? detectedCarrier : selectedCarrier;
  // Six digits are a pickup code unless a carrier picked by hand takes them as its number. The start of a
  // longer number is still being typed: its notice waits for a pause.
  const pickupCode = selectedCarrier === 'auto' && isPickupCode(normalizedNumber);
  const pickupNotice = pickupCode && normalizeTrackingNumber(settledTrackingNumber) === normalizedNumber;
  // A placeholder, such as the app's demo number, or a phone number is held back in the same way, whichever the
  // carrier: no carrier issues either. A demo build looks nothing up.
  const placeholder = !isDemoBuild && !pickupCode && notTrackingNumber(normalizedNumber, dialling);
  const placeholderNotice = placeholder && normalizeTrackingNumber(settledTrackingNumber) === normalizedNumber;
  const amazonUnavailable = amazonNumber && currentVerification?.amazonShippingStatus === 'unavailable';
  // The note for a number only an Amazon account follows: an Amazon number waits for Amazon's answer where it is
  // asked, and a placeholder or a check that couldn't answer says so instead, as on the front door.
  const accountNote = accountRequired && !(amazonNumber && (placeholder || lookingUp || amazonUnavailable));
  // Unless a parcel the reader has holds it already: Add opens that one instead.
  const existingId = accountNote ? heldNumbers?.get(normalizedNumber) ?? null : null;
  const accountAdvice = accountNote && !existingId;
  const existingCounted = useRef<string | null>(null);
  useEffect(() => {
    if (!existingId || existingCounted.current === normalizedNumber) return;
    existingCounted.current = normalizedNumber;
    trackAction('add-existing-shown');
  }, [existingId, normalizedNumber]);
  // An ID no carrier's rule recognises is added all the same: with automatic detection, the line says so once typing
  // pauses, and the picker stays one tap away.
  const unrecognizedNotice = selectedCarrier === 'auto' && parsedTracking.unrecognized === true
    && normalizeTrackingNumber(settledTrackingNumber) === normalizedNumber;
  const unrecognizedCounted = useRef<string | null>(null);
  useEffect(() => {
    if (!unrecognizedNotice || unrecognizedCounted.current === normalizedNumber) return;
    unrecognizedCounted.current = normalizedNumber;
    trackAction('add-unrecognized-shown');
  }, [unrecognizedNotice, normalizedNumber]);
  useEffect(() => {
    if (!shouldLookup || !apiAuth) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void lookupCarrier(normalizedNumber, apiAuth, controller.signal).then((result) => {
        if (!controller.signal.aborted) setVerifiedCarrier(result);
      }).catch(() => {
        if (!controller.signal.aborted) setVerifiedCarrier({ trackingNumber: normalizedNumber, carrier: amazonNumber ? 'amazon-logistics' : 'unknown', ...(amazonNumber ? { amazonShippingStatus: 'unavailable' as const } : {}) });
      });
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [shouldLookup, normalizedNumber, apiAuth, amazonNumber, lookupAttempt]);
  useEffect(() => {
    if (!recognizable || !apiAuth || saving || asked !== normalizedNumber) return;
    const controller = new AbortController();
    // A tap on Add also blurs the field; the short wait lets that save go
    // first instead of asking the carriers the first sync asks anyway.
    const timer = setTimeout(() => {
      setRecognition(undefined);
      setRecognitionFailure(undefined);
      // As typed: its dashes and spaces tell some carriers' numbers apart.
      void lookupCarrier(trackingNumber, apiAuth, controller.signal, sentCountry).then((answer) => {
        if (!controller.signal.aborted) setRecognition({ country: sentCountry, answer });
      }).catch(() => {
        // No answer keeps the number a suggestion; the first sync asks again.
        if (!controller.signal.aborted) {
          setRecognitionFailure({ number: normalizedNumber, country: sentCountry });
        }
      });
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [recognizable, asked, normalizedNumber, trackingNumber, sentCountry, apiAuth, saving]);
  const knownElsewhere = selectedCarrier !== 'auto' && check.status === 'found' && check.carrier !== selectedCarrier
    ? carrierInfo(check.carrier, locale) : null;
  const carrier = trackingNumber ? carrierInfo(resolvedCarrier, locale) : null;
  // A carrier no service knew the number for may still have it, and answers only with the delivery postcode
  // (Mondial Relay's 8-digit numbers): its postcode is asked for, optional, and the parcel goes to that carrier
  // only with it.
  const suggested = selectedCarrier === 'auto' && !amazonNumber && resolvedCarrier === 'unknown'
    && currentRecognition?.inputSuggested?.field === 'dpdPostcode' && ['none', 'unasked', 'failed'].includes(check.status)
    ? currentRecognition.inputSuggested.carrier : undefined;
  // In the same way, a number nobody knew whose shape one carrier shows only with the last 4 digits of a phone (J&T
  // China's JT numbers) gets that carrier's field, optional, and goes to it only with the digits: the carrier the
  // server suggests, or the one the shape points to when the server was not asked.
  const phoneSuggested = selectedCarrier === 'auto' && !amazonNumber && resolvedCarrier === 'unknown' && !suggested
    && ['none', 'unasked', 'failed'].includes(check.status)
    ? currentRecognition?.inputSuggested?.field === 'phoneDigits' ? currentRecognition.inputSuggested.carrier
      : phoneDigitsCandidate(parsedTracking.candidates, trackingNumber) : undefined;
  // And one whose shape one carrier shows only with the house number of the delivery address (trans-o-flex's barcodes).
  const houseSuggested = selectedCarrier === 'auto' && !amazonNumber && resolvedCarrier === 'unknown' && !suggested && !phoneSuggested
    && ['none', 'unasked', 'failed'].includes(check.status)
    ? houseNumberCandidate(parsedTracking.candidates, trackingNumber) : undefined;
  // The carrier the fields are for.
  const inputCarrier = suggested ?? phoneSuggested ?? houseSuggested ?? resolvedCarrier;
  const parsedCarrierTrackingUrl =
    parsedTracking.carrier === inputCarrier ? parsedTracking.trackingUrl : undefined;
  const inputsKey = typedInputsKey(inputCarrier, trackingNumber, parsedCarrierTrackingUrl);
  // The postcode and house number a carrier needs together go with the parcel in its own link; a pasted link that
  // carries both asks for nothing.
  const address = carrier && !suggested ? addressForm(inputCarrier, trackingNumber, parsedCarrierTrackingUrl,
    { postcode: carrierPostcodes[inputsKey], houseNumber: houseNumbers[inputsKey] }) : null;
  const chosenCountry = carrier ? postcodeCountryChoices[inputCarrier] : undefined;
  const carrierFields = !carrier ? [] : suggested
    ? carrierRequirements(suggested, trackingNumber).filter(({ field }) => field === 'dpdPostcode')
      .map((requirement) => ({ ...requirement, optional: true }))
    : address ? address.given ? [] : address.requirements : carrierRequirements(inputCarrier, trackingNumber, parsedCarrierTrackingUrl);
  const postcodeField = carrierFields.find(({ field }) => field === 'dpdPostcode');
  // The postcode the pasted link holds fills the field until one is typed in it. Otherwise a required postcode starts
  // from one given before, with its country; an optional one is only offered.
  const { value: postcodeValue, offered: offeredPostcode, country: rememberedCountry } = rememberedPostcodeField(inputCarrier,
    trackingNumber, postcodeField, address ? address.postcode
      : carrierPostcodes[inputsKey] ?? linkedPostcode(parsedTracking, inputCarrier, postcodeField), postcodes, chosenCountry);
  // A postcode is from the only country that writes one so, else the one the reader names, the remembered one's, or the
  // device's when the carrier takes it.
  const postcodeCountry = carrier ? countryOfPostcode(inputCarrier, trackingNumber, postcodeValue,
    chosenCountry ?? initialPostcodeCountry(inputCarrier, trackingNumber, [rememberedCountry, region])) : null;
  const requirements = carrierFields
    .map((requirement) => postcodeFieldFor(requirement, inputCarrier, trackingNumber, postcodeCountry));
  const asksHouseNumber = requirements.some(({ field }) => field === 'houseNumber');
  useHouseNumberShown(asksHouseNumber, 'add');
  const requiresCarrierConfirmation =
    selectedCarrier === 'auto' && parsedTracking.confidence === 'low'
    && !tracksAutomatically(parsedTracking.carrier);
  const carrierInputValue = (field: FormField) =>
    field === 'trackingUrl' ? parsedCarrierTrackingUrl || typedUrl
      : field === 'phoneDigits' ? phoneInput?.number === normalizedNumber && phoneInput.carrier === inputCarrier ? phoneInput.digits : ''
        : field === 'houseNumber' ? address?.houseNumber ?? '' : postcodeValue;
  const requirementsSatisfied = requirements.every((requirement) =>
    requirementSatisfied(requirement, carrierInputValue(requirement.field)));
  /** Add waits for more before it takes the number that stands alone. */
  const numberHeldBack = !trackingNumber.trim() || accountRequired || pickupCode || placeholder || lookingUp
    || requiresCarrierConfirmation || !requirementsSatisfied;
  const houseNumberCheck = useHouseNumberCheck(requirements, address?.houseNumber ?? '');
  const carrierHint = carrier
    ? shippingConfirmed ? t(currentVerification?.amazonShippingStatus === 'expired' ? 'add.amazonHistoryExpired' : 'add.amazonShippingConfirmed') : requiresCarrierConfirmation
      ? t('add.confirmCarrier', {
        carriers: carrierNameList(parsedTracking.candidates, locale, languageTag, 'disjunction'),
      })
      // A number only an Amazon account follows: why Add stays off, before the ways to follow it all the same.
      : t(accountNote ? 'add.amazonAccountOnly' : carrierTrackingHintKey(carrier.id), { carrier: carrier.name })
    : '';
  const carrierNames = (ids: readonly CarrierId[]) => carrierNameList(ids, locale, languageTag);
  const automatic = selectedCarrier === 'auto';
  // The carrier line under the number: the carrier once one is known, and
  // otherwise what the carrier check has found so far.
  const lineCarrier = carrier && carrier.id !== 'unknown' ? carrier : null;
  const numberCarrier = shapeCarrier(parsedTracking);
  const preflightDetail = currentRecognition?.carrier !== 'unknown' ? undefined : currentRecognition.trackingFound ? t('add.historyFound')
    : currentRecognition.providers?.some(({ outcome }) => outcome === 'input_required') ? t('add.providerInputNeeded') : undefined;
  // A carrier picked by hand that issues no number of this shape is pointed out before the parcel is added.
  const refused = useNumberRefusal(!automatic && !amazonNumber ? selectedCarrier : null,
    normalizeTrackingNumber(settledTrackingNumber) === normalizedNumber ? normalizedNumber : null);
  // When it is so, and nobody knew the number, the carrier that may have it with the delivery postcode is offered
  // instead (an 8-digit Mondial Relay number filed under InPost).
  const offeredInstead = refused && !amazonNumber && currentRecognition?.inputSuggested?.field === 'dpdPostcode'
    && currentRecognition.inputSuggested.carrier !== selectedCarrier && ['none', 'unasked', 'failed'].includes(check.status)
    ? carrierInfo(currentRecognition.inputSuggested.carrier, locale) : null;
  // The carriers asked, and so a number found nowhere, depend on the country: the line names it, and the reader can
  // pick another for this number.
  const askedFor = ['asking', 'none', 'failed'].includes(check.status) && !preflightDetail
    ? currentRecognition ? currentRecognition.lookupCountry ?? null : sentCountry : null;
  const lineCountry = automatic && !amazonNumber && !(lineCarrier && lineCarrier.id !== 'intl-post') ? askedFor : null;
  const lineDetail = automatic && preflightDetail ? preflightDetail : !automatic ? t(refused ? 'add.line.refused' : 'add.line.chosen')
    : check.status === 'found' ? t('add.line.found')
      : amazonNumber || (lineCarrier && lineCarrier.id !== 'intl-post') ? t('add.detectedCarrier')
        : check.status === 'asking' ? t('add.checkingServices')
          : check.status === 'several' ? t('add.line.several', { carriers: carrierNames(check.carriers) })
            : check.status === 'none' ? t('add.line.none')
              : check.status === 'failed' ? t('add.line.failed')
                : check.status === 'unasked' ? t('add.line.later') : '';
  const choosing = automatic && (check.status === 'several' || requiresCarrierConfirmation);
  // The picker leads with the carriers that fit the number, then the ones used before.
  const pickerSections = carrierChoiceSections({ detection: parsedTracking, check, used: usedCarriers, t });
  const pickerTags = carrierChoiceTags(check, t);
  const statusDescription = preflightDetail ?? (check.status === 'asking' ? t('add.checkingServices')
    : check.status === 'found' ? t('add.recognized', { carrier: carrierInfo(check.carrier, locale).name })
      : check.status === 'several' ? t('picker.auto.several', { carriers: carrierNames(check.carriers) })
        : check.status === 'none' ? check.services ? t('picker.auto.servicesNone') : t('picker.auto.none', { carriers: carrierNames(check.asked) })
          : check.status === 'failed' ? (check.services ? t('picker.auto.servicesFailed')
            : check.asked.length ? t('picker.auto.failed', { carriers: carrierNames(check.asked) }) : t('add.line.failed'))
            : numberCarrier ? t('picker.auto.detected', { carrier: carrierInfo(numberCarrier, locale).name })
              : t('picker.auto.later'));
  const withCountry = (text: string, country: string | null) =>
    country ? t('add.line.country', { country: countryName(country, languageTag), text }) : text;
  const autoDescription = withCountry(statusDescription, askedFor);
  const lineName = lineCarrier?.name ?? t('add.detect');
  const changeLabel = t(choosing ? 'add.line.choose' : 'add.line.change');

  // iPhone Safari scrolls the page to center every newly focused field above
  // the keyboard. That animated scroll drags this fixed sheet away from the
  // visual viewport and flashes the app header until the sheet catches up.
  // The phone sheet already fits the visible area, so refocus without
  // scrolling. Safari only applies preventScroll to a newly focused field, so
  // the refocus hops through another field before Safari sends its update.
  function focusWithoutPageScroll(event: FocusEvent<HTMLDivElement>) {
    const field = event.target;
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (refocusing.current || !ios || !isTextField(field) || !window.matchMedia?.('(max-width: 760px)').matches) return;
    const other = Array.from(event.currentTarget.querySelectorAll('input, textarea')).find((element) => element !== field);
    if (!isTextField(other)) return;
    refocusing.current = true;
    other.focus({ preventScroll: true });
    field.focus({ preventScroll: true });
    refocusing.current = false;
    // Script focus restores or selects text; leave the caret after it instead.
    field.setSelectionRange(field.value.length, field.value.length);
    revealFocusedField(fields.current);
  }

  /** Another number takes "You're already tracking this parcel" away. */
  function forgetExistingParcel() {
    if (!existingParcelId) return;
    setExistingParcelId(null);
    setError(null);
  }

  /** The number that stands alone and all given for it, as Add sends them. */
  function numberAsGiven(): NumberGivenAlone {
    const postcode = !address && requirements.some(({ field }) => field === 'dpdPostcode')
      ? carrierInputValue('dpdPostcode').trim().toUpperCase()
      : undefined;
    const addressDetails = address?.details(carrierInputValue('dpdPostcode'));
    const phoneDigits = requirements.some(({ field }) => field === 'phoneDigits')
      ? carrierInputValue('phoneDigits').trim() || undefined
      : undefined;
    // A suggested carrier goes only with its postcode, the phone's digits or the address.
    const savedCarrier = suggested && postcode ? suggested : phoneSuggested && phoneDigits ? phoneSuggested
      : houseSuggested && addressDetails?.deliveryAddress ? houseSuggested : resolvedCarrier;
    // Who named it, kept to count how often Peek does: the check of the carriers (a carrier it named and the reader
    // took counts as its), the number's format, or the reader.
    const carrierFrom: CarrierFrom = savedCarrier === 'unknown' ? 'none'
      : amazonNumber ? shippingConfirmed ? 'recognized' : 'format'
      : savedCarrier === suggested ? 'recognized'
      : savedCarrier === phoneSuggested ? currentRecognition?.inputSuggested?.carrier === phoneSuggested ? 'recognized' : 'format'
      : selectedCarrier === 'auto' ? recognizedCarrier ? 'recognized' : 'format'
      : check.status === 'found' && check.carrier === selectedCarrier ? 'recognized' : 'reader';
    return {
      trackingNumber: trackingNumber.trim(),
      carrier: savedCarrier,
      deliveryAddress: addressDetails?.deliveryAddress,
      trackingUrl: addressDetails ? addressDetails.trackingUrl : requirements.some(({ field }) => field === 'trackingUrl')
        ? carrierInputValue('trackingUrl').trim()
        : standInLink(inputCarrier, trackingNumber, parsedCarrierTrackingUrl),
      dpdPostcode: suggested && !postcode ? undefined : postcode,
      dpdPostcodeCountry: postcode ? sentPostcodeCountry(savedCarrier, postcodeCountry) : undefined,
      phoneDigits,
      lookupCountry: picked,
      carrierFrom,
    };
  }

  /** Before another number joins the one that stood alone: what was given for it stays its own. */
  function keepWhatWasGiven() {
    if (together || !normalizedNumber || (!alone && severalNumbers(trackingInputValue, dialling).length)) return;
    const gave = selectedCarrier !== 'auto' || picked !== undefined || carrierPostcodes[inputsKey] !== undefined
      || Boolean(address?.houseNumber || carrierInputValue('phoneDigits') || typedUrl);
    const input = gave && !numberHeldBack ? numberAsGiven() : undefined;
    setGivenAlone((current) => {
      if (!input && !current.has(normalizedNumber)) return current;
      const next = new Map(current);
      if (input) next.set(normalizedNumber, input); else next.delete(normalizedNumber);
      return next;
    });
  }

  async function pasteTrackingInput() {
    setPasteError(null);
    const pasted = await pasteClipboard();
    if ('failure' in pasted) {
      setPasteError(t(pasteAdvice(pasted.failure)));
      return;
    }
    const { text } = pasted;
    setTrackingInputValue(text);
    setSettledTrackingInput(text);
    setRecognitionNumber(normalizeTrackingNumber(readNumber(text).trackingNumber));
    if (keepingOrder) setError(null);
    forgetExistingParcel();
  }

  /** Once those offered are added, or none is left to add, the numbers past them stay in the field, as if just pasted, and nothing given before goes to them. */
  function goOnWith(text: string) {
    setTrackingInputValue(text);
    setSettledTrackingInput(text);
    setRecognitionNumber(normalizeTrackingNumber(readNumber(text).trackingNumber));
    setChosenCarrier({ carrier: 'auto' });
    setTypedUrl('');
    setSaving(false);
  }

  /**
   * Adds the numbers picked, one after the other, all under the name given; one followed already is passed over. It stops
   * at one that fails, as at the day's limit, and says how many were added; one that was refused is named, and left for
   * last in a new try. With none to pick, all followed already or left out, it goes on to the numbers past them.
   */
  async function addTogether() {
    if (saving) return;
    if (!pickedNumbers.length) {
      if (pastNonePicked) goOnWith(pastNonePicked);
      return;
    }
    setSaving(true);
    setError(null);
    setHeldText(null);
    const reason = pickedNumbers.length === several.length ? 'all' : 'some';
    const before = several.filter(({ normalized }) => tried.get(normalized) === 'added').length;
    const total = before + pickedNumbers.length;
    let first: string | null = null;
    let added = 0;
    let trying: (typeof pickedNumbers)[number] | undefined;
    try {
      for (const number of pickedNumbers) {
        trying = number;
        let outcome: SeveralStanding = 'added';
        try {
          const parcel = await onAdd({
            ...givenAlone.get(number.normalized) ?? oneOfSeveral(number, postcodes, region),
            label: label.trim(),
            // The order becomes the first; the others are its other parcels.
            ...(order && !orderTaken.current ? { orderId: order.id } : {}),
          });
          orderTaken.current = true;
          first ??= parcel?.id ?? null;
          added += 1;
        } catch (err) {
          if (!(err instanceof ParcelAlreadyExistsError)) throw err;
          outcome = 'held';
        }
        if (mounted.current) {
          setTried((current) => new Map(current).set(number.normalized, outcome));
          // The carrier picked for it is done with too: it goes to no number that takes its place in the field.
          setChosenCarrier((current) => current.at === number.normalized ? { carrier: 'auto' } : current);
        }
      }
      const past = textPastOffered(trackingInputValue, dialling);
      trackAction('add-several-add', 'success', undefined, past ? 'more' : reason);
      if (!mounted.current) return;
      if (first) saved.current = first;
      if (past) goOnWith(past);
      else if (added) onClose();
      else {
        setHeldText(trackingInputValue);
        setSaving(false);
      }
    } catch (err) {
      trackAction('add-several-add', 'error', undefined, reason);
      if (!mounted.current) return;
      let message = userErrorMessage(err, t, 'add.failed');
      if (trying && refusesNumber(err)) {
        const { normalized, match } = trying;
        setRefusedNumbers((current) => new Set(current).add(normalized));
        message = t('add.several.refused', { number: formatTrackingNumber(match.trackingNumber, match.carrier), message });
      }
      const count = before + added;
      setError(count ? t('add.several.stopped', { count, total, message }) : message);
      setSaving(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (keepingOrder && onKeepOrder) {
      // With neither a number nor a name there is nothing to add: the button is off, and Enter does nothing.
      if (saving || !label.trim()) return;
      setSaving(true);
      setError(null);
      try {
        await onKeepOrder(label.trim());
        if (mounted.current) onClose();
      } catch (err) {
        if (mounted.current) setError(userErrorMessage(err, t, 'order.failed'));
      } finally {
        if (mounted.current) setSaving(false);
      }
      return;
    }
    if (!settledSeveral && severalNumbers(trackingInputValue, dialling).length) {
      // Pressed before typing rested: the numbers of a text that names several are offered now, and go as offered. A
      // browser ignores a form sent again while its submit event still runs.
      const form = e.currentTarget;
      flushSync(() => setSettledTrackingInput(trackingInputValue));
      setTimeout(() => form.requestSubmit());
      return;
    }
    if (waitForShop) {
      if (saving) return;
      setSaving(true);
      setError(null);
      try {
        onWaitKept?.(await shopLink.wait(label.trim()));
        if (mounted.current) onClose();
      } catch (err) {
        if (mounted.current) setError(userErrorMessage(err, t));
      } finally {
        if (mounted.current) setSaving(false);
      }
      return;
    }
    if (together) {
      await addTogether();
      return;
    }
    if (numberHeldBack || saving) return;
    setSaving(true);
    setError(null);
    setExistingParcelId(null);
    try {
      const parcel = await onAdd({
        ...numberAsGiven(),
        label: label.trim(),
        ...(order && !orderTaken.current ? { orderId: order.id } : {}),
      });
      if (parsedTracking.unrecognized) trackAction('parcel-add-unrecognized');
      const past = alone ? textPastOffered(trackingInputValue, dialling) : '';
      if (alone) trackAction('add-several-add', 'success', undefined, past ? 'more' : 'one');
      if (asksHouseNumber && carrierInputValue('houseNumber').trim()) countHouseNumberGiven('add');
      if (!mounted.current) return;
      saved.current = parcel?.id ?? null;
      if (past) {
        orderTaken.current = true;
        goOnWith(past);
      } else onClose();
    } catch (err) {
      if (!mounted.current) return;
      if (err instanceof ParcelAlreadyExistsError) {
        setError(t('add.alreadyExists'));
        setExistingParcelId(err.parcelId);
      } else {
        setError(userErrorMessage(err, t, 'add.failed'));
      }
      setSaving(false);
    }
  }

  return <>{createPortal(
    <div ref={backdrop} className="sheet-backdrop add-parcel-backdrop" onClick={onClose}>
      <div
        ref={dialog}
        className="sheet add-parcel-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-parcel-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        onFocus={focusWithoutPageScroll}
      >
        <div className="sheet__heading">
          <div>
            <h2 className="sheet__title" id="add-parcel-title">{order ? t('order.addNumber') : t('add.title')}</h2>
          </div>
          <button
            type="button"
            className="sheet__close"
            aria-label={t('common.close')}
            disabled={saving}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="sheet__form">
          <div ref={fields} className="add-parcel-fields">
            <div className="add-parcel-tracking">
              <div className="field">
                <div className="field__label">
                  {/* An account can add a parcel by its name alone, before the shop sends its number. */}
                  <label htmlFor="add-parcel-tracking">{t('add.tracking')}{onKeepOrder && !order && <> <small>{t('add.optional')}</small></>}</label>
                  <button
                    type="button"
                    className="field__inline-action"
                    disabled={saving}
                    onClick={() => {
                      keepWhatWasGiven();
                      void pasteTrackingInput();
                    }}
                  >
                    <Icon name="copy" />{t('add.paste')}
                  </button>
                </div>
                <textarea
                  id="add-parcel-tracking"
                  className="field__input field__input--tracking"
                  ref={trackingInput}
                  value={trackingInputValue}
                  placeholder={t('add.trackingPlaceholder')}
                  aria-describedby={pasteError ? 'add-parcel-paste-error' : undefined}
                  onPaste={() => { pastingTrackingInput.current = true; }}
                  onBlur={(event) => {
                    // Leaving the field for Add saves instead; the first sync recognizes.
                    if (event.relatedTarget instanceof HTMLButtonElement && event.relatedTarget.type === 'submit') return;
                    setRecognitionNumber(normalizedNumber);
                  }}
                  onChange={(e) => {
                    keepWhatWasGiven();
                    setTrackingInputValue(e.target.value);
                    setPasteError(null);
                    if (keepingOrder) setError(null);
                    if (pastingTrackingInput.current) {
                      setSettledTrackingInput(e.target.value);
                      setRecognitionNumber(normalizeTrackingNumber(readNumber(e.target.value).trackingNumber));
                    }
                    pastingTrackingInput.current = false;
                    forgetExistingParcel();
                  }}
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  rows={1}
                  readOnly={saving}
                  required={!keepingOrder}
                />
              </div>
              {/* Here from the start, empty: a screen reader reads out what changes in it, and may not one that arrives with its words. */}
              <div className="add-parcel-notices" role="status">
                {pasteError && <p className="sheet__error" id="add-parcel-paste-error">{pasteError}</p>}
                {trackingNotFound && <div className="add-parcel-notice"><p>{t('add.notFound')}</p></div>}
                {pickupNotice && <div className="add-parcel-notice"><p><strong>{t('add.pickupCode.title')}</strong><br />{t('add.pickupCode.body')}</p></div>}
                {placeholderNotice && <div className="add-parcel-notice"><p>{t('tracking.failure.placeholderNumber')}</p></div>}
                {several.length > 0 && <p className="sr-only">{t('door.several.title.many', { count: several.length })}</p>}
              </div>
              {several.length > 0 && <SeveralNumbers numbers={several} standing={standing} choices={severalChoices} disabled={saving}
                carrierGiven={(number) => givenAlone.get(number)?.carrier}
                onChange={(number, checked) => {
                  keepWhatWasGiven();
                  setSeveralChoices((current) => withChoice(current, number, checked));
                }} />}
              {several.length > 0 && <p className="sr-only" role="status">{heldText === trackingInputValue && !pickedNumbers.length ? t('add.several.held') : ''}</p>}
              {!trackingNumber && !together && <ShopLinkNotice reading={shopLink.reading} signedIn={Boolean(apiAuth)} />}
              {parsedTracking.source !== 'number' && trackingNumber && !alone && (
                <FoundNumber className="sheet__carrier-hint" number={formatTrackingNumber(trackingNumber, resolvedCarrier)}
                  source={parsedTracking.source === 'link' ? 'link' : 'text'} />
              )}
              {carrier && trackingNumber && (
                <div className={`add-parcel-carrier${amazonNumber ? ' add-parcel-carrier--account' : ''}`} aria-live="polite" aria-busy={lookingUp || recognizing}>
                  {amazonNumber ? (
                    <div className="add-parcel-carrier__line">
                      {lineCarrier ? <CarrierTruck carrier={lineCarrier} /> : <span className="add-parcel-carrier__detect"><Icon name="detect" /></span>}
                      <span className="add-parcel-carrier__identity">
                        <strong>{carrier.name}</strong>{' '}
                        <small>{lineDetail}</small>
                      </span>
                    </div>
                  ) : (
                    // The whole line opens the picker; the country named in it is a control of its own above it.
                    <div className="add-parcel-carrier__line add-parcel-carrier__line--picker">
                      {lineCarrier ? <CarrierTruck carrier={lineCarrier} /> : (
                        <span className={`add-parcel-carrier__detect${recognizing && automatic ? ' is-busy' : ''}`}><Icon name="detect" /></span>
                      )}
                      <span className="add-parcel-carrier__identity">
                        <strong>{lineName}</strong>{' '}
                        {lineDetail && <small className={choosing || refused ? 'is-attention' : undefined}>
                          {lineCountry ? <LookupCountrySentence country={lineCountry} home={clockCountry} text={lineDetail}
                            onChange={(country) => setPickedCountry({ number: normalizedNumber, country })} /> : lineDetail}
                        </small>}
                      </span>{' '}
                      <button
                        type="button"
                        className="add-parcel-carrier__change"
                        aria-haspopup="dialog"
                        aria-label={[lineName, withCountry(lineDetail, lineCountry), changeLabel].filter(Boolean).join(' ')}
                        onClick={() => setPickerOpen(true)}
                      >
                        {changeLabel}
                      </button>
                    </div>
                  )}
                  {existingId ? (
                    <div>
                      <p className="add-parcel-carrier__hint">{t('add.alreadyExists')}</p>
                      {onOpenParcel && (
                        <a
                          className="add-parcel-carrier__account-link"
                          href={`/?parcel=${encodeURIComponent(existingId)}`}
                          onClick={(event) => {
                            event.preventDefault();
                            trackAction('add-existing-open');
                            onClose();
                            onOpenParcel(existingId);
                          }}
                        >
                          {t('add.openExisting')}
                        </a>
                      )}
                    </div>
                  ) : (shippingConfirmed || requiresCarrierConfirmation || accountNote || (!accountRequired && !tracksAutomatically(carrier.id))) && (
                    <p className="add-parcel-carrier__hint">{carrierHint}</p>
                  )}
                  {/* Amazon's app shares a parcel it delivers itself as a link Peek follows without the account. */}
                  {accountAdvice && <p className="add-parcel-carrier__hint">{t('add.amazonShare')}</p>}
                  {/* The apps import the reader's Amazon orders, this parcel's among them. */}
                  {accountAdvice && <ShopImportOffer className="add-parcel-carrier__app" shop="amazon" spot="account" number={normalizedNumber} />}
                  {unrecognizedNotice && <p className="add-parcel-carrier__hint" role="status">{t('add.unrecognized')}</p>}
                  {knownElsewhere && (
                    <div>
                      <p className="add-parcel-carrier__hint">{t('add.carrierKnownElsewhere', { carrier: knownElsewhere.name })}</p>
                      <button type="button" className="add-parcel-carrier__account-link" onClick={() => setSelectedCarrier(knownElsewhere.id)}>
                        {t('add.useCarrier', { carrier: knownElsewhere.name })}
                      </button>
                    </div>
                  )}
                  {offeredInstead && (
                    <div>
                      <p className="add-parcel-carrier__hint">{t('detail.inputSuggested', { carrier: offeredInstead.name })}</p>
                      <button type="button" className="add-parcel-carrier__account-link" onClick={() => setSelectedCarrier(offeredInstead.id)}>
                        {t('add.useCarrier', { carrier: offeredInstead.name })}
                      </button>
                    </div>
                  )}
                  {amazonUnavailable && (
                    <div>
                      <p className="add-parcel-carrier__hint">{t('add.amazonCheckUnavailable')}</p>
                      <button type="button" className="add-parcel-carrier__account-link" onClick={() => { setVerifiedCarrier(undefined); setLookupAttempt((attempt) => attempt + 1); }}>{t('add.amazonRetry')}</button>
                    </div>
                  )}
                  {(accountAdvice || amazonUnavailable) && (
                    <a className="add-parcel-carrier__account-link" href={amazonOrdersUrl(normalizedNumber)} target="_blank" rel="noopener noreferrer">
                      {t('add.openAmazonOrders')}
                    </a>
                  )}
                </div>
              )}
              {requirements
                .filter(({ field }) => field !== 'trackingUrl' || !parsedCarrierTrackingUrl)
                .map((requirement) => (
                  <label className="field" key={requirement.field}>
                    <span className="field__label">
                      {locale === 'en'
                        ? requirement.label
                        : t(`add.requirement.${requirement.field}`)}
                      {requirement.optional && <> <small>{t('add.optional')}</small></>}
                    </span>
                    <PostcodeCountry
                      carrier={inputCarrier}
                      countries={requirement.field === 'dpdPostcode' ? postcodeCountries(inputCarrier, trackingNumber) : []}
                      value={postcodeCountry}
                      onChange={(country) => setPostcodeCountryChoices((current) => ({ ...current, [inputCarrier]: country }))}
                    >
                      <input
                        className={`field__input${lettersPostcode(requirement) ? ' field__input--postcode' : ''}`}
                        type={requirement.type}
                        inputMode={requirement.inputMode}
                        autoComplete={requirement.autoComplete}
                        value={carrierInputValue(requirement.field)}
                        placeholder={postcodeExample(inputCarrier, requirement, requirement.readsCountry ? postcodeCountry : region)}
                        pattern={requirement.pattern}
                        maxLength={requirement.maxLength}
                        onChange={(event) => {
                          const value = typedRequirementValue(requirement, event.target.value);
                          if (requirement.field === 'dpdPostcode') {
                            setCarrierPostcodes((current) => ({
                              ...current,
                              [inputsKey]: value,
                            }));
                          } else if (requirement.field === 'phoneDigits') {
                            setPhoneInput({ number: normalizedNumber, carrier: inputCarrier, digits: value });
                          } else if (requirement.field === 'houseNumber') {
                            setHouseNumbers((current) => ({ ...current, [inputsKey]: value }));
                          } else {
                            setTypedUrl(value);
                          }
                        }}
                        aria-invalid={(requirement.field === 'houseNumber' && houseNumberCheck.wrong) || undefined}
                        onBlur={requirement.field === 'dpdPostcode' ? () => setCarrierPostcodes((current) => ({
                          ...current,
                          [inputsKey]: current[inputsKey]?.trim(),
                        })) : requirement.field === 'houseNumber' ? houseNumberCheck.onBlur : undefined}
                        autoCapitalize={requirement.type === 'url' ? 'none' : lettersPostcode(requirement) ? 'characters' : undefined}
                        autoCorrect="off"
                        spellCheck={false}
                        required={!requirement.optional}
                      />
                    </PostcodeCountry>
                    {requirement.field === 'dpdPostcode' && offeredPostcode && (
                      <button
                        type="button"
                        className="field__suggestion"
                        onClick={() => {
                          setCarrierPostcodes((current) => ({ ...current, [inputsKey]: offeredPostcode.postcode }));
                          // The postcode goes with the country it was given from.
                          const { country } = offeredPostcode;
                          if (country) setPostcodeCountryChoices((current) => ({ ...current, [inputCarrier]: country }));
                        }}
                      >
                        {t('add.usePostcode', { postcode: offeredPostcode.postcode })}
                      </button>
                    )}
                    {suggested ? (
                      <small className="field__help">
                        {t('detail.inputSuggested', { carrier: carrierInfo(suggested, locale).name })}
                      </small>
                    ) : <RequirementHelp carrier={inputCarrier} requirement={requirement} wrong={houseNumberCheck.wrong} />}
                  </label>
                ))}
            </div>
            <div className="field">
              <label className="field__label" htmlFor="add-parcel-name">{t('design.parcelTitle')} <small>{t('add.optional')}</small></label>
              <input
                id="add-parcel-name"
                className="field__input"
                type="text"
                value={label}
                placeholder={t('add.contentsPlaceholder')}
                onChange={(e) => {
                  setLabel(e.target.value);
                  if (keepingOrder) setError(null);
                }}
                maxLength={80}
              />
            </div>
            {error && (
              <p ref={failure} className="sheet__error" role="alert">
                <span>{error}</span>
                {existingParcelId && onOpenParcel && (
                  <>{' '}
                    <a
                      href={`/?parcel=${encodeURIComponent(existingParcelId)}`}
                      onClick={(event) => {
                        event.preventDefault();
                        onClose();
                        onOpenParcel(existingParcelId);
                      }}
                    >
                      {t('add.openExisting')}
                    </a>
                  </>
                )}
              </p>
            )}
          </div>
          <div className="sheet__actions">
            <button
              type="button"
              className="text-button add-parcel-cancel"
              disabled={saving}
              onClick={onClose}
            >
              {t('common.cancel')}
            </button>
            <button
              ref={addButton}
              type="submit"
              className="button button--primary"
              disabled={keepingOrder ? saving || !label.trim() : waitForShop ? saving : together ? saving || !(pickedNumbers.length || pastNonePicked) : (
                numberHeldBack || saving
              )}
            >
              {waitForShop
                ? (shopLink.shop ? t('shopLink.wait', { shop: shopLink.shop }) : t('shopLink.wait.unnamed'))
                : saving ? t('add.adding') : pickedNumbers.length > 1 ? t('link.bring.add.many', { count: pickedNumbers.length })
                  : order ? t('order.addNumber') : t('app.addParcel')}
            </button>
          </div>
          {onWay && !order && !waitForShop && <AddWays signedIn onOpen={(way) => { if (!saving) onWay(way); }} />}
        </form>
      </div>
    </div>,
    document.body,
  )}
  {/* Outside the backdrop: a click in the picker must not reach the sheet's dismiss handler. */}
  {pickerOpen && (
    <CarrierPickerSheet
      selected={selectedCarrier}
      auto={{ description: autoDescription, recommended: !choosing, busy: recognizing }}
      sections={pickerSections}
      tags={pickerTags}
      onSelect={(choice) => { setSelectedCarrier(choice); setPickerOpen(false); }}
      onClose={() => setPickerOpen(false)}
    />
  )}
  </>;
}
