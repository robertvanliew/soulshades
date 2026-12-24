import { ROSTER } from '../data/roster';
import type { Film } from '../components/SoundFilm';
import { LICENSE_URL, SITE } from '../lib/rights';

/** The release film, playing from our own site so its sound can be drawn. */
export const GET_UP_FILM: Film = {
  src: '/videos/soul-shades-get-up-official-visualizer.mp4',
  poster: '/soul-shades-get-up-visualizer-poster.jpg',
  name: 'Get Up, official visualizer',
  alt: 'The Get Up visualizer by Soul Shades: the Lower Manhattan skyline at sunset turning into an oil painting, stroke by stroke',
  w: 1280, h: 480, seconds: 183,
};

/** Search markup for the two long-form films on our YouTube channel. Dates and
    lengths are YouTube's own. */
export const YOUTUBE_FILMS = [
  {
    id: 'bji-ymxikUg', cover: '/soul-shades-i-only-smoke-englishman-in-new-york-cover.jpg', name: 'I Only Smoke When I Drink x Englishman in New York', seconds: 227, uploaded: '2024-11-05T11:24:54-08:00',
    line: 'A deep jazz house mix',
    description: 'Soul Shades blend I Only Smoke When I Drink with Englishman in New York: a deep jazz house mix by DJ DX and Julie Schatz.',
  },
  {
    id: 'uzwvCUrr__g', cover: '/soul-shades-deep-house-jazz-mix-cover.jpg', name: 'Chill Deep House Jazz Mix and Live Improv', seconds: 3397, uploaded: '2025-01-24T08:11:00-08:00',
    line: 'A full set, close to an hour',
    description: 'A full Soul Shades set of chill deep house and jazz with live improvisation by DJ DX and Julie Schatz.',
  },
] as const;

/** The portrait of the duo in the roster, for image search. */
const PORTRAIT = {
  '@type': 'ImageObject',
  '@id': `${SITE}/#portrait`,
  name: 'Soul Shades: DJ DX and Julie Schatz',
  caption: ROSTER[0].photo.alt,
  contentUrl: SITE + ROSTER[0].photo.src,
  url: SITE + ROSTER[0].photo.src,
  about: { '@id': `${SITE}/#soulshades` },
  creator: { '@id': `${SITE}/#soulshades`, '@type': 'MusicGroup', name: 'Soul Shades' },
  creditText: 'Soul Shades',
  copyrightNotice: '© Soul Shades. All rights reserved.',
  license: LICENSE_URL,
  acquireLicensePage: `${LICENSE_URL}#request`,
};

export const homeMediaSchema = {
  '@context': 'https://schema.org',
  '@graph': [PORTRAIT, ...YOUTUBE_FILMS.map(v => ({
    '@type': 'VideoObject',
    '@id': `${SITE}/#video-${v.id}`,
    name: `Soul Shades: ${v.name}`,
    description: v.description,
    thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`,
    uploadDate: v.uploaded,
    duration: `PT${v.seconds}S`,
    url: `https://www.youtube.com/watch?v=${v.id}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
    creator: { '@id': `${SITE}/#soulshades` },
  }))],
};
