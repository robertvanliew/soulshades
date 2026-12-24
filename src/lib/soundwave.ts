/* The sound of each video, measured ahead of time by scripts/make-soundwaves.mjs
   and saved beside it as <name>.wave.json: `peaks` draws the bars in the player,
   `bands` moves the titles. It is the real recording and needs no audio
   processing in the visitor's browser. */

export type Wave = { rate: number; bands: Float32Array[]; peaks: number[] };

const waves = new Map<string, Promise<Wave | null>>();
export function loadWave(src: string) {
  if (!waves.has(src)) {
    waves.set(src, fetch(src.replace(/\.mp4$/, '.wave.json'))
      .then(r => (r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : null))
      .then((d: { rate: number; bands: string[]; peaks: number[] } | null) => d && { rate: d.rate, peaks: d.peaks, bands: d.bands.map(b => Float32Array.from(b, c => (c.charCodeAt(0) - 48) / 63)) })
      .catch(() => null));
  }
  return waves.get(src)!;
}

export function sample(band: Float32Array, rate: number, t: number) {
  if (t < 0) return 0;
  const p = t * rate, i = Math.floor(p), u = p - i, f = u * u * (3 - 2 * u); // eased, so the line has no corners
  const a = band[i] ?? 0, b = band[i + 1] ?? a;
  return a + (b - a) * f;
}
