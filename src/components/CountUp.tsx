import { useEffect, useRef } from 'react';

/* "1,000+" counts up from 0 the first time it is seen. The real value is what
   React renders, so the saved HTML, search engines, reduced motion and no
   JavaScript all get the finished number. Text without a number is left alone. */
export default function CountUp({ value, className, ms = 1600 }: { value: string; className?: string; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const m = value.match(/^([\d,]+)(.*)$/);
    if (!el || !m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const end = Number(m[1].replace(/,/g, ''));
    const put = (n: number) => { el.textContent = n === end ? value : n.toLocaleString('en-US') + m[2]; };
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { if (!raf) put(0); return; }
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, Math.max(0, (t - t0) / ms));
        put(Math.round(end * (1 - Math.pow(1 - p, 4))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { rootMargin: '0px 0px -18% 0px' });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); put(end); };
  }, [value, ms]);
  return <span ref={ref} className={className}>{value}</span>;
}
