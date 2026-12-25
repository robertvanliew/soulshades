import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { useBookingDialog } from './BookingDialog';
import Reveal from './Reveal';
import ShareButton from './ShareButton';
import SoundFilm from './SoundFilm';
import SoundBars from './SoundBars';
import { trackEvent } from '../lib/analytics';
import { responsive, small, webp } from '../lib/img';
import { copyrightLine, LICENSE_PATH } from '../lib/rights';
import { creditOf, ENTRIES, pagePath, eventOf, holderOf, media, PEOPLE, shareUrl, yearOf, type Media, type MediaSlug, type Point } from '../data/media';

/* The full-screen photo and video viewer. Wrap a group of tiles in
   <MediaGroup slugs=…>; any <MediaTile> inside opens it, and it steps through
   that group. The side panel (a sheet on phones) says what is in the picture,
   who is playing, where it was taken and who owns it. It opens with the
   photo's own `story` from media.ts.

   History: opening from a click adds one entry, so Back closes the viewer. A
   visitor who arrives on a shared #photo= link gets NO extra entry, so Back
   takes them straight back where they came from. Keep it that way: trapping
   the Back button is against Google's spam policies. */

const HASH = '#photo=';
const PHONE = '(max-width: 900px)';
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSlug = (s: string, list: readonly MediaSlug[]): s is MediaSlug => (list as readonly string[]).includes(s);

type VTDocument = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };

/** Runs `update` so the tile's picture and the viewer's picture become one moving object. */
function morph(el: HTMLElement | null, when: 'opening' | 'closing', update: () => void) {
  const doc = document as VTDocument;
  if (!el || !doc.startViewTransition || reducedMotion()) { update(); return; }
  const name = (v: string) => el.style.setProperty('view-transition-name', v);
  if (when === 'opening') name('ss-photo');
  const vt = doc.startViewTransition(() => {
    if (when === 'opening') name('');
    flushSync(update);
    if (when === 'closing') name('ss-photo');
  });
  vt.finished.finally(() => name(''));
}

function Icon({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
  );
}
const I = {
  close: 'M5 5l14 14M19 5L5 19',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  info: 'M12 11v6M12 7.5v.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  zoomIn: 'M11 7.5v7M7.5 11h7M20 20l-4-4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
  zoomOut: 'M7.5 11h7M20 20l-4-4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
};

const pointLabel = (p: Point) => (p.person ? PEOPLE[p.person].name : ENTRIES[p.entry!].name);
const pointKey = (p: Point) => p.person ?? p.entry!;

