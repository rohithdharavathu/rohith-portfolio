# Handover 04: site fixes, 44 px hit areas

Written Tue 22 Dec 2026, about 09:40 IST, on `main` in this repo. Paths are relative to the repo; `path:line` points at the line as committed.

**Base:** `f74ab80` ("Add the round-3 integration handover"). **Last code commit:** `5479a48` (`5479a488f4dbade44d284444bd58284f379dbecd`), the parent of the commit that adds this file (D32). Eight commits sit between them, all as "Portfolio build <portfolio-build@localhost>" (author and committer). Nothing was pushed or fetched, and `package.json` and `package-lock.json` are unchanged.

| Commit | What it does |
| --- | --- |
| `44c3be5` | The header name gets a hit area 12 px past its top and bottom |
| `4fc4cf9` | Search results and menu items are 48 px tall |
| `0ab77dc` | Text links (`.text-link`) get a hit area 9 px past their top and bottom |
| `742f100` | The About email address gets a hit area 9 px past its top and bottom |
| `69d579e` | The résumé's contact links are 48 px tall |
| `3a89efd` | New spec, tests/e2e/tap-targets.spec.ts |
| `0eaeecf` | D53 and the spec notes (tasks.md, design.md, requirements.md) |
| `5479a48` | The Fitts's law rows (README.md, docs/parts/interactions.md) and the README's test table |

**Files changed since f74ab80 (11):** styles/interactions.css, styles/ui.css, styles/sections.css (only the About contact rules, lines 498-512), styles/recruiter-view.css, tests/e2e/tap-targets.spec.ts (new), .kiro/specs/portfolio/decisions.md, tasks.md, design.md and requirements.md, README.md and docs/parts/interactions.md. None of the files the Off the clock and portrait redesign owns was touched: components/fx/, styles/effects.css, components/sections/OffTheClock.tsx, docs/parts/effects.md, the gallery tests, and the section width, `.intro__grid`, `.intro__portrait` and Off the clock rules in styles/sections.css.

## 1. The probe, before and after

The bar is the final check's own probe: each visible control is scrolled to the middle of the window, and 8 points 21.5 px from its centre, at 0, 45 ... 315 degrees (0 right, 90 down), must each hit the control or something inside it (elementFromPoint). I copied its probe function without change into a script outside the tree (`.logs/r4/tap-probe.mjs`, ignored by git) and ran it on both routes at 360, 390, 768, 1024 and 1440 px, in these views: the welcome dialog, the intro, the open search with its chips, the search with results for "agent", the open phone menu (under 1000 px) or résumé menu, Experience, Projects, Off the clock and About after "Skip the tour", and /resume. The script lets opening transitions end before it probes; without that wait, a first run left out every menu item and most search controls while they were still fading in.

