import { useCallback, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import SoundFilm, { type Film, type LevelAt } from '../components/SoundFilm';
import ShadesRail from '../components/ShadesRail';
import SoundTitle from '../components/SoundTitle';
import { media } from '../data/media';
import { responsive } from '../lib/img';
import { GET_UP_FILM, YOUTUBE_FILMS, homeMediaSchema } from './films';

/* The screening room: one wide stage, lit by its own picture, with the
   programme under it as a strip of frames. Films kept on our own site show
   their sound as a gold wave while they play, and the room's title moves with
   it. The YouTube films play in YouTube's own player, untouched, and nothing
   loads from YouTube until one is chosen. */

const violin = media('hutong-violin-over-the-set');
const VIOLIN_FILM: Film = {
  src: violin.src, poster: violin.poster!, name: 'Live violin over the set', alt: violin.alt, w: violin.w, h: violin.h, seconds: violin.seconds!,
};

type Item = { name: string; line: string; pic: string; focus?: string; film?: Film; youtube?: string; page: { href: string; label: string } };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const PROGRAMME: Item[] = [
  { name: 'Get Up', line: `The official visualizer, ${clock(183)}`, pic: GET_UP_FILM.poster, film: GET_UP_FILM, page: { href: '/get-up', label: 'About the release' } },
  { name: 'Live violin over the set', line: `A private event at Hutong, ${clock(violin.seconds!)}`, pic: violin.poster!, focus: '50% 30%', film: VIOLIN_FILM, page: { href: '/videos/hutong-violin-over-the-set', label: 'The story behind this clip' } },
  ...YOUTUBE_FILMS.map(v => ({ name: v.name, line: `${v.line}, ${clock(v.seconds)}`, pic: v.cover, youtube: v.id, page: { href: `https://www.youtube.com/watch?v=${v.id}`, label: 'Watch on YouTube' } })),
];

const small = (src: string) => responsive(src, '').srcSet?.split(' ')[0] ?? src;
const REEL = PROGRAMME.map(p => ({ name: p.name, pic: small(p.pic), focus: p.focus }));

export default function ScreeningRoom() {
  const reel = useRef<HTMLUListElement>(null);
  const [on, setOn] = useState(0);
  const title = useRef<((level: LevelAt | null) => void) | null>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const move = useCallback((level: LevelAt | null) => title.current?.(level), []);
  const item = PROGRAMME[on];

  return (
    <section className="mx-screening" id="videos" aria-labelledby="mx-screening-title">
      <Helmet><script type="application/ld+json">{JSON.stringify(homeMediaSchema)}</script></Helmet>
      {item.film && <canvas ref={glow} className="mx-glow" width={32} height={18} aria-hidden="true" />}
      <SoundTitle text="Screening room" id="mx-screening-title" className="mx-screening-title" link={title} />

      <div className="mx-stage">
        {item.film ? (
          <SoundFilm key={item.film.src} film={item.film} onFrame={move} glow={glow} />
        ) : (
          <iframe
            key={item.youtube}
            src={`https://www.youtube-nocookie.com/embed/${item.youtube}?autoplay=1&rel=0`}
            title={`Soul Shades: ${item.name}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        )}
      </div>

      <div className="mx-now">
        <p className="mx-now-name" aria-live="polite">{item.name}</p>
        <p className="mx-now-links">
          <a href={item.page.href} {...(item.youtube ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{item.page.label}</a>
          <a href="/performances">Every photo and clip</a>
        </p>
      </div>

      <ul className="mx-programme" ref={reel} aria-label="Choose a film">
        {PROGRAMME.map((p, i) => (
          <li key={p.name}>
            <button type="button" aria-pressed={i === on} onClick={() => setOn(i)}>
              <span className="mx-programme-pic"><img {...responsive(p.pic, '(min-width: 1000px) 40vw, 66vw')} alt="" style={{ objectPosition: p.focus }} loading="lazy" decoding="async" /></span>
              <span className="mx-programme-name">{p.name}</span>
              <span className="mx-programme-line">{p.line}</span>
            </button>
          </li>
        ))}
      </ul>
      <ShadesRail row={reel} items={REEL} id="reel" />
    </section>
  );
}
