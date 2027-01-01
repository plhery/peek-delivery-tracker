import type { ReactNode } from 'react';
import type { CarrierId } from 'universal-parcel-scraper';
import { TruckTile } from './trucks';

/** Words that come from Peek, in a picture of something a shop shows. */
export function FromPeek({ children }: { children: ReactNode }) {
  return <mark className="dev-mark">{children}</mark>;
}

const STEPS = [['Ordered', '11 Jan'], ['Posted', '12 Jan'], ['Out for delivery', 'Today'], ['Delivered', null]] as const;
/** Where the order stands among them. */
const NOW = 2;

function Lamp() {
  return <svg className="dev-shop__picture" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path className="dev-shop__line" d="M19 52h22M30 52V36L21 24l14-9" /><path className="dev-shop__shade" d="m31 11 15 12-15 4-5-7 5-9Z" /><path className="dev-shop__light" d="m37 28 9-5 5 15-9 4-5-14Z" />
  </svg>;
}

function Bulb() {
  return <svg className="dev-shop__picture" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path className="dev-shop__light" d="M24 40c0-5-6-8-6-16a14 14 0 0 1 28 0c0 8-6 11-6 16H24Z" /><path className="dev-shop__line" d="M24 40c0-5-6-8-6-16a14 14 0 0 1 28 0c0 8-6 11-6 16H24Zm1 5h14m-12 5h10" />
  </svg>;
}

/** The order's page of a made-up shop, in the shop's own look. */
function OrderPage() {
  return <div className="dev-shop">
    <div className="dev-shop__top"><span className="dev-shop__name">lumen</span><span>Your orders</span></div>
    <div className="dev-shop__order">
      <p className="dev-shop__number">Order 1042</p>
      <p className="dev-shop__title">Arriving <FromPeek>today</FromPeek></p>
      <ol className="dev-shop__steps">
        {STEPS.map(([name, day], index) => <li key={name} data-step={index < NOW ? 'done' : index === NOW ? 'now' : 'next'}>
          <span>{index > 0 && index <= NOW ? <FromPeek>{name}</FromPeek> : name}{day && <small>{day}</small>}</span>
        </li>)}
      </ol>
      <p className="dev-shop__scan"><FromPeek>07:41</FromPeek> In a <FromPeek>DHL</FromPeek> van in <FromPeek>Zürich</FromPeek></p>
      <ul className="dev-shop__things">
        <li><Lamp /><span>Desk lamp, brass<small>One</small></span><span>€84</span></li>
        <li><Bulb /><span>Bulb, warm white<small>Two</small></span><span>€12</span></li>
      </ul>
    </div>
  </div>;
}

function ShopMail() {
  return <div className="dev-shop">
    <div className="dev-shop__from"><i aria-hidden="true">l</i><span><strong>lumen</strong>Your desk lamp arrives today</span><small>07:45</small></div>
    <div className="dev-shop__mail">
      <p className="dev-shop__subject">Your desk lamp is <FromPeek>out for delivery</FromPeek></p>
      <p><FromPeek>DHL</FromPeek> should be with you <FromPeek>today</FromPeek>. Nobody home? You’ll hear from us where it went.</p>
    </div>
  </div>;
}

const STUCK: readonly { carrier: CarrierId; order: string; what: string; when: string }[] = [
  { carrier: 'swiss-post', order: '1040', what: 'Waiting at Zürich HB', when: 'until Thursday 21 January' },
  { carrier: 'ups', order: '1037', what: 'Nobody was home', when: 'second try tomorrow' },
  { carrier: 'dhl', order: '1029', what: 'Held at customs', when: 'since Monday' },
];

function Stuck() {
  return <ul className="dev-stuck">
    {STUCK.map(({ carrier, order, what, when }) => <li key={order}>
      <TruckTile carrier={carrier} size={34} /><span><strong><FromPeek>{what}</FromPeek></strong>{when}</span><small>{order}</small>
    </li>)}
  </ul>;
}

function Use({ title, children, picture }: { title: string; children: ReactNode; picture: ReactNode }) {
  return <article className="dev-panel dev-use"><div><h3>{title}</h3><p>{children}</p></div>{picture}</article>;
}

/** What a shop makes of the answers, shown in a made-up shop. */
export function Uses() {
  return <div className="dev-uses">
    <Use title="Show it on your own order page" picture={<OrderPage />}>Customers stop writing to ask, and stay in your shop while they look.</Use>
    <div>
      <Use title="Write before they wonder" picture={<ShopMail />}>In your name, from your address.</Use>
      <Use title="Step in when one gets stuck" picture={<Stuck />}>Before the customer notices.</Use>
    </div>
  </div>;
}
