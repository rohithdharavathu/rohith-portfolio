# Tasks: five parts on top of the foundation

The foundation is in place: content, tokens, routes, the gate, the header and dialog, the build contract, the shared pieces, section shells, slots for every visual, tests and scans, and the round-2 fixes (handover/01b-foundation-fixes.md). The rest splits into five parts that run in parallel: **Sections**, **Tour engine**, **Effects**, **Recruiter view**, **Interactions**. In round 3 the five parts were merged into main (handover/03-integration.md). Decisions D1 to D56 are in `decisions.md`. Paths are relative to the repo folder.

## How the parts work (D16, D17, D32, D34, D35, D36)

1. Each part works in its own git worktree, on its own branch, in a sibling folder of the repo, with its own end-to-end port (written to the untracked `.e2e-port` file):

   | Part | Branch | Folder | Port | Driver port |
   | --- | --- | --- | --- | --- |
   | Sections | `sections` | `../rohith-portfolio-sections` | 3101 | 3201 |
   | Tour engine | `tour-engine` | `../rohith-portfolio-tour-engine` | 3102 | 3202 |
   | Effects | `effects` | `../rohith-portfolio-effects` | 3103 | 3203 |
   | Recruiter view | `recruiter-view` | `../rohith-portfolio-recruiter-view` | 3104 | 3204 |
   | Interactions | `interactions` | `../rohith-portfolio-interactions` | 3105 | 3205 |

2. In its folder each part runs `mise trust` (already done for these five), `npm ci`, then builds and tests there. Playwright runs at 2 workers at most. Nobody runs Lighthouse before round 4.
3. A part edits only the files it owns (map below). It never edits a shared file or another part's file.
   - A change that blocks the part's own checks: the part reports a question; the integrator commits the change on main during the round, and every part then merges main into its branch (`git merge main`) (D36).
   - A change that does not block: the part writes the exact change as a request in its own handover, and the integrator applies it at merge.
4. Each part has its own files for what it adds: strings it writes itself in `content/parts/<part>.ts`, CSS in `styles/<part>.css`, README rows in `docs/parts/<part>.md`, tests in files that start with its prefix, and its handover `handover/02-<part>.md`.
5. Copy comes only from `content/site.ts` or the part's strings file. No text typed into JSX (ESLint enforces it). Status bubbles show only the brief's strings and stay empty elsewhere (D37).
6. Before asking to merge, a part runs in its folder, and all pass:
   - `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run check:output`, `npm run check:js`;
   - `npm run test:e2e` in full, not only its own specs (D35);
   - if it has driver specs: `npm run build:driver && npm run test:e2e:driver`, then `npm run build` again before check:output (D28).
7. The part's bar is `handover/02-<part>.md` in its worktree, committed last. It names the part's last code commit, which is the handover commit's parent, and gives the counts and the `check:js` numbers. The integrator reads the branch head with git (D32).
8. Commits: small, plain messages, the repo-local identity "Portfolio build" (D18). No push, no remote.
9. The integrator merges in this order and runs the full suite after each merge: recruiter-view, sections, tour-engine, effects, interactions (D34). The integrator fixes any area whose part has closed.

## Markup other parts' tests rely on (D35)

