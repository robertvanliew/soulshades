import { useRef, type TextareaHTMLAttributes } from 'react';
import './growbox.css';

/* A message box with a handle people can see. Drag it down for more room, tap
   it for a bit more, or use the arrow keys. The box also grows by itself as
   the message gets longer, and never shrinks below what is written. */
const MIN = 116, STEP = 96;

export default function GrowBox({ onChange, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const box = useRef<HTMLTextAreaElement>(null);
  const drag = useRef<{ y: number; h: number; moved: boolean } | null>(null);
  const size = (h: number) => {
    const el = box.current!;
    const max = Math.max(MIN, Math.round(window.innerHeight * 0.7));
    el.style.height = `${Math.min(max, Math.max(MIN, h))}px`;
  };
  return (
    <div className="grow">
      <textarea
        {...rest}
        ref={box}
        onChange={e => { onChange?.(e); if (e.target.scrollHeight > e.target.clientHeight) size(e.target.scrollHeight + 2); }}
      />
      <button
        type="button"
        className="grow-handle"
        aria-label="Make the message box taller. Up and down arrow keys change its height."
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { y: e.clientY, h: box.current!.offsetHeight, moved: false };
        }}
        onPointerMove={e => {
          const d = drag.current;
          if (!d) return;
          if (Math.abs(e.clientY - d.y) > 3) d.moved = true;
          if (d.moved) size(d.h + e.clientY - d.y);
        }}
        onPointerCancel={() => { drag.current = null; }}
        onClick={() => {
          const moved = drag.current?.moved;
          drag.current = null;
          if (!moved) size(box.current!.offsetHeight + STEP);
        }}
        onKeyDown={e => {
          if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
          e.preventDefault();
          size(box.current!.offsetHeight + (e.key === 'ArrowDown' ? 32 : -32));
        }}
      >
        <svg viewBox="0 0 28 14" width="28" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 2h20M9 7l5 5 5-5" /></svg>
        <span>Drag down for more room</span>
      </button>
    </div>
  );
}
