import type { ReactNode } from 'react';
import type { MediaSlug } from './media';
import type { Source } from '../components/MetRecord';

/* What sits around the three booking pages for residencies, private estates,
   and colleges and arenas: the fact panel, the photos, and a guide for the
   person hiring, every rule of it read from the page it cites in December
   2026. Permits and fees change: recheck them yearly and move CHECKED on.

   Soul Shades hasn't played the arenas or campuses named here. Keep the line
   that says so. */

export const CHECKED = 'December 2026';

const JULIE = <a href="https://julieschatzmusic.com/" target="_blank" rel="noopener">Julie Schatz</a>;
const DX = <a href="https://djdxmusic.com/" target="_blank" rel="noopener">DJ DX</a>;

export type Guide = {
  /** The loop at the top of the fact panel. */
  film: MediaSlug;
  panel: [string, ReactNode][];
  reelTitle: string;
  reel: MediaSlug[];
  title: string;
  intro: string;
  /** Cites are source ids. */
  items: { h: string; text: ReactNode; cite: string[] }[];
  table?: { caption: string; head: string[]; rows: { cells: string[]; cite: string }[] };
  note: string;
  sources: Source[];
  /** The preview picture when the page is shared: a file in /share. */
  card: string;
  cardAlt: string;
};

export const RESIDENCY_GUIDE: Guide = {
  film: 'hutong-violin-over-the-set',
  panel: [
    ['Act', 'Soul Shades, a DJ and live violin duo'],
    ['DJ', DX],
    ['Violin', <>{JULIE}, also keys and vocals</>],
    ['Sound', 'Deep House, Afro House, Jazz, R&B, Hip-Hop'],
    ['Runs', 'Weekly, monthly or seasonal'],
    ['Suits', 'Hotels, rooftops, lounges, restaurants, members’ clubs'],
    ['Trial', 'One evening, from $3,500'],
    ['Paperwork', 'COI and W-9 on request'],
  ],
  reelTitle: 'The duo in New York rooms',
  reel: ['rooftop-violin', 'rooftop-after-dark', 'hutong-booth', 'live-violin-in-the-court'],
  title: 'Before you add live music to a New York venue',
  intro: 'Four things to settle before the first night. Each one comes from the agency or office that publishes the rule.',
  items: [
    { h: 'How loud can it be?', text: 'New York City’s noise code says music from a restaurant, bar or shop may not exceed 42 dBA measured inside a neighbor’s home. Between 10 pm and 7 am, music from bars and restaurants also may not run more than 7 decibels over the street’s own level, measured 15 feet or more away. If people live upstairs, tell us before the first soundcheck.', cite: ['noise', '311'] },
    { h: 'Does your liquor license mention music?', text: 'The State Liquor Authority asks venues to disclose their method of operation, and that includes the entertainment they offer. If yours was approved without a DJ or live music, ask your licensing attorney whether it needs a change first.', cite: ['sla'] },
    { h: 'Can guests dance?', text: 'In 2026 the Authority stopped asking new applicants about patron dancing. A venue whose existing license restricts it can apply for a change.', cite: ['sla'] },
    { h: 'Who pays for the music license?', text: 'The venue is commonly the one responsible for public performance licenses, even when it hires the performers. ASCAP, BMI, SESAC and GMR each cover different songs, and many venues hold more than one.', cite: ['pro'] },
  ],
  note: `Checked ${CHECKED}. This is a planning guide, not legal advice: confirm the current rules with the agency before you open.`,
  sources: [
    { id: 'noise', text: 'NYC Department of Environmental Protection, Noise Code fact sheet', href: 'https://www.nyc.gov/assets/dep/downloads/pdf/environment/education/nyc-noise-code-fact-sheet.pdf' },
    { id: '311', text: 'NYC 311, noise from a bar or restaurant', href: 'https://portal.311.nyc.gov/article?kanumber=KA-01085' },
    { id: 'sla', text: 'New York State Liquor Authority, Advisory #2026-4', href: 'https://sla.ny.gov/system/files/documents/2026/05/advisory_2026-4_-_patron_dancing_question_for_on-premises_license_applications.pdf' },
    { id: 'pro', text: 'Texas Music Office, “Music in Venues” (how US music licensing works)', href: 'https://gov.texas.gov/music/page/music_in_venues' },
  ],
  card: 'rooftop-violin',
  cardAlt: 'Julie Schatz playing violin on the 620 Loft & Garden rooftop in New York, beside the Soul Shades keyboard and DJ booth',
};

