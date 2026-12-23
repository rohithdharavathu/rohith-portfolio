# Handover 02: Effects

Written Tue 22 Dec 2026, about 04:45 IST. The Effects part (tasks E1 to E6) is built, tested and committed on branch `effects` in the worktree `../rohith-portfolio-effects`. Nothing was pushed; there is no remote. Paths are relative to the repo.

## 1. Where things stand

- **Last code commit:** `a0f90e6` (`a0f90e667af85726cec7fdff7e44a13c82073c68`), "Give each lightbox opening its own dialog, so it opens again right after a double Esc". It is the parent of the commit that adds this file.
- The branch starts at `77f8ff1` (main) and adds 10 code and docs commits before this handover, all as the repo-local identity "Portfolio build <portfolio-build@localhost>":

  | Commit | Message |
  | --- | --- |
  | 33d2ed9 | Style the portrait canvas, the helix, the lightbox and the chart grids |
  | 04e737f | Draw the particle portrait from the photo, forming, scattering and still from the build state |
  | 73e027b | Add the spiral gallery with inertia, the rubber band, tile tilt and a lightbox that grows from the tile |
  | c4ca1e4 | Draw each chart on one grid so its bars share a scale, with the PACE key and time axis |
  | da5230a | Show form, scatter, still, start and grow with driver specs |
  | 4de7883 | Keep quick steps past the last tile from cancelling the step before them |
  | 00e963b | Test the gallery, lightbox, charts and portrait with mouse, wheel, keyboard, reduced motion and 360 px |
  | 9499603 | Fill in the Effects README rows for 9b, 12b, 14, the aesthetic-usability effect and the handles |
  | 36a5f79 | Check that the Experience figures fit at 360 px |
  | a0f90e6 | Give each lightbox opening its own dialog, so it opens again right after a double Esc |

- **Files changed since 77f8ff1** (18, plus this handover), all owned by Effects in tasks.md: `components/fx/Lightbox.tsx` (new), `ParticlePortrait.tsx`, `PortraitSlot.tsx`, `SpiralGallery.tsx`, `charts.tsx`, `particles.ts` (new), `photo.ts` (new), `spiral.ts` (new); `styles/effects.css`; `docs/parts/effects.md`; `tests/e2e/effects-charts.driver.spec.ts`, `effects-charts.spec.ts`, `effects-gallery.driver.spec.ts`, `effects-gallery.spec.ts`, `effects-portrait.driver.spec.ts`, `effects-portrait.spec.ts` (all new); `tests/unit/effects-particles.test.ts`, `effects-spiral.test.ts` (new). `components/fx/GallerySlot.tsx` and `content/parts/effects.ts` are unchanged: no part needed a string of its own, so every word still comes from `content/site.ts`. No shared file and no other part's file was touched; `components/tour/tilt.ts` is imported, not edited.

## 2. What was built, task by task

**E1. Particle portrait** (`components/fx/ParticlePortrait.tsx`, `particles.ts`, `photo.ts`, `PortraitSlot.tsx`)
- A 2D canvas with `role="img"` and `site.selfWritten.portrait` as its label, filling the 4:5 frame the Sections part sizes (N10).
- `photo.ts` loads `/assets/photo-bw.jpg`, the URL app/page.tsx preloads, once, with a plain `new Image()` and no crossOrigin. PortraitSlot starts it at mount, in the first load, so the preload is used; ParticlePortrait waits for it. The photo is same-origin, so `getImageData` works.
- Sampling as brief 7.1 and D7: the photo cover-fitted onto about one cell per 4 CSS px; k = clamp((1 − luminance − 0.08) × 1.4, 0, 1); cells with k at or under 0.05 dropped; the rest kept with probability 0.3 + 0.7k; caps 5,200, and 2,600 under 760 px.
- Each particle springs to its target (stiffness 0.05, damping 0.84) with a ±0.5 px wobble. The pointer pushes within 64 px. Squares are 0.9 + 1.5k px in ink at four alpha levels, sorted by level so each level is one batch.
- Device pixel ratio up to 2; a ResizeObserver resamples. The loop stops while the canvas is out of view (an IntersectionObserver, which also covers the hidden section) or the tab is in the background.
- Handles, read from `lib/build-state.ts` by a pure rule (`portraitAction` in particles.ts):
  - form: the particles spread and converge when the visual is placed, and when a new build starts with it already placed (the start of the intro). Nothing is drawn while a build hides it.
  - scatter: while the intro's phase is clearing or exit, the particles fly apart under gravity and fade out in about a second.
  - still: under reduced motion or with the tour off, the portrait is drawn once, final, with no pointer effect.
