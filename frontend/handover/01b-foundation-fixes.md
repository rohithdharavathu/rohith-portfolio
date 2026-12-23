# Handover 01b: foundation fixes before the five parts start

Written Tue 22 Dec 2026, about 03:25 IST, after the round-2 plan review. The fixes to shared files are on `main` in this repo; the five part branches are fast-forwarded to the commit that adds this file. Paths are relative to the repo; `path:line` points at the line as committed.

**Last code commit:** `b36af44` ("Update the README for the round-2 checks, the driver and the laws' files"), the parent of the commit that adds this handover. Main moved from `73fcaac` by 11 commits to `b36af44`. The handover commit follows it and changes only `handover/`: this file, and the merge order in handover/01-foundation.md:227. Every commit carries the repo-local identity "Portfolio build".

**Files changed since 73fcaac:** shared files only, plus `components/interactions/gate/ViewLink.tsx` (Interactions) and `app/resume/page.tsx` (Recruiter view), both changed now because those parts have not started. Shared: `.gitignore`, `.kiro/specs/portfolio/{decisions,design,requirements,tasks}.md`, `README.md`, `app/icon.svg` (new), `app/page.tsx`, `eslint.config.mjs`, `handover/01-foundation.md`, `handover/01b-foundation-fixes.md` (new, this file), `lib/build-state.ts`, `lib/sections.ts`, `lib/tour.ts`, `next.config.ts`, `package.json`, `playwright.config.ts`, `scripts/check-built-output.mjs`, `tests/e2e/build-driver.driver.spec.ts` (new), `tests/e2e/console-settle.spec.ts` (new), `tests/e2e/meta.spec.ts` (new), `tsconfig.json`.

## 1. Console in a real browser (M2, D26)

| Change | Where |
| --- | --- |
| Site icon, drawn as the "RD" ink badge LogoBadge draws for 'me' (ink disc, white bold "RD"); the default for Rohith's open question Q1. Next.js links it from both pages as `/icon.svg` | app/icon.svg:1-4 |
| The three Playwright projects run full Chromium: `channel: 'chromium'` in the shared `browser` settings, used by chromium, tour and reduced-motion | playwright.config.ts:29, used at :36, :44 and :50 |
| New spec: loads `/` on a first visit, `/` for a returning tour visitor and `/resume`, waits 5 s, and fails on any console message; the auto guard also fails on errors and warnings | tests/e2e/console-settle.spec.ts:9-27 |
| ViewLink no longer prefetches, so /resume no longer prefetches "/" and carries its photo preload | components/interactions/gate/ViewLink.tsx:24 (reason at :6-7) |

**Before the fixes** (the app code as at 73fcaac, with the channel set and the settle spec added, before the icon and the prefetch change), the settle spec failed 3 of 3 (5.3 to 5.7 s each):

- all three visits logged `error: Failed to load resource: the server responded with a status of 404 (Not Found)`, the favicon request;
- `/resume` also logged `warning: The resource http://127.0.0.1:3100/assets/photo-bw.jpg was preloaded using link preload but not used within a few seconds from the window's load event.`

**After the fixes** the same spec passed 3 of 3 (5.2 to 5.9 s each), and the full suite passed on full Chromium with no other change needed.

## 2. Open Graph title (S3, D27)

| Change | Where |
| --- | --- |
| `/` sets its whole openGraph: type website, `title: site.meta.ogTitle`, the meta description, url "/" | app/page.tsx:16-26 |
| `/resume` the same, url "/resume" | app/resume/page.tsx:13-23 |
| Assertion on the built og:title (and og:description) of both pages | tests/e2e/meta.spec.ts:13-14 |

Before, each page set only `openGraph: { url }`, which replaced the layout's object, and the review read the page titles in the built og:title. The 03:22 build carries `og:title` "Rohith Dharavathu" and `og:type` "website" in both `.next/server/app/index.html` and `.next/server/app/resume.html`.

## 3. Test-only build-state driver (M4, D28)

