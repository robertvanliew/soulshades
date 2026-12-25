import { useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import CountUp from './CountUp';
import Reveal from './Reveal';
import { responsive } from '../lib/img';

const ArrowUpRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="7" y1="17" x2="17" y2="7" /><polyline points="8 7 17 7 17 16" />
  </svg>
);
const LongArrow = ({ flip = false }: { flip?: boolean }) => (
  <svg width="44" height="14" viewBox="0 0 44 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
    <line x1="1" y1="7" x2="43" y2="7" /><polyline points="36 1 43 7 36 13" />
  </svg>
);

type Stat = { num: string; label: string; href?: string; external?: boolean };
const STATS: Stat[] = [
  { num: '10M+', label: 'Views across TikTok & Instagram', href: 'https://www.tiktok.com/@soulshadesmusic', external: true },
  { num: '14', label: 'Releases', href: '#catalog' },
  { num: '1,000+', label: 'Guests at Contentsquare CX Circle', href: '#recent-booking' },
  { num: 'Ninja Tune', label: 'Featured Remix' },
];

/* Scroll-linked entrance, matched to the recognize.com recording: the cards
   start spread apart and faint, then rise and slide inward together as the
   grid scrolls up, locking into the cluster. Top row first, bottom row
   after. dx/dy are where each card starts relative to its resting place. */
const MOVE = [
  { dx: -56, dy: 70,  start: 0.0,  end: 0.5 },
  { dx: 56,  dy: 50,  start: 0.04, end: 0.55 },
  { dx: -64, dy: 150, start: 0.18, end: 0.85 },
  { dx: 64,  dy: 170, start: 0.24, end: 0.92 },
];

const WIDE = '(min-width: 901px)';
const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
/** Cards travel further sideways on wide screens. */
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true);

