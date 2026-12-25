import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import MessageForm, { TOPICS, type Topic } from './MessageForm';

/* The form's code comes after the page is up, so it never holds the page back. */
const loadForm = () => import('./BookingForm');
const BookingForm = lazy(loadForm);

export const BOOKING_EMAIL = 'bookings@soulshadesmusic.com';

type View = { mode: 'booking'; service: string; eventType?: string; eventDate?: string; message?: string } | { mode: 'message'; topic: Topic; message: string };
type Ctx = { book: (service?: string, eventType?: string, eventDate?: string, message?: string) => void; write: (topic: Topic, message?: string) => void };
const Ctx = createContext<Ctx>({ book: () => {}, write: () => {} });

/** Opens the booking form in a pop-up from anywhere on the site. */
export const useBookingDialog = () => useContext(Ctx).book;

/* Wraps every route (src/routes.tsx), so any page can open the pop-up. */
export function BookingDialogProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>({ mode: 'booking', service: '' });
  // The openers aren't Radix triggers, so remember which one was used and
  // hand focus back to it on close: keyboard users keep their place.
  const opener = useRef<HTMLElement | null>(null);
  const show = useCallback((v: View) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setView(v);
    setOpen(true);
  }, []);
  const [ctx] = useState<Ctx>(() => ({
    book: (service, eventType, eventDate, message) => show({ mode: 'booking', service: typeof service === 'string' ? service : '', eventType, eventDate, message }),
    write: (topic, message = '') => show({ mode: 'message', topic, message }),
  }));
  const booking = view.mode === 'booking';
  useEffect(() => {
    const t = setTimeout(loadForm, 2500);
    return () => clearTimeout(t);
  }, []);

  return (
    <Ctx.Provider value={ctx}>
      {children}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="bd-overlay" />
          <Dialog.Content
            className="bd-panel"
            aria-describedby="bd-desc"
            onCloseAutoFocus={(e) => {
              if (opener.current?.isConnected) {
                e.preventDefault();
                opener.current.focus();
              }
            }}
          >
            <div className="bd-head">
              <div>
                <Dialog.Title className="bd-title">{booking ? 'Book Soul Shades' : TOPICS[view.topic].title}</Dialog.Title>
                <Dialog.Description id="bd-desc" className="bd-desc">
                  {booking ? 'Tell us about your event. We reply within 24–48 hours.' : TOPICS[view.topic].desc}
                </Dialog.Description>
                <button type="button" className="bd-switch" onClick={() => setView(booking ? { mode: 'message', topic: 'general', message: '' } : { mode: 'booking', service: '' })}>
                  {booking ? 'Not about an event? Send a message' : 'Planning an event? Use the booking form'}
                </button>
              </div>
              <Dialog.Close className="bd-close" aria-label="Close form">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <line x1="5" y1="5" x2="19" y2="19" /><line x1="19" y1="5" x2="5" y2="19" />
                </svg>
              </Dialog.Close>
            </div>
            {booking
              ? <Suspense fallback={<p className="bd-desc" role="status">Opening the form…</p>}><BookingForm autoFocus key={`${view.service}|${view.eventType ?? ''}|${view.eventDate ?? ''}|${view.message ?? ''}`} initialService={view.service} initialEventType={view.eventType} initialEventDate={view.eventDate} initialMessage={view.message} /></Suspense>
              : <MessageForm key={view.topic} topic={view.topic} initialMessage={view.message} />}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Ctx.Provider>
  );
}

/** An email address that opens the form. It stays a real mailto link, so it
    still works before the page's script loads and can be copied or opened in
    a mail app with a modifier key. No topic means the booking form. */
export function MailLink({ to = BOOKING_EMAIL, topic, message, className, children, 'aria-label': label }: { to?: string; topic?: Topic; message?: string; className?: string; children?: ReactNode; 'aria-label'?: string }) {
  const { book, write } = useContext(Ctx);
  const query = topic && message ? `?subject=${encodeURIComponent(TOPICS[topic].label)}&body=${encodeURIComponent(message)}` : '';
  return (
    <a
      href={`mailto:${to}${query}`}
      className={className}
      aria-label={label}
      aria-haspopup="dialog"
      onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        e.currentTarget.focus();
        if (topic) write(topic, message); else book();
      }}
    >
      {children ?? to}
    </a>
  );
}
