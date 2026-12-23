# Handover 04: Off the clock and the intro on wide screens

Written Tue 22 Dec 2026, about 11:40 IST, on the branch `off-the-clock-layout`. Paths are relative to the repo; `path:line` points at the line as committed. The screenshots sit outside the repo, in `../rohith-portfolio-review/design/04-off-the-clock/`.

**Asked for.** Sheldon, 08:49 IST, on Off the clock at 1728 × 1084: "make the pictures bigger, and there's white space in the right which looks empty or unfilling, try adding something which should sync with the rest of the design". 08:51 IST, on the intro: "make this picture bigger too". The rulings of 09:0x, 09:1x and 09:4x IST set the rules; the checkpoint at `febf4f0` got its GO at 10:3x IST, with four additions from review 04 (`../rohith-portfolio-review/04-tool-fix-review.md`, S4, S6, N3).

**Base:** `f74ab80` ("Add the round-3 integration handover"); `effects` was fast-forwarded to it and the branch made from it. `main` at `3b823fe` (the site fixes) was merged in at `d833668`; `main` has not moved since (checked at 11:32). **Last code commit:** `b221c01` (`b221c017a06eedbfb99a4ca107b804a5f6c46f98`), the parent of the commit that adds this file (D32). The branch has 16 commits of its own, the merge included, all as "Portfolio build <portfolio-build@localhost>" (author and committer). Nothing was pushed or fetched; `package.json` and `package-lock.json` are unchanged.

| Commit | What it does |
| --- | --- |
| `1c26525` | The helix fitted to its stage at the brief's proportions; only uncovered tiles take taps |
| `e753dc9` | Bigger tiles and the index of the seven pictures beside the stage |
| `2929f69` | The intro and Off the clock run out to the header's right edge; a wider portrait column |
| `c942c87` | The intro portrait's particle cap grows with its frame |
| `d833668` | Merge of `main` (`3b823fe`) |
| `b3f98dc` | The fit uses the farthest reach in a glide, tilt included |
| `87aaef9` | The index beside the stage from 1000 px, in one row under it on tablets, a strip on phones |
| `febf4f0` | The brief's portrait share kept on landscape tablets (the checkpoint) |
| `6dcda24` | No tile narrower than the brief's; the stage at least as tall as that tile needs |
| `9f968ab` | Unit tests for the fitted helix |
| `80339ff` | Unit test for the growing cap |
| `182d65b` | The gallery spec: the index, the Tab order, exact 360 px values |
| `3384e9e` | New spec: right edges at 1440, 1728 and 1920 px, and the 1728 × 1084 sizes |
| `c631fa4` | `LEFT_OUT` deleted from the hit-area spec |
| `93535c2` | docs/parts/effects.md |
| `b221c01` | Three comments brought in line with D54 (no change to the built scripts or styles) |

## 1. What a visitor sees now

Measured while taking the before and final shots (section 7). Sizes in CSS px; "before" is `main` at `3b823fe`.

| Screen | Front tile, before → now | Stage, before → now | Off the clock's right edge → the header's |
| --- | --- | --- | --- |
| 1728 × 1084 | 170 × 221 → 298 × 387 | 1280 × 560 → 1140 × 720, the index beside it | 1360 → 1648, header 1648 |
| 1920 × 1080 | 170 × 221 → 298 × 387 | 1280 × 560 → 1332 × 720 | 1360 → 1840, header 1840 |
| 2560 × 1440 | 170 × 221 → 298 × 387 | 1280 × 560 → 1332 × 720 | 1360 → 1840, left-aligned; header 2480 |
| 1440 × 900 | 170 × 221 → 248 × 322 | 1280 × 504 → 936 × 600 | 1352 → 1368, header 1368 |
| 1280 × 800 | 170 × 221 → 206 × 268 | 1152 × 448 → 832 × 500 | 1216, as the header |
| 1024 × 768 | 170 × 221 → 192 × 250 | 922 × 430 → 611 × 468 | 973, as the header |
| 768 × 1024 | 170 × 221 → 225 × 293 | 691 × 560, the index in one row under it | 730, as the header |
| 390 × 844 | 120 × 156 → 137 × 178 | 351 × 473 → 351 × 390, a strip of thumbnails under it | 371; header 374 |
| 360 × 740 | 120 × 156 → 126 × 164 | 324 × 414 → 324 × 380 | 342; header 344 |

