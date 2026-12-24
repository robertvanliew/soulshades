/* The site's menu, grouped the way a host looks for things: what we play,
   where we've played, the music, and who we are. Shared by the home nav and,
   later, the inner pages. Anchors starting with # live on the home page. */

export type NavLink = { label: string; href: string; external?: boolean };
export type NavGroup = { id: string; label: string; title: string; blurb: string; links: NavLink[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'events',
    label: 'Events',
    title: 'Book us for',
    blurb: 'A DJ set with live violin, keys and vocals, for companies, private hosts and venues across New York.',
    links: [
      { label: 'Corporate events in New York City', href: '/corporate-event-entertainment-nyc' },
      { label: 'Corporate events in Stamford and Greenwich', href: '/corporate-event-entertainment-stamford-greenwich-ct' },
      { label: 'Residencies at hotels, rooftops and clubs', href: '/dj-violin-residency-nyc' },
      { label: 'Private estates', href: '/private-estate-entertainment-ny-nj-ct' },
      { label: 'Colleges and arenas', href: '/college-arena-entertainment-ny-nj-ct' },
      { label: 'Weddings', href: '/wedding-dj-violin-duo-nyc' },
      { label: 'The DJ and live violin duo', href: '/dj-violin-duo-nyc' },
      { label: 'Formats and prices', href: '#services' },
    ],
  },
  {
    id: 'performances',
    label: 'Performances',
    title: 'Where we’ve played',
    blurb: 'Rooms we’ve played across New York, told in photos and video.',
    links: [
      { label: 'All performances', href: '/performances' },
      { label: 'The Met, Charles Engelhard Court', href: '/events/live-violin-the-met-engelhard-court' },
      { label: 'Contentsquare at The Glasshouse', href: '/events/contentsquare-cx-circle-nyc' },
      { label: 'NautaDutilh at 620 Loft & Garden', href: '/events/nautadutilh-620-loft-garden' },
      { label: 'Featured videos', href: '#videos' },
      { label: 'Trending TikToks', href: '#viral' },
    ],
  },
  {
    id: 'music',
    label: 'Music',
    title: 'The music',
    blurb: 'Get Up and the rest of the Soul Shades catalog, on every major service and in our own store.',
    links: [
      { label: 'Get Up, the new single', href: '/get-up' },
      { label: 'Music store', href: '#catalog' },
      { label: 'Listen on Spotify', href: 'https://open.spotify.com/artist/2GES5fSFNcx25lv9RFcQjP', external: true },
      { label: 'Watch on YouTube', href: 'https://www.youtube.com/@soulshadesmusic', external: true },
    ],
  },
  {
    id: 'about',
    label: 'About',
    title: 'About Soul Shades',
    blurb: 'Who we are, the press kit, and answers to the questions hosts ask most.',
    links: [
      { label: 'The artists', href: '#about' },
      { label: 'Press kit', href: '/epk' },
      { label: 'Questions and answers', href: '#faq' },
      { label: 'Using our photos and videos', href: '/media-license' },
    ],
  },
];
