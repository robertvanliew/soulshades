import type { ReactNode } from 'react';
import SiteFooter from './SiteFooter';
import { useScrollReveal } from '../lib/useScrollReveal';

/* Frame for every page except the home page: the wordmark links home, and the
   shared footer closes the page. The home page has its own nav, built around
   in-page anchors. */
export default function PageShell({ children }: { children: ReactNode }) {
  useScrollReveal();
  return (
    <div className="ss-page page-shell">
      <a className="skip-link" href="#page-main">Skip to content</a>
      <header className="page-top">
        <a href="/" className="nav-logo" aria-label="Soul Shades, home">
          <span className="nav-logo-soul" aria-hidden="true">Soul</span>
          <span className="nav-logo-shades" aria-hidden="true">Shades</span>
        </a>
        <nav className="page-top-links" aria-label="Site">
          <a href="/">Home</a>
          <a href="/#ss-booking" className="page-top-book">Book Now</a>
        </nav>
      </header>

      <main id="page-main" className="page-main">{children}</main>

      <SiteFooter />
    </div>
  );
}