export const ESTATE_GUIDE: Guide = {
  film: 'violin-by-the-reflecting-pool',
  panel: [
    ['Act', 'Soul Shades, a DJ and live violin duo'],
    ['DJ', DX],
    ['Violin', <>{JULIE}, also keys and vocals</>],
    ['For', 'Birthdays, anniversaries, engagements, dinners'],
    ['Where', 'Westchester, Fairfield County, Northern New Jersey, New York City'],
    ['Setting', 'Indoors, or outdoors under cover'],
    ['Price', 'From $3,500'],
    ['Paperwork', 'Written agreement, COI on request'],
  ],
  reelTitle: 'What guests see and hear',
  reel: ['hutong-dance-floor', 'rooftop-violin', 'from-the-violin-to-the-party', 'rooftop-dj-dx'],
  title: 'Do you need a permit for a party in your backyard?',
  intro: 'Sometimes. It depends on your town, the size of the tent and how loud it gets. These are the published rules around New York that hosts run into first.',
  items: [],
  table: {
    caption: 'Permit and noise rules for private parties at home',
    head: ['Where', 'What triggers it', 'What to know'],
    rows: [
      { cells: ['Scarsdale, Westchester', 'A temporary tent larger than about 110 square feet', 'You need a tent permit from the village Fire Department.'], cite: 'sca' },
      { cells: ['Greenwich, Connecticut', 'Sound crossing your property line into a neighboring home', 'The limit is 55 dBA from 7 am to 10 pm, then 45 dBA overnight. Plan the loud part of the night before ten, or move it indoors.'], cite: 'gw' },
      { cells: ['Stamford, Connecticut', 'Sound crossing your property line into a neighboring home', 'The same limits as Greenwich, but night starts far earlier: just after 8 pm Monday to Saturday, and just after 5 pm on Sundays and federal holidays.'], cite: 'stam' },
      { cells: ['Anywhere in New Jersey', 'A tent over 900 square feet, or longer than 30 feet on any side', 'The state fire code requires a permit. From December through March, a tent of any size needs one.'], cite: 'njt' },
      { cells: ['Town of East Hampton', 'More than 50 people at a private party at a residence', 'A special event permit is required. The town raised its fees for 2025, and late applications cost double.'], cite: 'star22 star25' },
      { cells: ['Village of East Hampton', 'A special event on your own property', 'Village residents apply for a residential permit. Apply at least 21 days ahead: later applications carry a $250 rush fee.'], cite: 'ehv' },
      { cells: ['Town of Southampton', 'Putting up a tent', 'The fire marshal issues tent permits, with no charge under 200 square feet. Late fees start 48 hours before set-up, and a special event permit may be needed too.'], cite: 'tent' },
    ],
  },
  note: `Checked ${CHECKED}. Villages inside a town often have their own rules, and fees change, so confirm with the town or village clerk before you send invitations.`,
  sources: [
    { id: 'sca', text: 'Village of Scarsdale, permits and licenses', href: 'https://scarsdale.gov/QuickLinks.aspx?CID=99' },
    { id: 'gw', text: 'Town of Greenwich, Code Chapter 6B, Noise', href: 'https://portal.ct.gov/-/media/deep/air/noise/ordinances/greenwich---noise-ordinance.pdf' },
    { id: 'stam', text: 'City of Stamford, Code Chapter 164, Noise', href: 'https://portal.ct.gov/-/media/deep/air/noise/ordinances/stamfordnoiseordinancepdf.pdf' },
    { id: 'njt', text: 'New Jersey Division of Fire Safety, tent permit requirements', href: 'https://nj.gov/dca/divisions/dfs/pdf/tent_permits.pdf' },
    { id: 'star22', text: 'The East Hampton Star, “Overload on Special Events,” 2022', href: 'https://www.easthamptonstar.com/government/2022128/overload-special-eventss' },
    { id: 'star25', text: 'The East Hampton Star, “Fees Rise for Special Events,” February 27, 2025', href: 'https://www.easthamptonstar.com/government/2025227/fees-rise-special-events' },
    { id: 'ehv', text: 'Village of East Hampton, Special Event Permit', href: 'https://easthamptonvillage.gov/special-event-permit' },
    { id: 'tent', text: 'Town of Southampton Fire Prevention, tent permit application', href: 'https://southamptontownnypolice.gov/DocumentCenter/View/373/Tent-Permit-Application-PDF' },
  ],
  card: 'hutong-booth',
  cardAlt: 'DJ DX at a glowing violet DJ booth during a private event at Hutong in New York',
};

