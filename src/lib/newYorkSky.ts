import { useEffect, useState } from 'react';

/* The time and the sky in New York right now, worked out in the browser from
   the sun's position, with nothing sent anywhere.
   ?sky=18:30 shows the site at that time, for checking and for sharing. */
export type Phase = 'dawn' | 'day' | 'golden' | 'dusk' | 'night';
export type Sky = { phase: Phase; time: string; note: string; sun: { altitude: number; azimuth: number }; moon: number;
  /** How far the sun has come from sunrise to sunset, or the night from sunset to sunrise. */
  pass: { day: boolean; at: number }; now: number };

const LAT = 40.7128 * Math.PI / 180, LON = -74.006;
const ny = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', ...o }).format(d);
const show = (d: Date) => ny(d, { hour: 'numeric', minute: '2-digit' });

/** Sunrise and sunset for the New York date of `now` (NOAA's short formula, good to a minute or two). */
export function sunTimes(now: Date) {
  const [mo, da, ye] = ny(now, { year: 'numeric', month: 'numeric', day: 'numeric' }).split('/').map(Number);
  const midnight = Date.UTC(ye, mo - 1, da);
  const g = 2 * Math.PI / 365 * ((midnight - Date.UTC(ye, 0, 1)) / 864e5 + 0.2);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(LAT) * Math.cos(dec)) - Math.tan(LAT) * Math.tan(dec)) * 180 / Math.PI;
  const at = (deg: number) => new Date(midnight + (720 - 4 * (LON + deg) - eq) * 6e4);
  return { rise: at(ha), set: at(-ha) };
}

/** Where the sun stands over New York, in degrees: height, and direction from north through east. */
export function sunAt(now: Date) {
  const { rise, set } = sunTimes(now), noon = (rise.getTime() + set.getTime()) / 2;
  const day = (now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 1)) / 864e5;
  const dec = -23.44 * Math.PI / 180 * Math.cos(2 * Math.PI / 365.25 * (day + 10));
  const h = (now.getTime() - noon) / 864e5 * 2 * Math.PI;
  const alt = Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(h));
  const az = Math.atan2(-Math.cos(dec) * Math.sin(h), Math.sin(dec) * Math.cos(LAT) - Math.cos(dec) * Math.cos(h) * Math.sin(LAT));
  return { altitude: alt * 180 / Math.PI, azimuth: (az * 180 / Math.PI + 360) % 360 };
}
/** The moon's age as a share of its cycle: 0 new, 0.5 full. Counted from the new moon of January 6, 2000. */
export const moonAt = (now: Date) => ((now.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853 % 1 + 1) % 1;

export function skyAt(now: Date): Sky {
  const { rise, set } = sunTimes(now);
  const r = (now.getTime() - rise.getTime()) / 6e4, s = (now.getTime() - set.getTime()) / 6e4;
  const phase: Phase = r < -35 ? 'night' : r < 45 ? 'dawn' : s < -70 ? 'day' : s < 5 ? 'golden' : s < 45 ? 'dusk' : 'night';
  const note = r < 0 ? `Sunrise at ${show(rise)}` : s < 0 ? `Sunset at ${show(set)}` : `Sun went down at ${show(set)}`;
  const long = (set.getTime() - rise.getTime()) / 6e4, day = r >= 0 && s < 0;
  const pass = { day, at: day ? r / long : s >= 0 ? s / (1440 - long) : 1 + r / (1440 - long) };
  return { phase, time: show(now), note, sun: sunAt(now), moon: moonAt(now), pass, now: now.getTime() };
}

function current() {
  const want = /^(\d{1,2}):(\d{2})$/.exec(new URLSearchParams(window.location.search).get('sky') ?? '');
  const now = new Date();
  if (want) {
    const [h, m] = ny(now, { hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).split(':').map(Number);
    now.setTime(now.getTime() + ((+want[1] - h) * 60 + (+want[2] - m)) * 6e4);
  }
  return skyAt(now);
}

let shown: Sky | null = null;
const hear = new Set<() => void>();
/** Puts the page under another hour's light; null goes back to now. */
export function showSky(sky: Sky | null) { shown = sky; hear.forEach(f => f()); }

/** Null until the page is running, so the saved HTML never claims a time. */
export function useNewYorkSky() {
  const [sky, setSky] = useState<Sky | null>(null);
  const [other, setOther] = useState<Sky | null>(null);
  useEffect(() => {
    const set = () => setSky(current());
    set();
    const t = setInterval(set, 20_000), f = () => setOther(shown);
    hear.add(f);
    return () => { clearInterval(t); hear.delete(f); };
  }, []);
  return { sky, light: (other ?? sky)?.phase, playing: !!other };
}
