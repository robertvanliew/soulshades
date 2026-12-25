import { useEffect, useId, useRef, useState } from 'react';
import { showSky, skyAt, sunTimes, type Sky } from '../lib/newYorkSky';

/* Soul Shades: a pair of shades with New York's sky reflected in the lenses.
   The sun crosses them from sunrise to sunset, the moon has tonight's real
   shape, and clouds, rain or snow come from Central Park's latest reading.
   The frame is clear crystal, a picture rendered from a 3D model of the shades:
   the page shows through it, and its holes match LENS exactly. Pressing them plays a whole New York day over the page, then returns to now. */
type Weather = { f: number; kind: 'clear' | 'some' | 'cloud' | 'rain' | 'snow' };

// The sky by the sun's height: top and horizon.
const SKY: [number, number[], number[]][] = [
  [-16, [8, 12, 34], [30, 40, 78]], [-7, [26, 36, 84], [150, 78, 88]], [-1, [58, 78, 140], [246, 140, 72]],
  [6, [92, 146, 206], [255, 206, 128]], [22, [44, 128, 212], [180, 222, 250]],
];
function colours(alt: number) {
  const n = Math.min(SKY.length - 1, Math.max(1, SKY.findIndex(s => s[0] >= alt) === -1 ? SKY.length - 1 : SKY.findIndex(s => s[0] >= alt)));
  const a = SKY[n - 1], b = SKY[n], t = Math.min(1, Math.max(0, (alt - a[0]) / (b[0] - a[0])));
  const mix = (p: number[], q: number[]) => `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join()})`;
  return [mix(a[1], b[1]), mix(a[2], b[2])];
}

const LENS = 'M5 10Q5 6 9.5 6H47Q52.5 6 51.8 11.500L49.7 26Q48 39 35.5 39H21Q9.5 39 7.5 27Z';
const CITY = 'M0 44V33H5V29H10V32H14V25H19V30H22V21L24 18.500V13L24.5 18.500L26.5 21V30H30V27H35V31H39V24H44V29H48V33H56V30H64V32H69V26H73V29H77V20H78.500V17H80V14L80.5 9L81 14V17H82.500V20H84V29H88V23H93V31H97V27H102V22H106V30H111V28H115V33H120V44Z';
const WINDOWS = [[15.5, 28], [16.5, 32], [23.5, 25], [25, 29], [32, 30], [41, 27], [42, 32], [71, 29], [79, 24], [81.5, 27], [80, 31], [90, 26], [91, 30], [104, 25], [103.5, 30], [99, 31]];
const STARS = [[14, 12, 0.6], [22, 9.5, 0.4], [33, 14, 0.5], [42, 10, 0.6], [47, 17, 0.4], [74, 11, 0.5], [88, 15, 0.6], [96, 9.5, 0.4], [107, 13, 0.6], [101, 18, 0.4]];

