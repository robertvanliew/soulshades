import { MailLink } from './BookingDialog';
import { useId } from 'react';
import { TRACKING_CONFIGURED, openCookieSettings } from '../lib/analytics';
import { useNewsletter } from '../lib/useNewsletter';
import { AppleMusicIcon, BandcampIcon, InstagramIcon, SoundcloudIcon, SpotifyIcon, ThreadsIcon, TikTokIcon, XIcon, YouTubeIcon } from './icons';

/* The one footer, on every page. Laid out the way a museum does it: the mark
   and how to reach us on the left, three plain link columns and the mailing
   list on the right. Links are absolute so it works from any page. */

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

const SOCIAL = [
  ['Instagram', 'https://www.instagram.com/soulshadesmusic/', InstagramIcon],
  ['TikTok', 'https://www.tiktok.com/@soulshadesmusic', TikTokIcon],
  ['YouTube', 'https://www.youtube.com/@soulshadesmusic', YouTubeIcon],
  ['Spotify', 'https://open.spotify.com/artist/2GES5fSFNcx25lv9RFcQjP', SpotifyIcon],
  ['Apple Music', 'https://music.apple.com/us/artist/soul-shades/1783698611', AppleMusicIcon],
  ['SoundCloud', 'https://soundcloud.com/soulshadesmusic', SoundcloudIcon],
  ['Bandcamp', 'https://soulshadesmusic.bandcamp.com/', BandcampIcon],
  ['Threads', 'https://www.threads.net/@soulshadesmusic', ThreadsIcon],
  ['X', 'https://x.com/soulshadesmusic', XIcon],
] as const;

const COLUMNS: { title: string; links: [label: string, href: string][] }[] = [
  { title: 'Book', links: [
    ['DJ + live violin duo', '/dj-violin-duo-nyc'],
    ['Weddings', '/wedding-dj-violin-duo-nyc'],
    ['Corporate events', '/corporate-event-entertainment-nyc'],
    ['Stamford & Greenwich', '/corporate-event-entertainment-stamford-greenwich-ct'],
    ['Private estates', '/private-estate-entertainment-ny-nj-ct'],
    ['Residencies', '/dj-violin-residency-nyc'],
    ['Colleges & arenas', '/college-arena-entertainment-ny-nj-ct'],
    ['Formats & pricing', '/#services'],
    ['Check your date', '/#ss-booking'],
  ] },
  { title: 'Listen', links: [
    ['Get Up, the new release', '/get-up'],
    ['Full live set', '/#listen'],
    ['Music store', '/#catalog'],
    ['Videos', '/#videos'],
  ] },
  { title: 'About', links: [
    ['About Soul Shades', '/#about'],
    ['Where we’ve played', '/#recent-booking'],
    ['Event photos and video', '/performances'],
    ['Live violin at The Met', '/events/live-violin-the-met-engelhard-court'],
    ['Press kit', '/epk'],
    ['Photo licensing', '/media-license'],
  ] },
];

function FooterSignup() {
  const id = useId();
  const { status, message, submit } = useNewsletter();
  return (
    <div className="sf-mail">
      <p className="sf-mail-title" id={`${id}-t`}>Hear new music first.</p>
      {status === 'done' ? (
        <p role="status">You’re on the list. Thank you for listening.</p>
      ) : (
        <>
          <p>Releases, mixes and show dates from DJ DX and Julie. Unsubscribe any time. <a href="/privacy#use">Privacy</a></p>
          <form onSubmit={submit} aria-labelledby={`${id}-t`}>
            <input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="Enter your email address" aria-label="Email address" />
            <label className="nl-hp" aria-hidden="true">Website <input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
            <button type="submit" disabled={status === 'sending'} aria-label={status === 'sending' ? 'Joining' : 'Join the mailing list'}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12h18M14 5l7 7-7 7" /></svg>
            </button>
          </form>
          {status === 'error' && <p className="sf-mail-error" role="alert">{message}</p>}
        </>
      )}
    </div>
  );
}

export default function SiteFooter() {
  return (
    <footer className="sf">
      <div className="sf-in">
        <div className="sf-top">
          <a href="/" className="sf-mark" aria-label="Soul Shades, home"><span aria-hidden="true">Soul</span><span aria-hidden="true">Shades</span></a>

          <div className="sf-reach">
            <div>
              <p className="sf-h">Soul Shades</p>
              <p>DJ DX and Julie Schatz</p>
              <p>New York City</p>
              <p>Also New Jersey, Connecticut and worldwide</p>
            </div>
            <div>
              <p className="sf-h">Bookings</p>
              <p><MailLink /></p>
              <p>Reply within 24–48 hours</p>
            </div>
            <div>
              <p className="sf-h">Artist sites</p>
              <p><a href="https://djdxmusic.com/" {...ext}>djdxmusic.com</a></p>
              <p><a href="https://julieschatzmusic.com/" {...ext}>julieschatzmusic.com</a></p>
            </div>
          </div>

          <div className="sf-side">
            <div className="sf-cols">
              {COLUMNS.map(c => (
                <nav key={c.title} aria-label={c.title}>
                  <p className="sf-h">{c.title}</p>
                  <ul>{c.links.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
                </nav>
              ))}
            </div>
            <FooterSignup />
          </div>

          <ul className="sf-social" aria-label="Follow Soul Shades">
            {SOCIAL.map(([name, href, Icon]) => <li key={name}><a href={href} {...ext} aria-label={name} title={name}><Icon /></a></li>)}
          </ul>
        </div>

        <div className="sf-legal">
          <p>© {new Date().getFullYear()} Soul Shades Music. All rights reserved.</p>
          <nav aria-label="Legal">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            {TRACKING_CONFIGURED && <button type="button" onClick={openCookieSettings}>Cookie settings</button>}
            <MailLink to="hello@soulshadesmusic.com" topic="general" />
          </nav>
          <a className="sf-credit" href="https://robertvanliew.com/" {...ext}>Design, development &amp; SEO by Robert Van Liew</a>
        </div>
      </div>
    </footer>
  );
}
