import { Suspense } from 'react';
import { matchPath, Route, Routes } from 'react-router-dom';
import { BookingDialogProvider } from './components/BookingDialog';
import ImageGuard from './components/ImageGuard';
import { page } from './lib/page';

/* Every page on the site, in one place. The browser entry (main.tsx) and the
   build-time prerenderer (entry-server.tsx) both render this, so a page can't
   exist for visitors but be missing from the HTML that search engines get.
   Each page's code is its own file, so a visitor only downloads the page they
   are on. A new page also goes in prerenderPaths.ts. */
const PAGES = [
  ['/', page(() => import('./App').then(m => m.default))],
  ['/dj-violin-duo-nyc', page(() => import('./pages/ServicePage').then(m => m.DuoPage))],
  ['/wedding-dj-violin-duo-nyc', page(() => import('./pages/ServicePage').then(m => m.WeddingPage))],
  ['/corporate-event-entertainment-nyc', page(() => import('./pages/ServicePage').then(m => m.CorporatePage))],
  ['/corporate-event-entertainment-stamford-greenwich-ct', page(() => import('./pages/ServicePage').then(m => m.ConnecticutPage))],
  ['/dj-violin-residency-nyc', page(() => import('./pages/ServicePage').then(m => m.ResidencyPage))],
  ['/private-estate-entertainment-ny-nj-ct', page(() => import('./pages/ServicePage').then(m => m.EstatePage))],
  ['/college-arena-entertainment-ny-nj-ct', page(() => import('./pages/ServicePage').then(m => m.CampusPage))],
  ['/epk', page(() => import('./pages/Epk').then(m => m.default))],
  ['/share/:slug', page(() => import('./pages/SharedPhoto').then(m => m.default))],
  ['/performances', page(() => import('./pages/Performances').then(m => m.default))],
  ['/events/live-violin-the-met-engelhard-court', page(() => import('./pages/MetEngelhardCourt').then(m => m.default))],
  ['/events/contentsquare-cx-circle-nyc', page(() => import('./pages/CaseStudy').then(m => m.ContentsquarePage))],
  ['/events/nautadutilh-620-loft-garden', page(() => import('./pages/CaseStudy').then(m => m.NautaDutilhPage))],
  ['/videos/:slug', page(() => import('./pages/VideoPage').then(m => m.default))],
  ['/photos/:slug', page(() => import('./pages/PhotoPage').then(m => m.default))],
  ['/get-up', page(() => import('./pages/GetUp').then(m => m.default))],
  ['/media-license', page(() => import('./pages/MediaLicense').then(m => m.default))],
  ['/privacy', page(() => import('./pages/Legal').then(m => m.Privacy))],
  ['/terms', page(() => import('./pages/Legal').then(m => m.Terms))],
  ['/thank-you', page(() => import('./pages/ThankYou').then(m => m.default))],
  ['*', page(() => import('./pages/NotFound').then(m => m.default))],
] as const;

/** Loads the code for an address before it is drawn. */
export const preloadPath = (path: string) => PAGES.find(([p]) => matchPath(p, path))![1].preload();
export const preloadAll = () => Promise.all(PAGES.map(([, P]) => P.preload()));

export default function AppRoutes() {
  return (
    <BookingDialogProvider>
      <Suspense fallback={null}>
        <Routes>{PAGES.map(([path, P]) => <Route key={path} path={path} element={<P />} />)}</Routes>
      </Suspense>
      <ImageGuard />
    </BookingDialogProvider>
  );
}
