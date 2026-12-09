// Prepares optimised assets for the Academy desktop.
// Usage: node scripts/prepare-assets.mjs <path-to-logo.png>
// Drop your own photos into public/academy/photos/originals/ and re-run to regenerate webp + thumbs.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const out = 'public/academy';
const logoSrc = process.argv[2];
fs.mkdirSync(`${out}/photos/originals`, { recursive: true });

if (logoSrc) {
  // trim whitespace only — never resize non-uniformly, so the logo keeps its proportions
  const trimmed = await sharp(logoSrc).trim({ threshold: 10 }).toBuffer();
  const meta = await sharp(trimmed).metadata();
  const side = Math.max(meta.width, meta.height);
  const square = await sharp(trimmed)
    .extend({
      top: Math.floor((side - meta.height) / 2), bottom: Math.ceil((side - meta.height) / 2),
      left: Math.floor((side - meta.width) / 2), right: Math.ceil((side - meta.width) / 2),
      background: { r: 255, g: 255, b: 255, alpha: 0 },
    })
    .png().toBuffer();
  // make the white background transparent-friendly: keep as-is but also emit a transparent version
  const { data, info } = await sharp(square).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const m = Math.min(r, g, b);
    if (m > 245) data[i + 3] = 0;
    else if (m > 225) data[i + 3] = Math.round(255 * (245 - m) / 20);
  }
  await sharp(data, { raw: info }).resize(512, 512).png().toFile(`${out}/logo-mark.png`);
  console.log('logo-mark.png', meta.width, 'x', meta.height, '-> 512 square');
}

// Optimise every original photo into webp full + thumb
const originals = fs.readdirSync(`${out}/photos/originals`).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
for (const f of originals) {
  const base = path.parse(f).name;
  const src = `${out}/photos/originals/${f}`;
  await sharp(src).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${out}/photos/${base}.webp`);
  await sharp(src).rotate().resize(480, 480, { fit: 'cover', position: 'attention' }).webp({ quality: 72 }).toFile(`${out}/photos/${base}-thumb.webp`);
  console.log('photo', base);
}
