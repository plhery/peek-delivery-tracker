'use client';

import { useState } from 'react';
import type { Contact } from './support';
import { WriteToPeek } from './WriteToPeek';

const PLATFORMS = ['WooCommerce', 'Shopify', 'PrestaShop', 'Something else'] as const;

/** What the shop runs on, for a mail that says so: nothing is sent or kept here. */
export function NoDeveloper({ contact }: { contact: Contact }) {
  const [platform, setPlatform] = useState<(typeof PLATFORMS)[number]>(PLATFORMS[0]);
  return <div className="dev-card dev-platforms">
    <fieldset>
      <legend>My shop runs on</legend>
      {PLATFORMS.map((name) => <label key={name}>
        <input className="sr-only" type="radio" name="platform" value={name} checked={name === platform} onChange={() => setPlatform(name)} />{name}
      </label>)}
    </fieldset>
    <WriteToPeek className="button button--secondary" contact={contact} subject={platform === 'Something else' ? 'A plugin for my shop' : `A plugin for ${platform}`}>Write to Peek</WriteToPeek>
  </div>;
}
