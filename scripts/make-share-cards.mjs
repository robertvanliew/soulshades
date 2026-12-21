/* The preview picture for each shared photo or clip, as Facebook, LinkedIn,
   WhatsApp, iMessage and X show it: the whole photo, never cropped, on a
   SHARE_W x SHARE_H frame (1.91:1), with a soft blurred copy of the same photo
   filling the sides. Larger than the usual 1200x630 so it stays sharp on
   phone screens, and kept under MAX bytes because WhatsApp drops big preview
   images. Run after adding photos:  node scripts/make-share-cards.mjs */
import fs from 'node:fs';
import sharp from 'sharp';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { MEDIA, SHARE_W: W, SHARE_H: H } = await vite.ssrLoadModule('/src/data/media.ts');
fs.mkdirSync('public/share', { recursive: true });
const MAX = 290 * 1024;
// Pages whose lead photo isn't in the viewer.
const EXTRA = { 'event-contentsquare': { src: '/glasshouse-dj-dx-contentsquare-nyc.jpg' }, 'soul-shades-dj-booth-with-live-violin': { src: '/soul-shades-dj-booth-with-live-violin.jpg' }, 'release-get-up': { src: '/releases/get-up.jpg' } };
const only = process.argv.slice(2);
const jobs = Object.entries({ ...MEDIA, ...EXTRA }).filter(([slug]) => !only.length || only.includes(slug));
await Promise.all(jobs.map(async ([slug, m]) => {
  const src = fs.readFileSync(`public${m.poster ?? m.src}`);
  const bg = await sharp(src).resize(W, H, { fit: 'cover' }).blur(Math.round(W / 40)).modulate({ brightness: 0.5, saturation: 0.8 }).toBuffer();
  const fg = await sharp(src).resize(W, H, { fit: 'inside', kernel: 'lanczos3' }).sharpen({ sigma: 0.6, m1: 0.4, m2: 1.4 }).toBuffer({ resolveWithObject: true });
  const frame = await sharp(bg).composite([{ input: fg.data, left: Math.round((W - fg.info.width) / 2), top: Math.round((H - fg.info.height) / 2) }]).toBuffer();
  let out;
  for (let q = 90; q >= 70; q -= 4) {
    out = await sharp(frame).jpeg({ quality: q, mozjpeg: true, chromaSubsampling: q >= 82 ? '4:4:4' : '4:2:0' }).toBuffer();
    if (out.length <= MAX) break;
  }
  fs.writeFileSync(`public/share/${slug}.jpg`, out);
}));
console.log(jobs.length, 'share cards');
await vite.close();
