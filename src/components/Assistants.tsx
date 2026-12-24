import { useEffect, useState, type ReactNode } from 'react';
import { assistantsPath } from '../assistants/paths';
import { assistantSetups, countedListings, selfHosted, setupSteps, SetupText } from '../assistants/setups';
import type { ApiAssistantConnection, ApiAssistantScope, ApiAssistantsResponse } from '../generated/apiContract';
import { useI18n } from '../i18n';
import { useSite } from '../SiteContext';
import type { ApiAuth } from '../lib/apiClient';
import { trackAction } from '../lib/analytics';
import { readAssistants, revokeAssistant, setAssistantsNotify } from '../lib/assistants';
import { localizedRelativeTime, type MessageKey, type Translate } from '../lib/messages';
import { selfHostingGuide } from '../lib/source';
import { userErrorMessage } from '../lib/userMessages';
import { Filled } from './Filled';
import { Icon } from './Icon';
import { OfferWait } from './OfferWait';
import { PipPerch } from './PipPerch';

/**
 * Each assistant's name with the one thing to do under it, and folded beneath, which plans and places can, the steps and
 * what to do where they don't apply; then a line for any other assistant. Signing in to Peek is the step before the
 * last: the assistant asks for it when the connector is added or first used. A command to type holds `address`, Peek's
 * address for assistants. A page in an assistant's directory that Peek counts is counted as shown as its steps open,
 * and as followed. A self-hosted server says so first, with the page on running one, and gives its own steps.
 */
function Setups({ address }: { address: string }) {
  const { t } = useI18n();
  const { source } = useSite();
  const follow = (event: string) => trackAction(`${event}-open`);
  return <section className="settings-group" aria-labelledby="assistants-setup"><h3 className="settings-group__title" id="assistants-setup">{t('assistants.setup')}</h3>
    {selfHosted(address) && <p className="add-by-email__note">
      <Filled text={t('assistants.server')} pieces={{ guide: <a href={selfHostingGuide(source)} target="_blank" rel="noopener noreferrer">{t('assistants.server.guide')}</a> }} />
    </p>}
    <div className="settings-box">
      {assistantSetups(address).map((setup) => {
        const { name, lead, who, steps, fallback } = setup;
        const lines = setupSteps(t, steps);
        const listings = countedListings(setup);
        return <details key={name} className="assistants__setup"
          onToggle={listings.length ? (toggle) => { if (toggle.currentTarget.open) for (const { event } of listings) trackAction(`${event}-shown`); } : undefined}>
          <summary className="settings-row">
            <span className="assistants__head"><span translate="no">{name}</span><span className="assistants__lead"><SetupText text={t(lead[0])} labels={lead[1]} address={address} onFollow={follow} /></span></span>
            <span className="settings-chevron" aria-hidden="true">›</span>
          </summary>
          <div className="assistants__setup-body">
            <p className="assistants__who"><SetupText text={t(who[0])} labels={who[1]} address={address} onFollow={follow} /></p>
            {lines.length > 0 && <ol className="add-by-email__steps">{lines.map(([key, labels]) => <li key={key}><SetupText text={t(key)} labels={labels} address={address} onFollow={follow} /></li>)}</ol>}
            {fallback && <p className="assistants__who assistants__fallback"><SetupText text={t(fallback[0])} labels={fallback[1]} address={address} onFollow={follow} /></p>}
          </div>
        </details>;
      })}
    </div>
    <p className="add-by-email__note">{t('assistants.how')}</p>
  </section>;
}

/** What to ask a connected assistant: first, to add the tracking numbers in the user's emails. */
function Uses() {
  const { t } = useI18n();
  return <section className="settings-group" aria-labelledby="assistants-uses"><h3 className="settings-group__title" id="assistants-uses">{t('assistants.uses')}</h3>
    <ul className="settings-box assistants__uses">
      <li><strong>{t('assistants.uses.email')}</strong> {t('assistants.uses.emailNote')}</li>
      <li>{t('assistants.uses.week')}</li>
      <li>{t('assistants.uses.where')}</li>
      <li>{t('assistants.uses.archive')}</li>
    </ul>
  </section>;
}

/**
 * The account's assistants, read each time Settings opens. `offer` is undefined until the server answers, and null
 * where no assistant can connect (404). A failed read leaves what was read before, and until there is something, says
 * so (`failed`) until `retry` reads again.
 */
export function useAssistants(apiAuth: ApiAuth | undefined, open: boolean) {
  const [offer, setOffer] = useState<{ userId: string; value: ApiAssistantsResponse | null } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!open || !apiAuth) return;
    let current = true;
    void readAssistants(apiAuth).then(
      (value) => { if (current) { setOffer({ userId: apiAuth.userId, value }); setFailed(null); } },
      () => { if (current) setFailed(apiAuth.userId); },
    );
    return () => { current = false; };
  }, [apiAuth, open, tries]);
  const value = !apiAuth ? null : offer?.userId === apiAuth.userId ? offer.value : undefined;
  return {
    offer: value,
    failed: value === undefined && failed !== null && failed === apiAuth?.userId,
    update: (next: ApiAssistantsResponse) => { if (apiAuth) setOffer({ userId: apiAuth.userId, value: next }); },
    retry: () => { setFailed(null); setTries((count) => count + 1); },
  };
}

