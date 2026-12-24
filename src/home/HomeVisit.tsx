import { useMemo, useState, type FormEvent } from 'react';
import { EVENT_GROUPS } from '../lib/eventTypes';
import { PickDate, PickList } from '../components/Pick';
import { maxEventDate, todayNY } from '../lib/inquiryRules';

/* Plan your night: the museum's ticket bar, rebuilt for a booking. Pick the
   kind of event and the date, and the inquiry form opens with both filled in.
   Under it, the facts a host needs first. Every fact is already on the site
   (roster.ts, FAQ, llms.txt): the price, the area, the shape of a night, the
   reply time. The event types match the form's own list exactly. */

const FACTS: { title: string; body: React.ReactNode }[] = [
  { title: 'The duo from $3,500', body: <>A DJ set with live violin, keys and vocals. Every inquiry gets a written quote. <a href="#services">See every format</a></> },
  { title: 'Based in New York City', body: <>Westchester, Long Island, Northern New Jersey and Fairfield County, and further by arrangement.</> },
  { title: 'Cocktail hour to the last dance', body: <>Violin and keys while guests arrive, then a DJ set with violin for dancing.</> },
  { title: 'A reply within 24 to 48 hours', body: <>Every inquiry reaches both of us.</> },
];

export default function HomeVisit() {
  const [type, setType] = useState('');
  const [date, setDate] = useState('');
  const today = useMemo(() => todayNY(), []);
  const latest = useMemo(() => maxEventDate(), []);

  const go = (e: FormEvent) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('ss:plan', { detail: { eventType: type, eventDate: date } }));
    const target = document.getElementById('ss-booking');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section className="mx-visit" aria-labelledby="mx-visit-title">
      <div className="mx-visit-panel">
      <form className="mx-plan" onSubmit={go}>
        <h2 className="mx-plan-title" id="mx-visit-title">Plan your night</h2>
        <div className="mx-plan-field">
          <label htmlFor="mx-plan-type">Event</label>
          <PickList id="mx-plan-type" placeholder="Choose a type" groups={EVENT_GROUPS} value={type} onChange={setType} />
        </div>
        <div className="mx-plan-field">
          <label htmlFor="mx-plan-date">Date</label>
          <PickDate id="mx-plan-date" min={today} max={latest} value={date} onChange={setDate} />
        </div>
        <button type="submit" className="mx-btn mx-btn--solid mx-plan-go">
          Check your date
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
        </button>
      </form>

      <dl className="mx-visit-facts">
        {FACTS.map(f => (
          <div key={f.title}>
            <dt>{f.title}</dt>
            <dd>{f.body}</dd>
          </div>
        ))}
      </dl>
      </div>
    </section>
  );
}
