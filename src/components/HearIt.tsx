import { useCallback, useRef } from 'react';
import { clipPath, eventOf, media, type MediaSlug } from '../data/media';
import SoundFilm, { type LevelAt } from './SoundFilm';
import SoundTitle from './SoundTitle';

/* "Hear it": a real clip from a real night, played with its sound. The room
   takes its light from the picture and the title moves with the music. */
export default function HearIt({ slug, title }: { slug: MediaSlug; title: string }) {
  const m = media(slug);
  const letters = useRef<((level: LevelAt | null) => void) | null>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const move = useCallback((level: LevelAt | null) => letters.current?.(level), []);
  return (
    <section className="hear pg-night" aria-labelledby="hear-title">
      <canvas ref={glow} className="hear-glow" width={18} height={32} aria-hidden="true" />
      <div className="hear-in">
        <div className="hear-film">
          <SoundFilm film={{ src: m.src, poster: m.poster!, name: m.cap, alt: m.alt, w: m.w, h: m.h, seconds: m.seconds! }} onFrame={move} glow={glow} />
        </div>
        <div className="hear-text">
          <SoundTitle text={title} id="hear-title" link={letters} />
          <p className="hear-where"><strong>{m.cap}</strong><br />{eventOf(m).place}, {eventOf(m).date}</p>
          <p className="hear-links"><a href={clipPath(slug)}>The story behind this clip</a><a href="/performances">Every photo and clip</a></p>
        </div>
      </div>
    </section>
  );
}
