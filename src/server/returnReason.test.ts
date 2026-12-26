import { describe, expect, it } from 'vitest';
import { neverTellsArrival } from 'universal-parcel-scraper/app';
import { CARRIER_CAPABILITIES, type ApiParcelAlerts, type ApiPublicPackage } from '../generated/apiContract';
import { SUPPORTED_LOCALES } from '../lib/locale';
import { translateMessage } from '../lib/messages';
import { returnReason } from '../lib/returnReason';
import { parcelLinkView } from '../peek/linkModel';
import { returnReasonLine } from '../peek/parcel/returnReasonLine';
import { toParcel } from '../store/apiRepo';
import type { Stage } from '../types';
import { withEventPlaces } from './eventPlaces';
import { publicParcelResponse } from './publicParcels';
import { messagesFor } from './requestLocale';
import type { ReturnState } from './returnState';
import type { JsonObject } from './types';

const HOUR = 3_600_000;
/** A parcel's scans as a carrier tells them, oldest first, an hour apart and named after their order (`s0`, `s1`…). */
type Told = [stage: Stage, words?: string, said?: ReturnState][];
const at = (hoursAgo: number) => new Date(Date.now() - hoursAgo * HOUR).toISOString();
const parcel = (told: Told, fields: JsonObject = {}, carrier = 'dhl'): JsonObject => ({
  id: 'p1', tracking_number: 'TEST00000001', label: null, carrier, created_at: at(900), current_stage: told.at(-1)![0], sync_status: 'ok',
  archived_at: null, carrier_data: {},
  tracking_events: told.map(([stage, words, said], index) => ({
    id: `s${index}`, package_id: 'p1', stage, description: words ?? `Fixture scan ${index}`, location: null, occurred_at: at((told.length - index) * 5),
    provider_event_id: `${carrier}:s${index}`, point: null, recipient_action: null, ...said ? { return_state: said } : {},
  })),
  ...fields,
});
const why = (told: Told, carrier?: string) => withEventPlaces(parcel(told, {}, carrier)).return_reason_scan ?? null;

const under = 'under_way' as const;
const off = 'called_off' as const;
const out: Told = [['in_transit'], ['out_for_delivery']];
const goesBack: Told[number] = ['exception', 'Fixture return', under];
/** The scan is `s2` in every parcel that starts with these. */
const missed: Told = [...out, ['failed_attempt', 'Fixture missed delivery']];
const EXPIRED = 'Lagerfrist überschritten';
const TO_PICKUP = 'Delivery not possible. Forwarding in postal retail outlet';
const WRONG_ADDRESS = 'Incorrect address';
const REFUSED = 'The Recipient has refused to accept the shipment and it will be returned to the Sender';
const NOT_REACHED = 'DHL Courier did not reach the Recipient at the indicated delivery address. Next delivery attempt will take place in the next working day.';
const NEXT_TRY = 'Houve um imprevisto durante a entrega do seu pedido. Estamos reorganizando a rota para realizar uma nova tentativa o quanto antes.';

