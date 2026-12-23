# README rows: Effects

Owned by the Effects part. The integrator copies these rows into the README tables at merge. Keep one row per item; set Status to "done" once the item works in the running site, and say in Notes how to see it.

## Interactions (brief section 8)

| # | Interaction | File | Status | Notes |
| --- | --- | --- | --- | --- |
| 9b | Velocity tilt, gallery tiles | components/fx/SpiralGallery.tsx; components/fx/spiral.ts (the tilt per frame); components/tour/tilt.ts (the formula, `TILE_TILT`, owned by the Tour engine) | done | Drag or fling the gallery in Off the clock: the tiles lean around Z by clamp(velocity × 60, −14°, 14°) while it moves and settle to 0 as it snaps to a tile. None under reduced motion. The helix keeps the brief's shape, scaled to its stage (decision D54). |
| 12b | Expand the same element, gallery tiles | components/fx/Lightbox.tsx; components/fx/SpiralGallery.tsx (opens it); styles/effects.css (the grow, the backdrop) | done | Tap the front tile, or press Enter on the gallery: a copy of the tile's image grows from the tile to a centred 4:5.2 frame over a dark backdrop, and shrinks back to the tile on a tap, the close button or Esc; focus goes back where it was (the demo's overlay copy with FLIP, decision D40). Opens and closes at once under reduced motion. The front tile is 298 px wide at 1728 × 1084, 172 px at 1280 × 720 and 126 px at 360 px (decision D54). |
| 14 | Rubber band past the edge | components/fx/spiral.ts (the drag at 0.35 past either end, the pull back); components/fx/SpiralGallery.tsx | done | Drag right on the first painting or left on the last photograph: the helix gives at about a third of the pull and springs back. An arrow key or button step past either end bounces off it. |

## UX laws (brief section 9)

| Law | Where it shows (brief) | File | Status | Notes |
| --- | --- | --- | --- | --- |
| Aesthetic-usability effect | Particle portrait, one accent per screen, careful type | components/fx/ParticlePortrait.tsx and components/fx/particles.ts (particle portrait); app/globals.css (one accent per screen, careful type); styles/sections.css (the intro's portrait column) | done | The portrait forms from scattered particles at the start of the intro and again when About is built; the pointer pushes particles within 64 px. Its dots are the photo's own colours, one per kept 2.5 px cell of the person. The intro portrait grows with the screen, to 589.7 × 737.1 px at 1728 × 1084, and keeps the same dots per area at every size: about 23,600 particles there (decisions D54 and D56). |

## Other README notes

### The handles the Effects part reads from the build state

Nothing calls these: each visual reads its section's state from `lib/build-state.ts` (decision D3). The Tour engine owns the scan mask on placed visuals (D30).

| Handle | Visual | What happens | File |
| --- | --- | --- | --- |
| form | both portraits | Particles spread around the frame and spring to the photo when the visual is placed, and when a new intro build starts with it already placed; nothing is drawn while a build hides it | components/fx/ParticlePortrait.tsx, components/fx/particles.ts |
| scatter | intro portrait | While the intro's phase is clearing or exit, the particles fly apart under gravity and fade out in about a second | components/fx/ParticlePortrait.tsx, components/fx/particles.ts |
| still | both portraits | Under reduced motion or with the tour off, the portrait is drawn once, final, with no pointer effect | components/fx/ParticlePortrait.tsx |
| start | gallery | Until a build places it, the gallery is hidden and takes no input; once placed it starts from the first painting | components/fx/SpiralGallery.tsx |
| grow | charts | Bars sit at scaleX(0) while their group is a skeleton and grow from the left over 900 ms when it is filled; a build that completes without filling them shows final values at once | styles/effects.css, components/fx/charts.tsx |

The gallery's index of thumbnails is its own visual, `gallery-index`, in the gallery's group (components/fx/GallerySlot.tsx); the only handle it has is the Tour engine's scan.

The `tests/e2e/effects-*.driver.spec.ts` specs show each handle on the driver build (`npm run build:driver && npm run test:e2e:driver`).

### Where other parts' laws use Effects files

- Fitts's law: the 52 px gallery arrows, and the index's thumbnails, never under 44 px across, components/fx/SpiralGallery.tsx and styles/effects.css.
- Jakob's law: Esc closes the lightbox, components/fx/Lightbox.tsx.
- Recognition over recall: the captions on the tiles and under the gallery, and the index of all seven pictures with the one in front marked in the accent colour and by aria-current, components/fx/SpiralGallery.tsx and styles/effects.css.
- Postel's law: mouse, touch, wheel, keyboard and the index all move the gallery, components/fx/SpiralGallery.tsx.
- Peak-end rule: the portrait that forms again in About, components/fx/ParticlePortrait.tsx.
- Visual hierarchy: the numbers come after the items, components/fx/charts.tsx.

### How to see them

- Portrait: open "/" with the tour chosen. Move the pointer through it. Turn on reduced motion, or press Skip the tour, and it is drawn still. On a wide screen the intro portrait is up to 600 px wide beside the wider text column, and the intro runs out to the header's right edge.
- Gallery: Off the clock. Drag, use the wheel, focus it and use the arrow keys, or pick a picture in the index: beside the stage from 1000 px, in one row under it from 760 px, in a strip under it on phones. Enter or a tap on the front tile opens the lightbox. Off the clock runs out to the header's right edge too.
- Charts: Experience. Each figure keeps its bars on one track width; the PACE rows share one scale per row, with the 10M to 12M range drawn solid to 10M and lighter to 12M, and the turnaround row on one time axis with a tick every 2 hours.

### Known limits

- The particle cap drops the lightest particles first (decision D7). Since D56 the portrait's photo has no background, so the cap of 40% of the cells is not reached and nothing is cut.
- The portraits draw more particles than the brief's 5,200: about 23,600 on the intro at 1728 × 1084 (9,983 before D56) and about 14,000 on About. With the CPU slowed four times the idle loop's work per frame at the 95th percentile was at most 5.8 ms on a 1728 × 1084 screen at scale 2, 5.0 ms at scale 1 and 1.7 ms on a 390 × 844 phone, over 3 quiet runs of each (1-minute load under 7 at the start and end), with no interval over 50 ms (bar: 8 ms, review 05 S8; decision D56).
- Only the intro portrait scatters (brief 6.2); lib/sections.ts also lists scatter on the About portrait, which brief 6.3 does not ask for.
- The device pixel ratio is read when the portrait's frame changes size; moving the window to a screen with another ratio keeps the old one until then.
- Tile images are requested at the lightbox's size (decision D9), so the lightbox shows the file the tile already has; all seven load when Off the clock is first shown, after the dialog choice. The index's thumbnails are requested at 96 px and load lazily.
- The dog painting is 396 px wide after its crop, so it looks soft in the lightbox on a 2× screen.
- The front tile stops at 298 px: from 1000 px the stage is at most 720 px tall, so a taller or wider screen gets the same helix with more room beside it.
- Under 600 px only the front tile takes taps: there a side tile is partly covered by the one in front of it, so it takes no pointer events; the index and the arrows reach every picture (decision D54).
- On landscape tablets under 1280 px the intro portrait keeps the brief's share of the width, 308 px at 1024 × 768: a wider one wrapped the intro's text onto a seventh line and pushed it past one screen (decision D54).