- The canvas carries `data-particles` (idle, form, scatter, still), `data-formed` and `data-count`, which the specs read.

**E2. Spiral gallery and lightbox** (`components/fx/SpiralGallery.tsx`, `spiral.ts`, `Lightbox.tsx`)
- CSS 3D helix: perspective 1100 px, tile i at i − t with translateY(pos × Y) rotateY(pos × 34°) translateZ(R). R 300 and Y 34 with 170 × 221 tiles; R 150 and Y 26 with 120 × 156 tiles under 600 px. Opacity 0.35 + 0.65 cos(angle) facing front, 0.18 and grey facing away; the tile caption shows only facing front.
- One next/image per tile, lazy, with `sizes` that cover the lightbox (D9).
- Drag (pointer events, captured after 6 px), wheel (non-passive, so the page does not scroll under it) and arrow keys move t.
  - Inertia: velocity × 0.92 a frame, then a snap to the nearest tile.
  - Rubber band (14): past either end a drag moves at 0.35 and springs back; an arrow step past an end bounces off it.
  - Tile tilt (9b): `velocityTilt(v, TILE_TILT)` from `components/tour/tilt.ts`, around Z, settling to 0 on the snap.
- The 52 px arrows step one tile. The caption under the gallery is in an `aria-live="polite"` region. Only the front tile is in the tab order.
- Lightbox (12b): the demo's overlay copy with FLIP (D40), as a modal `<dialog>` in a portal on `document.body`. The copy shows the file the tile already loaded, grows from the tile's rectangle to a centred 4:5.2 frame over a dark backdrop, and shrinks back to the tile on a tap anywhere, the close button or Esc. Focus moves to the close button, then back to whatever opened it. A tap on a side tile brings it to the front instead.
- start handle: until a build places the gallery it is hidden and takes no input; once placed it starts from the first painting.
- Reduced motion: no glide, snap animation or tilt (keys, arrows and the wheel step one tile at once, a drag rests on the nearest tile on release), and the lightbox opens and closes without animating.

**E3. Charts** (`components/fx/charts.tsx`, `styles/effects.css`)
- grow handle: bars (`data-bar`) sit at scaleX(0) while their group is a skeleton and grow from the left over 900 ms when it is filled. A build that completes without filling a group (skip, cancel, below the fold) shows its final values at once.
- Each figure is now one grid with a shared value column, so all its bars run on tracks of one width. At 77f8ff1 each bar line was its own grid (`minmax(0, 1fr) auto`, styles/effects.css:103-108 there), so each track was as wide as its line minus its own value text, and the two bars of a PACE pair did not share a scale on screen. The 10M to 12M extension was also a separate bar that grew from its own left edge.
- PACE scales as `content/site.ts` types them: the range top, the larger value, the share, or 24 hours. The 10M to 12M bar is solid to 10M and lighter to 12M, grown as one bar. The turnaround row sits on one time axis with a tick every 2 of its 24 hours (no new text). A small key shows the before and after colours with the words `before` and `after` from site.ts.
- Every bar carries its value as text. The QMon note stays lower case as 02-CONTENT.md writes it, with a CSS first-letter capital. The scan mask stays the Tour engine's (D30).

**E4. Driver specs** (D28): `tests/e2e/effects-portrait.driver.spec.ts` (form on the intro and on About, form again at the start of a new intro build, scatter with the fade measured on the canvas, no scatter when About clears, still with the tour off and under reduced motion); `effects-gallery.driver.spec.ts` (start: hidden and inert until placed, then from the first painting); `effects-charts.driver.spec.ts` (grow: zero in a skeleton group, growing from the left when filled, final at once on completeAll). They read the canvas through a copy with willReadFrequently, so the page logs no readback warning. The ones that run with motion wait for the intro and the target section to be final before driving them, so a tour engine that plays the intro does not race them.

