import type { ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import PageShell from '../components/PageShell';
import BookBand from '../components/BookBand';
import HearIt from '../components/HearIt';
import HearYourNight from '../components/HearYourNight';
import { useBookingDialog } from '../components/BookingDialog';
import { LoopVideo, MediaGroup, MediaTile, useOpenMedia } from '../components/MediaViewer';
import MediaNotes from '../components/MediaNotes';
import MetRecord, { type RecordTab } from '../components/MetRecord';
import { CAMPUS_GUIDE, CONNECTICUT_GUIDE, ESTATE_GUIDE, RESIDENCY_GUIDE, type Guide } from '../data/laneGuides';
import { ENTRIES, EVENTS as NIGHTS, media, mediaSchema, PEOPLE, shareCard, SHARE_H, SHARE_W, type EventId, type EventInfo, type MediaSlug } from '../data/media';
import { photographerRights } from '../lib/rights';
import ShareButton from '../components/ShareButton';
import { responsive } from '../lib/img';

/* Landing pages for the searches Soul Shades should own and that neither
   member's own site targets: the DJ + live violin duo, corporate event
   entertainment, residencies, private estates, and colleges and arenas. (Wedding-DJ and solo-violin searches stay with djdxmusic.com
   and julieschatzmusic.com; these pages link out to them.)

   Who owns what, so the three sites don't compete (checked in Search Console,
   December 2026). Don't aim a page here at a phrase on the first two lines:
     djdxmusic.com         corporate event DJ, wedding DJ, private party DJ, Hamptons, office parties
     julieschatzmusic.com  corporate event entertainment / music, wedding DJ with live violin (NYC, NJ),
                           wedding musicians by county, galas, Hamptons and yachts
     here                  DJ + live violin as a duo, residencies, private estates (Westchester,
                           Fairfield County, Northern NJ), colleges and arenas,
                           company events in Stamford and Greenwich

   Each page opens with a short, self-contained answer, uses question
   headings, and keeps prices in a real table, so both people and AI search
   can lift the facts cleanly. Every fact here is already stated elsewhere on
   the site (src/data/roster.ts, RecentBookings, Proof); keep them in step. */

const SITE = 'https://soulshadesmusic.com';

type Format = { name: string; bestFor: string; price: string };
type QA = { q: string; a: ReactNode; text: string };
type Fact = [label: string, value: string];
type Event = { title: string; venue: string; meta: string; photo: MediaSlug; specs: Fact[]; href: string };
type Quote = { text: string; name: string; org: string };

type PageData = {
  path: string;
  title: string;
  description: string;
  crumb: string;
  h1: ReactNode;
  lead: ReactNode;
  serviceId: string;
  /** Pre-selected in the booking form; one of its event types. */
  eventType?: string;
  serviceName: string;
  serviceType: string;
  priceFrom: number;
  /** Connecticut cities and towns, for search engines. Defaults to the three states. */
  areas?: string[];
  /** When the page first went up; defaults to the day the other guides did. */
  published?: string;
  /** wide: a landscape photo, cropped to the tall frame. */
  hero: { src: string; alt: string; position?: string; wide?: boolean; square?: boolean; credit?: string };
  /** The strip under the hero. Pages with a guide use its panel instead. */
  facts?: Fact[];
  /** Adds the fact panel, photos, sourced guide and details (laneGuides.tsx). */
  guide?: Guide;
  sections: { h: string; body: ReactNode }[];
  formatsTitle: string;
  formats: Format[];
  /** Defaults to every recent event, in date order. */
  events?: Event[];
  eventsTitle?: string;
  quotes: Quote[];
  faqTitle?: string;
  faqs: QA[];
  ctaTitle?: string;
  ctaText?: string;
  related: { href: string; label: string; note: string }[];
};

const EVENTS: Event[] = [
  {
    title: 'Holiday Party',
    venue: 'The Met',
    meta: 'December 16, 2026',
    photo: 'the-met-engelhard-court-reception',
    specs: [['Client', 'Baron Capital'], ['Venue', 'Charles Engelhard Court, The Metropolitan Museum of Art'], ['Set', 'DJ set with live violin']],
    href: '/events/live-violin-the-met-engelhard-court',
  },
  {
    title: 'Contentsquare CX Circle NYC',
    venue: 'The Glasshouse',
    meta: 'October 13, 2026',
    photo: 'the-glasshouse-nyc',
    specs: [['Client', 'Contentsquare'], ['Venue', 'The Glasshouse, Hell’s Kitchen'], ['Guests', '1,000+'], ['Set', 'Evening reception, 5 to 7 pm']],
    href: '/events/contentsquare-cx-circle-nyc',
  },
  {
    title: 'NautaDutilh Reception',
    venue: '620 Loft & Garden',
    meta: 'June 2, 2026',
    photo: 'nautadutilh-group-photo',
    specs: [['Client', 'NautaDutilh New York P.C.'], ['Venue', '620 Loft & Garden, Rockefeller Center'], ['Guests', '175'], ['Set', 'DJ set with live violin']],
    href: '/events/nautadutilh-620-loft-garden',
  },
];

const SUE: Quote = {
  text: 'The music was just perfect and the vibe was great. I love the uniqueness of keyboard and violin together with DJing — I don’t think there are a lot of DJs who come with this built into the duo.',
  name: 'Sue Krebs',
  org: 'NautaDutilh New York P.C.',
};
const ANNA: Quote = {
  text: 'Your performance set the tone for our event, and the addition of the violin amplified our guests’ experience and made the evening memorable.',
  name: 'Anna Naraine',
  org: 'NautaDutilh New York P.C.',
};

// From the host's thank-you email. The Hutong client is never named.
const HUTONG: Quote = {
  text: 'Everyone loved the music and had a great time dancing! … [I] definitely would recommend you to any of my friends looking for a DJ and violin entertainment!',
  name: 'Event host',
  org: 'Private event at Hutong NYC',
};

// DJ DX's solo booking: for the corporate page, which also books him alone.
const LS_POWER: Quote = {
  text: 'The music selection was well suited for the event, you read the crowd perfectly, and everyone had a great time.',
  name: 'Senior Office Manager',
  org: 'LS Power, on a DJ DX solo booking',
};

const STEPS: [string, string][] = [
  ['Send your date', 'Tell us your name, email, date and the kind of event. Add the venue and times if you have them.'],
  ['Hear back in 24–48 hours', 'We confirm availability, recommend a format and send a written quote.'],
  ['Confirm in writing', 'A signed performance agreement secures the date. A certificate of insurance and W-9 are available on request.'],
];

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener">{children}</a>
);

