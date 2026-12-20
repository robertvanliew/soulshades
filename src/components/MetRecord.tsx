import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

/* The details panel at the foot of the Met page and the booking pages, after the museum's own
   "Artwork Details": a list of records on the left, plain labelled facts on
   the right. Facts are from the museum's collection records. */

export type Source = { id: string; text: string; href: string };
export type Row = [label: string, value: ReactNode];

const out = { target: '_blank', rel: 'noopener' } as const;
const AMERICAN_WING: Row = ['Curatorial department', <a key="aw" href="https://www.metmuseum.org/about-the-met/collection-areas/the-american-wing" {...out}>The American Wing</a>];
const obj = (id: number, text: string) => <a href={`https://www.metmuseum.org/art/collection/search/${id}`} {...out}>{text}</a>;

export type RecordTab = { id: string; tab: string; rows: Row[] };
const RECORDS: RecordTab[] = [
  { id: 'diana', tab: 'Diana', rows: [
    ['Title', 'Diana'],
    ['Artist', 'Augustus Saint-Gaudens (American, Dublin 1848–1907 Cornish, New Hampshire)'],
    ['Founder', 'Cast by Preissmann Bauer & Co.'],
    ['Date', '1892–93, cast 1928'],
    ['Culture', 'American'],
    ['Medium', 'Bronze, gilt'],
    ['Dimensions', '101 3/4 × 53 1/2 × 14 1/8 in. (258.4 × 135.9 × 35.9 cm)'],
    ['Credit line', 'Rogers Fund, 1928'],
    ['Object number', obj(11998, '28.101')],
    AMERICAN_WING,
  ] },
  { id: 'loggia', tab: 'Laurelton Hall loggia', rows: [
    ['Title', 'Architectural Elements from Laurelton Hall, Oyster Bay, New York'],
    ['Designer', 'Louis C. Tiffany (American, New York 1848–1933 New York)'],
    ['Date', 'ca. 1905'],
    ['Geography', 'Made in Oyster Bay, New York, United States'],
    ['Culture', 'American'],
    ['Medium', 'Limestone, ceramic and Favrile glass'],
    ['Dimensions', '21 × 23 ft. (640.1 × 701 cm)'],
    ['Credit line', 'Gift of Jeannette Genius McKean and Hugh Ferguson McKean, in memory of Charles Hosmer Morse, 1978'],
    ['Object number', obj(133, '1978.10.1')],
    AMERICAN_WING,
  ] },
  { id: 'window', tab: 'Garden Landscape window', rows: [
    ['Title', '3-part Garden Landscape window for Linden Hall'],
    ['Designer', 'Agnes F. Northrop (American, Flushing, New York 1857–1953 New York)'],
    ['Maker', 'Tiffany Studios'],
    ['Date', '1912'],
    ['Medium', 'Leaded Favrile glass'],
    ['Dimensions', 'Center panel 124 × 82 in. (315 × 208.3 cm); side panels 88 3/4 × 81 5/8 in. (225.4 × 207.3 cm)'],
    ['Credit line', <>Purchase, Alan Gerry Gift, and other funds and gifts, 2023. {obj(899795, 'Full credit line')}</>],
    ['Object number', obj(899795, '2023.319a–r')],
    AMERICAN_WING,
  ] },
  { id: 'bank', tab: 'Branch Bank facade', rows: [
    ['Name', 'Facade of the Branch Bank of the United States'],
    ['Architect', <a key="t" href="https://en.wikipedia.org/wiki/Martin_E._Thompson" {...out}>Martin E. Thompson</a>],
    ['Date', '1824'],
    ['Geography', 'Wall Street, New York'],
    ['Today', 'One wall of the Charles Engelhard Court'],
  ] },
  { id: 'media', tab: 'Photos and video', rows: [
    ['Event', 'Baron Capital holiday party, December 16, 2026'],
    ['Performers', 'Julie Schatz, violin; DJ DX, DJ'],
    ['Credit', 'DJ DX / Soul Shades'],
    ['Rights', '© 2026 DJ DX. All rights reserved.'],
    ['Licensing', <a key="l" href="/media-license">Request a license</a>],
    ['Please note', 'Event details are first-hand. The museum, the client and the artists shown are not endorsing Soul Shades.'],
  ] },
];

export default function MetRecord({ sources, title = 'Artwork details', records = RECORDS }: { sources: Source[]; title?: string; records?: RecordTab[] }) {
  const tabs = [...records.map(r => ({ id: r.id, tab: r.tab })), { id: 'sources', tab: 'Sources' }];
  const [on, setOn] = useState(tabs[0].id);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  /* Source numbers in the text link to #source-n, which lives in a tab. */
  useEffect(() => {
    const show = () => {
      const { hash } = window.location;
      if (!/^#source-\d+$/.test(hash)) return;
      setOn('sources');
      requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector(hash)?.scrollIntoView({ block: 'center' })));
    };
    /* Clicking the same number twice doesn't change the hash, so listen for the click too. */
    const click = (e: MouseEvent) => { if ((e.target as Element).closest?.('a[href^="#source-"]')) setTimeout(show); };
    show();
    window.addEventListener('hashchange', show);
    document.addEventListener('click', click);
    return () => { window.removeEventListener('hashchange', show); document.removeEventListener('click', click); };
  }, []);

  const key = (e: KeyboardEvent) => {
    const i = tabs.findIndex(t => t.id === on);
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const { id } = tabs[(to + tabs.length) % tabs.length];
    setOn(id);
    refs.current[id]?.focus();
  };

  return (
    <section className="met-record" id="details" aria-labelledby="met-det">
      <div className="met-record-in">
        <h2 id="met-det">{title}</h2>
        <div className="met-record-grid">
          <div className="met-tabs" role="tablist" aria-labelledby="met-det" onKeyDown={key}>
            {tabs.map(t => (
              <button key={t.id} ref={el => { refs.current[t.id] = el; }} type="button" role="tab" id={`tab-${t.id}`} aria-controls={`panel-${t.id}`} aria-selected={on === t.id} tabIndex={on === t.id ? 0 : -1} onClick={() => setOn(t.id)}>{t.tab}</button>
            ))}
          </div>
          <div className="met-panels">
            {records.map(r => (
              <div key={r.id} role="tabpanel" id={`panel-${r.id}`} aria-labelledby={`tab-${r.id}`} data-on={on === r.id || undefined}>
                <dl>{r.rows.map(([k, v], i) => <div key={i}><dt>{k}:</dt> <dd>{v}</dd></div>)}</dl>
              </div>
            ))}
            <div role="tabpanel" id="panel-sources" aria-labelledby="tab-sources" data-on={on === 'sources' || undefined}>
              <ol>{sources.map((s, i) => <li key={s.id} id={`source-${i + 1}`}><a href={s.href} {...out}>{s.text}</a></li>)}</ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
