import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { holidayOn, readDate } from '../lib/dateWords';
import { moonAt, sunTimes } from '../lib/newYorkSky';
import './pick.css';

/* Our own drop-down (PickList) and calendar (PickDate), so an open menu looks
   like the site in every browser. Only on computers: phones and tablets keep
   their own pickers, which are easier with a thumb, and so does the page
   before it loads. The focus never leaves the field, so forms and pop-ups
   around it notice nothing. The calendar is ours on phones too, wherever the
   browser can lift a panel above the page. */

const FINE = '(hover: hover) and (pointer: fine)';
const onFine = (cb: () => void) => { const m = window.matchMedia(FINE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };
const useComputer = () => useSyncExternalStore(onFine, () => window.matchMedia(FINE).matches, () => false);

type Field = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  onBlur?: (e: FocusEvent<HTMLElement>) => void;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

/** Opens the panel over everything, next to its field, and closes it on Esc or a click elsewhere. */
function usePanel(minWidth: number) {
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const place = useCallback(() => {
    const f = field.current?.getBoundingClientRect(), p = panel.current;
    if (!f || !p) return;
    p.style.width = `${Math.max(f.width, minWidth)}px`;
    const h = p.offsetHeight, below = window.innerHeight - f.bottom - 14, above = f.top - 14;
    const top = below >= h || below >= above ? f.bottom + 6 : f.top - h - 6;
    p.style.top = `${Math.max(8, Math.min(top, window.innerHeight - h - 8))}px`; // always whole on screen
    p.style.left = `${Math.max(8, Math.min(f.left, window.innerWidth - p.offsetWidth - 8))}px`;
  }, [minWidth]);

  useLayoutEffect(() => {
    if (!open) return;
    const p = panel.current!;
    p.showPopover?.();
    place();
    const out = (e: globalThis.PointerEvent) => { const t = e.target as Node; if (!p.contains(t) && !field.current?.contains(t)) setOpen(false); };
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); setOpen(false); } }; // only the menu, not the pop-up it sits in
    const move = (e: Event) => { if (!p.contains(e.target as Node)) place(); };
    window.addEventListener('pointerdown', out, true);
    window.addEventListener('keydown', esc, true);
    window.addEventListener('scroll', move, true);
    window.addEventListener('resize', move);
    return () => {
      window.removeEventListener('pointerdown', out, true);
      window.removeEventListener('keydown', esc, true);
      window.removeEventListener('scroll', move, true);
      window.removeEventListener('resize', move);
    };
  }, [open, place]);
  return { open, setOpen, field, panel, place };
}

function Panel({ of, className, children }: { of: RefObject<HTMLDivElement | null>; className: string; children: ReactNode }) {
  return <div ref={of} popover="manual" className={`pick-panel ${className}`} onMouseDown={e => e.preventDefault()}>{children}</div>;
}

const Arrow = () => <svg className="pick-arrow" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>;

export type PickOption = { value: string; label: string };
export type PickGroup = { label?: string; options: PickOption[] };

