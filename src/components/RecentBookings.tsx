import { MediaGroup, MediaTile } from './MediaViewer';
import Reveal from './Reveal';
import { useBookingDialog } from './BookingDialog';
import type { MediaSlug } from '../data/media';

/* "Where We've Played": each event is a short case study a planner can scan —
   who the client was, where, how many guests, what we played — followed by
   captioned photos and video. Clients are named with their OK (see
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
  banner?: MediaSlug;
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
    banner: 'the-met-engelhard-court-reception',
    shots: ['live-violin-in-the-court', 'booth-and-tiffany-windows', 'violin-by-the-reflecting-pool'],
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
    // Every photo is shown at (or very near) its own shape: the panorama as a
    // wide banner, the three portrait shots as tiles.
    banner: 'nautadutilh-group-photo',
    shots: ['rooftop-violin', 'rooftop-dj-dx', 'rooftop-after-dark'],
  },
];

export default function RecentBookings() {
  const openBooking = useBookingDialog();

  return (
    <section className="ss-section" id="recent-booking" aria-labelledby="bookings-title">
      <div className="ss-section-label">Recent Bookings</div>
      <h2 className="ss-section-title" id="bookings-title">Where We’ve <span>Played</span></h2>
      <p className="ss-section-sub">
        Four recent events in Manhattan, from a sculpture court at The Met to a 1,000-guest conference reception. Open any photo or video to see where it was taken and what’s in it.
      </p>

      {GIGS.map(g => (
        <article className="gig" key={g.id} aria-labelledby={`gig-${g.id}`}>
          <header className="gig-head">
            <div className="gig-intro">
              <p className="gig-meta">{g.date}</p>
              <h3 className="gig-title" id={`gig-${g.id}`}>
                {g.title} <span>at {g.venue}</span>
              </h3>
              <p className="gig-sub">{g.sub}</p>
              {g.external
                ? <a href={g.href} className="gig-cta-link gig-more" target="_blank" rel="noopener">{g.hrefLabel} <span aria-hidden="true">↗</span></a>
                : <a href={g.href} className="gig-cta-link gig-more">{g.hrefLabel ?? 'Read the full event write-up'} →</a>}
            </div>
            <dl className="gig-specs">
              {g.specs.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </header>

          <MediaGroup label={g.viewerLabel} slugs={g.banner ? [g.banner, ...g.shots] : g.shots}>
            {g.banner && <MediaTile slug={g.banner} className="cb-hero-shot" sizes="(min-width: 1200px) 1136px, 100vw" duration={0.9} />}
            <div className={`cb-gallery${g.banner ? '' : ' gig-gallery'}`}>
              {g.shots.map((s, i) => (
                <MediaTile key={s} slug={s} className="cb-shot" sizes="(min-width: 901px) 33vw, 100vw" delay={0.1 * (i + 1)} />
              ))}
            </div>
          </MediaGroup>
        </article>
      ))}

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
