import { useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import PageShell from '../components/PageShell';
import { useBookingDialog } from '../components/BookingDialog';
import NotFound from './NotFound';
import { small } from '../lib/img';
import { SITE } from '../lib/rights';
import { CLIPS, clipPath, creditOf, eventOf, media, mediaSchema, PEOPLE, shareCard, SHARE_H, SHARE_W, type MediaSlug } from '../data/media';
import SoundFilm from '../components/SoundFilm';
import KeyMoments from '../components/KeyMoments';
import { clipParts, momentsOf } from '../data/moments';
import ShareButton from '../components/ShareButton';

/* /videos/<clip>: one clip per page, with the video as the main thing on it.
   Google shows a video in its results (often as a Short, for vertical clips)
   mainly when the video is the point of the page, so each clip gets a page of
   its own: the video first, then its story and the facts. Everything here
   comes from src/data/media.ts, so a clip can't say more than is confirmed. */

const isClip = (s: string): s is MediaSlug => (CLIPS as string[]).includes(s);

function Clip({ slug }: { slug: MediaSlug }) {
  const openBooking = useBookingDialog();
  const glow = useRef<HTMLCanvasElement>(null);
  const seek = useRef<((at: number) => void) | null>(null);
  const film = useRef<HTMLDivElement>(null);
  const [moment, setMoment] = useState(-1);
  const m = media(slug);
  const ev = eventOf(m);
  const path = clipPath(slug);
  const url = `${SITE}${path}`;
  const title = m.title ?? m.cap;
  const pageTitle = `${title} | Soul Shades`;
  const description = `${m.alt}. ${m.seconds}-second clip, ${ev.date}.`;
  const sameNight = CLIPS.filter(s => s !== slug && media(s).event === m.event);
  const others = CLIPS.filter(s => s !== slug && media(s).event !== m.event);
  const more = [...sameNight, ...others].slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': `${url}#webpage`, url, name: pageTitle, description, inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE}/#website` }, mainEntity: { '@id': `${url}#${slug}` }, breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      { ...mediaSchema(slug, url), url, ...clipParts(m.src, m.seconds!, url) },
      {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Soul Shades', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Photos and video', item: `${SITE}/performances` },
          { '@type': 'ListItem', position: 3, name: m.cap, item: url },
        ],
      },
    ],
  };

  return (
    <article className="clip">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1" />
        <meta property="og:type" content="video.other" />
        <meta property="og:site_name" content="Soul Shades" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={shareCard(slug)} />
        <meta property="og:image:width" content={String(SHARE_W)} />
        <meta property="og:image:height" content={String(SHARE_H)} />
        <meta property="og:video" content={`${SITE}${m.src}`} />
        <meta property="og:video:type" content="video/mp4" />
        <meta property="og:video:width" content={String(m.w)} />
        <meta property="og:video:height" content={String(m.h)} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={shareCard(slug)} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <nav className="sp-crumbs" aria-label="Breadcrumb">
        <a href="/">Soul Shades</a><span aria-hidden="true">/</span>
        <a href="/performances">Photos and video</a><span aria-hidden="true">/</span>
        <span aria-current="page">{m.cap}</span>
      </nav>

      <div className="clip-main">
        <canvas ref={glow} className="hear-glow" width={18} height={32} aria-hidden="true" />
        <div className="clip-film" ref={film}>
          <SoundFilm key={slug} film={{ src: m.src, poster: m.poster!, name: m.cap, alt: m.alt, w: m.w, h: m.h, seconds: m.seconds! }} glow={glow} seek={seek} onMoment={setMoment} fromLink />
        </div>

        <div className="clip-text">
          <h1>{title}</h1>
          <p className="clip-when">{ev.date} · {ev.place}</p>
          <KeyMoments src={m.src} seconds={m.seconds!} moments={momentsOf(m.src)} current={moment} onPick={at => { seek.current?.(at); film.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }} />
          {m.story.map(p => <p key={p} className="clip-story">{p}</p>)}

          {m.people && (
            <ul className="mv-people clip-people">
              {m.people.map(id => {
                const p = PEOPLE[id];
                return (
                  <li key={id}>
                    <a href={p.href} target="_blank" rel="noopener">
                      <img src={p.img} alt="" width={44} height={44} loading="lazy" />
                      <span><strong>{p.name}</strong>{p.role}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}

          <dl className="clip-facts">
            <div><dt>Event</dt><dd>{ev.name}</dd></div>
            <div><dt>Date</dt><dd>{ev.date}</dd></div>
            <div><dt>Place</dt><dd>{ev.place}<br />{ev.area}</dd></div>
            <div><dt>Length</dt><dd>{m.seconds} seconds</dd></div>
            {m.sound && <div><dt>Sound</dt><dd>{m.sound} <a href="/get-up">Hear Get Up</a></dd></div>}
            <div><dt>Credit</dt><dd>{creditOf(m)}</dd></div>
          </dl>

          <div className="clip-cta">
            <button type="button" className="ss-hero-btn" aria-haspopup="dialog" onClick={e => { e.currentTarget.focus(); openBooking('duo-dj-violin'); }}>Check Your Date</button>
            <a href={ev.href} {...(ev.external ? { target: '_blank', rel: 'noopener' } : {})}>{ev.hrefLabel}</a>
            <ShareButton page={{ url, text: title }} />
          </div>
        </div>
      </div>

      <section className="clip-more" aria-labelledby="clip-more">
        <h2 id="clip-more">More clips</h2>
        <ul>
          {more.map(s => {
            const c = media(s);
            return (
              <li key={s}>
                <a href={clipPath(s)}>
                  <img src={small(c.poster!)} alt="" width={c.w} height={c.h} loading="lazy" decoding="async" />
                  <strong>{c.cap}</strong>
                  <span>{eventOf(c).place.split(',')[0]}, {c.seconds} sec</span>
                </a>
              </li>
            );
          })}
        </ul>
        <p><a href="/performances">Every photo and clip, on one page</a></p>
      </section>
    </article>
  );
}

export default function VideoPage() {
  const { slug = '' } = useParams();
  if (!isClip(slug)) return <NotFound />;
  return <PageShell tone="night"><Clip slug={slug} /></PageShell>;
}
