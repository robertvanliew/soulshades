/* The preview picture for each shared photo: the whole photo, uncropped, on a
   blurred copy of itself at 1200x630 (what Facebook, LinkedIn, iMessage and
   WhatsApp show). Run after adding photos:  node scripts/make-share-cards.mjs */
import fs from 'node:fs';
import sharp from 'sharp';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { MEDIA } = await vite.ssrLoadModule('/src/data/media.ts');
fs.mkdirSync('public/share', { recursive: true });
const W = 1200, H = 630;
// Pages whose lead photo isn't in the viewer.
const EXTRA = { 'event-contentsquare': { src: '/glasshouse-dj-dx-contentsquare-nyc.jpg', w: 1200, h: 1600 } };
for (const [slug, m] of Object.entries({ ...MEDIA, ...EXTRA })) {
  const src = fs.readFileSync(`public${m.poster ?? m.src}`);
  const back = await sharp(src).resize(W, H, { fit: 'cover' }).blur(38).modulate({ brightness: 0.5 }).toBuffer();
  const wide = m.w / m.h > 1.5;
  const front = await sharp(src).resize(W, H, wide ? { fit: 'cover' } : { fit: 'inside' }).toBuffer();
  await sharp(back).composite([{ input: front, gravity: 'centre' }]).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/share/${slug}.jpg`);
}
console.log(Object.keys(MEDIA).length, 'share cards');
await vite.close();