// ── The two pages ────────────────────────────────────────────────────────────
const DUO: PageData = {
  path: '/dj-violin-duo-nyc',
  title: 'DJ + Live Violin Duo NYC | Weddings & Events | Soul Shades',
  description: 'DJ DX on the decks and Julie Schatz on violin, keys and vocals: a New York DJ + live violin duo for weddings, galas and parties. From $3,500.',
  crumb: 'DJ + Live Violin Duo',
  h1: <>DJ + Live Violin Duo <span>in New York City</span></>,
  lead: (
    <>
      Soul Shades is a New York DJ and live violin duo, and both are producers and recording artists. DJ DX mixes on
      the decks while Julie Schatz plays violin and keys and sings over the set. Hire them for live music and
      entertainment at corporate events, private parties and weddings in New York, New Jersey and Connecticut.
      Bookings start at $3,500.
    </>
  ),
  serviceId: 'duo-dj-violin',
  serviceName: 'DJ + Live Violin Duo',
  serviceType: 'Live music and entertainment services: DJ and live violin duo for events',
  priceFrom: 3500,
  hero: { src: '/soul-shades-live-violin-and-dj-set.jpg', alt: 'Julie Schatz playing violin behind a keyboard while DJ DX, in headphones, works the decks beside her in a white brick event room', position: '63% 50%', wide: true, credit: 'Llance Swanston' },
  facts: [['Starting at', '$3,500'], ['Artists', 'DJ DX and Julie Schatz'], ['Area', 'New York, New Jersey, Connecticut'], ['Reply', 'Within 24–48 hours']],
  sections: [
    {
      h: 'What is a violin and DJ duo?',
      body: (
        <>
          <p>
            A violin and DJ duo is a DJ set with a violinist playing over it in real time. The DJ carries the
            records and the dance floor; the violin adds a live performance on top, so a familiar song becomes
            something the room hasn’t heard before.
          </p>
          <p>
            With Soul Shades the two parts are one act. DJ DX and Julie Schatz formed the duo in 2024, write and
            release music together, and are the two artists who play when you book it, rather than a DJ and a
            violinist hired separately.
          </p>
        </>
      ),
    },
    {
      h: 'What does a Soul Shades set sound like?',
      body: (
        <>
          <p>
            Deep House, Afro House, Jazz, R&amp;B, Hip-Hop and Reggaeton, blended across the night. Julie sings,
            writes and plays violin and keys; DJ DX cuts, produces and raps.
          </p>
          <p>
            Their originals include <cite>“Beyond Your Mind,”</cite> <cite>“Wait For Me”</cite> and{' '}
            <cite>“Buzz In London.”</cite> Their blend of <cite>“I Only Smoke When I Drink”</cite> with{' '}
            <cite>“Englishman in New York”</cite> was featured by Ninja Tune, and their videos have passed 10
            million views across TikTok and Instagram. You can <a href="/#videos">watch them perform</a> or{' '}
            <a href="/#catalog">hear the music</a> on the home page.
          </p>
        </>
      ),
    },
  ],
  formatsTitle: 'Duo formats and starting prices',
  formats: [
    { name: 'DJ + Live Violin', bestFor: 'Receptions, galas and dance floors. The signature set: DJ DX on the decks with Julie on violin, keys and vocals.', price: 'From $3,500' },
    { name: 'Violin + Piano Duo', bestFor: 'Ceremonies, cocktail hours and dinners, where the room should breathe.', price: 'Ceremony from $2,875' },
    { name: 'DJ + Live Piano', bestFor: 'A DJ set with live keys on top: jazz chords over house, soul over hip-hop.', price: 'Quoted per event' },
  ],
  quotes: [HUTONG, SUE],
  faqs: [
    {
      q: 'How much does a DJ and violinist duo cost in NYC?',
      text: 'Soul Shades’ DJ + live violin duo starts at $3,500. The violin and piano duo starts at $2,875 for a wedding ceremony. The final quote depends on the date, hours, location and production, and every inquiry gets a written quote.',
      a: <>Soul Shades’ DJ + live violin duo starts at $3,500. The violin and piano duo starts at $2,875 for a wedding ceremony. The final quote depends on the date, hours, location and production, and every inquiry gets a written quote.</>,
    },
    {
      q: 'What is a hybrid DJ?',
      text: 'A hybrid DJ performs with live musicians instead of records alone. Soul Shades is a hybrid duo: DJ DX mixes on the decks while Julie Schatz plays violin and keys and sings over the set.',
      a: <>A hybrid DJ performs with live musicians instead of records alone. Soul Shades is a hybrid duo: DJ DX mixes on the decks while Julie Schatz plays violin and keys and sings over the set.</>,
    },
    {
      q: 'How many hours does the starting price cover?',
      text: 'The DJ + live violin duo starts at $3,500 for up to 6 hours. An additional hour is $400.',
      a: <>The DJ + live violin duo starts at $3,500 for up to 6 hours. An additional hour is $400.</>,
    },
    {
      q: 'What power and space do you need?',
      text: 'Two dedicated 15-amp circuits at the DJ booth, separate power where Julie plays, and a steady 6-foot table for the decks. Dedicated means nothing else is on them, such as catering or lighting, which is what keeps a breaker from tripping. We confirm load-in and soundcheck times with your venue beforehand.',
      a: <>Two dedicated 15-amp circuits at the DJ booth, separate power where Julie plays, and a steady 6-foot table for the decks. Dedicated means nothing else is on them, such as catering or lighting, which is what keeps a breaker from tripping. We confirm load-in and soundcheck times with your venue beforehand.</>,
    },
    {
      q: 'How do we hold our date?',
      text: 'A signed contract and a 50% deposit hold the date. The deposit is non-refundable, because the date is taken off the calendar for you.',
      a: <>A signed contract and a 50% deposit hold the date. The deposit is non-refundable, because the date is taken off the calendar for you.</>,
    },
    {
      q: 'Can we book just the DJ or just the violinist?',
      text: 'Yes. DJ DX books solo from $2,800 for weddings, corporate events and private parties, and Julie Schatz books solo from $725 for a wedding ceremony. One inquiry reaches both of them.',
      a: <>Yes. DJ DX books solo from $2,800 for weddings, corporate events and private parties (<Ext href="https://djdxmusic.com/">djdxmusic.com</Ext>), and Julie Schatz books solo from $725 for a wedding ceremony (<Ext href="https://julieschatzmusic.com/">julieschatzmusic.com</Ext>). One inquiry here reaches both of them.</>,
    },
    {
      q: 'Who plays when we book Soul Shades?',
      text: 'Soul Shades is DJ DX and Julie Schatz. When you book the duo, those are the two artists who play.',
      a: <>Soul Shades is DJ DX and Julie Schatz. When you book the duo, those are the two artists who play.</>,
    },
    {
      q: 'Can we hire Soul Shades for live music in our area?',
      text: 'Yes, if you are in New York City, Westchester, Long Island, Northern New Jersey or Fairfield County, Connecticut. Soul Shades also travels worldwide by arrangement, and travel is quoted up front.',
      a: <>Yes, if you are in New York City, Westchester, Long Island, Northern New Jersey or Fairfield County, Connecticut. Soul Shades also travels worldwide by arrangement, and travel is quoted up front.</>,
    },
    {
      q: 'Is Soul Shades an amusement and entertainment services vendor?',
      text: 'Yes, if that is how your company, school or venue files live performers. Soul Shades is a live music and DJ act, and a W-9 and certificate of insurance are available on request for vendor setup.',
      a: <>Yes, if that is how your company, school or venue files live performers. Soul Shades is a live music and DJ act, and a W-9 and certificate of insurance are available on request for vendor setup.</>,
    },
    {
      q: 'How soon will we hear back?',
      text: 'Within 24 to 48 hours, with availability, a recommended format and a written quote.',
      a: <>Within 24 to 48 hours, with availability, a recommended format and a written quote.</>,
    },
  ],
  related: [
    { href: '/wedding-dj-violin-duo-nyc', label: 'Weddings', note: 'Ceremony to reception, one act' },
    { href: '/corporate-event-entertainment-nyc', label: 'DJ + violin for corporate events', note: 'Receptions, galas and launches' },
    { href: '/private-estate-entertainment-ny-nj-ct', label: 'Private estates', note: 'Dinners, birthdays and house parties' },
    { href: '/dj-violin-residency-nyc', label: 'Residencies', note: 'A recurring night for hotels and lounges' },
    { href: '/college-arena-entertainment-ny-nj-ct', label: 'Colleges and arenas', note: 'Alumni galas, suites and sponsor parties' },
    { href: '/#recent-booking', label: 'Where we’ve played', note: 'Photos and video from recent events' },
  ],
};

