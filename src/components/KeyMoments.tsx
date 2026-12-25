import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react';
import type { Moment } from '../data/moments';
import SoundBars from './SoundBars';
import './moments.css';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`;

/** The moments of a video as a strip of stills. Each is a real link (?t=14), so it can be copied and shared; a plain click plays from there. */
export default function KeyMoments({ moments, current, onPick, src, seconds }: { moments: Moment[]; current: number; onPick: (at: number) => void; src: string; seconds: number }) {
  const strip = useRef<HTMLOListElement>(null);
  if (!moments.length) return null;
  return (
    <section className="km" aria-labelledby="km-h">
      <h2 id="km-h">Key moments</h2>
      <ol ref={strip} id="km-strip" style={{ '--n': moments.length } as CSSProperties}>
        {moments.map((m, i) => (
          <li key={m.at}>
            <a href={`?t=${m.at}`} aria-current={current === i ? 'step' : undefined}
              onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onPick(m.at); }}>
              <img src={m.img} alt="" width={400} height={320} loading="lazy" decoding="async" />
              <span className="km-time">{clock(m.at)}</span>
              <span className="km-name">{m.name}</span>
            </a>
          </li>
        ))}
      </ol>
      <SoundScroll strip={strip} moments={moments} current={current} src={src} seconds={seconds} />
    </section>
  );
}

/* The strip's scroll bar is the video's own sound. The gold stretch is the part
   of the film whose stills are in view, so it widens over a long scene and
   narrows over a quick one. Drag it, tap the wave or use the arrow keys. It is
   there only when the strip is wider than the screen. */
function SoundScroll({ strip, moments, current, src, seconds }: { strip: RefObject<HTMLOListElement | null>; moments: Moment[]; current: number; src: string; seconds: number }) {
  const gold = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const [fits, setFits] = useState(true);
  const starts = moments.map(m => m.at).concat(seconds);
  const key = starts.join();

  /** Second of the film at a place in the row of stills (1.5 = halfway through the second). */
  const secondAt = useCallback((p: number) => {
    const s = key.split(',').map(Number), i = Math.min(s.length - 2, Math.max(0, Math.floor(p)));
    return s[i] + (s[i + 1] - s[i]) * Math.min(1, Math.max(0, p - i));
  }, [key]);

  const draw = useCallback(() => {
    const ol = strip.current, b = bar.current;
    if (!ol || !b) return;
    const cards = [...ol.children] as HTMLElement[], step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
    const from = ol.scrollLeft / step, left = secondAt(from);
    const end = ol.scrollLeft >= ol.scrollWidth - ol.clientWidth - 2;
    const right = end ? seconds : secondAt(from + ol.clientWidth / step);
    if (gold.current) gold.current.style.clipPath = `inset(-20% ${100 - right / seconds * 100}% -20% ${left / seconds * 100}%)`;
    b.style.setProperty('--from', `${left / seconds * 100}%`);
    b.style.setProperty('--to', `${right / seconds * 100}%`);
    const text = `${clock(left)} to ${clock(right)}`;
    b.setAttribute('aria-valuenow', String(Math.round(ol.scrollLeft / Math.max(1, ol.scrollWidth - ol.clientWidth) * 100)));
    b.setAttribute('aria-valuetext', text);
    if (label.current) label.current.textContent = text;
  }, [secondAt, seconds, strip]);

  useEffect(() => {
    const ol = strip.current!;
    const fit = () => { setFits(ol.scrollWidth <= ol.clientWidth + 2); draw(); };
    const size = new ResizeObserver(fit);
    size.observe(ol);
    ol.addEventListener('scroll', draw, { passive: true });
    fit();
    return () => { size.disconnect(); ol.removeEventListener('scroll', draw); };
  }, [draw, strip, fits]);

  // While the film plays, the strip keeps up with it.
  useEffect(() => {
    const ol = strip.current, li = ol?.children[current] as HTMLElement | undefined;
    if (!ol || !li || current < 1) return;
    ol.scrollTo({ left: li.offsetLeft - (ol.children[0] as HTMLElement).offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [current, strip]);

  const to = (e: PointerEvent<HTMLDivElement>) => {
    const ol = strip.current!, r = e.currentTarget.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * seconds;
    const i = Math.max(0, starts.findLastIndex(s => t >= s)), k = Math.min(i, moments.length - 1);
    const p = k + (t - starts[k]) / (starts[k + 1] - starts[k]);
    const step = (ol.children[1] as HTMLElement).offsetLeft - (ol.children[0] as HTMLElement).offsetLeft;
    ol.scrollLeft = p * step - ol.clientWidth / 2;
  };
  if (fits) return null;
  return (
    <div className="km-scroll">
      <div
        ref={bar} className="km-wave" role="scrollbar" aria-controls="km-strip" aria-orientation="horizontal" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} aria-label="Move through the key moments" tabIndex={0}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); strip.current!.style.scrollSnapType = 'none'; to(e); }}
        onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) to(e); }}
        onLostPointerCapture={() => { strip.current!.style.scrollSnapType = ''; }}
        onKeyDown={e => {
          const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key], ol = strip.current!;
          if (!by) return;
          e.preventDefault();
          ol.scrollBy({ left: by * ((ol.children[1] as HTMLElement).offsetLeft - (ol.children[0] as HTMLElement).offsetLeft) });
        }}
      >
        <SoundBars src={src} done={gold} />
        {moments.map((m, i) => <i key={m.at} className="km-dot" data-on={i === current || undefined} style={{ left: `${m.at / seconds * 100}%` }} aria-hidden="true" />)}
      </div>
      <p ref={label} className="km-range" aria-hidden="true" />
    </div>
  );
}
