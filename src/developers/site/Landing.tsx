import type { ReactNode } from 'react';
import type { CarrierId } from 'universal-parcel-scraper';
import en from '../../../shared/locales/en.json';
import { CarrierMark } from '../../components/CarrierMark';
import { Icon, type IconName } from '../../components/Icon';
import { ParcelArt } from '../../components/Pip';
import { carrierBrand } from '../../lib/carrierBrand';
import { carrierInfo } from '../../lib/carriers';
import type { Site } from '../../lib/site';
import { SCRAPER_SOURCE } from '../../lib/source';
import { RibbonTruck } from '../../peek/landing/RibbonTruck';
import { Road } from '../../peek/landing/Road';
import { Code } from '../Code';
import { SHOP_ACCOUNT_PATH, SHOP_CARRIERS_PATH, SHOP_DOCS_PATH } from '../paths';
import { FREE_PARCELS } from '../types';
import { Choice, ChoiceSwitch, When } from './Choice';
import { CopyButton } from './CopyButton';
import { Coverage } from './Coverage';
import { Glyph } from './glyphs';
import { calledWith, SHOP_JOURNEY } from './journey';
import { NoDeveloper } from './NoDeveloper';
import { OneStatus } from './OneStatus';
import { Prices } from './Prices';
import { Questions } from './Questions';
import { HEAR_SAMPLES, PAINT, sendSamples, SERVER_LANGUAGES, type Samples } from './samples';
import { ShopFrame } from './ShopFrame';
import { contactOf } from './support';
import { Twice } from './Twice';
import { FromPeek, Uses } from './Uses';
import { WriteToPeek } from './WriteToPeek';
import '../../cascade.door';
import './landing.css';

/** What the journey's map and track say of themselves. */
const JOURNEY_WORDS = Object.fromEntries(([
  'map.label', 'map.labelOne', 'map.labelUsual', 'progress.step', 'progress.empty', 'stage.accepted', 'stage.in_transit', 'stage.out_for_delivery', 'stage.delivered',
] as const).map((key) => [key, en[key]]));

/** The carriers on the road. Some go by a shorter name there than in the list. */
const ON_THE_ROAD: readonly { id: CarrierId; name?: string }[] = [
  { id: 'swiss-post' }, { id: 'dhl' }, { id: 'ups' }, { id: 'dpd', name: 'DPD' }, { id: 'gls-de' }, { id: 'la-poste', name: 'La Poste' }, { id: 'inpost' },
  { id: 'postnord' }, { id: 'poste-italiane' }, { id: 'chronopost' }, { id: 'mondial-relay' }, { id: 'quickpac' },
];

/** Where the public benchmark stands: every number tried, and what each tracker answered. */
const BENCHMARK = `${SCRAPER_SOURCE}/blob/main/benchmark/README.md`;

function Section({ id, title, lead, aside, centred = false, rule = true, children }: {
  id: string; title: string; lead?: ReactNode; aside?: ReactNode; centred?: boolean; rule?: boolean; children: ReactNode;
}) {
  return <section id={id} className={`dev-section${centred ? ' dev-section--centred' : ''}${rule ? '' : ' dev-section--bare'}`} aria-labelledby={`${id}-title`}>
    <div className="dev-section__head"><div><h2 id={`${id}-title`}>{title}</h2>{lead && <p>{lead}</p>}</div>{aside}</div>
    {children}
  </section>;
}

function CodeCard({ title, samples }: { title: string; samples: Samples }) {
  return <div className="dev-card dev-code">
    {SERVER_LANGUAGES.map(({ value, label }) => <When key={value} is={value}>
      <div className="dev-card__head"><h3>{title}</h3><CopyButton text={samples[value]} what={`the ${label} code for “${title}”`}><Icon name="copy" /></CopyButton></div>
      <Code language={PAINT[value]} label={`${title}, in ${label}`}>{samples[value]}</Code>
    </When>)}
  </div>;
}

const CHIPS: readonly { icon: IconName; text: string }[] = [
  { icon: 'lock', text: 'Signed with Standard Webhooks' }, { icon: 'refresh', text: 'Tried again for three days' },
  { icon: 'clock', text: 'The last week can be sent again' }, { icon: 'parcel', text: 'Test parcels that arrive in a minute' },
];

/**
 * The first page on the tracking API: what it does, shown on one parcel, what a shop makes of it, which carriers it reads
 * and what it costs. `api` is where the API is called, `home` the site's own address, and `carriers` how many it reads, as a round figure.
 */
