/* A still for every key moment in src/data/moments.json, taken half a second
   in unless the moment names its own frame. Writes public/videos/moments/<video>-<second>.webp.
   Needs ffmpeg. Run after changing the moments: node scripts/make-moments.mjs */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const OUT = 'public/videos/moments';
fs.mkdirSync(OUT, { recursive: true });
for (const [src, list] of Object.entries(JSON.parse(fs.readFileSync('src/data/moments.json', 'utf8')))) {
  const name = src.split('/').pop().replace('.mp4', '');
  for (const [at, , from = at + 0.5, down = 0.42] of list) {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(from), '-i', `public${src}`, '-frames:v', '1', '-vf', `crop='min(iw,ih*1.6)':'min(ih,iw/1.25)':(iw-ow)/2:(ih-oh)*${down},scale=400:-2`, '-quality', '74', `${OUT}/${name}-${at}.webp`]);
  }
  console.log(name, list.length);
}
