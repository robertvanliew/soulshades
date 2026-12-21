import { clipPath, creditOf, eventOf, media, type MediaSlug } from '../data/media';

/* What each photo and clip shows, as text on the page. The viewer's info panel
   only exists once someone opens it, so search engines never see it; this is
   where they, and anyone who can't see the pictures, read the same facts. */
export default function MediaNotes({ slugs }: { slugs: readonly MediaSlug[] }) {
  const ev = eventOf(media(slugs[0]));
  const mixed = slugs.some(s => eventOf(media(s)) !== ev);
  return (
    <div className="mn">
      <h3>What’s in each photo and video</h3>
      <ul>
        {slugs.map(s => {
          const m = media(s);
          return <li key={s}><strong>{m.kind === 'video' ? <a href={clipPath(s)}>{m.cap}</a> : m.cap}</strong><span>{m.alt}.{m.seconds ? ` Video, ${m.seconds} seconds.` : ''}{mixed ? ` ${eventOf(m).place}, ${eventOf(m).date}.` : ''}</span></li>;
        })}
      </ul>
      <p>{mixed ? '' : `Taken at ${ev.place}, ${ev.area}, on ${ev.date}. `}Credit: {[...new Set(slugs.map(s => creditOf(media(s))))].reverse().join('; ')}. <a href="/media-license">How to use or license these</a>.</p>
    </div>
  );
}