**E5. First load.** The portrait (2,710 B gzipped) and the gallery with its lightbox (3,459 B gzipped) are in chunks that "/" does not reference: they load after the dialog choice. In the first load are PortraitSlot with `photo.ts`, GallerySlot and the charts, as design.md plans.

**E6. README rows** in `docs/parts/effects.md`: 9b, 12b, 14 and the aesthetic-usability effect, each with every file where it lives and how to see it, all marked done. Also there: the five handles with their files, the other parts' laws that use Effects files (Fitts's 52 px arrows, Jakob's Esc, recognition over recall, Postel's law, the peak-end portrait, visual hierarchy) and the known limits.

## 3. Checks, run in the worktree on `a0f90e6`

Run from 04:39 to 04:40 IST, one heavy command at a time, Playwright at 2 workers, every server stopped after.

| Command | Result |
| --- | --- |
| `npm run lint` | 0 problems |
| `npm run typecheck` | 0 errors |
| `npm run test:unit` | 66 passed in 5 files (35 before, plus 18 in effects-particles and 13 in effects-spiral) |
| `npm run build` | passed; 6 static routes: `/`, `/_not-found`, `/icon.svg`, `/resume`, `/robots.txt`, `/sitemap.xml` |
| `npm run check:output` | passed: 123 files scanned (45 built, 78 source and docs), public file names checked, 48 distinct numbers on 2 pages all in 02-CONTENT.md, no test driver in the build |
| `npm run check:js` | passed (table below) |
| `npm run test:e2e` (every spec) | 45 passed in 24.2 s: 41 in chromium, 4 in reduced-motion. That is the 29 from before plus 16 Effects tests: 13 in chromium (charts 3, gallery 8, portrait 2) and 3 in reduced-motion |
| `npm run build:driver && npm run test:e2e:driver` | 9 passed in 13.5 s: the shared driver spec and the 8 Effects driver specs |
| `node scripts/check-built-output.mjs --dist .next-e2e` | exit 1, as designed: the driver is in the driver build |
| `npm run build`, then `npm run check:output` and `npm run check:js` again | passed with the same counts and bytes |

Repeat runs for flakiness, earlier the same hour, with `--repeat-each=3`: the Effects end-to-end specs, 45 of 45; the gallery specs on the final lightbox code, 27 of 27; the driver specs, 27 of 27.

**check:js** (gzip level 6, noModule polyfill left out, baseline 136,735 B):

| Route | Scripts | Gzipped total | Site's own share | Limit |
| --- | --- | --- | --- | --- |
| `/` | 8 | 163,004 B (159.2 KiB) | 26,269 B (25.7 KiB) | 150,000 B, within |
| `/resume` | 7 | 153,962 B (150.4 KiB) | 17,227 B (16.8 KiB) | 150,000 B, within |

Before this part (handover/01b-foundation-fixes.md section 7): 26,765 B on `/` and 17,226 B on `/resume`.

## 4. Requests to the integrator (none blocks this part)

1. **README.md, "Where each interaction and law lives":** copy the Effects rows from `docs/parts/effects.md`. The files to add: 9b gets `components/fx/spiral.ts` and `components/tour/tilt.ts`; 12b gets `components/fx/SpiralGallery.tsx` and `styles/effects.css`; 14 gets `components/fx/spiral.ts`; the aesthetic-usability effect gets `components/fx/particles.ts`.
2. **lib/sections.ts:64** gives both portraits `['form', 'scatter', 'still']`. Brief 6.2 scatters the intro portrait only, brief 6.3 has no scatter for other sections, and design.md's handle table says "intro portrait", so Effects scatters only the intro portrait. To make the registry say the same, give `about-portrait` (lib/sections.ts:154) its own `['form', 'still']`. Nothing breaks if it stays.
3. **design.md, "Visual handles":** say that scatter also runs on the intro's exit phase, and that "the start of the intro" means a new intro build in which the portrait is placed (see section 5).

