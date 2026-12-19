import { useId } from 'react';
import { useNewsletter } from '../lib/useNewsletter';

/* Mailing-list sign-up (posts through lib/useNewsletter). Email is the only
   required field; first name is optional so emails can say hello by name.
   The hidden "website" field is a honeypot for bots. */

type Copy = { label?: string; title?: string; sub?: string; button?: string; done?: string };

export default function NewsletterSignup({
  id = 'newsletter',
  label = 'Mailing List',
  title = 'Hear new music first',
  sub = 'New releases, mixes and show dates, straight from DJ DX and Julie.',
  button = 'Join the list',
  done = 'You’re on the list. Thank you for listening.',
}: { id?: string } & Copy) {
  const uid = useId();
  const { status, message, submit } = useNewsletter();

  return (
    <section id={id} className="ss-section nl" aria-labelledby={`${uid}-h`}>
      <div className="nl-text">
        <p className="ss-section-label">{label}</p>
        <h2 id={`${uid}-h`} className="nl-title">{title}</h2>
        <p className="nl-sub">{sub}</p>
      </div>

      {status === 'done' ? (
        <p className="nl-done" role="status">{done}</p>
      ) : (
        <form className="nl-form" onSubmit={submit}>
          <div className="nl-fields">
            <label className="nl-field">
              <span>First name <em>(optional)</em></span>
              <input name="firstName" type="text" autoComplete="given-name" maxLength={60} />
            </label>
            <label className="nl-field">
              <span>Email</span>
              <input name="email" type="email" autoComplete="email" required maxLength={254} />
            </label>
            <label className="nl-hp" aria-hidden="true">
              Website <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
            <button type="submit" className="ss-hero-btn nl-btn" disabled={status === 'sending'}>
              {status === 'sending' ? 'Joining…' : button}
            </button>
          </div>
          <p className="nl-fine">
            Unsubscribe any time with one click. We never share your email. <a href="/privacy#use">Privacy</a>
          </p>
          {status === 'error' && <p className="nl-error" role="alert">{message}</p>}
        </form>
      )}
    </section>
  );
}
