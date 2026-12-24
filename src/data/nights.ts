import type { MediaSlug } from './media';

/* A whole event, in order. Each part names who plays, what it costs to start
   and the clip that sounds closest to it. Prices match src/data/roster.ts and
   api/booking.ts (plan_event_music repeats this list for AI assistants, so
   change both). Times are a sample evening, in minutes after midnight.

   The clips are from company and private events. None is from a wedding, and
   the player says so. */
export type Part = {
  id: string;
  name: string;
  from: number;
  until: number;
  clip: MediaSlug;
  plays: string;
  price: string;
};
export type Night = { id: 'wedding' | 'company' | 'private'; tab: string; eventType: string; service: string; note: string; parts: Part[] };

const H = 60;
export const NIGHTS: Night[] = [
  {
    id: 'wedding', tab: 'Wedding', eventType: 'Wedding', service: 'duo-dj-violin',
    note: 'Filmed at our company and private events, chosen to match each part of a wedding.',
    parts: [
      { id: 'ceremony', name: 'Ceremony', from: 17 * H, until: 17.5 * H, clip: 'live-violin-in-the-court', plays: 'Violin and piano for the prelude, the processional and the walk back out.', price: 'Violin and piano from $2,875. Solo violin from $725.' },
      { id: 'cocktail-hour', name: 'Cocktail hour', from: 17.5 * H, until: 18.5 * H, clip: 'violin-by-the-reflecting-pool', plays: 'Julie walks the room with the violin, or plays jazz piano while people find a drink.', price: 'Jazz piano from $875.' },
      { id: 'reception', name: 'Reception', from: 18.5 * H, until: 21 * H, clip: 'the-booth-under-the-loggia', plays: 'DJ DX takes over for the entrances, dinner and the first dance.', price: 'DJ and live violin from $3,500, up to 6 hours.' },
      { id: 'dance-floor', name: 'Dance floor', from: 21 * H, until: 24 * H, clip: 'hutong-dance-floor', plays: 'House, hip-hop, R&B and reggaeton, with violin over the biggest records.', price: 'Part of the reception set.' },
    ],
  },
  {
    id: 'company', tab: 'Company event', eventType: 'Corporate Event', service: 'duo-dj-violin',
    note: 'Filmed at The Met, The Glasshouse and Hutong NYC.',
    parts: [
      { id: 'arrivals', name: 'Arrivals', from: 17.5 * H, until: 18 * H, clip: 'violin-by-the-reflecting-pool', plays: 'Live violin near the door, so guests walk into music.', price: 'Solo violin or piano from $1,200.' },
      { id: 'reception', name: 'Reception', from: 18 * H, until: 19.5 * H, clip: 'cx-circle-reception', plays: 'A DJ set at a level people can talk over.', price: 'DJ DX from $2,800.' },
      { id: 'dinner', name: 'Dinner', from: 19.5 * H, until: 20.5 * H, clip: 'from-the-violin-to-the-party', plays: 'Violin among the tables while the set keeps going from the booth.', price: 'DJ and live violin from $3,500, up to 6 hours.' },
      { id: 'dance-floor', name: 'Dance floor', from: 20.5 * H, until: 23 * H, clip: 'hutong-dance-floor', plays: 'Speeches are done. The tempo comes up and the floor opens.', price: 'Part of the DJ and live violin set.' },
    ],
  },
  {
    id: 'private', tab: 'Private party', eventType: 'Private Party', service: 'duo-dj-violin',
    note: 'Filmed at The Met and at a private event at Hutong NYC.',
    parts: [
      { id: 'arrivals', name: 'Arrivals', from: 18.5 * H, until: 19.5 * H, clip: 'live-violin-in-the-court', plays: 'Violin up close as people come in.', price: 'Quoted with your date and place.' },
      { id: 'dinner', name: 'Dinner', from: 19.5 * H, until: 21 * H, clip: 'hutong-violin-over-the-set', plays: 'Violin, keys and vocals over a relaxed DJ set.', price: 'DJ and live violin from $3,500, up to 6 hours.' },
      { id: 'dance-floor', name: 'Dance floor', from: 21 * H, until: 25 * H, clip: 'hutong-dance-floor', plays: 'The full set, built around the songs you send us.', price: 'DJ DX from $2,800. With live violin from $3,500.' },
    ],
  },
];

export const clock = (min: number) => {
  const m = Math.floor(min) % 1440, h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

/** The night as a visitor would write it to us. */
export const nightMessage = (n: Night, parts: Part[]) =>
  `We listened to the ${n.tab.toLowerCase()} on your site and would like a quote for: ${parts.map(p => p.name.toLowerCase()).join(', ')}.\n\nGuests: \nOur songs or style: `;
