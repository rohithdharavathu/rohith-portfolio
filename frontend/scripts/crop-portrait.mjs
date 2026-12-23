// Crops the colour cut-out of the portrait photo to photo-bw.jpg's framing, for the colour
// particle portrait, and makes its black background transparent. No pixel of the person is
// changed: each one keeps its colour or, on the background, becomes transparent.
// Reads assets-originals/portrait-colour-original.jpg (724 x 1568, the person cut out on pure
// black), writes public/assets/portrait-colour.webp (816 x 999).
//
// The box is photo-bw.jpg's frame in the cut-out's pixels. A fit of the cut-out's brightness to
// photo-bw.jpg over the face and collar (normalised cross-correlation 0.975, no rotation) gives
// photo-bw = 1.3253 x cut-out + (45.6, -334.7) px, so photo-bw.jpg's frame is the cut-out's
// x -34.4 to 782.0 and y 252.5 to 1251.5. The box rounds that to whole pixels; its 34 columns
// left of the cut-out and 58 right of it are transparent. It ends at y 1252, above the
// four-pointed sparkle mark in the cut-out's bottom-right corner (x 638 to 689, y 1482 to 1533),
// so the mark is never in the served file.
//
// The background: every region of near-black pixels (no channel above 16) that touches the
// cut-out's edge or holds at least 1,000 pixels (the two gaps between the arms and the body;
// the next largest dark region, 181 pixels, is in the hair), and then a ring 1 px wide around
// them, which is the dark edge the cut left on the person.
// Run: npm run assets:portrait
import sharp from 'sharp';

const FROM = 'assets-originals/portrait-colour-original.jpg';
const TO = 'public/assets/portrait-colour.webp';
const BOX = { left: -34, top: 253, width: 816, height: 999 };
const SPARKLE_TOP = 1482;
const NEAR_BLACK = 16;
const ENCLOSED = 1000;

if (BOX.top + BOX.height > SPARKLE_TOP) throw new Error('the box reaches the sparkle mark');

const { data, info } = await sharp(FROM).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const darkest = (p) => Math.max(data[p * 3], data[p * 3 + 1], data[p * 3 + 2]) <= NEAR_BLACK;

const background = new Uint8Array(width * height);
const seen = new Uint8Array(width * height);
for (let start = 0; start < width * height; start++) {
  if (seen[start] || !darkest(start)) continue;
  const region = [start];
  seen[start] = 1;
  let edge = false;
  for (let i = 0; i < region.length; i++) {
    const p = region[i];
    const x = p % width;
    const y = (p - x) / width;
    if (x === 0 || y === 0 || x === width - 1 || y === height - 1) edge = true;
    for (const q of [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1, y > 0 ? p - width : -1, y < height - 1 ? p + width : -1]) {
      if (q >= 0 && !seen[q] && darkest(q)) {
        seen[q] = 1;
        region.push(q);
      }
    }
  }
  if (edge || region.length >= ENCLOSED) for (const p of region) background[p] = 1;
}
const ring = [];
for (let y = 1; y < height - 1; y++) {
  for (let x = 1; x < width - 1; x++) {
    const p = y * width + x;
    if (!background[p] && (background[p - 1] || background[p + 1] || background[p - width] || background[p + width])) ring.push(p);
  }
}
for (const p of ring) background[p] = 1;

const rgba = Buffer.alloc(BOX.width * BOX.height * 4);
for (let y = 0; y < BOX.height; y++) {
  for (let x = 0; x < BOX.width; x++) {
    const u = x + BOX.left;
    const v = y + BOX.top;
    if (u < 0 || v < 0 || u >= width || v >= height) continue;
    const p = v * width + u;
    if (background[p]) continue;
    const o = (y * BOX.width + x) * 4;
    rgba[o] = data[p * 3];
    rgba[o + 1] = data[p * 3 + 1];
    rgba[o + 2] = data[p * 3 + 2];
    rgba[o + 3] = 255;
  }
}
const out = await sharp(rgba, { raw: { width: BOX.width, height: BOX.height, channels: 4 } })
  .webp({ quality: 90, alphaQuality: 100, effort: 6, smartSubsample: true })
  .toFile(TO);
console.log(`${TO}: ${out.width}x${out.height}, ${out.size} bytes`);
