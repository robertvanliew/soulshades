import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useBookingDialog } from '../components/BookingDialog';
import CopyLink from '../components/CopyLink';
import { LoopVideo, MediaGroup, useOpenMedia } from '../components/MediaViewer';
import ShareButton from '../components/ShareButton';
import PageShell from '../components/PageShell';
import { trackEvent } from '../lib/analytics';
import { responsive } from '../lib/img';
import { LICENSE_PATH, SITE } from '../lib/rights';
import { EVENTS, MEDIA, media, mediaSchema, shareCard, SHARE_H, SHARE_W, shareUrl, type EventId, type MediaSlug } from '../data/media';

/* /performances: every photo and clip we publish, on one page, night by night.
   One indexable page on purpose. A page per photo would be a couple of dozen
   near-empty pages repeating what the event pages already say. Each item still
   has its own link (#photo=…), which opens it in the viewer.

   New photos and events in src/data/media.ts show up here by themselves; add
   them to SHOWS as well if they belong under a filter. */

const PATH = '/performances';
const URL = `${SITE}${PATH}`;
const TITLE = 'Live Violin and DJ Event Photos & Videos, NYC | Soul Shades';
const DESCRIPTION = 'Photos and video of Soul Shades playing live violin and DJ sets at The Met, Hutong, The Glasshouse and 620 Loft & Garden in New York.';

const ORDER = Object.keys(EVENTS) as EventId[];
const HEADINGS: Record<EventId, string> = {
  met: 'Holiday party at The Met',
  hutong: 'Private event at Hutong',
  contentsquare: 'Contentsquare at The Glasshouse',
  nautadutilh: 'NautaDutilh at 620 Loft & Garden',
};
const ALL = ORDER.flatMap(id => (Object.keys(MEDIA) as MediaSlug[]).filter(s => media(s).event === id));

/** What a planner asks to see. Only what is visible in each picture. */
const SHOWS = {
  violin: ['soul-shades-at-the-met', 'live-violin-in-the-court', 'violin-by-the-reflecting-pool', 'from-the-violin-to-the-party', 'violin-facing-the-court', 'julie-among-the-sculpture', 'hutong-violin-over-the-set', 'julie-schatz-620-loft-garden', 'rooftop-violin'],
  booth: ['soul-shades-at-the-met', 'the-booth-framed-by-the-loggia', 'the-booth-under-the-loggia', 'booth-and-tiffany-windows', 'dj-dx-at-the-met', 'hutong-violin-over-the-set', 'hutong-booth', 'dj-dx-at-the-glasshouse', 'cx-circle-reception', 'glasshouse-booth', 'rooftop-dj-dx', 'rooftop-after-dark'],
  room: ['the-court-set-for-the-party', 'the-met-engelhard-court-reception', 'from-the-violin-to-the-party', 'view-from-the-decks', 'the-met-christmas-tree', 'the-met-at-night', 'hutong-dance-floor', 'cx-circle-reception', 'the-glasshouse-nyc', 'nautadutilh-group-photo'],
} satisfies Record<string, MediaSlug[]>;

type View = 'all' | keyof typeof SHOWS | 'video';
const VIEWS: [View, string][] = [['all', 'Everything'], ['violin', 'Live violin'], ['booth', 'The DJ booth'], ['room', 'Rooms and guests'], ['video', 'Video']];
const inView = (v: View, s: MediaSlug) => v === 'all' || (v === 'video' ? media(s).kind === 'video' : (SHOWS[v] as MediaSlug[]).includes(s));
const count = (v: View) => ALL.filter(s => inView(v, s)).length;
const ratio = (s: MediaSlug) => media(s).w / media(s).h;

/** Splits a night's pictures into rows of even height, in order, with no
    ragged last row: the split whose rows are closest to the same width. */
function rows(slugs: MediaSlug[], target = 2.7): MediaSlug[][] {
  const total = slugs.reduce((n, s) => n + ratio(s), 0);
  const k = Math.max(1, Math.round(total / target));
  const want = total / k;
  const memo = new Map<string, [number, MediaSlug[][]]>();
  const best = (from: number, left: number): [number, MediaSlug[][]] => {
    if (left === 1) { const r = slugs.slice(from); return [(r.reduce((n, s) => n + ratio(s), 0) - want) ** 2, [r]]; }
    const key = `${from}/${left}`;
    const hit = memo.get(key);
    if (hit) return hit;
    let out: [number, MediaSlug[][]] = [Infinity, []];
    let sum = 0;
    for (let i = from; i <= slugs.length - left; i++) {
      sum += ratio(slugs[i]);
      const [c, rest] = best(i + 1, left - 1);
      const cost = c + (sum - want) ** 2;
      if (cost < out[0]) out = [cost, [slugs.slice(from, i + 1), ...rest]];
    }
    memo.set(key, out);
    return out;
  };
  return best(0, Math.min(k, slugs.length))[1];
}

