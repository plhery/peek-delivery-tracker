import type { ReactNode } from 'react';
import { carrierBrand } from '../../lib/carrierBrand';
import { SENT_CARD_READERS, SENT_CARD_WITHHELD } from '../earlyRead';
import { SharedLine } from './AboveCard';
import { CardFace } from './Card';
import { Shell } from './Frame';
import { MapFrame } from './MapFrame';
import type { SentCard, SentFace, SentLine } from './sentCard';

/** A line as it was sent: its words, or its room while only the page can write them. */
function line(sent: SentLine, key?: number) {
  return typeof sent === 'string' ? sent : <span key={key} className="peekp-shape" aria-hidden="true">{sent.shape}</span>;
}

/** The card's columns as the page draws them on a phone or a wide screen. */
function Columns({ face, layout: { figure, beside } }: { face: SentFace; layout: SentFace['phone'] }) {
  return <div className="peekp-columns" data-beside={beside || undefined}>
    <div className="peekp-column">
      <SharedLine>{line(face.shared)}</SharedLine>
      <CardFace early stage={face.stage} written={face.written} returning={face.returning} sentBack={face.sentBack} toPoint={face.toPoint} carrier={face.carrier}
        delivery={face.delivery} headline={face.headline} name={null} detail={face.detail && line(face.detail)} detailMuted={face.detailMuted}
        notes={face.notes.map(line)} changed={face.changed && <span className="peekp-card__note">{face.changed}</span>}
        flag={face.flag && { reason: face.flag.reason, words: line(face.flag.words) }} outage={face.outage} figure={figure} number={null}
        settled={false} map={figure === 'map' ? () => <MapFrame shape="card" /> : undefined} />
    </div>
    {beside && <div className="peekp-column"><MapFrame shape="tile" /></div>}
  </div>;
}

/**
 * A parcel's page as the server sends it, with the card in it: at the place and in the words of the card the page draws
 * once it has read the parcel (`EarlyParcel`, `ParcelPage`), which takes over. The server knows neither the width of the
 * screen nor who opens the page, so it sends each card that differs, and `instead`, what a reader no card was written for
 * sees: the stylesheet picks by the mark of the page's first script (`EARLY_READ_BOOTSTRAP`), and the page, once alive,
 * keeps only the `reader`'s own.
 */
export function SentPage({ card, reader, onHome, instead }: { card: SentCard; reader?: string; onHome: () => void; instead: ReactNode }) {
  const others = SENT_CARD_READERS.filter((other) => !card.faces.some(({ readers }) => readers.includes(other)));
  return <Shell onHome={onHome} title={null} entrance="direct">
    {card.faces.filter(({ readers }) => !reader || readers.includes(reader)).map((face) => {
      const { phone, wide } = face;
      return <div key={face.readers[0]} className="peekp-sent" data-readers={face.readers.join(' ')} style={carrierBrand(face.carrier).style}>
        {phone.figure === wide.figure && phone.beside === wide.beside ? <Columns face={face} layout={phone} /> : <>
          <div className="peekp-sent__phone"><Columns face={face} layout={phone} /></div>
          <div className="peekp-sent__wide"><Columns face={face} layout={wide} /></div>
        </>}
      </div>;
    })}
    {!reader && <div className="peekp-sent__instead" data-readers={[SENT_CARD_WITHHELD, ...others].join(' ')}>{instead}</div>}
  </Shell>;
}
