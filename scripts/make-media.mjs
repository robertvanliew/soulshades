/* Turns original event photos into what the site serves: a JPEG (share
   previews, image search) and WebP copies at 640, 1280 and, for big photos,
   1600 px, then records them in src/data/images.json.

     node scripts/make-media.mjs "<folder of originals>" IMG_1037.JPEG=my-photo-name [more…]

   Run scripts/embed-rights.mjs afterwards to write the credit into the files. */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const [dir, ...pairs] = process.argv.slice(2);
const manifest = 'src/data/images.json';
const M = JSON.parse(fs.readFileSync(manifest, 'utf8'));
for (const pair of pairs) {
  const [file, name] = pair.split('=');
  const src = sharp(path.join(dir, file)).rotate();
  const { data, info } = await src.resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 100 }).toBuffer({ resolveWithObject: true });
  await sharp(data).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/${name}.jpg`);
  const out = [];
  for (const [w, q] of [[640, 74], [1280, 72], [1600, 74]]) {
    if (w > info.width && w !== 1600) continue;
    const width = Math.min(w, info.width);
    const p = `/${name}-${w}.webp`;
    await sharp(data).resize({ width }).webp({ quality: q, effort: 6 }).toFile(`public${p}`);
    out.push([p, width]);
  }
  M[`/${name}.jpg`] = out;
  console.log(name, `${info.width}x${info.height}`, out.map(([p]) => `${Math.round(fs.statSync('public' + p).size / 1024)} KB`).join(' / '));
}
const keys = Object.keys(M);
fs.writeFileSync(manifest, `{\n${keys.map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(M[k])}`).join(',\n')}\n}\n`);
