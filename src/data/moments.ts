import data from './moments.json';

/* Key moments: where something new happens in a video, in seconds, named by
   what is on screen (or, for the song, what the bass does). The player marks
   them on the wave, KeyMoments.tsx lists them, and pages where the video is the
   point give them to Google. After a change run scripts/make-moments.mjs for
   the stills: a third number is the second its still comes from, a fourth how
   far down the picture to crop it (0 top, 1 bottom). */
export type Moment = { at: number; name: string; img: string };

export const momentsOf = (src: string): Moment[] =>
  ((data as unknown as Record<string, [number, string, ...number[]][]>)[src] ?? []).map(([at, name]) => ({
    at, name, img: `/videos/moments/${src.split('/').pop()!.replace('.mp4', '')}-${at}.webp`,
  }));

/** Google's Clip markup, for the page at `url`. Google asks for videos of 30
    seconds or more, and each address must open the video at that moment. */
export function clipParts(src: string, seconds: number, url: string) {
  const list = momentsOf(src);
  if (seconds < 30 || !list.length) return {};
  return { hasPart: list.map((m, i) => ({ '@type': 'Clip', name: m.name, startOffset: m.at, endOffset: list[i + 1]?.at ?? seconds, url: `${url}?t=${m.at}` })) };
}
