import { useEffect, useRef, useState } from 'react';
import { loadWave, sample, type Wave } from '../lib/soundwave';
import { canSetVolume, setLevel, toggleMute, useVolume, volume } from '../lib/volume';
import './volume.css';

const STEPS = 14;

/* The sound button is a meter: four bars, low notes to high, moving with what
   is playing. It opens a fader whose steps light up with the music as far as
   the level that is set. The sound was measured ahead of time (soundwave.ts),
   so nothing listens in on the visitor's device. */
export default function VolumeMeter({ video, src, playing }: { video: () => HTMLVideoElement | null; src: string; playing: boolean }) {
  const { level, muted } = useVolume();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const steps = useRef<(HTMLElement | null)[]>([]);
  const find = useRef(video);
  useEffect(() => { find.current = video; });

  useEffect(() => {
    let raf = 0, wave: Wave | null = null, live = true, peak = 0;
    const paint = (v: number[], loud: number) => {
      bars.current.forEach((b, i) => { if (b) b.style.transform = `scaleY(${0.16 + 0.84 * v[i]})`; });
      peak = Math.max(loud, peak - 0.018);
      steps.current.forEach((s, i) => { if (s) s.dataset.lit = i < Math.round(loud * STEPS) ? 'on' : i === Math.round(peak * STEPS) - 1 ? 'peak' : ''; });
    };
    if (!playing) { paint([0.42, 0.78, 1, 0.55], 0); return; } // at rest it still reads as sound
    loadWave(src).then(w => { if (live) wave = w; });
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      const el = find.current(), vol = volume();
      if (el && wave && !still) {
        const v = wave.bands.map(b => sample(b, wave!.rate, el.currentTime) * vol);
        paint(v, Math.min(vol, v.reduce((a, x) => a + x, 0) / v.length * 1.2));
      } else if (still) paint([vol, vol, vol, vol], vol);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { live = false; cancelAnimationFrame(raf); };
  }, [playing, src]);

  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', out);
    root.current?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
    return () => document.removeEventListener('pointerdown', out);
  }, [open]);

  const now = Math.round((muted ? 0 : level) * 100);
  return (
    <div ref={root} className="vol" data-muted={now === 0 || undefined}
      onKeyDown={e => { if (open && e.key === 'Escape') { e.stopPropagation(); setOpen(false); btn.current?.focus(); } else if (open && e.key.startsWith('Arrow')) e.stopPropagation(); }}>
      <button ref={btn} type="button" className="vol-btn" aria-label={now === 0 ? 'Sound, off' : `Sound, ${now} percent`} aria-expanded={open}
        onClick={() => { if (canSetVolume()) setOpen(o => !o); else toggleMute(); }}>
        <span className="vol-bars" aria-hidden="true">{[0, 1, 2, 3].map(i => <i key={i} ref={el => { bars.current[i] = el; }} />)}</span>
      </button>
      {open && (
        <div className="vol-panel">
          <span className="vol-now" aria-hidden="true">{now}</span>
          <div className="vol-fader">
            {Array.from({ length: STEPS }, (_, i) => <i key={i} ref={el => { steps.current[i] = el; }} data-set={i < Math.round(now / 100 * STEPS) || undefined} />)}
            <input type="range" min={0} max={100} value={now} aria-label="Volume" onChange={e => setLevel(+e.target.value / 100)} />
          </div>
          <button type="button" className="vol-mute" onClick={toggleMute}>{now === 0 ? 'Unmute' : 'Mute'}</button>
        </div>
      )}
    </div>
  );
}