At the suite's 1280 × 720 the stage is 832 × 420 and the tile 172 px. On phones the stage is shorter than before (390 instead of 473 px at 390 × 844) because the tiles there are sized by the width and the extra height was empty; it stays inside the brief's 380 to 560 px.

| Screen | Intro portrait, before → now | Particles, before → now | Text column, before → now |
| --- | --- | --- | --- |
| 1728 × 1084 | 426 × 532 → 590 × 737 (1.38 times) | 5,200 → 9,983 | 790 → 914 |
| 1920 × 1080 | 426 × 532 → 588 × 734 | 5,200 → 9,909 | 790 → 1108 |
| 2560 × 1440 | 426 × 532 → 600 × 750 | 5,200 → 10,335 | 790 → 1096 |
| 1440 × 900 | 428 × 535 → 490 × 612 | 5,200 → 6,881 | 795 → 749 |
| 1280 × 800 | 385 × 482 → 435 × 544 | 5,200 → 5,437 | 716 → 666 |
| 1024 × 768 | 308 × 385, unchanged | 5,200 | 572 |
| 768 × 1024 | 231 × 289 → 290 × 363 | 2,983 → 4,758 | 429 → 370 |
| 390 × 844, 360 × 740 | 300 × 375, unchanged, under the text | 2,600 | 351, 324 |

About's portrait at 1728 × 1084 is 453 × 566 at [907, 203] with 5,200 particles, before and now. The intro and Off the clock each fit one screen at every size above from 768 px wide (the page is exactly the screen's height); before, Off the clock ran 7 px past the screen at 1280 × 800 and 12 px at 1024 × 768.

## 2. Choices inside the item (ruled to stand at 10:3x IST)

- **Width.** One rule for both sections, `max-width: calc(1760px + 2 * var(--spacing-inset))` (styles/sections.css:15-20). Up to 1920 px the right edge meets the header's; wider screens keep a 1920 px section, left-aligned as the others are (brief :92 says left-aligned). Not chosen: no limit, or centring.
- **Index.** Seven buttons in one visual, `gallery-index` (one data-img), inside the existing gallery group, so Off the clock keeps its two groups and their data-box frames. Before the gallery loads, its frame reserves the index's seven cells at their final size. Beside the stage from 1000 px rather than 1100 px: at 1024 × 768 the index under the stage gave a 173 px tile and a page that scrolled.
- **Caption.** It names the picture the helix is going to, so a jump across several tiles is announced once.
- **Taps.** Under 600 px only the front tile takes taps: the phone shape tucks a side tile behind the front tile's edges. Brief 7.2 asks only for tapping the front tile; the index, the arrows and a drag reach every picture.
- **Fit.** The tile is the widest whole one whose front-facing tiles fit the stage at their farthest (positions in steps of 0.05 through a glide, at ±14° tilt), 4 px to spare, never below the shape's own tile (170, or 120 under 600 px) and never above 340 px. The stage's least height from 600 px, 416 px, leaves room for a 170 px tile, which needs 413.7 px by the same arithmetic.
- **Intro.** The portrait's share is the brief's 35% of the width less the gap, and 42% from 1280 px and on screens taller than wide (from 760 px). 42% everywhere made the intro wrap to a seventh line at 1024 × 768 and run 28 px past the screen, so landscape tablets keep 308 px.

## 3. Files changed since `3b823fe` (13)

