# Requirements: Rohith Dharavathu portfolio

Sources: `.kiro/steering/01-PRODUCT-BRIEF.md` (the brief) and `.kiro/steering/02-CONTENT.md` (the content, the only source of words and numbers). Each requirement traces to an item of the brief's acceptance checklist (section 13) and names the part that owns it and how it is verified. Decisions D1 to D56 are in `decisions.md`.

The site is built and run locally only (D23): "done" is items 1 to 9 on `npm run build && npm start`, and item 10 for its README part.

## REQ-1. Words and numbers (checklist item 1)

As Rohith, I want every word and number on the site to match my content file, so nothing is invented or upgraded.

1. THE SITE SHALL take every visible word from `content/site.ts`, transcribed word for word from 02-CONTENT.md, or from a part's `content/parts/<part>.ts` for text the part writes itself (alt text, labels, error states). Components SHALL NOT hard-code copy.
2. Self-written strings SHALL follow 02-CONTENT.md's writing rules: plain sentences, sentence case, no em dashes, no exclamation marks, no "not X but Y".
3. WHEN the site is built, a script SHALL scan the built pages, RSC payloads, chunks and metadata, the site source with its comments, and the served file names for the banned topics of 02-CONTENT.md section 2, and SHALL find none (D19). A route body that holds a NUL byte, such as a prerendered Open Graph image, is binary: the script SHALL skip it and say how many it skipped (D47).
4. Every number in the rendered text SHALL appear in 02-CONTENT.md, apart from the generated gallery counts and "Section n of 4" (D19), and apart from the image's address, type and size in the Open Graph and Twitter image tags, whose alt text is still checked (D47).

Verified by: `npm run test:unit` (tests/unit/content.test.ts, tests/unit/scan.test.ts), `npm run check:output`, ESLint react/jsx-no-literals. Owner: integrator (scans), every part (its strings).

## REQ-2. Welcome dialog and remembered choice (checklist item 2)

As a recruiter, I want one question that sends me straight to the résumé; as anyone else, I want the tour.

1. WHEN a visitor opens "/" with no saved choice, THE SITE SHALL show the dialog over a faint copy of the intro text, with focus on "Yes, I'm hiring".
2. WHEN the visitor picks "Yes, I'm hiring", THE SITE SHALL save `resume` in localStorage `rd-view` and open /resume.
3. WHEN the visitor picks "No, just looking around" or presses Esc, THE SITE SHALL save `tour` and play the intro.
4. WHEN a returning visitor has `resume` saved, "/" SHALL go to /resume before the page paints; with `tour` saved, the intro SHALL play without the dialog (D14).
5. IF storage is blocked or throws, THE SITE SHALL ask on every visit.
6. /resume SHALL never show the dialog; /?view=resume SHALL redirect to /resume (D14).
7. The switch SHALL rewrite `rd-view`, and coming back to "/" from /resume SHALL play the intro without the dialog (D15).

Verified by: tests/e2e/gate.spec.ts, tests/e2e/switch.spec.ts, tests/unit/storage.test.ts. Owner: Interactions.

## REQ-3. Recruiter switch at every width (checklist item 3)

1. THE SITE SHALL show the recruiter switch (`role="switch"`, `aria-checked`) in the header of "/" and in the top bar of /resume at 360, 390, 768, 1024 and 1440 px, labelled "Recruiter view", or "Recruiter" under 600 px.
2. WHEN toggled, the switch SHALL animate (toggle squash) and go to the other view after about 260 ms.
3. No route SHALL scroll horizontally at 360, 390, 768, 1024, 1440 or 1920 px.

Verified by: tests/e2e/switch.spec.ts. Owner: Interactions (test across both routes), Recruiter view (top bar).

## REQ-4. The tour builds each section (checklist item 4)

1. THE TOUR SHALL run Intro, Experience, Projects, Off the clock, About in that order.
2. Each build SHALL go layout (Codex), then visuals (Gemini), then heading and copy and numbers (Claude), driven by the build state (D3).
3. WHEN three or more groups are in view at the start of the copy step, Claude SHALL spawn n = min(4, max(2, groups − 1)) subagents; groups are counted in view and the item is tested at 1440 × 900 (D4).
4. Sections already seen SHALL build at 0.6× duration; groups below the fold SHALL appear filled at the end.