`tests/e2e/gate.spec.ts` and `tests/e2e/switch.spec.ts` (the Interactions part's) assert on markup that belongs to other parts. Keep it:

- the intro `h1` (Sections) has an accessible name that contains line 1, "Hi, I'm Rohith.";
- the /resume `h1` (Recruiter view) is the recruiter name, "Rohith Dharavathu.";
- the recruiter switch (`role="switch"`, named "Recruiter view") sits inside the top 120 px, and within the page width, at 360, 390, 768, 1024 and 1440 px on both routes (header on "/", top bar on /resume).

The Interactions part's specs (`tests/e2e/interactions-*.spec.ts`, through `tests/e2e/interactions-helpers.ts`) and the tour specs also rely on how the tour moves between sections. Keep it:

- "Skip the tour" on the intro goes on to Experience and makes every later transition instant, until "Hold to replay" (D24);
- a section that has settled has `data-phase="final"`;
- after a transition, focus moves to the new section, a frame after it shows. A spec that uses the keyboard next waits for that focus first (interactions-helpers.ts waits up to 2 s), because "Hold to replay" lets go when it loses focus.

## Fixed names for search and the phone menu (D33)

- The button "Search my work" opens a searchbox named "Search my work".
- Each result is a button named by its entry title (`site.search.entries[].title`, and `site.search.resume.title` for the /resume result).
- The "Menu" button opens menu items named by the nav labels ("Experience", "Projects", "Off the clock", "About"), then the three résumé items.

The Tour engine writes the search and phone-menu cases of `tests/e2e/tour-interrupt.spec.ts` against these names as `test.fixme`. The integrator turns them on once both branches are on main.

## The test-only build-state driver (D28)

For specs that need a section in a given build state before the tour engine exists, for example Effects' form, scatter and grow:

1. `npm run build:driver` builds with `NEXT_PUBLIC_E2E_DRIVER=1` into `.next-e2e` (ignored by git). next.config.ts refuses the flag with the default `.next`, so the normal build never carries the driver.
2. Name the spec `tests/e2e/<part>-<what>.driver.spec.ts`. In it, wait for `window.__rdBuild` and call `get`, `set`, `reset`, `completeAll`, `skeleton(section)` or `final`, for example `window.__rdBuild!.set('experience', { ...window.__rdBuild!.skeleton('experience'), placed: ['qmon-chart'] })`. `tests/e2e/build-driver.driver.spec.ts` shows the pattern.
3. `npm run test:e2e:driver` serves `.next-e2e` on the part's port + 100 and runs only `*.driver.spec.ts`. `npm run test:e2e` never runs them.
4. `npm run check:output` fails if `__rdBuild` is in the scanned build, and check:output, check:js and `npm run test:e2e` all judge `.next`.

## Ownership map: one owner per file

### Integrator (shared files; parts never edit them)

| Files | What they hold |
| --- | --- |
| `package.json`, `package-lock.json`, `mise.toml`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore` | Tooling. No part adds a dependency. |
| `next.config.ts` | Tailwind loader, `?view=resume` redirect, PDF rewrite, `NEXT_PUBLIC_HAS_RESUME_PDF`, the driver flag and its build folder |
| `playwright.config.ts`, `vitest.config.ts` | Test runners, ports, projects, the driver mode |
| `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `app/icon.svg` | Root layout and metadata, the "/" page with its slots, tokens and the import of each part's CSS, the site icon |
| `content/site.ts` | All 02-CONTENT.md copy, brief strings, shared self-written strings, the asset table |
| `lib/sections.ts`, `lib/build-state.ts`, `lib/tour.ts` | Registry, build state with the test-only driver, tour API (the contract) |
| `lib/storage.ts`, `lib/gate.ts`, `lib/routes.ts`, `lib/motion.ts`, `lib/cn.ts` | rd-view storage, the gate boot script, routes and the PDF flag, reduced motion, class names |
| `components/build/Build.tsx` | BuildSection, BuildHeading, BuildGroup, BuildVisual |
| `components/ui/LogoBadge.tsx`, `Toast.tsx`, `MagneticButton.tsx`, `ProgressButton.tsx`, `styles/ui.css` | The shared pieces with final props |
| `tests/e2e/fixtures.ts`, `tests/e2e/console-settle.spec.ts`, `tests/e2e/meta.spec.ts`, `tests/e2e/build-driver.driver.spec.ts`, `tests/e2e/tap-targets.spec.ts` | Console guard, widths, the 5 s console check, the Open Graph check, the driver's own check, the 44 px hit-area check (D53) |
| `tests/unit/content.test.ts`, `tests/unit/storage.test.ts`, `tests/unit/scan.test.ts` | Content, storage and scan tests |
| `scripts/*` | Scans and the PDF text reader, JS budget and baseline, painting crop, the résumé PDF build (`scripts/resume-pdf/`, D55) |
| `public/assets/**`, `assets-originals/**` | Images, and the résumé PDF that `npm run resume:pdf` writes (D55) |
| `README.md`, `.kiro/**`, `handover/01*.md` | Docs, spec, steering, the integrator's handovers |

### Parts

| Part | Owns |
| --- | --- |
| Sections | `components/sections/**`, `styles/sections.css`, `content/parts/sections.ts`, `docs/parts/sections.md`, `handover/02-sections.md`, `tests/e2e/contract.spec.ts`, `tests/e2e/sections-*.spec.ts`, `tests/unit/sections-*.test.ts` |
| Tour engine | `components/tour/**`, `styles/tour-engine.css`, `content/parts/tour-engine.ts`, `docs/parts/tour-engine.md`, `handover/02-tour-engine.md`, `tests/e2e/tour-*.spec.ts`, `tests/unit/tour-*.test.ts` |
| Effects | `components/fx/**`, `styles/effects.css`, `content/parts/effects.ts`, `docs/parts/effects.md`, `handover/02-effects.md`, `tests/e2e/effects-*.spec.ts`, `tests/unit/effects-*.test.ts` |
| Recruiter view | `app/resume/**`, `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.*`, `components/recruiter-view/**`, `styles/recruiter-view.css`, `content/parts/recruiter-view.ts`, `docs/parts/recruiter-view.md`, `handover/02-recruiter-view.md`, `tests/e2e/recruiter-*.spec.ts`, `tests/unit/recruiter-*.test.ts` |
| Interactions | `components/interactions/**`, `styles/interactions.css`, `content/parts/interactions.ts`, `docs/parts/interactions.md`, `handover/02-interactions.md`, `tests/e2e/gate.spec.ts`, `tests/e2e/switch.spec.ts`, `tests/e2e/interactions-*.ts` (the specs and interactions-helpers.ts), `tests/unit/search-*.test.ts`, `tests/unit/interactions-*.test.ts` |

A part's components are imported by other parts through the props below; those props stay fixed. Changing them is a request to the integrator.

## Calls and props between parts (D10)

| Provided by | Used by | Call or props |
| --- | --- | --- |
| Integrator `lib/tour.ts` (implemented by Tour engine) | all parts | `useTour()` gives `gate`, `current`, `seen`, `tourOn`, `animate`, `go(to, { land?, from? }): Promise<boolean>`, `skip()`, `replay()`, `chooseTour()`. `go` to the section on screen only scrolls to the landing (D29). |
| Integrator `lib/build-state.ts` | Sections, Effects read; Tour engine writes | `useBuild(section)`, `isFilled`, `isPlaced`, `shownText`; writer: `buildStore.set / reset / completeAll`; in a driver build only, `window.__rdBuild` (D28) |
| Integrator `lib/sections.ts` | all parts | `SECTIONS`, `sectionById`, `visualForGroup`, `sectionOfLanding`; group ids and titles, visual ids, kinds and handles, landing ids |
| Integrator `components/build/Build.tsx` | Sections, Effects | `BuildSection({ section })`, `BuildHeading({ section, text, as? })`, `BuildGroup({ section, group, as?, ...html })`, `BuildVisual({ section, visual, kind, as?, ...html })` |
| Integrator `components/ui/MagneticButton.tsx` | Sections | `{ magnet?, pulse?, outer?, ...button }`; the caller renders `outer`'s attributes from the build state (the intro's `data-away`), the Tour engine's styles/tour-engine.css animates the outer wrapper, the magnet moves the inner button |
| Integrator `components/ui/LogoBadge.tsx` | Sections, Tour engine | `{ agent: 'claude' | 'codex' | 'gemini' | 'me', size?, decorative?, dock? }`; `dock` adds `data-dock="<agent>"` |
| Integrator `components/ui/ProgressButton.tsx` | Recruiter view, Interactions | `{ href, fileName, available, labels: { idle, preparing, ready, unavailable }, startOnHash?, className? }` |
| Integrator `components/ui/Toast.tsx` | all parts | `useToast().show(message)` |
| Effects | Sections | `<PortraitSlot section="intro" | "about" visual="intro-portrait" | "about-portrait" className? />`, `<GallerySlot />`, `<ExperienceFigure group figure />` |
| Interactions | Sections | `<HoldButton label onConfirm onShortTap? className? />`, `<CopyButton text label copiedLabel failMessage className? />`, `<ExpandGroup>`, `<ExpandItem id>`, `<ExpandToggle>`, `<ExpandPanel>`, `<ViewLink view className?>` (prefetch stays off, D26) |
| Interactions | Recruiter view | `<RecruiterSwitch view="resume" className? />`, `<ViewLink view="tour">` |
| Interactions (magnet.ts, pulse.ts) | Integrator's MagneticButton | `useMagnet(enabled): ref callback`, `usePulse(): (element) => void` |
| Recruiter view (progress-sequence.ts) | Integrator's ProgressButton | `useProgressSequence({ href, fileName, available, startOnHash }): { phase, start }` |
| Tour engine (tilt.ts) | Effects | `velocityTilt(speed, CURSOR_TILT | TILE_TILT)` |
| Interactions (Expand.tsx) | Interactions' search | dispatch `rd:expand` on a project's element to open its row |
| Interactions | Tour engine's item 5 test | the search and phone-menu names above (D33) |
| Recruiter view | Interactions' résumé menu | `ROUTES.resumeDownload` (`/resume#download`) starts Download PDF on arrival |
| Sections, Effects | Tour engine | the DOM hooks: `[data-section]`, `[data-type]`, `[data-box]`, `[data-img][data-visual]`, `[data-intro-line]`, `[data-intro-button]`, `[data-intro-cta]`, `[data-intro-legend]`, `[data-intro-skip]`, `[data-dock]`, used only to measure positions |