/** `placeholder` is what the field says while empty. */
export function PickList({ groups, placeholder, id, value, onChange, required, onBlur, ...aria }: Field & { groups: PickGroup[]; placeholder?: string }) {
  const computer = useComputer();
  const { open, setOpen, field, panel } = usePanel(0);
  const all = useMemo(() => groups.flatMap(g => g.options), [groups]);
  const chosen = all.findIndex(o => o.value === value);
  const [at, setAt] = useState(0);
  const typed = useRef({ text: '', when: 0 });

  useEffect(() => { // keep the highlighted row in view, scrolling the list only
    const p = panel.current, row = open ? p?.querySelector<HTMLElement>('.is-at') : null;
    if (!p || !row) return;
    if (row.offsetTop < p.scrollTop + 6) p.scrollTop = row.offsetTop - 34;
    else if (row.offsetTop + row.offsetHeight > p.scrollTop + p.clientHeight - 6) p.scrollTop = row.offsetTop + row.offsetHeight - p.clientHeight + 6;
  }, [at, open, panel]);

  if (!computer) return (
    <select id={id} value={value} required={required} onBlur={onBlur} onChange={e => onChange(e.target.value)} {...aria}>
      {placeholder && <option value="">{placeholder}</option>}
      {groups.map((g, i) => {
        const options = g.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>);
        return g.label ? <optgroup key={g.label} label={g.label}>{options}</optgroup> : <Fragment key={i}>{options}</Fragment>;
      })}
    </select>
  );

  const show = (i = Math.max(0, chosen)) => { setAt(i); setOpen(true); };
  const pick = (i: number) => { onChange(all[i].value); setOpen(false); };
  const keys = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey) return;
    const last = all.length - 1;
    if (e.key.length === 1 && e.key !== ' ') { // typing jumps to a match
      const t = typed.current, now = Date.now();
      t.text = (now - t.when < 700 ? t.text : '') + e.key.toLowerCase(); t.when = now;
      const hit = all.findIndex(o => o.label.toLowerCase().startsWith(t.text));
      if (hit >= 0) show(hit);
      return;
    }
    const to = { ArrowDown: Math.min(last, at + 1), ArrowUp: Math.max(0, at - 1), Home: 0, End: last }[e.key];
    if (to !== undefined) { e.preventDefault(); if (open) setAt(to); else show(); }
    else if (open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(at); }
    else if (open && e.key === 'Tab') pick(at);
  };

  let n = -1;
  return (
    <>
      <button ref={field} type="button" id={id} className={`pick ${chosen < 0 ? 'is-empty' : ''}`} role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} aria-required={required}
        aria-activedescendant={open ? `${id}-${at}` : undefined} onClick={() => { if (open) setOpen(false); else show(); }} onKeyDown={keys} onBlur={e => { setOpen(false); onBlur?.(e); }} {...aria}>
        <span>{chosen < 0 ? placeholder : all[chosen].label}</span><Arrow />
      </button>
      {open && (
        <Panel of={panel} className="pick-list">
          <div id={`${id}-list`} role="listbox">
            {groups.map((g, gi) => (
              <div key={g.label ?? gi} role={g.label ? 'group' : 'presentation'} aria-label={g.label}>
                {g.label && <p className="pick-group" aria-hidden="true">{g.label}</p>}
                {g.options.map(o => {
                  const i = ++n;
                  return (
                    <div key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === chosen} className={`pick-row ${i === at ? 'is-at' : ''}`} onPointerMove={() => { if (i !== at) setAt(i); }} onClick={() => pick(i)}>
                      {o.label}
                      {i === chosen && <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </Panel>
      )}
    </>
  );
}

/* Dates are plain YYYY-MM-DD, worked out in UTC so no time zone can shift a day. */
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const isoOf = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => { const d = utc(iso); d.setUTCDate(d.getUTCDate() + n); return isoOf(d); };
const addMonths = (iso: string, n: number) => {
  const [y, m, d] = iso.split('-').map(Number);
  const end = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return isoOf(new Date(Date.UTC(y, m - 1 + n, Math.min(d, end))));
};
const say = (iso: string, o: Intl.DateTimeFormatOptions) => utc(iso).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const canLift = () => 'showPopover' in HTMLElement.prototype;
const never = () => () => {};
const minutes = (d: Date) => { const [h, m] = d.toLocaleTimeString('en-GB', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit' }).split(':').map(Number); return h * 60 + m; };
/** Sunset in New York on a date: minutes after midnight, and as people say it. */
const sunset = (iso: string) => { const { set } = sunTimes(new Date(`${iso}T17:00:00Z`)); return { at: minutes(set), text: set.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }) }; };
const away = (from: string, to: string) => {
  const d = Math.round((utc(to).getTime() - utc(from).getTime()) / 864e5);
  if (d < 1) return 'Today';
  if (d < 14) return d === 1 ? 'Tomorrow' : `In ${d} days`;
  if (d < 120) return `In ${Math.round(d / 7)} weeks`;
  return `In ${Math.round(d / 30.44)} months`;
};

/* The evening of one date, 4 PM to midnight: gold while the sun is up. */
const FROM = 16 * 60, UNTIL = 24 * 60;
function Evening({ iso, today }: { iso: string; today: string }) {
  const s = sunset(iso), day = holidayOn(iso), u = (s.at - FROM) / (UNTIL - FROM) * 100;
  const full = Math.abs(moonAt(new Date(`${plusDay(iso)}T02:00:00Z`)) - 0.5) < 0.018;
  return (
    <div className="pick-eve">
      <p className="pick-eve-day"><strong>{say(iso, { weekday: 'long', month: 'long', day: 'numeric' })}</strong><span>{away(today, iso)}</span></p>
      <div className="pick-sky" style={{ '--set': `${u}%` } as CSSProperties} aria-hidden="true"><i /></div>
      <p className="pick-hours" aria-hidden="true"><span>4 PM</span><span>6</span><span>8</span><span>10</span><span>12</span></p>
      <p className="pick-eve-note">New York sunset {s.text}{full && ', under a full moon'}{day && <>. <b>{day}</b></>}</p>
    </div>
  );
}
const plusDay = (iso: string) => addDays(iso, 1);

/* Every month we book, as one row of bars. The height is how late the sun sets,
   so the years read as waves of light. Slide along it to change the month. */
function Months({ min, max, month, onPick }: { min: string; max: string; month: string; onPick: (month: string) => void }) {
  const all = useMemo(() => {
    const list: { m: string; h: number }[] = [];
    for (let m = `${min.slice(0, 7)}-15`; m.slice(0, 7) <= max.slice(0, 7); m = addMonths(m, 1)) list.push({ m: m.slice(0, 7), h: 22 + (sunset(m).at - 990) / (1231 - 990) * 78 });
    return list;
  }, [min, max]);
  const to = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const hit = all[Math.min(all.length - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * all.length)))].m;
    if (hit !== month) onPick(hit);
  };
  return (
    <div className="pick-years" aria-hidden="true">
      <div className="pick-wave" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); to(e); }} onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) to(e); }}>
        {all.map(x => <i key={x.m} style={{ height: `${x.h}%` }} data-on={x.m === month || undefined} data-year={x.m.endsWith('-01') || undefined} />)}
      </div>
      <p>{all.map((x, i) => (i === 0 && all.findIndex(y => y.m.endsWith('-01')) > 3) || x.m.endsWith('-01') ? <span key={x.m} style={{ left: `${i / all.length * 100}%` }}>{x.m.slice(0, 4)}</span> : null)}</p>
    </div>
  );
}

