/* Writes the creator, credit line, copyright notice and licence link into the
   site's own photos (IPTC fields in XMP), without re-encoding them. Google
   Images reads these fields and can show them beside the picture. Run after
   adding photos:

     node scripts/embed-rights.mjs            writes
     node scripts/embed-rights.mjs --check    lists what it would do

   Same rules as src/lib/rights.ts: the holder is "DJ DX" or "Soul Shades",
   never a legal name, and only files matched below are touched. Photos whose
   photographer isn't confirmed are left alone. */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

sharp.cache(false); // Windows/OneDrive: don't hold files open between read and write

const LICENSE = 'https://soulshadesmusic.com/media-license';
const RULES = [
  // Lent by the client through Scarlett Entertainment: not ours to stamp.
  [/^met-museum-(live-violin-and-dj-duo|dj-booth-laurelton|engelhard-court-set)/, null, null],
  [/^(met-museum|hutong-nyc|glasshouse|nautadutilh)-/, 'DJ DX', 2026],
  [/^ss-hero[.-]/, 'Soul Shades', null],
  [/^soul-shades-get-up-visualizer-poster[.-]/, 'Soul Shades', 2026],
  // Guest photographers: credited by name, with no Soul Shades licence offer.
  [/^soul-shades-(live-violin-and-dj-set|dj-booth-with-live-violin)[.-]/, 'Llance Swanston', 2025],
];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function xmp(holder, year) {
  const notice = `© ${year ? `${year} ` : ''}${holder}. All rights reserved.`;
  const guest = !['DJ DX', 'Soul Shades'].includes(holder);
  const credit = guest ? holder : holder === 'Soul Shades' ? 'Soul Shades' : `${holder} / Soul Shades`;
  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/"
    xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/"
    xmlns:plus="http://ns.useplus.org/ldf/xmp/1.0/">
   <dc:creator><rdf:Seq><rdf:li>${esc(holder)}</rdf:li></rdf:Seq></dc:creator>
   <dc:rights><rdf:Alt><rdf:li xml:lang="x-default">${esc(notice)}</rdf:li></rdf:Alt></dc:rights>
   <photoshop:Credit>${esc(credit)}</photoshop:Credit>
   <xmpRights:Marked>True</xmpRights:Marked>
${guest ? '' : `   <xmpRights:WebStatement>${LICENSE}</xmpRights:WebStatement>
   <plus:Licensor><rdf:Seq><rdf:li rdf:parseType="Resource"><plus:LicensorName>Soul Shades</plus:LicensorName><plus:LicensorURL>${LICENSE}#request</plus:LicensorURL></rdf:li></rdf:Seq></plus:Licensor>
`}  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

const NS = Buffer.from('http://ns.adobe.com/xap/1.0/\0');

function intoJpeg(buf, packet) {
  if (buf.readUInt16BE(0) !== 0xffd8) throw new Error('not a JPEG');
  const segs = [];
  for (let i = 2; i < buf.length;) {
    if (buf[i] !== 0xff) throw new Error('bad JPEG marker');
    const marker = buf[i + 1];
    if (marker === 0xda) { segs.push({ marker, data: buf.subarray(i) }); break; }
    const len = buf.readUInt16BE(i + 2);
    segs.push({ marker, data: buf.subarray(i, i + 2 + len) });
    i += 2 + len;
  }
  const kept = segs.filter(s => !(s.marker === 0xe1 && s.data.subarray(4, 4 + NS.length).equals(NS)));
  const body = Buffer.concat([NS, Buffer.from(packet, 'utf8')]);
  const head = Buffer.alloc(4);
  head.writeUInt16BE(0xffe1, 0);
  head.writeUInt16BE(body.length + 2, 2);
  const at = kept.findIndex(s => s.marker !== 0xe0);
  kept.splice(at, 0, { marker: 0xe1, data: Buffer.concat([head, body]) });
  return Buffer.concat([Buffer.from([0xff, 0xd8]), ...kept.map(s => s.data)]);
}

async function intoWebp(buf, packet) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') throw new Error('not a WebP');
  let list = [];
  for (let i = 12; i < buf.length;) {
    const size = buf.readUInt32LE(i + 4);
    list.push({ id: buf.toString('ascii', i, i + 4), data: buf.subarray(i + 8, i + 8 + size) });
    i += 8 + size + (size & 1);
  }
  list = list.filter(c => c.id !== 'XMP ');
  let vp8x = list.find(c => c.id === 'VP8X');
  if (vp8x) vp8x.data = Buffer.from(vp8x.data);
  else {
    const meta = await sharp(buf).metadata();
    const d = Buffer.alloc(10);
    d[0] = meta.hasAlpha ? 0x10 : 0;
    d.writeUIntLE(meta.width - 1, 4, 3);
    d.writeUIntLE(meta.height - 1, 7, 3);
    vp8x = { id: 'VP8X', data: d };
    list.unshift(vp8x);
  }
  vp8x.data[0] |= 0x04;
  list.push({ id: 'XMP ', data: Buffer.from(packet, 'utf8') });
  const payload = Buffer.concat([Buffer.from('WEBP'), ...list.map(c => {
    const h = Buffer.alloc(8);
    h.write(c.id, 0, 'ascii');
    h.writeUInt32LE(c.data.length, 4);
    return Buffer.concat([h, c.data, Buffer.alloc(c.data.length & 1)]);
  })]);
  const head = Buffer.alloc(8);
  head.write('RIFF', 0, 'ascii');
  head.writeUInt32LE(payload.length, 4);
  return Buffer.concat([head, payload]);
}

const check = process.argv.includes('--check');
let done = 0;
for (const name of fs.readdirSync('public')) {
  if (!/\.(jpe?g|webp)$/i.test(name)) continue;
  const rule = RULES.find(([re]) => re.test(name));
  if (!rule?.[1]) { if (check) console.log(`left alone  ${name}`); continue; }
  const [, holder, year] = rule;
  done++;
  if (check) { console.log(`${holder.padEnd(11)} ${name}`); continue; }
  const file = path.join('public', name);
  const buf = fs.readFileSync(file);
  const out = /webp$/i.test(name) ? await intoWebp(buf, xmp(holder, year)) : intoJpeg(buf, xmp(holder, year));
  const before = await sharp(buf).raw().toBuffer();
  if (!before.equals(await sharp(out).raw().toBuffer())) throw new Error(`${name}: pixels changed`);
  fs.writeFileSync(file, out);
}
console.log(`${check ? 'would stamp' : 'stamped'} ${done} files`);
