import { useEffect, useRef, useState, type RefObject } from 'react';
import { loadWave } from '../lib/soundwave';

/* The clip's whole sound as thin upright bars, the same wave as on Julie's
   site: quiet white for what is to come, gold for what has played. A wide
   player gets more bars, never fatter ones. */
const FLAT = Array(56).fill(18) as number[];

/** Averages the finest bars down to `n`, then stretches them over 18 to 100. */
function shape(peaks: number[], n: number) {
  const step = peaks.length / n;
  const v = Array.from({ length: n }, (_, i) => Math.sqrt(peaks.slice(i * step, (i + 1) * step).reduce((a, x) => a + x * x, 0) / step));
  const max = Math.max(...v), min = Math.min(...v);
  return v.map(x => Math.round(18 + 82 * (max > min ? (x - min) / (max - min) : 0)));
}
const path = (bars: number[]) => bars.map((h, i) => `M${i * 4 + 0.75} ${(100 - h) / 2}h2.5v${h}h-2.5z`).join('');

export default function SoundBars({ src, done, className = '' }: { src: string; done: RefObject<HTMLSpanElement | null>; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const [bars, setBars] = useState(FLAT);

  // Measured when it comes near the screen, and again if its width changes.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let live = true, peaks: number[] | null = null, count = 0;
    const fit = () => {
      if (!peaks) return;
      const n = el.clientWidth > 760 ? 224 : el.clientWidth > 330 ? 112 : 56;
      if (n !== count) { count = n; setBars(shape(peaks, n)); }
    };
    const size = new ResizeObserver(fit);
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      loadWave(src).then(w => { if (live && w) { peaks = w.peaks; fit(); size.observe(el); } });
    }, { rootMargin: '400px' });
    near.observe(el);
    return () => { live = false; near.disconnect(); size.disconnect(); };
  }, [src]);

  const svg = <svg viewBox={`0 0 ${bars.length * 4} 100`} preserveAspectRatio="none"><path d={path(bars)} /></svg>;
  return (
    <span ref={root} className={`bars ${className}`} aria-hidden="true">
      <span>{svg}</span>
      <span ref={done} className="bars-done">{svg}</span>
    </span>
  );
}
