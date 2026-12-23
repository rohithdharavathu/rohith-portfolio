# Handover 01: foundation

Written Tue 22 Dec 2026, about 02:15 IST. The foundation of Rohith Dharavathu's portfolio is built, tested and committed on `main` in this repo (`rohith-portfolio`). Five parts can now start in parallel, each in its own worktree. Nothing was pushed and there is no remote; the site runs locally only.

## 1. Where things stand

- Branch `main`. The last code and docs commit is `ddb3e88` ("Add the README and each part's README rows"); this handover is committed on top of it, and the five part branches start from that handover commit.
- 15 commits before this file, 115 tracked files. Every commit carries the repo-local identity `Portfolio build <portfolio-build@localhost>`; the global git config is untouched (D18).
- Versions: Node 24.16.0 (mise, pinned in `mise.toml`), Next.js 16.5.3 (App Router, Turbopack), React 19.3.1, Tailwind CSS 4.3.3, TypeScript 5.9.3 strict, Vitest 5.1.2, Playwright 1.66.1 with Chromium 1260, ESLint 10.17.0, sharp 0.35.6.
- Why Node 24: the Mac's global Node is 18.20.2, which is end of life and too old for Next.js 16 (needs 20.9 or later), Playwright 1.66 (20), Vitest 5 (22.12 or 24) and ESLint 10 (20.19). Node 24.16.0 was already installed through mise, so nothing new was installed (D22).

## 2. What exists

| Area | What is there |
| --- | --- |
| Spec | `.kiro/steering/01-PRODUCT-BRIEF.md` and `02-CONTENT.md` (byte copies of the uploads, sha256 7d11e56c… and 1f2ae758…); `.kiro/specs/portfolio/requirements.md` (REQ-1 to REQ-10, one per checklist item of brief section 13), `design.md`, `decisions.md` (D1 to D25), `tasks.md` (the five parts, ownership, calls and props, task lists) |
| Content | `content/site.ts`: every string of 02-CONTENT.md sections 1 and 3 to 14 typed and word for word, the brief's status bubbles and "PDF coming soon" (brief section 12), the self-written strings (marked), the asset table; `content/parts/<part>.ts`, one empty strings file per part |
| Tokens | `app/globals.css`: every brief section 4 token in `@theme` (colours only these; the 600, 760, 900 and 1000 px breakpoints; the type scale; radii; the panel shadow; the content inset; the 1280 px width), white page, the 3 px violet focus ring, the violet selection tint, a reduced-motion guard; Schibsted Grotesk 400, 500, 600, 700, 900 through next/font; always light |
| Routes | `/` static tour page; `/resume` static server-rendered recruiter view; `/?view=resume` 307 to `/resume` from next.config.ts; `/rohith-dharavathu-resume.pdf` rewritten to `/assets/resume.pdf` (404 until the file exists); `/sitemap.xml` with both routes; `/robots.txt`; metadata from 02-CONTENT.md section 3 with `metadataBase` = the live URL in section 1 |
| Header and dialog | The tour header (name link to the intro, nav with a pill placeholder, search button slot, résumé menu slot, phone menu slot, recruiter switch at every width, progress bar); the /resume top bar with the switch; the welcome dialog with rd-view in try/catch, focus on "Yes, I'm hiring", Esc picks the tour, shown before hydration on a first visit |
| Build contract | `lib/sections.ts` (registry), `lib/build-state.ts` (per-section build state), `lib/tour.ts` (tour API), `components/build/Build.tsx` (data-section, data-type, data-box, data-img hooks) |
| Section shells | Intro, Experience, Projects, Off the clock, About with `#papers`, `#how-built`, `#contact`, and the footer row, all rendering from the build state with content from site.ts |
| Shared pieces | LogoBadge, Toast, MagneticButton, ProgressButton with final props (components/ui/) |
| Part slots | Working first versions the parts take over: TourProvider with instant transitions and a lazy engine entry, AgentLayer, the tilt helper; PortraitSlot, ParticlePortrait (shows the photo still), GallerySlot, SpiralGallery (a plain strip with arrows and keys), the three charts as static bars; the switch, the dialog, ViewLink, HoldButton, CopyButton, Expand, magnet and pulse (no-ops), the header slots; the résumé page in plain markup with the Download PDF sequence |
| Assets | `public/assets/` per 02-CONTENT.md section 15; originals in `assets-originals/` (section 7 below) |
| Tests and scans | Vitest unit tests, Playwright end-to-end tests with the console guard, the banned-topic and number scan, the JavaScript budget with its recorded baseline |
| Docs | `README.md` (setup, running locally, tests, content editing, assets, where each interaction and law lives, layout); `docs/parts/<part>.md`, each part's README rows |

