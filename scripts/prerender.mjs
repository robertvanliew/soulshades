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
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

/* The files each page needs beyond the first script, so they are asked for at
   once instead of one after another. */
const manifest = JSON.parse(readFileSync(join(dist, '.vite', 'manifest.json'), 'utf8'));
rmSync(join(dist, '.vite'), { recursive: true }); // only needed here, not on the site
const entry = Object.values(manifest).find(c => c.isEntry);
const routes = [...readFileSync(join(root, 'src', 'routes.tsx'), 'utf8').matchAll(/\['([^']+)', page\(\(\) => import\('\.\/([^']+)'\)/g)].map(m => [m[1], `src/${m[2]}.tsx`]);
function codeFor(path) {
  const hit = routes.find(([p]) => p === path || (p.includes(':') && path.startsWith(p.split(':')[0]))) ?? routes.find(([p]) => p === '*');
  if (!manifest[hit[1]]) throw new Error(`no built code for ${path} (${hit[1]})`);
  const files = new Set(), walk = k => { const c = manifest[k]; if (!c || c.isEntry || files.has(c.file)) return; files.add(c.file); (c.imports ?? []).forEach(walk); };
  walk(hit[1]); (entry.imports ?? []).forEach(walk);
  return [`/${entry.file}`, ...[...files].map(f => `/${f}`)];
}

/* On a slow phone the scripts used to share the line with the stylesheet, and
   nothing shows until the styles are in. A plain script waits for the
   stylesheets above it, so this one asks for the code only once the page can
   be seen. */
const codeAfterStyles = path => `<script>(function(d){if(location.hash)d.getElementById("root").removeAttribute("data-saved");${JSON.stringify(codeFor(path))}.forEach(function(u,i){var l=d.createElement("link");l.rel="modulepreload";l.crossOrigin="";l.href=u;d.head.appendChild(l);if(!i){var s=d.createElement("script");s.type="module";s.crossOrigin="";s.src=u;d.head.appendChild(s)}})})(document)</script>`;

/* On a phone, the saved page used to fetch every video cover and the opening
   film before it had its own styles. The app adds them back as it starts, and
   search engines get each video from the page's VideoObject data. A video
   page keeps its first cover: that is what the visitor came for. */
function lighten(body, path) {
  let keep = /^\/(videos\/|get-up)/.test(path) ? 1 : 0;
  return body.replace(/<video\b[^>]*>[\s\S]*?<\/video>/g, v => {
    const cover = keep > 0 && / poster="/.test(v);
    if (cover) keep--;
    return v.replace(/<source\b[^>]*>/g, '').replace(/^<video\b[^>]*>/, tag => {
      const t = tag.replace(/ (?:src|preload|autoplay)="[^"]*"/gi, '');
      return cover ? t : t.replace(/ poster="[^"]*"/, '');
    });
  });
}

function page(rendered, path) {
  let { head, body } = split(rendered);
  // Page-specific tags are marked so the app removes them before adding its
  // own (src/main.tsx); image preload hints are left alone.
  head = head.replace(/<(title|meta|link rel="canonical")/g, '<$1 data-rh="true"').replace(/<title data-rh="true">/, '<title data-rh="true">');
  // Scroll-reveal sections render hidden until JavaScript animates them in.
  // In the static file they are shown, so the text is visible without scripts.
  body = lighten(body, path);
  body = body.replace(/style="opacity:0(?:;transform:[^";]+)?"/g, '');
  return template
    // drop the home page's static tags; this page brings its own
    .replace(/\s*<(?:title|meta|link) data-rh="true"[^>]*>(?:[^<]*<\/title>)?/g, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace(/\s*<script type="module" crossorigin src="[^"]*"><\/script>/, '')
    .replace(/\s*<link rel="modulepreload" crossorigin href="[^"]*">/g, '')
    .replace('<div id="root"></div>', () => `<div id="root" data-saved>${body}</div>\n    ${codeAfterStyles(path)}`);
}

