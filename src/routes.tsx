import { Route, Routes } from 'react-router-dom';
import App from './App';
import { BookingDialogProvider } from './components/BookingDialog';
import ImageGuard from './components/ImageGuard';
import { Privacy, Terms } from './pages/Legal';
import NotFound from './pages/NotFound';
import ThankYou from './pages/ThankYou';
import { CampusPage, ConnecticutPage, CorporatePage, DuoPage, EstatePage, ResidencyPage, WeddingPage } from './pages/ServicePage';
import { ContentsquarePage, NautaDutilhPage } from './pages/CaseStudy';
import MetEngelhardCourtPage from './pages/MetEngelhardCourt';
import MediaLicensePage from './pages/MediaLicense';
import PerformancesPage from './pages/Performances';
import SharedPhoto from './pages/SharedPhoto';
import GetUpPage from './pages/GetUp';
import EpkPage from './pages/Epk';
import VideoPage from './pages/VideoPage';
import PhotoPage from './pages/PhotoPage';
import { CLIPS, clipPath, PHOTOS, photoPath } from './data/media';

/* Every page on the site, in one place. The browser entry (main.tsx) and the
   build-time prerenderer (entry-server.tsx) both render this, so a page can't
   exist for visitors but be missing from the HTML that search engines get. */
export const PRERENDER_PATHS = ['/', '/dj-violin-duo-nyc', '/wedding-dj-violin-duo-nyc', '/corporate-event-entertainment-nyc', '/corporate-event-entertainment-stamford-greenwich-ct', '/dj-violin-residency-nyc', '/private-estate-entertainment-ny-nj-ct', '/college-arena-entertainment-ny-nj-ct', '/epk', '/performances', '/events/live-violin-the-met-engelhard-court', '/events/contentsquare-cx-circle-nyc', '/events/nautadutilh-620-loft-garden', '/get-up', '/media-license', '/privacy', '/terms', '/thank-you', ...CLIPS.map(clipPath), ...PHOTOS.map(photoPath)];

export default function AppRoutes() {
  return (
    <BookingDialogProvider>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/dj-violin-duo-nyc" element={<DuoPage />} />
      <Route path="/wedding-dj-violin-duo-nyc" element={<WeddingPage />} />
      <Route path="/corporate-event-entertainment-nyc" element={<CorporatePage />} />
      <Route path="/corporate-event-entertainment-stamford-greenwich-ct" element={<ConnecticutPage />} />
      <Route path="/dj-violin-residency-nyc" element={<ResidencyPage />} />
      <Route path="/private-estate-entertainment-ny-nj-ct" element={<EstatePage />} />
      <Route path="/college-arena-entertainment-ny-nj-ct" element={<CampusPage />} />
      <Route path="/epk" element={<EpkPage />} />
      <Route path="/share/:slug" element={<SharedPhoto />} />
      <Route path="/performances" element={<PerformancesPage />} />
      <Route path="/events/live-violin-the-met-engelhard-court" element={<MetEngelhardCourtPage />} />
      <Route path="/events/contentsquare-cx-circle-nyc" element={<ContentsquarePage />} />
      <Route path="/events/nautadutilh-620-loft-garden" element={<NautaDutilhPage />} />
      <Route path="/videos/:slug" element={<VideoPage />} />
      <Route path="/photos/:slug" element={<PhotoPage />} />
      <Route path="/get-up" element={<GetUpPage />} />
      <Route path="/media-license" element={<MediaLicensePage />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/thank-you" element={<ThankYou />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    <ImageGuard />
    </BookingDialogProvider>
  );
}
