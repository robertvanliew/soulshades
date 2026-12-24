import { useEffect, useRef, useState } from 'react';
import { SpotifyIcon } from '../components/icons';
import { LISTEN } from '../components/NewRelease';
import type { Sky } from '../lib/newYorkSky';

/* The opening is the work itself. The Get Up visualizer plays across the full
   screen, from a blank canvas to the painted city to the real skyline, and the
   Soul Shades wordmark is set on it like a title on a gallery wall. A label in
   the corner names the piece, and a rail along the foot follows its three
   chapters, the way a museum audio guide does. On scroll the film settles back
   into a framed work on the stone wall. Every fact here is in PRODUCT.md. */

const V = '/videos/get-up-visualizer-loop';

// Chapter starts in seconds, measured on the 27.2 second loop.
const CHAPTERS = [
  { label: 'Studio', at: 0 },
  { label: 'Canvas', at: 6 },
  { label: 'Skyline', at: 13 },
];
const LENGTH = 27.2;

export default function HomeHero({ sky }: { sky: Sky | null }) {
  const vid = useRef<HTMLVideoElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const el = vid.current;
    if (!el) return;
    // Visitors who ask for reduced motion get the still and a play button.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) el.play().catch(() => {});

    // Drive the rail from the video clock, writing transforms straight to the
    // fills so a 60fps loop never re-renders React.
    let raf = 0;
    const tick = () => {
      const t = el.currentTime;
      const total = el.duration || LENGTH;
      let current = 0;
      CHAPTERS.forEach((c, n) => {
        const end = CHAPTERS[n + 1]?.at ?? total;
        const p = Math.min(1, Math.max(0, (t - c.at) / (end - c.at)));
        const f = fills.current[n];
        if (f) f.style.transform = `scaleX(${p})`;
        if (t >= c.at) current = n;
      });
      setChapter(prev => (prev === current ? prev : current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // Other sections can send the visitor back to a chapter ("ss:chapter").
    const onChapter = (e: Event) => {
      const n = (e as CustomEvent<number>).detail;
      if (!CHAPTERS[n]) return;
      el.currentTime = CHAPTERS[n].at + 0.05;
      el.play().catch(() => {});
    };
    window.addEventListener('ss:chapter', onChapter);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('ss:chapter', onChapter); };
  }, []);

  const toggle = () => {
    const el = vid.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {}); else el.pause();
  };

  const seek = (n: number) => {
    const el = vid.current;
    if (!el) return;
    el.currentTime = CHAPTERS[n].at + 0.05;
    if (el.paused) el.play().catch(() => {});
  };

  return (
    <header className="mx-hero" aria-labelledby="mx-title">
      <div className="mx-film">
        <div className="mx-film-plate">
          <picture className="mx-film-still">
            <source srcSet={`${V}-portrait.jpg`} media="(max-width: 599px)" />
            <img src={`${V}.jpg`} alt="" width={1920} height={740} fetchPriority="high" decoding="async" />
          </picture>
          <video
            ref={vid}
            className="mx-film-video"
            muted
            loop
            playsInline
            preload="auto"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            aria-label="A loop from the Get Up visualizer: a painter turns a blank canvas into the New York skyline, which dissolves into the real lower Manhattan skyline at sunrise"
          >
            <source src={`${V}-portrait.mp4`} type="video/mp4" media="(max-width: 599px)" />
            <source src={`${V}-1920.mp4`} type="video/mp4" media="(min-width: 1000px)" />
            <source src={`${V}.mp4`} type="video/mp4" />
          </video>
          {/* The light in New York right now, laid over the film. */}
          <div className="mx-film-sky" aria-hidden="true" />
          <div className="mx-film-scrim" aria-hidden="true" />

          <div className="mx-film-body">
            <div className="mx-film-title-block">
              <h1 className="mx-mark" id="mx-title">
                <span className="mx-mark-soul">Soul</span>{' '}
                <span className="mx-mark-shades">Shades</span>
              </h1>
              <p className="mx-film-lede">
                <span className="mx-film-names">DJ DX and Julie Schatz</span>, recording artists, producers and
                songwriters from New York. On stage, a DJ set with live violin, keys and vocals played over the mix.
              </p>
              <div className="mx-film-actions">
                <a href="#ss-booking" className="mx-btn mx-btn--light">Book Soul Shades</a>
                <a href={LISTEN.spotify} className="mx-btn mx-btn--ghost" target="_blank" rel="noopener noreferrer">
                  <SpotifyIcon /> Listen to Get Up
                </a>
              </div>
            </div>

          </div>

          <div className="mx-rail">
            <button
              type="button"
              className="mx-rail-play"
              onClick={toggle}
              aria-label={playing ? 'Pause the film' : 'Play the film'}
            >
              {playing
                ? <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" /><rect x="9.5" y="2.5" width="3" height="11" /></svg>
                : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>}
            </button>
            <ol className="mx-rail-chapters" aria-label="Chapters of the film">
              {CHAPTERS.map((c, n) => (
                <li key={c.label}>
                  <button
                    type="button"
                    className="mx-rail-chapter"
                    aria-current={chapter === n ? 'step' : undefined}
                    onClick={() => seek(n)}
                  >
                    <span className="mx-rail-track" aria-hidden="true">
                      <span className="mx-rail-fill" ref={el => { fills.current[n] = el; }} />
                    </span>
                    <span className="mx-rail-name">{c.label}</span>
                  </button>
                </li>
              ))}
            </ol>
            {sky && <p className="mx-rail-sky"><strong>New York, {sky.time}</strong><span>{sky.note}</span></p>}
          </div>
        </div>
      </div>
    </header>
  );
}
