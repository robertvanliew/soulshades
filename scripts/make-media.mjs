/* Turns original event photos into what the site serves: a JPEG up to 2400 px
   (share previews, image search) and WebP copies, then records them in
   src/data/images.json. Nothing is ever enlarged.

     node scripts/make-media.mjs "<folder of originals>" IMG_1037.JPEG=my-photo-name [more…]
     node scripts/make-media.mjs public my-photo.jpg=my-photo      redo only the WebP copies

   Add @left,top,width,height to crop: IMG_1040.JPEG@0,205,1536,864=name.
   Run scripts/embed-rights.mjs afterwards to write the credit into the files. */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

sharp.cache(false);
const [dir, ...pairs] = process.argv.slice(2);
const manifest = 'src/data/images.json';
const M = JSON.parse(fs.readFileSync(manifest, 'utf8'));
for (const pair of pairs) {
  const [from, name] = pair.split('=');
  const [file, crop] = from.split('@');
  const inPlace = path.resolve(dir, file) === path.resolve('public', `${name}.jpg`);
  let img = sharp(await sharp(fs.readFileSync(path.join(dir, file))).rotate().png({ compressionLevel: 1 }).toBuffer());
  if (crop) {
    const [left, top, width, height] = crop.split(',').map(Number);
    img = img.extract({ left, top, width, height });
  }
  const { data, info } = await img.png({ compressionLevel: 1 }).toBuffer({ resolveWithObject: true });
  const full = Math.min(info.width, 2400);
  /* A light sharpen after shrinking puts back what resampling softens. */
  const at = w => (w < info.width ? sharp(data).resize({ width: w, kernel: 'lanczos3' }).sharpen({ sigma: 0.6, m1: 0.4, m2: 1.2 }) : sharp(data));
  if (!inPlace) await at(full).jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(`public/${name}.jpg`);
  for (const [p] of M[`/${name}.jpg`] ?? []) fs.rmSync(`public${p}`, { force: true });
  const out = [];
  for (const w of [...new Set([640, 1080, 1600, full])].filter(w => w <= full && (w === full || w < full * 0.9))) {
    const p = `/${name}-${w}.webp`;
    await at(w).webp({ quality: 84, effort: 6, smartSubsample: true }).toFile(`public${p}`);
    out.push([p, w]);
  }
  M[`/${name}.jpg`] = out;
  const { height } = await sharp(`public/${name}.jpg`).metadata();
  console.log(name, `${full}x${height}`, out.map(([p]) => `${Math.round(fs.statSync('public' + p).size / 1024)} KB`).join(' / '));
}
fs.writeFileSync(manifest, `{\n${Object.keys(M).map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(M[k])}`).join(',\n')}\n}\n`);
