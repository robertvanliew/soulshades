import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import PageShell from '../components/PageShell';
import { useBookingDialog } from '../components/BookingDialog';
import Entry from '../components/Entry';
import { LoopVideo, MediaGroup, MediaTile, useOpenMedia } from '../components/MediaViewer';
import MediaNotes from '../components/MediaNotes';
import MetRecord from '../components/MetRecord';
import { responsive } from '../lib/img';
import { SITE } from '../lib/rights';
import { ENTRIES, media, mediaSchema, PEOPLE, shareCard, SHARE_H, SHARE_W, type MediaSlug } from '../data/media';
import ShareButton from '../components/ShareButton';

/* Baron Capital's holiday party at The Met, December 16, 2026. An illustrated
   entry: the story on the left, a fact box on the right, then a guide to the
   room with the artworks pinned on our own photos and sourced.

   Search lane: live violin / live music at The Met and for museum events and
   galas. DJ DX's page on the same night owns "DJ at The Met" and holiday-party
   DJ terms; keep the two apart. The client agreed to be named but is never
   linked. Guest count, set times and song names were not given: leave out. */

const PATH = '/events/live-violin-the-met-engelhard-court';
const URL = `${SITE}${PATH}`;
const TITLE = 'Live Violin at The Met’s Engelhard Court | Soul Shades';
const DESCRIPTION = 'Julie Schatz played live violin among the guests at The Met’s Charles Engelhard Court, with DJ DX at the booth: photos, video and a guide to the room.';
const HERO: MediaSlug = 'soul-shades-at-the-met';
const ROOM: MediaSlug[] = ['the-court-set-for-the-party', 'the-met-engelhard-court-reception'];
const FILMS: MediaSlug[] = ['live-violin-in-the-court', 'violin-by-the-reflecting-pool', 'from-the-violin-to-the-party', 'the-booth-under-the-loggia'];
const STILLS: MediaSlug[] = ['view-from-the-decks', 'dj-dx-at-the-met', 'the-met-christmas-tree', 'the-met-at-night'];
const ALL: MediaSlug[] = [HERO, 'the-booth-framed-by-the-loggia', ...ROOM, ...FILMS, 'violin-facing-the-court', 'julie-among-the-sculpture', 'booth-and-tiffany-windows', ...STILLS];

