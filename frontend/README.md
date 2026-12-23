# Rohith Dharavathu portfolio

A personal site with two views behind one welcome question: a one-page recruiter view at `/resume`, and a tour at `/` where animated agent cursors build each page. It is built and run locally; there is no deploy.

The brief and the content live in `.kiro/steering/` (`01-PRODUCT-BRIEF.md`, `02-CONTENT.md`). The spec (requirements, design, decisions, tasks) is in `.kiro/specs/portfolio/`.

## Setup

You need [mise](https://mise.jdx.dev) and this repo's Node version, 24.16.0, which `mise.toml` pins.

```sh
mise trust          # once per checkout or worktree
mise install        # only if Node 24.16.0 is not installed yet
npm ci
npx playwright install chromium   # once, for the unit and end-to-end tests
```

## Run it locally

```sh
npm run build && npm start
```

Then open http://127.0.0.1:3000. The server listens on 127.0.0.1 only, so other machines on the network cannot reach it. For a different port: `npm start -- -p 3001`. While editing, `npm run dev` serves a development build with reload.

## Tests and checks

| Command | What it checks |
| --- | --- |
| `npm run lint` | ESLint, including a rule that stops text typed straight into JSX |
| `npm run typecheck` | TypeScript, strict |
| `npm run test:unit` | Content copied word for word from `02-CONTENT.md`, the writing rules for self-written text, the banned list on every string, the image files, the section registry, saved-choice storage and the scanners, and the résumé PDF against `content/site.ts` (rerun `npm run resume:pdf` when that fails) |
| `npm run build` | The production build |
| `npm run check:output` | Scans the build, the source, this README and `docs/parts/` for the topics `02-CONTENT.md` section 2 bans, skipping only route bodies that hold binary data, such as the two Open Graph images, and saying how many it skipped; checks every number on the pages appears in `02-CONTENT.md`, apart from the image address, type and size in the Open Graph and Twitter image tags, whose alt text is still checked (decision D47); decodes every PDF under `public/` and scans its page text and all its other text (document information, link addresses, outlines, annotations, form fields, alternate text, XMP metadata, comments) for those topics and its page text for numbers, failing a PDF with anything it cannot read and counting its images, whose pixels it does not read (decision D55); and fails if the test-only driver is in the build |
| `npm run check:js` | First-load JavaScript per route: the gzipped total, the framework baseline and the site's own share against 150,000 bytes |
| `npm run test:e2e` | Playwright on full Chromium against the production build (run `npm run build` first); any console error or warning fails a test, one spec waits 5 s on each route and fails on any console message, and one checks that every control's hit area is at least 44 px across at five widths |
| `npm test` | All of the above except lint and typecheck, in order |

On 23 Dec 2026, from 02:12 to 02:17 IST, after the résumé PDF and the colour portrait were merged, every check passed: lint and typecheck with no problems, 215 unit tests, the build with 8 static routes, 185 end-to-end tests on full Chromium (147 in the chromium project, 20 in tour, 18 in reduced-motion, none skipped) and 14 driver specs against the driver build. `check:output` scanned 136 files (47 built, 89 source and docs), skipped the 2 binary Open Graph image bodies, checked 48 numbers, and decoded and scanned the résumé PDF (1 page, 21 distinct numbers, all in `02-CONTENT.md`). `check:js` measured 33,146 bytes (32.4 KiB) of the site's own JavaScript on `/` and 18,345 bytes (17.9 KiB) on `/resume`, over a framework baseline of 136,735 bytes (133.5 KiB) measured on an empty Next.js 16.5.3 page.

End-to-end runs use port 3100, or the port in an untracked `.e2e-port` file, or `E2E_PORT`. The scripts that run Next.js set `NEXT_TELEMETRY_DISABLED=1`.

### Driving the build state in tests

Some end-to-end specs need a section in a given build state, for example a chart placed while its text is still a skeleton. `npm run build:driver` makes a separate build in `.next-e2e` with `window.__rdBuild` on the page (`get`, `set`, `reset`, `completeAll`, `skeleton`, `final`); `npm run test:e2e:driver` runs the specs named `*.driver.spec.ts` against it, on the usual port + 100. The normal build never carries the driver, and `npm run check:output` fails if it does. `tests/e2e/build-driver.driver.spec.ts` shows the pattern.

## Editing content

Every word and number comes from `content/site.ts`, transcribed from `.kiro/steering/02-CONTENT.md`. To change copy, change `02-CONTENT.md` first, then the same text in `content/site.ts`; `npm run test:unit` fails if the two differ. Text the site writes itself (alt text, labels, error states) is in the `selfWritten` group or in `content/parts/<part>.ts`, and follows the writing rules at the top of `02-CONTENT.md`. Never add anything from section 2 of `02-CONTENT.md`; `npm run check:output` looks for it.

## Replacing images and rebuilding the PDF

The images in `public/assets/` are listed in `content/site.ts` under `assets`, with their pixel sizes; `npm run test:unit` checks each file against its size. The résumé PDF, `public/assets/resume.pdf`, is not listed there: `npm run resume:pdf` makes it (see below).

- **Portrait:** the particle portraits on `/` (intro and About) are drawn from `public/assets/portrait-colour.webp`, which `npm run assets:portrait` (scripts/crop-portrait.mjs) makes from `assets-originals/portrait-colour-original.jpg`: replace that file, run the script and update the size in `site.assets.portraitColour` (D56). The recruiter view photo and the Open Graph image (app/opengraph-image.tsx and app/resume/opengraph-image.tsx, drawn at build time by components/recruiter-view/open-graph/image.tsx) use `public/assets/photo-bw.jpg` (black and white, head and shoulders): replace it and update its size. Rebuild after replacing either.
- **Logos:** `public/assets/logos/claude.jpg`, `codex.jpg`, `gemini.jpg`, the files Rohith supplied, used as they are and served without re-encoding. Swap a file for a newer official one with the same name and update its size; never redraw or recolour one.
- **Gallery:** paintings first, then photographs, in `public/assets/gallery/` as `painting-NN.jpg` and `photo-NN.jpg`, listed in order under `assets.gallery`. Captions ("Painting 1 of 2") are counted from that list. The two painting photos were cropped to the painted canvas by `npm run assets:paintings` from the originals in `assets-originals/`; change the boxes in `scripts/crop-paintings.mjs` to recrop.
- **Icon:** `app/icon.svg`, the "RD" ink badge; replace it with another SVG of the same name.
- **Open Graph font:** components/recruiter-view/open-graph/SchibstedGrotesk-Black.ttf, with its licence in OFL.txt next to it, is read only at build time to draw the name in the Open Graph image.
- **Résumé PDF:** `public/assets/resume.pdf` is made from `content/site.ts` by `npm run resume:pdf` (scripts/resume-pdf/; it needs a Mac, for the system's Arial). It writes nothing unless the PDF passes its checks: one A4 page that also prints on one US Letter page, exactly the résumé's text, type of 10 pt or more, and the banned-topic and number rules. Run it after changing the résumé's text in `content/site.ts`, then rebuild; `npm run test:unit` fails until you do. The file is served at `/rohith-dharavathu-resume.pdf` and every Download PDF button downloads it; a build without it ends the button on "PDF coming soon".

## Where each interaction and law lives

Each row comes from the owning part's `docs/parts/<part>.md`, where every item is marked done. The Files column names every file that holds the item, for a law every place the brief's examples sit (decision D41); "How to see it" says what to do on the running site.

| # | Interaction | Part | Files | How to see it |
| --- | --- | --- | --- | --- |
| 1 | Toggle squash | Interactions | components/interactions/RecruiterSwitch.tsx (the rd-squash keyframes in styles/interactions.css) | Toggle "Recruiter view" in the header or the /resume top bar: the knob squashes to 1.45 × 0.72, then 0.92 × 1.08, and back over 320 ms while it slides; the other view opens 260 ms after the toggle. |
| 2 | Hold to confirm | Interactions | components/interactions/HoldButton.tsx | Press and hold "Hold to replay" in any section footer, or hold Space or Enter on it: the violet fill sweeps across in 900 ms and the tour restarts from the intro. Let go early and it drains back with the toast "Keep holding to replay the tour". The sweep is drawn per frame, so it keeps its 900 ms under reduced motion. |
| 3 | Magnetic button | Interactions | components/interactions/magnet.ts | Move a mouse near "Show my experience" or a next button: within 0.9 × the button's size it leans toward the pointer, up to 12 px across and 10 px up or down. Mouse and pen only, off under reduced motion, and off while Gemini drags the intro button (MagneticButton's `magnet` prop). |
| 4 | Tab pill glide | Interactions | components/interactions/header/Nav.tsx | Click the nav items from 1000 px up: the soft pill slides and resizes to the current item, cubic-bezier(.3, 1.35, .5, 1) over 420 ms. On the intro no item is current and the pill fades out. |
| 5 | Skeleton handoff | Tour engine | styles/tour-engine.css | Choose the tour and press "Show my experience": each group is a pulsing block until a Claude cursor fills it, then it blurs and fades into its text over 500 ms. A chart Gemini has placed shows its caption, labels and values while its group is still a block (decision D31). |
| 6 | Button to progress | Recruiter view | components/recruiter-view/progress-sequence.ts (the phases and their times); styles/recruiter-view.css (the look of each phase) | On /resume, click Download PDF, or open /resume#download. The button widens into a rounded bar and fills over 1.1 s with "Preparing PDF", then shows "Ready", downloads public/assets/resume.pdf as rohith-dharavathu-resume.pdf and returns to "Download PDF". The "Download PDF" item of the header's résumé menu and of the phone menu opens /resume#download. A build without the PDF ends on "PDF coming soon". Tested in tests/e2e/recruiter-download.spec.ts and tests/unit/recruiter-progress.test.ts. |
| 7 | Origin-aware menu | Interactions | components/interactions/header/Menu.tsx, used by components/interactions/header/ResumeMenu.tsx and components/interactions/header/PhoneMenu.tsx | Open "Résumé" (from 1000 px) or "Menu" (under 1000 px): the menu scales up from 0.82 over 220 ms around the centre of its button. The arrows, Home and End move through it; Esc or Tab closes it. |
| 8 | Search expand | Interactions | components/interactions/header/SearchButton.tsx, matching in components/interactions/search-match.ts | Click the search icon: from 760 px it grows into a 280 px field, and its icon crossfades to a close icon; "Try one of these" and five chips, or the results, drop below. Under 760 px the field and results drop below the header in one sheet, so the recruiter switch stays in view. |
| 9a | Velocity tilt, agent cursors | Tour engine | components/tour/agent.ts (the formula in components/tour/tilt.ts) | Watch any cursor in flight: it leans up to 18 degrees with its horizontal speed and settles upright on arrival. |
| 9b | Velocity tilt, gallery tiles | Effects | components/fx/SpiralGallery.tsx; components/fx/spiral.ts (the tilt per frame); components/tour/tilt.ts (the formula, `TILE_TILT`, owned by the Tour engine) | Drag or fling the gallery in Off the clock: the tiles lean around Z by clamp(velocity × 60, −14°, 14°) while it moves and settle to 0 as it snaps to a tile. None under reduced motion. The helix keeps the brief's shape, scaled to its stage (decision D54). |
| 10 | Pulse to confirm | Interactions | components/interactions/pulse.ts (the rd-pulse keyframes in styles/interactions.css) | Click "Copy email", or "Show my experience" while the tour runs: a violet ring expands from the button over 550 ms. |
| 11 | Stage the focus | Interactions | styles/interactions.css; components/interactions/header/JumpRing.tsx | Dialog: on a first visit the header and main are hidden, so only the faint copy of the intro shows behind the dialog. Open project: open "How it works" and the other projects fade to 40%. Search jump: pick a result and the item it lands on gets a 3 px violet ring for 1.6 s, drawn as a fixed overlay over the item (decision D38). |
| 12a | Expand the same element, "How it works" rows | Interactions | components/interactions/Expand.tsx | Click "How it works" on a project: the row grows in place (grid rows 0fr to 1fr, 450 ms) to show the steps, and the chevron turns. One row is open at a time; a search result opens its row through the rd:expand event. |
| 12b | Expand the same element, gallery tiles | Effects | components/fx/Lightbox.tsx; components/fx/SpiralGallery.tsx (opens it); styles/effects.css (the grow, the backdrop) | Tap the front tile, or press Enter on the gallery: a copy of the tile's image grows from the tile to a centred 4:5.2 frame over a dark backdrop, and shrinks back to the tile on a tap, the close button or Esc; focus goes back where it was (the demo's overlay copy with FLIP, decision D40). Opens and closes at once under reduced motion. The front tile is 298 px wide at 1728 × 1084, 172 px at 1280 × 720 and 126 px at 360 px (decision D54). |
| 13 | Crossfade icons with blur | Interactions | components/interactions/CrossfadeIcon.tsx | Open the search or the phone menu, or copy the email: the outgoing icon blurs 6 px and shrinks to 0.6 while the close icon or the check mark sharpens, over 250 ms. |
| 14 | Rubber band past the edge | Effects | components/fx/spiral.ts (the drag at 0.35 past either end, the pull back); components/fx/SpiralGallery.tsx | Drag right on the first painting or left on the last photograph: the helix gives at about a third of the pull and springs back. An arrow key or button step past either end bounces off it. |
| 15 | Reveal with masks | Tour engine | styles/tour-engine.css | During a build every visual Gemini places is revealed top to bottom (750 ms, decision D30), the heading wipes in left to right as Claude types it, and on the next transition the section wipes away upward with a 4 px blur. |

