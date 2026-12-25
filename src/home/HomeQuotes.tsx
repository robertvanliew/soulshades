import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { QUOTES as ALL } from '../components/Proof';
import { creditOf, eventOf, holderOf, media, MEDIA, pagePath, yearOf, type MediaSlug } from '../data/media';
import { copyrightLine, LICENSE_PATH } from '../lib/rights';
import { responsive } from '../lib/img';

/* Open on a quote that needs no editorial bracket; the Met quote follows. */
const QUOTES = [...ALL.slice(2), ...ALL.slice(0, 2)];

/** The museum label for a photo: what is on record, and nothing guessed. */
function labelOf(q: (typeof QUOTES)[number]) {
  const slug = (Object.keys(MEDIA) as MediaSlug[]).find(k => MEDIA[k].src === q.photo);
  const m = slug && media(slug);
  const ev = m ? eventOf(m) : q.when;
  return {
    name: ev.name, date: ev.date, place: ev.place, shows: q.shows,
    credit: m ? creditOf(m) : q.credit,
    rights: m ? (m.courtesy ? 'Shown with permission of its owner.' : copyrightLine(holderOf(m), yearOf(m))) : q.credit ? copyrightLine('DJ DX', 2026) : undefined,
    license: (m ? !m.courtesy : q.credit) ? `${LICENSE_PATH}${slug ? `?photo=${slug}` : ''}#request` : undefined,
    more: slug ? pagePath(slug) : undefined,
  };
}

const LABELS = QUOTES.map(labelOf);

/* Clients' words, each with the photo from that night and its label. One fades
   to the next, the letters never move, and it goes on by itself until a visitor
   takes over. The quotes stay verbatim (see Proof.tsx). */
export default function HomeQuotes() {
  const stage = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);
  const reduce = useReducedMotion();
  const q = QUOTES[i];
  const run = auto && !reduce;

  const show = useCallback((n: number) => setI((n + QUOTES.length) % QUOTES.length), []);
  const go = (d: number) => { setAuto(false); show(i + d); };

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    o.observe(stage.current!);
    return () => o.disconnect();
  }, []);

  // Time to read it twice, then the next one. Resting the pointer on it waits.
  useEffect(() => {
    if (!run || !seen || held) return;
    const t = setTimeout(() => show(i + 1), 3600 + q.text.length * 42);
    return () => clearTimeout(t);
  }, [run, seen, held, i, q.text.length, show]);

  return (
    <section className="mx-quotes" aria-labelledby="mx-quotes-title">
      <div className="mx-wrap mx-quotes-grid">
        <div className="mx-quotes-text">
          <h2 className="mx-h2 mx-h2--small" id="mx-quotes-title">What clients say</h2>
          <div ref={stage} className="mx-quote-stage" aria-live={run ? 'off' : 'polite'} onPointerEnter={e => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)}>
            {/* Every quote holds its place, so the page never moves when they change. */}
            {QUOTES.map((x, n) => (
              <figure key={x.text} className="mx-quote" data-on={n === i || undefined} aria-hidden={n !== i || undefined}>
                <blockquote>{x.text}</blockquote>
                <figcaption>
                  <span className="mx-quote-name">{x.name}</span>
                  <span className="mx-quote-org">{x.org}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mx-quote-nav">
            <button type="button" className="mx-round" onClick={() => go(-1)} aria-label="Previous quote">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" className="mx-round" onClick={() => go(1)} aria-label="Next quote">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
            {!reduce && (
              <button type="button" className="mx-round" onClick={() => setAuto(a => !a)} aria-label={auto ? 'Stop the quotes changing by themselves' : 'Let the quotes change by themselves'}>
                {auto
                  ? <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" /><rect x="9.5" y="2.5" width="3" height="11" /></svg>
                  : <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>}
              </button>
            )}
            <span className="mx-quote-count">{i + 1} of {QUOTES.length}</span>
          </div>
        </div>
        <figure className="mx-quote-photo">
          <div className="mx-quote-pic">
            <AnimatePresence initial={false}>
              <motion.img
                key={q.photo}
                {...responsive(q.photo, '(min-width: 1000px) 40vw, 100vw')}
                alt={q.photoAlt}
                style={{ objectPosition: q.focus }}
                loading="lazy"
                decoding="async"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              />
            </AnimatePresence>
          </div>
          <figcaption className="mx-labels">
            {LABELS.map((l, n) => (
              <span key={l.shows} className="mx-label" data-on={n === i || undefined} aria-hidden={n !== i || undefined}>
                <strong>{l.name}</strong>
                <span>{l.shows}</span>
                <span>{[l.place, l.date].filter(Boolean).join(', ')}</span>
                {(l.credit || l.rights) && <span className="mx-label-rights">{l.credit && `Photo: ${l.credit}. `}{l.rights}</span>}
                <span className="mx-label-links">
                  {l.more && <a href={l.more}>About this photo</a>}
                  {l.license && <a href={l.license}>License this photo</a>}
                </span>
              </span>
            ))}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
