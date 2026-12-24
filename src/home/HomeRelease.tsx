import { useRef, useState, type PointerEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { AppleMusicIcon, SpotifyIcon } from '../components/icons';
import { CoverArt, LISTEN, ALL_STORES, releaseJsonLd } from '../components/NewRelease';
import Reveal from '../components/Reveal';
import SoundFilm from '../components/SoundFilm';
import { GET_UP_FILM } from './films';

/* The new release, hung like the one work a gallery is built around. The
   cover is the painting made in the visualizer at the top of the page, so it
   hangs under a gallery light on the stone wall, turns a few degrees toward
   the visitor's pointer as a canvas catches the light, and a link sends them
   back up to watch it being painted. */
const VISUALIZER_ID = 'XkOtFeycGAY';

export default function HomeRelease() {
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLDialogElement>(null);
  const [watching, setWatching] = useState(false);

  // The visualizer plays with sound in a screening room over the page. The
  // player only loads once asked for, and unloads on close so sound stops.
  const openPlayer = () => { setWatching(true); player.current?.showModal(); };
  const closePlayer = () => player.current?.close();

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const el = frame.current;
    if (!el || e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${(x - 0.5) * 7}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * 5}deg`);
    el.style.setProperty('--lx', `${x * 100}%`);
    el.style.setProperty('--ly', `${y * 100}%`);
    el.classList.add('is-lit');
  };
  const rest = () => {
    const el = frame.current;
    if (!el) return;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
    el.classList.remove('is-lit');
  };

  const seePainted = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    window.dispatchEvent(new CustomEvent('ss:chapter', { detail: 1 }));
  };

  return (
    <section className="mx-release" id="new-release" aria-labelledby="mx-release-title">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(releaseJsonLd)}</script>
      </Helmet>
      <div className="mx-wrap mx-release-grid">
        <Reveal className="mx-release-art" duration={0.9}>
          <div className="mx-hang" ref={frame} onPointerMove={tilt} onPointerLeave={rest}>
            <CoverArt />
            <span className="mx-hang-sheen" aria-hidden="true" />
          </div>
          <p className="mx-hang-label">
            <span>Cover painting, from the official visualizer</span>
            <button type="button" className="mx-hang-link" onClick={seePainted}>
              See it painted
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M4.5 6.5 8 3l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            </button>
          </p>
        </Reveal>
        <Reveal className="mx-release-label" delay={0.1} duration={0.9}>
          <h2 className="mx-h2" id="mx-release-title">Get Up</h2>
          <p className="mx-release-line">The new Soul Shades single, out now</p>
          <p className="mx-body">
            A soul house duet sung by Julie Schatz and DJ DX.
          </p>
          <dl className="mx-facts mx-facts--tight">
            <div><dt>Released</dt><dd>December 18, 2026</dd></div>
            <div><dt>Length</dt><dd>3:03</dd></div>
            <div><dt>Format</dt><dd>Single, streaming everywhere</dd></div>
          </dl>
          <div className="mx-actions">
            <a className="mx-btn mx-btn--solid" href={LISTEN.spotify} target="_blank" rel="noopener noreferrer"><SpotifyIcon /> Play on Spotify</a>
            <button type="button" className="mx-btn" onClick={openPlayer}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor" /></svg>
              Watch the visualizer
            </button>
          </div>
          <p className="mx-more">
            <a href={LISTEN.apple} target="_blank" rel="noopener noreferrer"><AppleMusicIcon /> Apple Music</a>
            <a href={ALL_STORES} target="_blank" rel="noopener noreferrer">Every streaming service</a>
            <a href="/get-up">About the release</a>
          </p>
        </Reveal>
      </div>

      <dialog
        ref={player}
        className="mx-screen"
        aria-label="Get Up, official visualizer"
        onClose={() => setWatching(false)}
        onClick={(e) => { if (e.target === e.currentTarget) closePlayer(); }}
      >
        <div className="mx-screen-inner">
          <div className="mx-screen-head">
            <p className="mx-screen-title"><cite>Get Up</cite>, official visualizer</p>
            <a className="mx-screen-yt" href={`https://www.youtube.com/watch?v=${VISUALIZER_ID}`} target="_blank" rel="noopener noreferrer">Watch on YouTube</a>
            <button type="button" className="mx-screen-close" onClick={closePlayer} aria-label="Close the video">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            </button>
          </div>
          <div className="mx-screen-frame">
            {watching && (
              <SoundFilm film={GET_UP_FILM} autoPlay />
            )}
          </div>
        </div>
      </dialog>
    </section>
  );
}
