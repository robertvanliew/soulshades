import { media } from '../data/media';
import { responsive } from '../lib/img';

/* The turn from the daylight galleries to the night: The Met's Fifth Avenue
   facade after dark, opening the part of the page for watching, listening,
   shopping and booking. */
export default function AfterHours() {
  const m = media('the-met-at-night');
  return (
    <section className="mx-night" aria-labelledby="mx-night-title">
      <img
        {...responsive(m.src, '100vw')}
        alt={m.alt}
        width={m.w}
        height={m.h}
        className="mx-night-img"
        loading="lazy"
        decoding="async"
      />
      <div className="mx-night-text">
        <h2 className="mx-night-title" id="mx-night-title">After hours</h2>
        <p>The sets, the videos and the music. Then book the night.</p>
        <nav className="mx-night-links" aria-label="After hours">
          <a href="#viral">Viral moments</a>
          <a href="#videos">Videos</a>
          <a href="#catalog">Music store</a>
          <a href="#services">Formats and prices</a>
          <a href="#ss-booking">Book</a>
        </nav>
      </div>
    </section>
  );
}
