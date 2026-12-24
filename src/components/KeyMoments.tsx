import type { CSSProperties } from 'react';
import type { Moment } from '../data/moments';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** The moments of a video as a strip of stills. Each is a real link (?t=14), so it can be copied and shared; a plain click plays from there. */
export default function KeyMoments({ moments, current, onPick }: { moments: Moment[]; current: number; onPick: (at: number) => void }) {
  if (!moments.length) return null;
  return (
    <section className="km" aria-labelledby="km-h">
      <h2 id="km-h">Key moments</h2>
      <ol style={{ '--n': moments.length } as CSSProperties}>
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
    </section>
  );
}