| File | Lines | What |
| --- | --- | --- |
| styles/sections.css | :15-20, :61-77, :138 | The width rule; the intro's portrait column and its share; the portrait frame's comment |
| styles/effects.css | :19-60, :64-68, :87-99, :128-131, :140-267 | The gallery grid and the stage heights; `.spiral` clipped (`overflow: clip`), so scrolling a tile into view never moves the helix; tiles sized from `--spiral-tile`, their caption's type with them; the index, its three layouts and its accent ring |
| components/fx/spiral.ts | :12-26, :51-60, :64-125, :137-168 | The shapes with their perspective, `spiralShape`, `scaleShape`, `reach`, `fitSpiral`, `sideTilesClear`, `tappable` in `tileLook` |
| components/fx/SpiralGallery.tsx | :8-18, :28-66, :75-118, :239-241, :383-423, and one-line changes between | The fit on resize, the front and aim, `show(k)`, the index markup and the caption |
| components/fx/GallerySlot.tsx | :4-7, :18-25, :30-42, :52 | The index visual and its reserved cells before the gallery loads |
| components/fx/particles.ts | :17-21, :81-89 | `capArea`, `particleCap(width, growArea)` |
| components/fx/ParticlePortrait.tsx | :51-52, :142-143, :271-282 | Only the intro passes its frame's area |
| docs/parts/effects.md | rows 9b, 12b and the aesthetic-usability effect; the notes | The index's visual, the laws other parts use, how to see them, four new known limits |
| tests/unit/effects-spiral.test.ts, tests/unit/effects-particles.test.ts | | Section 4 |
| tests/e2e/effects-gallery.spec.ts, tests/e2e/effects-layout.spec.ts (new), tests/e2e/tap-targets.spec.ts | | Section 4 |

Not touched: content/ (no new words or numbers; check:output still finds 48 numbers on 2 pages), public/ (the thumbnails are the seven gallery files through next/image, lazy, `sizes="96px"`), decisions.md, design.md, tasks.md, README.md, lib/sections.ts, components/sections/, Header.tsx, Intro.tsx, Projects.tsx, app/resume/page.tsx, styles/ui.css, styles/interactions.css, styles/recruiter-view.css, and every other spec.

## 4. Tests changed and added

No test was loosened or skipped. Each old value that the redesign changed was replaced by the new exact value.

**tests/unit/effects-spiral.test.ts, 13 → 20 tests.**
- Changed: "uses R 300, Y 34 and 170 px tiles, and R 150, Y 26 and 120 px tiles under 600 px" is now "has the brief shapes: R 300, Y 34 and 170 px tiles, and R 150, Y 26 and 120 px tiles under 600 px" (`spiralSize` became `spiralShape`, and each shape carries perspective 1100). "places tile i at i − t ..." and "fades by 0.35 + 0.65 cos(angle) ..." call `spiralShape`, nothing else changed.
- Added, under "the helix scaled to its stage (decision D54)": "scales every length of a shape together, so the helix keeps its shape"; "measures how far the tiles facing front reach, mid-glide and at full tilt, per px of tile"; "fits the widest whole tile to the stage: 298 px on a 1728 x 1084 screen, 1.75 times the brief"; "fits the stages of the other tested screens"; "keeps every tile facing front inside the stage, at its farthest, with the margin to spare"; "never goes below the brief tile or above 340 px, and keeps the shape before the stage has a size"; "lets only tiles the front tile leaves uncovered take taps: side tiles on the desktop shape, none on the phone shape".

**tests/unit/effects-particles.test.ts, 18 → 19.** Added: "grows the intro frame cap with its area above the 1728 x 1084 frame of before, so dots per area hold (decision D54)".

