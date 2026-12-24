import { useCallback, useEffect, useRef, useState } from 'react';
import { clipPath, eventOf, media } from '../data/media';
import { clock, nightMessage, NIGHTS, type Night } from '../data/nights';
import { useBookingDialog } from './BookingDialog';
import SoundBars from './SoundBars';
import './film.css';
import './night.css';

/* Hear your night: an event from the first guest to the last song. The clips
   play in order and fade into each other, a clock runs through the evening and
   the sky behind it goes from late sun to midnight. The parts a visitor keeps
   go into the booking form. Two video elements take turns, so the next part is
   already loaded when the one before it ends. */

const FADE = 1.6; // seconds two clips overlap

// The sky by the clock: high, middle, horizon. Dark enough for light text all the way.
const SKY: [number, number[], number[], number[]][] = [
  [17 * 60, [58, 44, 34], [104, 62, 34], [150, 88, 42]],
  [18 * 60, [36, 32, 40], [78, 46, 38], [138, 70, 36]],
  [19 * 60, [18, 22, 34], [38, 34, 46], [84, 48, 38]],
  [20.5 * 60, [10, 13, 22], [18, 20, 32], [38, 30, 34]],
  [23 * 60, [8, 7, 7], [12, 10, 10], [26, 18, 12]],
];
function skyFor(min: number) {
  const n = Math.max(1, SKY.findIndex(s => s[0] >= min)) || SKY.length - 1;
  const last = min >= SKY[SKY.length - 1][0] ? SKY.length - 1 : n;
  const a = SKY[last - 1], b = SKY[last];
  const u = Math.min(1, Math.max(0, (min - a[0]) / (b[0] - a[0])));
  const mix = (k: 1 | 2 | 3) => `rgb(${a[k].map((v, i) => Math.round(v + (b[k][i] - v) * u)).join(' ')})`;
  return `linear-gradient(${mix(1)}, ${mix(2)} 58%, ${mix(3)})`;
}

const Play = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>;
const Pause = () => <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" /><rect x="9.5" y="2.5" width="3" height="11" /></svg>;

