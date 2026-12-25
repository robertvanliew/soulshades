import { useRef, useState } from 'react';
import Reveal from '../components/Reveal';
import ShadesRail from '../components/ShadesRail';
import { responsive } from '../lib/img';

const WALL = [
  { name: 'Julie Schatz', pic: '/nautadutilh-julie-violin-cathedral-nyc-640.webp', focus: '68% 40%' },
  { name: 'DJ DX', pic: '/glasshouse-dj-dx-contentsquare-nyc-640.webp', focus: '40% 26%' },
];

/* The artists, as a gallery wall: wall text on the left, two portraits with
   their own labels. The bio is the same text as before, written to be quoted:
   keep it in step with the MusicGroup JSON-LD in index.html. Each portrait
   links to that artist's own site, which ranks for their name. */
export default function HomeArtists() {
  const [more, setMore] = useState(false); // phones only: the text is always in the page
  const portraits = useRef<HTMLDivElement>(null);
  return (
    <section className="mx-artists" id="about" aria-labelledby="mx-artists-title">
      <div className="mx-wrap">
        <div className="mx-artists-text">
          <h2 className="mx-h2" id="mx-artists-title">The artists</h2>
          <Reveal className="mx-wall">
            <p className="mx-wall-lead">
              Soul Shades is a New York based music duo of <span className="nobr">DJ DX</span> and vocalist and
              multi-instrumentalist <span className="nobr">Julie Schatz</span>. Formed in 2024, they blend Deep House,
              Afro House, Jazz, R&amp;B and <span className="nobr">Hip-Hop</span>, playing DJ sets with live violin, vocals and keys on top.
            </p>
            <div className="mx-wall-cols" data-short={!more || undefined}>
              <p>
                Julie sings, writes and plays; DJ DX cuts, produces and raps. Mid-set, Julie lifts a violin
                over DJ DX’s mix and the record stops being a record, which is why a Soul Shades booking reads
                differently on a run sheet than a DJ booking does.
              </p>
              <p>
                Both came up digging in New York, DJ DX in the vinyl racks and Julie through the CD stacks, and
                it shows in the catalogue. Originals like <cite>“Beyond Your Mind,”</cite> <cite>“Wait For Me”</cite> and{' '}
                <cite>“Buzz in London”</cite> sit beside blends like <cite>“I Only Smoke When I Drink x Englishman in
                New York”</cite>: pairings that look wrong on paper until the first eight bars land.
              </p>
              <p>
                Fourteen releases in, with more than 10 million views across TikTok and Instagram and a remix
                featured by Ninja Tune, Soul Shades plays clubs, corporate receptions and private events in New
                York and worldwide, from a rooftop at Rockefeller Center to Contentsquare’s CX Circle at The
                Glasshouse.
              </p>
            </div>
            {!more && <button type="button" className="mx-wall-more" onClick={() => setMore(true)}>Read their story</button>}
          </Reveal>
          <dl className="mx-facts mx-artists-facts">
            <div><dt>Artists</dt><dd>DJ DX, DJ, turntablist and producer. Julie Schatz, violin, piano and vocals.</dd></div>
            <div><dt>Formed</dt><dd>2024, New York City</dd></div>
            <div><dt>Medium</dt><dd>Deep House, Afro House, Jazz, R&amp;B and Hip-Hop, with electric violin, keys and vocals</dd></div>
            <div><dt>Works</dt><dd>14 releases, including <cite>Get Up</cite> (2026). A remix featured by Ninja Tune.</dd></div>
            <div><dt>On view</dt><dd>The Met, Rockefeller Center, The Glasshouse and private rooms across Manhattan</dd></div>
            <div><dt>Reach</dt><dd>More than 10 million views across TikTok and Instagram</dd></div>
          </dl>
        </div>

        <div className="mx-portraits" ref={portraits}>
          <Reveal as="article" className="mx-portrait">
            <a href="https://julieschatzmusic.com/" target="_blank" rel="noopener" aria-label="Julie Schatz: visit julieschatzmusic.com (opens in a new tab)">
              <span className="mx-portrait-photo">
                <img
                  {...responsive('/nautadutilh-julie-violin-cathedral-nyc.jpg', '(min-width: 1000px) 34vw, 100vw')}
                  alt="Julie Schatz playing violin beside the DJ booth on the 620 Loft &amp; Garden rooftop, Rockefeller Center, New York"
                  width={1920} height={720} loading="lazy" decoding="async"
                  style={{ objectPosition: '68% 40%' }}
                />
              </span>
              <span className="mx-portrait-label">
                <span className="mx-portrait-name">Julie Schatz</span>
                <span className="mx-portrait-role">Vocals, violin, keys and production</span>
                <span className="mx-portrait-site">julieschatzmusic.com <span aria-hidden="true">↗</span></span>
              </span>
            </a>
          </Reveal>
          <Reveal as="article" className="mx-portrait" delay={0.1}>
            <a href="https://djdxmusic.com/" target="_blank" rel="noopener" aria-label="DJ DX: visit djdxmusic.com (opens in a new tab)">
              <span className="mx-portrait-photo">
                <img
                  {...responsive('/glasshouse-dj-dx-contentsquare-nyc.jpg', '(min-width: 1000px) 34vw, 100vw')}
                  alt="DJ DX in headphones mixing on a turntable at The Glasshouse, New York, with the Hudson at dusk behind him, Contentsquare CX Circle NYC 2026"
                  width={1200} height={1600} loading="lazy" decoding="async"
                  style={{ objectPosition: '40% 34%' }}
                />
              </span>
              <span className="mx-portrait-label">
                <span className="mx-portrait-name">DJ DX</span>
                <span className="mx-portrait-role">DJ, turntablism, production and rap</span>
                <span className="mx-portrait-site">djdxmusic.com <span aria-hidden="true">↗</span></span>
              </span>
            </a>
          </Reveal>
        </div>
        <ShadesRail row={portraits} items={WALL} id="wall" />
      </div>
    </section>
  );
}