## 3. How to run it, with today's results

```sh
mise trust && npm ci && npx playwright install chromium
npm run build && npm start        # http://127.0.0.1:3000, loopback only
```

| Command | Result at 02:08 IST |
| --- | --- |
| `npm run lint` | 0 problems |
| `npm run typecheck` | 0 errors |
| `npm run test:unit` | 35 passed in 3 files |
| `npm run build` | passed; 5 routes, all static: `/`, `/_not-found`, `/resume`, `/robots.txt`, `/sitemap.xml` |
| `npm run check:output` | passed: 109 files scanned (42 built, 67 source), public file names checked, 48 distinct numbers on 2 pages all in 02-CONTENT.md |
| `npm run check:js` | passed (table in section 4) |
| `npm run test:e2e` | 25 passed (24 in the chromium project, 1 in reduced-motion) in about 5 s |
| `npm test` | the chain unit, build, check:output, check:js, e2e: exit 0 |

Negative checks run once: a planted page with five breaches made `check:output` exit 1 with 8 findings and pass again once removed; a planted `console.warn` made the console guard fail its test; `next start` was seen listening on `127.0.0.1` only (lsof).

## 4. JavaScript baseline and budget (ruling 2, D2)

`npm run check:js` sums the gzipped size (zlib level 6) of every script each built page references, leaving out the `noModule` polyfill that modern browsers skip, and subtracts the framework baseline.

| Measure | Scripts | Gzipped | Site's own share | Limit |
| --- | --- | --- | --- | --- |
| Baseline: empty page (`create-next-app --empty`, Next.js 16.5.3, Turbopack), measured 01:55 IST | 5 | 136,735 B (133.5 KiB); 458,697 B raw | | |
| `/` | 8 | 163,497 B (159.7 KiB) | 26,762 B (26.1 KiB) | 150,000 B, within |
| `/resume` | 7 | 153,957 B (150.3 KiB) | 17,222 B (16.8 KiB) | 150,000 B, within |

- The baseline is stored in `scripts/js-baseline.json`. It was measured by building the scaffold commit ("Scaffold Next.js 16.5.3 …") in a temporary worktree, now removed. To measure it again: build an empty scaffold and run `node scripts/js-budget.mjs --dir <its folder> --write-baseline` from this repo.
- The plan review's 171.8 KiB for the empty scaffold counted the noModule polyfill (39,473 B gzipped); with it the baseline would be about 176 KB.
- The tour engine, the particle portrait, the gallery and its lightbox are in separate chunks that no page references; they load after the dialog choice (checked: their code is only in chunks outside the first-load set).
- Every part runs `npm run check:js` before asking to merge. Lighthouse runs at the end, one route at a time, median of 3 to 5 mobile runs (D2, D17).

## 5. The build contract API

