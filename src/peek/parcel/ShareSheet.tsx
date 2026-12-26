import { useEffect, useId, useState } from 'react';
import { Icon } from '../../components/Icon';
import { useI18n, type MessageKey } from '../../i18n';
import { trackAction } from '../../lib/analytics';
import type { FromShop, ParcelWithEvents } from '../../types';
import { shopReason } from '../../lib/shopShown';
import { linkNote, noteLink, useLinkNote, type ShareWords } from '../deviceNotes';
import {
  cleanLinkText,
  MAX_GIFT_FROM_LENGTH,
  MAX_GIFT_NOTE_LENGTH,
  parcelLinkErrorKey,
  updateParcelLink,
  type ParcelLinkChanges,
  type ParcelLinkView,
  type ParcelShare,
  type ParcelShareClient,
} from '../links';
import { parcelShareURL } from '../route';
import { Glyph } from './glyphs';
import { copyText, shareParcelLink } from './share';
import { SharePreview } from './SharePreview';
import { Sheet, SwitchRow } from './Sheet';

const NO_WORDS: ShareWords = { name: false, note: '', from: '' };

/** The words a link was shared with, as the sheet edits them. */
const sharedWords = (gift: NonNullable<ParcelLinkChanges['giftWords']>): ShareWords => ({
  name: !!gift.name, ...(gift.shop ? { shop: true } : {}), note: gift.note ?? '', from: gift.from ?? '', ...(gift.early ? { early: true } : {}),
});

/** A gift's words as its link carries them: the parcel's name and shop when their switches are on. */
const giftWordsOf = (words: ShareWords, name: string | null, shop: FromShop | null): NonNullable<ParcelLinkChanges['giftWords']> => ({
  name: words.name && name ? name : null, note: cleanLinkText(words.note, MAX_GIFT_NOTE_LENGTH), from: cleanLinkText(words.from, MAX_GIFT_FROM_LENGTH),
  ...(words.shop && shop ? { shop: shop.name } : {}),
  ...(words.early ? { early: true } : {}),
});

/** What `next` changes of `before`. */
const changesOf = <T extends object>(before: T, next: T) => Object.fromEntries(Object.entries(next)
  .filter(([key, value]) => value !== before[key as keyof T])) as Partial<T>;

interface Settings { showNumber: boolean; gift: boolean }

/**
 * The share sheet: what the link shows, as the other person will see it, the
 * switches that change it, the link, and the way to stop sharing. Gift words
 * are saved before handing out the link and released only after delivery.
 */
