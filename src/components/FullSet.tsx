import { useState } from 'react';
import Reveal from './Reveal';
import { trackEvent } from '../lib/analytics';

// A full live set on SoundCloud. The player only loads on tap, so SoundCloud's
// scripts (about 1 MB) never slow the page for people who don't press play.
const SET = {
  url: 'https://soundcloud.com/soulshadesmusic/chill-deep-house-jazz-mix-live-improv-good-vibes',
  title: 'Chill Deep House & Jazz Mix: Live Improv, Good Vibes',
};

const PLAYER = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(SET.url) +
  '&color=%23C6A07A&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false';

export default function FullSet() {
  const [on, setOn] = useState(false);
  return (
    <section className="ss-section" id="listen" aria-labelledby="listen-title">
      <div className="ss-section-label">Listen</div>
      <h2 className="ss-section-title" id="listen-title">The full <span>live set</span></h2>
      <Reveal className="fullset">
        {on ? (
          <iframe className="fullset-player" title={`Soul Shades: ${SET.title}`} src={PLAYER} allow="autoplay" />
        ) : (
          <button
            type="button"
            className="fullset-card"
            onClick={() => { setOn(true); trackEvent('fullset_play', { set: 'chill-deep-house-jazz' }); }}
          >
            <span className="fullset-play" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            </span>
            <span className="fullset-text">
              <span className="fullset-kicker">Full set</span>
              <span className="fullset-name">{SET.title}</span>
              <span className="fullset-sub">Deep house and jazz with live improvisation. Press play to hear a whole set before you book.</span>
            </span>
          </button>
        )}
        <a className="fullset-link" href={SET.url} target="_blank" rel="noopener noreferrer">Open on SoundCloud <span aria-hidden="true">↗</span></a>
      </Reveal>
    </section>
  );
}
