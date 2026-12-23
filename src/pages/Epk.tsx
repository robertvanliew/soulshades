import { Helmet } from 'react-helmet-async';
import PageShell from '../components/PageShell';
import { MailLink, useBookingDialog } from '../components/BookingDialog';
import { responsive } from '../lib/img';
import { photographerRights } from '../lib/rights';
import { DownloadIcon, ExternalIcon } from '../components/icons';

/* The printable press kit. Source: brand/epk/epk.html, printed to this path;
   the preview is page 1 of the same render. Update KIT when it is rebuilt. */
const KIT = {
  href: '/press/soul-shades-press-kit.pdf',
  file: 'Soul-Shades-Press-Kit.pdf',
  cover: '/press/soul-shades-press-kit-cover.webp',
  pages: 5,
  size: '3.6 MB',
  updated: 'December 19, 2026',
};

/* /epk: the electronic press kit. One page a planner, venue or journalist can
   take everything from: bios to quote, fast facts, photos to
   request, logos to download, recent events, client quotes, where to listen, and who to email.

   Facts only. Everything here is already stated on the site (About,
   src/data/roster.ts, the event write-ups, public/llms.txt). Keep them in
   step. Not here yet, because nothing confirms them: a tech rider or stage
   plot, photographer credits, print-resolution files, press coverage. */

const SITE = 'https://soulshadesmusic.com';
const PATH = '/epk';
const TITLE = 'Soul Shades Press Kit (EPK) | Bios, Photos, Logos';
const DESCRIPTION = 'Press kit for Soul Shades, the New York DJ + live violin duo of DJ DX and Julie Schatz: short and long bios, fast facts, press photos, logos and booking contacts.';

const SHORT_BIO =
  'Soul Shades is a New York–based music duo of DJ DX and vocalist and multi-instrumentalist Julie Schatz. ' +
  'Formed in 2024, they blend Deep House, Afro House, Jazz, R&B and Hip-Hop, playing DJ sets with live violin, ' +
  'vocals and keys over the mix. With 14 releases, more than 10 million views across TikTok and Instagram and a ' +
  'blend featured by Ninja Tune, they play clubs, corporate events, weddings and private parties in New York and worldwide.';

/** Fills in the request form, so the sender only adds the details. */
const photoRequest = (caption: string) => `I’d like to use this photo: ${caption}\n\nWhere it will appear: \nDates: \nOrganization: `;

const PHOTOS: { src: string; alt: string; caption: string; position?: string; credit?: string }[] = [
  { src: '/soul-shades-dj-dx-julie-schatz-lakeside.jpg', alt: 'Julie Schatz in a white dress, veil and cream jacket beside DJ DX in a black suit with a red rose, both looking across a lake in autumn', caption: 'Soul Shades, DJ DX and Julie Schatz', position: '50% 21%', credit: 'Morgan Kropilak' },
  { src: '/glasshouse-dj-dx-contentsquare-nyc.jpg', alt: 'DJ DX in headphones mixing on a turntable at The Glasshouse, New York, with the Hudson at dusk behind him, Contentsquare CX Circle NYC 2026', caption: 'DJ DX at The Glasshouse, NYC' },
  { src: '/nautadutilh-violin-skyline-nyc.jpg', alt: 'Julie Schatz smiling as she plays violin beside the keyboard and DJ booth on the 620 Loft & Garden rooftop, with St. Patrick’s Cathedral spires behind', caption: 'Julie Schatz, live violin, Rockefeller Center' },
  { src: '/soul-shades-live-violin-and-dj-set.jpg', alt: 'Julie Schatz playing violin behind a keyboard while DJ DX, in headphones, works the decks beside her in a white brick event room', caption: 'Soul Shades performing', position: '58% 50%', credit: 'Llance Swanston' },
  { src: '/nautadutilh-dj-dx-620-loft-garden-nyc.jpg', alt: 'DJ DX in sunglasses and headphones beside his booth and keyboard on the 620 Loft & Garden rooftop, St. Patrick’s Cathedral behind', caption: 'DJ DX at 620 Loft & Garden' },
  { src: '/soul-shades-dj-booth-with-live-violin.jpg', alt: 'DJ DX in headphones at a white DJ booth with Julie Schatz playing violin beside him, in front of tall mirrored windows and chandeliers', caption: 'Soul Shades at the booth', position: '55% 50%', credit: 'Llance Swanston' },
];

const LOGOS: { file: string; label: string; light?: boolean }[] = [
  { file: 'soul-shades-logo-horizontal-for-dark-backgrounds.png', label: 'Horizontal, for dark backgrounds' },
  { file: 'soul-shades-logo-horizontal-for-light-backgrounds.png', label: 'Horizontal, for light backgrounds', light: true },
  { file: 'soul-shades-logo-stacked-for-dark-backgrounds.png', label: 'Stacked, for dark backgrounds' },
  { file: 'soul-shades-logo-stacked-for-light-backgrounds.png', label: 'Stacked, for light backgrounds', light: true },
  { file: 'soul-shades-logo-horizontal-all-white.png', label: 'One colour, white' },
  { file: 'soul-shades-logo-horizontal-all-black.png', label: 'One colour, black', light: true },
];