/* ── The picture, with zoom, pan and swipe ── */
function Stage({ m, active, onActive, onStep, onDismiss }: { m: Media; active: string | null; onActive: (k: string | null) => void; onStep: (d: number) => void; onDismiss: () => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const view = useRef({ z: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ x: number; y: number; z: number; vx: number; vy: number; gap: number; t: number } | null>(null);
  const moved = useRef(false);
  const [zoomed, setZoomed] = useState(false);
  const isImg = m.kind === 'img';

  const apply = useCallback((z: number, x: number, y: number, smooth: boolean) => {
    const el = frame.current;
    if (!el) return;
    z = Math.min(4, Math.max(1, z));
    const mx = (el.offsetWidth * (z - 1)) / 2, my = (el.offsetHeight * (z - 1)) / 2;
    x = Math.min(mx, Math.max(-mx, x));
    y = Math.min(my, Math.max(-my, y));
    view.current = { z, x, y };
    el.style.transition = smooth && !reducedMotion() ? 'transform 260ms cubic-bezier(0.23, 1, 0.32, 1)' : 'none';
    el.style.transform = z === 1 ? '' : `translate(${x}px, ${y}px) scale(${z})`;
    el.style.setProperty('--z', String(z));
    setZoomed(z > 1.01);
  }, []);

  /** Zoom towards a spot on the screen. */
  const zoomAt = useCallback((z: number, cx: number, cy: number, smooth = true) => {
    const el = frame.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const v = view.current;
    const next = Math.min(4, Math.max(1, z));
    const k = next / v.z;
    const dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
    apply(next, v.x - dx * (k - 1), v.y - dy * (k - 1), smooth);
  }, [apply]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, input') || (!isImg && e.pointerType === 'mouse')) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    start.current = { x: e.clientX, y: e.clientY, z: view.current.z, vx: view.current.x, vy: view.current.y, t: e.timeStamp, gap: pts.length === 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0 };
    moved.current = pts.length > 1;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length === 2 && s.gap && isImg) {
      const gap = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      zoomAt((s.z * gap) / s.gap, (pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2, false);
      return;
    }
    if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > 6) {
      if (!moved.current) e.currentTarget.setPointerCapture(e.pointerId);
      moved.current = true;
    }
    if (view.current.z > 1 && moved.current) apply(view.current.z, s.vx + e.clientX - s.x, s.vy + e.clientY - s.y, false);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    const single = pointers.current.size === 1;
    if (!pointers.current.delete(e.pointerId) || !s) return;
    if (pointers.current.size === 0) start.current = null;
    if (!single || s.gap || s.z > 1 || e.type === 'pointercancel') return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y, quick = Math.abs(dx) / Math.max(1, e.timeStamp - s.t) > 0.35;
    if (Math.abs(dx) > Math.abs(dy) * 1.4 && (Math.abs(dx) > 70 || (quick && Math.abs(dx) > 24))) onStep(dx < 0 ? 1 : -1);
    else if (dy > 110 && Math.abs(dy) > Math.abs(dx) * 1.4) onDismiss();
  };

  const ratio = { '--r': m.w / m.h, '--w': `${m.w}px`, backgroundImage: `url("${small(m.poster ?? m.src)}")` } as CSSProperties;
  return (
    <div className="mv-stage" data-zoomed={zoomed || undefined} data-kind={m.kind} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onClick={e => { if (e.target === e.currentTarget && !moved.current) onDismiss(); }}
      onDoubleClick={e => { if (isImg && !(e.target as HTMLElement).closest('button')) zoomAt(zoomed ? 1 : 2.4, e.clientX, e.clientY); }}
    >
      <div className="mv-frame" ref={frame} style={ratio}>
        {isImg
          ? <img {...responsive(m.src, '100vw')} alt={m.alt} width={m.w} height={m.h} draggable={false} />
          : <SoundFilm film={{ src: m.src, poster: webp(m.poster!), name: m.cap, alt: m.alt, w: m.w, h: m.h, seconds: m.seconds! }} autoPlay loop />}
        {isImg && m.points?.map(p => {
          const k = pointKey(p);
          return (
            <button key={k} type="button" className="mv-point" data-on={active === k || undefined} data-side={p.x > 55 ? 'left' : 'right'} style={{ left: `${p.x}%`, top: `${p.y}%` }}
              onClick={() => onActive(active === k ? null : k)} aria-pressed={active === k} aria-label={`Show ${pointLabel(p)}`}>
              <i aria-hidden="true" /><span aria-hidden="true">{pointLabel(p)}</span>
            </button>
          );
        })}
      </div>
      {isImg && (
        <div className="mv-zoom">
          <button type="button" className="mv-btn" onClick={() => apply(view.current.z - 0.8, view.current.x, view.current.y, true)} disabled={!zoomed} aria-label="Zoom out"><Icon d={I.zoomOut} /></button>
          <button type="button" className="mv-btn" onClick={() => apply(view.current.z + 0.8, view.current.x, view.current.y, true)} aria-label="Zoom in"><Icon d={I.zoomIn} /></button>
        </div>
      )}
    </div>
  );
}

/* ── The info panel ── */
function Panel({ slug, active, onActive, onBook }: { slug: MediaSlug; active: string | null; onActive: (k: string | null) => void; onBook: () => void }) {
  const m = media(slug);
  const ev = eventOf(m);
  const holder = holderOf(m);
  const [copied, setCopied] = useState<'credit' | 'link' | null>(null);
  const here = typeof window !== 'undefined' ? window.location.pathname : '';
  const shown = [...new Set([...(m.points ?? []).flatMap(p => (p.entry ? [p.entry] : [])), ...ev.entries])].map(id => ENTRIES[id]);
  const pointed = new Set((m.points ?? []).map(pointKey));

  const copy = async (what: 'credit' | 'link') => {
    const url = shareUrl(slug);
    try {
      await navigator.clipboard.writeText(what === 'link' ? url : `${m.kind === 'img' ? 'Photo' : 'Video'}: ${creditOf(m)}, ${url}`);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch { /* clipboard blocked: the credit is printed right there */ }
  };

  return (
    <div className="mv-info">
      <h2 className="mv-title">{m.cap}</h2>
      <p className="mv-when">{ev.date}<br />{ev.place}</p>
      {m.story.map(p => <p key={p} className="mv-story">{p}</p>)}

      {m.people && (
        <ul className="mv-people">
          {m.people.map(id => {
            const p = PEOPLE[id];
            return (
              <li key={id}>
                <a href={p.href} target="_blank" rel="noopener">
                  <img src={p.img} alt="" width={44} height={44} loading="lazy" />
                  <span><strong>{p.name}</strong>{p.role}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}

      <section>
        <h3>In the picture</h3>
        <ul className="mv-entries">
          {shown.map(en => (
            <li key={en.id} data-on={active === en.id || undefined} onPointerEnter={e => { if (e.pointerType === 'mouse' && pointed.has(en.id)) onActive(en.id); }}>
              <strong>{en.name}</strong>
              <span className="mv-meta">{en.meta}</span>
              <p>{en.note}</p>
              <p className="mv-links">
                {en.links.map(l => <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}</a>)}
                {m.kind === 'img' && pointed.has(en.id) && <button type="button" onClick={() => onActive(active === en.id ? null : en.id)}>{active === en.id ? 'Hide on photo' : 'Show on photo'}</button>}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>{m.kind === 'img' ? 'Photo record' : 'Video record'}</h3>
        <dl className="mv-record">
          <div><dt>Event</dt><dd>{ev.name}</dd></div>
          <div><dt>Date</dt><dd>{ev.date}</dd></div>
          <div><dt>Place</dt><dd>{ev.place}<br />{ev.area}</dd></div>
          {m.seconds && <div><dt>Length</dt><dd>{m.seconds} seconds</dd></div>}
          {m.sound && <div><dt>Sound</dt><dd>{m.sound} <a href="/get-up">Hear Get Up</a></dd></div>}
          <div><dt>Credit</dt><dd>{creditOf(m)}</dd></div>
          <div><dt>Rights</dt><dd>{m.courtesy ? 'Shown with permission. Not ours to license.' : copyrightLine(holder, yearOf(m))}</dd></div>
        </dl>
        <p className="mv-links">
          {!m.courtesy && <a href={`${LICENSE_PATH}?photo=${slug}#request`}>Request a license</a>}
          {here !== pagePath(slug) && <a href={pagePath(slug)}>{m.kind === 'video' ? 'Open the clip’s page' : 'Open the photo’s page'}</a>}
          <button type="button" onClick={() => copy('credit')}>{copied === 'credit' ? 'Credit copied' : 'Copy credit'}</button>
          <button type="button" onClick={() => copy('link')}>{copied === 'link' ? 'Link copied' : 'Copy link'}</button>
        </p>
        <p className="mv-sr" role="status">{copied ? 'Copied' : ''}</p>
      </section>

      <div className="mv-cta">
        <button type="button" className="ss-hero-btn" aria-haspopup="dialog" onClick={onBook}>Check Your Date</button>
        {here !== ev.href && <a href={ev.href} {...(ev.external ? { target: '_blank', rel: 'noopener' } : {})}>{ev.hrefLabel}</a>}
      </div>
    </div>
  );
}

/* ── The group: owns open / close / step ── */
const Open = createContext<(slug: MediaSlug, from?: HTMLElement | null) => void>(() => {});
/** Opens a photo in the surrounding MediaGroup. */
export const useOpenMedia = () => useContext(Open);

export function MediaGroup({ slugs, label, children }: { slugs: readonly MediaSlug[]; label: string; children: ReactNode }) {
  const [slug, setSlug] = useState<MediaSlug | null>(null);
  const [info, setInfo] = useState(true);
  const [active, setActive] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const pushed = useRef(false);
  const after = useRef<(() => void) | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const openBooking = useBookingDialog();
  const key = slugs.join();

  /** The tile's picture for an item, if it is on screen (so the morph has somewhere to land). */
  const tileOf = (s: MediaSlug) => {
    for (const el of root.current?.querySelectorAll<HTMLElement>(`[data-tile="${s}"]`) ?? []) {
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight && r.width) return el;
    }
    return null;
  };

  const open = useCallback((s: MediaSlug, from?: HTMLElement | null) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    morph(from ?? null, 'opening', () => { setSlug(s); setActive(null); setInfo(!window.matchMedia(PHONE).matches); });
    window.history.pushState({ ...window.history.state, ssPhoto: true }, '', HASH + s);
    pushed.current = true;
    trackEvent('photo_open', { photo: s });
  }, []);

  const finish = useCallback((s: MediaSlug | null) => {
    pushed.current = false;
    morph(s && tileOf(s), 'closing', () => setSlug(null));
    const run = after.current;
    after.current = null;
    if (run) setTimeout(run, 60);
  }, []);

  const close = useCallback((then?: () => void) => {
    after.current = then ?? null;
    if (pushed.current) { window.history.back(); return; } // popstate finishes it
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    finish(slug);
  }, [finish, slug]);

  // Shared links: open on arrival, without touching the history.
  useEffect(() => {
    const list = key.split(',') as MediaSlug[];
    const s = window.location.hash.startsWith(HASH) ? window.location.hash.slice(HASH.length) : '';
    if (!isSlug(s, list)) return;
    const id = requestAnimationFrame(() => { setSlug(s); setInfo(!window.matchMedia(PHONE).matches); });
    return () => cancelAnimationFrame(id);
  }, [key]);

  useEffect(() => {
    const onPop = () => {
      const h = window.location.hash;
      const s = h.startsWith(HASH) ? h.slice(HASH.length) : '';
      if (slug && s !== slug) finish(slug);
      else if (!slug && isSlug(s, key.split(',') as MediaSlug[])) { pushed.current = true; setSlug(s); } // Forward
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [slug, finish, key]);

  const index = slug ? slugs.indexOf(slug) : -1;
  const go = (s: MediaSlug) => {
    setSlug(s);
    setActive(null);
    window.history.replaceState(window.history.state, '', HASH + s);
  };
  const step = (d: number) => go(slugs[(index + d + slugs.length) % slugs.length]);

  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (el && strip.current) strip.current.scrollTo({ left: el.offsetLeft - strip.current.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [slug]);

  // The neighbours load early so stepping is instant.
  useEffect(() => {
    if (index < 0 || slugs.length < 2) return;
    for (const d of [1, -1]) {
      const n = media(slugs[(index + d + slugs.length) % slugs.length]);
      new Image().src = webp(n.poster ?? n.src);
    }
  }, [index, slugs]);

  const m = slug ? media(slug) : null;
  const panel = slug && (
    <aside key="panel" className="mv-panel" id="mv-panel" aria-label="About this picture" inert={!info}>
      <Panel key={slug} slug={slug} active={active} onActive={setActive} onBook={() => close(() => openBooking('duo-dj-violin'))} />
    </aside>
  );
  return (
    <Open.Provider value={open}>
      <div ref={root}>{children}</div>
      <Dialog.Root open={slug !== null} onOpenChange={o => { if (!o) close(); }}>
        <Dialog.Portal>
          <Dialog.Content
            className="mv"
            data-info={info || undefined}
            data-layout="story"
            aria-describedby={undefined}
            onEscapeKeyDown={e => { if (document.querySelector('.mv :is(.shr-menu, .film-moments)')) e.preventDefault(); }}
            onOpenAutoFocus={e => { e.preventDefault(); (e.currentTarget as HTMLElement).focus(); }}
            onCloseAutoFocus={e => { e.preventDefault(); if (opener.current?.isConnected) opener.current.focus({ preventScroll: true }); }}
            onKeyDown={e => {
              if (['VIDEO', 'INPUT'].includes((e.target as HTMLElement).tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
              if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
              if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
              if (e.key === 'i') setInfo(v => !v);
            }}
          >
            <Dialog.Title className="mv-sr">{label}</Dialog.Title>
            {slug && m && (
              <>
                {panel}
                <div className="mv-main">
                  <div className="mv-bar">
                    <span className="mv-count">{index + 1} of {slugs.length}</span>
                    <ShareButton key={slug} slug={slug} className="mv-btn mv-btn--text" />
                    <button type="button" className="mv-btn mv-btn--text" onClick={() => setInfo(v => !v)} aria-expanded={info} aria-controls="mv-panel"><Icon d={I.info} /> Info</button>
                    <Dialog.Close className="mv-btn" aria-label="Close"><Icon d={I.close} /></Dialog.Close>
                  </div>
                  <Stage key={slug} m={m} active={active} onActive={setActive} onStep={step} onDismiss={() => close()} />
                  {slugs.length > 1 && (
                    <>
                      <button type="button" className="mv-btn mv-nav mv-nav--prev" onClick={() => step(-1)} aria-label="Previous"><Icon d={I.prev} /></button>
                      <button type="button" className="mv-btn mv-nav mv-nav--next" onClick={() => step(1)} aria-label="Next"><Icon d={I.next} /></button>
                      <div className="mv-strip" ref={strip}>
                        {slugs.map(s => {
                          const t = media(s);
                          return (
                            <button key={s} type="button" onClick={() => go(s)} aria-current={s === slug} aria-label={t.cap}>
                              <img src={small(t.poster ?? t.src)} alt="" loading="lazy" decoding="async" />
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Open.Provider>
  );
}

/* ── Tiles ── */
const PlayGlyph = () => (
  <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><path d="M2 1l7 4-7 4z" /></svg>
);

/** A silent loop that only downloads and plays while it is on screen, with the
    full clip's sound as bars that fill to the moment on screen. */
export function LoopVideo({ m, tile }: { m: Media; tile?: MediaSlug }) {
  const ref = useRef<HTMLVideoElement>(null);
  const done = useRef<HTMLSpanElement>(null);
  const hasSound = Boolean(m.preview); // the one clip without a preview was filmed without sound
  useEffect(() => {
    const v = ref.current;
    if (!v || reducedMotion()) return;
    let raf = 0;
    const tick = () => {
      if (v.paused) { raf = 0; return; }
      done.current?.style.setProperty('clip-path', `inset(0 ${100 - Math.min(1, (v.currentTime + (m.previewFrom ?? 0)) / (m.seconds || v.duration || 1)) * 100}% 0 0)`);
      raf = requestAnimationFrame(tick);
    };
    const run = () => { if (!raf) raf = requestAnimationFrame(tick); };
    v.addEventListener('playing', run);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '80px 0px' });
    io.observe(v);
    return () => { cancelAnimationFrame(raf); v.removeEventListener('playing', run); io.disconnect(); };
  }, [m.seconds, m.previewFrom]);
  return (
    <>
      <video ref={ref} data-tile={tile} src={m.preview ?? m.src} poster={m.poster && webp(m.poster)} width={m.w} height={m.h} muted loop playsInline preload="none" aria-label={m.alt} />
      {hasSound && <SoundBars src={m.src} done={done} className="loop-bars" />}
    </>
  );
}

export function MediaTile({ slug, className, sizes, delay, duration, eager }: { slug: MediaSlug; className: string; sizes: string; delay?: number; duration?: number; eager?: boolean }) {
  const m = useMemo(() => media(slug), [slug]);
  const open = useOpenMedia();
  const onClick = (e: MouseEvent<HTMLButtonElement>) => open(slug, e.currentTarget.parentElement?.querySelector<HTMLElement>('[data-tile]'));
  const body = (
    <>
      <button type="button" className="lb-hit" aria-haspopup="dialog" aria-label={`View full screen: ${m.cap}`} onClick={onClick} />
      {m.kind === 'video'
        ? <LoopVideo m={m} tile={slug} />
        : <img data-tile={slug} {...responsive(m.src, sizes)} alt={m.alt} width={m.w} height={m.h} {...(eager ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} decoding="async" />}
      {m.kind === 'video' && <span className="shot-badge"><PlayGlyph /> Video</span>}
      <span className="shot-cap" aria-hidden="true">{m.cap}</span>
    </>
  );
  return eager ? <div className={className}>{body}</div> : <Reveal className={className} delay={delay} duration={duration}>{body}</Reveal>;
}