| Law | Part | Files | How to see it |
| --- | --- | --- | --- |
| Aesthetic-usability effect | Effects | components/fx/ParticlePortrait.tsx and components/fx/particles.ts (particle portrait); app/globals.css (one accent per screen, careful type); styles/sections.css (the intro's portrait column) | The portrait forms from scattered particles at the start of the intro and again when About is built; the pointer pushes particles within 64 px. Its dots are the photo's own colours, one per kept 2.5 px cell of the person. The intro portrait grows with the screen, to 589.7 × 737.1 px at 1728 × 1084, and keeps the same dots per area at every size: about 23,600 particles there (decisions D54 and D56). |
| Hick's law | Interactions | components/interactions/gate/WelcomeDialog.tsx (two choices); components/interactions/header/Nav.tsx (four nav items); components/interactions/header/SearchButton.tsx (five starter chips) | Results stop at six (RESULT_LIMIT in components/interactions/search-match.ts). |
| Fitts's law | Interactions | components/interactions/magnet.ts (magnetic buttons); components/ui/MagneticButton.tsx and styles/ui.css (big primary buttons, 44 px targets, the text links' hit area); styles/interactions.css (44 px nav links and chips, 48 px results and menu items, "How it works", the header name's hit area and the switch's hit area); styles/sections.css (the About email's hit area); styles/recruiter-view.css (48 px contact links on /resume); components/fx/SpiralGallery.tsx and styles/effects.css (52 px gallery arrows, and the index's thumbnails, never under 44 px) | The switch's track is 30 px tall and its hit area 44 px. tests/e2e/tap-targets.spec.ts checks that every control's hit area is at least 44 px across, on both routes at 360, 390, 768, 1024 and 1440 px (decision D53). The gallery's tiles are judged too; a side tile the front one covers takes no taps (decision D54). |
| Jakob's law | Interactions | components/interactions/header/Header.tsx (name at top left goes home, nav on top); components/interactions/gate/WelcomeDialog.tsx and components/interactions/RecruiterSwitch.tsx (standard dialog and switch); Esc closes in components/interactions/gate/WelcomeDialog.tsx, components/interactions/header/Menu.tsx, components/interactions/header/SearchButton.tsx and components/fx/Lightbox.tsx | The menus follow the usual menu-button keys; the switch is role="switch" with aria-checked. |
| Miller's law | Sections | components/sections/Projects.tsx (four projects); components/interactions/header/Nav.tsx (four nav items); app/resume/page.tsx (five skill groups) | Projects shows four rows; the header nav has four items from 1000 px; /resume lists five skill groups under Skills. |
| Doherty threshold | Tour engine | components/tour/TourProvider.tsx and components/tour/engine.ts (the agents appear at the control as it is pressed); styles/tour-engine.css (the next section arrives as skeletons) | Press a next button: the three cursors appear at the button at once, and the new section comes in as skeletons the moment the old one has wiped away. |
| Law of proximity | Sections | components/sections/about/Papers.tsx and styles/sections.css (year beside paper, in a 110 px column from 760 px); components/sections/Projects.tsx (meta under title, stack under description) | About, Papers: each year sits beside its paper. Projects: the meta line sits under each title and the stack line under each description. tests/e2e/sections-layout.spec.ts checks the year column. |
| Law of similarity | Tour engine | components/tour/AgentLayer.tsx (cursors); components/ui/LogoBadge.tsx (one logo per agent); app/globals.css (one colour per agent) | Claude is always violet with its badge, Codex amber, Gemini teal: in the cursors, the bubbles' dots and borders, the legend and the "Built by" strip. |
| Law of common region | Sections | components/sections/Projects.tsx and styles/sections.css (each project row between hairlines); app/resume/page.tsx and styles/recruiter-view.css (résumé columns); components/interactions/gate/WelcomeDialog.tsx and styles/interactions.css (dialog box) | Projects: each row's title, text, steps and thumbnail sit between two hairlines. /resume: the two columns split by a blue rule. "/" on a first visit: the dialog's card. |
| Visual hierarchy | Sections | components/sections/SectionHeading.tsx and components/sections/Intro.tsx (one large heading per screen); components/sections/Experience.tsx and styles/sections.css (then items: each employer, then its projects); components/fx/charts.tsx (then numbers) | Experience: the heading (32 to 48 px), each employer (25 px) with a dot on the timeline, each project (20 px), then its figure with the numbers. |
| Progressive disclosure | Interactions | components/interactions/Expand.tsx; components/sections/Projects.tsx | The steps stay hidden until "How it works" is opened. |
| Recognition over recall | Interactions | components/interactions/header/SearchButton.tsx (search suggestions); components/sections/Intro.tsx (the agent legend); components/fx/SpiralGallery.tsx (gallery captions, and the index of the seven pictures with the one in front marked); styles/effects.css (the ring that marks the picture in front) | Each result shows its section beside its title. |
| Von Restorff effect | Interactions | components/interactions/gate/WelcomeDialog.tsx and styles/interactions.css (the single blue option); components/ui/MagneticButton.tsx (the single dark primary button per screen) | On a first visit, "Yes, I'm hiring" is the dialog's only blue option; each screen has one dark primary button. |
| Peak-end rule | Tour engine | components/tour/engine.ts (peak: agents building a page); components/sections/About.tsx, components/sections/about/Contact.tsx and components/fx/ParticlePortrait.tsx (end: the portrait and thank-you in About) | The builds are the peak; About is built last, with its portrait placed by Gemini, and ends on the closing line. |
| Goal-gradient effect | Interactions | components/interactions/header/ProgressBar.tsx (progress bar under the header); components/sections/SectionFooter.tsx ("Section n of 4, one to go") | The bar fills a quarter per section built since the last replay, over 0.6 s. |
| Serial position effect | Interactions | components/interactions/header/Nav.tsx (Experience first, About last); content/site.ts (strongest project first) | The nav starts with Experience and ends with About; Projects starts with the strongest project. |
| Tesler's law | Tour engine | components/tour/TourProvider.tsx (skip, reduced motion handled by the site); lib/storage.ts and lib/gate.ts (remembered choice); components/interactions/gate/ViewLink.tsx (/resume links) | "Skip the tour" turns every later transition instant until "Hold to replay"; with reduced motion the engine never loads and every switch is instant. |
| Postel's law | Interactions | components/interactions/search-match.ts (typos and synonyms); components/interactions/HoldButton.tsx and components/fx/SpiralGallery.tsx (mouse, touch, keyboard and the index) | Search folds accents ("resume" finds "résumé"), takes the synonyms in content/site.ts both ways or one way, forgives one wrong, missing or extra letter in words of four letters or more, and matches the start of a longer word. |
| Occam's razor | Recruiter view | app/resume/page.tsx | The résumé is text, 1 px blue rules and the photo. The five skill groups are plain lists, and the only ornaments are the oval "Résumé" tag and the cursor mark the brief asks for. |
| Feedback | Tour engine | components/tour/AgentLayer.tsx (status bubbles, written by components/tour/engine.ts); components/interactions/pulse.ts (pulses); components/ui/Toast.tsx (toasts); components/recruiter-view/progress-sequence.ts (progress states) | Each agent says what it does in its bubble, only in the brief's words ("Selecting the old page", "Splitting the copy across 3 subagents", "Subagent 2: QMon"); where the brief gives no words the bubble stays empty (decision D37). |

Where a law's examples span parts, every file is listed; one part owns the law (`.kiro/specs/portfolio/tasks.md` says which example sits where).

## How the code is laid out

| Path | What is there |
| --- | --- |
| `app/` | The routes: `/` (tour), `/resume`, the sitemap and robots and the Open Graph image of each route; the root layout with the font, metadata and the gate script |
| `content/` | `site.ts` (all copy and the asset list) and `parts/` (strings each part writes itself) |
| `lib/` | The section registry, the per-section build state, the tour API, saved-choice storage, the gate script, routes |
| `components/build/` | The hooks every section renders through: data-section, data-type, data-box, data-img |
| `components/ui/` | Shared pieces: LogoBadge, Toast, MagneticButton, ProgressButton |
| `components/sections/`, `tour/`, `fx/`, `recruiter-view/`, `interactions/` | One folder per part |
| `styles/` | One CSS file per part, plus `ui.css`; `app/globals.css` holds the design tokens and imports them |
| `tests/unit/`, `tests/e2e/` | Vitest and Playwright |
| `scripts/` | The output scan and the PDF text reader it uses, the JavaScript budget and its baseline, the painting crop, the résumé PDF build (`scripts/resume-pdf/`) |