| Run | Build | Probes | Pass | Fail | Not a pointer target |
| --- | --- | --- | --- | --- | --- |
| Before, 09:21:48 to 09:23:16 | `f74ab80` | 417 | 312 | 85 | 20 (the helix's back tiles) |
| After, 09:28:46 to 09:30:14 | `69d579e` (the five style commits) | 417 | 395 | 2 (the gallery tiles, section 5) | 20 |

Between the two runs 355 of the 417 boxes kept their exact size (`.logs/r4/compare-boxes.txt`); the only boxes that changed are the 48 px rows below. The text links, the header name and the About email kept their boxes, since their hit areas grow through `::before` alone. I looked at screenshots of each fixed area after the change (`.logs/r4/shots/`, 09:31): none of the hit areas shows, and the 48 px rows are evenly spaced.

## 2. Each fix, before and after

| # | Control | Before (box; the points that missed) | Fix | After |
| --- | --- | --- | --- | --- |
| 1 | Header name, `a.site-header__name` | Failed at all five widths in every view with the header (25 probes): 52 × 26 px at 360 and 390, 150 × 26 px from 768; 45°, 90°, 135°, 225°, 270° and 315° hit `div.site-header__row` | styles/interactions.css:33-46: `position: relative` and a `::before` 12 px past its top and bottom, into the row's own padding. The text and the 73 px header stay as they were | Passes everywhere; box unchanged |
| 2 | "Skip the tour", `button.text-link[data-intro-skip]` | 88 × 32 px; 90° hit `div.intro__grid`, 270° `div.intro__text`, at all five widths | styles/ui.css:137-152: `.text-link` keeps min-height 32 px and gets `position: relative` and a `::before` 9 px past its top and bottom. The text and its underline stay where they are | Passes; box unchanged |
| 3 | "How it was built", `button.text-link.meta` | 103 × 32 px; 90° hit `div.project__row`, 270° the "This portfolio" `h3`, at all five widths | The same `.text-link` rule: these two buttons are its only uses (components/sections/Intro.tsx:94, components/sections/Projects.tsx:33). Its hit area reaches 9 px up into the bottom of the title's line box, which holds no other control | Passes; box unchanged |
| 4 | /resume, LinkedIn | 64 × 44 px, touching GitHub; 90° hit the GitHub link, at all five widths | styles/recruiter-view.css:71-75: `.resume__contact a` is 48 px tall. Print still sets it to 0 (styles/recruiter-view.css:355-359) | Passes; 64 × 48 |
| 5 | /resume, GitHub | 51 × 44 px, touching the location line; 90° hit "Bengaluru, India" | The same rule; the email link above grows the same way | Passes; 51 × 48 |
| 6 | About email, `a.contact__address` (new) | 312 × 32 px at 360 to 768 and 383 × 39 px at 1024 (its type is 20 to 32 px); 90° hit `div.contact__email`, 270° `div.about__part` or `div.contact__email`. It passed at 1440 | styles/sections.css:498-512: `position: relative` and a `::before` 9 px past its top and bottom, into the space around the email row | Passes; box unchanged |
| 7 | Search results, `button.search__result` (new) | 44 px rows edge to edge, at all five widths (15 probes); 90° hit the next result | styles/interactions.css:296-301: 48 px tall | Passes; 48 px rows |
| 8 | Menu items, `button.menu__item` (new) | 233 × 44 px rows in the phone menu (360 to 768) and the résumé menu (1024, 1440), 19 probes; 90° hit the next item | styles/interactions.css:342-344: 48 px tall | Passes; 233 × 48 |

Why the stacked rows are 48 px: a 44 px box leaves 0.5 px between the probe's disc and the edge, and after a scroll to the middle Chromium can hit-test a point near a shared edge as the neighbour. A scan down the LinkedIn link's centre line (`.logs/r4/edge-scan.mjs`, 09:14 IST) found the next link 0.98 px inside the edge. 48 px leaves 2.5 px. D53 records the rule and the reason.

## 3. The new spec

tests/e2e/tap-targets.spec.ts runs the same probe in 5 tests, one per width (360, 390, 768, 1024, 1440 px), each over 10 views: the dialog, the four sections and the intro with the tour off, the open search, the search results, the open phone or résumé menu, and /resume. It fails on any control with a missed point, lists each one with the points and what they hit, and prints one line per width. A link inside running text and a control that takes no pointer events are not judged, as in the final check; there are none today. It leaves out one thing by name, the spiral gallery's tiles (`LEFT_OUT`, tests/e2e/tap-targets.spec.ts:22), and counts them in its line (section 5).

| Width | Controls | Pass | Fail | Gallery tiles left out |
| --- | --- | --- | --- | --- |
| 360, 390, 768 | 77 each | 71 | 0 | 6 |
| 1024, 1440 | 93 each | 87 | 0 | 6 |

Before the fixes, on the f74ab80 build at 09:26, all 5 tests failed, with 18, 18, 18, 15 and 14 failing controls at 360, 390, 768, 1024 and 1440 px, the same controls the script found. After them, at 09:28, all 5 passed in 21.6 s. No other test was added or changed.

## 4. The full chain on the last code commit

Run on `5479a48` from 09:33:42 to 09:38:58 IST, each npm script on its own, no other browser run of mine at the same time:

| Command | Result |
| --- | --- |
| `npm run lint` | 0 problems |
| `npm run typecheck` | 0 errors |
| `npm test` | exit 0 (09:34:02 to 09:38:12): unit 105 passed in 8 files; build, 8 static routes; check:output passed, 136 files (47 built, 89 source and docs), 2 binary .body files skipped, 48 numbers; check:js, the site's own share 33,034 B on `/` (9 scripts) and 18,313 B on `/resume` (8 scripts), within 150,000 B; test:e2e 168 passed, 0 failed, 0 skipped, at 2 workers in 4.1 min: 131 chromium (126 before plus the 5 new), 20 tour, 17 reduced-motion |
| `npm run build:driver` | passed |
| `npm run test:e2e:driver` | 14 passed |

The first test:e2e:driver call started before build:driver had finished, because I sent the two in one step, and stopped at once: its server found no build in `.next-e2e` ("Could not find a production build"), so no test ran. I ran it again alone once the driver build was done: 14 passed. Both logs are in `.logs/r4/` (final-e2e-driver.log and final-e2e-driver-2.log). No test failed for any other reason.

## 5. Noticed and left alone

- **The spiral gallery's tiles** (`button.spiral__button`, components/fx/SpiralGallery.tsx): at 360 and 390 px a side tile, 92 × 157 px, is partly covered by the tile in front of it, so its 180° point hits that tile. It passes at 768, 1024 and 1440 px. The gallery belongs to the Off the clock redesign under way on the effects branch, so I changed nothing there; the spec leaves the tiles out until that branch is merged, and its merge should take the exception out (D53).
- **The final check's probe of open panels:** it probes the search and the résumé menu right after they open. In my first run of the same probe, controls still fading in failed the opacity test of `checkVisibility` and were left out; that may be why the menu items and search results did not show up in the smoke. My script and the spec wait for running transitions first.
- **README.md:39** still gives the dated round-3 results (163 end-to-end tests). It is dated, so it is not wrong; the run above has 168.
- **The 4 px taller rows** in the menus, the search results and the résumé's contact block are the one visible change: those blocks are 4 px taller per row, 12 px for the contact links.

## 6. The preview

The 4100 preview was stopped at 09:27:44 IST (`kill 39088 39143`, exit 0) before the first build. It was started again from the repo at about 09:39 IST, after the final chain, with `nohup npm run start -- --port 4100`, logging to rp-preview-4100.log in the system temp folder as before. npm runs as pid 4279 and the listener on 127.0.0.1:4100 is node pid 4340. It serves the build `npm test` made from `5479a48`: `/` answered 200, `/resume` 200 and `/?view=resume` 307.

## 7. What I could not check

- Real touch input and real phones: Chromium's elementFromPoint is the only measure here.
- Browsers other than Chromium.
- The look against the round-3 screenshots pixel by pixel: the screenshots were checked by eye only.
- Lighthouse, which this item does not run.