export default function HearYourNight({ start = 'wedding' }: { start?: Night['id'] }) {
  const book = useBookingDialog();
  const [night, setNight] = useState(() => NIGHTS.find(n => n.id === start)!);
  const [at, setAt] = useState(0);
  const [front, setFront] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [off, setOff] = useState<string[]>([]);

  const root = useRef<HTMLElement>(null);
  const time = useRef<HTMLParagraphElement>(null);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const lines = useRef<(HTMLInputElement | null)[]>([]);
  // What the frame loop reads, kept out of React so nothing re-renders 60 times a second.
  const live = useRef({ night, at: 0, front: 0, off, fadeFrom: 0, fading: false });
  live.current.night = night;
  live.current.off = off;

  const next = useCallback((from: number) => {
    const { night: n, off: o } = live.current;
    return n.parts.findIndex((p, i) => i > from && !o.includes(p.id));
  }, []);

  /** Shows a part from a given second, fading out of whatever is on. */
  const go = useCallback((i: number, t = 0, play = true) => {
    const s = live.current;
    const src = media(s.night.parts[i].clip).src;
    const old = vids.current[s.front]!;
    const same = old.getAttribute('src') === src && i === s.at;
    const el = same ? old : vids.current[1 - s.front]!;
    if (el.getAttribute('src') !== src) { el.src = src; el.load(); }
    if (el.readyState >= 1) el.currentTime = t;
    else el.addEventListener('loadedmetadata', () => { el.currentTime = t; }, { once: true });
    if (!same) {
      const fade = play && !old.paused;
      el.volume = fade ? 0 : 1;
      s.fading = fade;
      s.fadeFrom = performance.now();
      if (!fade) old.pause();
      s.front = 1 - s.front;
      s.at = i;
      setFront(s.front);
      setAt(i);
    }
    setEnded(false);
    if (play) {
      // Phones only let a video start by itself later if it was started by a touch once.
      const other = vids.current[1 - s.front]!;
      if (!other.dataset.ready && other.paused) {
        other.dataset.ready = '1';
        const n = next(i);
        if (n > 0 && !s.fading) {
          other.src = media(s.night.parts[n].clip).src;
          other.muted = true;
          other.play().then(() => { if (vids.current[s.front] !== other) { other.pause(); other.currentTime = 0; } other.muted = false; }, () => { other.muted = false; });
        }
      }
      el.play().catch(() => setPlaying(false));
    }
  }, [next]);

  // Clock, sky and wave follow the sound.
  useEffect(() => {
    let raf = 0, lastSky = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const s = live.current, el = vids.current[s.front], old = vids.current[1 - s.front];
      if (!el) return;
      const part = s.night.parts[s.at], total = media(part.clip).seconds!;
      const len = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : total;
      const u = Math.min(1, el.currentTime / len);
      if (s.fading && old) {
        const f = Math.min(1, (now - s.fadeFrom) / (FADE * 1000));
        el.volume = Math.sin(f * Math.PI / 2);
        old.volume = Math.cos(f * Math.PI / 2);
        if (f === 1) {
          s.fading = false;
          old.pause(); old.volume = 1;
          const n = next(s.at);
          if (n > 0) { old.src = media(s.night.parts[n].clip).src; old.load(); }
        }
      }
      s.night.parts.forEach((_, i) => {
        const p = i < s.at ? 1 : i > s.at ? 0 : u;
        const f = fills.current[i], l = lines.current[i];
        if (f) f.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`;
        if (l && document.activeElement !== l) l.value = String(p * 100);
      });
      if (now - lastSky > 160) {
        lastSky = now;
        const m = part.from + (part.until - part.from) * u;
        if (root.current) root.current.style.backgroundImage = skyFor(m);
        if (time.current) time.current.textContent = clock(m);
      }
      if (!el.paused && !s.fading && len - el.currentTime < FADE) {
        const n = next(s.at);
        if (n > 0) go(n);
      }
    };
    // Only while it is on screen or making sound.
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting || vids.current.some(v => v && !v.paused)) raf = requestAnimationFrame(tick);
    });
    seen.observe(root.current!);
    return () => { cancelAnimationFrame(raf); seen.disconnect(); };
  }, [go, next]);

  // One sound at a time on the page.
  useEffect(() => {
    const quiet = (e: Event) => {
      if (!vids.current.includes((e as CustomEvent).detail)) vids.current.forEach(v => v?.pause());
    };
    window.addEventListener('ss:sound', quiet);
    return () => window.removeEventListener('ss:sound', quiet);
  }, []);

  const toggle = () => {
    const el = vids.current[live.current.front]!;
    if (!el.paused) { vids.current.forEach(v => v?.pause()); return; }
    const first = next(-1);
    if (ended || (off.includes(night.parts[at].id))) go(Math.max(0, first)); else go(at, el.currentTime);
  };

  const choose = (n: Night) => {
    const on = playing;
    live.current.night = n;
    live.current.off = [];
    vids.current.forEach(v => v?.pause());
    setNight(n);
    setOff([]);
    live.current.at = -1; // so part one always counts as a change
    go(0, 0, on);
  };

  const kept = night.parts.filter(p => !off.includes(p.id));
  const keep = (id: string) => setOff(o => (o.includes(id) ? o.filter(x => x !== id) : kept.length > 1 ? [...o, id] : o));
  const now = media(night.parts[at].clip);
  const nextUp = next(at) > 0 ? night.parts[next(at)].name : '';
  const first = media(NIGHTS.find(n => n.id === start)!.parts[0].clip);

  return (
    <section ref={root} className="hn" id="hear-your-night" aria-labelledby="hn-title" style={{ backgroundImage: skyFor(night.parts[0].from) }}>
      <div className="hn-in">
        <div className="hn-film">
          {[0, 1].map(k => (
            <video
              key={k}
              ref={el => { vids.current[k] = el; }}
              className={front === k ? 'is-on' : ''}
              src={k === 0 ? first.src : undefined}
              poster={k === 0 ? first.poster : undefined}
              preload="none"
              playsInline
              aria-hidden={front !== k}
              aria-label={front === k ? now.alt : undefined}
              onPlay={e => { if (k === live.current.front) { setPlaying(true); window.dispatchEvent(new CustomEvent('ss:sound', { detail: e.currentTarget })); } }}
              onPause={() => { if (k === live.current.front) setPlaying(false); }}
              onEnded={() => { if (k === live.current.front && next(live.current.at) < 0) setEnded(true); }}
            />
          ))}
          <button type="button" className="hn-film-hit" onClick={toggle} tabIndex={-1} aria-hidden="true" />
        </div>

        <div className="hn-side">
          <h2 id="hn-title" className="hn-title">Hear your night</h2>
          <p className="hn-lede">Press play and the evening runs in order, from the first guest to the last song. Untick any part you don’t need.</p>
          <div className="hn-tabs" role="group" aria-label="Kind of event">
            {NIGHTS.map(n => <button key={n.id} type="button" aria-pressed={n.id === night.id} onClick={() => n.id !== night.id && choose(n)}>{n.tab}</button>)}
          </div>
          <div className="hn-now">
            <button type="button" className="hn-play" onClick={toggle} aria-label={playing ? 'Pause the night' : 'Play the night'}>{playing ? <Pause /> : <Play />}</button>
            <div>
              <p className="hn-clock" ref={time} aria-hidden="true">{clock(night.parts[0].from)}</p>
              <p className="hn-part" aria-live="polite"><strong>{night.parts[at].name}</strong>{nextUp && <span>Next: {nextUp}</span>}</p>
            </div>
          </div>
          <p className="hn-where">On screen: <a href={clipPath(night.parts[at].clip)}>{now.cap}</a>, {eventOf(now).place}. {night.note}</p>
          <button
            type="button" className="hn-book" aria-haspopup="dialog"
            onClick={e => { vids.current.forEach(v => v?.pause()); e.currentTarget.focus(); book(night.service, night.eventType, undefined, nightMessage(night, kept)); }}
          >
            {ended ? 'Get a quote for that night' : 'Get a quote for this night'}
          </button>
        </div>

        <ol className="hn-parts" style={{ '--n': night.parts.length } as React.CSSProperties}>
          {night.parts.map((p, i) => {
            const out = off.includes(p.id);
            return (
              <li key={`${night.id}-${p.id}`} className={`${i === at ? 'is-now' : ''}${out ? ' is-off' : ''}`}>
                <div className="hn-wave">
                  <SoundBars src={media(p.clip).src} done={{ get current() { return fills.current[i] ?? null; }, set current(el) { fills.current[i] = el; } }} />
                  <input
                    ref={el => { lines.current[i] = el; }}
                    type="range" min={0} max={100} step={1} defaultValue={0} disabled={out}
                    aria-label={`Play from a point in the ${p.name.toLowerCase()}`}
                    onChange={e => go(i, +e.target.value / 100 * media(p.clip).seconds!)}
                    onPointerUp={e => e.currentTarget.blur()}
                  />
                </div>
                <p className="hn-time">{clock(p.from)}</p>
                <h3>{p.name}</h3>
                <p>{p.plays}</p>
                <p className="hn-price">{p.price}</p>
                <label className="hn-keep"><input type="checkbox" checked={!out} disabled={!out && kept.length === 1} onChange={() => keep(p.id)} /> Include {p.name.toLowerCase()}</label>
              </li>
            );
          })}
        </ol>
        <p className="hn-small">Times are a sample evening. Prices are starting rates; your quote is written for your date, hours and place.</p>
      </div>
    </section>
  );
}
