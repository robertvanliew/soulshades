import { creditLine, rightsSchema, SITE, type Holder } from '../lib/rights';

/* Every event photo and video the viewer can open, with what is in it. One
   record drives the tile, the full-screen viewer's info panel, the hotspots
   and the structured data.

   Rules: only confirmed facts. Artworks are named only where the museum's own
   record confirms them; anything unidentified is left out. Hutong's client is
   not named, and Baron Capital is named but never linked. */

/* ── Things worth knowing about what's in the picture ── */
export type Entry = {
  id: string;
  name: string;
  /** Maker and date, or what kind of thing it is. */
  meta: string;
  note: string;
  facts?: [string, string][];
  links: { label: string; href: string }[];
  schema: Record<string, unknown>;
  /** A close-up from our own photo, for preview cards: focus in %, zoom. */
  crop?: { src: string; x: number; y: number; zoom: number };
};

const MET = 'https://www.metmuseum.org/art/collection/search/';
const WIKI = 'https://en.wikipedia.org/wiki/';
const DATA = 'https://www.wikidata.org/wiki/';
const WIDE = '/met-museum-engelhard-court-holiday-reception.jpg';
const LOGGIA = '/met-museum-soul-shades-booth-tiffany-loggia.jpg';

export const ENTRIES: Record<string, Entry> = {
  diana: {
    id: 'diana',
    name: 'Diana',
    meta: 'Augustus Saint-Gaudens, 1892–93, cast 1928',
    note: 'A half-size version of the weathervane figure that once turned on top of Madison Square Garden. She stands in the middle of the court, and the party gathered under her bow.',
    facts: [['Material', 'Gilt bronze'], ['Height', '8 ft 5¾ in (258.4 cm)'], ['Accession', '28.101, gallery 700']],
    links: [{ label: 'The Met', href: `${MET}11998` }, { label: 'Wikipedia', href: `${WIKI}Diana_(Saint-Gaudens)` }],
    schema: { '@type': 'Sculpture', name: 'Diana', creator: { '@type': 'Person', name: 'Augustus Saint-Gaudens', sameAs: `${DATA}Q770625` }, url: `${MET}11998`, sameAs: [`${DATA}Q83559834`, `${WIKI}Diana_(Saint-Gaudens)`] },
    crop: { src: WIDE, x: 26, y: 30, zoom: 4.2 },
  },
  bank: {
    id: 'bank',
    name: 'The Branch Bank facade',
    meta: 'Martin E. Thompson, 1824',
    note: 'The front of a Wall Street bank, the Branch Bank of the United States, saved from demolition and rebuilt as one wall of the court. That is why the room feels like a city square with a glass roof.',
    facts: [['From', 'Wall Street, New York'], ['Now', 'One wall of the Engelhard Court']],
    links: [{ label: 'Wikipedia', href: `${WIKI}The_Met_Fifth_Avenue` }, { label: 'The architect', href: `${WIKI}Martin_E._Thompson` }],
    schema: { '@type': 'CreativeWork', name: 'Facade of the Branch Bank of the United States', creator: { '@type': 'Person', name: 'Martin E. Thompson', sameAs: `${DATA}Q6775370` } },
    crop: { src: WIDE, x: 34, y: 18, zoom: 2.2 },
  },
  loggia: {
    id: 'loggia',
    name: 'The Laurelton Hall loggia',
    meta: 'Louis Comfort Tiffany, about 1905',
    note: 'Four columns topped with glass and ceramic flowers, from the entrance of Tiffany’s own house on Long Island. The DJ booth stood just behind them.',
    facts: [['Material', 'Limestone, ceramic and Favrile glass'], ['Size', '21 × 23 ft (640 × 701 cm)'], ['Accession', '1978.10.1, gallery 701']],
    links: [{ label: 'The Met', href: `${MET}133` }, { label: 'Wikipedia', href: `${WIKI}Laurelton_Hall` }],
    schema: { '@type': 'VisualArtwork', name: 'Architectural Elements from Laurelton Hall, Oyster Bay, New York', creator: { '@type': 'Person', name: 'Louis Comfort Tiffany', sameAs: `${DATA}Q312950` }, url: `${MET}133`, sameAs: `${DATA}Q116373632` },
    crop: { src: LOGGIA, x: 34, y: 14, zoom: 3 },
  },
  window: {
    id: 'window',
    name: 'Garden Landscape',
    meta: 'Agnes F. Northrop for Tiffany Studios, 1912',
    note: 'A three-part stained glass window made for Linden Hall. It glows behind the booth in this picture, in the same gallery as the loggia.',
    facts: [['Material', 'Leaded Favrile glass'], ['Accession', '2023.319a–r, gallery 701']],
    links: [{ label: 'The Met', href: `${MET}899795` }, { label: 'The designer', href: `${WIKI}Agnes_Northrop` }],
    schema: { '@type': 'VisualArtwork', name: 'Garden Landscape', creator: { '@type': 'Person', name: 'Agnes F. Northrop', sameAs: `${DATA}Q102156729` }, url: `${MET}899795` },
    crop: { src: LOGGIA, x: 78, y: 41, zoom: 4 },
  },
  tree: {
    id: 'tree',
    name: 'The Christmas Tree and Neapolitan Baroque Crèche',
    meta: 'Medieval Sculpture Hall, a holiday tradition since 1957',
    note: 'An evergreen hung with angels and cherubs, with a Nativity scene of 18th-century Neapolitan figures at its base. Most of the figures were given to the museum by the collector Loretta Hines Howard.',
    links: [{ label: 'The Met', href: 'https://www.metmuseum.org/exhibitions/christmas-tree-and-neapolitan-baroque-creche' }],
    schema: { '@type': 'CreativeWork', name: 'The Christmas Tree and Neapolitan Baroque Crèche', url: 'https://www.metmuseum.org/exhibitions/christmas-tree-and-neapolitan-baroque-creche' },
  },
  screen: {
    id: 'screen',
    name: 'Choir screen from the Cathedral of Valladolid',
    meta: 'Spain, about 1763',
    note: 'The tall screen behind the tree. It was made for the cathedral in Valladolid and now closes off one end of the Medieval Sculpture Hall, where the tree goes up each winter.',
    links: [{ label: 'The Met', href: 'https://www.metmuseum.org/perspectives/holidays-at-the-met-christmas-tree-seasonal-decorations' }],
    schema: { '@type': 'VisualArtwork', name: 'Choir screen from the Cathedral of Valladolid' },
  },
  facade: {
    id: 'facade',
    name: 'The Fifth Avenue facade',
    meta: 'Richard Morris Hunt, opened 1902',
    note: 'The museum’s Beaux-Arts front, with pairs of columns beside tall arches. Richard Morris Hunt designed it, and his son Richard Howland Hunt completed it after his father died in 1895.',
    facts: [['Address', '1000 Fifth Avenue, New York, NY 10028']],
    links: [{ label: 'The Met', href: 'https://www.metmuseum.org/about-the-met/history' }, { label: 'Wikipedia', href: `${WIKI}The_Met_Fifth_Avenue` }],
    schema: { '@type': 'LandmarksOrHistoricalBuildings', name: 'The Met Fifth Avenue', url: `${WIKI}The_Met_Fifth_Avenue` },
  },
  court: {
    id: 'court',
    name: 'Charles Engelhard Court',
    meta: 'American Wing, The Metropolitan Museum of Art',
    note: 'The glass-roofed sculpture court at the entrance to the American Wing, with a reflecting pool at one end and a bank facade at the other.',
    facts: [['Address', '1000 Fifth Avenue, New York, NY 10028']],
    links: [{ label: 'Wikipedia', href: `${WIKI}The_Met_Fifth_Avenue` }],
    schema: { '@type': 'Place', name: 'Charles Engelhard Court' },
    crop: { src: WIDE, x: 60, y: 40, zoom: 1.2 },
  },
  cathedral: {
    id: 'cathedral',
    name: 'St. Patrick’s Cathedral',
    meta: 'Catholic cathedral, Fifth Avenue',
    note: 'Directly across Fifth Avenue from Rockefeller Center, so it fills the view from the roof garden.',
    links: [{ label: 'Wikipedia', href: `${WIKI}St._Patrick%27s_Cathedral_(Midtown_Manhattan)` }],
    schema: { '@type': 'LandmarksOrHistoricalBuildings', name: 'St. Patrick’s Cathedral', sameAs: `${DATA}Q624556` },
  },
  rockefeller: {
    id: 'rockefeller',
    name: '620 Fifth Avenue',
    meta: 'British Empire Building, Rockefeller Center, 1933',
    note: 'A six-story Art Deco building designed by Raymond Hood. 620 Loft & Garden is on its roof.',
    links: [{ label: 'Wikipedia', href: `${WIKI}British_Empire_Building` }],
    schema: { '@type': 'LandmarksOrHistoricalBuildings', name: 'British Empire Building', sameAs: `${DATA}Q2925720` },
  },
  bloomberg: {
    id: 'bloomberg',
    name: '731 Lexington Avenue',
    meta: 'Glass tower in Midtown, opened 2004',
    note: 'Often called Bloomberg Tower, after the company headquartered there. Hutong is inside.',
    links: [{ label: 'Wikipedia', href: `${WIKI}731_Lexington_Avenue` }],
    schema: { '@type': 'LandmarksOrHistoricalBuildings', name: '731 Lexington Avenue', sameAs: `${DATA}Q875078` },
  },
  hellskitchen: {
    id: 'hellskitchen',
    name: 'Hell’s Kitchen',
    meta: 'West Side of Midtown Manhattan',
    note: 'The neighborhood runs to the Hudson River, which is the view behind the DJ booth at The Glasshouse.',
    links: [{ label: 'Wikipedia', href: `${WIKI}Hell%27s_Kitchen,_Manhattan` }],
    schema: { '@type': 'Place', name: 'Hell’s Kitchen, Manhattan', sameAs: `${DATA}Q840133` },
  },
};