const LISTEN: [string, string][] = [
  ['Spotify', 'https://open.spotify.com/artist/2GES5fSFNcx25lv9RFcQjP'],
  ['Apple Music', 'https://music.apple.com/us/artist/soul-shades/1783698611'],
  ['YouTube', 'https://www.youtube.com/@soulshadesmusic'],
  ['TikTok', 'https://www.tiktok.com/@soulshadesmusic'],
  ['Instagram', 'https://www.instagram.com/soulshadesmusic/'],
  ['SoundCloud', 'https://soundcloud.com/soulshadesmusic'],
  ['Bandcamp', 'https://soulshadesmusic.bandcamp.com/'],
];

function Body() {
  const openBooking = useBookingDialog();
  const book = (e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.focus(); openBooking('duo-dj-violin'); };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${SITE}${PATH}#webpage`,
        url: `${SITE}${PATH}`,
        name: TITLE,
        description: DESCRIPTION,
        isPartOf: { '@id': `${SITE}/#website` },
        about: { '@id': `${SITE}/#soulshades` },
        mainEntity: { '@id': `${SITE}/#soulshades` },
        primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/soul-shades-dj-dx-julie-schatz-press-kit.jpg`, contentUrl: `${SITE}/soul-shades-dj-dx-julie-schatz-press-kit.jpg`, ...photographerRights('Morgan Kropilak') },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Soul Shades', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Press Kit', item: `${SITE}${PATH}` },
        ],
      },
    ],
  };

  return (
    <article className="sp epk">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={`${SITE}${PATH}`} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta property="og:type" content="profile" />
        <meta property="og:site_name" content="Soul Shades" />
        <meta property="og:url" content={`${SITE}${PATH}`} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={`${SITE}/og-image.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={`${SITE}/og-image.jpg`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <nav className="sp-crumbs" aria-label="Breadcrumb">
        <a href="/">Soul Shades</a><span aria-hidden="true">/</span><span aria-current="page">Press Kit</span>
      </nav>

      <header className="sp-hero">
        <div className="sp-hero-text">
          <p className="ss-section-label">Electronic Press Kit</p>
          <h1 className="sp-h1">Soul Shades <span>Press Kit</span></h1>
          <p className="sp-lead">
            Bios, fast facts, photos and logos for press, promoters, venues and event planners. The bios, facts and logos
            are free to use when writing about or promoting Soul Shades. Photos are available on request.
          </p>
          <div className="sp-actions">
            <a href={KIT.href} download={KIT.file} className="ss-hero-btn"><DownloadIcon /> Download press kit</a>
            <a href="#photos" className="ss-hero-btn ss-hero-btn--ghost">Photos &amp; logos</a>
          </div>
        </div>
        <figure className="epk-hero-figure">
          <div className="sp-hero-photo">
            <img {...responsive('/soul-shades-dj-dx-julie-schatz-press-kit.jpg', '(min-width: 901px) 520px, 100vw')} alt="DJ DX in a black tuxedo with a red rose and Julie Schatz in a white dress and veil, the New York duo Soul Shades, laughing together" style={{ objectPosition: '50% 6%' }} fetchPriority="high" />
          </div>
          <figcaption>Photo: Morgan Kropilak</figcaption>
        </figure>
      </header>

      <dl className="sp-facts">
        <div><dt>Members</dt><dd>DJ DX and Julie Schatz</dd></div>
        <div><dt>Formed</dt><dd>2024, New York City</dd></div>
        <div><dt>Sound</dt><dd>Deep House, Afro House, Jazz, R&amp;B, Hip-Hop</dd></div>
        <div><dt>Live show</dt><dd>DJ set with live violin, vocals and keys</dd></div>
      </dl>

      <section className="sp-block" aria-labelledby="epk-short">
        <div className="epk-bio-head">
          <h2 id="epk-short" className="sp-h2">Short bio</h2>
          <span className="epk-count">About 75 words</span>
        </div>
        <blockquote className="epk-copy"><p>{SHORT_BIO}</p></blockquote>
      </section>

      <section className="sp-block" aria-labelledby="epk-long">
        <div className="epk-bio-head">
          <h2 id="epk-long" className="sp-h2">Long bio</h2>
          <span className="epk-count">About 250 words</span>
        </div>
        <div className="epk-copy epk-copy--long">
          <p>
            Soul Shades is a New York–based duo of DJ DX and Julie Schatz. DJ DX is a DJ, turntablist, producer
            and rapper with more than 25 years behind the decks. Julie Schatz is a vocalist, violinist, pianist and
            producer. Together since 2024, they make music that moves between Deep House, Afro House, Jazz, R&amp;B,
            Hip-Hop and Reggaeton, and they perform it the same way: DJ DX mixes while Julie plays violin and keys
            and sings over the set, live.
          </p>
          <p>
            Both came up crate-digging in New York, DJ DX in the vinyl racks and Julie through the CD stacks, and
            the catalogue reflects it. Originals including <cite>“Beyond Your Mind,”</cite>{' '}
            <cite>“Wait For Me,”</cite> <cite>“Kiss Of Life”</cite> and <cite>“Buzz In London”</cite> sit beside
            blends of songs that rarely share a playlist. Their pairing of <cite>“I Only Smoke When I Drink”</cite>{' '}
            with <cite>“Englishman in New York”</cite> was featured by the label Ninja Tune.
          </p>
          <p>
            The duo has 14 releases and more than 10 million views across TikTok and Instagram. Their new release,{' '}
            <cite>“Get Up,”</cite> came out on December 18, 2026.
          </p>
          <p>
            On stage, Soul Shades plays clubs, weddings, private parties and corporate events across New York, New
            Jersey and Connecticut, and further afield by arrangement. Recent dates include Baron Capital’s holiday party in the
            Charles Engelhard Court at The Met in December 2026, Contentsquare’s CX Circle
            NYC at The Glasshouse in October 2026, a reception for more than 1,000 guests, and a rooftop reception
            for the law firm NautaDutilh at 620 Loft &amp; Garden in Rockefeller Center. One act covers the
            night, from cocktail hour to the last dance.
          </p>
        </div>
      </section>

      <section className="sp-block" aria-labelledby="epk-highlights">
        <h2 id="epk-highlights" className="sp-h2">Highlights</h2>
        <ul className="epk-stats">
          <li><strong>10M+</strong><span>Views across TikTok and Instagram</span></li>
          <li><strong>14</strong><span>Releases</span></li>
          <li><strong>Ninja Tune</strong><span>Featured blend</span></li>
          <li><strong>1,000+</strong><span>Guests at Contentsquare CX Circle NYC</span></li>
        </ul>
      </section>

      <section className="sp-block epk-kit" id="press-kit" aria-labelledby="epk-kit">
        <a className="epk-kit-doc" href={KIT.href} target="_blank" rel="noopener" aria-label="Open the press kit PDF in a new tab">
          <img src={KIT.cover} alt="Cover of the Soul Shades press kit: the Get Up painting with the single’s title in gold" width={612} height={792} loading="lazy" decoding="async" />
        </a>
        <div className="epk-kit-text">
          <h2 id="epk-kit" className="sp-h2">The press kit, in one file</h2>
          <p>
            Everything on this page as a five-page PDF in the colours of the new single: bios, highlights, recent
            events, client quotes and contacts. Every link inside it opens.
          </p>
          <dl className="epk-kit-meta">
            <div><dt>Format</dt><dd>PDF</dd></div>
            <div><dt>Pages</dt><dd>{KIT.pages}</dd></div>
            <div><dt>Size</dt><dd>{KIT.size}</dd></div>
            <div><dt>Updated</dt><dd>{KIT.updated}</dd></div>
          </dl>
          <div className="sp-actions">
            <a href={KIT.href} download={KIT.file} className="ss-hero-btn"><DownloadIcon /> Download PDF</a>
            <a href={KIT.href} target="_blank" rel="noopener" className="ss-hero-btn ss-hero-btn--ghost">Open in a new tab <ExternalIcon /></a>
          </div>
        </div>
      </section>

      <section className="sp-block" id="photos" aria-labelledby="epk-photos">
        <h2 id="epk-photos" className="sp-h2">Press photos</h2>
        <p className="sp-note epk-note">Choose a photo and tell us where it will appear. We reply within 24–48 hours.</p>
        <ul className="epk-photos">
          {PHOTOS.map(p => (
            <li key={p.src}>
              <figure>
                <img {...responsive(p.src, p.credit === 'Llance Swanston' ? '(min-width: 901px) 1380px, 300vw' : '(min-width: 901px) 420px, (min-width: 521px) 50vw, 100vw')} alt={p.alt} style={{ objectPosition: p.position }} loading="lazy" decoding="async" />
                <figcaption>
                  <span>{p.caption}{p.credit && <>. Photo: {p.credit}</>}</span>
                  <MailLink topic="license" message={photoRequest(p.caption)} aria-label={`Request this photo: ${p.caption}`}>Request this photo</MailLink>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section className="sp-block" aria-labelledby="epk-logos">
        <h2 id="epk-logos" className="sp-h2">Logos</h2>
        <p className="sp-note epk-note">Transparent PNG, 1200 pixels wide. Please don’t recolour, stretch or add effects.</p>
        <ul className="epk-logos">
          {LOGOS.map(l => (
            <li key={l.file}>
              <div className={`epk-logo-tile${l.light ? ' epk-logo-tile--light' : ''}`}>
                <img src={`/press/${l.file}`} alt={`Soul Shades logo, ${l.label.toLowerCase()}`} loading="lazy" decoding="async" />
              </div>
              <div className="epk-logo-meta">
                <span>{l.label}</span>
                <a href={`/press/${l.file}`} download={l.file} aria-label={`Download logo: ${l.label}`}>Download</a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="sp-block" aria-labelledby="epk-events">
        <h2 id="epk-events" className="sp-h2">Recent events</h2>
        <ul className="epk-list">
          <li>
            <a href="/events/live-violin-the-met-engelhard-court"><strong>Baron Capital holiday party</strong></a>
            <span>The Met, Charles Engelhard Court · December 16, 2026 · DJ set with live violin</span>
          </li>
          <li>
            <a href="https://djdxmusic.com/venues/hutong-nyc" target="_blank" rel="noopener"><strong>Private event</strong> <span aria-hidden="true">↗</span></a>
            <span>Hutong NYC, Bloomberg Tower · November 21, 2026 · DJ set with live violin</span>
          </li>
          <li>
            <a href="/events/contentsquare-cx-circle-nyc"><strong>Contentsquare CX Circle NYC</strong></a>
            <span>The Glasshouse, Hell’s Kitchen · October 13, 2026 · 1,000+ guests</span>
          </li>
          <li>
            <a href="/events/nautadutilh-620-loft-garden"><strong>NautaDutilh reception</strong></a>
            <span>620 Loft &amp; Garden, Rockefeller Center · June 2, 2026 · 175 guests</span>
          </li>
        </ul>
        <div className="sp-quotes">
          <figure className="sp-quote">
            <blockquote><p>“Everyone loved the music and had a great time dancing! … [I] definitely would recommend you to any of my friends looking for a DJ and violin entertainment!”</p></blockquote>
            <figcaption><strong>Event host</strong><span>Private event at Hutong NYC</span></figcaption>
          </figure>
          <figure className="sp-quote">
            <blockquote><p>“The music was just perfect and the vibe was great. I love the uniqueness of keyboard and violin together with DJing — I don’t think there are a lot of DJs who come with this built into the duo.”</p></blockquote>
            <figcaption><strong>Sue Krebs</strong><span>NautaDutilh New York P.C.</span></figcaption>
          </figure>
          <figure className="sp-quote">
            <blockquote><p>“Your performance set the tone for our event, and the addition of the violin amplified our guests’ experience and made the evening memorable.”</p></blockquote>
            <figcaption><strong>Anna Naraine</strong><span>NautaDutilh New York P.C.</span></figcaption>
          </figure>
        </div>
      </section>

      <section className="sp-block" aria-labelledby="epk-listen">
        <h2 id="epk-listen" className="sp-h2">Listen and watch</h2>
        <ul className="epk-links">
          {LISTEN.map(([name, href]) => (
            <li key={name}><a href={href} target="_blank" rel="noopener noreferrer">{name} <span aria-hidden="true">↗</span></a></li>
          ))}
        </ul>
        <p className="sp-note">
          Live performance videos are on the <a href="/#videos" className="gig-cta-link">home page</a>, and the new
          release has its own page: <a href="/get-up" className="gig-cta-link">Get Up</a>.
        </p>
      </section>

      <section className="sp-block" aria-labelledby="epk-members">
        <h2 id="epk-members" className="sp-h2">The members</h2>
        <ul className="epk-list">
          <li>
            <a href="https://djdxmusic.com/" target="_blank" rel="noopener"><strong>DJ DX</strong> <span aria-hidden="true">↗</span></a>
            <span>DJ, turntablist, producer and rapper. 25+ years behind the decks. djdxmusic.com</span>
          </li>
          <li>
            <a href="https://julieschatzmusic.com/" target="_blank" rel="noopener"><strong>Julie Schatz</strong> <span aria-hidden="true">↗</span></a>
            <span>Vocalist, violinist, pianist and producer. julieschatzmusic.com</span>
          </li>
        </ul>
      </section>

      <section className="gig-cta sp-cta">
        <div>
          <h2>Contact</h2>
          <p>
            Bookings: <MailLink className="gig-cta-link" /><br />
            Press and everything else: <MailLink to="hello@soulshadesmusic.com" topic="press" className="gig-cta-link" />
          </p>
        </div>
        <button type="button" className="ss-hero-btn" aria-haspopup="dialog" onClick={book}>Booking inquiry</button>
      </section>
    </article>
  );
}

export default function EpkPage() {
  return (
    <PageShell><Body /></PageShell>
  );
}