const CORPORATE: PageData = {
  path: '/corporate-event-entertainment-nyc',
  title: 'DJ + Live Violin for Corporate Events NYC | Soul Shades',
  description: 'DJ DX with Julie Schatz on live violin for NYC receptions, galas and client events. Booked by Contentsquare and NautaDutilh. COI and W-9. From $3,500.',
  crumb: 'Corporate Events',
  h1: <>DJ + Live Violin <span>for corporate events in New York City</span></>,
  lead: (
    <>
      Soul Shades is a DJ and live violin duo for corporate events in New York. DJ DX plays the set and Julie Schatz
      plays violin and keys and sings over it, live. Recent clients include Baron Capital, at The Met; Contentsquare, with more than 1,000 guests
      at The Glasshouse, and NautaDutilh New York P.C., with 175 guests at 620 Loft &amp; Garden in Rockefeller
      Center. The duo starts at $3,500.
    </>
  ),
  serviceId: 'duo-dj-violin',
  serviceName: 'DJ + Live Violin for Corporate Events',
  serviceType: 'DJ and live violin duo for corporate events',
  priceFrom: 3500,
  hero: { src: '/nautadutilh-group-photo-cathedral-nyc.jpg', alt: 'Guests at the NautaDutilh corporate reception on the 620 Loft & Garden rooftop, Rockefeller Center', position: '64% 50%', wide: true },
  facts: [['Starting at', '$3,500 for the duo'], ['Recent events', '175 to 1,000+ guests'], ['Paperwork', 'COI and W-9 on request'], ['Reply', 'Within 24–48 hours']],
  sections: [
    {
      h: 'What kind of corporate events does Soul Shades play?',
      body: (
        <>
          <p>
            Receptions, galas, product launches, conference evenings, client dinners and holiday parties. The duo
            can hold a room as background during arrivals and dinner, then turn it into a dance floor, with the
            violin as a featured moment in between.
          </p>
          <p>
            Only need one of them? Book <Ext href="https://djdxmusic.com/corporate-event-dj-nyc-nj-ct">DJ DX for office parties
            and receptions</Ext>, or <Ext href="https://julieschatzmusic.com/corporate-events/">Julie Schatz on violin or
            piano for client dinners and cocktail hours</Ext>.
          </p>
        </>
      ),
    },
    {
      h: 'What do event planners get?',
      body: (
        <>
          <p>
            A reply within 24 to 48 hours, usually sooner on business days, with availability, a recommended
            format and set length for your room, and an itemised written quote.
          </p>
          <p>
            We plan the set around your run of show. A certificate of insurance (COI) and W-9 are available on
            request, and the booking is confirmed with a signed performance agreement.
          </p>
        </>
      ),
    },
  ],
  formatsTitle: 'Corporate formats and starting prices',
  formats: [
    { name: 'Soul Shades duo: DJ + live violin', bestFor: 'Receptions, galas and launches where the music is part of the event.', price: 'From $3,500' },
    { name: 'DJ DX, solo', bestFor: 'Receptions, launches, holiday and office parties, with run-of-show planning.', price: 'From $2,800' },
    { name: 'Julie Schatz, solo violin or piano', bestFor: 'Client dinners, cocktail hours and galas, from background to feature performance.', price: 'From $1,200' },
  ],
  quotes: [HUTONG, ANNA, SUE, LS_POWER],
  faqs: [
    {
      q: 'How much does a DJ and live violin duo cost for a corporate event?',
      text: 'Soul Shades starts at $3,500 for the DJ + live violin duo at a corporate event. Booked solo, DJ DX starts at $2,800 and Julie Schatz on violin or piano at $1,200. The final quote depends on the date, hours, location and production.',
      a: <>Soul Shades starts at $3,500 for the DJ + live violin duo at a corporate event. Booked solo, DJ DX starts at $2,800 and Julie Schatz on violin or piano at $1,200. The final quote depends on the date, hours, location and production.</>,
    },
    {
      q: 'Can you provide a certificate of insurance?',
      text: 'Yes. A certificate of insurance (COI) and W-9 are available on request.',
      a: <>Yes. A certificate of insurance (COI) and W-9 are available on request.</>,
    },
    {
      q: 'How many hours does the starting price cover?',
      text: 'The DJ + live violin duo starts at $3,500 for up to 6 hours. An additional hour is $400.',
      a: <>The DJ + live violin duo starts at $3,500 for up to 6 hours. An additional hour is $400.</>,
    },
    {
      q: 'Can you name our venue on the certificate of insurance?',
      text: 'Yes. Send the exact name and address your venue wants on the certificate, along with the coverage limits it requires, and we will confirm them with you before you book.',
      a: <>Yes. Send the exact name and address your venue wants on the certificate, along with the coverage limits it requires, and we will confirm them with you before you book.</>,
    },
    {
      q: 'What power and space do you need?',
      text: 'Two dedicated 15-amp circuits at the DJ booth, separate power where Julie plays, and a steady 6-foot table for the decks. Dedicated means nothing else is on them, such as catering or lighting, which is what keeps a breaker from tripping. We confirm load-in and soundcheck times with your venue beforehand.',
      a: <>Two dedicated 15-amp circuits at the DJ booth, separate power where Julie plays, and a steady 6-foot table for the decks. Dedicated means nothing else is on them, such as catering or lighting, which is what keeps a breaker from tripping. We confirm load-in and soundcheck times with your venue beforehand.</>,
    },
    {
      q: 'What size of event can you play?',
      text: 'Recent corporate events range from 175 guests on a Rockefeller Center rooftop to more than 1,000 guests at The Glasshouse.',
      a: <>Recent corporate events range from 175 guests on a Rockefeller Center rooftop to more than 1,000 guests at The Glasshouse.</>,
    },
    {
      q: 'Where do you play?',
      text: 'New York City, New Jersey and Connecticut, including Stamford and Greenwich, and worldwide by arrangement.',
      a: <>New York City, New Jersey and Connecticut, including <a href="/corporate-event-entertainment-stamford-greenwich-ct">Stamford and Greenwich</a>, and worldwide by arrangement.</>,
    },
    {
      q: 'How do we book?',
      text: 'Send an inquiry with your date, times and venue. We reply within 24 to 48 hours with availability and a written quote, and a signed performance agreement confirms the booking.',
      a: <>Send an inquiry with your date, times and venue. We reply within 24 to 48 hours with availability and a written quote, and a signed performance agreement confirms the booking.</>,
    },
  ],
  related: [
    { href: '/dj-violin-duo-nyc', label: 'The DJ + live violin duo', note: 'How the duo works, and what it costs' },
    { href: '/corporate-event-entertainment-stamford-greenwich-ct', label: 'Stamford and Greenwich', note: 'Corporate events in Connecticut' },
    { href: '/#recent-booking', label: 'Where we’ve played', note: 'Photos and video from recent events' },
  ],
};

/* Weddings, as the duo. "Wedding DJ" and "wedding violinist" searches stay
   with djdxmusic.com and julieschatzmusic.com; this page is for couples who
   want both at once ("DJ and violinist for a wedding"), which only the duo
   answers. It links out to the solo pages rather than repeating them. */