/* Corporate events in Stamford and Greenwich. Soul Shades hasn't played these
   venues: keep the line in the note that says so. Capacities come only from the
   venues' own pages. */
export const CONNECTICUT_GUIDE: Guide = {
  film: 'cx-circle-reception',
  panel: [
    ['Act', 'Soul Shades, a DJ and live violin duo'],
    ['DJ', DX],
    ['Violin', <>{JULIE}, also keys and vocals</>],
    ['For', 'Holiday parties, client receptions, galas, conference evenings'],
    ['Where', 'Stamford, Greenwich, Norwalk, Westport, Darien and New Canaan'],
    ['Recent clients', 'Baron Capital, Contentsquare, NautaDutilh'],
    ['Price', 'From $3,500'],
    ['Paperwork', 'COI and W-9 on request'],
  ],
  reelTitle: 'Recent corporate events',
  reel: ['the-glasshouse-nyc', 'live-violin-in-the-court', 'rooftop-dj-dx', 'glasshouse-booth'],
  title: 'Planning a company event in Stamford or Greenwich',
  intro: 'Start with the room. These are the largest guest numbers each venue publishes for itself.',
  table: {
    caption: 'Event rooms in Stamford and Greenwich and their published capacity',
    head: ['Room', 'Venue', 'Published capacity'],
    rows: [
      { cells: ['Grand Ballroom', 'Stamford Marriott, Stamford', '1,000 for a reception, 650 for a banquet'], cite: 'marriott' },
      { cells: ['The Studio and Studio Terrace', 'The Village, Stamford', '300 for a reception, 180 seated'], cite: 'village' },
      { cells: ['Rooftop', 'Sign of the Whale, Stamford', '300 for cocktails, 130 seated'], cite: 'whale' },
      { cells: ['Antibes Ballroom', 'Delamar Greenwich Harbor, Greenwich', '200 for a cocktail reception'], cite: 'delamar' },
      { cells: ['Deauville', 'Delamar Greenwich Harbor, Greenwich', '70 for a cocktail reception'], cite: 'delamar' },
    ],
  },
  items: [
    { h: 'Does Connecticut tax come out of a performer’s fee?', text: 'Sometimes. If the state has named your venue, or your company as the one renting it, a withholding agent, 6.99% is held back from performer payments over $1,000. Ask early: waiver requests are due at least 14 days before the event or first payment, whichever is sooner.', cite: ['drs', 'drs26'] },
    { h: 'How late can music play outside in Stamford?', text: 'The limit at a neighboring home drops from 55 to 45 dBA just after 8 pm, Monday to Saturday, and just after 5 pm on Sundays and federal holidays. Apartments in a commercial district count as homes. For a terrace or rooftop, plan the loud part early or indoors.', cite: ['stam'] },
    { h: 'Is Greenwich any different?', text: 'The limits are the same, but the evening is longer: 55 dBA at a neighboring home until 10 pm, then 45 overnight. Between two business properties the limit is 62 dBA. A harbor terrace can have homes nearby, so ask the venue what it allows outdoors and when it wants the doors closed.', cite: ['gw'] },
  ],
  note: `Checked ${CHECKED}. Soul Shades hasn’t played these venues; they’re listed to help you plan. Confirm capacity with the venue, and tax with your accountant.`,
  sources: [
    { id: 'marriott', text: 'Stamford Marriott, event and meeting spaces', href: 'https://www.marriott.com/en-us/hotels/stfct-stamford-marriott/events/' },
    { id: 'village', text: 'The Village, Stamford, private events', href: 'https://www.thevillagewheel.com/private-events/' },
    { id: 'whale', text: 'Sign of the Whale, Stamford, private events', href: 'https://www.signofthewhalect.com/privateevents' },
    { id: 'delamar', text: 'Delamar Greenwich Harbor, event venues', href: 'https://www.delamar.com/hotels/delamar-greenwich-harbor/event-venues-greenwich' },
    { id: 'drs', text: 'Connecticut Department of Revenue Services, Policy Statement 2018(1), Income Tax Withholding for Athletes or Entertainers', href: 'https://portal.ct.gov/-/media/drs/publications/pubsps/2018/ps-2018-1.pdf' },
    { id: 'drs26', text: 'Connecticut Department of Revenue Services, Tax Guide for Payers of Nonpayroll Amounts, 2026', href: 'https://portal.ct.gov/-/media/drs/publications/pubsip/2026/ip-2026-8.pdf' },
    { id: 'stam', text: 'City of Stamford, Code Chapter 164, Noise', href: 'https://portal.ct.gov/-/media/deep/air/noise/ordinances/stamfordnoiseordinancepdf.pdf' },
    { id: 'gw', text: 'Town of Greenwich, Code Chapter 6B, Noise', href: 'https://portal.ct.gov/-/media/deep/air/noise/ordinances/greenwich---noise-ordinance.pdf' },
  ],
  card: 'soul-shades-dj-booth-with-live-violin',
  cardAlt: 'DJ DX in headphones at a white DJ booth with Julie Schatz playing violin beside him. Photo: Llance Swanston',
};