let failed = false;
try {
  const { render, preloadAll, PRERENDER_PATHS } = await vite.ssrLoadModule('/src/entry-server.tsx');
  await preloadAll();
  const targets = [...PRERENDER_PATHS.map(p => [p, p === '/' ? 'index.html' : `${p.slice(1)}.html`]), ['/this-page-does-not-exist', '404.html']];
  for (const [path, file] of targets) {
    const html = page(render(path), path);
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
     event), then straight on to its own page (/photos/ or /videos/). Not for search:
     noindex, and absent from the sitemap, so they can't become thin pages. */
  const { MEDIA, SHARE_H, SHARE_W, creditOf, eventOf, pagePath, shareCard, shareText, shareUrl } = await vite.ssrLoadModule('/src/data/media.ts');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  mkdirSync(join(dist, 'share'), { recursive: true });
  for (const [slug, m] of Object.entries(MEDIA)) {
    const card = `/share/${slug}.jpg`;
    if (!existsSync(join(dist, card))) throw new Error(`${card} is missing: run node scripts/make-share-cards.mjs`);
    const ev = eventOf(m), to = pagePath(slug), title = esc(shareText(slug)), text = esc(`${m.alt}. Credit: ${creditOf(m)}.`), img = shareCard(slug);
    writeFileSync(join(dist, 'share', `${slug}.html`), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${text}"><meta name="robots" content="noindex, follow">
<meta property="og:type" content="website"><meta property="og:site_name" content="Soul Shades"><meta property="og:url" content="${shareUrl(slug)}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${text}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="${SHARE_W}"><meta property="og:image:height" content="${SHARE_H}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="${esc(m.alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${text}"><meta name="twitter:image" content="${img}">
<script>location.replace(${JSON.stringify(to)})</script>
<style>body{margin:0;padding:24px;background:#0a0805;color:#f4f4f5;font:17px/1.6 system-ui,sans-serif}img{max-width:100%;height:auto}a{color:#e2c8aa}</style></head>
<body><h1>${title}</h1><img src="${card}" width="${SHARE_W}" height="${SHARE_H}" alt="${esc(m.alt)}"><p>${text}</p><p>${esc(ev.place)}, ${esc(ev.area)}</p><p><a href="${to}">See it on soulshadesmusic.com</a></p></body></html>
`);
  }
  console.log(`wrote ${Object.keys(MEDIA).length} share pages`);

  /* Video sitemap: each page's videos, read from the VideoObject markup the
     page itself carries, so the sitemap can never list a clip that isn't there. */
  const sm = join(dist, 'sitemap.xml');
  let xml = readFileSync(sm, 'utf8');
  let clips = 0;
  xml = xml.replace(/(<url>\s*<loc>https:\/\/soulshadesmusic\.com([^<]*)<\/loc>[\s\S]*?)(\s*<\/url>)/g, (all, head, path, tail) => {
    const file = join(dist, path === '/' ? 'index.html' : `${path.slice(1)}.html`);
    if (!existsSync(file)) throw new Error(`sitemap lists ${path}, which was not built`);
    if (/<meta name="robots" content="noindex/.test(readFileSync(file, 'utf8'))) throw new Error(`sitemap lists ${path}, which is noindex`);
    const seen = new Set(), vids = [];
    for (const [, json] of readFileSync(file, 'utf8').matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      const walk = n => { if (Array.isArray(n)) return n.forEach(walk); if (!n || typeof n !== 'object') return;
        if (n['@type'] === 'VideoObject' && n.contentUrl && !seen.has(n.contentUrl)) { seen.add(n.contentUrl); vids.push(n); }
        Object.values(n).forEach(walk); };
      walk(JSON.parse(json));
    }
    clips += vids.length;
    const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const sec = d => { const m = /^PT(\d+)S$/.exec(d || ''); return m ? `\n      <video:duration>${m[1]}</video:duration>` : ''; };
    return head + vids.map(v => `
    <video:video>
      <video:thumbnail_loc>${x(v.thumbnailUrl)}</video:thumbnail_loc>
      <video:title>${x(String(v.name).slice(0, 100))}</video:title>
      <video:description>${x(v.description)}</video:description>
      <video:content_loc>${x(v.contentUrl)}</video:content_loc>${sec(v.duration)}
      <video:publication_date>${x(v.uploadDate)}</video:publication_date>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>`).join('') + tail;
  });
  xml = xml.replace('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"', '$&\n        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"');
  if (!xml.includes('xmlns:video')) throw new Error('sitemap: no video namespace');
  // Every photo page that's open to Google must be in the sitemap.
  const { PHOTOS, photoIndexed, photoPath } = await vite.ssrLoadModule('/src/data/media.ts');
  const unlisted = PHOTOS.filter(p => photoIndexed(p) && !xml.includes(`<loc>https://soulshadesmusic.com${photoPath(p)}</loc>`));
  if (unlisted.length) throw new Error(`sitemap is missing photo pages: ${unlisted.join(', ')}`);
  writeFileSync(sm, xml);
  console.log(`sitemap: ${clips} video entries, ${PHOTOS.filter(photoIndexed).length} photo pages`);
} catch (err) {
  failed = true;
  console.error('\nprerender failed:', err?.stack || err);
} finally {
  await vite.close();
}
process.exit(failed ? 1 : 0);
