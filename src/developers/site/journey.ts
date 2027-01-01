import type { Stage } from '../../types';
import type { ApiParcel } from '../types';
import { SAMPLE_NUMBER, SAMPLE_REFERENCE } from './samples';

/** What a call carries of a parcel, as far as the first screen shows it. */
type ShownParcel = Pick<ApiParcel, 'id' | 'number' | 'reference' | 'status' | 'carrier' | 'expected'> & { scan: NonNullable<ApiParcel['scan']> };

export interface JourneyStep {
  /** On the switch that moves the parcel along. */
  label: string;
  title: string;
  detail: string;
  /** Where the card's track stands. */
  track: Stage;
  call: { type: 'parcel.updated'; timestamp: string; data: ShownParcel };
}

const parcel = { id: 'pcl_8Hk2vQ4mZk7tR1xW9cYb3N', number: SAMPLE_NUMBER, reference: SAMPLE_REFERENCE };

function step(label: string, title: string, detail: string, track: Stage, timestamp: string, scan: ShownParcel['scan']): JourneyStep {
  return {
    label, title, detail, track,
    call: { type: 'parcel.updated', timestamp, data: { ...parcel, status: scan.status, carrier: 'dhl', expected: scan.status === 'delivered' ? null : '2027-01-14', scan } },
  };
}

/** The landing's made-up parcel (`peek/landing/journey.ts`), with the call a shop's server gets at each of its four scans. */
export const SHOP_JOURNEY: readonly JourneyStep[] = [
  step('Collected', 'In transit', 'Arrives on Thursday', 'accepted', '2027-01-12T16:51:20Z',
    { at: '2027-01-12T17:48:00+01:00', place: 'Hamburg', status: 'in_transit', text: 'Collected from the sender' }),
  step('Through customs', 'In transit', 'Cleared customs in Basel', 'in_transit', '2027-01-13T22:30:04Z',
    { at: '2027-01-13T23:05:00+01:00', place: 'Basel', status: 'in_transit', text: 'Cleared customs' }),
  step('Out for delivery', 'Out for delivery', 'Arrives today', 'out_for_delivery', '2027-01-14T06:44:52Z',
    { at: '2027-01-14T07:41:00+01:00', place: 'Zürich', status: 'out_for_delivery', text: 'Out for delivery' }),
  step('Delivered', 'Delivered', 'Today at 14:12, in your letterbox', 'delivered', '2027-01-14T13:16:37Z',
    { at: '2027-01-14T14:12:00+01:00', place: 'Zürich', status: 'delivered', text: 'Left in your letterbox' }),
];

/** The call as it is sent, and the lines that tell what happened: the status and the scan. */
export function calledWith({ call }: JourneyStep): { text: string; marked: number[] } {
  const text = JSON.stringify(call, null, 2);
  const lines = text.split('\n');
  const scan = lines.findIndex((line) => line.includes('"scan"'));
  return { text, marked: [lines.findIndex((line) => line.includes('"status"')), scan + 1, scan + 2, scan + 3, scan + 4] };
}
