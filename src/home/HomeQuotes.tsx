import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { QUOTES as ALL } from '../components/Proof';
import { responsive } from '../lib/img';

/* Open on a quote that needs no editorial bracket; the Met quote follows. */
const QUOTES = [...ALL.slice(2), ...ALL.slice(0, 2)];

/* Clients' words, set large like a quotation on a gallery wall, each with the
   photo from that night. The quotes stay verbatim (see Proof.tsx). */
export default function HomeQuotes() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const q = QUOTES[i];
  const go = (d: number) => setI(n => (n + d + QUOTES.length) % QUOTES.length);
  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, filter: 'blur(6px)' }, animate: { opacity: 1, filter: 'blur(0px)' }, exit: { opacity: 0, filter: 'blur(6px)' } };

  return (
    <section className="mx-quotes" aria-labelledby="mx-quotes-title">
      <div className="mx-wrap mx-quotes-grid">
        <div className="mx-quotes-text">
          <h2 className="mx-h2 mx-h2--small" id="mx-quotes-title">What clients say</h2>
          <div className="mx-quote-stage" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure key={i} className="mx-quote" transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }} {...fade}>
                <blockquote>{q.text}</blockquote>
                <figcaption>
                  <span className="mx-quote-name">{q.name}</span>
                  <span className="mx-quote-org">{q.org}</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="mx-quote-nav">
            <button type="button" className="mx-round" onClick={() => go(-1)} aria-label="Previous quote">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" className="mx-round" onClick={() => go(1)} aria-label="Next quote">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
            <span className="mx-quote-count">{i + 1} of {QUOTES.length}</span>
          </div>
        </div>
        <figure className="mx-quote-photo">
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
          <figcaption>{q.event}</figcaption>
        </figure>
      </div>
    </section>
  );
}