/* ── The people ── */
export const PEOPLE = {
  julie: { name: 'Julie Schatz', role: 'Live violin, keys and vocals', img: '/people/julie-schatz.webp', href: 'https://julieschatzmusic.com/', id: 'https://julieschatzmusic.com/#julie' },
  djdx: { name: 'DJ DX', role: 'DJ, turntablist and producer', img: '/people/dj-dx.webp', href: 'https://djdxmusic.com/', id: 'https://djdxmusic.com/#djdx' },
} as const;
export type PersonId = keyof typeof PEOPLE;

/* ── The events ── */
export type EventInfo = {
  name: string;
  date: string;
  /** ISO, as precise as it is known. */
  iso: string;
  place: string;
  area: string;
  story: string;
  href: string;
  hrefLabel: string;
  external?: boolean;
  entries: string[];
};
export const EVENTS = {
  met: {
    name: 'Baron Capital’s holiday party',
    date: 'December 16, 2026',
    iso: '2026-12-16',
    place: 'Charles Engelhard Court, The Metropolitan Museum of Art',
    area: '1000 Fifth Avenue, New York',
    story: 'Julie Schatz played live violin among the guests and along the edge of the reflecting pool while DJ DX ran the music from a booth under the Tiffany loggia.',
    href: '/events/live-violin-the-met-engelhard-court',
    hrefLabel: 'Read about the night',
    entries: ['court'],
  },
  hutong: {
    name: 'Private event at Hutong NYC',
    date: 'November 21, 2026',
    iso: '2026-11-21',
    place: 'Hutong NYC, Bloomberg Tower',
    area: '731 Lexington Avenue, New York',
    story: 'Julie Schatz on live violin over DJ DX’s set. Speeches on the mic first, then a dance floor that filled the room in front of the bar.',
    href: 'https://djdxmusic.com/venues/hutong-nyc',
    hrefLabel: 'Every photo and clip on djdxmusic.com',
    external: true,
    entries: ['bloomberg'],
  },
  contentsquare: {
    name: 'Contentsquare CX Circle NYC',
    date: 'October 13, 2026',
    iso: '2026-10-13',
    place: 'The Glasshouse',
    area: '660 12th Avenue, New York',
    story: 'The evening reception of Contentsquare’s customer-experience conference, 5 to 7 pm, for more than 1,000 guests.',
    href: '/events/contentsquare-cx-circle-nyc',
    hrefLabel: 'Read about the reception',
    entries: ['hellskitchen'],
  },
  nautadutilh: {
    name: 'NautaDutilh reception',
    date: 'June 2, 2026',
    iso: '2026-06-02',
    place: '620 Loft & Garden, Rockefeller Center',
    area: '620 Fifth Avenue, New York',
    story: 'A 175-guest rooftop reception for the law firm, with live violin and keys over DJ DX’s set from cocktail hour through the after-party.',
    href: '/events/nautadutilh-620-loft-garden',
    hrefLabel: 'Read about the reception',
    entries: ['cathedral', 'rockefeller'],
  },
} satisfies Record<string, EventInfo>;
export type EventId = keyof typeof EVENTS;

