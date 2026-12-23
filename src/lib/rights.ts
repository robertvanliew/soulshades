/* Who owns each photo and video, stated once: the viewer's photo record, the
   ImageObject / VideoObject markup and /media-license all read from here. The
   same facts are written into the files by scripts/embed-rights.mjs.

   The holder is an artist name ("DJ DX" or "Soul Shades"), never a legal name. */

export const SITE = 'https://soulshadesmusic.com';
export const LICENSE_PATH = '/media-license';
export const LICENSE_URL = `${SITE}${LICENSE_PATH}`;

export type Holder = 'DJ DX' | 'Soul Shades';

const HOLDER_NODE: Record<Holder, object> = {
  'DJ DX': { '@type': 'Person', '@id': 'https://djdxmusic.com/#djdx', name: 'DJ DX', url: 'https://djdxmusic.com/' },
  'Soul Shades': { '@type': 'MusicGroup', '@id': `${SITE}/#soulshades`, name: 'Soul Shades', url: `${SITE}/` },
};

export const creditLine = (h: Holder) => (h === 'Soul Shades' ? 'Soul Shades' : `${h} / Soul Shades`);
export const copyrightLine = (h: Holder, year: number) => `© ${year} ${h}. All rights reserved.`;

/** Portraits by an outside photographer: the photographer is always credited,
    and any licence goes through us, so the request page is the same. */
export function photographerRights(name: string) {
  return {
    creator: { '@type': 'Person', name },
    creditText: name,
    copyrightNotice: `© ${name}. Licensed through Soul Shades.`,
    license: LICENSE_URL,
    acquireLicensePage: `${LICENSE_URL}#request`,
  };
}

/** The licence fields Google reads on ImageObject and VideoObject. */
export function rightsSchema(holder: Holder, year: number) {
  return {
    creator: HOLDER_NODE[holder],
    copyrightHolder: HOLDER_NODE[holder],
    copyrightYear: year,
    copyrightNotice: copyrightLine(holder, year),
    creditText: creditLine(holder),
    license: LICENSE_URL,
    acquireLicensePage: `${LICENSE_URL}#request`,
  };
}
