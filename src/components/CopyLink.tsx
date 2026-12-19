import { useState } from 'react';

/** Copies a link and says so. `icon` shows only the symbol (the label is still read aloud). */
export default function CopyLink({ url, label = 'Copy link', icon }: { url: string; label?: string; icon?: boolean }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setState('done'); } catch { setState('failed'); }
    setTimeout(() => setState('idle'), 2000);
  };
  const said = state === 'done' ? 'Link copied' : state === 'failed' ? 'Copying is blocked in this browser' : '';
  return (
    <span className="cpl-wrap">
      <button type="button" className="cpl" data-icon={icon || undefined} data-done={state === 'done' || undefined} onClick={copy} aria-label={label} title={icon ? label : undefined}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {state === 'done' ? <path d="M4.5 12.5l5 5L19.5 7" /> : <path d="M10 13.5a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.4 1.4M14 10.5a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.4-1.4" />}
        </svg>
        {!icon && <span>{said || label}</span>}
      </button>
      <span className="mv-sr" role="status">{said}</span>
    </span>
  );
}
