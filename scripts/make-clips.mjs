/* Cuts the event clips from the camera originals: the full clip with sound
   for the viewer, an eight-second silent loop for the tiles, and a poster.

     node scripts/make-clips.mjs            all clips
     node scripts/make-clips.mjs loggia     only names containing "loggia"

   Quality rules: never enlarge, keep the camera's own frame rate (24 fps
   forced to 30 stutters), always cut from the best original, never from a
   copy already on the site. Run scripts/embed-rights.mjs afterwards. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import sharp from 'sharp';

const DX = '../DJ DX Website';
const MET = `${DX}/The MET`;
const HUTONG = `${DX}/djdxmusic/Hutong, NYC -Private Event Nov 21 2026`;
/* file, start, length, name, poster time (null keeps the poster), title */
const CLIPS = [
  [`${MET}/IMG_1045.MP4`, 1, 22, 'met-museum-live-violin-julie-schatz', 1, 'Julie Schatz, live violin at The Met’s Engelhard Court'],
  [`${MET}/IMG_1038.MP4`, 6, 16, 'met-museum-violin-by-the-reflecting-pool', 8.2, 'Live violin by the reflecting pool, The Met’s Engelhard Court'],
  [`${MET}/IMG_1046.MP4`, 0, 27, 'met-museum-violin-holiday-reception', 0.3, 'From the violin to the party, The Met’s Engelhard Court'],
  [`${MET}/IMG_3849.MOV`, 8, 28, 'met-museum-dj-booth-tiffany-loggia', 14, 'The booth under the Tiffany loggia, The Met’s Engelhard Court'],
  [`${HUTONG}/IMG_0833.MP4`, 0, 29.4, 'hutong-nyc-violin-over-the-dj-set', 'match', 'Live violin over the DJ set, Hutong NYC'],
  [`${HUTONG}/IMG_0840.MP4`, 0, 23.4, 'hutong-nyc-dance-floor-opens', 'match', 'The dance floor opens, Hutong NYC'],
  [`${DX}/djdxmusic/public/videos/glasshouse-contentsquare-cx-circle-2026-dj-dx.mp4`, 0, 36.4, 'glasshouse-contentsquare-nyc', null, 'DJ DX at Contentsquare CX Circle, The Glasshouse NYC'],
];
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a.map(String)], { maxBuffer: 1 << 28 });
const still = (src, t, vf = []) => ff('-ss', t, '-i', src, '-frames:v', 1, ...vf, '-f', 'image2pipe', '-c:v', 'png', '-');
const notice = '© 2026 DJ DX. All rights reserved. https://soulshadesmusic.com/media-license';
const M = JSON.parse(fs.readFileSync('src/data/images.json', 'utf8'));

/** The moment an existing poster was taken from, so a sharper one matches. */
async function matchTime(src, len, poster) {
  const px = b => sharp(b).resize(36, 64, { fit: 'fill' }).greyscale().raw().toBuffer();
  const want = await px(fs.readFileSync(poster));
  let best = [Infinity, 0];
  for (let t = 0; t < len; t += 0.5) {
    const got = await px(still(src, t, ['-vf', 'scale=90:-2']));
    let d = 0; for (let i = 0; i < want.length; i++) d += Math.abs(want[i] - got[i]);
    if (d < best[0]) best = [d, t];
  }
  console.log('  poster at', best[1], 's, mean difference', (best[0] / want.length).toFixed(1));
  return best[1];
}

for (const [src, at, len, name, posterAt, title] of CLIPS.filter(c => c[3].includes(process.argv[2] ?? ''))) {
  const meta = ['-map_metadata', -1, '-metadata', `title=${title}`, '-metadata', 'artist=Soul Shades', '-metadata', `copyright=${notice}`];
  const color = ['-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart'];
  const out = `public/videos/${name}.mp4`;
  const t = posterAt === 'match' ? await matchTime(src, len, `public/${name}-poster.jpg`) : posterAt;
  ff('-ss', at, '-t', len, '-i', src, '-map', '0:v:0', '-map', '0:a:0?', ...meta, '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slower', '-crf', 19, '-maxrate', '5500k', '-bufsize', '11M', ...color,
    '-c:a', 'aac', '-b:a', '192k', '-af', `afade=t=in:d=0.3,afade=t=out:st=${len - 1}:d=1`, out);
  ff('-ss', at, '-t', 8, '-i', src, '-map', '0:v:0', ...meta, '-vf', 'scale=720:-2:flags=lanczos', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slower', '-crf', 25, '-maxrate', '2500k', '-bufsize', '5M', ...color, `public/videos/${name}-preview.mp4`);
  if (t !== null) {
    const png = still(src, t);
    const { width } = await sharp(png).metadata();
    await sharp(png).jpeg({ quality: 90, mozjpeg: true }).toFile(`public/${name}-poster.jpg`);
    for (const [p] of M[`/${name}-poster.jpg`] ?? []) fs.rmSync(`public${p}`, { force: true });
    const sizes = [];
    for (const w of [480, width]) {
      const p = `/${name}-poster-${w}.webp`;
      await sharp(png).resize({ width: w }).webp({ quality: 84, effort: 6, smartSubsample: true }).toFile(`public${p}`);
      sizes.push([p, w]);
    }
    M[`/${name}-poster.jpg`] = sizes;
  }
  console.log(name, [out, out.replace('.mp4', '-preview.mp4')].map(f => `${(fs.statSync(f).size / 1e6).toFixed(1)} MB`).join(' / '));
}
fs.writeFileSync('src/data/images.json', `{\n${Object.keys(M).map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(M[k])}`).join(',\n')}\n}\n`);