function ShareSheetView({ title, parcel, linkId, settings, loading, stopped, stoppedLine, pendingLine, name, shop, worksUntil, words,
  onWords, onChange, onLink, onStop, onAgain, onAccount, onClose }: {
  title: string;
  parcel: ParcelWithEvents;
  /** The link, once there is one. */
  linkId: string | null;
  settings: Settings;
  /** The link's state is being read. */
  loading: boolean;
  /** Sharing was stopped: the sheet says so and offers the way back. */
  stopped: boolean;
  stoppedLine: string;
  /** What stands in the link's place while there is none. */
  pendingLine: string;
  /** The name the link can carry. A parcel without a name has no such choice. */
  name: string | null;
  /**
   * The shop the link can name. A parcel without a shop has no such choice, and its link names none: a shop that comes
   * later waits for its switch.
   */
  shop: FromShop | null;
  /** The day the link stops working, for a link Peek forgets by itself: "30 oct". */
  worksUntil?: string | null;
  words: ShareWords;
  onWords: (words: ShareWords) => void;
  /** Saves a switch. A rejection puts the switch back and says so. */
  onChange: (changes: Settings) => Promise<void>;
  /** The link to hand out, made now when there is none yet, and whether it is a gift's. */
  onLink: (giftWords?: ParcelLinkChanges['giftWords']) => Promise<Pick<ParcelShare, 'id' | 'gift'>>;
  onStop: () => Promise<void>;
  /** Absent where sharing again simply makes a new link. */
  onAgain?: () => Promise<void>;
  /** Leaves the sheet to sign in: a link from an account works for as long as it is shared. */
  onAccount?: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const fields = useId();
  const [saving, setSaving] = useState<Partial<Settings>>({});
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const [said, setSaid] = useState<MessageKey | null>(null);
  // What is being typed, spaces and all: the device keeps the words clean, which would eat a space between two of them.
  const [typed, setTyped] = useState({ note: words.note, from: words.from });
  const note = (cleanLinkText(typed.note, MAX_GIFT_NOTE_LENGTH) ?? '') === words.note ? typed.note : words.note;
  const from = (cleanLinkText(typed.from, MAX_GIFT_FROM_LENGTH) ?? '') === words.from ? typed.from : words.from;
  function write(field: 'note' | 'from', value: string) {
    setTyped({ note, from, [field]: value });
    onWords({ ...words, [field]: value });
  }
  const shown = { ...settings, ...saving };
  // One change at a time: a later answer must not be overtaken by an earlier one, nor a switch save a link being stopped.
  const pending = working || Object.keys(saving).length > 0;
  const carried = {
    name: words.name && name ? name : null, shop: words.shop && shop ? shop.name : null,
    note: shown.gift ? words.note : null, from: shown.gift ? words.from : null,
  };
  // The shop's switch is counted each time the sheet offers it.
  const offered = !stopped && shop ? shopReason(shop) : null;
  useEffect(() => { if (offered) trackAction('parcel-link-shop-shown', undefined, undefined, offered); }, [offered]);
  const address = linkId ? parcelShareURL(linkId, shown.gift ? {} : carried) : null;

  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(null), 4_000);
    return () => clearTimeout(timer);
  }, [said]);

  async function change(field: keyof Settings, value: boolean) {
    if (pending) return;
    setError(null);
    setSaving((current) => ({ ...current, [field]: value }));
    try {
      await onChange({ ...shown, [field]: value });
    } catch (reason) {
      const key = parcelLinkErrorKey(reason);
      setError(key === 'error.generic' ? 'share.failed' : key);
    } finally {
      setSaving((current) => {
        const { [field]: saved, ...rest } = current;
        void saved;
        return rest;
      });
    }
  }

  async function run(action: () => Promise<void>) {
    if (pending) return;
    setWorking(true);
    setError(null);
    try {
      await action();
    } catch (reason) {
      const key = parcelLinkErrorKey(reason);
      setError(key === 'error.generic' ? 'share.failed' : key);
    } finally {
      setWorking(false);
    }
  }

  const handOut = (how: 'share' | 'copy') => run(async () => {
    const link = await onLink(shown.gift ? giftWordsOf(words, name, shop) : undefined);
    const url = parcelShareURL(link.id, link.gift ? {} : carried);
    if (how === 'share') {
      const outcome = await shareParcelLink(url);
      if (outcome === 'copied') setSaid('link.copied');
      if (outcome === 'failed') setError('link.shareFailed');
      return;
    }
    const copied = await copyText(url);
    trackAction('parcel-link-share', copied ? 'success' : 'error');
    if (copied) setSaid('link.copied');
    else setError('link.shareFailed');
  });

  return <Sheet title={title} className="peeks-share" onClose={onClose}>{(dismiss) => <>
    {stopped ? <>
      <p className="peeks__note" role="status"><Glyph name="info" />{stoppedLine}</p>
      {error && <p className="sheet__error" role="alert">{t(error)}</p>}
      {onAgain && <div className="peeks__actions">
        <button type="button" className="button button--primary" disabled={working} onClick={() => void run(onAgain)}>{t('share.again')}</button>
      </div>}
    </> : <>
      <SharePreview parcel={parcel} name={carried.name} shop={carried.shop} showNumber={shown.showNumber} gift={shown.gift}
        early={shown.gift && words.early ? { note: cleanLinkText(note, MAX_GIFT_NOTE_LENGTH), from: cleanLinkText(from, MAX_GIFT_FROM_LENGTH) } : undefined} />
      <div className="peeks-switches peeks-switches--joined">
        <SwitchRow icon={<Glyph name="receipt" />} title={t('share.number.title')} hint={t('share.number.hint')}
          checked={shown.showNumber} disabled={loading || working} busy={'showNumber' in saving} onChange={(value) => void change('showNumber', value)} />
        {name && <SwitchRow icon={<Glyph name="pencil" />} title={t('share.name.title')} value={name}
          checked={words.name} disabled={loading} onChange={(value) => onWords({ ...words, name: value })} />}
        {shop && <SwitchRow icon={<Icon name="storefront" />} title={t('share.shop.title')} value={shop.name}
          checked={!!words.shop} disabled={loading} onChange={(value) => {
            if (value) trackAction('parcel-link-shop-on', undefined, undefined, shopReason(shop));
            onWords({ ...words, shop: value });
          }} />}
        <SwitchRow icon={<Icon name="gift" />} title={t('share.gift.title')}
          checked={shown.gift} disabled={loading || working} busy={'gift' in saving} onChange={(value) => void change('gift', value)} />
      </div>
      {shown.gift && <div className="peeks-gift">
        <label htmlFor={`${fields}-note`}>{t(words.early ? 'share.gift.noteNow' : 'share.gift.note')}</label>
        <textarea id={`${fields}-note`} rows={2} maxLength={MAX_GIFT_NOTE_LENGTH} value={note} autoComplete="off"
          aria-describedby={`${fields}-private`} onChange={(event) => write('note', event.target.value)} />
        <label className="peeks-gift__early">
          <input type="checkbox" checked={!!words.early} onChange={(event) => onWords({ ...words, early: event.target.checked || undefined })} />
          <span>{t('share.gift.early')}</span>
        </label>
        <label htmlFor={`${fields}-from`}>{t('share.gift.from')}</label>
        <input id={`${fields}-from`} type="text" maxLength={MAX_GIFT_FROM_LENGTH} value={from} autoComplete="off"
          onChange={(event) => write('from', event.target.value)} />
        <small id={`${fields}-private`}>{t(words.early ? 'share.gift.privateEarly' : 'share.gift.private')}</small>
      </div>}
      <div className="peeks-link" aria-busy={loading || undefined}>
        {address
          ? <span className="peeks-link__address" aria-label={t('share.address')}>{address.replace(/^https?:\/\//, '')}</span>
          : <span className="peeks-link__pending">{loading ? '…' : pendingLine}</span>}
        <button type="button" className="peeks-link__copy" disabled={loading || pending} onClick={() => void handOut('copy')}><Icon name="copy" /><span>{t('detail.copy')}</span></button>
      </div>
      {error && <p className="sheet__error" role="alert">{t(error)}</p>}
      <div className="peeks__actions">
        <button type="button" className="button button--primary" disabled={loading || pending} onClick={() => void handOut('share')}><Icon name="share" /><span>{t('share.action')}</span></button>
      </div>
      {(worksUntil || linkId) && <div className="peeks__foot">
        {worksUntil && <p>
          {t('share.works.until', { date: worksUntil })}
          {onAccount && <> · <button type="button" onClick={() => { dismiss(); onAccount(); }}>{t('share.works.account')}</button></>}
        </p>}
        {linkId && <button type="button" className="peeks__stop" disabled={pending} onClick={() => void run(onStop)}>{t('share.stop')}</button>}
      </div>}
    </>}
    <p className="peeks__said" role="status" data-empty={!said || undefined}>{said && <><Icon name="check" />{t(said)}</>}</p>
  </>}</Sheet>;
}

/**
 * Sharing a looked-up parcel, for the device that holds its owner key. The
 * switches are saved at once, and the page takes the answer.
 */
export function LinkShareSheet({ linkId, ownerKey, view, name, shop, worksUntil, onChanged, onAccount, onClose }: {
  linkId: string;
  ownerKey: string;
  view: ParcelLinkView;
  /** The name this device has for the parcel. */
  name: string | null;
  /** The shop this device keeps for the parcel. */
  shop: FromShop | null;
  /** The day Peek forgets the parcel, once its journey is over: "30 oct". */
  worksUntil: string | null;
  onChanged: (view: ParcelLinkView) => void;
  /** Offered to a visitor. */
  onAccount?: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const words = useLinkNote(linkId).share ?? (view.link.giftWords ? sharedWords(view.link.giftWords) : NO_WORDS);
  const { link, parcel } = view;

  async function save(changes: ParcelLinkChanges, event: 'parcel-link-share-change' | 'parcel-link-share-stop') {
    try {
      onChanged(await updateParcelLink(linkId, ownerKey, changes));
      trackAction(event, 'success');
    } catch (error) {
      trackAction(event, 'error');
      throw error;
    }
  }

  return <ShareSheetView
    title={t('share.title')}
    parcel={parcel}
    linkId={linkId}
    settings={{ showNumber: link.showNumber === true, gift: link.gift === true }}
    loading={false}
    stopped={link.shared === false}
    stoppedLine={t('share.stopped.owner')}
    pendingLine=""
    name={name}
    shop={shop}
    worksUntil={worksUntil}
    words={words}
    onWords={(next) => noteLink(linkId, { share: next })}
    onChange={(next) => save({
      ...(next.showNumber !== (link.showNumber === true) ? { showNumber: next.showNumber } : {}),
      ...(next.gift !== (link.gift === true) ? { gift: next.gift } : {}),
    }, 'parcel-link-share-change')}
    onLink={async (giftWords) => {
      if (giftWords) await save({ giftWords }, 'parcel-link-share-change');
      return { id: linkId, gift: link.gift === true };
    }}
    onStop={() => save({ shared: false }, 'parcel-link-share-stop')}
    onAgain={() => save({ shared: true }, 'parcel-link-share-change')}
    onAccount={onAccount}
    onClose={onClose}
  />;
}

/**
 * Sharing one of an account's parcels. The link is made when the person
 * shares or copies it, not when the sheet opens: until then nothing about the
 * parcel can be reached from outside the account.
 */
export function AccountShareSheet({ parcel, client, onClose }: {
  parcel: ParcelWithEvents;
  client: ParcelShareClient;
  onClose: () => void;
}) {
  const { t } = useI18n();
  // `unread`: the link's state could not be read, so the parcel may have one whose switches this sheet doesn't show.
  const [state, setState] = useState<{ link: ParcelShare | null; loading: boolean; stopped: boolean; unread?: boolean }>({ link: null, loading: true, stopped: false });
  // What the next link will show, chosen before there is one.
  const [chosen, setChosen] = useState<Settings>({ showNumber: false, gift: false });
  // The switches and words the owner changed, all that is sent while the state is unread: a gift's link stays one, with its words.
  const [changed, setChanged] = useState<Partial<Settings>>({});
  const [edited, setEdited] = useState<Partial<ShareWords>>({});
  const [draft, setDraft] = useState<ShareWords>(NO_WORDS);
  const noted = useLinkNote(state.link?.id ?? null).share;
  const words = state.link ? noted ?? (state.link.giftWords ? sharedWords(state.link.giftWords) : draft) : draft;
  const name = parcel.label.trim() || null;

  useEffect(() => {
    let disposed = false;
    client.current(parcel.id).then((link) => {
      if (disposed) return;
      setState({ link, loading: false, stopped: false });
      if (link) setChosen({ showNumber: link.showNumber, gift: link.gift });
    }, () => {
      // Without an answer the sheet offers what it can: sharing makes or finds the link.
      if (!disposed) setState({ link: null, loading: false, stopped: false, unread: true });
    });
    return () => { disposed = true; };
  }, [client, parcel.id]);

  function took(link: ParcelShare, kept: ShareWords): ParcelShare {
    setState({ link, loading: false, stopped: false });
    setChosen({ showNumber: link.showNumber, gift: link.gift });
    if (!noted) noteLink(link.id, { share: kept });
    return link;
  }

  const share = async (settings: Settings & Pick<ParcelLinkChanges, 'giftWords'>) => took(await client.share(parcel, settings), words);

  /** Shares a link that could not be read: its answer says whether it is a gift's, and the words it had, which only those edited replace. */
  async function shareUnread(): Promise<ParcelShare> {
    const link = await client.share(parcel, changed);
    const kept = { ...linkNote(link.id).share ?? (link.giftWords ? sharedWords(link.giftWords) : NO_WORDS), ...edited };
    return took(link.gift ? await client.share(parcel, { giftWords: giftWordsOf(kept, name, parcel.fromShop ?? null) }) : link, kept);
  }

  return <ShareSheetView
    title={name ? t('share.titleNamed', { name }) : t('share.title')}
    parcel={parcel}
    linkId={state.link?.id ?? null}
    settings={chosen}
    loading={state.loading}
    stopped={false}
    stoppedLine=""
    pendingLine={t(state.stopped ? 'share.stopped.account' : 'share.pending')}
    name={name}
    shop={parcel.fromShop ?? null}
    words={words}
    onWords={(next) => {
      if (state.link) return noteLink(state.link.id, { share: next });
      setEdited((before) => ({ ...before, ...changesOf(words, next) }));
      setDraft(next);
    }}
    onChange={async (next) => {
      if (state.link) return void await share(next);
      setChanged((before) => ({ ...before, ...changesOf(chosen, next) }));
      setChosen(next);
    }}
    onLink={async (giftWords) => {
      if (state.unread) return shareUnread();
      return giftWords ? share({ ...chosen, giftWords }) : state.link ?? share(chosen);
    }}
    onStop={async () => {
      await client.stop(parcel.id);
      setDraft(words);
      setState({ link: null, loading: false, stopped: true });
    }}
    onClose={onClose}
  />;
}
