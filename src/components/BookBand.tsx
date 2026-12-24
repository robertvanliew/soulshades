import { useMemo, useState, type FormEvent } from 'react';
import { EVENT_GROUPS } from '../lib/eventTypes';
import { maxEventDate, todayNY } from '../lib/inquiryRules';
import { PickDate, PickList } from './Pick';
import { useBookingDialog } from './BookingDialog';

/* The end of every page: pick the date here and the booking form opens with
   it, and the kind of event, already filled in. */
export default function BookBand({ title, text, service = 'duo-dj-violin', eventType = '' }: { title: string; text: string; service?: string; eventType?: string }) {
  const book = useBookingDialog();
  const [type, setType] = useState(eventType);
  const [date, setDate] = useState('');
  const today = useMemo(() => todayNY(), []);
  const latest = useMemo(() => maxEventDate(), []);
  const go = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.querySelector<HTMLElement>('[type=submit]')?.focus();
    book(service, type, date);
  };

  return (
    <section className="bb pg-night" aria-labelledby="bb-title">
      <div className="bb-in">
        <h2 id="bb-title">{title}</h2>
        <p className="bb-text">{text}</p>
        <form className="bb-form" onSubmit={go}>
          <div>
            <label htmlFor="bb-type">Event</label>
            <PickList id="bb-type" placeholder="Choose a type" groups={EVENT_GROUPS} value={type} onChange={setType} />
          </div>
          <div>
            <label htmlFor="bb-date">Date</label>
            <PickDate id="bb-date" min={today} max={latest} value={date} onChange={setDate} />
          </div>
          <button type="submit" aria-haspopup="dialog">Check your date</button>
        </form>
      </div>
    </section>
  );
}