const SOURCES = [
  { id: 'diana', text: 'The Met collection, “Diana,” accession 28.101', href: 'https://www.metmuseum.org/art/collection/search/11998' },
  { id: 'window', text: 'The Met collection, “Garden Landscape,” accession 2023.319a–r', href: 'https://www.metmuseum.org/art/collection/search/899795' },
  { id: 'loggia', text: 'The Met collection, “Architectural Elements from Laurelton Hall,” accession 1978.10.1', href: 'https://www.metmuseum.org/art/collection/search/133' },
  { id: 'fifth', text: 'Wikipedia, “The Met Fifth Avenue”', href: 'https://en.wikipedia.org/wiki/The_Met_Fifth_Avenue' },
  { id: 'thompson', text: 'Wikipedia, “Martin E. Thompson”', href: 'https://en.wikipedia.org/wiki/Martin_E._Thompson' },
  { id: 'dianawiki', text: 'Wikipedia, “Diana (Saint-Gaudens)”', href: 'https://en.wikipedia.org/wiki/Diana_(Saint-Gaudens)' },
];
const CITE: Record<string, string[]> = { diana: ['diana', 'dianawiki'], bank: ['fifth', 'thompson'], loggia: ['loggia'], window: ['window'] };
const Cite = ({ ids }: { ids: string[] }) => (
  <>{ids.map(id => { const n = SOURCES.findIndex(s => s.id === id) + 1; return <sup key={id} className="met-cite"><a href={`#source-${n}`} aria-label={`Source ${n}`}>{n}</a></sup>; })}</>
);

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage', '@id': `${URL}#webpage`, url: URL, name: TITLE, description: DESCRIPTION, inLanguage: 'en-US',
      isPartOf: { '@id': `${SITE}/#website` },
      primaryImageOfPage: { '@id': `${URL}#${HERO}` },
      breadcrumb: { '@id': `${URL}#breadcrumb` },
      mainEntity: { '@id': `${URL}#article` },
    },
    {
      '@type': 'Article', '@id': `${URL}#article`, headline: 'Live violin at The Met: Soul Shades in the Charles Engelhard Court', description: DESCRIPTION,
      datePublished: '2026-12-18', dateModified: '2026-12-19', mainEntityOfPage: { '@id': `${URL}#webpage` },
      image: { '@id': `${URL}#${HERO}` },
      author: { '@id': `${SITE}/#soulshades`, '@type': 'MusicGroup', name: 'Soul Shades', url: `${SITE}/` },
      publisher: { '@id': `${SITE}/#soulshades` },
      about: [{ '@id': `${SITE}/#soulshades` }, { '@id': `${URL}#court` }],
      mentions: [
        { '@type': 'Person', '@id': PEOPLE.julie.id, name: PEOPLE.julie.name, url: PEOPLE.julie.href },
        { '@type': 'Person', '@id': PEOPLE.djdx.id, name: PEOPLE.djdx.name, url: PEOPLE.djdx.href },
        { '@type': 'Organization', name: 'Baron Capital' },
        ...['diana', 'bank', 'loggia', 'window'].map(id => ENTRIES[id].schema),
      ],
      citation: SOURCES.map(s => s.href),
    },
    {
      '@type': 'Place', '@id': `${URL}#court`, name: 'Charles Engelhard Court',
      address: { '@type': 'PostalAddress', streetAddress: '1000 Fifth Avenue', addressLocality: 'New York', addressRegion: 'NY', postalCode: '10028', addressCountry: 'US' },
      containedInPlace: { '@type': 'Museum', name: 'The Metropolitan Museum of Art', url: 'https://www.metmuseum.org/', sameAs: ['https://www.wikidata.org/wiki/Q160236', 'https://en.wikipedia.org/wiki/Metropolitan_Museum_of_Art'] },
    },
    ...ALL.map(s => mediaSchema(s, URL)).filter(Boolean),
    {
      '@type': 'BreadcrumbList', '@id': `${URL}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Soul Shades', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Corporate Events', item: `${SITE}/corporate-event-entertainment-nyc` },
        { '@type': 'ListItem', position: 3, name: 'Live Violin at The Met', item: URL },
      ],
    },
  ],
};

function Hero() {
  const m = media(HERO);
  const open = useOpenMedia();
  return (
    <figure className="met-hero">
      <div className="met-hero-frame">
        <img data-tile={HERO} {...responsive(m.src, '(min-width: 1440px) 1360px, 100vw')} alt={m.alt} width={m.w} height={m.h} fetchPriority="high" />
        <button type="button" className="met-expand" aria-haspopup="dialog" onClick={e => open(HERO, e.currentTarget.parentElement?.querySelector<HTMLElement>('[data-tile]'))}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
          All {ALL.length} photos and clips
        </button>
      </div>
    </figure>
  );
}

/* ── One plate of the room guide: numbered pins, matching entries ── */
function Plate({ slug, from, flip }: { slug: MediaSlug; from: number; flip?: boolean }) {
  const m = media(slug);
  const open = useOpenMedia();
  const [on, setOn] = useState<number | null>(null);
  return (
    <div className={`met-plate${flip ? ' met-plate--flip' : ''}`}>
      <figure>
        <div className="met-plate-frame">
          <button type="button" className="lb-hit" aria-haspopup="dialog" aria-label={`View full screen: ${m.cap}`} onClick={e => open(slug, e.currentTarget.parentElement?.querySelector<HTMLElement>('[data-tile]'))} />
          <img data-tile={slug} {...responsive(m.src, '(min-width: 901px) 620px, 100vw')} alt={m.alt} width={m.w} height={m.h} loading="lazy" decoding="async" />
          {m.points?.map((p, i) => (
            <span key={i} className="met-num" data-on={on === i || undefined} style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">{from + i}</span>
          ))}
        </div>
        <figcaption>{m.cap}. {m.courtesy ? `Photo courtesy of ${m.courtesy}` : 'Photo: DJ DX / Soul Shades'}</figcaption>
      </figure>
      <ol start={from} className="met-legend">
        {m.points?.map((p, i) => {
          const en = p.entry ? ENTRIES[p.entry] : null;
          const who = p.person ? PEOPLE[p.person] : null;
          return (
            <li key={i} data-on={on === i || undefined} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)}>
              <span className="met-num" aria-hidden="true">{from + i}</span>
              <div>
                <h3>{en?.name ?? who?.name}</h3>
                <p className="met-meta">{en?.meta ?? who?.role}</p>
                <p>
                  {en ? en.note : p.person === 'julie'
                    ? 'Playing from the edge of the reflecting pool, facing the whole room.'
                    : 'Running the music from a white booth between the columns, with the pool between him and the party.'}
                  {p.entry && <Cite ids={CITE[p.entry]} />}
                </p>
                <p className="met-links">
                  {en ? en.links.map(l => <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}</a>) : <a href={who!.href} target="_blank" rel="noopener">{who!.href.replace(/https:\/\/|\/$/g, '')}</a>}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Body() {
  const openBooking = useBookingDialog();
  const book = (e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.focus(); openBooking('duo-dj-violin'); };
  const lead = media('violin-by-the-reflecting-pool');
  const og = shareCard(HERO);

  return (
    <article className="met">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={URL} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Soul Shades" />
        <meta property="og:url" content={URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={og} />
        <meta property="og:image:width" content={String(SHARE_W)} />
        <meta property="og:image:height" content={String(SHARE_H)} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={og} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <MediaGroup slugs={ALL} label="Soul Shades at The Met: photos and video">
        <nav className="sp-crumbs" aria-label="Breadcrumb">
          <a href="/">Soul Shades</a><span aria-hidden="true">/</span>
          <a href="/corporate-event-entertainment-nyc">Corporate Events</a><span aria-hidden="true">/</span>
          <span aria-current="page">Live violin at The Met</span>
        </nav>

        <header className="met-head">
          <h1>Live violin at The Met</h1>
          <div className="met-head-side">
            <p>
              On December 16, 2026, Soul Shades played Baron Capital’s holiday party in the{' '}
              <Entry id="court">Charles Engelhard Court</Entry>: Julie Schatz on violin among the guests, DJ DX at the booth.
            </p>
            <ShareButton page={{ url: URL, text: 'Live violin at The Met’s Engelhard Court: Soul Shades, DJ and live violin' }} />
          </div>
        </header>

        <Hero />

        <div className="met-cols">
          <div className="met-text">
            <section>
              <h2>What did Soul Shades play?</h2>
              <p>
                A DJ set with live violin, the duo’s signature format. DJ DX ran the music from a booth under
                the <Entry id="loggia">Tiffany loggia</Entry> at one end of the court. Julie played electric
                violin on a wireless rig, so she wasn’t tied to a stage: she walked the room and played beside the tables and along the edge of the reflecting pool.
              </p>
              <p>
                The party itself gathered at the other end, under the gilded <Entry id="diana">Diana</Entry> and
                the <Entry id="bank">bank facade</Entry>. The reflecting pool and the sculpture lie in between.
              </p>
            </section>
            <section>
              <h2>Why a walking violin suits a museum</h2>
              <p>
                In a sculpture court the art is the decor, and nobody wants a stage in front of it. A violinist who
                moves needs no platform and blocks no view. The sound arrives close up, a few guests at a time, and the
                mix from the booth holds the room together underneath.
              </p>
              <p>
                The same set-up works for galas, gallery openings, donor evenings and cocktail receptions, anywhere the
                room is already the attraction.
              </p>
            </section>
            <section>
              <h2>Planning live music for a museum event</h2>
              <dl className="met-qa">
                <div>
                  <dt>Can you have live music at an event at The Met?</dt>
                  <dd>This party had both a live violinist and a DJ. The museum decides who can host there and what each room allows, so settle music, sound and load-in times with its events team before you book anyone.</dd>
                </div>
                <div>
                  <dt>What should we ask the venue?</dt>
                  <dd>Where the booth can stand, how close performers may come to the art, what time sound checks can start, how loud the music may be, and when everything has to be out.</dd>
                </div>
                <div>
                  <dt>What does a DJ with live violin cost?</dt>
                  <dd>The duo starts at $3,500. You get a written quote based on your date, hours, location and production, and a certificate of insurance on request.</dd>
                </div>
              </dl>
            </section>
          </div>

          <aside className="met-box" aria-label="At a glance">
            <div className="met-box-film">
              <MediaBox slug="violin-by-the-reflecting-pool" />
            </div>
            <p className="met-box-cap">{lead.cap}</p>
            <dl>
              <div><dt>Event</dt><dd>Baron Capital holiday party</dd></div>
              <div><dt>Date</dt><dd>December 16, 2026</dd></div>
              <div><dt>Room</dt><dd>Charles Engelhard Court, American Wing</dd></div>
              <div><dt>Museum</dt><dd>The Metropolitan Museum of Art<br />1000 Fifth Avenue, New York</dd></div>
              <div><dt>Electric violin</dt><dd><a href={PEOPLE.julie.href} target="_blank" rel="noopener">Julie Schatz</a></dd></div>
              <div><dt>DJ</dt><dd><a href={PEOPLE.djdx.href} target="_blank" rel="noopener">DJ DX</a></dd></div>
              <div><dt>Format</dt><dd><a href="/dj-violin-duo-nyc">DJ set with live violin</a></dd></div>
            </dl>
            <button type="button" className="ss-hero-btn" aria-haspopup="dialog" onClick={book}>Check Your Date</button>
          </aside>
        </div>

        <section className="met-films" id="video" aria-labelledby="met-video">
          <h2 id="met-video">Four clips from the night</h2>
          <div className="met-reel">
            {FILMS.map((s, i) => <MediaTile key={s} slug={s} className="cb-shot" sizes="(min-width: 901px) 280px, 70vw" delay={0.06 * i} />)}
          </div>
        </section>

        <section className="met-pair" aria-labelledby="met-pair">
          <h2 id="met-pair">The court, before and during</h2>
          <div>
            {ROOM.map((s, i) => <MediaTile key={s} slug={s} className="cb-shot" sizes="(min-width: 901px) 580px, 100vw" delay={0.06 * i} />)}
          </div>
        </section>

        <section className="met-guide" id="room" aria-labelledby="met-room">
          <div className="met-guide-in">
            <header>
              <h2 id="met-room">A guide to the room</h2>
              <p>What guests were standing next to while the violin played. Every artwork here is named from the museum’s own records.</p>
            </header>
            <Plate slug="the-booth-framed-by-the-loggia" from={1} />
            <Plate slug="violin-facing-the-court" from={4} flip />
          </div>
        </section>

        <section className="met-stills" aria-labelledby="met-more">
          <h2 id="met-more">More from the evening</h2>
          <div className="met-reel">
            {STILLS.map((s, i) => <MediaTile key={s} slug={s} className="cb-shot" sizes="(min-width: 901px) 280px, 70vw" delay={0.06 * i} />)}
          </div>
          <MediaNotes slugs={ALL} />
        </section>

        <section className="met-review" aria-labelledby="met-review">
          <h2 id="met-review">What a host said after another night</h2>
          {/* From the Hutong host's thank-you email. The client is never named. */}
          <figure className="sp-quote">
            <blockquote><p>“Everyone loved the music and had a great time dancing! … [I] definitely would recommend you to any of my friends looking for a DJ and violin entertainment!”</p></blockquote>
            <figcaption><strong>Event host</strong><span>Private event at Hutong NYC, November 2026</span></figcaption>
          </figure>
        </section>

        <section className="gig-cta sp-cta">
          <div>
            <h2>Have a room like this?</h2>
            <p>Tell us your date, venue and guest count. We’ll confirm availability and send a written quote within 24–48 hours.</p>
          </div>
          <button type="button" className="ss-hero-btn" aria-haspopup="dialog" onClick={book}>Check Your Date</button>
        </section>

        <nav className="sp-related" aria-label="Related">
          <a href="/dj-violin-duo-nyc"><strong>The DJ + live violin duo</strong><span>How the format works, and what it costs</span></a>
          <a href="/events/nautadutilh-620-loft-garden"><strong>NautaDutilh at 620 Loft &amp; Garden</strong><span>Live violin facing St. Patrick’s Cathedral</span></a>
          <a href="https://djdxmusic.com/venues/the-met-engelhard-court" target="_blank" rel="noopener"><strong>The same night from the booth</strong><span>DJ DX’s own account, on djdxmusic.com</span></a>
        </nav>

        <MetRecord sources={SOURCES} />
      </MediaGroup>
    </article>
  );
}

function MediaBox({ slug }: { slug: MediaSlug }) {
  const open = useOpenMedia();
  const m = media(slug);
  return (
    <>
      <button type="button" className="lb-hit" aria-haspopup="dialog" aria-label={`Play with sound: ${m.cap}`} onClick={e => open(slug, e.currentTarget.parentElement?.querySelector<HTMLElement>('[data-tile]'))} />
      <LoopVideo m={m} tile={slug} />
      <span className="shot-badge">Play with sound</span>
    </>
  );
}

export default function MetEngelhardCourtPage() {
  return (
    <PageShell><Body /></PageShell>
  );
}
