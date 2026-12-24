/* Reads the sound of each film and writes two things to
   public/videos/<name>.wave.json. Needs ffmpeg. Run after adding a film:

     node scripts/make-soundwaves.mjs            every film with sound
     node scripts/make-soundwaves.mjs <name>…    only these

   peaks: how loud each of 224 equal slices is, 0-999. The player's bars; the
          same measure as build-clip-waves.js on Julie's site, only finer.
   bands: how loud it is 20 times a second in four bands (low to high), one
          character per step ("0" quiet to "o" loud, 0-63 from character
          code 48). Moves the titles. */
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const DIR = 'public/videos', RATE = 20, SR = 16000;
const BANDS = ['lowpass=f=160', 'highpass=f=160,lowpass=f=700', 'highpass=f=700,lowpass=f=2600', 'highpass=f=2600'];
const only = process.argv.slice(2);
const names = fs.readdirSync(DIR).filter(f => f.endsWith('.mp4') && !/-(preview|loop)(-\w+)?\.mp4$/.test(f)).map(f => f.slice(0, -4)).filter(n => !only.length || only.includes(n));

const pcm = (file, af) => new Promise((ok, bad) => {
  const p = spawn('ffmpeg', ['-v', 'error', '-i', file, '-map', '0:a:0', '-ac', '1', '-af', af, '-ar', String(SR), '-f', 's16le', '-']);
  const out = [];
  p.stdout.on('data', d => out.push(d));
  p.on('error', bad);
  p.on('close', () => ok(Buffer.concat(out)));
});

const levels = buf => {
  const step = SR / RATE, n = Math.ceil(buf.length / 2 / step), v = [];
  for (let i = 0; i < n; i++) {
    let sum = 0, c = 0;
    for (let j = i * step; j < Math.min((i + 1) * step, buf.length / 2); j++) { const s = buf.readInt16LE(j * 2) / 32768; sum += s * s; c++; }
    v.push(Math.sqrt(sum / Math.max(c, 1)));
  }
  const top = [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.98)] || 1;
  return v.map(x => String.fromCharCode(48 + Math.round(63 * Math.min(1, x / top) ** 0.8))).join('');
};

const slices = (buf, count = 224) => {
  const size = Math.floor(buf.length / 2 / count);
  const v = Array.from({ length: count }, (_, b) => { let sum = 0; for (let i = 0; i < size; i++) { const x = buf.readInt16LE((b * size + i) * 2); sum += x * x; } return Math.sqrt(sum / size); });
  const top = Math.max(...v) || 1;
  return v.map(x => Math.round((x / top) * 999));
};

for (const name of names) {
  const [all, ...bands] = await Promise.all(['anull', ...BANDS].map(af => pcm(`${DIR}/${name}.mp4`, af)));
  if (!bands[0].length) { console.log(`${name}: no sound, skipped`); continue; }
  fs.writeFileSync(`${DIR}/${name}.wave.json`, JSON.stringify({ rate: RATE, peaks: slices(all), bands: bands.map(levels) }));
  console.log(name, `${(fs.statSync(`${DIR}/${name}.wave.json`).size / 1024).toFixed(0)} KB`);
}
