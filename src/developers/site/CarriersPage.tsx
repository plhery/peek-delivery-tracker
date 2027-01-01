import { Icon } from '../../components/Icon';
import type { Site } from '../../lib/site';
import { CarrierList } from './CarrierList';
import { DocsNav } from './DocsNav';
import type { DocsSection } from './docs';
import { ShopFrame } from './ShopFrame';
import './docs.css';
import './carriers.css';

/** Every carrier the API reads, and what each wants besides the number. `packed` is `packedCarriers`, and `count` how many. */
export function CarriersPage({ site, packed, count, sections }: { site: Site; packed: string; count: string; sections: readonly Pick<DocsSection, 'id' | 'title'>[] }) {
  return <ShopFrame site={site} screen="developers/carriers" docs>
    <main id="content" className="dev-docs dev-carriers">
      <div className="dev-docs__head"><div>
        <h1>What does each carrier need?</h1>
        <p>Usually just the number. You can leave the carrier out, too: Peek works it out.</p>
      </div></div>
      <DocsNav sections={sections} carriers />
      <div className="dev-docs__body">
        <CarrierList packed={packed} count={count} icon={<Icon name="search" />} />
        <noscript><p>The whole list is at <code>GET /v1/carriers</code>.</p></noscript>
        <p>“Not always” means the carrier turns many requests away. Peek tries, up to a daily limit. A parcel it never gets to read goes back into your pack after 30 days.</p>
      </div>
    </main>
  </ShopFrame>;
}