/** What a connection may do, by whether it sees, adds, and edits, archives and deletes parcels. */
const SCOPE_TEXT: Record<string, MessageKey> = {
  read: 'assistants.scope.read',
  write: 'assistants.scope.write',
  edit: 'assistants.scope.edit',
  'read write': 'assistants.scope.both',
  'read edit': 'assistants.scope.readEdit',
  'write edit': 'assistants.scope.writeEdit',
  'read write edit': 'assistants.scope.all',
};

function scopeText(t: Translate, scopes: readonly ApiAssistantScope[]): string {
  const kinds = (['read', 'write', 'edit'] as const).filter((kind) => scopes.includes(`parcels:${kind}`));
  return t(SCOPE_TEXT[kinds.join(' ')] ?? 'assistants.scope.read');
}

function Connection({ connection, working, onRevoke }: {
  connection: ApiAssistantConnection;
  working: boolean;
  onRevoke: () => void;
}) {
  const { t, languageTag } = useI18n();
  const used = connection.lastUsedAt
    ? t('assistants.lastUsed', { time: localizedRelativeTime(connection.lastUsedAt, t, languageTag) })
    : t('assistants.neverUsed');
  const where = connection.redirectHost ? `${connection.redirectHost} · ` : '';
  return <div className="settings-row assistants__item">
    <span className="assistants__what"><strong>{connection.name}</strong><small>{where}{scopeText(t, connection.scopes)} · {used}</small></span>
    <button className="assistants__revoke" type="button" disabled={working} onClick={onRevoke}
      aria-label={t('assistants.revokeNamed', { name: connection.name })}>{t('assistants.disconnect')}</button>
  </div>;
}

/**
 * The assistants' page in Settings: the address to give an assistant, how to add Peek to each one, what to ask one, and
 * the ones connected, with whether the parcels they add are notified. Its first lines lead to the public page on connecting an assistant, in a tab of its own, which
 * says the same and more. Personal tokens have no screen: the server makes none while they are off. Until the server
 * answers, a placeholder stands under those lines, or the failed read and its retry.
 */
export function AssistantsPage({ apiAuth, offer, failed = false, onRetry, onChange, onBusy }: {
  apiAuth: ApiAuth;
  offer?: ApiAssistantsResponse;
  failed?: boolean;
  onRetry?: () => void;
  onChange: (next: ApiAssistantsResponse) => void;
  onBusy?: (busy: boolean) => void;
}) {
  const { t, locale } = useI18n();
  const intro = <p className="settings-description">{t('assistants.intro')} <a href={assistantsPath(locale)} target="_blank" rel="noopener">{t('assistants.page.link')}</a></p>;
  if (!offer) return <>{intro}<OfferWait label={t('assistants.row')} failed={failed} onRetry={() => onRetry?.()} /></>;
  return <AssistantsOffer apiAuth={apiAuth} offer={offer} intro={intro} onChange={onChange} onBusy={onBusy} />;
}

function AssistantsOffer({ apiAuth, offer, intro, onChange, onBusy }: {
  apiAuth: ApiAuth;
  offer: ApiAssistantsResponse;
  intro: ReactNode;
  onChange: (next: ApiAssistantsResponse) => void;
  onBusy?: (busy: boolean) => void;
}) {
  const { t } = useI18n();
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const assistants = offer.connections.filter((connection) => connection.kind === 'oauth');

  async function copy() {
    try { await navigator.clipboard.writeText(offer.mcpUrl); setCopied(true); }
    catch { /* It stays on screen to select by hand. */ }
  }

  async function run(work: () => Promise<ApiAssistantsResponse>) {
    if (working) return;
    setWorking(true); onBusy?.(true); setError(null);
    try {
      onChange(await work());
    } catch (reason) {
      setError(userErrorMessage(reason, t, 'assistants.failed'));
    } finally {
      setWorking(false); onBusy?.(false);
    }
  }
  const revoke = (id: string) => void run(async () => {
    await revokeAssistant(apiAuth, id);
    return { ...offer, connections: offer.connections.filter((connection) => connection.id !== id) };
  });
  const notify = offer.notifyAdded !== false;

  return <>
    {intro}
    {error && <p className="sheet__error" role="alert">{error}</p>}
    <section className="settings-group" aria-labelledby="assistants-address"><h3 className="settings-group__title" id="assistants-address">{t('assistants.address')}</h3>
      <PipPerch happy={copied}><div className="settings-box">
        <p className="add-by-email__address" translate="no">{offer.mcpUrl}</p>
        <button className="settings-row" type="button" onClick={() => void copy()}><Icon name={copied ? 'check' : 'copy'} />{t(copied ? 'inbox.copied' : 'inbox.copy')}</button>
      </div></PipPerch>
    </section>
    <Setups address={offer.mcpUrl} />
    <Uses />
    <section className="settings-group" aria-labelledby="assistants-connected"><h3 className="settings-group__title" id="assistants-connected">{t('assistants.connected')}</h3>
      <div className="settings-box">
        {assistants.length
          ? assistants.map((connection) => <Connection key={connection.id} connection={connection} working={working} onRevoke={() => revoke(connection.id)} />)
          : <p className="assistants__empty">{t('assistants.none')}</p>}
        {assistants.length > 0 && <button className="settings-row assistants__notify" type="button" role="switch" aria-checked={notify}
          aria-busy={working || undefined} disabled={working} onClick={() => void run(() => setAssistantsNotify(apiAuth, !notify))}>
          <Icon name="bell" /><span>{t('assistants.notify')}</span><span className="settings-switch" aria-hidden="true" />
        </button>}
      </div>
    </section>
  </>;
}