const WEDDING: PageData = {
  path: '/wedding-dj-violin-duo-nyc',
  title: 'Wedding DJ + Violinist Duo NYC | Ceremony to Reception | Soul Shades',
  description: 'One act from the aisle to the last dance: violin and piano for the ceremony, then DJ DX with Julie Schatz on live violin for the reception. NYC, NJ, CT.',
  crumb: 'Weddings',
  h1: <>Wedding DJ + Violinist <span>in New York City</span></>,
  lead: (
    <>
      Soul Shades plays weddings from the ceremony to the last dance. A violin and piano duo for the ceremony and
      cocktail hour, then DJ DX on the decks with Julie Schatz playing live violin, keys and vocals over the mix
      for the reception. Ceremony music starts at $2,875 and the DJ + live violin reception at $3,500, in New
      York, New Jersey and Connecticut.
    </>
  ),
  serviceId: 'duo-dj-violin',
  serviceName: 'Wedding DJ + Live Violin',
  serviceType: 'Live music and DJ entertainment for weddings',
  priceFrom: 2875,
  hero: { src: '/soul-shades-dj-dx-julie-schatz-lakeside.jpg', alt: 'Julie Schatz in a white dress and cream jacket beside DJ DX in a black suit with a red rose, the New York duo Soul Shades, by a lake in autumn', position: '50% 21%', credit: 'Morgan Kropilak' },
  facts: [['Ceremony from', '$2,875'], ['Reception from', '$3,500'], ['Area', 'New York, New Jersey, Connecticut'], ['Reply', 'Within 24–48 hours']],
  sections: [
    {
      h: 'Can one act play the ceremony and the reception?',
      body: (
        <>
          <p>
            Yes. Most weddings need two kinds of music: something live and unhurried for the ceremony and cocktail
            hour, and a dance floor later. Couples usually hire a string player and a DJ separately for that.
            Soul Shades covers both, with one inquiry, one written quote and one contact for your planner.
          </p>
          <p>
            For the ceremony and cocktail hour, the violin and piano duo plays while guests arrive, during the
            processional and recessional, and through drinks. For the reception, DJ DX takes the decks and Julie
            plays over his set, so the violin you heard at the aisle is still there for the first dance and the
            last song.
          </p>
        </>
      ),
    },
    {
      h: 'A wedding music timeline: what plays when',
      body: (
        <>
          <p>
            For a 5:00 PM ceremony, violin and piano begin while guests take their seats, then play the processional
            and the recessional. At 5:30 the violin moves into cocktail hour, or Julie switches to jazz piano.
            Around 6:30 DJ DX starts the reception: entrances, dinner, the first dance. By 9:00 it is a dance set
            with violin over the records.
          </p>
          <p>
            Your times will differ. <a href="#hear-your-night">Play the evening in order</a>, untick the parts you
            don’t need, and the rest goes into your inquiry.
          </p>
        </>
      ),
    },
    {
      h: 'What does live violin add to a wedding reception?',
      body: (
        <>
          <p>
            A DJ plays the songs your guests know. A violinist playing over them in real time turns a familiar
            record into a moment: the grand entrance, the first dance, the song that fills the floor. Because Julie
            and DJ DX are a duo who write and release music together, the violin is part of the set rather than a
            feature dropped on top of it.
          </p>
          <p>
            The music runs through Deep House, Afro House, Jazz, R&amp;B, Hip-Hop and Reggaeton. You can{' '}
            <a href="/#videos">watch them perform</a> or read how the duo works on the{' '}
            <a href="/dj-violin-duo-nyc">DJ + live violin duo page</a>.
          </p>
        </>
      ),
    },
  ],
  formatsTitle: 'Wedding formats and starting prices',
  formats: [
    { name: 'Ceremony: Violin + Piano Duo', bestFor: 'Prelude, processional and recessional, and on into cocktail hour or dinner.', price: 'From $2,875' },
    { name: 'Reception: DJ + Live Violin', bestFor: 'The dance floor, with Julie on violin, keys and vocals over DJ DX’s set.', price: 'From $3,500' },
    { name: 'Ceremony to reception', bestFor: 'Both of the above, with one quote and one contact for the whole day.', price: 'Quoted per wedding' },
  ],
  quotes: [HUTONG, SUE],
  faqs: [
    {
      q: 'How much does a DJ and violinist cost for a wedding in NYC?',
      text: 'With Soul Shades, ceremony music with the violin and piano duo starts at $2,875, and the DJ + live violin reception starts at $3,500. A full day from ceremony to reception is quoted per wedding, based on the date, hours, location and production.',
      a: <>With Soul Shades, ceremony music with the violin and piano duo starts at $2,875, and the DJ + live violin reception starts at $3,500. A full day from ceremony to reception is quoted per wedding, based on the date, hours, location and production.</>,
    },
    {
      q: 'How many hours does the starting price cover?',
      text: 'The DJ + live violin duo starts at $3,500 for up to 6 hours. An additional hour is $400.',
      a: <>The DJ + live violin duo starts at $3,500 for up to 6 hours. An additional hour is $400.</>,
    },
    {
      q: 'Can you play outdoors, and what if it rains?',
      text: 'Yes. We agree on a rain plan with you before the event: a covered spot or an indoor backup. Outdoors, the setup needs to be fully covered by a tent or waterproof canopy, which the venue or host provides.',
      a: <>Yes. We agree on a rain plan with you before the event: a covered spot or an indoor backup. Outdoors, the setup needs to be fully covered by a tent or waterproof canopy, which the venue or host provides.</>,
    },
    {
      q: 'How do we hold our date?',
      text: 'A signed contract and a 50% deposit hold the date. The deposit is non-refundable, because the date is taken off the calendar for you.',
      a: <>A signed contract and a 50% deposit hold the date. The deposit is non-refundable, because the date is taken off the calendar for you.</>,
    },
    {
      q: 'Do you need a DJ for the ceremony and the reception?',
      text: 'Not for both. Live violin and piano can carry the ceremony, and a DJ with live violin covers the reception. Soul Shades plays both parts, so it is one inquiry and one quote.',
      a: <>Not for both. Live violin and piano can carry the ceremony, and a DJ with live violin covers the reception. Soul Shades plays both parts, so it is one inquiry and one quote.</>,
    },
    {
      q: 'Can we book only the DJ or only the violinist for our wedding?',
      text: 'Yes. DJ DX books weddings on his own from $2,800, and Julie Schatz plays wedding ceremonies on solo violin from $725. One inquiry reaches both of them.',
      a: <>Yes. DJ DX books weddings on his own from $2,800 (<Ext href="https://djdxmusic.com/wedding-dj-nyc-nj">djdxmusic.com</Ext>), and Julie Schatz plays wedding ceremonies on solo violin from $725 (<Ext href="https://julieschatzmusic.com/wedding-violinist-nyc/">julieschatzmusic.com</Ext>). One inquiry here reaches both of them.</>,
    },
    {
      q: 'Where do you play weddings?',
      text: 'New York City, New Jersey and Connecticut, and worldwide by arrangement.',
      a: <>New York City, New Jersey and Connecticut, and worldwide by arrangement.</>,
    },
    {
      q: 'How do we book Soul Shades for our wedding?',
      text: 'Send an inquiry with your date, times and venue. We reply within 24 to 48 hours with availability, a recommended format and a written quote, and a signed performance agreement secures the date.',
      a: <>Send an inquiry with your date, times and venue. We reply within 24 to 48 hours with availability, a recommended format and a written quote, and a signed performance agreement secures the date.</>,
    },
  ],
  related: [
    { href: '/dj-violin-duo-nyc', label: 'The DJ + live violin duo', note: 'How the duo works, and what it costs' },
    { href: '/#services', label: 'Every format and price', note: 'The duo, DJ DX and Julie Schatz' },
    { href: '/epk', label: 'Press kit', note: 'Bios, photos and logos' },
  ],
};

/* The three lanes neither member's own site covers (Dec 2026): residencies,
   private estates, and colleges and arenas. The duo hasn't held a residency or
   played a campus or an arena yet, so these pages say "available for" and show
   the rooms it has played. Update them when the first booking happens. */
const HUTONG_EVENT: Event = {
  title: 'Private Event',
  venue: 'Hutong NYC',
  meta: 'November 21, 2026',
  photo: 'hutong-booth',
  specs: [['Venue', 'Hutong, Bloomberg Tower'], ['Event', 'Private event'], ['Set', 'DJ set with live violin']],
  href: 'https://djdxmusic.com/venues/hutong-nyc',
};
const [MET_EVENT, GLASSHOUSE_EVENT, ROOFTOP_EVENT] = EVENTS;

