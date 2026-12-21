import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { EVENTS, MEDIA, media, mediaSchema, type MediaSlug } from '../data/media';
import { responsive } from '../lib/img';
import { SITE } from '../lib/rights';
import { trackEvent } from '../lib/analytics';
import { MediaGroup, MediaTile, useOpenMedia } from './MediaViewer';
import CountUp from './CountUp';
import Reveal from './Reveal';
import { useBookingDialog } from './BookingDialog';

/* "Where We've Played": a row of event cards led by a photo; the chosen one
   opens below as a wall of photos and video with the facts beside the story.
   Every event is in the page's HTML (the others are only hidden), so search
   engines read all of them. Clients are named with their OK (see
   djdx-website-new src/data/events.ts).

   The photos and clips themselves are described in src/data/media.ts. */

type Gig = {
  id: string;
  href: string;
  /** Link label; set for write-ups that live on another site. */
  hrefLabel?: string;
  external?: boolean;
  date: string;
  title: string;
  venue: string;
  sub: string;
  specs: [string, string][];
  viewerLabel: string;
  /** The photo on the event's card. */
  card: { src: string; alt: string; focus?: string };
  /** The wall. Four tiles: wide, two squares, one tall. Three: equal columns. */
  shots: MediaSlug[];
};

const GIGS: Gig[] = [
  // The Met, December 16, 2026. Baron Capital agreed to be named, never linked.
  {
    id: 'met',
    href: '/events/live-violin-the-met-engelhard-court',
    hrefLabel: 'See the night and a guide to the room',
    date: 'December 16, 2026',
    title: 'Holiday Party',
    venue: 'The Met',
    sub: 'Julie Schatz walked the Charles Engelhard Court with her violin, between the sculpture and the reflecting pool, while DJ DX ran the music from under the Tiffany loggia.',
    specs: [
      ['Client', 'Baron Capital'],
      ['Venue', 'The Metropolitan Museum of Art, American Wing'],
      ['Area', 'Fifth Avenue, Manhattan'],
      ['Set', 'DJ set with live violin'],
    ],
    viewerLabel: 'Holiday party at The Met: photos and video',
    card: { src: '/met-museum-soul-shades-booth-tiffany-loggia.jpg', alt: media('booth-and-tiffany-windows').alt },
    shots: ['the-met-engelhard-court-reception', 'booth-and-tiffany-windows', 'violin-by-the-reflecting-pool', 'live-violin-in-the-court'],
  },
  // Hutong, November 21, 2026. Facts from djdxmusic src/data/venues.ts and
  // showcase.ts: private event, Bloomberg Tower, Julie on violin confirmed by
  // the owner. The client is not named (no permission). The full photo and
  // video set lives on DJ DX's Hutong venue page, so this links there.
  {
    id: 'hutong',
    href: 'https://djdxmusic.com/venues/hutong-nyc',
    hrefLabel: 'Every photo and clip on djdxmusic.com',
    external: true,
    date: 'November 21, 2026',
    title: 'Private Event',
    venue: 'Hutong NYC',
    sub: 'Julie Schatz on live violin over DJ DX’s set at a private event inside Bloomberg Tower. Speeches on the mic first, then a dance floor that filled the room in front of the bar.',
    specs: [
      ['Event', 'Private event'],
      ['Venue', 'Hutong, Bloomberg Tower, 731 Lexington Avenue'],
      ['Area', 'Midtown Manhattan'],
      ['Set', 'DJ set with live violin'],
    ],
    viewerLabel: 'Private event at Hutong NYC: photos and video',
    card: { src: '/hutong-nyc-dj-booth-private-event.jpg', alt: media('hutong-booth').alt },
    shots: ['hutong-violin-over-the-set', 'hutong-booth', 'hutong-dance-floor'],
  },
  {
    id: 'contentsquare',
    href: '/events/contentsquare-cx-circle-nyc',
    date: 'October 13, 2026',
    title: 'Contentsquare CX Circle NYC',
    venue: 'The Glasshouse',
    sub: 'DJ DX and Julie Schatz played the evening reception of Contentsquare’s customer-experience conference, as the sun went down over the Hudson behind the booth.',
    specs: [
      ['Client', 'Contentsquare'],
      ['Venue', 'The Glasshouse, Hell’s Kitchen, Manhattan'],
      ['Guests', '1,000+'],
      ['Set', 'Evening reception, 5 to 7 pm'],
    ],
    viewerLabel: 'Contentsquare CX Circle at The Glasshouse: photos and video',
    card: { src: '/glasshouse-dj-dx-contentsquare-nyc.jpg', alt: 'DJ DX in headphones mixing on a turntable at The Glasshouse, New York, with the Hudson at dusk behind him, Contentsquare CX Circle NYC 2026' },
    shots: ['cx-circle-reception', 'the-glasshouse-nyc', 'glasshouse-booth'],
  },
  {
    id: 'nautadutilh',
    href: '/events/nautadutilh-620-loft-garden',
    date: 'June 2026',
    title: 'NautaDutilh Reception',
    venue: '620 Loft & Garden',
    sub: 'Julie Schatz on live violin over DJ DX’s set for a corporate rooftop reception, steps from Rockefeller Center with St. Patrick’s Cathedral as the backdrop.',
    specs: [
      ['Client', 'NautaDutilh New York P.C.'],
      ['Venue', '620 Loft & Garden, Rockefeller Center'],
      ['Guests', '175'],
      ['Set', 'DJ set with live violin'],
    ],
    viewerLabel: 'NautaDutilh reception at 620 Loft & Garden: photos and video',
    card: { src: '/nautadutilh-violin-skyline-nyc.jpg', alt: media('rooftop-violin').alt, focus: '50% 84%' },
    shots: ['nautadutilh-group-photo', 'rooftop-violin', 'rooftop-dj-dx', 'rooftop-after-dark'],
  },
];

