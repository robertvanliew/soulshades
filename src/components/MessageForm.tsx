import GrowBox from './GrowBox';
import { useId, useRef, useState, type FormEvent } from 'react';
import { LIMITS, suggestEmail, validateField, type FieldKey, type InquiryInput } from '../lib/inquiryRules';
import Turnstile, { TURNSTILE_SITE_KEY, type TurnstileHandle } from './Turnstile';

/* The short form: press, licensing, privacy and order questions, where a date,
   venue and times would make no sense. It posts to the same endpoint as the
   booking form with kind: 'message'. */

const FORMSPREE = 'https://formspree.io/f/moedjlng';
export const TOPICS = {
  general: { title: 'Send us a message', desc: 'Anything that isn’t a booking. We reply within 24–48 hours.', label: 'General question', to: 'hello@soulshadesmusic.com' },
  press: { title: 'Press and media', desc: 'Interviews, print-resolution photos, or anything else for coverage.', label: 'Press', to: 'hello@soulshadesmusic.com' },
  license: { title: 'Request a license', desc: 'Tell us which picture, where it will appear and for how long.', label: 'Photo or video license', to: 'bookings@soulshadesmusic.com' },
  privacy: { title: 'Privacy and terms', desc: 'Questions about your data or our terms.', label: 'Privacy or terms', to: 'hello@soulshadesmusic.com' },
  order: { title: 'Help with your order', desc: 'Use the email address you paid with and we’ll send fresh links.', label: 'Music order', to: 'bookings@soulshadesmusic.com' },
} as const;
export type Topic = keyof typeof TOPICS;

type Key = Extract<FieldKey, 'name' | 'email' | 'message'>;
const KEYS: Key[] = ['name', 'email', 'message'];
const NONE: InquiryInput = { name: '', email: '', phone: '', eventType: '', eventDate: '', eventStartTime: '', eventEndTime: '', location: '', message: '' };

export default function MessageForm({ topic, initialMessage = '' }: { topic: Topic; initialMessage?: string }) {
  const uid = useId();
  const form = useRef<HTMLFormElement>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const [mountedAt] = useState(() => Date.now());
  const [f, setF] = useState<InquiryInput>({ ...NONE, message: initialMessage });
  const [trap, setTrap] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [notice, setNotice] = useState<'failed' | 'wait' | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [botCheckDown, setBotCheckDown] = useState(false);
  const t = TOPICS[topic];

  const check = (k: Key, v = f) => {
    if (k === 'email' && !v.email.trim()) return 'We’ll need an email to reply to you.';
    if (k !== 'message') return validateField(k, v);
    const m = v.message.trim();
    if (m.length < 10) return 'Please tell us a little more.';
    if (m.length > LIMITS.message.max) return `Please keep your message under ${LIMITS.message.max.toLocaleString()} characters.`;
  };
  const set = (k: Key, v: string) => {
    const next = { ...f, [k]: v };
    setF(next);
    if (errors[k]) setErrors(e => ({ ...e, [k]: check(k, next) }));
  };
  const props = (k: Key) => ({
    id: `${uid}-${k}`, value: f[k], required: true,
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined,
    onBlur: () => { if (f[k].trim()) setErrors(e => ({ ...e, [k]: check(k) })); },
  });
  const err = (k: Key) => errors[k] && <p className="field-error" id={`${uid}-${k}-err`}><span aria-hidden="true">!</span>{errors[k]}</p>;
  const suggestion = errors.email ? null : suggestEmail(f.email.trim());

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setNotice(null);
    const bad = Object.fromEntries(KEYS.map(k => [k, check(k)]).filter(([, v]) => v)) as Partial<Record<Key, string>>;
    setErrors(bad);
    const first = KEYS.find(k => bad[k]);
    if (first) { form.current?.querySelector<HTMLElement>(`#${CSS.escape(`${uid}-${first}`)}`)?.focus(); return; }
    const elapsedMs = Date.now() - mountedAt;
    if (trap || elapsedMs < 2500) { setStatus('sent'); return; }
    if (TURNSTILE_SITE_KEY && !token && !botCheckDown) { setNotice('wait'); return; }

    setStatus('sending');
    const body = { name: f.name, email: f.email, message: f.message };
    let ok = false, limited = false;
    try {
      const res = await fetch('/api/booking', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'message', topic, ...body, honeypot: trap, elapsedMs, pageUrl: window.location.href, turnstileToken: token }),
      });
      ok = res.ok && (res.headers.get('content-type') ?? '').includes('json');
      limited = res.status === 429;
    } catch { /* offline or blocked: try the backup inbox below */ }
    if (!ok && !limited) {
      try {
        ok = (await fetch(FORMSPREE, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ _subject: `${t.label}: ${f.name}`, Topic: t.label, Name: f.name, email: f.email, Message: f.message, 'Sent from': window.location.href }),
        })).ok;
      } catch { /* shown below */ }
    }
    turnstile.current?.reset();
    setStatus(ok ? 'sent' : 'idle');
    if (!ok) setNotice('failed');
  };

  if (status === 'sent') return (
    <div className="booking-success" role="status">
      <div className="booking-success-icon" aria-hidden="true">✓</div>
      <h3>Message sent</h3>
      <p>Thank you. We’ll reply by email within 24–48 hours.</p>
    </div>
  );

  return (
    <form ref={form} className="booking-form" onSubmit={submit} noValidate>
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor={`${uid}-hp`}>Leave this field blank</label>
        <input id={`${uid}-hp`} name="bf-hp" type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} />
      </div>
      {notice && (
        <div className="form-notice" role="alert">
          {notice === 'wait'
            ? 'One moment while we confirm you’re not a bot, then press Send again.'
            : <>We couldn’t send that just now. Please try again in a few minutes, or write to <a href={`mailto:${t.to}`}>{t.to}</a>.</>}
        </div>
      )}
      <div className="form-row">
        <div className="form-field">
          <label htmlFor={`${uid}-name`}>Full name</label>
          <input {...props('name')} autoFocus type="text" name="name" autoComplete="name" placeholder="Jane Smith" maxLength={LIMITS.name.max} onChange={e => set('name', e.target.value)} />
          {err('name')}
        </div>
        <div className="form-field">
          <label htmlFor={`${uid}-email`}>Email</label>
          <input {...props('email')} type="email" name="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="jane@company.com" maxLength={LIMITS.email.max} onChange={e => set('email', e.target.value)} />
          {err('email')}
          {suggestion && <p className="field-hint">Did you mean <button type="button" className="field-suggest" onClick={() => set('email', suggestion)}>{suggestion}</button>?</p>}
        </div>
      </div>
      <div className="form-field">
        <label htmlFor={`${uid}-message`}>Message</label>
        <GrowBox {...props('message')} rows={6} maxLength={LIMITS.message.max} onChange={e => set('message', e.target.value)} />
        {err('message')}
      </div>
      <Turnstile ref={turnstile} onToken={setToken} onUnavailable={() => setBotCheckDown(true)} />
      <button type="submit" className="form-submit" disabled={status === 'sending'} aria-busy={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send Message'}</button>
      <p className="form-privacy">Your details are used only to reply to you, never shared or added to a mailing list.</p>
    </form>
  );
}