const RESIDENCY: PageData = {
  path: '/dj-violin-residency-nyc',
  title: 'DJ + Live Violin Residency NYC | Hotels & Clubs | Soul Shades',
  description: 'A recurring DJ and live violin night for New York hotels, rooftops, lounges and members’ clubs. Start with one trial evening, from $3,500.',
  crumb: 'Residencies',
  h1: <>DJ + Live Violin Residency <span>in New York City</span></>,
  lead: (
    <>
      Soul Shades is available for weekly, monthly and seasonal residencies at New York hotels, rooftops, lounges,
      restaurants and members’ clubs. DJ DX plays the records; Julie Schatz plays violin and keys and sings over
      them, live. Start with one trial evening, from $3,500, and plan the run from there.
    </>
  ),
  serviceId: 'duo-dj-violin',
  eventType: 'Residency',
  guide: RESIDENCY_GUIDE,
  serviceName: 'DJ + Live Violin Residency',
  serviceType: 'Recurring live music and DJ programming for hotels, lounges and members’ clubs',
  priceFrom: 3500,
  hero: { src: '/nautadutilh-violin-skyline-nyc.jpg', alt: 'Julie Schatz smiling as she plays violin beside the keyboard and DJ booth on the 620 Loft & Garden rooftop, with St. Patrick’s Cathedral spires behind', position: '50% 60%' },
  sections: [
    {
      h: 'What does a Soul Shades residency look like?',
      body: (
        <>
          <p>
            One night your guests can plan around. The set opens low, with jazz and soul under the conversation,
            and moves into deep house, Afro house and R&amp;B as the room fills. The violin comes forward for a few
            songs at a time, so people look up from the table and then go back to it.
          </p>
          <p>
            DJ DX and Julie Schatz are the two artists who play every date. They also bring their own releases,
            including the new single <a href="/get-up"><cite>“Get Up,”</cite></a> so the night has music that belongs to it.
          </p>
        </>
      ),
    },
    {
      h: 'How do we try it before committing?',
      body: (
        <>
          <p>
            Book one evening. Afterwards we look at it together: when the room filled, when people stayed, and what
            the staff noticed. If it worked, we agree the dates, hours and rate for a run in writing. If it didn’t,
            you have had one good night of music and nothing more to cancel.
          </p>
          <p>
            Before the trial, send us your opening hours, sound limits and what is already installed. We will say
            what we can plug into and what we would need to bring.
          </p>
        </>
      ),
    },
  ],
  formatsTitle: 'Residency formats and starting prices',
  formats: [
    { name: 'Trial evening', bestFor: 'One date to see how the room responds, with DJ DX and Julie Schatz both playing.', price: 'From $3,500' },
    { name: 'Monthly night', bestFor: 'Hotels, rooftops and members’ clubs that want one evening guests come back for.', price: 'Quoted for the run' },
    { name: 'Weekly or seasonal run', bestFor: 'A summer rooftop, a holiday season or a standing night in a lounge.', price: 'Quoted for the run' },
  ],
  events: [ROOFTOP_EVENT, HUTONG_EVENT, MET_EVENT],
  eventsTitle: 'Rooms we’ve played',
  quotes: [HUTONG, SUE],
  faqTitle: 'Questions venues ask',
  faqs: [
    { q: 'How much does a residency cost?', a: 'A trial evening starts at $3,500 for the duo. A run of dates is quoted as a whole, based on how many nights, the hours and what sound is already in the room.' },
    { q: 'Is the violin loud in a small room?', a: 'It doesn’t have to be. The violin and the DJ set are balanced to the room, and early in the evening both sit under conversation. Tell us your sound limits before the first date.' },
    { q: 'Can one of you play on quieter nights?', a: 'Yes. DJ DX and Julie Schatz each book on their own as well, so a run can mix duo nights with solo DJ, violin or piano evenings.' },
    { q: 'Do you provide insurance?', a: 'A certificate of insurance (COI) and W-9 are available on request.' },
    { q: 'Which venues is this for?', a: 'Hotels, rooftops, lounges, restaurants and private members’ clubs in New York, New Jersey and Connecticut. Farther away works by arrangement.' },
  ].map(f => ({ ...f, text: f.a })),
  ctaTitle: 'Want to try one night?',
  ctaText: 'Tell us the venue and a date you have in mind. We’ll reply within 24–48 hours.',
  related: [
    { href: '/performances', label: 'Photos and video', note: 'Every event, filmed in the room' },
    { href: '/private-estate-entertainment-ny-nj-ct', label: 'Private estates', note: 'Dinners, birthdays and house parties' },
    { href: '/epk', label: 'Press kit', note: 'Bios, photos and logos' },
  ],
};

const ESTATE: PageData = {
  path: '/private-estate-entertainment-ny-nj-ct',
  title: 'Private Estate Entertainment: Westchester, CT, NJ | Soul Shades',
  description: 'A DJ and live violin duo for parties at private homes and estates in Westchester, Greenwich, Fairfield County and Northern New Jersey. From $3,500.',
  crumb: 'Private Estates',
  h1: <>Private Estate Entertainment <span>Westchester, Fairfield County &amp; Northern New Jersey</span></>,
  lead: (
    <>
      Soul Shades is available for private parties at homes and estates in Westchester, Greenwich and the rest of
      Fairfield County, and Northern New Jersey: milestone birthdays, anniversaries, engagement parties and dinners. DJ DX is on the decks,
      with Julie Schatz on violin, keys and vocals. Private bookings start at $3,500.
    </>
  ),
  serviceId: 'duo-dj-violin',
  eventType: 'Private Party',
  guide: ESTATE_GUIDE,
  serviceName: 'Private Estate Entertainment',
  serviceType: 'Live music and DJ entertainment for private homes and estates',
  priceFrom: 3500,
  hero: { src: '/hutong-nyc-dj-booth-private-event.jpg', alt: 'DJ DX behind a glowing violet DJ booth with speakers and a keyboard, beside tall windows at Hutong in Bloomberg Tower, New York', position: '50% 55%' },
  sections: [
    {
      h: 'How does the music run through the evening?',
      body: (
        <>
          <p>
            Guests arrive to solo violin or piano. Dinner stays quiet enough to hear the toast. Then DJ DX takes
            over, Julie plays along on top, and the terrace becomes the dance floor. It is the same two people from
            the first drink to the last song, so nothing stops while one act packs up and another sets up.
          </p>
          <p>
            Tell us the songs that matter: the one from your wedding, the one your father always plays. We’ll tell
            you which ones suit the violin.
          </p>
        </>
      ),
    },
    {
      h: 'What should we know about the house?',
      body: (
        <>
          <p>
            Mostly where the power is, where guests will stand, and how close the neighbors are. If the party is
            outdoors, we agree on a covered spot or an indoor backup with you before the day. Working with a planner,
            caterer or estate manager? Put us in touch and we’ll sort out arrival and setup with them.
          </p>
          <p>
            DJ DX has played an estate on his own: a private evening for Saks Fifth Avenue in Water Mill, New York, in
            August 2026. <Ext href="https://djdxmusic.com/work/saks-fifth-avenue-water-mill">See that event on djdxmusic.com</Ext>,
            or <Ext href="https://djdxmusic.com/hamptons-luxury-dj">book him for the Hamptons</Ext>.
          </p>
        </>
      ),
    },
  ],
  formatsTitle: 'Private formats and starting prices',
  formats: [
    { name: 'DJ + Live Violin', bestFor: 'The full evening, from arrivals to dancing, with both artists.', price: 'From $3,500' },
    { name: 'Violin + Piano Duo', bestFor: 'Seated dinners, garden ceremonies and afternoons without a dance floor.', price: 'Quoted per event' },
    { name: 'DJ + Live Piano', bestFor: 'A DJ set with live keys on top, for a room with a lounge feel.', price: 'Quoted per event' },
  ],
  events: [HUTONG_EVENT, ROOFTOP_EVENT, MET_EVENT],
  eventsTitle: 'Recent events',
  quotes: [HUTONG, ANNA],
  faqTitle: 'Questions hosts ask',
  faqs: [
    { q: 'How much does it cost to book a DJ and violinist for a private party?', a: 'The duo starts at $3,500. Travel outside New York City, longer hours and extra sound for a large property are listed on the written quote before you decide.' },
    { q: 'Can you keep our event private?', a: 'Yes. Tell us what should stay private when you inquire, such as names, the address or photos, and we’ll put it in the written agreement.' },
    { q: 'Which areas do you cover for private parties?', a: 'Westchester, Greenwich and Fairfield County, Northern New Jersey and New York City, with Long Island and the Hamptons by arrangement. Travel is quoted up front.' },
    { q: 'Can you play outdoors?', a: 'Yes, with power within reach and a covered place to set up. We agree on a weather plan with you before the event.' },
    { q: 'Can we book just one of you?', a: 'Yes. DJ DX books private parties on his own from $2,800, and Julie Schatz plays solo violin and piano. One inquiry reaches both.' },
  ].map(f => ({ ...f, text: f.a })),
  ctaTitle: 'Planning something at home?',
  ctaText: 'Tell us the date and the occasion. We’ll confirm availability and send a written quote within 24–48 hours.',
  related: [
    { href: '/wedding-dj-violin-duo-nyc', label: 'Weddings', note: 'Ceremony to reception, one act' },
    { href: '/dj-violin-duo-nyc', label: 'The DJ + live violin duo', note: 'How the duo works, and what it costs' },
    { href: '/corporate-event-entertainment-stamford-greenwich-ct', label: 'Stamford and Greenwich', note: 'Company events in Fairfield County' },
  ],
};