function Shot({ slug, share, eager, solo }: { slug: MediaSlug; share: number; eager?: boolean; solo?: boolean }) {
  const m = media(slug);
  const open = useOpenMedia();
  return (
    <figure className="pf-shot" data-wide={ratio(slug) > 1 || undefined} data-solo={solo || undefined} style={{ flexGrow: ratio(slug) }}>
      <div className="pf-pic" style={{ aspectRatio: `${m.w} / ${m.h}` }}>
        <button type="button" className="lb-hit" aria-haspopup="dialog" aria-label={`View full screen: ${m.cap}`} onClick={e => open(slug, e.currentTarget.parentElement?.querySelector<HTMLElement>('[data-tile]'))} />
        {m.kind === 'video'
          ? <LoopVideo m={m} tile={slug} />
          : <img data-tile={slug} {...responsive(m.src, `(min-width: 901px) ${Math.round(share * 100)}vw, ${ratio(slug) > 1 ? 100 : 50}vw`)} alt={m.alt} width={m.w} height={m.h} {...(eager ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} decoding="async" />}
        {m.kind === 'video' && <span className="pf-time"><svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><path d="M2 1l7 4-7 4z" /></svg>0:{String(m.seconds ?? 0).padStart(2, '0')}</span>}
      </div>
      <figcaption>
        <span>{m.cap}</span>
        <span className="pf-tools">
          <CopyLink icon url={shareUrl(slug)} label={`Copy link to ${m.cap}`} />
          <ShareButton icon slug={slug} />
        </span>
      </figcaption>
    </figure>
  );
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'CollectionPage', '@id': URL, url: URL, name: TITLE, description: DESCRIPTION, about: { '@id': `${SITE}/#soulshades` }, isPartOf: { '@id': `${SITE}/#website` }, dateModified: '2026-12-19' },
    ...ALL.map(s => mediaSchema(s, URL)).filter(Boolean),
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Soul Shades', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Performances', item: URL },
    ] },
  ],
};

export default function PerformancesPage() {
  const book = useBookingDialog();
  const [view, setView] = useState<View>('all');

  // A shared filter link (?show=violin) opens on that filter.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('show');
    if (!VIEWS.some(([id]) => id === v) || window.location.hash.startsWith('#photo=')) return;
    const id = requestAnimationFrame(() => setView(v as View));
    return () => cancelAnimationFrame(id);
  }, []);

  // A shared link to one night (#hutong): the app redraws the page on load, which loses the browser's own jump.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!(ORDER as string[]).includes(id)) return;
    const raf = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }));
    return () => cancelAnimationFrame(raf);
  }, []);

  const pick = (v: View) => {
    setView(v);
    window.history.replaceState(window.history.state, '', v === 'all' ? PATH : `${PATH}?show=${v}`);
    trackEvent('performances_filter', { show: v });
  };
  const shown = useMemo(() => ALL.filter(s => inView(view, s)), [view]);
  const nights = ORDER.map(id => ({ id, slugs: shown.filter(s => media(s).event === id) })).filter(n => n.slugs.length);

  return (
    <PageShell>
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={URL} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Soul Shades" />
        <meta property="og:url" content={URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={shareCard('the-met-engelhard-court-reception')} />
        <meta property="og:image:width" content={String(SHARE_W)} />
        <meta property="og:image:height" content={String(SHARE_H)} />
        <meta property="og:image:alt" content={media('the-met-engelhard-court-reception').alt} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <nav className="sp-crumbs" aria-label="Breadcrumb">
        <a href="/">Soul Shades</a><span aria-hidden="true">/</span><span aria-current="page">Performances</span>
      </nav>

      <header className="pf-head">
        <h1 className="sp-h1">See us <span>in the room</span></h1>
        <p className="sp-lead">
          Photos and video from four New York events, with Julie Schatz on live violin and DJ DX at the booth. Open any of them to see where it was taken and who is playing.
        </p>
      </header>

      <div className="pf-bar">
        <div className="pf-views" role="group" aria-label="Show">
          {VIEWS.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => pick(id)}>{label} <span>{count(id)}</span></button>
          ))}
        </div>
        <CopyLink key={view} url={view === 'all' ? URL : `${URL}?show=${view}`} label="Copy link to this view" />
      </div>

      <MediaGroup slugs={shown} label="Soul Shades performances: photos and video">
        {nights.map(({ id, slugs }, n) => {
          const ev = EVENTS[id];
          const tall = slugs.filter(s => ratio(s) <= 1);
          const solo = tall.length % 2 ? tall[tall.length - 1] : null; // phones show pairs; the odd one out goes full width
          const external = 'external' in ev && ev.external;
          return (
            <section className="pf-night" id={id} key={id} aria-labelledby={`pf-${id}`}>
              <header>
                <p className="pf-date"><time dateTime={ev.iso}>{ev.date}</time></p>
                <h2 className="sp-h2" id={`pf-${id}`}>{HEADINGS[id]}</h2>
                <p className="pf-story">{ev.story}</p>
                <p className="pf-place">{ev.place}<br />{ev.area}</p>
                <p className="pf-links">
                  <a href={ev.href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>{ev.hrefLabel}</a>
                  <CopyLink url={`${URL}#${id}`} label="Copy link to this night" />
                </p>
              </header>
              <div className="pf-wall">
                {rows(slugs).map(r => {
                  const sum = r.reduce((t, s) => t + ratio(s), 0);
                  // A short row keeps its natural size instead of stretching to fill.
                  return (
                    <div className="pf-row" key={r[0]} style={{ maxWidth: sum < 1.8 ? `${(sum / 1.8) * 100}%` : undefined }}>
                      {r.map((s, i) => <Shot key={s} slug={s} solo={s === solo} share={(ratio(s) / Math.max(sum, 1.8)) * 0.66} eager={n === 0 && i === 0 && s === slugs[0]} />)}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </MediaGroup>

      <section className="gig-cta sp-cta">
        <div>
          <h2>Have a room like one of these?</h2>
          <p>Tell us your date, venue and guest count. We’ll confirm availability and send a written quote within 24–48 hours.</p>
        </div>
        <button type="button" className="ss-hero-btn" aria-haspopup="dialog" onClick={() => book('duo-dj-violin')}>Check Your Date</button>
      </section>
      <p className="pf-rights">Photos and video: DJ DX / Soul Shades, except three Met photos courtesy of Scarlett Entertainment. <a href={LICENSE_PATH}>How to credit or license them</a>.</p>
    </PageShell>
  );
}