- **Flag:** `NEXT_PUBLIC_E2E_DRIVER=1` at build time.
- **What it adds:** `window.__rdBuild` with `get`, `set`, `reset`, `completeAll`, `skeleton(section)` and `final` (lib/build-state.ts:143-175; the block runs only when the flag is '1', at :166).
- **Mechanism:** a second build in its own folder.
  - `npm run build:driver` builds with the flag into `.next-e2e` (package.json:20). next.config.ts:12-16 reads the flag and `NEXT_DIST_DIR` and refuses the flag with the default `.next`, so the normal build can never carry the driver. next.config.ts:19 hands the folder to Next.js, and :30 always defines the flag, '0' in a normal build, so the block is dropped as dead code.
  - `npm run test:e2e:driver` (package.json:22) puts Playwright in driver mode: it serves `.next-e2e` with `npm run start:driver` (package.json:21) on the part's port + 100 and runs only specs named `*.driver.spec.ts` (playwright.config.ts:25-28, :54-61, :76-78). The normal mode ignores those specs (playwright.config.ts:34, :41, :48).
  - `npm run check:output` fails if `__rdBuild` is in the scanned build (scripts/check-built-output.mjs:16, :54-63); `--dist <folder>` scans another build (scripts/check-built-output.mjs:10, :20).
  - check:output, check:js and `npm run test:e2e` judge the normal build in `.next`; the driver build only serves driver specs.
  - `.next-e2e` is ignored by git and ESLint (.gitignore:18, eslint.config.mjs:19). Next.js adds the folder's generated types to tsconfig.json on a driver build; that change is committed (tsconfig.json:38-39) so a worktree stays clean after one.
- **Shown** (03:22 IST): on the driver build, `node scripts/check-built-output.mjs --dist .next-e2e` exited 1 with one finding, the driver in `.next-e2e/static/chunks/…js` (`window.__rdBuild={get:h.get,set:h.set,…`). On the normal build, `npm run check:output` passed with "no test driver in the build", and no compiled or served file in `.next` names `__rdBuild`. The one hit in `.next` is the source text of lib/build-state.ts inside a server-side source map (`.next/server/chunks/ssr/…js.map`); requests for it under `/_next/` return 404.
- **Example spec:** tests/e2e/build-driver.driver.spec.ts:8-29 puts the QMon group in skeleton with its chart placed, fills it, and completes; it passed 1 of 1 against the driver build (port 3200 here).
- How a part uses it: .kiro/specs/portfolio/tasks.md:26 (the run before asking to merge) and :47-54.

## 4. go() on the section on screen (S10, D29)

`go(current, { land })` scrolls to the landing, or the top, and does not clear or rebuild: lib/tour.ts:37-38. The foundation's stub already behaves this way (components/tour/TourProvider.tsx:71-83: it completes, then scrolls); the Tour engine keeps it (tasks.md:93, :190 T2; design.md:137).

## 5. The spec (tasks.md, decisions.md D26 to D46, design.md)

| Point | Decision | Where |
| --- | --- | --- |
| M2 console | D26 | decisions.md:32; design.md:29; tasks.md:102, :171 (item 9), :223 (I7) |
| S3 og:title | D27 | decisions.md:33; design.md:31; tasks.md:174, :212 (RV5) |
| M4 driver | D28 | decisions.md:34; design.md:111; tasks.md:26, :47-54, :94, :202 (E4) |
| S10 go() | D29 | decisions.md:35; lib/tour.ts:37-38; design.md:137; tasks.md:93, :190 (T2) |
| S8 scan mask to the Tour engine; Effects own form, scatter, still, start, grow | D30 | decisions.md:36; lib/sections.ts:16-28; design.md:115-124; tasks.md:132 (15), :193 (T5), :201 (E3); handover/01-foundation.md:70 |
| M1 placed visuals in skeleton groups | D31 | decisions.md:37; design.md:72; tasks.md:120 (5), :193 (T5) |
| M3 part bar `handover/02-<part>.md`, naming the last code commit; each part owns its file | D32 | decisions.md:38; tasks.md:21, :27, :81-85 |
| M5 names for search and the phone menu; fixme cases | D33 | decisions.md:39; tasks.md:39-45, :108, :167 (item 5), :194 (T6), :217 (I1) |
| S4 merge order recruiter-view, sections, tour-engine, effects, interactions | D34 | decisions.md:23 (D17 points to D34), :40; tasks.md:29; handover/01-foundation.md:227 |
| S5 full e2e suite per part; the markup gate and switch specs rely on | D35 | decisions.md:41; tasks.md:25, :31-37 |
| S6 blocking shared-file changes go through main during the round | D36 | decisions.md:42; tasks.md:19-20 |
| S7 bubbles: brief strings only, empty elsewhere (default for Q3) | D37 | decisions.md:43; tasks.md:22, :191 (T3) |
| S9 search-jump ring as Interactions' own fixed overlay | D38 | decisions.md:44; tasks.md:127 (11), :217 (I1) |
| S11 one count at the start of the copy step; Sections reserves heading heights | D39 (amends D4) | decisions.md:10, :45; design.md:126-128; tasks.md:166 (item 4), :180 (S1), :192 (T4) |
| S12 lightbox: overlay copy with FLIP or a View Transitions morph | D40 (amends D9) | decisions.md:15, :46; tasks.md:129 (12b), :200 (E2) |
| S15 a law spanning parts lists every file; common region to Projects, the résumé and the dialog | D41 | decisions.md:47; tasks.md:134-157, :185 (S6); README.md:85-108 |
| N5 print styles: one page, top bar and controls hidden | D42 | decisions.md:48; tasks.md:211 (RV4) |
| S16 round-4 Lighthouse command, Q4 ruled acceptable | D43 | decisions.md:49; tasks.md:227-238 |
| N4 the source scan covers README.md and docs/parts/, not tests/ | D44 | decisions.md:50; scripts/check-built-output.mjs:4-5, :66-71 |
| N8 telemetry off in the scripts that run next | D45 | decisions.md:51; package.json:9-11, :20-21 |
| Repo-relative paths | D46 | decisions.md:52; tasks.md:11-15; handover/01-foundation.md:3, :31-34 (no `cd` line), :221-225 |

