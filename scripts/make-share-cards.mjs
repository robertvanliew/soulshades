/* The preview picture for each shared photo: the photo filling the whole
   1200x630 frame (what Facebook, LinkedIn, iMessage and WhatsApp show). TOP
   says where the frame starts on each tall photo, in % from the top, chosen by
   eye so faces and instruments stay in. Run after adding photos, and add its
   TOP:  node scripts/make-share-cards.mjs */
import fs from 'node:fs';
import sharp from 'sharp';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { MEDIA } = await vite.ssrLoadModule('/src/data/media.ts');
fs.mkdirSync('public/share', { recursive: true });
const W = 1200, H = 630;
// Pages whose lead photo isn't in the viewer.
const EXTRA = { 'event-contentsquare': { src: '/glasshouse-dj-dx-contentsquare-nyc.jpg', w: 1200, h: 1600 }, 'soul-shades-dj-booth-with-live-violin': { src: '/soul-shades-dj-booth-with-live-violin.jpg', w: 2400, h: 1350 } };
const TOP = {
  'soul-shades-at-the-met': 23, 'the-booth-framed-by-the-loggia': 30,
  'live-violin-in-the-court': 20, 'violin-by-the-reflecting-pool': 32.5, 'from-the-violin-to-the-party': 33, 'the-booth-under-the-loggia': 27,
  'violin-facing-the-court': 36, 'julie-among-the-sculpture': 30, 'booth-and-tiffany-windows': 27, 'view-from-the-decks': 15, 'dj-dx-at-the-met': 33, 'the-met-christmas-tree': 12, 'the-met-at-night': 24,
  'hutong-violin-over-the-set': 14, 'hutong-booth': 36, 'hutong-dance-floor': 42,
  'dj-dx-at-the-glasshouse': 25, 'cx-circle-reception': 30.5, 'the-glasshouse-nyc': 28, 'glasshouse-booth': 46, 'event-contentsquare': 25,
  'julie-schatz-620-loft-garden': 9, 'rooftop-violin': 47, 'rooftop-dj-dx': 31, 'rooftop-after-dark': 22,
};
for (const [slug, m] of Object.entries({ ...MEDIA, ...EXTRA })) {
  const src = fs.readFileSync(`public${m.poster ?? m.src}`);
  const { width, height } = await sharp(src).metadata();
  const h = Math.min(height, Math.round((width * H) / W)), w = Math.min(width, Math.round((h * W) / H));
  if (h < height * 0.8 && TOP[slug] === undefined) throw new Error(`${slug}: add its TOP`);
  const top = Math.min(height - h, Math.round((height * (TOP[slug] ?? ((1 - h / height) / 2) * 100)) / 100));
  await sharp(src).extract({ left: Math.round((width - w) / 2), top, width: w, height: h }).resize(W, H, { kernel: 'lanczos3' })
    .sharpen({ sigma: w < W ? 1 : 0.6, m1: 0.4, m2: 1.4 }).jpeg({ quality: 84, mozjpeg: true }).toFile(`public/share/${slug}.jpg`);
}
console.log(Object.keys(MEDIA).length, 'share cards');
await vite.close();