function Shades({ sky, weather }: { sky: Sky; weather: Weather | null }) {
  const id = useId(), [top, low] = colours(sky.sun.altitude);
  const { day, at } = sky.pass, dark = sky.sun.altitude < -4, grey = weather && /cloud|rain|snow/.test(weather.kind);
  // Across one lens, quickly behind the bridge, across the other.
  const x = at < 0.47 ? 15 + at / 0.47 * 30 : at < 0.53 ? 45 + (at - 0.47) / 0.06 * 30 : 75 + (at - 0.53) / 0.47 * 30, y = 29 - Math.sin(Math.PI * at) * 14;
  // Lit part of the moon: one half circle, and an ellipse that grows or cuts it.
  const waxing = sky.moon < 0.5, r = 5.4, e = Math.cos(2 * Math.PI * sky.moon) * r;
  const lit = `M0 ${-r}A${r} ${r} 0 0 ${waxing ? 1 : 0} 0 ${r}A${Math.abs(e)} ${r} 0 0 ${(e > 0) === waxing ? 0 : 1} 0 ${-r}z`;
  return (
    <svg className="ny-shades" viewBox="0 0 120 44" aria-hidden="true">
      <defs>
        <clipPath id={`${id}c`}><path d={LENS} /><path d={LENS} transform="matrix(-1 0 0 1 120 0)" /></clipPath>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor={top} /><stop offset="0.85" stopColor={low} /></linearGradient>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect width="120" height="44" fill={`url(#${id}s)`} />
        {dark && !grey && STARS.map(([a, b, s]) => <circle key={a} cx={a} cy={b} r={s} fill="#fff" />)}
        {day
          ? <g transform={`translate(${x} ${y})`} opacity={grey ? 0.45 : 1}><circle r="9" fill="#fff3cf" opacity="0.3" /><circle r="5.2" fill={sky.sun.altitude < 9 ? '#FFD08A' : '#FFF6DC'} /></g>
          : <g transform={`translate(${x} ${y})`} opacity={grey ? 0.55 : 1}><circle r={r} fill="#fff" opacity="0.13" /><path d={lit} fill="#F7F0DF" /></g>}
        {grey && <rect width="120" height="44" fill={dark ? '#1c2130' : '#8d97a3'} opacity="0.42" />}
        {weather && weather.kind !== 'clear' && (
          <g className="ny-clouds" fill={dark ? '#5d6680' : '#fff'} opacity={dark ? 0.6 : 0.85}>
            {(weather.kind === 'some' ? [36, 96] : [18, 44, 80, 106]).map((c, i) => <path key={c} transform={`translate(${c} ${i % 2 ? 17 : 13.5})`} d="M-10 3a3.5 3.5 0 0 1 2-6.500a5 5 0 0 1 9-1.500a4 4 0 0 1 6 3.500a2.5 2.5 0 0 1 0 4.500z" />)}
          </g>
        )}
        <path d={CITY} fill={dark ? '#05070f' : day && sky.sun.altitude > 12 ? '#24405f' : '#2a2036'} />
        {sky.sun.altitude < 1 && WINDOWS.map(([a, b]) => <rect key={`${a}`} x={a} y={b} width="1.1" height="1.4" fill="#FFC979" />)}
        {(weather?.kind === 'rain' || weather?.kind === 'snow') && (
          <g className={`ny-${weather.kind}`}>
            {Array.from({ length: 26 }, (_, i) => { const a = (i * 37) % 118 + 1, b = (i * 23) % 44; return [b, b - 44].map(c => weather.kind === 'rain' ? <path key={`${i}${c}`} d={`M${a} ${c}l-1 4`} stroke="#dcebff" strokeWidth="0.7" opacity="0.8" /> : <circle key={`${i}${c}`} cx={a} cy={c} r="0.9" fill="#fff" />); })}
          </g>
        )}
        <path className="ny-glint" d="M-26 44L-10 0H-2L-18 44zM-14 44L2 0H4L-12 44z" fill="#fff" />
      </g>
      <image href="/shades-crystal.webp" x="-4" y="-4" width="128" height="52" />
    </svg>
  );
}

const DAY = 864e5, RUN = 14_000;
/** One day from `from`, slower around sunrise and sunset, when the light changes. */
function dayFilm(from: Date) {
  const { rise, set } = sunTimes(from), at = [0];
  const near = (t: number) => [rise, set].some(s => { const d = Math.abs(t - s.getTime()) % DAY; return Math.min(d, DAY - d) < 60 * 6e4; });
  for (let m = 0; m < 1440; m += 5) at.push(at[at.length - 1] + (near(from.getTime() + m * 6e4) ? 3 : 1));
  return (share: number) => {
    const want = share * at[at.length - 1], n = Math.max(1, at.findIndex(v => v >= want));
    return new Date(from.getTime() + (n - 1 + (want - at[n - 1]) / (at[n] - at[n - 1])) * 5 * 6e4);
  };
}

export default function NewYorkNow({ sky: now }: { sky: Sky }) {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [film, setFilm] = useState<Sky | null>(null);
  const raf = useRef(0);

  useEffect(() => {
    const ask = () => fetch('/api/weather').then(r => (r.ok ? r.json() : null)).then(w => setWeather(typeof w?.f === 'number' ? w : null)).catch(() => setWeather(null));
    const first = setTimeout(ask, 1500), t = setInterval(ask, 15 * 6e4); // after the page itself
    return () => { clearTimeout(first); clearInterval(t); cancelAnimationFrame(raf.current); showSky(null); };
  }, []);

  const stop = () => { cancelAnimationFrame(raf.current); setFilm(null); showSky(null); };
  const play = () => {
    if (film) { stop(); return; }
    const at = dayFilm(new Date(now.now)), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let start = 0, last = 0, phase = '';
    const tick = (t: number) => {
      start ||= t;
      const share = (t - start) / RUN;
      if (share >= 1) { stop(); return; }
      if (t - last > (still ? 1700 : 30)) { // with reduced motion: eight still moments
        last = t;
        const s = skyAt(at(share));
        setFilm(s);
        if (s.phase !== phase) { phase = s.phase; showSky(s); }
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const sky = film ?? now, temp = weather && !film ? `, ${weather.f}°F` : '';
  return (
    <button type="button" className="ny-now" data-playing={film ? '' : undefined} onClick={play} aria-label={film ? 'Stop, and go back to New York right now' : `New York, ${now.time}${temp}. ${now.note}. Play the day: watch this page go through 24 hours of New York light`}>
      <span className="ny-words">
        <strong>New York, {sky.time}{temp}</strong>
        <span className="ny-note">{sky.note}</span>
        <span className="ny-play">{film ? 'Back to now' : 'Play the day'}</span>
      </span>
      <Shades sky={sky} weather={film ? null : weather} />
    </button>
  );
}