## The 15 interactions: one owner part and one file each

| # | Interaction | Owner | File |
| --- | --- | --- | --- |
| 1 | Toggle squash | Interactions | components/interactions/RecruiterSwitch.tsx |
| 2 | Hold to confirm | Interactions | components/interactions/HoldButton.tsx |
| 3 | Magnetic button | Interactions | components/interactions/magnet.ts |
| 4 | Tab pill glide | Interactions | components/interactions/header/Nav.tsx |
| 5 | Skeleton handoff | Tour engine | styles/tour-engine.css (placed visuals stay visible in skeleton groups, D31) |
| 6 | Button to progress | Recruiter view | components/recruiter-view/progress-sequence.ts |
| 7 | Origin-aware menu | Interactions | components/interactions/header/Menu.tsx (new; used by ResumeMenu and PhoneMenu) |
| 8 | Search expand | Interactions | components/interactions/header/SearchButton.tsx |
| 9a | Velocity tilt, agent cursors | Tour engine | components/tour/agent.ts (new; formula in components/tour/tilt.ts) |
| 9b | Velocity tilt, gallery tiles | Effects | components/fx/SpiralGallery.tsx and components/fx/spiral.ts (formula from components/tour/tilt.ts) |
| 10 | Pulse to confirm | Interactions | components/interactions/pulse.ts |
| 11 | Stage the focus | Interactions | styles/interactions.css (dialog backdrop, projects at 40%; the 3 px search-jump ring is the part's own fixed overlay, D38) |
| 12a | Expand the same element, "How it works" rows | Interactions | components/interactions/Expand.tsx |
| 12b | Expand the same element, gallery tiles | Effects | components/fx/Lightbox.tsx (new; overlay copy with FLIP, or a View Transitions morph, D40); the tile it grows from is sized by components/fx/spiral.ts (D54) |
| 13 | Crossfade icons with blur | Interactions | components/interactions/CrossfadeIcon.tsx (new; search, phone menu, Copy email) |
| 14 | Rubber band past the edge | Effects | components/fx/spiral.ts and components/fx/SpiralGallery.tsx |
| 15 | Reveal with masks | Tour engine | styles/tour-engine.css (heading wipe, the top-to-bottom scan of every placed visual, D30, and the exit wipe) |

## The 20 UX laws: one owner part each, and every file where the brief's examples live (D41)

| Law | Owner | Files |
| --- | --- | --- |
| Aesthetic-usability effect | Effects | components/fx/ParticlePortrait.tsx and components/fx/particles.ts (particle portrait, its cap growing with the intro's frame, D54); styles/sections.css (the intro's portrait column, D54); app/globals.css (one accent per screen, careful type) |
| Hick's law | Interactions | components/interactions/gate/WelcomeDialog.tsx (two choices); components/interactions/header/Nav.tsx (four nav items); components/interactions/header/SearchButton.tsx (five starter chips) |
| Fitts's law | Interactions | components/interactions/magnet.ts (magnetic buttons); components/ui/MagneticButton.tsx and styles/ui.css (big primary buttons, 44 px targets, the text links' hit area); styles/interactions.css, styles/sections.css and styles/recruiter-view.css (the other 44 px hit areas, D53); components/fx/SpiralGallery.tsx and styles/effects.css (52 px gallery arrows, the index's thumbnails at least 44 px, D54) |
| Jakob's law | Interactions | components/interactions/header/Header.tsx (name at top left goes home, nav on top); components/interactions/gate/WelcomeDialog.tsx and components/interactions/RecruiterSwitch.tsx (standard dialog and switch); Esc closes in WelcomeDialog.tsx, components/interactions/header/Menu.tsx, components/interactions/header/SearchButton.tsx and components/fx/Lightbox.tsx |
| Miller's law | Sections | components/sections/Projects.tsx (four projects); components/interactions/header/Nav.tsx (four nav items); app/resume/page.tsx (five skill groups) |
| Doherty threshold | Tour engine | components/tour/TourProvider.tsx and components/tour/engine.ts (every input answers within 100 ms); styles/tour-engine.css (skeletons appear immediately) |
| Law of proximity | Sections | components/sections/about/Papers.tsx and styles/sections.css (year beside paper); components/sections/Projects.tsx (meta under title, stack under description) |
| Law of similarity | Tour engine | components/tour/AgentLayer.tsx (cursors); components/ui/LogoBadge.tsx (one logo per agent); app/globals.css (one colour per agent) |
| Law of common region | Sections | components/sections/Projects.tsx and styles/sections.css (project rows); app/resume/page.tsx and styles/recruiter-view.css (résumé columns); components/interactions/gate/WelcomeDialog.tsx and styles/interactions.css (dialog box) |
| Visual hierarchy | Sections | components/sections/SectionHeading.tsx and components/sections/Intro.tsx (one large heading per screen); components/sections/Experience.tsx and styles/sections.css (then items); components/fx/charts.tsx (then numbers) |
| Progressive disclosure | Interactions | components/interactions/Expand.tsx; components/sections/Projects.tsx ("How it works" inside each project) |
| Recognition over recall | Interactions | components/interactions/header/SearchButton.tsx (search suggestions); components/sections/Intro.tsx (the agent legend); components/fx/SpiralGallery.tsx (gallery captions, the index with the picture in front marked, D54); styles/effects.css (the ring that marks the picture in front) |
| Von Restorff effect | Interactions | components/interactions/gate/WelcomeDialog.tsx and styles/interactions.css (the single blue "Yes, I'm hiring" option); components/ui/MagneticButton.tsx (the single dark primary button per screen) |
| Peak-end rule | Tour engine | components/tour/engine.ts (peak: agents building a page); components/sections/About.tsx, components/sections/about/Contact.tsx and components/fx/ParticlePortrait.tsx (end: the portrait and thank-you in About) |
| Goal-gradient effect | Interactions | components/interactions/header/ProgressBar.tsx (progress bar under the header); components/sections/SectionFooter.tsx ("Section n of 4, one to go") |
| Serial position effect | Interactions | components/interactions/header/Nav.tsx (Experience first, About last); content/site.ts (strongest project first) |
| Tesler's law | Tour engine | components/tour/TourProvider.tsx (skip, reduced motion handled by the site); lib/storage.ts and lib/gate.ts (remembered choice); components/interactions/gate/ViewLink.tsx (/resume links) |
| Postel's law | Interactions | components/interactions/search-match.ts (new; typos and synonyms); components/interactions/HoldButton.tsx and components/fx/SpiralGallery.tsx (mouse, touch, keyboard and the index) |
| Occam's razor | Recruiter view | app/resume/page.tsx (no skill bars, no decoration that says nothing) |
| Feedback | Tour engine | components/tour/AgentLayer.tsx (status bubbles, written by components/tour/engine.ts); components/interactions/pulse.ts (pulses); components/ui/Toast.tsx (toasts); components/recruiter-view/progress-sequence.ts (progress states) |

## Checklist items and their tests

| Item | Owner of the test | Test |
| --- | --- | --- |
| 1 Words and numbers | Integrator | tests/unit/content.test.ts, `npm run check:output` |
| 2 Dialog and choice | Interactions | tests/e2e/gate.spec.ts |
| 3 Switch at five widths, both views | Interactions | tests/e2e/switch.spec.ts |
| 4 Build order and subagents | Tour engine | tests/e2e/tour-build.spec.ts (new, at TOUR_VIEWPORT 1440 × 900; works out n from the groups it finds in view at the start of the copy step, D39) |
| 5 Interrupts leave nothing behind | Tour engine | tests/e2e/tour-interrupt.spec.ts (with the search and phone-menu cases, against the names in D33) |
| 6 Interactions and laws in the README | Integrator | review of README against the tables above; tests/e2e/tap-targets.spec.ts for Fitts's law's 44 px targets (D53) |
| 7 Reduced motion and keyboard | each part for its controls | tests tagged @reduced-motion; keyboard runs in each part's specs |
| 8 Lighthouse and JS | Integrator | `npm run check:js` per merge; Lighthouse in round 4 (below) |
| 9 No console errors or warnings | every part | the console guard in tests/e2e/fixtures.ts, on full Chromium; tests/e2e/console-settle.spec.ts (5 s on each route) |
| 10 README | Integrator | review |

The Open Graph title on both routes is checked by tests/e2e/meta.spec.ts (D27).

## Part tasks

### Sections (port 3101)

- [ ] S1. Lay out the five sections as brief section 5 and the demo show them, desktop and phone, from 360 to 1920 px, with no horizontal scroll. Reserve the final height of every heading and of both intro lines, for example by laying out the full text invisibly under the typed text, so an empty heading does not move the page (D39). Done: each section matches brief section 5 at 360, 390, 768, 1024, 1440 and 1920 px.
- [ ] S2. Draw the four project thumbnails as SVG from 02-CONTENT.md section 8 in components/sections/ProjectThumb.tsx (192 × 112, full width on phones). Done: each drawing matches its description; no logo imitations.
- [ ] S3. Keep every registry hook and id; keep tests/e2e/contract.spec.ts passing. Done: the contract spec passes.
- [ ] S4. The footer row per brief section 4 and 02-CONTENT.md section 11; About ends with the closing line and no next button.
- [ ] S5. tests/e2e/sections-overflow.spec.ts: open each section through the nav and check scrollWidth at the six widths.
- [ ] S6. README rows for Miller's law, proximity, common region and visual hierarchy in docs/parts/sections.md, listing every file where each law's examples live (D41); common region moves to Projects.tsx, with the résumé and dialog files.

### Tour engine (port 3102)

- [ ] T1. components/tour/engine.ts: the intro (brief 6.6), clearing the intro (6.2) and other sections (6.3), building (6.4), cancelling and speed (6.5), by advancing lib/build-state.ts and drawing in AgentLayer only (D3). Done: no write into section markup (grep for DOM writes outside AgentLayer finds none).
- [ ] T2. TourProvider delegates go, skip and replay to the engine once it loads; the API in lib/tour.ts stays as it is, including D29 (go to the section on screen only scrolls); run ids cancel stale steps. While `html[data-gate='tour']` is set and motion is allowed, hide the intro lines, button, legend and portrait until the engine is ready, so the intro does not show in full and then vanish; under reduced motion, or if the engine chunk fails, hide nothing.
- [ ] T3. Cursors (brief 6.1): quadratic curves with the 0.28 offset, cubic ease, velocity tilt (9a), status bubbles that flip near the right edge, badges through LogoBadge at 28 px and 22 px. Status text only from site.brief.status and the two helpers in content/site.ts; where the brief gives none, the bubble stays empty (D37).
- [ ] T4. Subagents counted once, at the start of the copy step, from the groups in view then (D39); groups below the fold appear filled at the end.
- [ ] T5. In styles/tour-engine.css: the skeleton look and handoff (5), changed so a placed visual inside a skeleton group shows its caption, labels and values (D31), leaving its bars' transform to E3; reveal masks (15), including the top-to-bottom scan of every placed visual (D30); the caret.
- [ ] T6. Tests: tour-build.spec.ts (item 4), tour-interrupt.spec.ts (item 5, with the search and phone-menu cases as test.fixme against the names in D33), skip and replay, a @reduced-motion run.
- [ ] T7. README rows for interactions 5, 9a and 15 and for the Doherty threshold, similarity, peak-end, Tesler's law and feedback, listing every file (D41).

### Effects (port 3103)

- [ ] E1. ParticlePortrait (brief 7.1) with D7's sampling at D56's grid, cap and dot size, in the colour of the colour cut-out (D56), the form, scatter and still handles, a canvas with `role="img"` and site.selfWritten.portrait as its label; loads after the dialog choice. Load the photo from the same URL that app/page.tsx preloads (`/assets/portrait-colour.webp`) with a plain `Image()` and no crossOrigin, so the preload is used; the photo is same-origin, so `getImageData` works.
- [ ] E2. SpiralGallery (brief 7.2, D9): helix, drag, wheel and keys, inertia, rubber band (14), tile tilt (9b), captions, 52 px arrows, the aria-live caption; the helix fitted to its stage, and the index of the seven pictures with the front one marked (D54); Lightbox.tsx (12b) as the demo's overlay copy with FLIP (the default) or a View Transitions morph (D40), closing on tap, the close button or Esc.
- [ ] E3. Charts (brief 7.3): bars at zero while their group is a skeleton, a placed chart's included, growing when it is filled; the one rule for this is in styles/effects.css; the PACE scales as content/site.ts types them; values as text. The QMon note starts lower case in 02-CONTENT.md after "Note under it:"; a CSS first-letter capital is allowed, the string stays as written. The scan mask on placed visuals is the Tour engine's (D30).
- [ ] E4. Show form, scatter, still, start and grow with driver specs (`tests/e2e/effects-*.driver.spec.ts`, D28).
- [ ] E5. Keep the portrait, gallery and lightbox out of the first load (`npm run check:js`).
- [ ] E6. README rows for 9b, 12b, 14 and the aesthetic-usability effect, listing every file (D41).

### Recruiter view (port 3104)

- [ ] RV1. /resume per brief section 4 and 02-CONTENT.md section 12: blue on white, the grid rules, the giant name with its period, the oval tag and the cursor mark, two columns that stack under 900 px. Only the top bar in the header (D6). Keep the h1 and the switch placement in "Markup other parts' tests rely on".
- [ ] RV2. Download PDF (6) in progress-sequence.ts and styles/recruiter-view.css: widen, fill over 1.1 s, "Ready", download, back; a build without the PDF ends on "PDF coming soon"; `/resume#download` starts it.
- [ ] RV3. Tests for /resume and the `?view=resume` redirect (tests/e2e/recruiter-*.spec.ts).
- [ ] RV4. Print styles: the résumé on one page, with the top bar and the controls hidden (D42).
- [ ] RV5. The Open Graph image from the photo and the name (app/opengraph-image.tsx); keep `openGraph.title: site.meta.ogTitle` on /resume (D27); keep the sitemap and robots.
- [ ] RV6. README rows for interaction 6 and Occam's razor.
- [ ] RV7. The résumé PDF (D55): `npm run resume:pdf` writes public/assets/resume.pdf from content/site.ts; tests/unit/recruiter-resume-pdf.test.ts holds it to site.ts, tests/e2e/recruiter-download.spec.ts downloads it from every Download PDF button.

### Interactions (port 3105)

- [ ] I1. Header: the nav pill glide (4); search (8, 13) with the names in D33 and the matcher in search-match.ts (synonyms from site.search, accents folded so "resume" finds "résumé", one-letter typos in words of four letters or more); results call `go(section, { land })` and then ring the target with the part's own fixed overlay over its rectangle (11, D38), opening a project row with `rd:expand`; "cv" or "résumé" leads to /resume (D13). The résumé menu (7): open the recruiter view, copy `recruiterLink(location.origin)` with "Link copied" or site.selfWritten.copyLinkFailed, Download PDF to `/resume#download`. The phone menu (7, 13) with the names in D33, whose section items call `go` (D8). The progress bar from `seen`.
- [ ] I2. Toggle squash (1) on RecruiterSwitch.
- [ ] I3. Hold to confirm (2): the fill sweep over 900 ms, draining on early release.
- [ ] I4. Magnet (3) in magnet.ts and pulse (10) in pulse.ts.
- [ ] I5. Expand rows (12a) with grid-template-rows 0fr to 1fr over 450 ms; stage the focus (11). While `html[data-gate='ask']` is set, hide the header and main in styles/interactions.css, so only the faint copy shows behind the dialog.
- [ ] I6. Copy email: icon crossfade (13) and pulse (10).
- [ ] I7. Keep `prefetch={false}` on ViewLink (D26).
- [ ] I8. Tests: gate.spec.ts and switch.spec.ts stay green; search unit tests (tests/unit/search-*.test.ts: "résumé", "cv", one-letter typos, synonyms); menus by keyboard.
- [ ] I9. README rows for interactions 1, 2, 3, 4, 7, 8, 10, 11, 12a, 13 and the laws assigned above, listing every file (D41).

## Round 4: Lighthouse (D2, D43)

Against the local production build only, one route at a time, 3 to 5 mobile runs per route, reporting the median of each of the four scores, with nothing else running a browser on the Mac. From the repo folder:

```sh
npm run build
PORT=3500
npm start -- --port "$PORT" > ../lighthouse-server.log 2>&1 &
for i in $(seq 1 60); do
  [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/")" = 200 ] && break
  sleep 1
done
export CHROME_PATH="$(node -e "console.log(require('playwright-core').chromium.executablePath())")"
mkdir -p ../lighthouse-reports
for route in home resume; do
  url="http://127.0.0.1:$PORT/"
  [ "$route" = resume ] && url="http://127.0.0.1:$PORT/resume"
  for run in 1 2 3 4 5; do
    npx lighthouse@13.9.1 "$url" --quiet \
      --chrome-flags="--headless=new --no-sandbox --disable-gpu" \
      --output=json --output-path="../lighthouse-reports/$route-$run.json"
  done
done
kill "$(lsof -t -iTCP:"$PORT" -sTCP:LISTEN)"
```

The build runs first, in the foreground. The server then starts in the background on port 3500 (any free port works, away from the end-to-end ports), and the loop waits up to 60 s for it to answer 200. Lighthouse runs five times per route and writes each report to `../lighthouse-reports/`, outside the repo. The last line stops the server by its port. `--no-sandbox` turns off Chromium's own sandbox for a browser that loads only the local build; this was ruled acceptable (Q4), and Playwright already starts Chromium that way.
