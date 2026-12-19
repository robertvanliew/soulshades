/* Runs after `vite build`. Writes real HTML for every page into dist/.

   Why: the site is a React app, so the built index.html is an empty shell
   that fills in once JavaScript runs. Google runs JavaScript; most AI search
   crawlers (ChatGPT, Perplexity, Claude) and every link-preview service do
   not, so to them the site was blank. This renders each page to a string at
   build time (no browser needed) and saves it as a static file:

     /            -> dist/index.html
     /privacy     -> dist/privacy.html      (Vercel cleanUrls serves it at /privacy)
     any other    -> dist/404.html          (served with a real 404 status)

   The browser still loads the same app on top and takes over the page, so
   nothing changes for visitors. If any page fails to render, the build fails
   rather than shipping a site with missing pages. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
// Stamp the commit being built (Vercel sets VERCEL_GIT_COMMIT_SHA) so the
// IndexNow workflow can tell when this version is the one serving the site.
const BUILD = process.env.VERCEL_GIT_COMMIT_SHA || 'local';
const template = readFileSync(join(dist, 'index.html'), 'utf8')
  .replace('</head>', `    <meta name="soulshades-build" content="${BUILD}" />
  </head>`);

const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });

/** React puts <title>, <meta> and <link> ahead of the page markup; split them off for <head>. */
function split(rendered) {
  const at = rendered.search(/<(?!title|meta|link)[a-z]/i);
  return { head: rendered.slice(0, at), body: rendered.slice(at) };
}

function page(rendered) {
  let { head, body } = split(rendered);
  // Page-specific tags are marked so the app removes them before adding its
  // own (src/main.tsx); image preload hints are left alone.
  head = head.replace(/<(title|meta|link rel="canonical")/g, '<$1 data-rh="true"').replace(/<title data-rh="true">/, '<title data-rh="true">');
  // Scroll-reveal sections render hidden until JavaScript animates them in.
  // In the static file they are shown, so the text is visible without scripts.
  body = body.replace(/style="opacity:0(?:;transform:[^";]+)?"/g, '');
  return template
    // drop the home page's static tags; this page brings its own
    .replace(/\s*<(?:title|meta|link) data-rh="true"[^>]*>(?:[^<]*<\/title>)?/g, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

let failed = false;
try {
  const { render, PRERENDER_PATHS } = await vite.ssrLoadModule('/src/entry-server.tsx');
  const targets = [...PRERENDER_PATHS.map(p => [p, p === '/' ? 'index.html' : `${p.slice(1)}.html`]), ['/this-page-does-not-exist', '404.html']];
  for (const [path, file] of targets) {
    const html = page(render(path));
    const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const titles = (html.match(/<title/g) || []).length;
    if (titles !== 1 || !html.includes('<h1') || text.length < 300) {
      throw new Error(`${path}: unexpected output (titles=${titles}, text=${text.length} chars)`);
    }
    mkdirSync(dirname(join(dist, file)), { recursive: true });
    writeFileSync(join(dist, file), html);
    console.log(`prerendered ${path.padEnd(28)} -> dist/${file.padEnd(16)} ${(html.length / 1024).toFixed(0)} KB, ${text.split(' ').length} words`);
  }

  /* /share/<photo>: what a link preview reads (that photo, its caption and
     event), then straight on to the photo on /performances. Not for search:
     noindex, and absent from the sitemap, so they can't become thin pages. */
  const { MEDIA, creditOf, eventOf, shareCard, shareText, shareUrl } = await vite.ssrLoadModule('/src/data/media.ts');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  mkdirSync(join(dist, 'share'), { recursive: true });
  for (const [slug, m] of Object.entries(MEDIA)) {
    const card = `/share/${slug}.jpg`;
    if (!existsSync(join(dist, card))) throw new Error(`${card} is missing: run node scripts/make-share-cards.mjs`);
    const ev = eventOf(m), to = `/performances#photo=${slug}`, title = esc(shareText(slug)), text = esc(`${m.alt}. Credit: ${creditOf(m)}.`), img = shareCard(slug);
    writeFileSync(join(dist, 'share', `${slug}.html`), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${text}"><meta name="robots" content="noindex, follow">
<meta property="og:type" content="website"><meta property="og:site_name" content="Soul Shades"><meta property="og:url" content="${shareUrl(slug)}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${text}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(m.alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${text}"><meta name="twitter:image" content="${img}">
<script>location.replace(${JSON.stringify(to)})</script>
<style>body{margin:0;padding:24px;background:#0a0805;color:#f4f4f5;font:17px/1.6 system-ui,sans-serif}img{max-width:100%;height:auto}a{color:#e2c8aa}</style></head>
<body><h1>${title}</h1><img src="${card}" width="1200" height="630" alt="${esc(m.alt)}"><p>${text}</p><p>${esc(ev.place)}, ${esc(ev.area)}</p><p><a href="${to}">See it on soulshadesmusic.com</a></p></body></html>
`);
  }
  console.log(`wrote ${Object.keys(MEDIA).length} share pages`);
} catch (err) {
  failed = true;
  console.error('\nprerender failed:', err?.stack || err);
} finally {
  await vite.close();
}
process.exit(failed ? 1 : 0);
