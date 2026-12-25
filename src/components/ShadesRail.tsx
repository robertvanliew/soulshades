import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import './shadesrail.css';

/* The scroll bar for a row you swipe: a pair of shades on a line. What you are
   looking at is in the lenses, and the next picture slides into them as you
   drag. Under it, the name in view and a button to the next one. It only shows
   while there is more in the row than fits. */
const LENS = 'M5 10Q5 6 9.5 6H47Q52.5 6 51.8 11.5L49.7 26Q48 39 35.5 39H21Q9.5 39 7.5 27Z';
type Item = { name: string; pic: string; focus?: string };

export default function ShadesRail({ row, items, id }: { row: RefObject<HTMLElement | null>; items: Item[]; id: string }) {
  const line = useRef<HTMLDivElement>(null), thumb = useRef<HTMLDivElement>(null), film = useRef<SVGGElement>(null);
  const [on, setOn] = useState(false);
  const [now, setNow] = useState(0);
  const grab = useRef(0);

  const kids = useCallback(() => [...(row.current?.children ?? [])] as HTMLElement[], [row]);
  /** Where the row has to be for each item to sit at its start. */
  const stops = useCallback(() => {
    const el = row.current!, first = kids()[0]?.offsetLeft ?? 0, end = el.scrollWidth - el.clientWidth;
    return kids().map(k => Math.min(end, k.offsetLeft - first));
  }, [row, kids]);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const end = el.scrollWidth - el.clientWidth;
      setOn(end > 8);
      if (end <= 8 || !line.current || !thumb.current) return;
      const share = Math.min(1, Math.max(0, el.scrollLeft / end));
      thumb.current.style.transform = `translateX(${share * (line.current.clientWidth - thumb.current.offsetWidth)}px)`;
      const s = stops(), x = el.scrollLeft;
      const n = s.findIndex((_, i) => i === s.length - 1 || x < s[i + 1]);
      const gap = (s[n + 1] ?? s[n]) - s[n], part = n + (gap > 0 ? Math.min(1, (x - s[n]) / gap) : 0);

      film.current?.setAttribute('transform', `translate(${-(share > 0.995 ? items.length - 1 : part) * 120} 0)`);
      setNow(share > 0.995 ? items.length - 1 : Math.min(items.length - 1, Math.round(part)));
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    const size = new ResizeObserver(ask);
    size.observe(el);
    el.addEventListener('scroll', ask, { passive: true });
    ask();
    return () => { cancelAnimationFrame(raf); size.disconnect(); el.removeEventListener('scroll', ask); };
  }, [row, items, stops, on]);

  const to = (i: number) => row.current?.scrollTo({ left: stops()[i], behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const drag = (e: PointerEvent) => {
    const el = row.current!, r = line.current!.getBoundingClientRect(), w = thumb.current!.offsetWidth;
    el.scrollLeft = Math.min(1, Math.max(0, (e.clientX - r.left - grab.current) / (r.width - w))) * (el.scrollWidth - el.clientWidth);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const t = thumb.current!.getBoundingClientRect(), hit = e.clientX >= t.left && e.clientX <= t.right;
    grab.current = hit ? e.clientX - t.left : t.width / 2;
    e.currentTarget.setPointerCapture(e.pointerId);
    row.current!.style.scrollSnapType = 'none'; // follow the finger, settle after
    e.currentTarget.dataset.drag = '';
    drag(e);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!('drag' in e.currentTarget.dataset)) return;
    delete e.currentTarget.dataset.drag;
    const el = row.current!, s = stops(), x = el.scrollLeft;
    to(s.reduce((best, v, i) => (Math.abs(v - x) < Math.abs(s[best] - x) ? i : best), 0));
    setTimeout(() => { el.style.scrollSnapType = ''; }, 500);
  };

  const last = now === items.length - 1, go = last ? 0 : now + 1;
  return (
    <div className="sr" data-on={on || undefined}>
      <div ref={line} className="sr-line" onPointerDown={down} onPointerMove={e => { if ('drag' in e.currentTarget.dataset) drag(e); }} onPointerUp={up} onPointerCancel={up} aria-hidden="true">
        <div ref={thumb} className="sr-thumb">
          <svg viewBox="0 0 120 44">
            <defs><clipPath id={`${id}-lens`}><path d={LENS} /><path d={LENS} transform="matrix(-1 0 0 1 120 0)" /></clipPath></defs>
            <g clipPath={`url(#${id}-lens)`}>
              <rect width="120" height="44" fill="#1a120b" />
              {on && <g ref={film}>{items.map((x, i) => (
                <foreignObject key={x.name} x={i * 120} width="120" height="44"><img src={x.pic} alt="" loading="lazy" decoding="async" draggable={false} style={{ objectPosition: x.focus }} /></foreignObject>
              ))}</g>}
            </g>
            {on && <image href="/shades-crystal.webp" x="-4" y="-4" width="128" height="52" />}
          </svg>
        </div>
      </div>
      <p className="sr-names">
        <span><strong>{items[now].name}</strong> {now + 1} of {items.length}</span>
        <button type="button" onClick={() => to(go)}>{last ? `Back to ${items[go].name}` : items[go].name}<svg viewBox="0 0 20 12" aria-hidden="true"><path d={last ? 'M19 6H2M7 1L2 6l5 5' : 'M1 6h17M13 1l5 5-5 5'} fill="none" stroke="currentColor" strokeWidth="1.6" /></svg></button>
      </p>
    </div>
  );
}
