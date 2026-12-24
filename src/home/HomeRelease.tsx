import { Helmet } from 'react-helmet-async';
import { AppleMusicIcon, SpotifyIcon } from '../components/icons';
import { CoverArt, LISTEN, ALL_STORES, releaseJsonLd } from '../components/NewRelease';
import Reveal from '../components/Reveal';

/* The new release, hung like the one work a gallery is built around: the
   cover large on the stone wall, its label beside it. */
export default function HomeRelease() {
  return (
    <section className="mx-release" id="new-release" aria-labelledby="mx-release-title">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(releaseJsonLd)}</script>
      </Helmet>
      <div className="mx-wrap mx-release-grid">
        <Reveal className="mx-release-art" duration={0.9}>
          <CoverArt />
        </Reveal>
        <Reveal className="mx-release-label" delay={0.1} duration={0.9}>
          <h2 className="mx-h2" id="mx-release-title">Get Up</h2>
          <p className="mx-release-line">The new Soul Shades single, out now</p>
          <p className="mx-body">
            A soul house duet sung by Julie Schatz and DJ DX.
          </p>
          <dl className="mx-facts mx-facts--tight">
            <div><dt>Released</dt><dd>December 18, 2026</dd></div>
            <div><dt>Length</dt><dd>3:03</dd></div>
            <div><dt>Format</dt><dd>Single, streaming everywhere</dd></div>
          </dl>
          <div className="mx-actions">
            <a className="mx-btn mx-btn--solid" href={LISTEN.spotify} target="_blank" rel="noopener noreferrer"><SpotifyIcon /> Play on Spotify</a>
            <a className="mx-btn" href={LISTEN.apple} target="_blank" rel="noopener noreferrer"><AppleMusicIcon /> Apple Music</a>
          </div>
          <p className="mx-more">
            <a href={ALL_STORES} target="_blank" rel="noopener noreferrer">Every streaming service</a>
            <a href="/get-up">About the release</a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
