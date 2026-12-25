/* Reads a date the way people say it: "june 12", "next saturday", "second sat
   in october 2027", "6/12/27", "in 8 weeks", "new year's eve". Dates are plain
   YYYY-MM-DD, worked out in UTC so no time zone can shift a day. */
const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
const plus = (day: string, n: number) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();
const lengthOf = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
/** The nth given weekday of a month; n = -1 is the last. */
const nth = (y: number, m: number, wd: number, n: number) => {
  if (n < 0) { const end = iso(y, m, lengthOf(y, m)); return plus(end, -((weekday(end) - wd + 7) % 7)); }
  const day = 1 + (wd - weekday(iso(y, m, 1)) + 7) % 7 + (n - 1) * 7;
  return day <= lengthOf(y, m) ? iso(y, m, day) : null;
};

const HOLIDAYS: [string, RegExp, (y: number) => string][] = [
  ['New Year’s Day', /^new years?( day)?$/, y => iso(y, 1, 1)],
  ['Valentine’s Day', /^valentines?( day)?$/, y => iso(y, 2, 14)],
  ['Memorial Day', /^memorial( day)?$/, y => nth(y, 5, 1, -1)!],
  ['Juneteenth', /^juneteenth$/, y => iso(y, 6, 19)],
  ['Independence Day', /^(independence day|fourth of july|4th of july)$/, y => iso(y, 7, 4)],
  ['Labor Day', /^labor( day)?$/, y => nth(y, 9, 1, 1)!],
  ['Halloween', /^halloween$/, y => iso(y, 10, 31)],
  ['Thanksgiving', /^thanksgiving$/, y => nth(y, 11, 4, 4)!],
  ['Christmas Eve', /^(christmas|xmas) eve$/, y => iso(y, 12, 24)],
  ['Christmas Day', /^(christmas|xmas)( day)?$/, y => iso(y, 12, 25)],
  ['New Year’s Eve', /^(new years? eve|nye)$/, y => iso(y, 12, 31)],
];
export function holidayOn(day: string): string | null {
  const y = +day.slice(0, 4), hit = HOLIDAYS.find(h => h[2](y) === day);
  if (hit) return hit[0];
  for (const [name, , on] of HOLIDAYS.filter(h => /^(Memorial|Labor)/.test(h[0]))) {
    const monday = on(y);
    if (day === plus(monday, -1) || day === plus(monday, -2)) return `${name} weekend`;
  }
  return null;
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const among = (list: string[], w = '') => (w.length < 3 ? -1 : list.findIndex(x => x.startsWith(w) || (w === 'sept' && x === 'september') || (w.endsWith('s') && x === w.slice(0, -1))));
const ORDER: Record<string, number> = { first: 1, '1st': 1, second: 2, '2nd': 2, third: 3, '3rd': 3, fourth: 4, '4th': 4, last: -1 };

/** The day meant, or null. `day` is false when only a month or year was named. */
export function readDate(text: string, today: string): { iso: string; day: boolean } | null {
  let t = text.toLowerCase().replace(/[’'.]/g, '').replace(/[,]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  const thisYear = +today.slice(0, 4);
  const full = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
  const real = (y: number, m: number, d: number) => (m >= 1 && m <= 12 && d >= 1 && d <= lengthOf(y, m) ? iso(y, m, d) : null);
  const say = (d: string | null, day = true) => (d ? { iso: d, day } : null);
  if (full) return say(real(+full[1], +full[2], +full[3]));
  const slash = /^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2}|\d{4}))?$/.exec(t);
  /** With no year said, the next time it comes round. */
  const coming = (on: (y: number) => string | null, y?: number) => { if (y) return on(y); for (let k = 0; k < 9; k++) { const d = on(thisYear + k); if (d && d >= today) return d; } return null; };
  if (slash) return say(coming(y => real(y, +slash[1], +slash[2]), slash[3] ? +slash[3] % 100 + 2000 : undefined));

  if (t === 'today' || t === 'tonight') return say(today);
  if (t === 'tomorrow') return say(plus(today, 1));
  const away = /^(?:in )?(\d{1,3}|a|one|two|three|six) (day|week|month|year)s?(?: from now)?$/.exec(t);
  if (away) {
    const n = { a: 1, one: 1, two: 2, three: 3, six: 6 }[away[1]] ?? +away[1];
    if (away[2] === 'day') return say(plus(today, n));
    if (away[2] === 'week') return say(plus(today, n * 7));
    const [y, m, d] = today.split('-').map(Number), k = m - 1 + n * (away[2] === 'year' ? 12 : 1), yy = y + Math.floor(k / 12), mm = k % 12 + 1;
    return say(iso(yy, mm, Math.min(d, lengthOf(yy, mm))));
  }

  let year: number | undefined;
  t = t.replace(/ ?\b(20\d\d)$/, (_, y) => { year = +y; return ''; }).trim();
  if (!t) return say(year === thisYear ? today : iso(year!, 1, 1), false);
  const holiday = HOLIDAYS.find(h => h[1].test(t));
  if (holiday) return say(coming(holiday[2], year));

  const w = t.split(' ').filter(x => !['of', 'in', 'the', 'on', 'this', 'coming'].includes(x));
  if (w[0] in ORDER && w.length === 3) { // second saturday june
    const wd = among(DAYS, w[1]), m = among(MONTHS, w[2]);
    if (wd >= 0 && m >= 0) return say(coming(y => nth(y, m + 1, wd, ORDER[w[0]]), year));
  }
  if (w[0] === 'next' && w[1] === 'month') { const m = +today.slice(5, 7); return say(iso(thisYear, m + 1, 1), false); }
  if (w[0] === 'next' && w[1] === 'year') return say(iso(thisYear + 1, 1, 1), false);
  const wd = among(DAYS, w[0] === 'next' ? w[1] : w[0]);
  if (wd >= 0 && w.length === (w[0] === 'next' ? 2 : 1)) return say(plus(today, (wd - weekday(today) + 7) % 7 || 7)); // the coming one; the panel shows which date that is
  const rest = wd >= 0 ? w.slice(1) : w; // "saturday june 12"
  const m = Math.max(among(MONTHS, rest[0]), among(MONTHS, rest[1]));
  if (m < 0 || rest.length > 2) return null;
  if (rest.length === 1) return say(coming(y => (iso(y, m + 1, lengthOf(y, m + 1)) >= today ? iso(y, m + 1, 1) < today ? today : iso(y, m + 1, 1) : null), year), false);
  const d = /^(\d{1,2})(st|nd|rd|th)?$/.exec(among(MONTHS, rest[0]) >= 0 ? rest[1] : rest[0]);
  return d ? say(coming(y => real(y, m + 1, +d[1]), year)) : null;
}