function StatCard({ s, n, progress, still }: { s: Stat; n: number; progress: MotionValue<number>; still: boolean }) {
  const wide = useWide();
  const m = wide ? MOVE[n] : { ...MOVE[n], dx: MOVE[n].dx * 0.5 };
  const t = useTransform(progress, [m.start, m.end], [0, 1], { clamp: true });
  const transform = useTransform(t, v => {
    const e = 1 - Math.pow(1 - v, 3); // ease-out cubic: fast start, soft landing
    return `translate(${m.dx * (1 - e)}px, ${m.dy * (1 - e)}px) scale(${0.96 + 0.04 * e})`;
  });
  const opacity = useTransform(t, [0, 0.55], [0, 1]);
  const inner = (
    <>
      {s.href && <span className="proof-arrow"><ArrowUpRight /></span>}
      <CountUp className="proof-num" value={s.num} />
      <span className="proof-label">{s.label}</span>
    </>
  );
  return (
    <motion.div className="proof-cell" style={still ? undefined : { transform, opacity }}>
      {s.href ? (
        <a className="proof-card" href={s.href} {...(s.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {inner}
        </a>
      ) : (
        <div className="proof-card">{inner}</div>
      )}
    </motion.div>
  );
}

/** `when` and `credit` are for photos without a record of their own in data/media.ts. */
type Quote = { text: string; name: string; org: string; photo: string; photoAlt: string; focus: string; event: string; shows: string; when: { name: string; date: string; place: string }; credit?: string };
const MET = { name: 'Baron Capital’s holiday party', date: 'December 16, 2026', place: 'The Metropolitan Museum of Art' };
const HUTONG = { name: 'Private event at Hutong NYC', date: 'November 21, 2026', place: 'Bloomberg Tower' };
const NAUTA = { name: 'NautaDutilh reception', date: 'June 2, 2026', place: '620 Loft & Garden, Rockefeller Center' };
export const QUOTES: Quote[] = [
  {
    // From Camille's email of December 21, 2026. "Our client" replaces "He".
    text: '[Our client] said you were the perfect fit for The Met and made a point of mentioning how lovely you both were and how sharp you looked.',
    name: 'Camille Baron',
    org: 'Scarlett Entertainment, on a holiday party at The Met',
    photo: '/met-museum-live-violin-and-dj-duo.jpg',
    photoAlt: 'Julie Schatz playing violin beside DJ DX at a white DJ booth under the Tiffany loggia at The Met',
    focus: '36% 50%',
    event: 'Holiday party · The Met',
    shows: 'Julie Schatz, violin, and DJ DX at the booth under the Tiffany loggia',
    when: MET,
  },
  {
    // From the host's thank-you email. The Hutong client is never named.
    text: 'Everyone loved the music and had a great time dancing! … [I] definitely would recommend you to any of my friends looking for a DJ and violin entertainment!',
    name: 'Event host',
    org: 'Private event at Hutong NYC',
    photo: '/hutong-nyc-dj-booth-private-event.jpg',
    photoAlt: 'DJ DX behind a glowing violet DJ booth with speakers and a keyboard, beside tall windows at Hutong in Bloomberg Tower, New York',
    focus: '50% 55%',
    event: 'Private event · Hutong NYC',
    shows: 'DJ DX at the booth, before live violin joined the set',
    when: HUTONG,
  },
  {
    text: "The music was just perfect and the vibe was great. I love the uniqueness of keyboard and violin together with DJing — I don't think there are a lot of DJs who come with this built into the duo.",
    name: 'Sue Krebs',
    org: 'NautaDutilh New York P.C.',
    photo: '/nautadutilh-soul-shades-violin-nyc.jpg',
    photoAlt: 'Julie Schatz playing violin beside the keyboard and DJ booth at NautaDutilh’s reception, 620 Loft & Garden rooftop, New York',
    focus: '50% 78%',
    event: 'NautaDutilh reception · 620 Loft & Garden',
    shows: 'Julie Schatz, violin, beside the keyboard and DJ booth',
    when: NAUTA,
    credit: 'DJ DX / Soul Shades',
  },
  {
    text: "Your performance set the tone for our event, and the addition of the violin amplified our guests' experience and made the evening memorable.",
    name: 'Anna Naraine',
    org: 'NautaDutilh New York P.C.',
    photo: '/nautadutilh-dj-dx-620-loft-garden-nyc.jpg',
    photoAlt: 'DJ DX in sunglasses and headphones beside his booth and keyboard on the 620 Loft & Garden rooftop, St. Patrick’s Cathedral behind',
    focus: '58% 62%',
    event: 'NautaDutilh reception · 620 Loft & Garden',
    shows: 'DJ DX on the rooftop, St. Patrick’s Cathedral behind',
    when: NAUTA,
  },
  {
    // DJ DX played this one without Julie, so the card says so.
    text: 'The music selection was well suited for the event, you read the crowd perfectly, and everyone had a great time.',
    name: 'Senior Office Manager',
    org: 'LS Power, on a DJ DX solo booking',
    photo: '/ls-power-dj-dx-midtown-office-reception-nyc.jpg',
    photoAlt: 'DJ DX in a plaid shirt and headphones mixing at a white booth, brass pendant lamps above and glass walls onto the Midtown skyline',
    focus: '50% 50%',
    event: 'LS Power reception · Midtown Manhattan',
    shows: 'DJ DX at the decks, a solo booking',
    when: { name: 'LS Power office reception', date: 'September 2026', place: 'Midtown Manhattan' },
  },
];

/* The light section: numbers in a two-by-two grid, then a client quote card with
   the event photo set into a curved corner. Layout after recognize.com. */
export default function Proof() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const q = QUOTES[i];
  const go = (d: number) => setI(v => (v + d + QUOTES.length) % QUOTES.length);
  const gridRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: gridRef, offset: ['start 95%', 'start 35%'] });

  return (
    <section className="proof" aria-labelledby="proof-title">
      <div className="proof-inner">
        <div className="proof-numbers">
          <Reveal className="proof-head">
            <span className="proof-kicker">Track record</span>
            <h2 className="proof-title" id="proof-title">
              <span className="proof-wordmark" role="img" aria-label="Soul Shades">
                <span className="proof-wm-soul" aria-hidden="true">Soul</span>{' '}
                <span className="proof-wm-shades" aria-hidden="true">Shades</span>
              </span>{' '}
              <span className="proof-by">by the numbers</span>
            </h2>
          </Reveal>

          <div className="proof-grid" ref={gridRef}>
            {STATS.map((s, n) => (
              <StatCard key={s.num} s={s} n={n} progress={scrollYProgress} still={!!reduce} />
            ))}
          </div>
        </div>

        <Reveal className="quote-card" duration={0.9}>
          <div className="quote-body">
            <h2 className="quote-heading">What clients say</h2>
            <svg className="quote-mark" width="44" height="34" viewBox="0 0 44 34" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 3C9 6 3 13 3 22a8 8 0 1 0 8-8c-1 0-2 .2-3 .5C9 9 13 6 18 5M41 3c-9 3-15 10-15 19a8 8 0 1 0 8-8c-1 0-2 .2-3 .5C32 9 36 6 41 5" />
            </svg>
            <div className="quote-stage" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.figure
                  key={i}
                  className="quote-fig"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)', transform: 'translateY(8px)' }}
                  animate={reduce ? { opacity: 1 } : { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0px)' }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)', transform: 'translateY(-6px)' }}
                  transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <blockquote className="quote-text">{q.text}</blockquote>
                  <figcaption className="quote-cite">
                    <strong>{q.name}</strong>
                    <span>{q.org}</span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>
            <div className="quote-nav">
              <button type="button" className="quote-btn" onClick={() => go(-1)} aria-label="Previous testimonial"><LongArrow flip /></button>
              <button type="button" className="quote-btn" onClick={() => go(1)} aria-label="Next testimonial"><LongArrow /></button>
              <span className="quote-count" aria-hidden="true">{i + 1} / {QUOTES.length}</span>
            </div>
          </div>
          <figure className="quote-photo">
            {/* Each testimonial brings its own photo; they crossfade with the quote. */}
            <AnimatePresence initial={false}>
              <motion.img
                key={q.photo}
                {...responsive(q.photo, '(min-width: 901px) 460px, 100vw')}
                alt={q.photoAlt}
                width={1600}
                height={2133}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: q.focus }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0.2 : 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
              />
            </AnimatePresence>
            <figcaption>{q.event}</figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