/* ── The photos and videos ── */
export type Point = { x: number; y: number; entry?: string; person?: PersonId };
export type Media = {
  kind: 'img' | 'video';
  src: string;
  /** Video only: still frame, and a short silent loop for the tile. */
  poster?: string;
  preview?: string;
  /** Where in the full clip the preview starts, in seconds. */
  previewFrom?: number;
  /** Video only: length in seconds, and when it went on the site. */
  seconds?: number;
  uploaded?: string;
  w: number;
  h: number;
  /** What the picture shows, for people who can't see it, and the text search
      engines read. Who, doing what, where; only what is visible or confirmed.
      One sentence, no keyword lists (Google treats those as spam). */
  alt: string;
  cap: string;
  /** Video only: the full title for search results and the clip's own page.
      Who or what, where, and the event; under 100 characters. */
  title?: string;
  /** The story panel: two or three short paragraphs, confirmed facts only. */
  story: readonly string[];
  event: EventId;
  people?: PersonId[];
  /** Where things are in the frame, in % from the left and top. */
  points?: Point[];
  holder?: Holder;
  /** Who lent us the picture. Not ours: shown with permission, credited to
      them, never licensed or stamped with our rights. */
  courtesy?: string;
  /** What a video’s soundtrack is, when it isn’t all recorded on the night. */
  sound?: string;
};