## 5. Notes for the merge with the Tour engine

- The intro portrait shows during an intro build only when the build state places it: `placed` includes `intro-portrait` (or is 'all'). While it is not placed, `[data-img][data-state='hidden']` in styles/tour-engine.css hides it, and Effects clears the canvas. The portrait forms when it becomes placed, and again when a build starts from final with it already placed. So the engine can either place it at the start of the intro (brief 6.6, "the portrait forms first") or start the intro with it placed. The same holds for `about-portrait` in Gemini's visuals step.
- Scatter runs while the intro's phase is clearing or exit. If a cancel leaves the intro final and on screen, the portrait forms again.
- The grow rule (bars at zero) is `[data-box][data-state='skeleton'] [data-bar] { transform: scaleX(0) }` in styles/effects.css. D31's new skeleton rule in styles/tour-engine.css should leave `transform` on `[data-bar]` alone, or the bars would show at full width in a skeleton group.
- The gallery's start handle reads `isPlaced` for `gallery-spiral`. Inside the skeleton group, the tile buttons and images stay hidden by the current skeleton rule until D31 exempts placed visuals; the specs check transforms, captions and attributes, never visibility, so they pass before and after that change.
- The normal Effects specs press "Skip the tour" first, so every transition they make is instant with the real engine too. The driver specs wait 1 s for an engine to start the intro, then for each section to be final, before they drive it.

## 6. Decisions taken inside the part

- **The particle cap drops the lightest particles first** (D7's check by eye). photo-bw.jpg has a grey background: on the 107 × 134 grid of a 428 × 536 frame (resized with sharp for the count) every cell has k over 0.05, and about 10,250 cells survive the 0.3 + 0.7k draw. The demo's random cut down to 5,200 (the demo samples a silhouette on white by default) left the face lost in the background dots. Cutting the lightest first keeps the hair, eyes, beard, collar and shirt, with the curtain folds faint behind. This was compared by eye against the photo between about 04:00 and 04:07 IST: Chromium screenshots of the random cut, offline renders of three ways to cut side by side, then Chromium screenshots of the lightest-first cut at 1440 px (5,200 particles, intro and About) and 360 px (2,600). The scratch screenshots were outside the repo and were not kept.
- **Tile images use the lightbox's size** (`sizes="(max-width: 599px) 80vw, 56vh"`), as D9 says. So the lightbox copy needs no second request, and all seven tiles load that size when Off the clock is first shown.
- **A step past either end bounces only when the helix rests there.** While it is still moving it goes on to the end, so quick presses lose no step. The first version cancelled the step before it: six quick clicks from the second tile stopped one short.
- **Each lightbox opening is a fresh dialog** (keyed per opening), and every way out goes through the dialog's own close event, which clears only its own opening. Before that, an Enter right after a double Esc showed no lightbox in 2 of 3 runs of the spec; most likely the browser closed the dialog itself on the second Esc and the next opening reused that closed dialog. After the change the same spec passed 5 of 5, then the gallery specs 27 of 27.
- **Focus after the lightbox** goes back to what had it when the lightbox opened: the gallery after Enter, the tile after a tap.

## 7. What I could not check

- The handles under the real Tour engine's state sequence, T2's intro hiding, D31's skeleton rule and the scan mask (D30). In this worktree the engine is still a no-op, so the specs drive the state with the driver instead.
- Lighthouse (round 4) and any profiling of 5,200 particles on a mid-range phone.
- Real touch input. The portrait canvas and the stage use `touch-action: pan-y`, so a vertical swipe scrolls the page; no touch device or touch emulation was run.
- Browsers other than Playwright's Chromium 1260 (`dvh`, range media queries, and how the dialog closes on a second Esc).
- What a screen reader announces from the gallery caption's live region. Only the attributes were checked.
- A change of device pixel ratio without a resize (the shortcut noted in ParticlePortrait.tsx).

Skipped or not checked: the items in section 7; the risk is the merge with the Tour engine, where the handles first meet a real build sequence.
