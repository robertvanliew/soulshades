import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { MailLink } from '../components/BookingDialog';
import PageShell from '../components/PageShell';
import { small } from '../lib/img';
import { LICENSE_URL, SITE } from '../lib/rights';
import { creditOf, eventOf, MEDIA, type Media } from '../data/media';

/* The page every photo's licence link points to: from the viewer, from the
   structured data and from the files themselves. Arriving from the viewer
   (?photo=…) shows the picture and fills in the email. */

const TITLE = 'Photo and Video Licensing | Soul Shades';
const DESCRIPTION = 'Who owns the event photos and videos on soulshadesmusic.com, how to credit them, what you can use freely, and how to request a license.';

export default function MediaLicensePage() {
  const [pick, setPick] = useState<{ slug: string; m: Media } | null>(null);
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('photo') ?? '';
    if (!Object.hasOwn(MEDIA, slug)) return;
    const id = requestAnimationFrame(() => {
      setPick({ slug, m: MEDIA[slug as keyof typeof MEDIA] });
      document.getElementById('request')?.scrollIntoView();
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const body = [
    pick ? `I'd like to use: ${pick.m.cap} (${SITE}${pick.m.src})` : 'I\'d like to use (page link): ',
    'Where it will appear: ', 'Dates: ', 'My name and organization: ',
  ].join('\n');

  return (
    <PageShell>
      <article className="ml">
        <Helmet>
          <title>{TITLE}</title>
          <meta name="description" content={DESCRIPTION} />
          <link rel="canonical" href={LICENSE_URL} />
          <meta name="robots" content="index, follow, max-image-preview:large" />
          <meta property="og:title" content={TITLE} />
          <meta property="og:description" content={DESCRIPTION} />
          <meta property="og:url" content={LICENSE_URL} />
          <meta property="og:type" content="website" />
          <meta property="og:image" content={`${SITE}/og-image.jpg`} />
          <meta property="og:image:width" content="1200" />
          <meta property="og:image:height" content="630" />
          <script type="application/ld+json">{JSON.stringify({
            '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${LICENSE_URL}#webpage`, url: LICENSE_URL, name: TITLE, description: DESCRIPTION,
            isPartOf: { '@id': `${SITE}/#website` }, publisher: { '@id': `${SITE}/#soulshades` },
          })}</script>
        </Helmet>

        <h1>Photo and video licensing</h1>
        <p className="ml-lead">The event photos and videos on this site were shot at our own shows. They are © DJ DX, all rights reserved, unless the picture says otherwise.</p>

        <section>
          <h2>What you can do without asking</h2>
          <ul>
            <li>Link to any page or photo here, or share the link.</li>
            <li>Search engines and AI assistants may index the pictures, show previews, and cite them with a link to the page they came from.</li>
          </ul>
        </section>

        <section>
          <h2>What needs a license</h2>
          <p>Reposting, cropping or editing a picture, and any use in ads, print, marketing, or another website or social account. That includes marketing by venues and vendors who worked the same event.</p>
          <p>Writing about Soul Shades? Request the press photos in the <a href="/epk#photos">press kit</a>.</p>
        </section>

        <section>
          <h2>How to credit</h2>
          <p><strong>Photo: DJ DX / Soul Shades</strong> or <strong>Video: DJ DX / Soul Shades</strong>, linked to soulshadesmusic.com where links are possible. The credit and this page’s address are also stored inside each event photo file.</p>
          <p>Portraits by <strong>Morgan Kropilak</strong> and <strong>Llance Swanston</strong> are licensed through us as well. Credit the photographer by name, for example <strong>Photo: Morgan Kropilak</strong>.</p>
          <p>Artworks, venues and company names that appear in a picture belong to their owners. A license from us covers the photograph, not the artwork or the people in it.</p>
        </section>

        <section id="request">
          <h2>Request a license</h2>
          {pick && (
            <div className="ml-pick">
              <img src={small(pick.m.poster ?? pick.m.src)} alt={pick.m.alt} width={84} height={108} />
              <p><strong>{pick.m.cap}</strong><br />{eventOf(pick.m).place}, {eventOf(pick.m).date}<br />{creditOf(pick.m)}</p>
            </div>
          )}
          <p>Tell us which picture you want, where it will appear and for how long. We reply within 24–48 hours.</p>
          <MailLink className="ss-hero-btn" topic="license" message={body}>Start the request</MailLink>
          <p>Or write to <MailLink topic="license" message={body} />.</p>
        </section>
      </article>
    </PageShell>
  );
}