export const MEDIA = {
  'the-met-engelhard-court-reception': {
    kind: 'img', src: WIDE, w: 2400, h: 1350, event: 'met',
    alt: 'Guests in evening wear under the gilded statue of Diana and the lit bank facade at Baron Capital’s holiday party, Charles Engelhard Court, The Met',
    cap: 'The holiday party under Diana',
    title: 'Baron Capital’s holiday party under the gilded Diana in The Met’s Engelhard Court',
    story: [
      'Baron Capital’s holiday party gathered here, on the open floor below the gilded Diana, with an old Wall Street bank front lit up behind her.',
      'The music came from the far end of the court. DJ DX played from a booth across the reflecting pool, and Julie Schatz carried her violin out among the guests. Nothing had to be built in front of the art.',
    ],
    points: [{ x: 26, y: 27, entry: 'diana' }, { x: 47, y: 22, entry: 'bank' }],
  },
  'soul-shades-at-the-met': {
    kind: 'img', src: '/met-museum-live-violin-and-dj-duo.jpg', w: 2062, h: 1563, event: 'met', people: ['julie', 'djdx'], courtesy: 'Scarlett Entertainment',
    alt: 'Julie Schatz playing violin beside DJ DX, smiling at a white DJ booth, under the lanterns of the Tiffany loggia and its stained glass at The Met',
    cap: 'Julie Schatz and DJ DX at The Met',
    title: 'Julie Schatz on live violin beside DJ DX under the Tiffany loggia at The Met',
    story: [
      'This is Soul Shades: Julie Schatz with her violin up, DJ DX at the booth, a few steps apart.',
      'The clips from this night show Julie out in the court among the guests. Here she is back beside the booth, playing over the set with DJ DX next to her.',
      'Around them are the lanterns and stone columns of the Tiffany loggia, and behind the booth a stained glass garden from Tiffany Studios.',
    ],
    points: [{ x: 25, y: 40, person: 'julie' }, { x: 53, y: 37, person: 'djdx' }, { x: 74, y: 25, entry: 'window' }],
  },
  'the-booth-framed-by-the-loggia': {
    kind: 'img', src: '/met-museum-dj-booth-laurelton-hall-loggia.jpg', w: 1554, h: 1547, event: 'met', people: ['djdx'], courtesy: 'Scarlett Entertainment',
    alt: 'DJ DX at a white booth centered in the Tiffany loggia at The Met, seen across the reflecting pool, with flower-topped columns, lanterns, stained glass and bronze fountains',
    cap: 'The booth, framed by the loggia',
    title: 'The Soul Shades booth framed by the Tiffany loggia, across the reflecting pool at The Met',
    story: [
      'Straight on from across the reflecting pool: four flower-topped columns, three hanging lanterns, stained glass, and DJ DX in the middle of it.',
      'The columns come from the entrance to Laurelton Hall, Louis Comfort Tiffany’s own house on Long Island.',
      'The booth is plain and white, with a slim speaker at each side, so the loggia is still the first thing you see.',
    ],
    points: [{ x: 38, y: 27, entry: 'loggia' }, { x: 27, y: 54, entry: 'window' }, { x: 57, y: 63, person: 'djdx' }],
  },
  'the-court-set-for-the-party': {
    kind: 'img', src: '/met-museum-engelhard-court-set-for-holiday-party.jpg', w: 2370, h: 1484, event: 'met', courtesy: 'Scarlett Entertainment',
    alt: 'The Met’s Charles Engelhard Court set for a holiday party, with green-draped tables among the sculptures, the gilded Diana and the lit bank facade under a glass roof',
    cap: 'The court, set for the party',
    title: 'The Met’s Charles Engelhard Court set with tables for a holiday party',
    story: [
      'Green-draped tables stand among the sculpture, the bars are staffed and the bank facade is lit. All that is missing is the guests.',
      'Everything here fits around the art. So did the music: DJ DX’s booth stood across the reflecting pool, and Julie Schatz needed only room to walk.',
      'If you are planning a party in this room, this is the view to start from.',
    ],
    points: [{ x: 48, y: 55, entry: 'diana' }, { x: 69, y: 50, entry: 'bank' }],
  },
  'live-violin-in-the-court': {
    kind: 'video', src: '/videos/met-museum-live-violin-julie-schatz.mp4', preview: '/videos/met-museum-live-violin-julie-schatz-preview.mp4', poster: '/met-museum-live-violin-julie-schatz-poster.jpg', w: 720, h: 1280, seconds: 22, uploaded: '2026-12-18', event: 'met', people: ['julie'],
    alt: 'Violinist Julie Schatz playing live beside the reflecting pool at The Met’s Engelhard Court, with sculpture and seated holiday party guests behind her',
    cap: 'Julie Schatz, live violin',
    title: 'Julie Schatz on live violin at The Met’s Engelhard Court, Baron Capital holiday party',
    story: [
      'Julie wasn’t tied to a stage. She walked the court and played beside the tables and along the edge of the pool, so the violin arrived up close, a few guests at a time.',
      'DJ DX kept the set going from the booth while she moved. That is how the duo works: the records hold the room together, and the violin goes to meet people.',
      'Turn the sound on for this one.',
    ],
  },
  'violin-by-the-reflecting-pool': {
    kind: 'video', src: '/videos/met-museum-violin-by-the-reflecting-pool.mp4', preview: '/videos/met-museum-violin-by-the-reflecting-pool-preview.mp4', poster: '/met-museum-violin-by-the-reflecting-pool-poster.jpg', w: 720, h: 1280, seconds: 16, uploaded: '2026-12-18', event: 'met', people: ['julie'],
    alt: 'Julie Schatz playing violin at the edge of The Met’s Engelhard Court reflecting pool, with bronze fountains, the gilded Diana and the bank facade behind her',
    cap: 'By the pool, with Diana behind',
    title: 'Live violin by the reflecting pool at The Met, with the gilded Diana behind',
    story: [
      'The reflecting pool lies between the booth and the party. Julie played along its edge, with bronze fountains beside her and Diana over her shoulder.',
      'From here she could face either end of the court: DJ DX behind the pool, or the guests under the statue.',
    ],
    points: [{ x: 24, y: 14, entry: 'diana' }, { x: 62, y: 10, entry: 'bank' }],
  },
  'from-the-violin-to-the-party': {
    kind: 'video', src: '/videos/met-museum-violin-holiday-reception.mp4', preview: '/videos/met-museum-violin-holiday-reception-preview.mp4', poster: '/met-museum-violin-holiday-reception-poster.jpg', w: 720, h: 1280, seconds: 27, uploaded: '2026-12-18', event: 'met', people: ['julie'],
    alt: 'Slow pan across The Met’s Engelhard Court, from Julie Schatz on violin by the pool to holiday party guests gathered under the gilded Diana',
    cap: 'From the violin to the party',
    title: 'From live violin to the holiday party: one pan across The Met’s Engelhard Court',
    story: [
      'One slow turn shows how the night was laid out. It starts on Julie at the pool and ends with the guests gathered under Diana.',
      'A violinist who can walk doesn’t need a platform, and in a sculpture court that matters. The view stays open and the music still reaches people.',
    ],
  },
  'the-booth-under-the-loggia': {
    kind: 'video', src: '/videos/met-museum-dj-booth-tiffany-loggia.mp4', preview: '/videos/met-museum-dj-booth-tiffany-loggia-preview.mp4', poster: '/met-museum-dj-booth-tiffany-loggia-poster.jpg', w: 1080, h: 1920, seconds: 28, uploaded: '2026-12-18', event: 'met', people: ['djdx'],
    alt: 'Walk around the reflecting pool to DJ DX mixing at a white booth under the Tiffany loggia, with stained glass windows behind him, at The Met',
    cap: 'Around the pool to the booth',
    title: 'The Soul Shades DJ booth under the Tiffany loggia at The Met, Baron Capital holiday party',
    story: [
      'Follow the edge of the pool and you reach the booth. It stood under the Tiffany loggia, between columns topped with glass flowers, with stained glass glowing behind it.',
      'DJ DX played from here, with the water between him and the party.',
    ],
  },
  'violin-facing-the-court': {
    kind: 'img', src: '/met-museum-live-violin-engelhard-court.jpg', w: 2400, h: 3200, event: 'met', people: ['julie'],
    alt: 'Julie Schatz from behind, playing violin beside the reflecting pool and facing the sculpture and bank facade of The Met’s Engelhard Court',
    cap: 'What Julie saw from the pool edge',
    title: 'A violinist’s view of The Met’s Engelhard Court from the edge of the reflecting pool',
    story: [
      'This is the performer’s view. Julie is facing the court, with the sculpture spread out in front of her and the bank facade closing off the far end.',
      'The party was at that far end. Everything she played from this spot crossed the room towards it.',
    ],
    points: [{ x: 68, y: 52, person: 'julie' }, { x: 13, y: 26, entry: 'bank' }],
  },
  'julie-among-the-sculpture': {
    kind: 'img', src: '/met-museum-violinist-julie-schatz-engelhard-court.jpg', w: 2400, h: 3200, event: 'met', people: ['julie'],
    alt: 'Julie Schatz playing violin at the edge of the reflecting pool in The Met’s Engelhard Court, with bronze and marble sculpture and green-draped tables behind her',
    cap: 'Julie among the sculpture',
    title: 'Julie Schatz playing live violin among the sculpture of The Met’s Engelhard Court',
    story: [
      'Here Julie faces the camera. She is at the edge of the reflecting pool, with bronze and marble sculpture behind her and the tables dressed in green.',
      'She played among the tables and the art, so the music reached guests wherever they stood.',
    ],
    points: [{ x: 45, y: 62, person: 'julie' }],
  },
  'booth-and-tiffany-windows': {
    kind: 'img', src: LOGGIA, w: 2400, h: 3200, event: 'met', people: ['djdx'],
    alt: 'DJ DX at a white booth between the flower-topped columns of the Tiffany loggia at The Met, with stained glass behind and a winged bronze fountain in the pool',
    cap: 'The booth under the loggia',
    title: 'The Soul Shades booth between Tiffany’s columns and stained glass at The Met',
    story: [
      'The columns once stood at the entrance to Louis Comfort Tiffany’s own house on Long Island. For one night they framed a DJ booth.',
      'The booth was plain white, so it sat quietly among the stone and glass. DJ DX played from between the columns while Julie walked the room with her violin.',
      'The round markers on the photo show you what is what.',
    ],
    points: [{ x: 34, y: 18, entry: 'loggia' }, { x: 78, y: 41, entry: 'window' }, { x: 45, y: 47, person: 'djdx' }],
  },
  'view-from-the-decks': {
    kind: 'img', src: '/met-museum-engelhard-court-diana-holiday-party.jpg', w: 2400, h: 3200, event: 'met',
    alt: 'View over DJ DX’s laptop across the reflecting pool to holiday party guests and the gilded Diana in The Met’s Engelhard Court',
    cap: 'The view from the decks',
    title: 'From the Soul Shades booth across the reflecting pool to the party at The Met',
    story: [
      'Past the laptop and across the water, this is what DJ DX had in front of him: the pool, then the guests, then Diana above them.',
      'A DJ reads a room by watching it. Here that meant looking the full length of a museum court.',
    ],
    points: [{ x: 26, y: 22, entry: 'diana' }, { x: 38, y: 13, entry: 'bank' }],
  },
  'dj-dx-at-the-met': {
    kind: 'img', src: '/met-museum-dj-dx-engelhard-court.jpg', w: 2400, h: 3200, event: 'met', people: ['djdx'],
    alt: 'DJ DX in a white shirt mixing at a white DJ booth beside a flower-topped Tiffany column and stained glass windows at The Met',
    cap: 'DJ DX at the booth',
    title: 'DJ DX of Soul Shades at the booth beside the Tiffany stained glass at The Met',
    story: [
      'DJ DX at the Soul Shades booth during Baron Capital’s holiday party at The Met on December 16, 2026. The column beside him is one of four that once framed the entrance to Louis Comfort Tiffany’s house on Long Island, and stained glass glows on the wall behind him.',
      'He ran the music from this corner while Julie Schatz took her violin out among the guests, so the duo played from two places in the Engelhard Court at once.',
    ],
    points: [{ x: 34, y: 12, entry: 'loggia' }, { x: 45, y: 47, person: 'djdx' }],
  },
  'the-met-christmas-tree': {
    kind: 'img', src: '/met-museum-christmas-tree-2026.jpg', w: 2400, h: 3200, event: 'met',
    alt: 'The Met’s 2026 Christmas tree hung with angels above a Nativity scene, in front of a tall iron choir screen',
    cap: 'The museum’s tree, on the way in',
    title: 'The Met’s 2026 Christmas tree and Nativity scene, on the way in to the party',
    story: [
      'We passed The Met’s Christmas tree on our way through the museum to Baron Capital’s holiday party on December 16, 2026. It stands in the Medieval Sculpture Hall, in front of a Spanish choir screen made for the Cathedral of Valladolid around 1763.',
      'Angels and cherubs hang in the branches, and a Nativity scene of 18th-century Neapolitan figures fills the base. Most of the figures came from the collector Loretta Hines Howard, and the display has been a holiday tradition at the museum since 1957.',
    ],
    points: [{ x: 50, y: 38, entry: 'tree' }, { x: 78, y: 16, entry: 'screen' }],
  },
  'the-met-at-night': {
    kind: 'img', src: '/met-museum-fifth-avenue-at-night.jpg', w: 2400, h: 3200, event: 'met',
    alt: 'The columned Fifth Avenue entrance of The Metropolitan Museum of Art lit gold at night, above its front steps',
    cap: 'The museum from Fifth Avenue',
    title: 'The Metropolitan Museum of Art’s Fifth Avenue entrance lit up on the night of the party',
    story: [
      'The Met’s Fifth Avenue front on the night of Baron Capital’s holiday party, December 16, 2026, lit gold above the steps at 1000 Fifth Avenue. Richard Morris Hunt designed this central facade, and his son Richard Howland Hunt finished it after the elder Hunt died in 1895. It opened to the public in 1902.',
      'The party was deeper inside, in the Charles Engelhard Court at the entrance to the American Wing, where Julie Schatz played violin and DJ DX ran the booth for the evening.',
    ],
    points: [{ x: 68, y: 33, entry: 'facade' }],
  },

  'hutong-violin-over-the-set': {
    kind: 'video', src: '/videos/hutong-nyc-violin-over-the-dj-set.mp4', preview: '/videos/hutong-nyc-violin-over-the-dj-set-loop.mp4', previewFrom: 11.8, poster: '/hutong-nyc-violin-over-the-dj-set-poster.jpg', w: 720, h: 1280, seconds: 29, uploaded: '2026-11-29', event: 'hutong', people: ['julie', 'djdx'],
    alt: 'Julie Schatz playing live violin beside DJ DX’s violet-lit booth and keyboard during a private event at Hutong NYC',
    cap: 'Julie Schatz over the set',
    title: 'Live violin over a DJ set at a private event at Hutong NYC, Bloomberg Tower',
    story: [
      'Julie Schatz on live violin, an arm’s length from the booth, with her keyboard beside her.',
      'DJ DX’s set runs underneath while she plays on top, so the two sound like one act. The clip starts close to the violin, then swings around the booth to show the whole corner.',
      'The host wrote afterwards that they “definitely would recommend you to any of my friends looking for a DJ and violin entertainment!”',
    ],
  },
  'hutong-booth': {
    kind: 'img', src: '/hutong-nyc-dj-booth-private-event.jpg', w: 1200, h: 1600, event: 'hutong',
    alt: 'DJ DX behind a glowing violet DJ booth with speakers and a keyboard, beside tall windows at Hutong in Bloomberg Tower, New York',
    cap: 'The booth by the windows',
    title: 'The Soul Shades booth by the windows at Hutong NYC, Bloomberg Tower',
    story: [
      'The booth stood in the corner by Hutong’s tall windows, glowing violet, with colored light showing through the shades behind DJ DX.',
      'Julie Schatz’s keyboard is on the right. DJ, violin and keys all fit in this one corner, which left the floor in front of the bar clear for dancing.',
    ],
  },
  'hutong-dance-floor': {
    kind: 'video', src: '/videos/hutong-nyc-dance-floor-opens.mp4', preview: '/videos/hutong-nyc-dance-floor-opens-preview.mp4', poster: '/hutong-nyc-dance-floor-opens-poster.jpg', w: 720, h: 1280, seconds: 23, uploaded: '2026-11-29', event: 'hutong',
    alt: 'Guests dancing in front of the bar at a private event at Hutong NYC, filmed from behind DJ DX’s laptop',
    cap: 'The dance floor opens',
    title: 'The dance floor fills at a private event at Hutong NYC, seen from the DJ booth',
    story: [
      'The speeches came first. Then the music took over, and guests filled the floor in front of the bar.',
      'This is the view from behind the decks. Near the end, the camera drops to the turntable and mixer, then comes back up to the dancing.',
      'The host put it simply: “Everyone loved the music and had a great time dancing!”',
    ],
  },

  'dj-dx-at-the-glasshouse': {
    kind: 'img', src: '/glasshouse-dj-dx-contentsquare-nyc.jpg', w: 1200, h: 1600, event: 'contentsquare', people: ['djdx'],
    alt: 'DJ DX in headphones mixing on a turntable at The Glasshouse, New York, with the Hudson at dusk behind him, Contentsquare CX Circle NYC 2026',
    cap: 'DJ DX as the sun went down',
    title: 'DJ DX of Soul Shades as the sun went down over the Hudson at The Glasshouse NYC',
    story: [
      'The booth stood by the windows, so DJ DX played with the Hudson behind him as the sun went down.',
      'He mixed on turntables while Julie Schatz played live violin over the set. She isn’t in this picture, but she was part of the sound.',
      'With more than 1,000 guests, it is the largest room the duo has played so far.',
    ],
  },
  'cx-circle-reception': {
    kind: 'video', src: '/videos/glasshouse-contentsquare-nyc.mp4', preview: '/videos/glasshouse-contentsquare-nyc-preview.mp4', poster: '/glasshouse-contentsquare-poster.jpg', w: 720, h: 1280, seconds: 36, event: 'contentsquare', people: ['djdx'], uploaded: '2026-11-13',
    alt: 'The evening reception at Contentsquare CX Circle NYC: a full room of guests at The Glasshouse, then DJ DX at the decks by the windows at dusk',
    cap: 'On the floor during the reception',
    sound: '“Get Up” by Soul Shades over the crowd, then the live set once DJ DX is on screen.',
    title: 'DJ and live violin at Contentsquare CX Circle NYC, The Glasshouse, 1,000+ guests',
    story: [
      'The sessions were giving way to networking. More than 1,000 guests were at Contentsquare’s evening reception, moving between the stands, the bar and each other.',
      'DJ DX kept the music under the conversation, then let it lift as the room filled, with Julie Schatz playing live violin over the set.',
      'The clip starts in the crowd and makes its way to the booth, with the sky turning dark over the Hudson.',
    ],
  },
  'the-glasshouse-nyc': {
    kind: 'img', src: '/glasshouse-event-space-hudson-nyc.jpg', w: 1200, h: 1600, event: 'contentsquare',
    alt: 'The Glasshouse event space in Hell’s Kitchen, New York: white columns, a red sofa and sunlight across the floor at Contentsquare CX Circle NYC',
    cap: 'The Glasshouse, 660 12th Avenue',
    title: 'The Glasshouse at 660 12th Avenue on the day of Contentsquare CX Circle NYC',
    story: [
      'The same room with space to breathe: October sun across the floor, white columns, and windows that reach to the ceiling.',
      'Glass and hard floors throw sound around, and a room this size behaves differently once it is full. The sound was sized for it, then set up and tested before doors opened.',
    ],
  },
  'glasshouse-booth': {
    kind: 'img', src: '/glasshouse-dj-booth-setup-nyc.jpg', w: 1200, h: 1600, event: 'contentsquare',
    alt: 'DJ turntable, mixer and laptop on the Soul Shades booth at The Glasshouse, facing the sunlit room and Hudson River windows before the reception',
    cap: 'The Soul Shades booth before doors',
    title: 'The Soul Shades booth facing the Hudson windows at The Glasshouse NYC, before doors',
    story: [
      'Two turntables, a mixer, a laptop and a clear view across the floor to the river. This is the booth before the guests came in.',
      'The set ran from 5 to 7 pm. Setting up early meant the sound was checked before anyone arrived.',
    ],
  },

  'julie-schatz-620-loft-garden': {
    kind: 'img', src: '/nautadutilh-julie-schatz-violin-portrait-nyc.jpg', w: 1152, h: 1440, event: 'nautadutilh', people: ['julie'],
    alt: 'Julie Schatz smiling over her violin at NautaDutilh’s reception, with the hedges of the 620 Loft & Garden rooftop at Rockefeller Center behind her',
    cap: 'Julie Schatz on the roof garden',
    title: 'Julie Schatz with her violin on the 620 Loft & Garden roof garden at Rockefeller Center',
    story: [
      'Julie Schatz with her violin in the garden at 620 Loft & Garden, above Fifth Avenue.',
      'She played violin and keys over DJ DX’s set, so guests heard songs they knew turned into something new in front of them.',
      'Anna Naraine of NautaDutilh wrote afterwards that “the addition of the violin amplified our guests’ experience and made the evening memorable.”',
    ],
  },
  'nautadutilh-group-photo': {
    kind: 'img', src: '/nautadutilh-group-photo-cathedral-nyc.jpg', w: 1920, h: 960, event: 'nautadutilh',
    alt: 'NautaDutilh guests posing for a group photo in the 620 Loft & Garden rooftop garden at Rockefeller Center, St. Patrick’s Cathedral behind them',
    cap: 'The firm’s group photo, St. Patrick’s Cathedral behind',
    title: 'NautaDutilh’s group photo on the 620 Loft & Garden rooftop, St. Patrick’s Cathedral behind',
    story: [
      'NautaDutilh’s people lined up on the lawn for a photo with St. Patrick’s Cathedral right across Fifth Avenue. There were 175 guests on the roof that evening.',
      'One of our speakers is at the edge of the frame, on the left. Outdoors there are no walls to carry the sound, so where the speakers stand matters more than usual.',
    ],
  },
  'rooftop-violin': {
    kind: 'img', src: '/nautadutilh-violin-skyline-nyc.jpg', w: 1600, h: 2133, event: 'nautadutilh', people: ['julie'],
    alt: 'Julie Schatz smiling as she plays violin beside the keyboard and DJ booth on the 620 Loft & Garden rooftop, with St. Patrick’s Cathedral spires behind',
    cap: 'Julie Schatz, live violin',
    title: 'Live violin by Julie Schatz on the 620 Loft & Garden rooftop at Rockefeller Center',
    story: [
      'Cocktail hour on the roof. Julie Schatz played violin and keys over DJ DX’s set, a few steps from the guests.',
      'The keyboard in front of the booth is part of the act. Sue Krebs of NautaDutilh put it this way: “I love the uniqueness of keyboard and violin together with DJing.”',
    ],
  },
  'rooftop-dj-dx': {
    kind: 'img', src: '/nautadutilh-dj-dx-620-loft-garden-nyc.jpg', w: 1600, h: 2133, event: 'nautadutilh', people: ['djdx'],
    alt: 'DJ DX in sunglasses and headphones beside his booth and keyboard on the 620 Loft & Garden rooftop, St. Patrick’s Cathedral behind',
    cap: 'DJ DX at the booth',
    title: 'DJ DX of Soul Shades at the booth on the 620 Loft & Garden rooftop, Rockefeller Center',
    story: [
      'DJ DX between songs, with the decks on one side and Julie’s keyboard on the other. The whole duo fits in this corner of the garden.',
      'He played from cocktail hour through the after-party, and the music built as the evening went on.',
    ],
  },
  'rooftop-after-dark': {
    kind: 'video', src: '/videos/nautadutilh-rooftop-night-nyc.mp4', poster: '/nautadutilh-rooftop-night-poster.jpg', w: 540, h: 960, seconds: 17, event: 'nautadutilh', uploaded: '2026-11-13',
    alt: 'DJ DX mixing at a violet-lit booth after dark on the 620 Loft & Garden rooftop, with Midtown Manhattan’s lit towers behind him',
    cap: 'After dark on the rooftop',
    title: 'NautaDutilh’s reception after dark on the 620 Loft & Garden rooftop, Rockefeller Center',
    story: [
      'The same booth, a few hours on. The cathedral view has given way to lit towers, and the booth glows violet.',
      'This is the after-party end of the night, with DJ DX still at the decks. The clip walks around the booth and turns back towards the guests.',
    ],
  },
} satisfies Record<string, Media>;
export type MediaSlug = keyof typeof MEDIA;

