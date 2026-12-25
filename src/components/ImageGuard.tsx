import { lazy, Suspense, useCallback, useEffect, useState } from 'react';

/* No right-click menu, dragging or long-press save on photos and videos; a
   notice says who owns the picture and how to get permission. It stops casual
   saving only: a screenshot always works, and the files stay public so Google
   Images can index them. Links, text and form fields keep their normal menu:
   taking that away would annoy visitors for nothing. */
const ProtectedNotice = lazy(() => import('./ProtectedNotice'));

const mediaAt = (e: MouseEvent) => {
  const t = e.target as Element | null;
  if (!t || t.closest?.('input, textarea, p a, figcaption a, .mv-panel, .notice')) return null;
  return document.elementsFromPoint(e.clientX, e.clientY).find((el): el is HTMLImageElement | HTMLVideoElement => el instanceof HTMLImageElement || el instanceof HTMLVideoElement) ?? null;
};

export default function ImageGuard() {
  const [on, setOn] = useState<{ file: string; video: boolean } | null>(null);
  const close = useCallback(() => setOn(null), []);
  useEffect(() => {
    const menu = (e: MouseEvent) => {
      const el = mediaAt(e);
      if (!el) return;
      e.preventDefault();
      setOn({ file: el.currentSrc || el.src, video: el instanceof HTMLVideoElement });
    };
    const drag = (e: DragEvent) => { if (mediaAt(e)) e.preventDefault(); };
    document.addEventListener('contextmenu', menu);
    document.addEventListener('dragstart', drag);
    return () => { document.removeEventListener('contextmenu', menu); document.removeEventListener('dragstart', drag); };
  }, []);
  return on && <Suspense fallback={null}><ProtectedNotice {...on} onClose={close} /></Suspense>;
}
