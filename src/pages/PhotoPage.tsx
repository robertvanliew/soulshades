import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import PageShell from '../components/PageShell';
import { useBookingDialog } from '../components/BookingDialog';
import { MediaGroup, useOpenMedia } from '../components/MediaViewer';
import ShareButton from '../components/ShareButton';
import NotFound from './NotFound';
import { responsive, small } from '../lib/img';
import { copyrightLine, LICENSE_PATH, SITE } from '../lib/rights';
import {
  creditOf, ENTRIES, eventOf, holderOf, media, mediaSchema, PEOPLE, PHOTOS, photoIndexed, photoPath,
  shareCard, SHARE_H, SHARE_W, yearOf, type MediaSlug,
} from '../data/media';

/* /photos/<photo>: one photo per page. The photo first and whole, then its
   own story, what is in it, who is playing and its record, so the page says
   something no other page on the web does. Google Images can send people
   here rather than to a gallery, and shared photo links land here. Every
   word comes from src/data/media.ts, so a page can't say more than is
   confirmed. A photo whose story is short stays out of Google (noindex) until
   it says more: see photoIndexed. */

const isPhoto = (s: string): s is MediaSlug => (PHOTOS as string[]).includes(s);

function Photo({ slug }: { slug: MediaSlug }) {
  const openBooking = useBookingDialog();
  const open = useOpenMedia();
  const m = media(slug);
  const ev = eventOf(m);
  const url = `${SITE}${photoPath(slug)}`;
  const title = m.title ?? m.cap;
  const pageTitle = `${title} | Soul Shades`;
  const description = `${m.alt}. Photo, ${ev.date}.`;
  const indexed = photoIndexed(slug);
  const wide = m.w > m.h;
  const entries = [...new Set([...(m.points ?? []).flatMap(p => (p.entry ? [p.entry] : [])), ...ev.entries])].map(id => ENTRIES[id]);
  const sameNight = PHOTOS.filter(s => s !== slug && media(s).event === m.event);
  const others = PHOTOS.filter(s => s !== slug && media(s).event !== m.event);
  const more = [...sameNight, ...others].slice(0, 4);

  const image = mediaSchema(slug, url)!;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': `${url}#webpage`, url, name: pageTitle, description, inLanguage: 'en-US',
        isPartOf: { '@id': `${SITE}/#website` }, primaryImageOfPage: { '@id': image['@id'] }, breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      { ...image, representativeOfPage: true, thumbnailUrl: `${SITE}${small(m.src)}` },
      {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Soul Shades', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Photos and video', item: `${SITE}/performances` },
          { '@type': 'ListItem', position: 3, name: m.cap, item: url },
        ],
      },
    ],
  };

  return (
    <article className={wide ? 'clip pho pho--wide' : 'clip pho'}>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta name="robots" content={indexed ? 'index, follow, max-image-preview:large' : 'noindex, follow'} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Soul Shades" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={shareCard(slug)} />
        <meta property="og:image:width" content={String(SHARE_W)} />
        <meta property="og:image:height" content={String(SHARE_H)} />
        <meta property="og:image:alt" content={m.alt} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={shareCard(slug)} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <nav className="sp-crumbs" aria-label="Breadcrumb">
        <a href="/">Soul Shades</a><span aria-hidden="true">/</span>
        <a href="/performances">Photos and video</a><span aria-hidden="true">/</span>
        <span aria-current="page">{m.cap}</span>
      </nav>

      <div className="clip-main">
        <figure className="clip-film pho-pic">
          <img data-tile={slug} {...responsive(m.src, wide ? '(min-width: 1240px) 1200px, 100vw' : '(min-width: 901px) 460px, 100vw')} alt={m.alt} width={m.w} height={m.h} fetchPriority="high" decoding="async" />
          <button type="button" className="lb-hit" aria-haspopup="dialog" aria-label={`View full screen: ${m.cap}`} onClick={e => open(slug, e.currentTarget.parentElement?.querySelector<HTMLElement>('[data-tile]'))} />
          <figcaption>
            <button type="button" onClick={e => open(slug, e.currentTarget.closest('figure')?.querySelector<HTMLElement>('[data-tile]'))}>
              {m.points?.length ? 'Full screen, with what’s in the picture marked' : 'View full screen'}
            </button>
          </figcaption>
        </figure>

        <div className="clip-text">
          <div className="pho-a">
          <p className="clip-when">{ev.date} · {ev.place}</p>
          <h1>{title}</h1>
          {m.story.map(p => <p key={p} className="clip-story">{p}</p>)}

          {m.people && (
            <ul className="mv-people clip-people">
              {m.people.map(id => {
                const p = PEOPLE[id];
                return (
                  <li key={id}>
                    <a href={p.href} target="_blank" rel="noopener">
                      <img src={p.img} alt="" width={44} height={44} loading="lazy" />
                      <span><strong>{p.name}</strong>{p.role}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
          </div>

          {entries.length > 0 && (
            <section className="pho-in" aria-labelledby="pho-in">
              <h2 id="pho-in">In the picture</h2>
              <ul>
                {entries.map(en => (
                  <li key={en.id}>
                    <strong>{en.name}</strong>
                    <span>{en.meta}</span>
                    <p>{en.note}</p>
                    {en.links.length > 0 && <p className="pho-links">{en.links.map(l => <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}</a>)}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="pho-rec">
          <dl className="clip-facts">
            <div><dt>Event</dt><dd>{ev.name}</dd></div>
            <div><dt>Date</dt><dd><time dateTime={ev.iso}>{ev.date}</time></dd></div>
            <div><dt>Place</dt><dd>{ev.place}<br />{ev.area}</dd></div>
            <div><dt>Credit</dt><dd>{creditOf(m)}</dd></div>
            <div><dt>Rights</dt><dd>{m.courtesy ? 'Shown with permission. Not ours to license.' : <>{copyrightLine(holderOf(m), yearOf(m))} <a href={`${LICENSE_PATH}?photo=${slug}#request`}>Request a license</a></>}</dd></div>
            <div><dt>Size</dt><dd>{m.w} × {m.h} pixels</dd></div>
          </dl>

          <div className="clip-cta">
            <button type="button" className="ss-hero-btn" aria-haspopup="dialog" onClick={e => { e.currentTarget.focus(); openBooking('duo-dj-violin'); }}>Check Your Date</button>
            <a href={ev.href} {...(ev.external ? { target: '_blank', rel: 'noopener' } : {})}>{ev.hrefLabel} <span aria-hidden="true">{ev.external ? '↗' : '→'}</span></a>
            <ShareButton page={{ url, text: title }} />
          </div>
          </div>
        </div>
      </div>

      <section className="clip-more" aria-labelledby="clip-more">
        <h2 id="clip-more">{sameNight.length >= 4 ? 'More from the night' : 'More photos'}</h2>
        <ul>
          {more.map(s => {
            const c = media(s);
            return (
              <li key={s}>
                <a href={photoPath(s)}>
                  <img src={small(c.src)} alt="" width={c.w} height={c.h} loading="lazy" decoding="async" />
                  <strong>{c.cap}</strong>
                  <span>{eventOf(c).place.split(',')[0]}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <p><a href="/performances">Every photo and clip, on one page →</a></p>
      </section>
    </article>
  );
}

export default function PhotoPage() {
  const { slug = '' } = useParams();
  if (!isPhoto(slug)) return <NotFound />;
  return (
    <PageShell>
      <MediaGroup slugs={[slug, ...PHOTOS.filter(s => s !== slug && media(s).event === media(slug).event)]} label="Soul Shades photos">
        <Photo slug={slug} />
      </MediaGroup>
    </PageShell>
  );
}
