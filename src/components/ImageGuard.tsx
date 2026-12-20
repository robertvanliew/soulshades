import { useEffect, useState } from 'react';

/* No right-click menu, dragging or long-press save on photos and videos. It
   stops casual saving only: a screenshot always works, and the files stay
   public so Google Images can index them. Links, text and form fields keep
   their normal menu: taking that away would annoy visitors for nothing. */
const onMedia = (e: MouseEvent) => {
  const t = e.target as Element | null;
  if (!t || t.closest?.('input, textarea, p a, figcaption a, .mv-panel')) return false;
  return document.elementsFromPoint(e.clientX, e.clientY).some(el => el instanceof HTMLImageElement || el instanceof HTMLVideoElement);
};

export default function ImageGuard() {
  const [note, setNote] = useState(false);
  useEffect(() => {
    let t = 0;
    const menu = (e: MouseEvent) => {
      if (!onMedia(e)) return;
      e.preventDefault();
      setNote(true);
      clearTimeout(t);
      t = window.setTimeout(() => setNote(false), 2800);
    };
    const drag = (e: DragEvent) => { if (onMedia(e)) e.preventDefault(); };
    document.addEventListener('contextmenu', menu);
    document.addEventListener('dragstart', drag);
    return () => { clearTimeout(t); document.removeEventListener('contextmenu', menu); document.removeEventListener('dragstart', drag); };
  }, []);
  return <p className="guard" role="status" data-on={note || undefined}>{note ? 'Our photos and videos are protected. Open one to share it or request a license.' : ''}</p>;
}
