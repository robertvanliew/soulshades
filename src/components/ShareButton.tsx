import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../lib/analytics';
import { shareText, shareUrl, type MediaSlug } from '../data/media';

/* Shares one photo or video. Phones get their own share sheet (Messages,
   Instagram, AirDrop…); computers get a short menu. The link is the photo's
   /share/ address, so the preview shows that photo and what it is. */
const enc = encodeURIComponent;
const PLACES: [string, (url: string, text: string) => string][] = [
  ['Email', (u, t) => `mailto:?subject=${enc(t)}&body=${enc(`${t}\n\n${u}`)}`],
  ['WhatsApp', (u, t) => `https://wa.me/?text=${enc(`${t} ${u}`)}`],
  ['Facebook', u => `https://www.facebook.com/sharer/sharer.php?u=${enc(u)}`],
  ['LinkedIn', u => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(u)}`],
  ['X', (u, t) => `https://x.com/intent/post?text=${enc(t)}&url=${enc(u)}`],
];

export default function ShareButton({ slug, icon, className = 'cpl' }: { slug: MediaSlug; icon?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState(false);
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const url = shareUrl(slug), text = shareText(slug);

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
      trackEvent('photo_share', { photo: slug, via: 'device' });
      try { await navigator.share({ title: text, text, url }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    setLeft((btn.current?.getBoundingClientRect().right ?? 999) < 240);
    setOpen(v => !v);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => { setCopied(false); setOpen(false); }, 1100); } catch { /* the link is also in the email option */ }
    trackEvent('photo_share', { photo: slug, via: 'copy' });
  };

  return (
    <span className="shr" ref={root} data-open={open || undefined} onKeyDown={e => { if (open && e.key !== 'Escape') e.stopPropagation(); }}>
      <button ref={btn} type="button" className={className} data-icon={icon || undefined} onClick={share} aria-expanded={open} aria-label={`Share: ${text}`} title={icon ? 'Share' : undefined}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5" /></svg>
        {!icon && <span>Share</span>}
      </button>
      {open && (
        <span className="shr-menu" data-left={left || undefined}>
          <button type="button" onClick={copy}>{copied ? 'Link copied' : 'Copy link'}</button>
          {PLACES.map(([name, to]) => (
            <a key={name} href={to(url, text)} {...(name === 'Email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })} onClick={() => { trackEvent('photo_share', { photo: slug, via: name.toLowerCase() }); setOpen(false); }}>{name}</a>
          ))}
        </span>
      )}
      <span className="mv-sr" role="status">{copied ? 'Link copied' : ''}</span>
    </span>
  );
}