const CAMPUS: PageData = {
  path: '/college-arena-entertainment-ny-nj-ct',
  title: 'College & Arena Event Entertainment NY, NJ, CT | Soul Shades',
  description: 'DJ and live violin for alumni galas, donor events, stadium suites and sponsor parties in NY, NJ and CT. COI and W-9 on request. From $3,500.',
  crumb: 'Colleges & Arenas',
  h1: <>College &amp; Arena <span>Event Entertainment</span></>,
  lead: (
    <>
      Soul Shades is available for college and arena events in New York, New Jersey and Connecticut: alumni galas,
      reunions and donor evenings on campus, and suites, club lounges and sponsor parties on game day. The duo’s
      largest room so far is The Glasshouse in Manhattan, with more than 1,000 guests. Bookings start at $3,500.
    </>
  ),
  serviceId: 'duo-dj-violin',
  eventType: 'College / University',
  guide: CAMPUS_GUIDE,
  serviceName: 'College and Arena Event Entertainment',
  serviceType: 'Live music and DJ entertainment for universities, stadiums and arenas',
  priceFrom: 3500,
  hero: { src: '/glasshouse-dj-dx-contentsquare-nyc.jpg', alt: 'DJ DX in headphones mixing on a turntable at The Glasshouse, New York, with the Hudson at dusk behind him, Contentsquare CX Circle NYC 2026', position: '40% 30%' },
  sections: [
    {
      h: 'Which campus events does the duo suit?',
      body: (
        <>
          <p>
            The ones where three generations share a room. At an alumni gala or a reunion, a DJ set alone can split
            the crowd by age. Live violin over music people already know gives everyone something to watch, and the
            set can reach from soul and jazz to hip-hop and house.
          </p>
          <p>
            That covers homecoming receptions, president’s dinners, donor and scholarship evenings, arts center
            openings and commencement parties. Universities often need time to register a new vendor, so ask early: we can
            send the W-9 and certificate of insurance with the quote.
          </p>
        </>
      ),
    },
    {
      h: 'What can a DJ and violinist do at a stadium or arena?',
      body: (
        <>
          <p>
            Most of the music at a venue happens away from the field: premium suites, club lounges, sponsor
            receptions, pre-game plazas and season-ticket events. Those spaces need an act that works at talking
            volume and can still lift a room before doors or after the final whistle.
          </p>
          <p>
            For a short featured moment, such as an intermission, we can prepare a set to your exact length. Send the
            run of show and your audio team’s requirements, and we’ll tell you plainly what is possible.
          </p>
        </>
      ),
    },
  ],
  formatsTitle: 'Campus and arena formats',
  formats: [
    { name: 'Reception or gala set', bestFor: 'Alumni, donor and sponsor events, from arrivals through dancing.', price: 'From $3,500' },
    { name: 'Suite or club lounge set', bestFor: 'Pre-game and post-game hospitality, at conversation level.', price: 'From $3,500' },
    { name: 'Featured performance', bestFor: 'A short set cut to time, for a stage, an intermission or an opening.', price: 'Quoted per event' },
  ],
  events: [GLASSHOUSE_EVENT, MET_EVENT, ROOFTOP_EVENT],
  eventsTitle: 'Rooms we’ve played',
  quotes: [HUTONG, ANNA, SUE],
  faqTitle: 'Questions organizers ask',
  faqs: [
    { q: 'What is the biggest crowd you have played for?', a: 'More than 1,000 guests, at Contentsquare’s CX Circle NYC in The Glasshouse, Manhattan, in October 2026.' },
    { q: 'Can you work with university purchasing?', a: 'Yes. A W-9 and certificate of insurance are available on request, and we can review your performance contract. Tell us your vendor deadline when you inquire.' },
    { q: 'Can you keep the music clean?', a: 'Yes. Ask for clean versions only and tell us any songs or artists to leave out.' },
    { q: 'Do you need our sound system?', a: 'It depends on the space. Send us what is installed and the contact for your audio team, and the quote will say what we connect to and what we bring.' },
    { q: 'How early should we book?', a: 'As soon as you have a date. Campus contracts can take several weeks to approve, so leave room for that before the event.' },
  ].map(f => ({ ...f, text: f.a })),
  ctaTitle: 'Have a date on the calendar?',
  ctaText: 'Tell us the event and the venue. We’ll confirm availability and send a written quote within 24–48 hours.',
  related: [
    { href: '/corporate-event-entertainment-nyc', label: 'DJ + violin for corporate events', note: 'Receptions, galas and launches' },
    { href: '/events/contentsquare-cx-circle-nyc', label: 'CX Circle at The Glasshouse', note: 'A reception for 1,000+ guests' },
    { href: '/epk', label: 'Press kit', note: 'Bios, photos and logos' },
  ],
};

/* Company events in lower Fairfield County. Neither member's own site has a
   page for this (Dec 2026); their Connecticut pages are about weddings, so keep
   weddings off this one. The duo hasn't played a company event here yet, so the
   page says "available for". Update it when the first booking happens. */
const CONNECTICUT: PageData = {
  path: '/corporate-event-entertainment-stamford-greenwich-ct',
  title: 'Corporate DJ + Live Violin: Stamford & Greenwich CT | Soul Shades',
  description: 'Corporate event entertainment in Stamford, Greenwich and Fairfield County: a DJ and live violin duo from $3,500. COI and W-9 on request.',
  crumb: 'Stamford & Greenwich',
  h1: <>Corporate Event Entertainment <span>in Stamford &amp; Greenwich, CT</span></>,
  lead: (
    <>
      Soul Shades is a DJ and live violin duo available for corporate events in Stamford, Greenwich and the rest of
      lower Fairfield County. DJ DX plays the set; Julie Schatz plays violin and keys and sings over it, live. They
      have played company events for Contentsquare, NautaDutilh and Baron Capital in New York. Bookings start at
      $3,500.
    </>
  ),
  serviceId: 'duo-dj-violin',
  eventType: 'Corporate Event',
  guide: CONNECTICUT_GUIDE,
  serviceName: 'Corporate Event Entertainment in Stamford and Greenwich',
  serviceType: 'DJ and live violin duo for corporate events',
  areas: ['Stamford', 'Greenwich', 'Norwalk', 'Westport', 'Darien', 'New Canaan'],
  published: '2026-12-20',
  priceFrom: 3500,
  hero: { src: '/soul-shades-dj-booth-with-live-violin.jpg', alt: 'DJ DX in headphones at a white DJ booth while Julie Schatz plays violin beside him, between two speakers in a bright event room', position: '47% 50%', wide: true, square: true, credit: 'Llance Swanston' },
  sections: [
    {
      h: 'Which company events does the duo suit?',
      body: (
        <>
          <p>
            Holiday parties, client receptions, galas, launches and the evening after a conference. Violin and
            keys sit under the conversation while people arrive. When the speeches are done, DJ DX brings the
            tempo up and Julie plays over songs the room already knows.
          </p>
          <p>
            It gives colleagues and clients something to watch as well as dance to, and it takes up one booth
            rather than a full band’s stage. The set runs through jazz, soul, R&amp;B, hip-hop and house, and
            you can send us a list of what to leave out.
          </p>
        </>
      ),
    },
    {
      h: 'What will finance and the venue ask for?',
      body: (
        <>
          <p>
            Usually a certificate of insurance, a W-9 and a signed agreement. We send the first two on request,
            and the agreement confirms your date. Give us the venue’s insurance wording and load-in times
            with your inquiry and we’ll plan around them.
          </p>
          <p>
            Holding the event in Manhattan instead? See{' '}
            <a href="/corporate-event-entertainment-nyc">DJ + live violin for corporate events in New York</a>.
          </p>
        </>
      ),
    },
  ],
  formatsTitle: 'Corporate formats and starting prices',
  formats: [
    { name: 'DJ + Live Violin', bestFor: 'Holiday parties, receptions and galas, from arrivals to dancing.', price: 'From $3,500' },
    { name: 'DJ DX, solo', bestFor: 'Office parties and after-work events that need a dance floor.', price: 'From $2,800' },
    { name: 'Julie Schatz, solo violin or piano', bestFor: 'Client dinners and cocktail hours.', price: 'From $1,200' },
  ],
  events: [GLASSHOUSE_EVENT, ROOFTOP_EVENT, MET_EVENT],
  eventsTitle: 'Recent corporate events in New York',
  quotes: [HUTONG, ANNA, SUE, LS_POWER],
  faqs: [
    { q: 'How much does corporate event entertainment cost in Stamford or Greenwich?', a: 'The Soul Shades duo starts at $3,500. DJ DX on his own starts at $2,800 and Julie Schatz on violin or piano at $1,200. Any travel is listed on the written quote before you decide.' },
    { q: 'Do you travel to Connecticut for company events?', a: 'Yes. We’re based in New York and available across Fairfield County, including Stamford, Greenwich, Norwalk, Westport, Darien and New Canaan. Elsewhere in Connecticut works by arrangement.' },
    { q: 'Can the music stay quiet for networking?', a: 'Yes. The violin and the DJ set are balanced to the room, so both can sit under conversation until you want people dancing. Put the speeches and key moments in your run of show and we’ll plan the set around them.' },
    { q: 'How early should we book a holiday party?', a: 'As soon as you have a date. Early December fills first, and Connecticut’s tax paperwork, if it applies to you, needs at least two weeks.' },
    { q: 'How large an event can you play?', a: 'Recent corporate events ran from 175 guests at 620 Loft & Garden to more than 1,000 at The Glasshouse, both in Manhattan.' },
  ].map(f => ({ ...f, text: f.a })),
  ctaTitle: 'Have a date in Stamford or Greenwich?',
  ctaText: 'Tell us the venue and the kind of event. We’ll confirm availability and send a written quote within 24–48 hours.',
  related: [
    { href: '/corporate-event-entertainment-nyc', label: 'Corporate events in New York', note: 'Formats, prices and recent clients' },
    { href: '/private-estate-entertainment-ny-nj-ct', label: 'Private estates', note: 'Parties at home in Fairfield County' },
    { href: '/epk', label: 'Press kit', note: 'Bios, photos and logos' },
  ],
};

