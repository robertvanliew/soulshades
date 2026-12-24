import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react';
import { loadWave, sample, type Wave } from '../lib/soundwave';
import SoundBars from './SoundBars';
import { momentsOf } from '../data/moments';
import { SoulShadesMark } from './Wordmarks';
import './film.css';

/* The Soul Shades player. The film's own sound is its timeline: thin bars in
   the control bar that turn gold as it plays, and that you drag to move. The
   picture itself stays clear, with a small logo in the corner.

   The logo and the controls belong to the picture, not to the space around it:
   `.film-picture` is always exactly the size of the video. */

export type Film = {
  src: string;
  poster: string;
  /** Short name, for the controls. */
  name: string;
  /** What the film shows, for people who can't see it. */
  alt: string;
  w: number;
  h: number;
  seconds: number;
};

/** How loud the film was `ago` seconds before now, 0 to 1. */
export type LevelAt = (ago: number) => number;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

type Props = {
  film: Film;
  onFrame?: (level: LevelAt | null) => void;
  autoPlay?: boolean;
  loop?: boolean;
  /** A canvas behind the player that picks up the picture's own light. */
  glow?: RefObject<HTMLCanvasElement | null>;
  /** Receives a function that plays the film from a given second. */
  seek?: RefObject<((at: number) => void) | null>;
  /** Told which key moment is on screen, by its place in the list. */
  onMoment?: (index: number) => void;
  /** Open at the second in the page's address (?t=14). */
  fromLink?: boolean;
};

