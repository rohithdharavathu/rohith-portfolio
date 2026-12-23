// Crops the two painting photos to the painted canvas, so the stickers baked into the
// photos (hearts, a palette-and-brush sticker) and the room around them are cut away.
// Reads assets-originals/painting-NN-original.jpg, writes public/assets/gallery/painting-NN.jpg.
// The boxes are pixel coordinates in the originals, measured on the canvas edges.
// Run: npm run assets:paintings
import sharp from 'sharp';

const CROPS = [
  {
    // Dog painting: inside its black painted border. The photo is taken from below, so the
    // border runs at an angle; this box stays inside it on all four sides and stops
    // left of the black cup that stands in front of the lower right corner.
    from: 'assets-originals/painting-01-original.jpg',
    to: 'public/assets/gallery/painting-01.jpg',
    box: { left: 428, top: 318, width: 396, height: 466 },
  },
  {
    // Sky painting: inside the white paper margin and above the thumb that covers
    // the lower middle of the painting.
    from: 'assets-originals/painting-02-original.jpg',
    to: 'public/assets/gallery/painting-02.jpg',
    box: { left: 62, top: 552, width: 962, height: 536 },
  },
];

for (const { from, to, box } of CROPS) {
  const info = await sharp(from).extract(box).jpeg({ quality: 90, mozjpeg: true }).toFile(to);
  console.log(`${to}: ${info.width}x${info.height}, ${info.size} bytes`);
}