export function PickDate({ id, value, onChange, min, max, required, onBlur, ...aria }: Field & { min: string; max: string }) {
  const ours = useSyncExternalStore(never, canLift, () => false);
  const computer = useComputer();
  const { open, setOpen, field, panel, place } = usePanel(348);
  const [at, setAt] = useState(value || min);
  const [months, setMonths] = useState(false);
  const [words, setWords] = useState('');
  const [peek, setPeek] = useState('');
  const from = useRef(at);
  useLayoutEffect(() => { if (open) place(); }, [open, months, place]);

  if (!ours) return <input id={id} type="date" min={min} max={max} required={required} value={value} onChange={e => onChange(e.target.value)} onBlur={onBlur} {...aria} />;

  const go = (iso: string) => { from.current = at; setPeek(''); setAt(iso < min ? min : iso > max ? max : iso); };
  const show = () => { go(value || min); setMonths(false); setWords(''); setOpen(true); };
  const pick = (iso: string, stay = false) => { if (iso < min || iso > max) return; onChange(iso); setWords(''); if (stay) go(iso); else setOpen(false); };
  const heard = words ? readDate(words, min) : null;
  const outside = !!heard && (heard.iso > max || (heard.day && heard.iso < min));
  const write = (text: string) => {
    setWords(text);
    const r = readDate(text, min);
    if (r && r.iso <= max) { setMonths(false); go(r.iso); }
  };
  const keys = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.length === 1 && (e.key !== ' ' || words)) { e.preventDefault(); if (!open) { show(); } write(((open ? words : '') + e.key).slice(0, 40)); return; }
    if (open && words && e.key === 'Backspace') { e.preventDefault(); write(words.slice(0, -1)); return; }
    const day = utc(at).getUTCDay();
    const to = {
      ArrowLeft: () => addDays(at, -1), ArrowRight: () => addDays(at, 1), ArrowUp: () => addDays(at, -7), ArrowDown: () => addDays(at, 7),
      Home: () => addDays(at, -day), End: () => addDays(at, 6 - day),
      PageUp: () => addMonths(at, e.shiftKey ? -12 : -1), PageDown: () => addMonths(at, e.shiftKey ? 12 : 1),
    }[e.key];
    if (to && open) { e.preventDefault(); setMonths(false); setWords(''); go(to()); }
    else if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); show(); }
    else if (open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!words || (heard?.day && !outside)) pick(at); }
    else if (!open && value && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault(); onChange(''); }
  };

  const year = at.slice(0, 4), month = at.slice(0, 7), first = `${month}-01`;
  const start = addDays(first, -utc(first).getUTCDay());
  const step = months ? 12 : 1;
  const stuck = (n: number) => months ? (n < 0 ? year <= min.slice(0, 4) : year >= max.slice(0, 4)) : (n < 0 ? month <= min.slice(0, 7) : month >= max.slice(0, 7));
  const turn = (n: number) => (
    <button type="button" tabIndex={-1} className="pick-turn" disabled={stuck(n)} onClick={() => { setWords(''); go(addMonths(at, n * step)); }} aria-label={`${n < 0 ? 'Previous' : 'Next'} ${months ? 'year' : 'month'}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={n < 0 ? 'M14.5 6l-6 6 6 6' : 'M9.5 6l6 6-6 6'} fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
    </button>
  );

  return (
    <>
      <button ref={field} type="button" id={id} className={`pick ${value ? '' : 'is-empty'}`} role="combobox" aria-haspopup="grid" aria-expanded={open} aria-controls={`${id}-cal`} aria-required={required}
        aria-activedescendant={open && !months ? `${id}-${at}` : undefined} onClick={() => { if (open) setOpen(false); else show(); }} onKeyDown={keys} onBlur={e => { setOpen(false); onBlur?.(e); }} {...aria}>
        <span>{value ? say(value, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'Choose a date'}</span>
        <svg className="pick-cal-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14v12H3zM3 8.5h14M6.5 2.5V5M13.5 2.5V5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
      </button>
      {open && (
        <Panel of={panel} className="pick-cal">
          {computer && (
            <p className="pick-say" data-on={words ? '' : undefined} role="status">
              {!words ? <><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 5.5h15v9h-15zM5.5 8.5h.01M8.5 8.5h.01M11.5 8.5h.01M14.5 8.5h.01M6.5 11.7h7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg><u /><span>Type it: “second Saturday in June”</span></> : <><strong>{words}</strong><u />{outside ? <em>{heard!.iso > max ? 'Past our booking dates' : 'Already passed'}</em> : heard?.day ? <em>Press Enter</em> : null}</>}
            </p>
          )}
          <Months min={min} max={max} month={month} onPick={m => { setMonths(false); setWords(''); go(addMonths(at, (+m.slice(0, 4) - +month.slice(0, 4)) * 12 + +m.slice(5) - +month.slice(5))); }} />
          <div className="pick-head">
            {turn(-1)}
            <button type="button" tabIndex={-1} className="pick-title" onClick={() => setMonths(m => !m)} aria-label={months ? 'Back to the days' : 'Choose a month and year'}>
              {months ? year : say(first, { month: 'long', year: 'numeric' })}<Arrow />
            </button>
            {turn(1)}
          </div>
          {months && (
            <div className="pick-year" role="group" aria-label="Year">
              {Array.from({ length: +max.slice(0, 4) - +min.slice(0, 4) + 1 }, (_, i) => String(+min.slice(0, 4) + i)).map(y => (
                <button key={y} type="button" tabIndex={-1} aria-pressed={y === year} onClick={() => { setWords(''); go(addMonths(at, (+y - +year) * 12)); }}>{y}</button>
              ))}
            </div>
          )}
          {months ? (
            <div className="pick-months">
              {Array.from({ length: 12 }, (_, i) => {
                const m = `${year}-${String(i + 1).padStart(2, '0')}`;
                return <button key={m} type="button" tabIndex={-1} disabled={m < min.slice(0, 7) || m > max.slice(0, 7)} className={m === value.slice(0, 7) ? 'is-chosen' : ''} onClick={() => { go(addMonths(at, i + 1 - Number(at.slice(5, 7)))); setMonths(false); }}>{say(`${m}-01`, { month: 'short' })}</button>;
              })}
            </div>
          ) : (
            <div id={`${id}-cal`} key={month} className="pick-grid" data-dir={from.current.slice(0, 7) < month ? 'on' : from.current.slice(0, 7) > month ? 'back' : undefined} role="grid" aria-label={say(first, { month: 'long', year: 'numeric' })} onPointerLeave={() => setPeek('')}>
              <div role="row" className="pick-week pick-days">{DAYS.map(d => <span key={d} role="columnheader" aria-label={d}>{d.slice(0, 2)}</span>)}</div>
              {Array.from({ length: 6 }, (_, w) => ( // always six rows, so nothing jumps between months
                <div key={w} role="row" className="pick-week">
                  {DAYS.map((_, i) => {
                    const d = addDays(start, w * 7 + i);
                    if (d.slice(0, 7) !== month) return <span key={d} role="gridcell" className="pick-gap" />;
                    const off = d < min || d > max, day = holidayOn(d);
                    return (
                      <span key={d} id={`${id}-${d}`} role="gridcell" aria-selected={d === value} aria-disabled={off || undefined} aria-label={`${say(d, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}${day ? `, ${day}` : ''}`}
                        className={`pick-day ${d === at ? 'is-at' : ''} ${d === value ? 'is-chosen' : ''} ${off ? 'is-off' : ''}`} data-holiday={day && !off ? '' : undefined}
                        onPointerMove={e => { if (e.pointerType === 'mouse' && !off && peek !== d) setPeek(d); }} onClick={() => pick(d, !computer)}>{Number(d.slice(8))}</span>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
          {!months && <Evening iso={peek || at} today={min} />}
          {!computer && <button type="button" className="pick-done" disabled={!value} onClick={() => setOpen(false)}>{value ? `Use ${say(value, { weekday: 'short', month: 'short', day: 'numeric' })}` : 'Tap a day'}</button>}
        </Panel>
      )}
    </>
  );
}

const clock = (h: number, m: number) => `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
/** Every half hour, starting at noon, so evening times come first. */
const TIMES: PickGroup[] = [{
  options: [{ value: '', label: 'Not sure yet' }, ...Array.from({ length: 48 }, (_, i) => {
    const h = (12 + Math.floor(i / 2)) % 24, m = (i % 2) * 30;
    return { value: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, label: clock(h, m) };
  })],
}];

export function PickTime({ id, value, onChange, onBlur, ...aria }: Field) {
  const computer = useComputer();
  if (!computer) return <input id={id} type="time" step={900} value={value} onChange={e => onChange(e.target.value)} onBlur={onBlur} {...aria} />;
  return <PickList id={id} value={value} onChange={onChange} onBlur={onBlur} groups={TIMES} {...aria} />;
}
