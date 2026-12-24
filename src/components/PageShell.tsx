import type { ReactNode } from 'react';
import SiteFooter from './SiteFooter';
import SiteNav from './SiteNav';
import '../home/museum.css';
import '../pages/pages.css';

/* Frame for every page except the home page: the same menu and footer, with
   the room between them either a white gallery (day) or dark (night), for
   pages where a film or photographs carry the light. */
export default function PageShell({ children, tone = 'day' }: { children: ReactNode; tone?: 'day' | 'night' }) {
  return (
    <div className={`ss-page mx page-shell pg pg--${tone}`}>
      <a className="skip-link" href="#page-main">Skip to content</a>
      <SiteNav home={false} />
      <main id="page-main" className="page-main">{children}</main>
      <SiteFooter />
    </div>
  );
}
