import { useEffect, useRef, type RefObject } from 'react';
import type { LevelAt } from './SoundFilm';

/** Where a player hands its sound to a title. */
export type SoundLink = RefObject<((level: LevelAt | null) => void) | null>;

/* A title whose letters widen and gain weight with a film's sound, one after
   another. Screen readers get the plain words. */
export default function SoundTitle({ text, as: Tag = 'h2', id, className = '', link }: { text: string; as?: 'h1' | 'h2'; id?: string; className?: string; link: SoundLink }) {
  const root = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    link.current = level => {
      const el = root.current;
      if (!el) return;
      el.classList.toggle('is-live', Boolean(level));
      el.querySelectorAll<HTMLElement>('.st-word > span').forEach((s, i) => {
        const v = level ? Math.min(1, level(i * 0.07)) : null;
        s.style.fontVariationSettings = v === null ? '' : `"wdth" ${(78 + v * 47).toFixed(1)}, "wght" ${Math.round(360 + v * 440)}`;
      });
    };
    return () => { link.current = null; };
  }, [link]);

  return (
    <Tag ref={root} id={id} className={`st ${className}`} aria-label={text}>
      {text.split(' ').map((word, w) => (
        <span key={w} aria-hidden="true">{w > 0 && ' '}<span className="st-word">{[...word].map((c, i) => <span key={i}>{c}</span>)}</span></span>
      ))}
    </Tag>
  );
}