export const CAMPUS_GUIDE: Guide = {
  film: 'cx-circle-reception',
  panel: [
    ['Act', 'Soul Shades, a DJ and live violin duo'],
    ['DJ', DX],
    ['Violin', <>{JULIE}, also keys and vocals</>],
    ['For', 'Alumni galas, reunions, donor events, suites, sponsor parties'],
    ['Where', 'New York, New Jersey, Connecticut'],
    ['Largest room', <a key="g" href="/events/contentsquare-cx-circle-nyc">The Glasshouse, 1,000+ guests</a>],
    ['Price', 'From $3,500'],
    ['Paperwork', 'COI and W-9 on request'],
  ],
  reelTitle: 'Big rooms, from the booth',
  reel: ['the-met-engelhard-court-reception', 'view-from-the-decks', 'glasshouse-booth', 'live-violin-in-the-court'],
  title: 'Event rooms inside New York-area arenas',
  intro: 'You don’t need the arena floor. These venues rent smaller rooms for receptions and parties, and those are the rooms a DJ and violinist suit best.',
  table: {
    caption: 'Event spaces at New York-area arenas and their published capacity',
    head: ['Room', 'Venue', 'Published capacity'],
    rows: [
      { cells: ['Legends Room', 'Madison Square Garden', '75 for cocktails'], cite: 'msg' },
      { cells: ['Lexus Terrace', 'Madison Square Garden', '200'], cite: 'msg' },
      { cells: ['Chase Lounge', 'Madison Square Garden', '250'], cite: 'msg' },
      { cells: ['Delta Sky360° Club', 'Madison Square Garden', '300 for cocktails'], cite: 'msg' },
      { cells: ['Arena floor', 'Madison Square Garden', '2,000 for cocktails'], cite: 'msg' },
      { cells: ['UBS Club and other spaces', 'UBS Arena, Elmont', '18 to 18,000 across the building'], cite: 'ubs' },
      { cells: ['The Lofts, M Lounge, Verizon Lounge and more', 'Prudential Center, Newark', 'Ask the venue'], cite: 'pru' },
    ],
  },
  items: [
    { h: 'What insurance do universities ask performers for?', text: 'Cornell and the University of Rhode Island’s student senate both publish the same floor: general liability of $1 million per occurrence and $2 million in total. Send us your school’s wording and we’ll check it against our certificate before you sign.', cite: ['cornell', 'uri'] },
    { h: 'Does equipment change the contract?', text: 'It can. Cornell uses a simpler performer contract for laptops, keyboards, violins and small speakers on the floor, and a second one for large speakers, hung lighting or fog machines.', cite: ['cornell'] },
    { h: 'How early should the paperwork start?', text: 'Rhode Island’s student senate wants contracts at least three weeks ahead and says to start four weeks out, because events over 100 people get extra review. Treat a month as the minimum.', cite: ['uri'] },
  ],
  note: `Capacities are the venues’ own figures, checked ${CHECKED}. Soul Shades hasn’t played these arenas or campuses; they’re listed to help you plan.`,
  sources: [
    { id: 'msg', text: 'Madison Square Garden Entertainment, Event Rentals', href: 'https://www.msg.com/venue-rentals-event-rentals' },
    { id: 'ubs', text: 'UBS Arena, Rent the Venue', href: 'https://ubsarena.com/about-the-arena/rent-the-venue/' },
    { id: 'pru', text: 'Prudential Center, Host an Event', href: 'https://www.prucenter.com/rentals' },
    { id: 'cornell', text: 'Cornell University Risk Management, Performer Contract Guidance', href: 'https://www.risk.cornell.edu/events-and-staffing-main-page/performer-contract-guidance' },
    { id: 'uri', text: 'University of Rhode Island Student Senate, performer contract, September 2026', href: 'https://web.uri.edu/studentsenate/wp-content/uploads/sites/2131/Senate-Contract-Sept-2026-Fillable.pdf' },
  ],
  card: 'event-contentsquare',
  cardAlt: 'DJ DX at the decks at The Glasshouse, New York, during Contentsquare CX Circle NYC 2026',
};
