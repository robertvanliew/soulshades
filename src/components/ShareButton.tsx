import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../lib/analytics';
import { shareText, shareUrl, type MediaSlug } from '../data/media';

/* Shares one photo or video, or with page, a whole page. Phones get their
   own share sheet (Messages, Instagram, AirDrop…); computers get a short
   menu. A photo's link is its /share/ address, so the preview shows that
   photo and what it is; a page's link is the page, with its own preview. */
const enc = encodeURIComponent;
const PLACES: [string, (url: string, text: string) => string][] = [
  ['Email', (u, t) => `mailto:?subject=${enc(t)}&body=${enc(`${t}\n\n${u}`)}`],
  ['WhatsApp', (u, t) => `https://wa.me/?text=${enc(`${t} ${u}`)}`],
  ['Facebook', u => `https://www.facebook.com/sharer/sharer.php?u=${enc(u)}`],
  ['LinkedIn', u => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(u)}`],
  ['X', (u, t) => `https://x.com/intent/post?text=${enc(t)}&url=${enc(u)}`],
];

type Props = { icon?: boolean; className?: string } & ({ slug: MediaSlug; page?: never } | { page: { url: string; text: string }; slug?: never });

export default function ShareButton({ slug, page, icon, className = 'cpl' }: Props) {
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState(false);
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const url = page ? page.url : shareUrl(slug!), text = page ? page.text : shareText(slug!);
  const what = page ? { event: 'page_share', key: 'page', id: new URL(url).pathname } : { event: 'photo_share', key: 'photo', id: slug! };
  const track = (via: string) => trackEvent(what.event, { [what.key]: what.id, via });

  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    document.addEventListener('pointerdown', out);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc); };
  }, [open]);

  const share = async () => {
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      track('device');
      try { await navigator.share({ title: text, text, url }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    // Open under the button, towards whichever side has room (a page's Share sits at the left of its row).
    const r = btn.current?.getBoundingClientRect();
    setLeft(!!r && (r.right < 240 || (!!page && r.left + 200 < window.innerWidth)));
    setOpen(v => !v);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => { setCopied(false); setOpen(false); }, 1100); } catch { /* the link is also in the email option */ }
    track('copy');
  };

  return (
    <span className="shr" ref={root} data-open={open || undefined} onKeyDown={e => { if (open && e.key !== 'Escape') e.stopPropagation(); }}>
      <button ref={btn} type="button" className={className} data-icon={icon || undefined} onClick={share} aria-expanded={open} aria-label={page ? 'Share this page' : `Share: ${text}`} title={icon ? 'Share' : undefined}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5" /></svg>
        {!icon && <span>Share</span>}
      </button>
      {open && (
        <span className="shr-menu" data-left={left || undefined}>
          <button type="button" onClick={copy}>{copied ? 'Link copied' : 'Copy link'}</button>
          {PLACES.map(([name, to]) => (
            <a key={name} href={to(url, text)} {...(name === 'Email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })} onClick={() => { track(name.toLowerCase()); setOpen(false); }}>{name}</a>
          ))}
        </span>
      )}
      <span className="mv-sr" role="status">{copied ? 'Link copied' : ''}</span>
    </span>
  );
}
