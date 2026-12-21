import { Navigate, useParams } from 'react-router-dom';
import { clipPath, MEDIA } from '../data/media';

/* /share/<photo>: on the live site these are small static files written by
   scripts/prerender.mjs. This covers the dev server and in-app visits. */
export default function SharedPhoto() {
  const { slug = '' } = useParams();
  return <Navigate replace to={Object.hasOwn(MEDIA, slug) ? (MEDIA[slug as keyof typeof MEDIA].kind === 'video' ? clipPath(slug) : `/performances#photo=${slug}`) : '/performances'} />;
}