export function Landing({ site, api, home, carriers, rating }: { site: Site; api: string; home: URL; carriers: string; rating: number | null }) {
  const contact = contactOf(site);
  const dhl = carrierInfo('dhl');
  return <ShopFrame site={site} screen="developers">
    <main id="content" className="dev-main">
      <section className="dev-hero" aria-labelledby="dev-title">
        <ul className="dev-pills"><li>{FREE_PARCELS} parcels free</li><li>{carriers}+ carriers</li></ul>
        <h1 id="dev-title">Where are your customers’ parcels?</h1>
        <p>Give Peek a tracking number. It follows the parcel and tells your server when something changes.</p>
        <div className="dev-hero__ways">
          <a className="button button--primary" href={SHOP_ACCOUNT_PATH}>Get a test key</a>
          <a className="button button--secondary" href={SHOP_DOCS_PATH}>Read the docs</a>
        </div>
        <Twice steps={SHOP_JOURNEY.map(({ label, title, detail, track }) => ({ label, title, detail, track }))} words={JOURNEY_WORDS}
          brand={carrierBrand(dhl).style} mark={<CarrierMark carrier={dhl} />}
          head={<div className="dev-card__head"><span className="dev-address"><span>POST</span> shop.example/peek</span><span className="dev-signed"><Icon name="lock" />Signed</span></div>}
          calls={SHOP_JOURNEY.map((step) => {
            const { text, marked } = calledWith(step);
            return <Code key={step.label} language="json" marked={marked} label="The call your server gets">{text}</Code>;
          })} />
      </section>

      <Section id="shop" title="What can your shop do with it?" lead={<>Everything marked <FromPeek>like this</FromPeek> comes from Peek.</>} centred><Uses /></Section>

      <Section id="carriers" title="Do you speak carrier?" lead={`Each one has its own words, in its own language. Peek reads more than ${carriers} of them and gives your shop one answer.`} centred>
        <OneStatus />
        <Road label="Delivery trucks of some of the carriers Peek reads rolling by">{ON_THE_ROAD.map(({ id, name = carrierInfo(id).name }, index) => <RibbonTruck key={id} carrier={{ id, name, color: carrierInfo(id).color }} index={index} />)}</Road>
        <a className="dev-link" href={SHOP_CARRIERS_PATH}>See every carrier, and what it needs</a>
      </Section>

      <Section id="coverage" title="Will it find your carriers?" lead="100 carriers that shoppers in Europe use, tried on public tracking numbers." centred>
        <Coverage />
        <a className="dev-link" href={BENCHMARK} target="_blank" rel="noopener noreferrer">Check every number on GitHub</a>
      </Section>

      <Choice first="node">
        <Section id="code" title="How much code is it?" lead="One call when an order ships. One address to hear back on." aside={<ChoiceSwitch label="Language" options={SERVER_LANGUAGES} />}>
          <div className="dev-pair"><CodeCard title="When an order ships" samples={sendSamples(api)} /><CodeCard title="When Peek calls" samples={HEAR_SAMPLES} /></div>
          <ul className="dev-chips">{CHIPS.map(({ icon, text }) => <li key={icon}><Icon name={icon} />{text}</li>)}</ul>
        </Section>
      </Choice>

      <Section id="prices" title="What does it cost?" lead="Buy a pack when you need one. There is no subscription." centred><Prices contact={contact} /></Section>

      <section id="no-developer" className="dev-section dev-aside" aria-labelledby="no-developer-title">
        <div>
          <h2 id="no-developer-title">No developer?</h2>
          <p>Tell Peek what your shop runs on, and you’ll hear when there is a plugin for it.</p>
          <p className="dev-aside__note">Until then, link your customers to <code>{home.host}/track#1234567899</code> with their own number. It’s free.</p>
        </div>
        <NoDeveloper contact={contact} />
      </section>

      <section id="behind" className="dev-section dev-section--bare" aria-labelledby="behind-title">
        <div className="dev-panel dev-behind">
          <div className="dev-section__head"><h2 id="behind-title">Who’s behind Peek?</h2><a className="button dev-button--ink" href={SCRAPER_SOURCE} target="_blank" rel="noopener noreferrer"><Glyph name="github" />View on GitHub</a></div>
          <ul className="dev-facts">
            <li><i><Icon name="parcel" /></i><h3>A tracker people already use</h3><p>The same Peek follows everyone’s parcels in the app, every day.{rating !== null && ` It has ${rating.toFixed(1)} stars on the App Store.`}</p></li>
            <li><i><Icon name="account" /></i><h3>One person, who answers</h3><p>You write to the person who wrote the code. There is no sales team to get past.</p></li>
            <li><i><Glyph name="code" /></i><h3>Nothing to hide</h3><p>How each carrier is read is on GitHub, line by line.</p></li>
          </ul>
        </div>
      </section>

      <section id="questions" className="dev-section dev-section--bare dev-aside dev-aside--questions" aria-labelledby="questions-title">
        <div><h2 id="questions-title">Anything else?</h2><WriteToPeek className="dev-link" contact={contact}>Write to Peek</WriteToPeek></div>
        <Questions />
      </section>

      <section id="try" className="dev-section dev-section--centred dev-try" aria-labelledby="try-title">
        <ParcelArt />
        <h2 id="try-title">Want to try it first?</h2>
        <p>Send <code>PEEK-TEST-JOURNEY</code> and watch it go from Hamburg to Zürich in a minute.</p>
        <a className="button button--primary" href={SHOP_ACCOUNT_PATH}>Get a test key</a>
      </section>
    </main>
  </ShopFrame>;
}
