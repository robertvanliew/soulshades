import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import './pick.css';

/* Our own drop-down (PickList) and calendar (PickDate), so an open menu looks
   like the site in every browser. Only on computers: phones and tablets keep
   their own pickers, which are easier with a thumb, and so does the page
   before it loads. The focus never leaves the field, so forms and pop-ups
   around it notice nothing. */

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
    p.style.top = `${below >= h || below >= above ? f.bottom + 6 : Math.max(8, f.top - h - 6)}px`;
    p.style.left = `${Math.max(8, Math.min(f.left, window.innerWidth - p.offsetWidth - 8))}px`;
  }, [minWidth]);

  useLayoutEffect(() => {
    if (!open) return;
    const p = panel.current!;
    p.showPopover?.();
    place();
    const out = (e: PointerEvent) => { const t = e.target as Node; if (!p.contains(t) && !field.current?.contains(t)) setOpen(false); };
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

export function PickDate({ id, value, onChange, min, max, required, onBlur, ...aria }: Field & { min: string; max: string }) {
  const computer = useComputer();
  const { open, setOpen, field, panel, place } = usePanel(336);
  const [at, setAt] = useState(value || min);
  const [months, setMonths] = useState(false);
  useLayoutEffect(() => { if (open) place(); }, [open, at, months, place]);

  if (!computer) return <input id={id} type="date" min={min} max={max} required={required} value={value} onChange={e => onChange(e.target.value)} onBlur={onBlur} {...aria} />;

  const go = (iso: string) => setAt(iso < min ? min : iso > max ? max : iso);
  const show = () => { go(value || min); setMonths(false); setOpen(true); };
  const pick = (iso: string) => { if (iso < min || iso > max) return; onChange(iso); setOpen(false); };
  const keys = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey) return;
    const day = utc(at).getUTCDay();
    const to = {
      ArrowLeft: () => addDays(at, -1), ArrowRight: () => addDays(at, 1), ArrowUp: () => addDays(at, -7), ArrowDown: () => addDays(at, 7),
      Home: () => addDays(at, -day), End: () => addDays(at, 6 - day),
      PageUp: () => addMonths(at, e.shiftKey ? -12 : -1), PageDown: () => addMonths(at, e.shiftKey ? 12 : 1),
    }[e.key];
    if (to && open) { e.preventDefault(); setMonths(false); go(to()); }
    else if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); show(); }
    else if (open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(at); }
    else if (!open && value && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault(); onChange(''); }
  };

  const year = at.slice(0, 4), month = at.slice(0, 7), first = `${month}-01`;
  const start = addDays(first, -utc(first).getUTCDay());
  const count = utc(addDays(addMonths(first, 1), -1)).getUTCDate();
  const weeks = Math.ceil((utc(first).getUTCDay() + count) / 7);
  const step = months ? 12 : 1;
  const stuck = (n: number) => months ? (n < 0 ? year <= min.slice(0, 4) : year >= max.slice(0, 4)) : (n < 0 ? month <= min.slice(0, 7) : month >= max.slice(0, 7));
  const turn = (n: number) => (
    <button type="button" tabIndex={-1} className="pick-turn" disabled={stuck(n)} onClick={() => go(addMonths(at, n * step))} aria-label={`${n < 0 ? 'Previous' : 'Next'} ${months ? 'year' : 'month'}`}>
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
          <div className="pick-head">
            {turn(-1)}
            <button type="button" tabIndex={-1} className="pick-title" onClick={() => setMonths(m => !m)} aria-label={months ? 'Back to the days' : 'Choose a month'}>
              {months ? year : say(first, { month: 'long', year: 'numeric' })}<Arrow />
            </button>
            {turn(1)}
          </div>
          {months ? (
            <div className="pick-months">
              {Array.from({ length: 12 }, (_, i) => {
                const m = `${year}-${String(i + 1).padStart(2, '0')}`;
                return <button key={m} type="button" tabIndex={-1} disabled={m < min.slice(0, 7) || m > max.slice(0, 7)} className={m === value.slice(0, 7) ? 'is-chosen' : ''} onClick={() => { go(addMonths(at, i + 1 - Number(at.slice(5, 7)))); setMonths(false); }}>{say(`${m}-01`, { month: 'short' })}</button>;
              })}
            </div>
          ) : (
            <div id={`${id}-cal`} role="grid" aria-label={say(first, { month: 'long', year: 'numeric' })}>
              <div role="row" className="pick-week pick-days">{DAYS.map(d => <span key={d} role="columnheader" aria-label={d}>{d.slice(0, 2)}</span>)}</div>
              {Array.from({ length: weeks }, (_, w) => (
                <div key={w} role="row" className="pick-week">
                  {DAYS.map((_, i) => {
                    const d = addDays(start, w * 7 + i);
                    if (d.slice(0, 7) !== month) return <span key={d} role="gridcell" />;
                    const off = d < min || d > max;
                    return (
                      <span key={d} id={`${id}-${d}`} role="gridcell" aria-selected={d === value} aria-disabled={off || undefined} aria-label={say(d, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                        className={`pick-day ${d === at ? 'is-at' : ''} ${d === value ? 'is-chosen' : ''} ${off ? 'is-off' : ''}`} onClick={() => pick(d)}>{Number(d.slice(8))}</span>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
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
