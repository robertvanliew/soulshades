import { useEffect, useRef, useState } from 'react';

/* Sends a mailing-list sign-up to api/subscribe.ts. Shared by the full form
   (NewsletterSignup) and the one-line form in the footer. The time since the
   form appeared is sent so instant bot posts can be dropped quietly. */

type Status = 'idle' | 'sending' | 'done' | 'error';
const FAILED = 'Something went wrong. Please try again in a moment.';

export function useNewsletter() {
  const shownAt = useRef(0);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  useEffect(() => { shownAt.current = Date.now(); }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;
    const form = new FormData(e.currentTarget);
    setStatus('sending');
    setMessage('');
    try {
      const r = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.get('email'),
          firstName: form.get('firstName') ?? '',
          honeypot: form.get('website'),
          elapsedMs: Date.now() - shownAt.current,
        }),
      });
      const data = await r.json().catch(() => ({})) as { message?: string };
      if (!r.ok) throw new Error(data.message || FAILED);
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error && err.message !== 'Failed to fetch' ? err.message : FAILED);
    }
  }
  return { status, message, submit };
}
