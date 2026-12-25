import { useEffect, useRef, useState } from 'react';
import SoundBars from './SoundBars';
import './dock.css';

/* The phone's own controls, where a thumb already rests: the menu, the page and
   the booking form. The wave in the middle is the page itself, drawn with the
   sound of Get Up: gold is what has been read. Slide along it to travel, and
   the name of each section comes up as you pass. The bar at the top steps
   aside while this one is out. */
const SONG = '/videos/soul-shades-get-up-official-visualizer.mp4';

export default function Dock({ onMenu, onBook }: { onMenu: () => void; onBook: () => void }) {
  const gold = useRef<HTMLSpanElement>(null);
  const [out, setOut] = useState(false);
  const [name, setName] = useState('');
  const stops = useRef<{ y: number; name: string }[]>([]);

  useEffect(() => {
    const phone = window.matchMedia('(max-width: 819px)');
    let raf = 0, form = false;
    const draw = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight, u = max > 0 ? Math.min(1, scrollY / max) : 0;
      if (gold.current) gold.current.style.clipPath = `inset(0 ${(1 - u) * 100}% 0 0)`;
      const typing = document.activeElement?.matches('input:not([type=range]):not([type=checkbox]), textarea, select') ?? false;
      const show = phone.matches && !form && !typing && scrollY > innerHeight * 0.6 && document.body.style.position !== 'fixed';
      setOut(show);
      document.documentElement.toggleAttribute('data-dock', show);
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    const seen = new IntersectionObserver(([e]) => { form = e.isIntersecting; ask(); });
    const el = document.querySelector('.book-form');
    if (el) seen.observe(el);
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    document.addEventListener('focusin', ask);
    document.addEventListener('focusout', ask);
    ask();
    return () => {
      cancelAnimationFrame(raf); seen.disconnect();
      removeEventListener('scroll', ask); removeEventListener('resize', ask);
      document.removeEventListener('focusin', ask); document.removeEventListener('focusout', ask);
      document.documentElement.removeAttribute('data-dock');
    };
  }, []);

  const measure = () => {
    stops.current = [...document.querySelectorAll<HTMLElement>('#root h1, #root h2')]
      .filter(h => h.offsetParent && !h.closest('[role=dialog]'))
      .map(h => ({ y: h.getBoundingClientRect().top + scrollY - innerHeight * 0.5, name: h.innerText.replace(/\s+/g, ' ').trim() }));
  };
  const travel = (v: number) => {
    const y = v / 1000 * (document.documentElement.scrollHeight - innerHeight);
    window.scrollTo({ top: y, behavior: 'instant' });
    setName(stops.current.findLast(s => s.y <= y)?.name ?? 'Top');
  };

  return (
    <div className="dock" data-out={out || undefined} inert={!out}>
      <p className="dock-name" data-on={name ? '' : undefined} aria-hidden="true">{name}</p>
      <button type="button" className="dock-menu" onClick={onMenu} aria-label="Open menu">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 8h16M4 16h10" /></svg>
      </button>
      <div className="dock-wave">
        <SoundBars src={SONG} done={gold} />
        <input
          type="range" min={0} max={1000} step={1} defaultValue={0} aria-label="Move through the page"
          onPointerDown={measure} onKeyDown={measure}
          onChange={e => travel(+e.target.value)}
          onPointerUp={e => { setName(''); e.currentTarget.blur(); }} onPointerCancel={() => setName('')} onBlur={() => setName('')}
        />
      </div>
      <button type="button" className="dock-book" onClick={e => { e.currentTarget.focus(); onBook(); }}>Book</button>
    </div>
  );
}