Verified by: tour-*.spec.ts (Tour engine). Owner: Tour engine, with Sections (hooks) and Effects (visual handles).

## REQ-5. Transitions can be interrupted cleanly (checklist item 5)

1. The nav, the phone menu, search results, next buttons, "Skip the tour" and "Hold to replay" SHALL all work mid-animation.
2. A new transition SHALL replace a running one: the run id increments, the old run stops, its overlays and subagent cursors are removed and the build state is completed or reset (D3). No cursor, box or half-typed text SHALL remain.
3. "Skip the tour" SHALL turn the agents off until "Hold to replay"; on the intro it SHALL go on to Experience (D24).
4. A link to a part of About SHALL build About first, then scroll to the part (#papers, #how-built, #contact).

Verified by: the item 5 test, tour-*.spec.ts (Tour engine owns it). Owner: Tour engine.

## REQ-6. Interactions and UX laws (checklist item 6)

1. All 15 micro-interactions of brief section 8 SHALL be present, each with one owner part and one file (tasks.md).
2. All 20 UX laws of brief section 9 SHALL hold, each with one owner part and one file (tasks.md).
3. THE README SHALL list where each interaction and law lives; the integrator writes the final tables from the parts' rows in docs/parts/.

Verified by: README review and a check of each item in the running site; tests/e2e/tap-targets.spec.ts for Fitts's law's 44 px targets (D53). Owner: each item's part; integrator for the README.

## REQ-7. Reduced motion and keyboard (checklist item 7)

1. WHEN `prefers-reduced-motion: reduce` is set, or after "Skip the tour", THE SITE SHALL show no cursors, typing or masks; sections SHALL switch instantly, charts SHALL show final values and the portrait SHALL be drawn still.
2. Everything SHALL be reachable with Tab, with a 3 px violet focus ring at a 3 px offset; Esc SHALL close the dialog, menus, search and the lightbox; arrow keys SHALL move the gallery.
3. The agent overlay SHALL be aria-hidden; each section SHALL be a labelled landmark; the gallery caption, toasts and copy states SHALL use aria-live="polite".

Verified by: tests tagged @reduced-motion and keyboard-only runs in each part's specs. Owner: every part for its own controls; Tour engine for reduced motion of the tour.

## REQ-8. Lighthouse on mobile (checklist item 8)

1. Lighthouse mobile scores for "/" and /resume SHALL reach performance 90+, accessibility 95+, best practices 95+ and SEO 95+, as the median of 3 to 5 runs per route against the local production build (D2).
2. Each route's own first-load JavaScript SHALL stay under 150,000 bytes gzipped on top of the framework baseline (D2).
3. Images SHALL go through next/image, gallery images lazy; the portrait photo SHALL be preloaded on "/" and fetched at mount (D14). The logos are the exception: served unoptimized and unmodified (D11).
4. Metadata SHALL come from 02-CONTENT.md section 3; /resume SHALL be indexable; a sitemap SHALL list both routes.

Verified by: `npm run check:js` before every merge; tests/e2e/meta.spec.ts for the Open Graph title (D27); Lighthouse in round 4, one route at a time (D43). Owner: integrator, with each part keeping its share small.

## REQ-9. No console errors or warnings (checklist item 9)

1. No route SHALL log a console error or warning.
2. /rohith-dharavathu-resume.pdf and /assets/resume.pdf SHALL answer 200 with application/pdf and the bytes of public/assets/resume.pdf (D55, amending D12; tests/e2e/recruiter-download.spec.ts).

Verified by: the console guard in tests/e2e/fixtures.ts, which fails any test that logs one, on full Chromium; tests/e2e/console-settle.spec.ts, which waits 5 s on each route and fails on any console message (D26). Owner: every part.

## REQ-10. README (checklist item 10, README part)

1. THE README SHALL cover local setup and running (`npm run build && npm start`), tests and scans, content editing, asset replacement and where each law and interaction lives.
2. No deploy is part of this project (D23).

Verified by: review. Owner: integrator, from the parts' docs/parts/ rows.
