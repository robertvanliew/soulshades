import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { responsive, webp } from '../lib/img';

const COVER = '/releases/get-up.jpg';
const MOTION_WEBM = '/releases/get-up-motion.webm';
const MOTION_MP4 = '/releases/get-up-motion.mp4';
/* Where to hear it, confirmed live on release day. ALL_STORES lists every service. */
export const LISTEN = {
  spotify: 'https://open.spotify.com/album/4ms1f7XrFkb5GQrJc6dpxM',
  apple: 'https://music.apple.com/us/album/get-up/6836767201?i=6836767202',
  youtubeMusic: 'https://music.youtube.com/playlist?list=OLAK5uy_nqFgix37p6XHmKP5Fr5hJtpsm5D_wYcqw',
  amazon: 'https://music.amazon.com/albums/B0HS5MTD2H',
  tidal: 'https://tidal.com/album/580427949',
  soundcloud: 'https://soundcloud.com/soulshades-music/get-up',
};
export const ALL_STORES = 'https://too.fm/wjy0w4';

const saveData = () =>
  typeof navigator !== 'undefined' &&
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

/* Motion art: the still cover is always underneath (it is the image, the
   alt text, and what reduced-motion / data-saver visitors see). The video
   loads only when the card is near the screen, plays only while it is on
   screen, and fades in over the still once it is actually playing. */
export function CoverArt() {
  const reduce = useReducedMotion();
  const [useVideo] = useState(() => !saveData());
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const showVideo = useVideo && !reduce;

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !showVideo) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (v.preload === 'none') v.preload = 'auto';
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    }, { rootMargin: '200px 0px' });
    io.observe(v);
    return () => io.disconnect();
  }, [showVideo]);

  return (
    <div className="nr-art">
      <img
        className="nr-cover"
        loading="lazy"
        {...responsive(COVER, '(min-width: 901px) 440px, 90vw')}
        alt="Cover art for Get Up by Soul Shades: a blue New York skyline under a burst of orange light"
        width={1500}
        height={1500}
        decoding="async"
      />
      {showVideo && (
        <video
          ref={videoRef}
          className={`nr-cover nr-video${playing ? ' is-playing' : ''}`}
          muted
          loop
          playsInline
          preload="none"
          poster={webp(COVER)}
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
        >
          <source src={MOTION_WEBM} type="video/webm" />
          <source src={MOTION_MP4} type="video/mp4" />
        </video>
      )}
    </div>
  );
}

export const RELEASE_URL = 'https://soulshadesmusic.com/get-up';
export const releaseJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MusicRecording',
  '@id': `${RELEASE_URL}#recording`,
  name: 'Get Up',
  byArtist: { '@id': 'https://soulshadesmusic.com/#soulshades' },
  datePublished: '2026-12-18',
  image: 'https://soulshadesmusic.com/releases/get-up.jpg',
  url: RELEASE_URL,
  duration: 'PT3M3S',
  sameAs: Object.values(LISTEN),
  potentialAction: {
    '@type': 'ListenAction',
    target: [LISTEN.spotify, LISTEN.apple, LISTEN.youtubeMusic, LISTEN.amazon].map(urlTemplate => ({ '@type': 'EntryPoint', urlTemplate })),
  },
};