- **Registry** (`lib/sections.ts`): `SECTIONS` in tour order, each with `id`, `label`, `navLabel`, `next`, `nextLabel`, `progress`, `groups` (`{ id, title }`), `visuals` (`{ id, kind, handles, group? }`) and `landings`. Helpers: `sectionById`, `visualForGroup`, `sectionOfLanding`. The group and landing ids per section are in design.md; tests/e2e/contract.spec.ts checks the page renders all of them.
- **Build state** (`lib/build-state.ts`): `BuildState { phase, typed, caret, filled, placed, cta, legend, highlight, remaining, buttonAway }`, `FINAL`, `skeletonState(section)`, `buildStore.get / set / reset / completeAll / subscribe`, `useBuild(section)`, `isFilled`, `isPlaced`, `shownText`. Sections and Effects render from it; only the tour engine writes it; no part writes into section markup (D3).
- **Hooks in markup** (`components/build/Build.tsx`): `BuildSection` (id and data-section, aria-label, data-phase, aria-busy, hidden), `BuildHeading` (data-type), `BuildGroup` (data-box, data-state skeleton or filled), `BuildVisual` (data-img kind, data-visual id, data-state hidden or placed). The intro adds data-intro-line, data-intro-cta, data-intro-button (outer wrapper, data-away), data-intro-legend, data-intro-skip; the footer badges carry data-dock.
- **Tour API** (`lib/tour.ts`, implemented in `components/tour/TourProvider.tsx`): `useTour()` gives `gate`, `current`, `seen`, `tourOn`, `animate`, `go(to, { land?, from? }): Promise<boolean>`, `skip()`, `replay()`, `chooseTour()`.
- **Visual handles**, read from the state: Effects implement portrait form, scatter and still, gallery start and chart grow; the Tour engine draws the top-to-bottom scan of every placed visual (D30, set in round 2; see handover/01b-foundation-fixes.md).
- **Agent overlay**: `AgentLayer`, fixed, `pointer-events: none`, `aria-hidden`; the engine's only drawing surface.

## 6. Ownership map (ruling 10, D16)

Every file has one owner. Parts never edit a shared file or another part's file; a part that needs a change writes the exact change as a request in its own handover, and the integrator applies it at merge. The integrator also fixes any area whose part has closed.

**Integrator (shared):** `package.json`, `package-lock.json`, `mise.toml`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore`, `next.config.ts`, `playwright.config.ts`, `vitest.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `content/site.ts`, everything in `lib/`, `components/build/Build.tsx`, `components/ui/*` with `styles/ui.css`, `tests/e2e/fixtures.ts`, `tests/unit/content.test.ts`, `storage.test.ts`, `scan.test.ts`, `scripts/*`, `public/assets/**`, `assets-originals/**`, `README.md`, `.kiro/**`, `handover/**`.

| Part | Owns | Its own files for strings, CSS, README rows |
| --- | --- | --- |
| Sections | `components/sections/**`, `tests/e2e/contract.spec.ts`, `tests/e2e/sections-*`, `tests/unit/sections-*` | `content/parts/sections.ts`, `styles/sections.css`, `docs/parts/sections.md` |
| Tour engine | `components/tour/**`, `tests/e2e/tour-*`, `tests/unit/tour-*` | `content/parts/tour-engine.ts`, `styles/tour-engine.css`, `docs/parts/tour-engine.md` |
| Effects | `components/fx/**`, `tests/e2e/effects-*`, `tests/unit/effects-*` | `content/parts/effects.ts`, `styles/effects.css`, `docs/parts/effects.md` |
| Recruiter view | `app/resume/**`, `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.*`, `components/recruiter-view/**`, `tests/e2e/recruiter-*`, `tests/unit/recruiter-*` | `content/parts/recruiter-view.ts`, `styles/recruiter-view.css`, `docs/parts/recruiter-view.md` |
| Interactions | `components/interactions/**`, `tests/e2e/gate.spec.ts`, `tests/e2e/switch.spec.ts`, `tests/e2e/interactions-*`, `tests/unit/search-*`, `tests/unit/interactions-*` | `content/parts/interactions.ts`, `styles/interactions.css`, `docs/parts/interactions.md` |