**tests/e2e/effects-gallery.spec.ts, 9 → 13 (11 chromium, 2 reduced-motion).** Lookups by a caption are scoped to the stage or the index, since a tile and its thumbnail share the name (review 04 S4).
- Changed: "the keyboard alone moves the gallery, and the caption is announced" (Tab now goes front tile, the seven thumbnails in order, Previous, Next); "a tap on the front tile opens it; the close button and a tap on the backdrop close it" and "a tap on a side tile brings it to the front without opening it" (scoped to the stage); "at 360 px the tiles are 120 × 156 on a smaller helix and nothing scrolls sideways" is now "at 360 px the phone helix is scaled to its 324 × 380 stage: 126 px tiles, and nothing scrolls sideways", pinning the stage 324 × 380, `--spiral-tile: 126px; perspective: 1155px;`, the tile at `126px` × `163.797px` (126 × 1.3 on Chromium's 1/64 px grid), tile 1 at `translateY(27.3px) rotateY(34deg) translateZ(157.5px) rotateZ(0deg)` and the helix at `translateZ(-157.5px)`.
- Added: "the index brings its picture to the front and marks it; the arrows move the mark"; "Tab reaches each thumbnail, and Enter or Space brings its picture to the front"; "at 360 px the index is one row of seven 44 px thumbnails that fits the screen and takes taps"; "with reduced motion the index jumps at once" (@reduced-motion).

**tests/e2e/effects-layout.spec.ts, new, 6 tests.** "at 1440 × 900 / 1728 × 1084 / 1920 × 1080 the intro and Off the clock end where the header ends, and the other sections stay 1280 px wide" (three tests: the header's content edge, the intro's and Off the clock's content edges, the portrait's and the index's right edges, and Experience, Projects and About at 1280 px). Under "at 1728 × 1084 (decision D54)": "the front gallery tile is 298 px wide, at least 1.5 times the 170 px of before" (`--spiral-tile: 298px; perspective: 1928px;`); "the intro portrait is 0.8 × 68% of the screen's height wide, 1.3 times its old 425.6 px, and its cap grows with its area" (589.7 px, 9,983 particles, equal to `particleCap` of its frame); "About's portrait keeps its 453 px frame and its 5,200 particles, as before" (453 × 566.25).

**tests/e2e/tap-targets.spec.ts, the same 5 tests.** `LEFT_OUT` is gone, with its verdict, its parameter and its part of the summary line; nothing else changed. No tile is left out now: a visible tile is probed, and passes, or takes no pointer events and is counted as not judged, as any such control is. The summary lines read: 360 and 390 px, 84 controls in 10 views, 79 pass, 0 fail, 5 not judged; 768 px, 84, 80 pass, 4 not judged; 1024 and 1440 px, 100, 96 pass, 4 not judged. The not-judged counts equal the visible tiles that take no pointer events on the final build (6 visible; 1 takes taps under 600 px, 2 from 600 px). The seven thumbnails pass at every width. Review 04 N1 had 77 and 93 controls with 6 tiles left out on `main`.

## 5. The full chain on `b221c01`

| Command | Result |
| --- | --- |
| `npm run lint` | exit 0 |
| `npm run typecheck` | exit 0 |
| `npm test` (11:32 to 11:37 IST) | exit 0: 113 unit tests in 8 files; build, 8 static routes; check:output passed, 136 files (47 built, 89 source and docs), 2 binary bodies skipped, 48 numbers on 2 pages; check:js passed (below); test:e2e 178 passed, 0 failed, 0 skipped, in 4.2 min at 2 workers: 140 chromium, 20 tour, 18 reduced-motion |
| `npm run build:driver` | exit 0 |
| `npm run test:e2e:driver` | 14 passed |

The same chain had passed on `93535c2` (11:15 to 11:21 IST) with the same counts. `b221c01` changes three comments only, and the 16 built scripts and stylesheets in `.next/static` are byte-identical between the two builds (sha256 of each), so the final shots, taken on the `93535c2` build, show what `b221c01` builds. No test failed in either run.

**check:js** (gzip level 6, over the 136,735 B framework baseline): `/` 9 scripts, 169,831 B in all, the site's own share 33,096 B (32.3 KiB), within 150,000 B; `/resume` 8 scripts, 155,048 B, own share 18,313 B. On `main` they were 33,034 B and 18,313 B (handover/04-site-fixes.md:65): the redesign adds 62 B to the first load of `/`. GallerySlot.tsx is the one changed file in the first load, and its frame now reserves the index. The gallery's code with the index's buttons, spiral.ts, the portrait and particles.ts still load after the dialog choice (GallerySlot.tsx:48, PortraitSlot.tsx:18).

## 6. Measurements

**Particle frame time against D7,** the formed intro's idle loop over 3 s, 180 frames each, in Chromium on this machine at a device pixel ratio of 1:

| Screen | Particles | Work per frame | With the CPU slowed four times |
| --- | --- | --- | --- |
| 1728 × 1084 | 9,983 | 1.27 ms | 4.68 ms |
| 1440 × 900 | 6,881 | 0.86 ms | 2.83 ms |
| 1024 × 768 | 5,200 | 0.69 ms | 2.5 ms |
| 2560 × 1440 | 10,335 | 1.17 ms | 4.58 ms |

In all eight runs the mean frame was 16.67 ms, the 95th percentile at most 16.8 ms, and no frame took over 20 ms. The 1024 × 768 row was measured on a 387 × 484 frame, before `febf4f0` put the 308 px back; its cap is 5,200 either way. The portrait's code has not changed since these runs, apart from a comment. The cap's arithmetic: `max(5200, round(5200 × area / (425.6 × 532)))` from 760 px, the old 1728 × 1084 frame's dots per area; 2,600 under 760 px.

**Intro sweep,** 600 screen sizes from 760 to 2560 px wide and 600 to 1440 px tall, each with the new rules and with the old ones put back: no size that fit one screen before overflows now, the text column is always wider than the portrait, and the portrait is never smaller than before. It ran on the `febf4f0` build; the intro's rules have not changed since, apart from a comment.

**Layout shifts** on the final build at 1728 × 1084, 1440 × 900, 1024 × 768, 768 × 1024 and 360 × 740, from loading "/" with the tour chosen through Off the clock with its images loaded: every shift without a recent input came from the typing caret moving along the intro's lines (`span.intro__caret`, `span.build-caret`; 106 entries, 0.0016 to 0.005 in all per size). None came from the portrait, the stage, the tiles or the index. Every tile and thumbnail image is `loading="lazy"`; the thumbnails ask for `sizes="96px"`.

## 7. Screenshots

`../rohith-portfolio-review/design/04-off-the-clock/`, 61 files:
- 19 `*-before.png`, from `main` at `3b823fe`.
- 21 `*-checkpoint.png`, from `febf4f0`. They predate `6dcda24`, which took the fit's margin from 8 to 4 px, so their tiles are 2 to 4 px narrower (294 against 298 px at 1728 × 1084, 123 against 126 px at 360 × 740).
- 21 `*-final.png`, from `93535c2`: intro and gallery at 1728 × 1084, 1920 × 1080, 1440 × 900, 1280 × 800, 1024 × 768, 768 × 1024, 390 × 844, 360 × 740 and 2560 × 1440; the gallery at 1728 × 1084 with a photograph in front and with the lightbox open; About at 1728 × 1084. Phones and the 768 px gallery are full-page shots.

## 8. For the base chat at the merge

**decisions.md: add D54** (the row as it should read):

```
| D54 | Off the clock and the intro on wide screens (brief sections 5, 7.1 and 7.2). Asked by Sheldon on 22 Dec 2026 at 08:49 IST, on Off the clock at 1728 × 1084: "make the pictures bigger, and there's white space in the right which looks empty or unfilling, try adding something which should sync with the rest of the design"; and at 08:51 IST, on the intro portrait: "make this picture bigger too". Against the brief: (1) max content width 1280 px (01-PRODUCT-BRIEF.md:92): the intro and Off the clock may be 1760 px wide plus the insets, so on screens up to 1920 px their right edge meets the header's; wider screens keep a 1920 px section, left-aligned; the other sections keep 1280 px (styles/sections.css:15-20). (2) Intro text 1.3fr, portrait 0.7fr (brief :100): from 760 px the portrait's column is min(its share, 0.8 × 68dvh, 600 px), the share being the brief's 35% of the width less the gap, and 42% from 1280 px and on screens taller than wide; the text takes the rest and stays the wider; under 760 px the portrait stays under the text, at most 300 px (styles/sections.css:59-77, :137-148). (3) Stage 380 to 560 px tall (brief :103): clamp(380px, min(56vh, 100vw), 560px) under 600 px, clamp(416px, min(56vh, 100vw), 560px) from 600 px, clamp(416px, calc(100vh - 300px), 720px) from 1000 px beside a clamp(280px, 22vw, 380px) column (styles/effects.css:27-60). (4) Tiles 170 × 221 and 120 × 156, R 300 and Y 34, and R 150 and Y 26 under 600 px, perspective 1100 px (brief :173): each shape is scaled whole, tile, R, Y and perspective together, to the widest whole tile whose front-facing tiles fit the stage at their farthest in a glide and at full tilt with 4 px to spare, never below the shape's own tile and never above 340 px (components/fx/spiral.ts:9-27, :51-125; components/fx/SpiralGallery.tsx:97-101): 298 px at 1728 × 1084, 248 px at 1440 × 900, 172 px at 1280 × 720, 126 px at 360 px. (5) Caps of 5,200 and 2,600 particles (brief :167, D7): the intro's desktop cap grows in proportion to its frame's area above the 425.6 × 532 px frame it had at 1728 × 1084, so the dots per area hold, 9,983 there; About keeps 5,200 and phones 2,600 (components/fx/particles.ts:17-21, :81-90; components/fx/ParticlePortrait.tsx:142, :271); the idle loop took 1.27 ms a frame at 1728 × 1084, 4.68 ms with the CPU slowed four times, with no frame over 20 ms. (6) Caption and arrows under the gallery (brief :103): from 1000 px they sit beside the stage, under the index. Added: an index of the seven gallery pictures, visual gallery-index in the gallery's group, listed in lib/sections.ts after gallery-spiral; one button per picture named by its caption, the picture in front or on its way there marked by aria-current and a 3 px accent ring; a click, Enter or Space brings its picture to the front, at once under reduced motion, and the caption names that picture; beside the stage from 1000 px, in one row under it from 760 px, in a strip of seven squares at least 44 px wide under 760 px (components/fx/SpiralGallery.tsx:383-423; components/fx/GallerySlot.tsx:18-46; styles/effects.css:140-267). Under 600 px only the front tile takes taps, since a side tile is partly covered there (components/fx/spiral.ts:137-168; components/fx/SpiralGallery.tsx:110). Amends D53: the gallery's tiles are judged by tests/e2e/tap-targets.spec.ts. | Sheldon's requests of 22 Dec 2026, 08:49 and 08:51 IST; rulings of 09:0x, 09:1x and 09:4x IST and the checkpoint GO of 10:3x IST; review 04 S4, S6 and N3 | styles/sections.css; styles/effects.css; components/fx/spiral.ts; components/fx/SpiralGallery.tsx; components/fx/GallerySlot.tsx; components/fx/particles.ts; components/fx/ParticlePortrait.tsx; tests/e2e/effects-gallery.spec.ts; tests/e2e/effects-layout.spec.ts; tests/e2e/tap-targets.spec.ts; tests/unit/effects-spiral.test.ts; tests/unit/effects-particles.test.ts |
```

**decisions.md: D53** (:59). Its last sentence, "The spiral gallery's tiles are left out of the spec until the Off the clock redesign is merged: at 360 and 390 px a side tile is partly covered by the tile in front of it.", becomes "The spiral gallery's tiles are judged too: under 600 px a side tile partly covered by the tile in front of it takes no pointer events, so it is not judged (D54)."

**The brief's numbers the run record should list as ruled deviations** (review 04 S6):

| Brief | Now | Where |
| --- | --- | --- |
| Max content width 1280 px (:92) | Intro and Off the clock 1760 px plus the insets; the rest 1280 | styles/sections.css:15-20 |
| Intro 1.3fr / 0.7fr (:100) | Portrait min(35% or 42% share, 0.8 × 68dvh, 600 px); under 760 px as before | styles/sections.css:59-77, :137-148 |
| Stage 380 to 560 px (:103) | 380 to 560 px under 600 px, 416 to 560 px from 600 to 999 px, 416 to 720 px from 1000 px | styles/effects.css:39-60 |
| Tiles 170 × 221, 120 × 156; R 300 Y 34, R 150 Y 26 (:173) | Scaled whole to the stage, 170 (120) to 340 px | components/fx/spiral.ts:51-125 |
| Perspective 1100 px (:173) | Scaled with the tile (1928 px at 1728 × 1084, 1155 px at 360 px) | components/fx/SpiralGallery.tsx:97-101 |
| 5,200 / 2,600 particles (:167, D7) | The intro's 5,200 grows with its frame's area; About 5,200; phones 2,600 | components/fx/particles.ts:81-90 |
| Caption with prev/next under the gallery (:103) | Beside the stage from 1000 px, under the index | styles/effects.css:140-150 |

**lib/sections.ts:132**, Off the clock's visuals: add `{ id: 'gallery-index', kind: 'gallery', handles: ['scan'], group: 'gallery' }` after the `gallery-spiral` entry, never before it. GallerySlot.tsx:16 takes `visualForGroup('off-the-clock', 'gallery').id`, the first visual of the group, as the gallery's id (lib/sections.ts:166-170); listed first, the index would become the gallery. Once it is listed, tests/e2e/contract.spec.ts:19-21 checks that the page holds one `[data-visual="gallery-index"][data-img="gallery"]`, which it does.

**design.md.** :40, after "with the lightbox", add "and the index of thumbnails". :90, Off the clock's visuals: "gallery-spiral, gallery-index (in that order, D54)". :144, after "the 1280 px content width", add "(the intro and Off the clock may be 1760 px wide, styles/sections.css, D54)".

**tasks.md.**
- :205 E1, after "with D7's sampling": "and the intro's cap growing with its frame (D54)".
- :206 E2, after "the aria-live caption": "; the helix fitted to its stage, and the index of the seven pictures with the front one marked (D54)".
- :131 9b: "components/fx/SpiralGallery.tsx and components/fx/spiral.ts (formula from components/tour/tilt.ts)".
- :135 12b: add "; the tile it grows from is sized by components/fx/spiral.ts (D54)".
- :137 14: "components/fx/spiral.ts and components/fx/SpiralGallery.tsx".
- :144 aesthetic-usability: "components/fx/ParticlePortrait.tsx and components/fx/particles.ts (particle portrait, its cap growing with the intro's frame, D54); styles/sections.css (the intro's portrait column, D54); app/globals.css (one accent per screen, careful type)".
- :146 Fitts's law: "components/fx/SpiralGallery.tsx and styles/effects.css (52 px gallery arrows, the index's thumbnails at least 44 px, D54)".
- :155 recognition over recall: "components/fx/SpiralGallery.tsx (gallery captions, the index with the picture in front marked, D54)".
- :161 Postel's law: "(mouse, touch, keyboard and the index)".

**README.md.**
- Rows 9b (:77), 12b (:81), 14 (:83) and the aesthetic-usability effect (:88): copy them from docs/parts/effects.md.
- Fitts's law (:90): in its files, "components/fx/SpiralGallery.tsx and styles/effects.css (52 px gallery arrows, and the index's thumbnails, never under 44 px)"; at the end of its note, "The gallery's tiles are judged too; a side tile the front one covers takes no taps (decision D54)."
- Recognition over recall (:99): "components/fx/SpiralGallery.tsx (gallery captions, and the index of the seven pictures with the one in front marked)".
- Postel's law (:105): "(mouse, touch, keyboard and the index)".
- The dated paragraph under "Tests and checks" (:40): the counts in section 5.

