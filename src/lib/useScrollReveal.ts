import { useEffect } from 'react';

/* Section headings and blocks that aren't wrapped in <Reveal> rise in once as
   they are scrolled to. Anything already on screen is left alone, so nothing
   flashes on load, and with reduced motion nothing is hidden at all. */
const TARGETS = [
  '.ss-section-label', '.ss-section-title', '.ss-section-sub', '.ss-merch-sub', '.ss-merch-all', '.ss-vslider',
  '.page-main .sp-h2', '.page-main .sp-block > *', '.page-main .sp-cta', '.page-main .ml section',
].join();

export function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(entries => {
      let n = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        io.unobserve(el);
        el.style.transitionDelay = `${n++ * 70}ms`;
        el.dataset.sr = 'in';
        // Leave no transform behind: it would trap fixed and sticky children.
        setTimeout(() => { delete el.dataset.sr; el.style.transitionDelay = ''; }, 1100 + n * 70);
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    for (const el of document.querySelectorAll<HTMLElement>(TARGETS)) {
      // Skip what is on screen, already passed, or inside something that reveals itself.
      if (el.getBoundingClientRect().top < window.innerHeight || el.closest('[style*="opacity"]') || el.parentElement?.closest('[data-sr]')) continue;
      el.dataset.sr = 'out';
      io.observe(el);
    }
    return () => { io.disconnect(); document.querySelectorAll<HTMLElement>('[data-sr]').forEach(el => { delete el.dataset.sr; }); };
  }, []);
}