export const media = (slug: MediaSlug): Media => MEDIA[slug];
export const eventOf = (m: Media): EventInfo => EVENTS[m.event];
export const yearOf = (m: Media) => Number(EVENTS[m.event].iso.slice(0, 4));
export const holderOf = (m: Media): Holder => m.holder ?? 'DJ DX';
export const creditOf = (m: Media) => (m.courtesy ? `Courtesy of ${m.courtesy}` : creditLine(holderOf(m)));

/** The address to pass around. It has its own preview picture and text, then opens the photo on /performances. */
/** A clip's own page, with the video as the main thing on it. */
export const clipPath = (slug: string) => `/videos/${slug}`;
export const CLIPS = (Object.keys(MEDIA) as MediaSlug[]).filter(s => MEDIA[s].kind === 'video');
/** A photo's own page: the photo, its story, what is in it and its record. */
export const photoPath = (slug: string) => `/photos/${slug}`;
export const PHOTOS = (Object.keys(MEDIA) as MediaSlug[]).filter(s => MEDIA[s].kind === 'img');
/** The page that belongs to a photo or clip. */
export const pagePath = (slug: MediaSlug) => (MEDIA[slug].kind === 'video' ? clipPath(slug) : photoPath(slug));
/** A photo page goes to Google only once its story says enough to stand on
    its own; shorter ones are kept out (noindex) so they can't read as thin. */