**Tests for checklist items 3 and 5:** item 3 (the switch at 360, 390, 768, 1024 and 1440 px in both views) belongs to Interactions, in `tests/e2e/switch.spec.ts`, which passes today; item 5 (interrupts leave nothing behind) belongs to the Tour engine, in a new `tests/e2e/tour-interrupt.spec.ts`. Item 4 also belongs to the Tour engine (`tour-build.spec.ts`, at 1440 × 900).

### The 15 interactions

| # | Interaction | Owner | File |
| --- | --- | --- | --- |
| 1 | Toggle squash | Interactions | components/interactions/RecruiterSwitch.tsx |
| 2 | Hold to confirm | Interactions | components/interactions/HoldButton.tsx |
| 3 | Magnetic button | Interactions | components/interactions/magnet.ts |
| 4 | Tab pill glide | Interactions | components/interactions/header/Nav.tsx |
| 5 | Skeleton handoff | Tour engine | styles/tour-engine.css |
| 6 | Button to progress | Recruiter view | components/recruiter-view/progress-sequence.ts |
| 7 | Origin-aware menu | Interactions | components/interactions/header/Menu.tsx (new) |
| 8 | Search expand | Interactions | components/interactions/header/SearchButton.tsx |
| 9a | Velocity tilt, cursors | Tour engine | components/tour/agent.ts (new), formula in components/tour/tilt.ts |
| 9b | Velocity tilt, gallery tiles | Effects | components/fx/SpiralGallery.tsx, formula from components/tour/tilt.ts |
| 10 | Pulse to confirm | Interactions | components/interactions/pulse.ts |
| 11 | Stage the focus | Interactions | styles/interactions.css |
| 12a | Expand the same element, project rows | Interactions | components/interactions/Expand.tsx |
| 12b | Expand the same element, gallery tiles | Effects | components/fx/Lightbox.tsx (new) |
| 13 | Crossfade icons with blur | Interactions | components/interactions/CrossfadeIcon.tsx (new) |
| 14 | Rubber band past the edge | Effects | components/fx/SpiralGallery.tsx |
| 15 | Reveal with masks | Tour engine | styles/tour-engine.css |

Interactions 9 and 12 each happen in two places with two different techniques (brief section 8), so each has two rows, one owner and one file per row.

### The 20 UX laws

| Law | Owner | File |
| --- | --- | --- |
| Aesthetic-usability effect | Effects | components/fx/ParticlePortrait.tsx |
| Hick's law | Interactions | components/interactions/gate/WelcomeDialog.tsx |
| Fitts's law | Interactions | components/interactions/magnet.ts |
| Jakob's law | Interactions | components/interactions/header/Header.tsx |
| Miller's law | Sections | components/sections/Projects.tsx |
| Doherty threshold | Tour engine | components/tour/TourProvider.tsx |
| Law of proximity | Sections | components/sections/about/Papers.tsx |
| Law of similarity | Tour engine | components/tour/AgentLayer.tsx |
| Law of common region | Sections | components/sections/Experience.tsx |
| Visual hierarchy | Sections | components/sections/Intro.tsx |
| Progressive disclosure | Interactions | components/interactions/Expand.tsx |
| Recognition over recall | Interactions | components/interactions/header/SearchButton.tsx |
| Von Restorff effect | Interactions | styles/interactions.css |
| Peak-end rule | Tour engine | components/tour/engine.ts |
| Goal-gradient effect | Interactions | components/interactions/header/ProgressBar.tsx |
| Serial position effect | Interactions | components/interactions/header/Nav.tsx |
| Tesler's law | Tour engine | components/tour/TourProvider.tsx |
| Postel's law | Interactions | components/interactions/search-match.ts (new) |
| Occam's razor | Recruiter view | app/resume/page.tsx |
| Feedback | Tour engine | components/tour/AgentLayer.tsx |

