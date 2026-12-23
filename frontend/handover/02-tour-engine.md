# Handover 02: Tour engine

Written Tue 22 Dec 2026, about 04:40 IST, in the worktree `../rohith-portfolio-tour-engine` on branch `tour-engine`. Paths are relative to the repo; `path:line` points at the line as committed.

**Last code commit:** `51ea674` ("Check that skipping the tour moves focus to Experience"), the parent of the commit that adds this file. The branch starts at `77f8ff1` (main) and carries 18 commits before this one, all as "Portfolio build <portfolio-build@localhost>". Nothing was pushed; there is no remote.

**Files changed since 77f8ff1** (all the Tour engine's own, per the ownership map in .kiro/specs/portfolio/tasks.md): `components/tour/AgentLayer.tsx`, `components/tour/TourProvider.tsx`, `components/tour/engine.ts`, `components/tour/agent.ts` (new), `components/tour/status.ts` (new), `components/tour/timing.ts` (new), `styles/tour-engine.css`, `docs/parts/tour-engine.md`, `tests/e2e/tour-build.spec.ts`, `tour-interrupt.spec.ts`, `tour-skip.spec.ts`, `tour-intro.spec.ts`, `tour-phone.spec.ts`, `tour-reduced-motion.spec.ts` (all new), `tests/unit/tour-motion.test.ts` (new), and this file. `content/parts/tour-engine.ts` is unchanged: every word the agents show comes from `content/site.ts`. No shared file and no other part's file was touched.

## 1. How it fits together

- `TourProvider` implements `useTour()` with the API of lib/tour.ts unchanged. It loads `engine.ts` with a dynamic import once the gate is "tour" and motion is allowed (components/tour/TourProvider.tsx:137), so the engine is its own chunk outside the first load.
- Every go, skip and replay takes a new run id from TourProvider. The engine checks it after every flight and wait and unwinds with an internal STOP, so a newer call replaces an older one. Flights and waits never reject; nothing can leave an unhandled rejection.
- The engine only advances `lib/build-state.ts` and draws in `AgentLayer`. It measures section elements through the hooks and nothing else.
- `AgentLayer` (now a client component) renders the three cursors, four subagent cursors and an overlay container once, with `LogoBadge` at 28 px and 22 px. Its own attributes `data-engine` (waiting, ready, off), `data-pace` (first, seen) and `data-tour-gate` come from `components/tour/status.ts` and the tour API. CSS reads them with `:has()`.
- The DOM writes in components/tour are all inside AgentLayer (cursor transforms, bubble text, `data-on`, `data-flip`, the marquee and the boxes, components/tour/agent.ts:57-231) plus the marquee removal in engine.ts. The one write outside it is the foundation's `data-gate` on `<html>` (components/tour/TourProvider.tsx:94-95), kept as it was. A grep for `.style.`, `setAttribute`, `toggleAttribute`, `textContent =`, `append`, `remove()`, `replaceChildren`, `classList` and `innerHTML` in components/tour finds nothing else.

## 2. What was built, task by task

| Task | Built | Where |
| --- | --- | --- |
| T1 engine | The intro (brief 6.6): the portrait is placed and forms for 900 ms, line 1 then line 2 type at 34 ms a character with 380 ms after full stops and 160 ms after commas, the button and caption fade in, the legend 180 ms later, the caret blinks three more times and the intro turns final. The intro clear (6.2): the agents appear at the control, Codex drags the marquee (700 ms), Claude highlights line 2 and deletes it four characters per 12 ms, Gemini drags the button 240 px right and 90 px down at -7 degrees to 40% (700 ms), the portrait scatters (phase "clearing"), the section wipes up (450 ms); about 1.5 s. Other clears (6.3): marquee over the visible part, "Deleting it", "Tidying the images", the wipe; about 1.2 s. Builds (6.4): skeleton, layout boxes per group in view, visuals placed per visual in view, the heading typed with Claude following the caret, the copy, the dock into the "Built by" badges. Speed: a section already seen runs at 0.6 times. | components/tour/engine.ts:211 (intro clear), :253 (other clears), :301 (builds), :427 (intro); timings in components/tour/timing.ts |
| T2 provider | go, skip and replay hand the animated part to the engine; D29: `go` to the section on screen completes any build running in it, then only scrolls to the landing or the top (components/tour/TourProvider.tsx:174). While the gate is "tour" and motion is allowed, the intro's lines, button, legend and portrait stay hidden until the engine is ready; "Skip the tour" stays (styles/tour-engine.css:19-34). Under reduced motion the engine never loads and nothing is hidden. If the chunk fails, or has not arrived after 4 s (TourProvider.tsx:30), the layer says "off", nothing is hidden and transitions are instant; an engine that arrives later leaves the shown intro alone. | components/tour/TourProvider.tsx, components/tour/status.ts, styles/tour-engine.css |
| T3 cursors | Quadratic flights with the control point 0.28 times the distance off the line, cubic ease-in-out, velocity tilt `clamp(dx x 1.6, -18, 18)` per frame settling to 0 (interaction 9a, formula in tilt.ts), bubbles that flip left within 230 px of the right edge. Bubbles show only `site.brief.status`, `splittingStatus(n)` and `subagentStatus(k, title)`; everywhere else they stay empty (D37), for example Codex while it lays out and Claude while it types. | components/tour/agent.ts, components/tour/AgentLayer.tsx, styles/tour-engine.css:182-293 |
| T4 subagents | Counted once, when the copy step starts, from the groups in view then (engine.ts:360-363, D39): n = min(4, max(2, groups - 1)) with three or more, Claude alone below three. Groups are dealt round-robin; each subagent shows "Subagent k: title" from the registry, fills its groups, flies back into Claude and goes. Groups and visuals below the fold appear filled at the end. | components/tour/engine.ts, components/tour/timing.ts |
| T5 CSS | Skeletons: text in a skeleton group as pulsing blocks, images and icons hidden, links and buttons as blocks that ignore clicks until filled; a placed visual in a skeleton group is left out of every skeleton rule, so its caption, labels and values show, and a placed chart's bars sit at `scaleX(0)` until its group fills (D31, styles/tour-engine.css:36-73). Handoff: a filled group blurs and fades in over 500 ms (interaction 5). Masks (interaction 15): every placed visual scans in top to bottom over 750 ms (D30, :98-107), the heading wipes in left to right as it is typed (:108-115), the leaving section wipes up with a 4 px blur over 450 ms (:116-130). The animations run only in a section's build phases, because a final section patched into its clear marks every group filled and every visual placed. The caret, the intro's fade-ins, line 2's highlight and the button drag are here too. | styles/tour-engine.css |
| T6 tests | Below, in section 3. | tests/e2e/tour-*.spec.ts, tests/unit/tour-motion.test.ts |
| T7 README rows | Interactions 5, 9a and 15 and the Doherty threshold, similarity, peak-end, Tesler's law and feedback, each with every file where its brief examples live (D41), all "done", with how to see each. | docs/parts/tour-engine.md |

Defaults I chose where the brief and the spec left room, each a one-line change:

- Step durations: 6.2 uses the brief's 700 ms drag and 450 ms wipe with 380 ms approaches (about 1.5 s); 6.3 uses 300 ms approaches and a 450 ms marquee (about 1.2 s). The demo's are a little longer. All values are in components/tour/timing.ts.
- The intro waits at most 4 s for the engine before it shows in full.
- Every bubble, subagents' included, uses the brief's 13 px text; the demo used 12 px on subagents.
- A section that is clearing gets `overflow: clip`, so Gemini's 240 px drag cannot widen a 360 px phone (it widened the page by 108 px before the fix).
- The marquee starts below whatever covers the top of the viewport, found by hit-testing down the section, so it does not cover the sticky header when the page is scrolled.
- The test-only driver build (`.next-e2e`) runs without the engine (TourProvider.tsx:37), so driver specs are the only writer of the build state there.

## 3. Checks, run in the worktree from 04:33 to 04:37 IST on 51ea674

| Command | Result |
| --- | --- |
| `npm run lint` | exit 0, no problems |
| `npm run typecheck` | exit 0 |
| `npm run test:unit` | 47 passed in 4 files (35 from the foundation, 12 in tests/unit/tour-motion.test.ts) |
| `npm run build` | exit 0; 6 static routes: `/`, `/_not-found`, `/icon.svg`, `/resume`, `/robots.txt`, `/sitemap.xml` |
| `npm run check:output` | passed: 121 files scanned (44 built, 77 source and docs), public file names checked, 48 distinct numbers on 2 pages all in 02-CONTENT.md, no test driver in the build |
| `npm run check:js` | passed (section 4) |
| `npm run test:e2e` | 52 tests: 50 passed, 2 skipped (the two `test.fixme` cases), in 2.9 min at 2 workers. chromium 28 of 28 (every foundation spec), tour 18 passed and 2 fixme, reduced-motion 4 of 4 |
| `npm run build:driver` then `npm run test:e2e:driver` | 1 passed (tests/e2e/build-driver.driver.spec.ts) |
| `npm run build` again, then `npm run check:output` | passed with the same counts |

The tour project's 18: tour-build 2 (checklist item 4 over the full tour, and the 0.6 pace), tour-interrupt 7 (item 5: nav mid-build, nav during the intro clear, a next button mid-build, skip mid-intro, hold to replay mid-build, "How it was built" building About then scrolling to #how-built, and D29), tour-skip 4 (skip then a held replay, replay with the tour on, the short-tap toast, the tour by keyboard with focus on each new section), tour-intro 4 (the engine chunk outside the first load and fetched only after the choice, the intro hidden while the chunk is held back, nothing hidden when the chunk never arrives, the button disabled until shown and the caret stopping), tour-phone 1 (360 px: no sideways scroll at any frame, bubbles flipped). Reduced motion adds 3 in tour-reduced-motion.spec.ts: the intro in full with the engine never fetched, instant switches with final charts, instant skip and replay.

Item 4 at 1440 x 900 with the foundation's section shells (counts printed by the spec again at 04:40 IST on 51ea674): Experience had 3 groups in view when the copy started and got 2 subagents, Projects 4 and 3, Off the clock 2 and About 2 with Claude alone. The spec works n out from the groups it finds in view, so it holds when the Sections part changes the layouts.

Three faults were found while testing (two by these specs, one in screenshots) and fixed before this handover: the 108 px sideways scroll on a 360 px phone during the intro clear (a97945e), the marquee over the sticky header (585d7c3), and skip leaving Experience unfocused because the engine's shutdown changed the run id under the instant switch (2c215f2; the skip test now checks focus, 51ea674).

## 4. JavaScript (check:js, gzip level 6)

| Route | Scripts | Gzipped total | Site's own share over the 136,735 B baseline | Before this part (handover/01b) | Limit |
| --- | --- | --- | --- | --- | --- |
| `/` | 8 | 164,331 B (160.5 KiB) | 27,596 B (26.9 KiB) | 26,765 B | 150,000 B, within |
| `/resume` | 7 | 153,999 B (150.4 KiB) | 17,264 B (16.9 KiB) | 17,226 B | 150,000 B, within |

The engine is one chunk, `.next/static/chunks/1x33a-8025pr0.js` in this build: 11,118 B raw, 4,194 B gzipped. No page's HTML references it; tests/e2e/tour-intro.spec.ts finds it by a string only engine.ts holds and checks it is fetched only after the dialog choice.

## 5. README rows

All in docs/parts/tour-engine.md, Status "done": interaction 5 (styles/tour-engine.css), 9a (components/tour/agent.ts, formula in components/tour/tilt.ts), 15 (styles/tour-engine.css); Doherty threshold (TourProvider.tsx and engine.ts, tour-engine.css), law of similarity (AgentLayer.tsx, components/ui/LogoBadge.tsx, app/globals.css), peak-end rule (engine.ts; About.tsx, about/Contact.tsx and fx/ParticlePortrait.tsx), Tesler's law (TourProvider.tsx; lib/storage.ts and lib/gate.ts; interactions/gate/ViewLink.tsx), feedback (AgentLayer.tsx with engine.ts; interactions/pulse.ts; ui/Toast.tsx; recruiter-view/progress-sequence.ts). "Other README notes" there say how the tour runs, the 4 s wait, the subagent rule and the tests.

## 6. Requests and notes for the integrator

No change to a shared file is needed for this part's checks, so nothing blocks it. For the merges:

1. **Turn on the two fixme cases** once Interactions is on main: in tests/e2e/tour-interrupt.spec.ts change `test.fixme(` to `test(` at line 183 (search, D33) and line 199 (phone menu, D8 and D33). They use only the names fixed in tasks.md: the "Search my work" button and searchbox, result buttons named by entry title, the "Menu" button and menu items named by the nav labels.
2. **Effects (E3) and the bars at zero:** styles/tour-engine.css:64-68 holds a placed chart's `[data-bar]` at `scaleX(0)` from the left while its group is a skeleton, as T5 and D31 ask. If Effects' grow rule does the same, the two agree; keep either. The growth itself (800 to 900 ms when the group fills) is Effects'; in this worktree the bars appear at full width the moment the group fills.
3. **Effects' handles, as the engine drives them:** the intro portrait is placed at the start of the intro (phase "visuals"), the intro's phase is "clearing" while it clears (scatter), About's portrait and the gallery are placed by Gemini during their builds (form, start), and charts' groups fill during "copy" (grow). In the driver build there is no engine, so Effects' driver specs keep sole control of the state.
4. **Sections (S1, D39):** with the current shells an empty heading has no height, so the groups move down by about a line once the heading is typed and the dashed boxes drawn before it end up a line off (seen in screenshots at 1440 x 900 and 360 x 740). Reserving the heading heights, as S1 asks, removes this; the subagent count is already taken after the heading, as D39 says.
5. **Interactions (D5, D38):** `go(section, { land })` resolves true after the build and the scroll to the landing, so the search ring can be drawn when it resolves; it resolves false when a later call replaced it.
6. **README:** copy the rows from docs/parts/tour-engine.md into the README tables.

## 7. Not checked, and known limits

- Not run: Lighthouse (round 4); the two fixme cases; Effects' real portrait, gallery and chart growth inside a build (stubs here); the Sections part's final layouts; browsers other than Playwright's Chromium.
- The T2 hide rule and the 0.6 pace in CSS use `:has()`. In a browser without it the intro would show in full until typing starts, and CSS durations would stay at the first-visit pace.
- A parked cursor stays where it is if the visitor scrolls during a build; the boxes and the marquee follow the page, and each flight measures its target again. A window resized mid-build keeps boxes where they were drawn.
- In a long section the "Built by" strip can be below the fold, so the agents fly off the bottom edge to dock and fade, as the demo does.
- Line 2's violet highlight fills the line's whole box, because the line element is block-level in the Intro markup.
- The scan, wipe and handoff masks were checked by eye in screenshots only; no pixel test.

What I skipped or did not check: the items above; there is no other known risk.
