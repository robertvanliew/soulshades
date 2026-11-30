import { Helmet } from 'react-helmet-async';
import PageShell from '../components/PageShell';
import NewRelease, { PRESAVE, RELEASE_URL, releaseJsonLd } from '../components/NewRelease';
import NewsletterSignup from '../components/NewsletterSignup';
import { webp } from '../lib/img';

/* /get-up: the release page for "Get Up". Facts are the confirmed ones:
   title, artists and credits, date (Friday, December 18, 2026), length,
   genre, label, the teaser and the visualizer premiere. The countdown block
   switches itself to "Out now" on release day; the pre-save button appears
   once its link is pasted into NewRelease.tsx. Track links, lyrics and the
   vinyl link go in only once they are real. */

const SITE = 'https://soulshadesmusic.com';
const TITLE = 'Get Up by Soul Shades | Out Friday, December 18, 2026';
const DESCRIPTION = 'Get Up is the new song from Soul Shades: a soul house duet sung by Julie Schatz and DJ DX. Out Friday, December 18, 2026. Watch the teaser and get a reminder when it drops.';

const TEASER = { id: 'Bu575Z1D1o8', title: 'Soul Shades - Get Up (Official Teaser)' };
const PREMIERE = 'https://youtu.be/XkOtFeycGAY';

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
    q: 'When does Get Up come out?',
    text: 'Get Up is out on Friday, December 18, 2026, on Spotify, Apple Music and the other streaming platforms. Pre-save it on Spotify or pre-add it on Apple Music and it will be in your library the day it drops.',
    a: <>Get Up is out on Friday, December 18, 2026, on Spotify, Apple Music and the other streaming platforms. <a href={PRESAVE} target="_blank" rel="noopener noreferrer">Pre-save it on Spotify or pre-add it on Apple Music</a> and it will be in your library the day it drops.</>,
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
    text: 'From December 18, on Spotify, Apple Music, YouTube and the other streaming platforms. Until then, the teaser is on YouTube and on this page.',
    a: <>From December 18, on Spotify, Apple Music, YouTube and the other streaming platforms. Until then, the teaser is on YouTube and <a href="#teaser">on this page</a>.</>,
  },
  {
    q: 'Is there a video for Get Up?',
    text: 'Yes. The official teaser is on YouTube now, and the official visualizer premieres on the Soul Shades YouTube channel, where you can set a reminder.',
    a: <>Yes. The official teaser is on YouTube now, and the official visualizer premieres on the Soul Shades YouTube channel, where you can <a href={PREMIERE} target="_blank" rel="noopener noreferrer">set a reminder</a>.</>,
  },
  {
    q: 'Who is Soul Shades?',
    text: 'Soul Shades is a New York duo: DJ DX and Julie Schatz, formed in 2024. They write and release music together, including Beyond Your Mind, Wait For Me and Buzz In London, and play it live at events.',
    a: <>Soul Shades is a New York duo: DJ DX and Julie Schatz, formed in 2024. They write and release music together, including <cite>“Beyond Your Mind,”</cite> <cite>“Wait For Me”</cite> and <cite>“Buzz In London,”</cite> and play it live at events. <a href="/">More about the duo</a>.</>,
  },
];

function Body() {
  const sameAs = FOLLOW.map(([, href]) => href);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...releaseJsonLd,
        '@context': undefined,
        description: DESCRIPTION,
        duration: 'PT3M3S',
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
        subjectOf: {
          '@type': 'VideoObject',
          name: TEASER.title,
          url: `https://www.youtube.com/watch?v=${TEASER.id}`,
          embedUrl: `https://www.youtube-nocookie.com/embed/${TEASER.id}`,
          thumbnailUrl: `https://i.ytimg.com/vi/${TEASER.id}/hqdefault.jpg`,
        },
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
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta property="og:type" content="music.song" />
        <meta property="og:site_name" content="Soul Shades" />
        <meta property="og:url" content={RELEASE_URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={`${SITE}${webp('/releases/get-up.jpg')}`} />
        <meta property="music:release_date" content="2026-12-18" />
        <meta property="music:duration" content="183" />
        <meta property="music:musician" content={`${SITE}/`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={`${SITE}${webp('/releases/get-up.jpg')}`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <nav className="sp-crumbs" aria-label="Breadcrumb">
        <a href="/">Soul Shades</a><span aria-hidden="true">/</span><span aria-current="page">Get Up</span>
      </nav>

      <NewRelease asPage />

      <section className="sp-block gu-teaser" id="teaser" aria-labelledby="gu-teaser-h">
        <div className="gu-head">
          <h2 id="gu-teaser-h" className="sp-h2">Watch the teaser</h2>
          <a className="gu-remind" href={PREMIERE} target="_blank" rel="noopener noreferrer">
            Set a reminder for the visualizer premiere <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="gu-video">
          <div className="ss-video-ratio">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${TEASER.id}?rel=0`}
              title={TEASER.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section className="sp-block" aria-labelledby="gu-track-h">
        <h2 id="gu-track-h" className="sp-h2">The track</h2>
        <dl className="sp-facts gu-facts">
          <div><dt>Release</dt><dd>Friday, December 18, 2026</dd></div>
          <div><dt>Length</dt><dd>3:03</dd></div>
          <div><dt>Genre</dt><dd>Soul house, deep house</dd></div>
          <div><dt>Label</dt><dd>Soul Shades Music</dd></div>
        </dl>
        <p className="gu-credits">
          Written and performed by <strong>Julie Schatz</strong> &amp; <strong>DJ DX</strong>, sung as a duet.
        </p>
      </section>

      <NewsletterSignup
        id="get-up-reminder"
        label="Release reminder"
        title="Tell me when it drops"
        sub="One email on December 18 with the links to Get Up, then the occasional note about new music from Soul Shades."
        button="Remind me"
        done="You’re on the list. We’ll email you the day Get Up is out."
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
            <li key={name}><a href={href} target="_blank" rel="noopener noreferrer">{name} <span aria-hidden="true">↗</span></a></li>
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
    <PageShell><Body /></PageShell>
  );
}