/* ── The fact panel, guide and details on the residency, estate and campus pages ── */
function PanelFilm({ slug }: { slug: MediaSlug }) {
  const open = useOpenMedia();
  const m = media(slug);
  return (
    <>
      <div className="met-box-film">
        <button type="button" className="lb-hit" aria-haspopup="dialog" aria-label={`Play with sound: ${m.cap}`} onClick={e => open(slug, e.currentTarget.parentElement?.querySelector<HTMLElement>('[data-tile]'))} />
        <LoopVideo m={m} tile={slug} />
        <span className="shot-badge">Play with sound</span>
      </div>
      <p className="met-box-cap">{m.cap}. {NIGHTS[m.event].place}</p>
    </>
  );
}

function GuideSection({ g }: { g: Guide }) {
  const cite = (ids: string[]) => ids.map(id => {
    const n = g.sources.findIndex(s => s.id === id) + 1;
    return <sup key={id} className="met-cite"><a href={`#source-${n}`} aria-label={`Source ${n}`}>{n}</a></sup>;
  });
  return (
    <section className="met-guide" id="guide" aria-labelledby="sp-guide">
      <div className="met-guide-in">
        <header>
          <h2 id="sp-guide">{g.title}</h2>
          <p>{g.intro}</p>
        </header>
        {g.table && (
          <div className="sg-table-wrap">
            <table className="sg-table">
              <caption className="mv-sr">{g.table.caption}</caption>
              <thead><tr>{g.table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>
                {g.table.rows.map(({ cells: [first, ...rest], cite: ids }) => (
                  <tr key={first}>
                    <th scope="row">{first}</th>
                    {rest.map((t, i) => <td key={i} data-label={g.table!.head[i + 1]}>{t}{i === rest.length - 1 && cite(ids.split(' '))}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {g.items.length > 0 && (
          <div className="sg-items">
            {g.items.map(i => <div key={i.h}><h3>{i.h}</h3><p>{i.text}{cite(i.cite)}</p></div>)}
          </div>
        )}
        <p className="sg-note">{g.note}</p>
      </div>
    </section>
  );
}

/** One tab per night shown on the page, then the credit line for the photos. */
function recordTabs(slugs: readonly MediaSlug[]): RecordTab[] {
  const out = { target: '_blank', rel: 'noopener' } as const;
  const nights = [...new Set(slugs.map(s => media(s).event))];
  return [
    ...nights.map((id: EventId): RecordTab => {
      const ev: EventInfo = NIGHTS[id];
      return { id, tab: id === 'met' ? 'The Met' : ev.place.split(',')[0], rows: [
        ['Event', ev.name],
        ['Date', ev.date],
        ['Venue', ev.place],
        ['Address', ev.area],
        ['Music', ev.story],
        ...ev.entries.map((e): [string, ReactNode] => ['About the place', <>{ENTRIES[e].name}: {ENTRIES[e].note} <a href={ENTRIES[e].links[0].href} {...out}>{ENTRIES[e].links[0].label}</a></>]),
        ['More', <a href={ev.href} {...(ev.external ? out : {})}>{ev.hrefLabel}</a>],
      ] };
    }),
    { id: 'media', tab: 'Photos and video', rows: [
      ['Performers', 'Julie Schatz, violin, keys and vocals; DJ DX, DJ'],
      ['Credit', 'DJ DX / Soul Shades'],
      ['Rights', '© 2026 DJ DX. All rights reserved.'],
      ['Licensing', <a href="/media-license">Request a license</a>],
      ['Please note', 'The venues, clients and organizations named on this page are not endorsing Soul Shades.'],
    ] },
  ];
}

// The clip each page plays with its sound. Pages with a guide already show one, so theirs is different.
const HEAR: Record<string, MediaSlug> = {
  '/dj-violin-duo-nyc': 'hutong-violin-over-the-set',
  '/dj-violin-residency-nyc': 'hutong-dance-floor',
  '/college-arena-entertainment-ny-nj-ct': 'hutong-dance-floor',
  '/corporate-event-entertainment-stamford-greenwich-ct': 'from-the-violin-to-the-party',
};

// Pages for one kind of event play the whole evening in order instead of a single clip.
const NIGHT: Record<string, 'wedding' | 'company' | 'private'> = {
  '/wedding-dj-violin-duo-nyc': 'wedding',
  '/corporate-event-entertainment-nyc': 'company',
  '/private-estate-entertainment-ny-nj-ct': 'private',
};

// ── Layout ───────────────────────────────────────────────────────────────────
function Body({ d }: { d: PageData }) {
  const openBooking = useBookingDialog();
  const book = (e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.focus(); openBooking(d.serviceId, d.eventType); };
  const events = d.events ?? EVENTS;
  const g = d.guide;
  const shown: MediaSlug[] = g ? [...new Set([g.film, ...g.reel, ...events.map(ev => ev.photo)])] : events.map(ev => ev.photo);
  const url = `${SITE}${d.path}`;
  const og = g ? shareCard(g.card) : `${SITE}/og-image.jpg`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(g ? [{
        '@type': 'WebPage', '@id': `${url}#webpage`, url, name: d.title, description: d.description, inLanguage: 'en-US',
        datePublished: d.published ?? '2026-12-19', dateModified: d.published ?? '2026-12-19',
        isPartOf: { '@id': `${SITE}/#website` },
        primaryImageOfPage: { '@type': 'ImageObject', url: SITE + d.hero.src, contentUrl: SITE + d.hero.src, caption: d.hero.alt },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        mainEntity: { '@id': `${url}#service` },
        about: { '@id': `${SITE}/#soulshades` },
        mentions: [PEOPLE.julie, PEOPLE.djdx].map(p => ({ '@type': 'Person', '@id': p.id, name: p.name, url: p.href })),
        citation: g.sources.map(s => s.href),
      }] : []),
      {
        '@type': 'Service',
        '@id': `${SITE}${d.path}#service`,
        name: d.serviceName,
        serviceType: d.serviceType,
        description: d.description,
        url: `${SITE}${d.path}`,
        provider: { '@id': `${SITE}/#soulshades` },
        areaServed: d.areas
          ? [...d.areas.map(name => ({ '@type': 'City', name, containedInPlace: { '@type': 'State', name: 'Connecticut' } })), { '@type': 'AdministrativeArea', name: 'Fairfield County, Connecticut' }]
          : ['New York', 'New Jersey', 'Connecticut'],
        offers: { '@type': 'Offer', priceCurrency: 'USD', priceSpecification: { '@type': 'PriceSpecification', minPrice: d.priceFrom, priceCurrency: 'USD' } },
      },
      ...shown.map(s => mediaSchema(s, url)).filter(Boolean),
      ...(d.hero.credit ? [{
        '@type': 'ImageObject',
        contentUrl: `${SITE}${d.hero.src}`,
        caption: d.hero.alt,
        ...photographerRights(d.hero.credit),
      }] : []),
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Soul Shades', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: d.crumb, item: `${SITE}${d.path}` },
        ],
      },
    ],
  };

  const formats = (
    <section className="sp-block" id="formats" aria-labelledby="sp-formats">
      <h2 id="sp-formats" className="sp-h2">{d.formatsTitle}</h2>
      <div className="sp-table-wrap">
        <table className="sp-table">
          <thead>
            <tr><th scope="col">Format</th><th scope="col">Best for</th><th scope="col">Starting price</th></tr>
          </thead>
          <tbody>
            {d.formats.map(f => (
              <tr key={f.name}><th scope="row">{f.name}</th><td>{f.bestFor}</td><td className="sp-price">{f.price}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="sp-note">Prices are starting rates in US dollars. Your quote depends on the date, hours, location and production, and always arrives in writing.</p>
    </section>
  );
  const page = (
    <article className={g ? 'sp met' : 'sp'}>
      <Helmet>
        <title>{d.title}</title>
        <meta name="description" content={d.description} />
        <link rel="canonical" href={`${SITE}${d.path}`} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Soul Shades" />
        <meta property="og:url" content={`${SITE}${d.path}`} />
        <meta property="og:title" content={d.title} />
        <meta property="og:description" content={d.description} />
        <meta property="og:image" content={og} />
        <meta property="og:image:width" content={g ? String(SHARE_W) : '1200'} />
        <meta property="og:image:height" content={g ? String(SHARE_H) : '630'} />
        {g && <meta property="og:image:alt" content={g.cardAlt} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={d.title} />
        <meta name="twitter:description" content={d.description} />
        <meta name="twitter:image" content={og} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <nav className="sp-crumbs" aria-label="Breadcrumb">
        <a href="/">Soul Shades</a><span aria-hidden="true">/</span><span aria-current="page">{d.crumb}</span>
      </nav>

      <header className={d.hero.wide ? 'sp-hero sp-hero--wide' : 'sp-hero'}>
        <h1 className="sp-h1">{d.h1}</h1>
        <div className="sp-hero-text">
          <p className="sp-lead">{d.lead}</p>
          <div className="sp-actions">
            <button type="button" className="ss-hero-btn" aria-haspopup="dialog" onClick={book}>Check Your Date</button>
            <a href="#formats" className="ss-hero-btn ss-hero-btn--ghost">Formats &amp; pricing</a>
            <ShareButton page={{ url, text: `${d.h1}: Soul Shades` }} />
          </div>
        </div>
        <div className="sp-hero-photo">
          <img {...responsive(d.hero.src, d.hero.wide ? '(min-width: 901px) 100vw, 180vw' : '(min-width: 901px) 46vw, 100vw')} alt={d.hero.alt} style={{ objectPosition: d.hero.position }} fetchPriority="high" />
          {d.hero.credit && <p className="sp-hero-credit">Photo: {d.hero.credit}</p>}
        </div>
      </header>

      {g ? (
        <div className="met-cols met-cols--fill">
          <div className="met-text">
            {d.sections.map(s => <section key={s.h}><h2>{s.h}</h2>{s.body}</section>)}
            {/* Prices sit beside the panel, so the taller panel never leaves a hole here. */}
            {formats}
          </div>
          <aside className="met-box" aria-label="At a glance">
            <PanelFilm slug={g.film} />
            <dl>{g.panel.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <button type="button" className="ss-hero-btn" aria-haspopup="dialog" onClick={book}>Check Your Date</button>
          </aside>
        </div>
      ) : (<>
      <dl className="sp-facts">
        {d.facts?.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>

      <div className="sp-prose">
        {d.sections.map(s => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.body}
          </section>
        ))}
      </div>
      </>)}

      {NIGHT[d.path] ? <HearYourNight start={NIGHT[d.path]} /> : <HearIt slug={HEAR[d.path] ?? 'hutong-violin-over-the-set'} title={d.path.includes('residency') ? 'Hear the room' : 'Hear the duo'} />}

      {!g && formats}

      {g && (
        <section className="met-stills" id="photos" aria-labelledby="sp-photos">
          <h2 id="sp-photos">{g.reelTitle}</h2>
          <div className="met-reel">
            {g.reel.map((s, i) => <MediaTile key={s} slug={s} className="cb-shot" sizes="(min-width: 901px) 280px, 70vw" delay={0.06 * i} />)}
          </div>
          <MediaNotes slugs={[g.film, ...g.reel]} />
        </section>
      )}

      {g && <GuideSection g={g} />}

      <section className="sp-block" aria-labelledby="sp-events">
        <h2 id="sp-events" className="sp-h2">{d.eventsTitle ?? 'Recent events'}</h2>
        <div className="sp-events">
          {events.map(ev => (
            <article className="sp-event" key={ev.title}>
              <div className="sp-event-photo"><img {...responsive(media(ev.photo).src, '(min-width: 901px) 560px, 100vw')} alt={media(ev.photo).alt} loading="lazy" decoding="async" /></div>
              <div className="sp-event-body">
                <h3><a href={ev.href} className="sp-event-link">{ev.title} <span>at {ev.venue}</span></a></h3>
                <p className="gig-meta">{ev.meta}</p>
                <dl className="gig-specs">
                  {ev.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                </dl>
                <a href={ev.href} className="gig-cta-link sp-event-more">Read about the night</a>
              </div>
            </article>
          ))}
        </div>
        <div className="sp-quotes">
          {d.quotes.map(q => (
            <figure className="sp-quote" key={q.name}>
              <blockquote><p>“{q.text}”</p></blockquote>
              <figcaption><strong>{q.name}</strong><span>{q.org}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="sp-block" aria-labelledby="sp-steps">
        <h2 id="sp-steps" className="sp-h2">How booking works</h2>
        <ol className="sp-steps">
          {STEPS.map(([t, body], i) => (
            <li key={t}><span className="sp-step-n" aria-hidden="true">{i + 1}</span><div><h3>{t}</h3><p>{body}</p></div></li>
          ))}
        </ol>
      </section>

      <section className="sp-block" aria-labelledby="sp-faq">
        <h2 id="sp-faq" className="sp-h2">{d.faqTitle ?? 'Questions planners ask'}</h2>
        <dl className="sp-faq">
          {d.faqs.map(f => (
            <div key={f.q}><dt><h3>{f.q}</h3></dt><dd>{f.a}</dd></div>
          ))}
        </dl>
      </section>

      <BookBand
        title={d.ctaTitle ?? 'Ready to check your date?'}
        text={d.ctaText ?? 'Tell us about your event. We’ll confirm availability and send a written quote within 24–48 hours.'}
        service={d.serviceId} eventType={d.eventType}
      />

      <nav className="sp-related" aria-label="Related">
        {d.related.map(r => (
          <a key={r.href} href={r.href}><strong>{r.label}</strong><span>{r.note}</span></a>
        ))}
      </nav>

      {g && <MetRecord title="Event and photo details" records={recordTabs(shown)} sources={g.sources} />}
    </article>
  );
  return g ? <MediaGroup slugs={shown} label={`Soul Shades: ${d.crumb}, photos and video`}>{page}</MediaGroup> : page;
}

const make = (d: PageData) => function ServicePage() {
  return (
    <PageShell><Body d={d} /></PageShell>
  );
};

export const DuoPage = make(DUO);
export const CorporatePage = make(CORPORATE);
export const WeddingPage = make(WEDDING);
export const ResidencyPage = make(RESIDENCY);
export const EstatePage = make(ESTATE);
export const CampusPage = make(CAMPUS);
export const ConnecticutPage = make(CONNECTICUT);