## 9. Noticed and left alone

- Under 600 px the header row pads 16 px (styles/interactions.css:25) while sections use the 5vw inset, so a section's right edge sits 2 to 3 px inside the header's (342 against 344 at 360 px, 371 against 374 at 390 px). It is the same on `main`, and neither file's rule is this item's.
- At 320 px, below the brief's 360, the phone tile stays at its 120 px floor, and a tile facing front can reach about 10 px past each side of the stage at the end of a glide, where the stage clips it. The same shape on the same stage did so before; not checked by eye.
- Review 04's S2 and S3 (the final check's B4 mask check never looks at `gallery-index`; B7 cannot tell the seven thumbnails apart) and the stale note at b6-interactions.mjs:354 belong to the final-check chat's tools.
- tests/e2e/effects-portrait.spec.ts:25-27 still checks "at most 5,200" at 1280 × 720, where the intro's cap is 5,200; the growing cap is pinned at 1728 × 1084 by the new layout spec instead.

## 10. What I could not check

- Lighthouse: not run. Its runs load "/" in the dialog state, where neither the portrait nor the gallery loads (review 04 N4), so they cannot see this change. Section 5 has check:js, and section 6 the layout shifts and the lazy images on the redesign itself.
- A screen at a device pixel ratio of 2, as most laptop screens are: the shots and the frame times are at a ratio of 1. At 2 the portrait's canvas has four times the pixels; its frame time there is not measured.
- Safari, Firefox and a real phone's touch; only Chromium ran.
- A screen reader: aria-current, the names and the polite caption were checked as attributes and text, not with VoiceOver or NVDA.
