import { useEffect, useRef } from 'react';

/* A title that leans toward the pointer: letters near it stand wide and heavy,
   letters far from it draw in. Still for touch and for reduced motion. */
export default function PointerTitle({ text }: { text: string }) {
  const root = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    const letters = [...el.querySelectorAll<HTMLElement>('.st-word > span')];
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const near = letters.map(s => {
          const r = s.getBoundingClientRect();
          return Math.max(0, 1 - Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) / 420);
        });
        letters.forEach((s, i) => { s.style.fontVariationSettings = `"wdth" ${(80 + near[i] * 45).toFixed(1)}, "wght" ${Math.round(320 + near[i] * 520)}`; });
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); };
  }, []);
  return (
    <h1 ref={root} className="st notfound-title" aria-label={text}>
      {text.split(' ').map((word, w) => (
        <span key={w} aria-hidden="true">{w > 0 && ' '}<span className="st-word">{[...word].map((c, i) => <span key={i}>{c}</span>)}</span></span>
      ))}
    </h1>
  );
}