The review's other part-side fixes are in the part task lists too, in the review's terms: S1 (tasks.md:190, T2: hide the intro until the engine is ready), S2 (tasks.md:221, I5: hide header and main while the dialog asks), S13 (tasks.md:199, E1: load the preloaded photo with a plain Image()), S14 (tasks.md:184, S5: the sections overflow spec). The Playwright line behind the Q4 ruling was read here: node_modules/playwright-core/lib/coreBundle.js:46057-46058 (@playwright/test 1.66.1) adds `--no-sandbox` unless `chromiumSandbox` is true.

## 6. Paths

`git grep -nE '/Use[r]s/'` (the bracket keeps this line from matching itself) finds no absolute home path in a tracked file; at 73fcaac it found 12 lines, in tasks.md and handover/01-foundation.md. The worktree table names `../rohith-portfolio-<part>` (tasks.md:11-15).

## 7. The whole chain on main, with full Chromium

Run from 03:21:50 to 03:22:16 IST on the code at `b36af44`:

| Command | Result |
| --- | --- |
| `npm run lint` | 0 problems |
| `npm run typecheck` | 0 errors |
| `npm test` | exit 0: 35 unit tests passed (3 files); build passed, 6 static routes (`/`, `/_not-found`, `/icon.svg`, `/resume`, `/robots.txt`, `/sitemap.xml`); check:output passed; check:js passed; 29 end-to-end tests passed in 13.3 s (28 chromium, 1 reduced-motion) |
| `npm run check:output` | passed: 118 files scanned (44 built, 74 source and docs), public file names checked, 48 distinct numbers on 2 pages in 02-CONTENT.md, no test driver in the build |
| `npm run build:driver && npm run test:e2e:driver` | 1 passed |
| `node scripts/check-built-output.mjs --dist .next-e2e` | exit 1, as designed: the driver is in the driver build |
| `npm run check:output`, again after the driver build | passed with the same counts: the driver build leaves `.next` alone |

**check:js**, gzip level 6, noModule polyfill left out:

| Route | Scripts | Gzipped total | Site's own share over the 136,735 B baseline | Limit |
| --- | --- | --- | --- | --- |
| `/` | 8 | 163,500 B (159.7 KiB) | 26,765 B (26.1 KiB) | 150,000 B, within |
| `/resume` | 7 | 153,961 B (150.4 KiB) | 17,226 B (16.8 KiB) | 150,000 B, within |

Round 1 measured 26,762 B and 17,222 B (handover/01-foundation.md:56-57).

## 8. Part branches

After this handover is committed, each part branch is fast-forwarded to it with `git -C ../rohith-portfolio-<part> merge --ff-only main`; the shas and clean states are reported with the round.

Not done here, by design: Lighthouse (round 4), and the part-owned code the decisions point at (the skeleton rule in styles/tour-engine.css, the search and menu names, the ring overlay, the heading heights).
