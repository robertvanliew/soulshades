import { useEffect, useRef, useState } from 'react';
import { viralShorts, type ViralShort } from '../data/viralShorts';

/* Trending TikToks. Each card is TikTok's own player, so its cover picture is
   the real one from the post and it plays in place. The player loads when the
   section comes near the screen. TikTok sometimes refuses a player (it says
   "ready", then sends an error), so the card's own face, drawn from the post's
   numbers, stays up until the player has held for a moment, and stays for good
   if it fails, linking to the post instead. A card is never blank. */

const TikTokGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
  </svg>
);
const External = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="7" y1="17" x2="17" y2="7" /><polyline points="8 7 17 7 17 16" />
  </svg>
);

const count = (v: string) => parseFloat(v) * (v.endsWith('M') ? 1e6 : v.endsWith('K') ? 1e3 : 1);
const videoUrl = (id: string) => `https://www.tiktok.com/@soulshadesmusic/video/${id}`;
const playerUrl = (id: string) =>
  `https://www.tiktok.com/player/v1/${id}?music_info=0&description=0&rel=0&native_context_menu=0&controls=1&progress_bar=1`;

/** TikTok's player reports over postMessage. */
function readTikTok(e: MessageEvent): 'ready' | 'error' | null {
  if (!/^https:\/\/(www\.)?tiktok\.com$/.test(e.origin)) return null;
  let d: unknown = e.data;
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch { return null; } }
  if (!d || typeof d !== 'object') return null;
  const m = d as { type?: string; ['x-tiktok-player']?: boolean };
  if (!m['x-tiktok-player']) return null;
  if (m.type === 'onError' || m.type === 'onPlayerError') return 'error';
  return m.type === 'onPlayerReady' ? 'ready' : null;
}

function ShortCard({ s, near }: { s: ViralShort; near: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [state, setState] = useState<'waiting' | 'live' | 'refused'>('waiting');

  useEffect(() => {
    if (!near) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const onMsg = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      const sig = readTikTok(e);
      if (sig === 'error') { clearTimeout(t); setState('refused'); }
      if (sig === 'ready') { clearTimeout(t); t = setTimeout(() => setState('live'), 900); }
    };
    window.addEventListener('message', onMsg);
    return () => { window.removeEventListener('message', onMsg); clearTimeout(t); };
  }, [near]);

  return (
    <article className={`tt is-${state}`}>
      <div className="tt-frame">
        {near && state !== 'refused' && (
          <iframe
            ref={frame}
            src={playerUrl(s.id)}
            title={`TikTok video by Soul Shades: ${s.label}`}
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            tabIndex={state === 'live' ? 0 : -1}
          />
        )}
        {state !== 'live' && (
          <a className="tt-face" href={videoUrl(s.id)} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${s.label} on TikTok`}>
            <span className="tt-face-top"><TikTokGlyph /> Watch on TikTok</span>
            <span className="tt-face-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4.5v15L20 12z" fill="currentColor" /></svg></span>
            <span className="tt-face-name">{s.views}</span>
          </a>
        )}
      </div>
      <h3 className="tt-name">{s.label}</h3>
      <p className="tt-stats"><strong>{s.views} views</strong><span>{s.likes} likes</span><span>{s.comments} comments</span></p>
      <a className="tt-link" href={videoUrl(s.id)} target="_blank" rel="noopener noreferrer">Open on TikTok <External /></a>
    </article>
  );
}

export default function ViralMomentsSection() {
  const row = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [lead, ...rest] = [...viralShorts].sort((a, b) => count(b.views) - count(a.views));

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="mx-tt" id="viral" aria-labelledby="shorts-title">
      <div className="mx-tt-grid" ref={row}>
        <div className="mx-tt-lead"><ShortCard s={lead} near={near} /></div>
        <div className="mx-tt-side">
          <h2 className="mx-night-h2" id="shorts-title">{lead.views} views on TikTok</h2>
          <p className="mx-tt-sub">
            House, hip-hop and live violin, blended by DJ DX and Julie Schatz. One Soul Shades clip alone has been
            watched {lead.views.replace('M', ' million')} times.
          </p>
          <div className="mx-tt-rest">{rest.map(s => <ShortCard key={s.id} s={s} near={near} />)}</div>
        </div>
      </div>
    </section>
  );
}
