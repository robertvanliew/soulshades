import { useEffect, useRef } from 'react';
import { creditOf, eventOf, holderOf, media, MEDIA, pagePath, yearOf, type MediaSlug } from '../data/media';
import { copyrightLine, LICENSE_PATH } from '../lib/rights';
import './notice.css';

/* The notice shown when someone right-clicks a photo or video. Plain, official
   lettering in the manner of a public notice: who owns it, what the law says
   and how to get permission. No seal and no agency name, because it is ours. */
const stem = (s: string) => decodeURIComponent(s).split('/').pop()!.replace(/\.\w+$/, '').replace(/(-preview|-loop|-poster)*(-\d+)?$/, '').replace(/(-preview|-loop|-poster)$/, '');

export default function ProtectedNotice({ file, video, onClose }: { file: string; video: boolean; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const slug = (Object.keys(MEDIA) as MediaSlug[]).find(k => [media(k).src, media(k).preview, media(k).poster].some(s => s && stem(s) === stem(file)));
  const m = slug && media(slug);
  const kind = video || m?.kind === 'video' ? 'video' : 'photograph';

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    box.current!.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    const out = (e: PointerEvent) => { if (e.button === 0 && !box.current?.contains(e.target as Node)) onClose(); };
    document.addEventListener('keydown', key, true);
    document.addEventListener('pointerdown', out);
    return () => {
      document.removeEventListener('keydown', key, true);
      document.removeEventListener('pointerdown', out);
      if (back?.isConnected) back.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div ref={box} className="notice" role="dialog" aria-labelledby="notice-title" aria-describedby="notice-text" tabIndex={-1}>
      <p className="notice-head" id="notice-title">Notice</p>
      <p className="notice-lead" id="notice-text">This {kind} is protected by copyright. Saving or copying it is not permitted.</p>
      <dl>
        {m && <div><dt>Title</dt><dd>{m.cap}</dd></div>}
        {m && <div><dt>Recorded</dt><dd>{eventOf(m).place}, {eventOf(m).date}</dd></div>}
        <div><dt>Rights</dt><dd>{m ? (m.courtesy ? `${creditOf(m)}. Shown with permission.` : copyrightLine(holderOf(m), yearOf(m))) : 'Reserved by Soul Shades or the credited photographer.'}</dd></div>
        <div><dt>Law</dt><dd>United States Code, Title&nbsp;17</dd></div>
      </dl>
      <p className="notice-small">Any use, including social posts, advertising and print, needs written permission first.</p>
      <div className="notice-do">
        <a href={`${LICENSE_PATH}${slug && !m?.courtesy ? `?photo=${slug}` : ''}#request`}>Request permission</a>
        {slug && <a href={pagePath(slug)}>View the record</a>}
        <button type="button" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
