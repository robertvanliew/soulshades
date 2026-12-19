import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ENTRIES } from '../data/media';
import { small, webp } from '../lib/img';

/* A name in the text (or a pin on a photo) that opens a small card: a
   close-up from our own picture, who made it and when, and links to the
   museum's record. Mouse and keyboard preview on hover/focus; a tap opens the
   card instead of leaving the page. */

type Spot = { left: number; top: number; above: boolean };
const WIDTH = 320;

export function useEntryCard(id: string) {
  const en = ENTRIES[id];
  const cardId = useId();
  const ref = useRef<HTMLElement | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const [spot, setSpot] = useState<Spot | null>(null);

  const show = useCallback((delay = 0) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const r = ref.current?.getClientRects()[0];
      if (!r) return;
      const above = r.bottom + 360 > window.innerHeight && r.top > 360;
      const w = Math.min(WIDTH, window.innerWidth - 24);
      setSpot({ left: Math.max(12, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 12)), top: above ? r.top - 10 : r.bottom + 10, above });
    }, delay);
  }, []);
  const hide = useCallback((delay = 0) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSpot(null), delay);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!spot) return;
    const off = () => hide();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') hide(); };
    const tap = (e: Event) => { if (!card.current?.contains(e.target as Node) && !ref.current?.contains(e.target as Node)) hide(); };
    window.addEventListener('scroll', off, { passive: true });
    window.addEventListener('keydown', key);
    document.addEventListener('pointerdown', tap);
    return () => { window.removeEventListener('scroll', off); window.removeEventListener('keydown', key); document.removeEventListener('pointerdown', tap); };
  }, [spot, hide]);

  const hover = {
    onPointerEnter: (e: PointerEvent) => { if (e.pointerType === 'mouse') show(120); },
    onPointerLeave: (e: PointerEvent) => { if (e.pointerType === 'mouse') hide(160); },
  };
  const c = en.crop;
  const el = spot && createPortal(
    <div ref={card} id={cardId} role="group" aria-label={`About ${en.name}`} className="ent-card" data-above={spot.above || undefined} style={{ left: spot.left, top: spot.top } as CSSProperties}
      onPointerEnter={() => window.clearTimeout(timer.current)} onPointerLeave={hover.onPointerLeave}>
      {c && <div className="ent-crop" aria-hidden="true"><img src={c.zoom > 2 ? webp(c.src) : small(c.src)} alt="" style={{ objectPosition: `${c.x}% ${c.y}%`, transformOrigin: `${c.x}% ${c.y}%`, transform: `scale(${c.zoom / 1.6})` }} /></div>}
      <div className="ent-body">
        <strong>{en.name}</strong>
        <span>{en.meta}</span>
        <p>{en.note}</p>
        <p className="ent-links">{en.links.map(l => <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}</a>)}</p>
      </div>
    </div>,
    document.body,
  );
  return { en, ref, cardId, open: spot !== null, show, hide, hover, card: el };
}

export default function Entry({ id, children }: { id: string; children: ReactNode }) {
  const { en, ref, cardId, open, show, hide, hover, card } = useEntryCard(id);
  const touch = useRef(false);
  return (
    <>
      <a ref={ref as React.RefObject<HTMLAnchorElement>} className="ent" href={en.links[0].href} target="_blank" rel="noopener" aria-describedby={open ? cardId : undefined}
        {...hover}
        onPointerDown={e => { touch.current = e.pointerType !== 'mouse'; }}
        onFocus={e => { if (e.currentTarget.matches(':focus-visible')) show(); }}
        onBlur={() => hide(120)}
        onClick={e => { if (touch.current && !open) { e.preventDefault(); show(); } }}
      >{children}</a>
      {card}
    </>
  );
}
