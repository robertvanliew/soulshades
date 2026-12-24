import { useState } from 'react';
import { media, creditOf, type MediaSlug } from '../data/media';
import { responsive } from '../lib/img';
import { SpotifyIcon } from '../components/icons';
import { LISTEN } from '../components/NewRelease';

/* The opening, set like an object page in a museum's online collection: one
   photograph from The Met on a stone stage, a strip to change it, and a label
   of plain facts beside it. Every fact here is in PRODUCT.md and llms.txt. */

type View = { slug: MediaSlug; caption: string; fit?: 'cover' | 'contain'; focus?: string };

const VIEWS: View[] = [
  { slug: 'violin-facing-the-court', caption: 'Julie Schatz on live violin at the reflecting pool, Charles Engelhard Court', focus: '50% 40%' },
  { slug: 'dj-dx-at-the-met', caption: 'DJ DX at the booth under the Tiffany loggia', focus: '50% 45%' },
  { slug: 'soul-shades-at-the-met', caption: 'Soul Shades together at the booth, violin over the set', focus: '36% 50%' },
];

export default function HomeHero() {
  const [i, setI] = useState(0);
  const v = VIEWS[i];

  return (
    <header className="mx-hero" aria-labelledby="mx-title">
      <figure className="mx-stage">
        <div className="mx-stage-frame">
          {VIEWS.map((view, n) => {
            const m = media(view.slug);
            return (
              <img
                key={view.slug}
                {...responsive(m.src, '(min-width: 1000px) 56vw, 100vw')}
                alt={m.alt}
                width={m.w}
                height={m.h}
                className={`mx-stage-img${n === i ? ' is-on' : ''}`}
                style={{ objectPosition: view.focus }}
                fetchPriority={n === 0 ? 'high' : 'low'}
                loading={n === 0 ? 'eager' : 'lazy'}
                decoding="async"
                aria-hidden={n === i ? undefined : true}
              />
            );
          })}
        </div>
        <figcaption className="mx-stage-cap">
          <span className="mx-stage-text">
            {v.caption}. The Metropolitan Museum of Art, December 16, 2026.
          </span>
          <a className="mx-stage-link" href={`/photos/${v.slug}`}>View this photo</a>
          <span className="mx-stage-credit">{creditOf(media(v.slug))}</span>
        </figcaption>
        <div className="mx-strip" role="group" aria-label="Choose a photo from The Met">
          {VIEWS.map((view, n) => {
            const m = media(view.slug);
            return (
              <button
                key={view.slug}
                type="button"
                className="mx-thumb"
                aria-pressed={n === i}
                aria-label={`Show photo ${n + 1} of ${VIEWS.length}: ${view.caption}`}
                onClick={() => setI(n)}
              >
                <img {...responsive(m.src, '96px')} alt="" width={96} height={96} loading="lazy" decoding="async" style={{ objectPosition: view.focus }} />
              </button>
            );
          })}
          <span className="mx-strip-count" aria-hidden="true">{i + 1} / {VIEWS.length}</span>
        </div>
      </figure>

      <div className="mx-label">
        <h1 className="mx-title" id="mx-title">Soul Shades</h1>
        <p className="mx-byline">DJ DX and Julie Schatz</p>
        <p className="mx-lede">
          Recording artists, producers and songwriters from New York. On stage, a DJ set with live violin,
          keys and vocals played over the mix.
        </p>

        <dl className="mx-facts">
          <div><dt>Artists</dt><dd>DJ DX, DJ, turntablist and producer. Julie Schatz, violin, piano and vocals.</dd></div>
          <div><dt>Formed</dt><dd>2024, New York City</dd></div>
          <div><dt>Medium</dt><dd>Deep House, Afro House, Jazz, R&amp;B and Hip-Hop, with electric violin, keys and vocals</dd></div>
          <div><dt>Works</dt><dd>14 releases, including <cite>Get Up</cite> (2026). A remix featured by Ninja Tune.</dd></div>
          <div><dt>On view</dt><dd>The Met, Rockefeller Center, The Glasshouse and private rooms across Manhattan</dd></div>
          <div><dt>Reach</dt><dd>More than 10 million views across TikTok and Instagram</dd></div>
        </dl>

        <div className="mx-actions">
          <a href="#ss-booking" className="mx-btn mx-btn--solid">Book Soul Shades</a>
          <a href={LISTEN.spotify} className="mx-btn" target="_blank" rel="noopener noreferrer">
            <SpotifyIcon /> Listen to Get Up
          </a>
        </div>
      </div>
    </header>
  );
}
