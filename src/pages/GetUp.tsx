import { useCallback, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import PageShell from '../components/PageShell';
import { ALL_STORES, CoverArt, LISTEN, RELEASE_URL, releaseJsonLd } from '../components/NewRelease';
import NewsletterSignup from '../components/NewsletterSignup';
import SoundFilm, { type LevelAt } from '../components/SoundFilm';
import KeyMoments from '../components/KeyMoments';
import { clipParts, momentsOf } from '../data/moments';
import SoundTitle from '../components/SoundTitle';
import { GET_UP_FILM } from '../home/films';
import { trackEvent } from '../lib/analytics';
import { shareCard, SHARE_H, SHARE_W } from '../data/media';

/* /get-up: the release page for "Get Up", out since Friday, December 18, 2026.
   Listening links live in NewRelease.tsx. Lyrics and the vinyl link go in only
   once they are real. */

const SITE = 'https://soulshadesmusic.com';
const TITLE = 'Get Up by Soul Shades | Out Now: Listen and Watch';
const DESCRIPTION = 'Get Up, the soul house duet by Soul Shades, is out now. Play it on Spotify, Apple Music and every major service, and watch the official visualizer.';

const VIDEOS = [
  { id: 'XkOtFeycGAY', title: 'Soul Shades - Get Up (Official Visualizer)', description: 'The official visualizer for Get Up by Soul Shades, a soul house duet sung by Julie Schatz and DJ DX.', uploadDate: '2026-12-18T09:00:09-08:00', duration: 'PT3M3S' },
  { id: 'Bu575Z1D1o8', title: 'Soul Shades - Get Up (Official Teaser)', description: 'A short teaser for Get Up, the Soul Shades single released December 18, 2026.', uploadDate: '2026-11-30T12:53:24-08:00', duration: 'PT36S' },
];
const VISUALIZER = VIDEOS[0];
const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

const SERVICES: [string, string][] = [
  ['Spotify', LISTEN.spotify], ['Apple Music', LISTEN.apple], ['YouTube Music', LISTEN.youtubeMusic],
  ['Amazon Music', LISTEN.amazon], ['Tidal', LISTEN.tidal], ['SoundCloud', LISTEN.soundcloud], ['All services', ALL_STORES],
];

const FOLLOW: [string, string][] = [
  ['Spotify', 'https://open.spotify.com/artist/2GES5fSFNcx25lv9RFcQjP'],
  ['Apple Music', 'https://music.apple.com/us/artist/soul-shades/1783698611'],
  ['YouTube', 'https://www.youtube.com/@soulshadesmusic'],
  ['Instagram', 'https://www.instagram.com/soulshadesmusic/'],
  ['TikTok', 'https://www.tiktok.com/@soulshadesmusic'],
  ['SoundCloud', 'https://soundcloud.com/soulshadesmusic'],
];

const FAQS: { q: string; a: React.ReactNode; text: string }[] = [
  {
    q: 'When did Get Up come out?',
    text: 'Get Up came out on Friday, December 18, 2026, on Soul Shades Music.',
    a: <>Get Up came out on Friday, December 18, 2026, on Soul Shades Music.</>,
  },
  {
    q: 'What genre is Get Up?',
    text: 'Get Up is soul house: a deep house groove with soul vocals on top. It runs 3 minutes and 3 seconds.',
    a: <>Get Up is soul house: a deep house groove with soul vocals on top. It runs 3 minutes and 3 seconds.</>,
  },
  {
    q: 'Who sings on Get Up?',
    text: 'Julie Schatz and DJ DX sing it together as a duet. They wrote and performed the song as Soul Shades, and it is released on Soul Shades Music.',
    a: <>Julie Schatz and DJ DX sing it together as a duet. They wrote and performed the song as Soul Shades, and it is released on Soul Shades Music.</>,
  },
  {
    q: 'Where can I listen to Get Up?',
    text: 'On Spotify, Apple Music, YouTube Music, Amazon Music, Tidal and SoundCloud. The links are on this page.',
    a: <>On Spotify, Apple Music, YouTube Music, Amazon Music, Tidal and SoundCloud. <a href="#listen">The links are on this page</a>.</>,
  },
  {
    q: 'Is there a video for Get Up?',
    text: 'Yes. The official visualizer is on the Soul Shades YouTube channel and on this page.',
    a: <>Yes. The official visualizer is on <a href={watchUrl(VISUALIZER.id)} target="_blank" rel="noopener noreferrer">the Soul Shades YouTube channel</a> and <a href="#watch">on this page</a>.</>,
  },
  {
    q: 'Who is Soul Shades?',
    text: 'Soul Shades is a New York duo: DJ DX and Julie Schatz, formed in 2024. They write and release music together, including Beyond Your Mind, Wait For Me and Buzz In London, and play it live at events.',
    a: <>Soul Shades is a New York duo: DJ DX and Julie Schatz, formed in 2024. They write and release music together, including <cite>“Beyond Your Mind,”</cite> <cite>“Wait For Me”</cite> and <cite>“Buzz In London,”</cite> and play it live at events. <a href="/">More about the duo</a>.</>,
  },
];

/** Spotify's player loads on tap, so its scripts and cookies wait for the visitor. */
function SpotifyPlayer() {
  const [on, setOn] = useState(false);
  if (on) {
    return <iframe className="gu-spotify" title="Get Up by Soul Shades on Spotify" src={`${LISTEN.spotify.replace('.com/', '.com/embed/')}?theme=0`} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />;
  }
  return (
    <button type="button" className="fullset-card" onClick={() => { setOn(true); trackEvent('getup_play', { service: 'spotify' }); }}>
      <span className="fullset-play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
      <span className="fullset-text">
        <span className="fullset-name">Play Get Up here</span>
        <span className="fullset-sub">Opens the Spotify player on this page. 3 minutes and 3 seconds.</span>
      </span>
    </button>
  );
}

function Body() {
  const letters = useRef<((level: LevelAt | null) => void) | null>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const seek = useRef<((at: number) => void) | null>(null);
  const [moment, setMoment] = useState(-1);
  const move = useCallback((level: LevelAt | null) => letters.current?.(level), []);
  const sameAs = FOLLOW.map(([, href]) => href);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...releaseJsonLd,
        '@context': undefined,
        description: DESCRIPTION,
        genre: ['Soul house', 'Deep house'],
        recordLabel: 'Soul Shades Music',
        byArtist: {
          '@type': 'MusicGroup',
          '@id': `${SITE}/#soulshades`,
          name: 'Soul Shades',
          url: `${SITE}/`,
          sameAs,
          member: [
            { '@type': 'Person', name: 'DJ DX', url: 'https://djdxmusic.com/' },
            { '@type': 'Person', name: 'Julie Schatz', url: 'https://julieschatzmusic.com/' },
          ],
        },
        subjectOf: VIDEOS.map(v => ({
          '@type': 'VideoObject',
          name: v.title,
          description: v.description,
          uploadDate: v.uploadDate,
          duration: v.duration,
          url: v === VISUALIZER ? RELEASE_URL : watchUrl(v.id),
          ...(v === VISUALIZER ? { '@id': `${RELEASE_URL}#visualizer`, sameAs: watchUrl(v.id), ...clipParts(GET_UP_FILM.src, GET_UP_FILM.seconds, RELEASE_URL), contentUrl: SITE + GET_UP_FILM.src, width: GET_UP_FILM.w, height: GET_UP_FILM.h } : {}),
          embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
          thumbnailUrl: v === VISUALIZER ? SITE + GET_UP_FILM.poster : `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
          creator: { '@id': `${SITE}/#soulshades` },
        })),
      },
      {
        '@type': 'WebPage',
        '@id': `${RELEASE_URL}#webpage`,
        url: RELEASE_URL,
        name: TITLE,
        description: DESCRIPTION,
        isPartOf: { '@id': `${SITE}/#website` },
        about: { '@id': `${RELEASE_URL}#recording` },
        primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/releases/get-up.jpg` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${RELEASE_URL}#faq`,
        mainEntity: FAQS.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.text },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Soul Shades', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Get Up', item: RELEASE_URL },
        ],
      },
    ],
  };

  return (
    <article className="sp gu">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={RELEASE_URL} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1" />
        <meta property="og:type" content="music.song" />
        <meta property="og:site_name" content="Soul Shades" />
        <meta property="og:url" content={RELEASE_URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={shareCard('release-get-up')} />
        <meta property="og:image:width" content={String(SHARE_W)} />
        <meta property="og:image:height" content={String(SHARE_H)} />
        <meta property="music:release_date" content="2026-12-18" />
        <meta property="music:duration" content="183" />
        <meta property="music:musician" content={`${SITE}/`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={shareCard('release-get-up')} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <nav className="sp-crumbs" aria-label="Breadcrumb">
        <a href="/">Soul Shades</a><span aria-hidden="true">/</span><span aria-current="page">Get Up</span>
      </nav>

      <header className="gu-top" id="watch">
        <canvas ref={glow} className="hear-glow" width={32} height={18} aria-hidden="true" />
        <div className="gu-stage"><SoundFilm film={GET_UP_FILM} onFrame={move} glow={glow} seek={seek} onMoment={setMoment} fromLink /></div>
        <SoundTitle as="h1" text="Get Up" className="gu-title" link={letters} />
        <div className="gu-lead">
          <p className="sp-lead">The new Soul Shades song: a soul house duet sung by Julie Schatz and DJ DX, out December 18, 2026. Press play for the official visualizer.</p>
          <div className="sp-actions">
            <a className="ss-hero-btn" href={LISTEN.spotify} target="_blank" rel="noopener noreferrer">Play on Spotify</a>
            <a className="ss-hero-btn ss-hero-btn--ghost" href={LISTEN.apple} target="_blank" rel="noopener noreferrer">Apple Music</a>
            <a className="ss-hero-btn ss-hero-btn--ghost" href={ALL_STORES} target="_blank" rel="noopener noreferrer">All services</a>
          </div>
        </div>
        <div className="gu-cover"><CoverArt /></div>
      </header>

      <KeyMoments src={GET_UP_FILM.src} seconds={GET_UP_FILM.seconds} moments={momentsOf(GET_UP_FILM.src)} current={moment} onPick={at => { seek.current?.(at); document.getElementById('watch')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }} />

      <section className="sp-block" id="listen" aria-labelledby="gu-listen-h">
        <h2 id="gu-listen-h" className="sp-h2">Listen</h2>
        <SpotifyPlayer />
        <ul className="epk-links gu-services">
          {SERVICES.map(([name, href]) => (
            <li key={name}><a href={href} target="_blank" rel="noopener noreferrer">{name}</a></li>
          ))}
        </ul>
      </section>

      <section className="sp-block" aria-labelledby="gu-track-h">
        <h2 id="gu-track-h" className="sp-h2">The track</h2>
        <dl className="sp-facts gu-facts">
          <div><dt>Released</dt><dd>Friday, December 18, 2026</dd></div>
          <div><dt>Length</dt><dd>3:03</dd></div>
          <div><dt>Genre</dt><dd>Soul house, deep house</dd></div>
          <div><dt>Label</dt><dd>Soul Shades Music</dd></div>
        </dl>
        <p className="gu-credits">
          Written and performed by <strong>Julie Schatz</strong> &amp; <strong>DJ DX</strong>, sung as a duet.
        </p>
      </section>

      <NewsletterSignup
        id="get-up-list"
        label="New music by email"
        title="Hear the next one first"
        sub="The occasional note about new music from Soul Shades. Nothing else."
        button="Sign me up"
        done="You’re on the list. We’ll write when there’s new music."
      />

      <section className="sp-block" aria-labelledby="gu-faq-h">
        <h2 id="gu-faq-h" className="sp-h2">About Get Up</h2>
        <dl className="sp-faq">
          {FAQS.map(f => (
            <div key={f.q}><dt><h3>{f.q}</h3></dt><dd>{f.a}</dd></div>
          ))}
        </dl>
      </section>

      <section className="sp-block" aria-labelledby="gu-follow-h">
        <h2 id="gu-follow-h" className="sp-h2">Follow Soul Shades</h2>
        <ul className="epk-links">
          {FOLLOW.map(([name, href]) => (
            <li key={name}><a href={href} target="_blank" rel="noopener noreferrer">{name}</a></li>
          ))}
        </ul>
      </section>

      <p className="gu-book">
        Want Soul Shades playing live at your event? <a href="/#ss-booking">Check your date</a> or see{' '}
        <a href="/dj-violin-duo-nyc">how the live duo works</a>.
      </p>
    </article>
  );
}

export default function GetUpPage() {
  return (
    <PageShell tone="night"><Body /></PageShell>
  );
}