/** Everything we have from an event, the wall's picks first. */
const allOf = (g: Gig) => [...new Set([...g.shots, ...(Object.keys(MEDIA) as MediaSlug[]).filter(s => media(s).event === g.id)])];
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const WALL = GIGS.map(g => {
  const slugs = allOf(g);
  const clips = slugs.filter(s => media(s).kind === 'video').length;
  return { slugs, clips, photos: slugs.length - clips };
});

/** Licence and credit for the pictures shown here: Google reads them page by page. */
const MEDIA_LD = { '@context': 'https://schema.org', '@graph': GIGS.flatMap(g => g.shots).map(s => mediaSchema(s, `${SITE}/`)).filter(Boolean) };

function ViewAll({ slug, n }: { slug: MediaSlug; n: number }) {
  const open = useOpenMedia();
  return <button type="button" className="ev-all" aria-haspopup="dialog" onClick={e => { e.currentTarget.focus(); open(slug); }}>View all {n}</button>;
}

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}><path d="M4 12h16M13 5l7 7-7 7" /></svg>
);

export default function RecentBookings() {
  const openBooking = useBookingDialog();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const rail = useRef<HTMLDivElement>(null);

  const select = (i: number, via: string) => {
    setActive(i);
    trackEvent('event_select', { event: GIGS[i].id, via });
    const el = rail.current, t = tabs.current[i]?.parentElement;
    if (el && t && el.scrollWidth > el.clientWidth + 1) el.scrollTo({ left: t.offsetLeft - 20, behavior: 'smooth' });
  };
  /** The phone arrows. After a swipe has left the chosen card out of view, the
      first tap picks the card on screen instead of jumping back. */
  const step = (d: 1 | -1) => {
    const el = rail.current;
    const slots = tabs.current.map(t => t?.parentElement);
    const inView = (s?: HTMLElement | null) => !!el && !!s && s.offsetLeft >= el.scrollLeft - 8 && s.offsetLeft + s.offsetWidth <= el.scrollLeft + el.clientWidth + 8;
    const seen = slots.findIndex(inView);
    select(seen < 0 || inView(slots[active]) ? (active + d + GIGS.length) % GIGS.length : seen, 'arrow');
  };
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (active + d + GIGS.length) % GIGS.length;
    select(n, 'keyboard');
    tabs.current[n]?.focus({ preventScroll: true });
  };

  // A shared photo link shows that photo's event behind the viewer.
  useEffect(() => {
    const slug = window.location.hash.replace('#photo=', '');
    const i = GIGS.findIndex(g => Object.hasOwn(EVENTS, g.id) && (allOf(g) as string[]).includes(slug));
    if (i < 1) return;
    const id = requestAnimationFrame(() => setActive(i));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section className="ss-section ev" id="recent-booking" aria-labelledby="bookings-title">
      <Helmet><script type="application/ld+json">{JSON.stringify(MEDIA_LD)}</script></Helmet>
      <div className="ss-section-label">Recent Bookings</div>
      <h2 className="ss-section-title" id="bookings-title">Where We’ve <span>Played</span></h2>
      <p className="ss-section-sub">
        Four recent events in Manhattan, from a sculpture court at The Met to a 1,000-guest conference reception. Pick an event, then open any photo or video to see where it was taken and what’s in it, or <a href="/performances">see them all on one page</a>.
      </p>

      <div className="ev-rail" ref={rail} role="tablist" aria-label="Recent events" onKeyDown={onKey}>
        {GIGS.map((g, i) => (
          <Reveal key={g.id} className="ev-slot" delay={0.08 * i}>
            <button
              ref={el => { tabs.current[i] = el; }}
              type="button" role="tab" id={`ev-tab-${g.id}`} className="ev-card"
              aria-selected={i === active} aria-controls={`ev-${g.id}`} tabIndex={i === active ? 0 : -1}
              aria-label={`${g.title}, ${g.venue}, ${g.date}`}
              onClick={() => select(i, 'card')}
            >
              <span className="ev-card-photo">
                <img {...responsive(g.card.src, '(min-width: 1000px) 310px, 70vw')} alt={g.card.alt} width={1200} height={1600} loading="lazy" decoding="async" style={{ objectPosition: g.card.focus }} />
              </span>
              <span className="ev-card-body">
                <span className="ev-card-date">{g.date}</span>
                <span className="ev-card-title">{g.title}</span>
                <span className="ev-card-venue">{g.venue}</span>
                <span className="ev-card-count">{plural(WALL[i].photos, 'photo')}, {plural(WALL[i].clips, 'video')}</span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      {/* Phones and tablets, where the row doesn't fit: buttons as well as the swipe. */}
      <div className="ev-nav">
        <button type="button" className="ev-arrow" aria-label="Previous event" onClick={() => step(-1)}><Arrow flip /></button>
        <button type="button" className="ev-arrow" aria-label="Next event" onClick={() => step(1)}><Arrow /></button>
        <p aria-live="polite"><span>{active + 1} of {GIGS.length}</span> {GIGS[active].venue}</p>
      </div>

      {GIGS.map((g, i) => {
        const next = (i + 1) % GIGS.length;
        return (
          <article className="ev-stage" key={g.id} id={`ev-${g.id}`} role="tabpanel" aria-labelledby={`ev-tab-${g.id}`} hidden={i !== active}>
            <MediaGroup label={g.viewerLabel} slugs={WALL[i].slugs}>
              <header className="ev-head">
                <div>
                  <h3 className="ev-title">{g.title} <span>at {g.venue}</span></h3>
                  <p className="ev-sub">{g.sub}</p>
                  <p className="ev-links">
                    <a href={g.href} className="gig-cta-link" {...(g.external ? { target: '_blank', rel: 'noopener' } : {})}>{g.hrefLabel ?? 'Read the full event write-up'} <span aria-hidden="true">{g.external ? '↗' : '→'}</span></a>
                    {WALL[i].slugs.length > g.shots.length && <ViewAll slug={g.shots[0]} n={WALL[i].slugs.length} />}
                  </p>
                </div>
                <dl className="gig-specs">
                  {g.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{/^[\d,]+\+?$/.test(v) ? <CountUp value={v} className="ev-figure" /> : v}</dd></div>)}
                </dl>
              </header>
              <div className={`ev-wall ev-wall--${g.shots.length}`}>
                {g.shots.map((s, n) => (
                  <MediaTile key={s} slug={s} className="cb-shot" sizes={g.shots.length === 4 && n === 0 ? '(min-width: 901px) 820px, 100vw' : '(min-width: 901px) 410px, 100vw'} delay={0.08 * n} duration={0.8} />
                ))}
              </div>
            </MediaGroup>
            <button
              type="button" className="ev-next"
              onClick={() => {
                select(next, 'next');
                requestAnimationFrame(() => { tabs.current[next]?.focus({ preventScroll: true }); rail.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
              }}
            >
              <span>Next event</span> {GIGS[next].title}, {GIGS[next].venue} <span aria-hidden="true">→</span>
            </button>
          </article>
        );
      })}

      <Reveal className="gig-cta">
        <div>
          <h3>Planning an event like these?</h3>
          <p>
            Tell us your date. We’ll confirm availability and send a written quote within 24–48 hours.{' '}
            <a href="/corporate-event-entertainment-nyc" className="gig-cta-link">How corporate bookings work →</a>
          </p>
        </div>
        <button
          type="button"
          className="ss-hero-btn"
          aria-haspopup="dialog"
          onClick={e => { e.currentTarget.focus(); openBooking(); }}
        >
          Check Your Date
        </button>
      </Reveal>
    </section>
  );
}
