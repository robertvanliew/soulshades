import { CLIPS, clipPath, PHOTOS, photoPath } from './data/media';

/** Every page the build saves as HTML. A new route in routes.tsx goes here too. */
export const PRERENDER_PATHS = ['/', '/dj-violin-duo-nyc', '/wedding-dj-violin-duo-nyc', '/corporate-event-entertainment-nyc', '/corporate-event-entertainment-stamford-greenwich-ct', '/dj-violin-residency-nyc', '/private-estate-entertainment-ny-nj-ct', '/college-arena-entertainment-ny-nj-ct', '/epk', '/performances', '/events/live-violin-the-met-engelhard-court', '/events/contentsquare-cx-circle-nyc', '/events/nautadutilh-620-loft-garden', '/get-up', '/media-license', '/privacy', '/terms', '/thank-you', ...CLIPS.map(clipPath), ...PHOTOS.map(photoPath)];