describe('the scan that says why a parcel goes back', () => {
  it.each<[string, Told, string | null]>([
    ['the failed delivery before the return started', [...missed, goesBack, ['in_transit']], 's2'],
    ['the same one while the return’s own scan is the newest', [...missed, goesBack], 's2'],
    ['the last of several', [...missed, ['out_for_delivery'], ['failed_attempt'], ['in_transit'], goesBack], 's4'],
    ['the wrong address, whatever its stage', [...out, ['exception', WRONG_ADDRESS], ['in_transit'], goesBack], 's2'],
    ['the pickup nobody made in time', [...missed, ['ready_for_pickup'], ['exception', EXPIRED], goesBack, ['in_transit']], 's4'],
    ['the failed delivery of a parcel that is back', [...missed, goesBack, ['in_transit'], ['returned']], 's2'],
    ['the failed delivery of a parcel whose carrier only says it is back', [...missed, ['in_transit'], ['returned']], 's2'],
    ['the scan that started the return, once the parcel is back and it is quoted no more', [...out, ['failed_attempt', 'Fixture refusal', under], ['returned']], 's2'],
  ])('is %s', (_name, told, id) => expect(why(told)).toBe(id));

  it.each<[string, string, Told, string]>([
    ['the refusal', 'dhl-ecommerce-pl', [...out, ['exception', REFUSED], ['in_transit'], ['exception', 'Delivery in the way to the Sender'], ['failed_attempt', NOT_REACHED], ['returned'], ['in_transit'], ['returned']], 's2'],
    ['the wrong address', 'usps', [...out, ['failed_attempt', 'Insufficient Address'], ['in_transit'], ['failed_attempt', 'Redelivery Scheduled for Next Business Day'], ['exception', 'Return to Sender Processed'], ['returned']], 's2'],
    ['the absence', 'yunexpress', [...out, ['failed_attempt', 'recipient absent'], ['failed_attempt', 'Delivery attempt failed'], goesBack, ['in_transit']], 's2'],
    ['the refusal, though nobody was there later', 'yunexpress', [...out, ['failed_attempt', 'refuse to accept'], ['in_transit'], ['failed_attempt', 'recipient absent'], goesBack, ['in_transit']], 's2'],
    ['the refusal named with a next try', 'spx-br', [...out, ['failed_attempt', `${NEXT_TRY} Motivo: Cliente Recusou`], ['failed_attempt', NEXT_TRY], goesBack, ['in_transit']], 's2'],
    ['the absence, rather than the way back to the depot', 'yunexpress', [...out, ['failed_attempt', 'User not at home'], ['failed_attempt', 'Back To DS.'], goesBack, ['in_transit']], 's2'],
    ['the wrong address, rather than the notice sent', 'dpd-pl', [...out, ['failed_attempt', 'Parcel not delivered - wrong address'], ['failed_attempt', 'Mail notification'], goesBack, ['in_transit']], 's2'],
    ['no older visit’s absence', 'yunexpress', [...out, ['failed_attempt', 'recipient absent'], ['out_for_delivery'], ['failed_attempt', 'Delivery attempt failed'], goesBack, ['in_transit']], 's4'],
    ['no failed delivery that gives no cause either', 'yunexpress', [...missed, ['failed_attempt', 'Delivery attempt failed'], goesBack, ['in_transit']], 's3'],
    ['no absence before a failed delivery in the carrier’s own words', 'yunexpress', [...out, ['failed_attempt', 'recipient absent'], ['failed_attempt', 'Fixture locked gate'], goesBack, ['in_transit']], 's3'],
  ])('is, before a failed delivery of the same visit, %s (%s)', (_name, carrier, told, id) => expect(why(told, carrier)).toBe(id));

  it.each([
    ['usps', 'Redelivery Scheduled for Next Business Day'], ['spx-br', NEXT_TRY], ['la-poste', 'Votre colis ne peut être livré ce jour. Il sera mis en livraison au plus tôt.'],
    ['dhl-ecommerce-pl', 'We will attempt another delivery today or within the next two business days.'], ['yunexpress', 'Back To DS.'],
    ['ekart', 'Not delivered. (Rescheduled to: tomorrow)'],
  ])('is none where the last failed delivery only announces what comes next (%s: %s)', (carrier, words) => {
    expect(why([...out, ['failed_attempt', words], goesBack, ['in_transit']], carrier)).toBeNull();
    expect(why([...out, ['failed_attempt', WRONG_ADDRESS], ['out_for_delivery'], ['failed_attempt', words], goesBack, ['in_transit']], carrier)).toBeNull();
  });

  it.each([
    ['spx-br', `${NEXT_TRY} Motivo: Cliente Ausente`], ['poste-italiane', 'consegna non andata a buon fine per destinatario assente. Sarà effettuato un nuovo tentativo di consegna.'],
    ['dhlink', 'Delivery failed, type: Recipient absent or address unreachable. We will redeliver as soon as possible.'], ['dhl-ecommerce-pl', NOT_REACHED],
    ['yanwen', 'Exception - Business Closed (We tried to deliver to this business address but it was closed when we arrived. We will try again the next delivery day.)'],
    ['speedx', 'Attempted Delivery: No access. The package is undeliverable and schedule to redelivery'], ['ups', 'We missed you again. A final attempt will be made the next business day.'],
    ['hermes-de', 'Recipient could not be met. New delivery attempt on the next working day.'], ['spx-br', `${NEXT_TRY} Motivo: Endereço não encontrado`],
    ['ups', 'We were unable to receive payment. A second attempt will be made.'],
  ])('is the failed delivery that announces another attempt and gives its cause (%s: %s)', (carrier, words) => {
    expect(why([...out, ['failed_attempt', words], goesBack, ['in_transit']], carrier)).toBe('s2');
  });

  it.each<[string, Told]>([
    ['the carrier names no problem', [['in_transit'], goesBack, ['in_transit']]],
    ['its problem gives no reason to go back', [...out, ['exception', 'Shipment on hold'], goesBack]],
    ['a later delivery round ended without a word', [...missed, ['out_for_delivery'], goesBack]],
    ['the parcel waited at a pickup point since', [...missed, ['ready_for_pickup'], goesBack]],
    ['the parcel was taken to a pickup point instead', [...out, ['failed_attempt', TO_PICKUP], goesBack]],
    ['the parcel was delivered first', [...missed, ['delivered'], goesBack]],
    ['the scan that started the return says it, which the page quotes', [...missed, ['out_for_delivery'], ['failed_attempt', 'Fixture refusal', under], ['in_transit']]],
    ['the newest scan says it', [...out, ['failed_attempt', 'Fixture refusal', under]]],
    ['the problem came on the way back', [['in_transit'], goesBack, ['failed_attempt', 'Fixture problem', under]]],
    ['the return was called off', [...missed, goesBack, ['in_transit', 'Fixture correction', off]]],
    ['the problem belongs to a return called off since', [...missed, goesBack, ['in_transit', 'Fixture correction', off], goesBack]],
    ['the parcel goes out again', [...missed, goesBack, ['out_for_delivery']]],
    ['no return started', missed],
  ])('is none where %s', (_name, told) => expect(why(told)).toBeNull());

  it.each([
    'The recipient refused acceptance of the shipment.', "Le colis a été refusé par le destinataire, car il ne l'avait pas commandé.", 'Incidencia en el reparto: Has rechazado el envío',
    'Not collected by the recipient, return to sender', 'L’envoi n’a pas été retiré par son destinataire dans les délais impartis.', 'Rücksendung – Sendung wurde nicht abgeholt',
    'In restituzione per scadenza dei termini di giacenza', 'Nieodebrana przesyłka', 'Item returned: Unclaimed',
    'Due to an address error, the shipment could not be delivered.', "L'adresse indiquée sur votre envoi est incomplète ou incorrecte.", 'Endereço incorreto',
    'The parcel will be returned as requested.', 'CANCELADO PELO DESTINATARIO', '客户拒签，货物退回中',
  ])('is the problem in a carrier’s own sentence, rather than the missed delivery before it: %s', (words) => {
    expect(why([...missed, ['exception', words], goesBack, ['in_transit']])).toBe('s3');
    // The page quotes the return's own scan, and the newest one; a parcel that is back quotes the newest alone.
    expect(why([...missed, ['exception', words, under], ['in_transit']])).toBeNull();
    expect(why([...missed, ['exception', words, under], ['in_transit'], ['returned']])).toBe('s3');
    expect(why([...missed, goesBack, ['returned', words]])).toBeNull();
  });

  it.each(['The parcel goes back if it is not collected in 7 days', "Votre colis sera renvoyé s'il n'est pas retiré, ou refusé", 'Left the address depot'])('is no warning, nor a word alone: %s', (words) => {
    expect(why([...missed, ['exception', words], goesBack, ['in_transit']])).toBe('s2');
  });

  it.each(['Shipment not collected – Sender absent', 'not collected - sender unavailable', 'Consignment has not been picked up'])('is no failed collection at the sender’s: %s', (words) => {
    expect(why([['registered'], ['exception', words], ['accepted'], ['in_transit'], goesBack, ['in_transit']])).toBeNull();
    // The recipient's, once the carrier has the parcel.
    expect(why([['registered'], ['accepted'], ['exception', 'Consignment has not been picked up'], goesBack, ['in_transit']])).toBe('s2');
  });

  it.each(['Held at customer request', 'Shipment is delayed upon customer request', 'Shipment Not Picked: On Hold - Customer Request'])('is no request to keep or delay the parcel: %s', (words) => {
    expect(why([['registered'], ['exception', words], ['in_transit'], goesBack])).toBeNull();
    expect(why([...missed, ['exception', 'Held at customer request'], goesBack, ['in_transit']])).toBe('s2');
    for (const asked of ["At the customer's request, the shipment return application has been submitted", "Delivery cancelled at the sender's request"]) {
      expect(why([...missed, ['exception', asked], goesBack, ['in_transit']])).toBe('s3');
    }
  });

  it('tells of a parcel sent back by a carrier that never says when its sender has it', () => {
    const silent = Object.keys(CARRIER_CAPABILITIES).find(neverTellsArrival)!;
    expect(withEventPlaces(parcel([...missed, ['returned', 'Returned to shipper']], {}, silent))).toMatchObject({ sent_back: true, return_reason_scan: 's2' });
  });

  it('reaches the pages, and a link’s viewers but for a gift still wrapped', () => {
    const told = [...missed, goesBack, ['in_transit']] as Told;
    expect(returnReason(toParcel(withEventPlaces(parcel(told)) as never))?.description).toBe('Fixture missed delivery');
    const alerts: ApiParcelAlerts = { available: false, vapidPublicKey: null };
    const shown = (link: JsonObject) => publicParcelResponse({
      link: { id: 'k7Qm2xHd9RtW', created_at: at(900), forget_at: null, ...link }, package: parcel(told),
    }, alerts).package as ApiPublicPackage;
    expect(shown({}).return_reason_scan).toBe('s2');
    expect(shown({ owner: true, gift: true }).return_reason_scan).toBe('s2');
    expect(shown({ gift: true })).not.toHaveProperty('return_reason_scan');
  });

  it.each(SUPPORTED_LOCALES)('names a person or an address to the parcel’s owner alone, in %s', (locale) => {
    const words = 'Delivery attempted, Kim Example absent, 12 Fixture Road';
    const told: Told = [...out, ['failed_attempt', words], goesBack, ['in_transit']];
    const line = (link: JsonObject) => {
      const { parcel: read } = parcelLinkView(publicParcelResponse({
        link: { id: 'k7Qm2xHd9RtW', created_at: at(900), forget_at: null, ...link },
        package: parcel(told, { carrier_data: { receiver_name: 'Kim Example', receiver_address: '12 Fixture Road\n10115 Berlin' } }),
      }, { available: false, vapidPublicKey: null }) as never);
      return returnReasonLine(returnReason(read)!, { t: (key, variables) => translateMessage(locale, key, variables, messagesFor(locale)), locale, languageTag: locale });
    };
    expect(line({ owner: true }).split(' · ')[1]).toBe(words);
    expect(line({}).split(' · ')[1]).toBe(messagesFor(locale)['stage.failed_attempt']);
  });

  it('is shown while the page shows a return alone', () => {
    const served = toParcel(withEventPlaces(parcel([...missed, goesBack, ['in_transit']])) as never);
    expect(returnReason({ ...served, returnScan: undefined })).toBeNull();
    expect(returnReason({ ...served, returnReasonScan: 'gone' })).toBeNull();
  });
});