### Calls and props between parts

| Provided by | Used by | Call or props |
| --- | --- | --- |
| Tour engine, through `lib/tour.ts` | all | `useTour()` as in section 5 |
| Integrator `lib/build-state.ts` | Sections and Effects read, Tour engine writes | `useBuild`, `isFilled`, `isPlaced`, `shownText`; `buildStore.set / reset / completeAll` |
| Integrator `components/build/Build.tsx` | Sections, Effects | `BuildSection({ section })`, `BuildHeading({ section, text, as? })`, `BuildGroup({ section, group, as?, …html })`, `BuildVisual({ section, visual, kind, as?, …html })` |
| Integrator `MagneticButton` | Sections | `{ magnet?, pulse?, outer?, …button }`: the caller animates `outer` from the build state (Gemini's drag, `data-away`); the magnet moves only the inner button (D10) |
| Integrator `LogoBadge` | Sections, Tour engine | `{ agent: 'claude' | 'codex' | 'gemini' | 'me', size?, decorative?, dock? }` |
| Integrator `ProgressButton` | Recruiter view, Interactions | `{ href, fileName, available, labels: { idle, preparing, ready, unavailable }, startOnHash?, className? }` |
| Integrator `Toast` | all | `useToast().show(message)` |
| Effects | Sections | `<PortraitSlot section visual className? />`, `<GallerySlot />`, `<ExperienceFigure group figure />` |
| Interactions | Sections | `<HoldButton label onConfirm onShortTap? />`, `<CopyButton text label copiedLabel failMessage />`, `<ExpandGroup>`, `<ExpandItem id>`, `<ExpandToggle>`, `<ExpandPanel>`, `<ViewLink view>` |
| Interactions | Recruiter view | `<RecruiterSwitch view="resume" />`, `<ViewLink view="tour">` |
| Interactions | Integrator's MagneticButton | `useMagnet(enabled)` returns a ref callback; `usePulse()` returns `(element) => void` |
| Recruiter view | Integrator's ProgressButton | `useProgressSequence({ href, fileName, available, startOnHash })` returns `{ phase, start }` |
| Recruiter view | Interactions' résumé menu | `ROUTES.resumeDownload` (`/resume#download`) starts Download PDF on arrival |
| Tour engine | Effects | `velocityTilt(speed, CURSOR_TILT | TILE_TILT)` |
| Interactions | Interactions' search | dispatch `rd:expand` on a project's element to open its row |
| Sections, Effects | Tour engine | the DOM hooks, used only to measure positions |

## 7. Assets and fallbacks

| File | From the uploads | Decision |
| --- | --- | --- |
| public/assets/photo-bw.jpg | 09df…_1000311576.jpg (1082 × 1324, greyscale) | Byte copy; preloaded on `/` and fetched at mount (D14) |
| public/assets/logos/gemini.jpg | 10ad…_1000311573.jpg (192 × 192) | Byte copy, JPG kept, served unoptimized (D11) |
| public/assets/logos/codex.jpg | 78ea…_1000311574.jpg (447 × 447) | Byte copy, JPG kept, served unoptimized |
| public/assets/logos/claude.jpg | ed12…_1000311575.jpg (588 × 330, on black) | Byte copy, JPG kept, served unoptimized; object-fit: cover makes it a black disc in its violet ring |
| public/assets/gallery/painting-01.jpg | 67cf…_1000311596.jpg (dog painting) | Cropped to x 428 to 823, y 318 to 783 of the original: 396 × 466, inside the black painted border and left of the black cup in front of its lower right corner. Hearts sticker, room, paint bottles and the framed picture are gone |
| public/assets/gallery/painting-02.jpg | 7b24…_1000311597.jpg (sky painting) | Cropped to x 62 to 1023, y 552 to 1087: 962 × 536, inside the white paper, above the thumb that covers the lower middle; the palette-and-brush sticker and the hand are gone, and about 110 px of painted foliage at the bottom with them |
| public/assets/gallery/photo-01.jpg to photo-05.jpg | 1000311577 (figure with a camera by the sea), 1000311578 (leopard), 1000311579 (hotel), 1000311580 (moon), 1000311581 (night sky) | Byte copies in file-number order (ruling 8; this replaces the order in the dispatch); all at most 1,568 px on the long side, so no resize was needed; next/image makes the smaller sizes |
| assets-originals/painting-01-original.jpg, painting-02-original.jpg | the two uncropped painting photos | Kept outside public/, not served |
| assets-originals/portrait-colour-original.jpg | d202…_1000311589.jpg (colour portrait with a sparkle mark) | Kept outside public/, not used (02-CONTENT.md names only the black-and-white photo) |

- None of the images carries EXIF or GPS data (byte scan: only JFIF and ICC segments). The uploads were copied, never moved.
- The crops are reproducible: `npm run assets:paintings` (scripts/crop-paintings.mjs, sharp, JPEG quality 90).
- No résumé PDF was supplied: the Download PDF button runs its progress and ends on "PDF coming soon" (brief section 12, a brief string in site.ts). Dropping `public/assets/resume.pdf` in and rebuilding is the only change; next.config.ts then serves it at `/rohith-dharavathu-resume.pdf` and flips `NEXT_PUBLIC_HAS_RESUME_PDF`. Until then that route is a 404 and is outside checklist item 9 (D12).
- Gallery captions are generated from the files: "Painting 1 of 2", "Painting 2 of 2", "Photograph 1 of 5" to "Photograph 5 of 5".

## 8. The rulings and how each was applied

| Ruling | Applied as |
| --- | --- |
| 1 Defaults now | D1; the defaults are listed in section 9 |
| 2 JavaScript | D2: `npm run check:js`, the baseline in scripts/js-baseline.json, lazy engine, portrait, gallery and lightbox |
| 3 One build mechanism | D3: lib/build-state.ts, lib/sections.ts, components/build/Build.tsx; sections render from the state; no writes into markup |
| 4 a to f | D4 groups counted in view, item 4 at 1440 × 900; D5 search runs clear-and-build; D6 /resume top bar only; D7 particle cut-off and cap; D8 phone menu; D9 one image element per tile, expanded in place |
| 5 Switch rewrites rd-view | D15; tested in switch.spec.ts |
| 6 cv and résumé, copy-link failure | D13: `site.search.resume` leads to /resume; `site.selfWritten.copyLinkFailed` = "Couldn't copy here. Open the recruiter view and copy its address." |
| 7 Logos | D11 |
| 8 PDF and gallery | D12; section 7 |
| 9 Worktrees | D17; section 10, created as the last step |
| 10 Ownership | D16; section 6; LogoBadge, Toast, ProgressButton, MagneticButton, the redirect, the console fixture, the widths lists, the reduced-motion project and the scans are built |
| 11 Git identity | D18: repo-local identity set; all 15 earlier commits re-authored with `git rebase --root --exec 'git commit --amend --no-edit --author=…'` once the tree was clean; no Amazon address in any commit's author or committer |

The plan review's fix lines P1 to P17 and P22 are applied as follows: P1 and P22 worktrees, ports, 2 workers (D17); P2 build state (D3); P3 shared files with named slots and one owner (D16); P4 baseline and budget (D2); P5 scans (D19); P6 (D4 to D9); P7 copy only from site.ts, demo differences not shipped (D20); P8 owners per item, interaction and law, the console guard (D16, D21); P9 shared pieces and the copy-link target (D10, D13); P10 calls and props, the inner and outer button (D10); P11 logos (D11); P12 PDF (D12); P13 gallery (D12); P14 first paint, lazy loading, providers in the page, redirect in next.config, preload used at mount, faint copy drawn by CSS (D14); P15 harness (D21); P16 switch and return (D15); P17 search and the link-failure text (D13).

## 9. Defaults in place while Rohith's answers are open (D1)

Each is a swap once he answers.

| Question | Default now |
| --- | --- |
| R1 Logos | The three JPGs as supplied; Claude shows as a black disc in its violet ring |
| R2 Painting crops | Cropped to the painted canvas (section 7); the sky painting shows its middle in portrait tiles |
| R3 More paintings | Two paintings |
| R4 The five photographs | All five shown as photographs, the blurred figure and the leopard included |
| R5 Gallery order | Dog, sky; then figure, leopard, hotel, moon, night sky (file-number order) |
| R6 Résumé PDF | None; the button ends on "PDF coming soon"; "with a PDF" in the dialog and in Get in touch stays as written |
| R7 Job Ops wording | Kept as written; the scan allows those exact sentences |
| R8 How this site was built | Kept as written |
| R9 The 150 KB line | The site's own first-load JS over the framework baseline (D2) |
| R10 The /resume header | Top bar with the switch only (D6) |
| R11 cv or résumé, and the link-failure text | Leads to /resume; the self-written text in section 8 |
| R12 HDFC names and figures | Kept as written in 02-CONTENT.md |

## 10. Worktrees and ports (ruling 9, D17)

Created from the commit that adds this handover, one per part, in sibling folders outside this working tree. Each has `mise.toml` trusted and an untracked `.e2e-port` file; each part runs its own `npm ci`, build and tests there, with Playwright at 2 workers at most.

| Part | Branch | Folder | Port |
| --- | --- | --- | --- |
| Sections | `sections` | `../rohith-portfolio-sections` | 3101 |
| Tour engine | `tour-engine` | `../rohith-portfolio-tour-engine` | 3102 |
| Effects | `effects` | `../rohith-portfolio-effects` | 3103 |
| Recruiter view | `recruiter-view` | `../rohith-portfolio-recruiter-view` | 3104 |
| Interactions | `interactions` | `../rohith-portfolio-interactions` | 3105 |

Merge order for the integrator, with the full suite after each merge: recruiter-view, sections, tour-engine, effects, interactions (D34, set in round 2).

## 11. Open items and limits

- **Not checked yet:** Lighthouse (runs at the end, D2). Whether its contrast audit skips the faint dialog copy, which CSS draws from a data attribute so it is not page text (P14f), is still to be seen on that run.
- **Copy that may need Rohith's eye:** the recruiter view lists This portfolio as "Live", and its stack line names Vercel, while the site now runs only locally; both are kept as 02-CONTENT.md writes them.
- **Absolute URLs:** `metadataBase`, the sitemap and robots use the live URL from 02-CONTENT.md section 1. The copy-link target is `/resume` on the page's own origin, so it works locally.
- **Soft image:** the dog painting is 396 px wide after the crop, so it looks soft in the lightbox on a 2× screen.
- **Status bubbles:** only the brief's strings exist (site.brief.status and the two helpers); the brief gives none for Codex while it lays out or for Claude while it types a heading. Any extra bubble text is a request to the integrator.
- **The QMon note** starts lower case in 02-CONTENT.md ("Note under it: staff had learned …"); it is stored as written, and Effects may capitalise its first letter with CSS.
- **Old commits:** the pre-rewrite commits are no longer on any branch; they remain only in this repo's local reflog until git's own cleanup.
- **Telemetry:** `next build` sends Next.js's anonymous telemetry unless `npx next telemetry disable` is run; that is a per-user setting on this Mac and was left as it is.
- **Facts missing from 02-CONTENT.md:** none that the foundation needed. The papers have no links, as 02-CONTENT.md says.

What I skipped or did not check: Lighthouse and axe were not run; the stubs the parts take over (engine, portrait, gallery, search, menus) are minimal by design; no deploy, by the scope change.
