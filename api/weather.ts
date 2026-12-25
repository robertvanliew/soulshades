import type { IncomingMessage, ServerResponse } from 'node:http';

/* Central Park's latest reading from the US National Weather Service (public
   domain, no key). Our server asks, so nothing about a visitor is sent, and
   the answer is kept for ten minutes. Self-contained, like everything in api/. */
type Obs = { properties: { timestamp: string; textDescription?: string | null; temperature?: { value: number | null }; cloudLayers?: { amount: string }[] | null } };

const kindOf = (text: string, clouds: string[]) =>
  /snow|flurr|sleet|ice|wintry/i.test(text) ? 'snow'
    : /rain|drizzle|shower|thunder/i.test(text) ? 'rain'
      : /partly|few|scattered/i.test(text) ? 'some'
        : /cloud|overcast|fog|mist|haze/i.test(text) ? 'cloud'
          : !text && clouds.some(c => c === 'OVC' || c === 'BKN') ? 'cloud'
            : !text && clouds.some(c => c === 'SCT' || c === 'FEW') ? 'some' : 'clear';

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  try {
    const r = await fetch('https://api.weather.gov/stations/KNYC/observations?limit=8', { headers: { 'User-Agent': 'city-weather-line/1.0', Accept: 'application/geo+json' }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error(String(r.status));
    const { features } = await r.json() as { features: Obs[] };
    // The newest reading that has a temperature, and never an old one.
    const o = features.map(f => f.properties).find(p => typeof p.temperature?.value === 'number' && Date.now() - Date.parse(p.timestamp) < 3 * 36e5);
    if (!o) throw new Error('no recent reading');
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=600, stale-while-revalidate=1800');
    res.end(JSON.stringify({ f: Math.round(o.temperature!.value! * 9 / 5 + 32), kind: kindOf(o.textDescription ?? '', (o.cloudLayers ?? []).map(c => c.amount)) }));
  } catch {
    res.statusCode = 503; // the site shows the time without a temperature
    res.end('{}');
  }
}