export const STORY_MIN_WORDS = 40;
export const photoIndexed = (slug: MediaSlug) => MEDIA[slug].kind === 'img' && (MEDIA[slug].story ?? []).join(' ').split(/\s+/).filter(Boolean).length >= STORY_MIN_WORDS;

export const shareUrl = (slug: MediaSlug) => `${SITE}/share/${slug}`;
/** Its preview picture. Raise v when the pictures are remade: apps keep old ones. */
/** Link-preview picture size: the whole photo on a 1.91:1 frame (scripts/make-share-cards.mjs). */
export const SHARE_W = 1600, SHARE_H = 840;
export const shareCard = (slug: string) => `${SITE}/share/${slug}.jpg?v=3`;
export const shareText = (slug: MediaSlug) => { const m = media(slug), ev = eventOf(m); return `${m.cap}. Soul Shades, ${ev.name}, ${ev.date}`; };

/** ImageObject or VideoObject for one item, with Google's licence fields. A
    video only gets markup when its upload date is known: Google rejects it
    otherwise. */
export function mediaSchema(slug: MediaSlug, pageUrl: string): Record<string, unknown> | null {
  const m = media(slug);
  const ev = eventOf(m);
  const shared = {
    '@id': `${pageUrl}#${slug}`,
    name: m.title ?? m.cap,
    description: m.alt,
    // Courtesy photos are not ours to license, so they carry no rights fields:
    // a credit without a licence makes Google flag them. The visible credit stays.
    ...(m.courtesy ? {} : rightsSchema(holderOf(m), yearOf(m))),
    contentLocation: { '@type': 'Place', name: ev.place, address: ev.area },
  };
  if (m.kind === 'img') {
    return { '@type': 'ImageObject', ...shared, caption: m.alt, contentUrl: SITE + m.src, url: SITE + m.src, width: m.w, height: m.h, dateCreated: ev.iso };
  }
  if (!m.uploaded || !m.poster) return null;
  return {
    '@type': 'VideoObject', ...shared, contentUrl: SITE + m.src, thumbnailUrl: SITE + m.poster, uploadDate: `${m.uploaded}T12:00:00-05:00`,
    width: m.w, height: m.h, ...(m.seconds ? { duration: `PT${m.seconds}S` } : {}),
  };
}