export default function SoundFilm({ film, onFrame, autoPlay = false, loop = false, glow, seek, onMoment, fromLink = false }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const wave = useRef<Wave | null>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const moments = useMemo(() => momentsOf(film.src), [film.src]);
  const at = useRef(-1);
  const momentCb = useRef(onMoment);
  const [now, setNow] = useState(0);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const frameCb = useRef(onFrame);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => { frameCb.current = onFrame; momentCb.current = onMoment; }, [onFrame, onMoment]);

  /* The timeline: how much of the sound is gold, and the time. */
  const draw = useCallback(() => {
    const v = video.current;
    if (!v) return;
    const t = v.currentTime;
    const total = Number.isFinite(v.duration) ? v.duration : film.seconds;


    line.current?.style.setProperty('clip-path', `inset(0 ${100 - (total ? (t / total) * 100 : 0)}% 0 0)`);
    if (range.current) {
      range.current.value = String(t);
      range.current.setAttribute('aria-valuetext', `${clock(t)} of ${clock(total)}`);
    }
    const i = moments.findLastIndex(m => t >= m.at - 0.05);
    if (i !== at.current) { at.current = i; setNow(i); momentCb.current?.(i); }
    if (time.current) time.current.textContent = `${clock(t)} / ${clock(total)}`;
  }, [film.seconds, moments]);

  const light = useCallback((from: CanvasImageSource) => {
    const c = glow?.current;
    if (c) c.getContext('2d')?.drawImage(from, 0, 0, c.width, c.height);
  }, [glow]);

  // Jumps from the list of moments, and links that open at one.
  const go = useCallback((t: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = Math.min(t, film.seconds - 0.5);
    v.play().catch(() => {}); // a browser may hold the sound back until a tap: the picture still waits at that moment
  }, [film.seconds]);
  useEffect(() => {
    if (seek) seek.current = go;
    const t = fromLink ? Number(new URLSearchParams(window.location.search).get('t')) : 0;
    if (t > 0) go(t);
    return () => { if (seek) seek.current = null; };
  }, [go, fromLink, seek]);

  // The panel of moments takes the focus when it opens and gives it back.
  useEffect(() => { if (open) panel.current?.querySelector<HTMLElement>('[aria-current]')?.focus({ preventScroll: true }); }, [open]);
  const close = () => { setOpen(false); opener.current?.focus({ preventScroll: true }); };
  const pick = (t: number) => {
    go(t);
    if (panel.current!.parentElement!.clientWidth <= 640) close(); // it covers a narrow picture; beside a wide one it can stay
  };

  // Before it plays, the room is lit by the poster.
  useEffect(() => {
    if (!glow) return;
    const img = new Image();
    img.onload = () => { if (video.current?.paused) light(img); };
    img.src = film.poster;
    return () => { img.onload = null; };
  }, [film.poster, glow, light]);

  // The sound that moves the title loads when the player comes near the screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let live = true;
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      loadWave(film.src).then(w => { if (live) wave.current = w; });
    }, { rootMargin: '400px' });
    near.observe(el);
    return () => { live = false; near.disconnect(); };
  }, [film.src]);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, n = 0, drive = playing ? 0 : 1;
    if (!playing && !started) return;
    const tick = () => {
      drive += ((playing ? 1 : 0) - drive) * 0.09;
      const settled = !playing && drive < 0.01;
      draw();
      const v = video.current, w = wave.current;
      if (!still && v && w) {
        const d = drive;
        frameCb.current?.(settled ? null : ago => d * (0.6 * sample(w.bands[0], w.rate, v.currentTime - ago) + 0.4 * sample(w.bands[1], w.rate, v.currentTime - ago)));
      }
      if (v && n++ % 6 === 0 && v.readyState > 1) light(v);
      if (!settled) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, started, draw, light]);
  useEffect(() => () => frameCb.current?.(null), []);

  // Only one thing on the page plays sound at a time.
  useEffect(() => {
    const quiet = (e: Event) => { if ((e as CustomEvent).detail !== video.current) video.current?.pause(); };
    window.addEventListener('ss:sound', quiet);
    return () => window.removeEventListener('ss:sound', quiet);
  }, []);

  /** Names the moment under the pointer. */
  const point = (e: PointerEvent<HTMLElement>) => {
    const el = tip.current, r = e.currentTarget.getBoundingClientRect();
    if (!el || !moments.length) return;
    const u = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), t = u * film.seconds;
    el.textContent = `${clock(t)}  ${moments.findLast(m => t >= m.at)?.name ?? ''}`;
    const half = el.offsetWidth / 2, box = root.current!.querySelector('.film-bar')!.getBoundingClientRect();
    const x = Math.min(box.right - half, Math.max(box.left + half, r.left + u * r.width)) - r.left;
    el.style.transform = `translateX(${x - half}px)`;
  };

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };
  const fullscreen = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (root.current?.requestFullscreen) root.current.requestFullscreen().catch(() => {});
    else v?.webkitEnterFullscreen?.();
  };

  return (
    <div ref={root} className={`film ${film.h > film.w ? 'film--tall ' : ''}${playing ? 'is-playing ' : ''}${started ? 'is-started' : ''}`} style={{ '--r': film.w / film.h } as CSSProperties} role="group" aria-label={`${film.name}, video player`}>
      <video
        ref={video}
        className="film-video"
        src={film.src}
        poster={film.poster}
        width={film.w}
        height={film.h}
        preload="metadata"
        playsInline
        autoPlay={autoPlay}
        loop={loop}
        aria-label={film.alt}
        onClick={() => { if (open) setOpen(false); else toggle(); }}
        onPlay={() => { setPlaying(true); setStarted(true); window.dispatchEvent(new CustomEvent('ss:sound', { detail: video.current })); }}
        onPause={() => setPlaying(false)}
        onSeeked={() => { if (video.current?.paused) draw(); }}
        onError={() => setFailed(true)}
      />
      <div className="film-view"><div className="film-picture">
      <p className="film-mark" aria-hidden="true"><SoulShadesMark /></p>

      {failed ? (
        <p className="film-error" role="alert">This video didn’t load. <a href={film.src}>Open the file</a></p>
      ) : !started && !open && (
        <button type="button" className="film-start" onClick={toggle} aria-label={`Play ${film.name}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L20 12z" fill="currentColor" /></svg>
        </button>
      )}

      {open && (
        <div ref={panel} className="film-moments" role="group" aria-label="Key moments"
          onKeyDown={e => { if (e.key === 'Escape') close(); if (e.key.startsWith('Arrow')) e.stopPropagation(); }}>
          <div className="film-moments-head">
            <p>Key moments</p>
            <button type="button" className="film-btn" onClick={close} aria-label="Close key moments">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <ol>
            {moments.map((m, i) => (
              <li key={m.at}>
                <button type="button" onClick={() => pick(m.at)} aria-current={i === Math.max(0, now) ? 'step' : undefined}>
                  <img src={m.img} alt="" width={400} height={320} decoding="async" />
                  <span><b>{m.name}</b><i>{clock(m.at)}</i></span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="film-bar">
        {moments.length > 0 && (
          <button ref={opener} type="button" className="film-now" onClick={() => setOpen(o => !o)} aria-expanded={open}
            aria-label={started ? `Key moments, now: ${moments[Math.max(0, now)].name}` : 'Key moments'}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></svg>
            <span>{started ? moments[Math.max(0, now)].name : 'Key moments'}</span>
          </button>
        )}
        <button type="button" className="film-btn" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /> : <path d="M7 4.5v15L20 12z" fill="currentColor" />}</svg>
        </button>
        <div className="film-line" onPointerMove={point} onPointerDown={point}>
          <SoundBars src={film.src} done={line} />
          {moments.slice(1).map(m => <i key={m.at} className="film-tick" style={{ left: `${(m.at / film.seconds) * 100}%` }} aria-hidden="true" />)}
          {moments.length > 0 && <span ref={tip} className="film-tip" aria-hidden="true" />}
          <input
            ref={range} type="range" min={0} max={film.seconds} step={0.1} defaultValue={0}
            aria-label="Move through the video"
            onKeyDown={e => {
              const by = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2 }[e.key], v = video.current;
              if (by && v) { e.preventDefault(); v.currentTime = Math.max(0, Math.min(film.seconds, v.currentTime + by)); }
            }}
            onChange={e => { if (video.current) { video.current.currentTime = Number(e.target.value); } }}
          />
        </div>
        <span className="film-time" ref={time}>{`0:00 / ${clock(film.seconds)}`}</span>
        <button type="button" className="film-btn" onClick={() => { const v = video.current; if (v) { v.muted = !v.muted; setMuted(v.muted); } }} aria-pressed={muted} aria-label="Mute">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />{muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11" />}
          </svg>
        </button>
        <button type="button" className="film-btn" onClick={fullscreen} aria-label="Full screen">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
        </button>
      </div>
      </div></div>
    </div>
  );
}
