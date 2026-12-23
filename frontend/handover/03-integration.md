# Handover 03: the round-3 integration

Written Tue 22 Dec 2026, about 06:40 IST, on `main` in this repo. The five part branches are merged into main, the round-3 notes are applied, and every check passes on the merged site. Paths are relative to the repo; `path:line` points at the line as committed.

**Last code commit:** `1b37aa3` (`1b37aa399b84d85ef8a1f7b5fcf0fa195f5d5846`, "Refresh the README's dated check results after the round-3 merges"), the parent of the commit that adds this file (D32). Main moved from `b7d3c70` through 25 first-parent commits to it: five merges and 20 commits of fixes and notes. Every one of the 116 commits up to `1b37aa3` carries "Portfolio build <portfolio-build@localhost>" as author and committer (`git log --format='%an <%ae>'` and `'%cn <%ce>'` print only that line, 116 times each). Nothing was pushed or fetched, `package.json` and `package-lock.json` are unchanged since `b7d3c70`, and no dependency was added.

## 1. The five merges

Each was `git merge --no-ff --no-edit <branch>`, in the order of D34. None had a conflict.

| # | Branch | Head merged | Merge commit | Fixes applied before its chain |
| --- | --- | --- | --- | --- |
| 1 | recruiter-view | `11e34ff` | `3f435e8` | none |
| 2 | sections | `d386c1f` | `d3c9648` | none |
| 3 | tour-engine | `20edece` | `63982a1` | `91fac31` (ruling 2f); `2e24208` (a spec fix the review did not foresee, section 2) |
| 4 | effects | `653ab5d` | `060e89e` | `9877897` (M1); `80f75ea` (ruling 2g) |
| 5 | interactions | `46cc6a3` | `997e5ab` | `6f57d5f` (2e); `5115eb4` (N7); `9e19e18` (a spec fix the review did not foresee, section 2) |

The tree after merge 1 is `26888cf3…`, the recruiter-view tip's tree, as the review found. The five branches still point at the heads above; nothing was committed, checked out or reset in their worktrees.

### The chain after each merge

Every npm script ran as its own command, one browser workload at a time, on ports 3100 and 3200. Lint and typecheck gave 0 problems and 0 errors at every merge, and every build gave 8 static routes.

| After | Unit | check:output (files: built, source and docs; binary bodies skipped) | check:js, site's own share on `/` and `/resume` | test:e2e | Driver specs |
| --- | --- | --- | --- | --- | --- |
| Merge 1 | 39 | 123 (46, 77), 2 | 27,422 B and 17,981 B | 62 passed (59 chromium, 3 reduced-motion) | 1 passed |
| Merge 2 | 39 | 124 (46, 78), 2 | 28,321 B and 17,981 B | 78 passed (72, 6) | 6 passed |
| Merge 3, first run | 51 | 127 (46, 81), 2 | 29,168 B and 18,019 B | 99 passed, 2 skipped (the two fixme cases) | 5 passed, 1 failed |
| Merge 3, after `2e24208` | 51 | 127 (46, 81), 2 | 29,168 B and 18,019 B | 99 passed, 2 skipped (72 chromium, 9 reduced-motion, 18 tour) | 6 passed |
| Merge 4 | 82 | 132 (47, 85), 2 | 28,671 B and 18,018 B | 115 passed, 2 skipped (85, 12, 18) | 14 passed |
| Merge 5, first run | 105 | 136 (47, 89), 2 | 33,052 B and 18,329 B | 162 passed, 1 failed | not reached |
| Merge 5, after `9e19e18` | 105 | 136 (47, 89), 2 | 33,052 B and 18,329 B | 163 passed, 0 skipped (126, 17, 20) | 14 passed |

## 2. Step 3: the fixes inside the merges

| Point | Disposition | Commit | What changed, where |
| --- | --- | --- | --- |
| Ruling 2f, merge 3 (review S1) | Applied | `91fac31` | The Sections drag rules are gone from styles/sections.css (the fixed wrapper transition and the repeated away state, with their comment); `.intro { overflow-x: clip }` stays (styles/sections.css:44). The drag is only styles/tour-engine.css:152. Text made true again: components/sections/Intro.tsx:6-8, docs/parts/sections.md:19 and the calls row at .kiro/specs/portfolio/tasks.md:103. The same claim sat in components/ui/MagneticButton.tsx:5-8, so that comment changed too |
| 2f: reduced motion and skip | Checked | (no change) | tour-reduced-motion.spec.ts and tour-skip.spec.ts pass at merges 3 to 5. A probe on the merge-3 build read the button wrapper's computed style each frame at 1440 × 900: in a motion run, `data-away` came with "transform, opacity 0.7s, 0.7s", reached `matrix(0.992546, -0.121869, 0.121869, 0.992546, 240, 90)` at opacity 0.4 by 732 ms, and went back to `none` with "all 0s" when the attribute went. After "Skip the tour", and under reduced motion, `data-away` never appeared. No console message in any run |
| Merge 3, unforeseen: the intro reserve driver spec | Fixed | `2e24208` | tests/e2e/sections-reserve.driver.spec.ts failed at 360 px: the intro's button row and legend "moved" 8 px. styles/tour-engine.css:135 holds them 8 px lower while hidden, so they rise as they fade in, as the demo's `.cta` does (`opacity:0; transform:translateY(8px)`). The spec read painted boxes; it now reads layout boxes, offsets without transforms (tests/e2e/sections-reserve.driver.spec.ts:33-58). With both height reserves turned off in a throwaway edit, all 5 reserve tests still failed (an empty heading lifted the next group by 35 px); the edit was undone and the file's sha256 checked |
| M1, merge 4 | Applied | `9877897` | tests/e2e/tour-interrupt.spec.ts:74 counts `[data-intro-line][data-highlight], [data-intro-button][data-away]` |
| Ruling 2g, merge 4 (review S2) | Applied | `80f75ea` | styles/tour-engine.css lost its bars-at-zero rule for placed charts; Effects' rule at styles/effects.css:297-304 is unchanged, with its selector weight. "Bars at zero" left D31, T5 (tasks.md:199) and docs/parts/tour-engine.md:9, and E3 (tasks.md:207) now says a placed chart's bars are included and the rule is in styles/effects.css. design.md:75 gave the bars to D31 too, so it changed with them |
| 2e, merge 5 | Applied | `6f57d5f` | tests/e2e/tour-interrupt.spec.ts:186 and :202 are `test(`; the wording at :5-6 and tasks.md:173 no longer calls them fixme. docs/parts/tour-engine.md:29 said they "wait as test.fixme", so it changed too |
| N7, merge 5 | Applied | `5115eb4` | tests/e2e/tour-interrupt.spec.ts:70-71 count `[data-section][data-phase]:not([data-phase="final"])` and `[data-section] [data-state]` |
| Merge 5, unforeseen: the held replay after skip | Fixed | `9e19e18` | tour-skip.spec.ts's first test failed 3 of 3 alone: the intro never came back. A probe logged the focus from the moment Off the clock showed after the instant nav: the test focused "Hold to replay" at 4 ms, and at 19 ms the tour moved focus to the section, as it does after every transition; the real HoldButton lets go on blur, so the hold ended early. The spec now waits for the section's focus before holding (tests/e2e/tour-skip.spec.ts:77-79); tour-skip passed 12 of 12 with `--repeat-each=3`. The site is unchanged |

## 3. Step 4: the notes

| Point | Disposition | Commit | Where |
| --- | --- | --- | --- |
| 4a. D47 in tasks.md:3 and README.md:34; the D ranges | Applied | `400938e` | tasks.md:3 (also says the parts were merged in round 3), design.md:3 and requirements.md:3 read "D1 to D52"; README.md:34 gives D47's two exceptions |
| 4a. README.md:39's dated results | Applied | `1b37aa3` | The run from 06:28 to 06:34 IST on `a1447df`, whose build inputs are those of `1b37aa3`; the final chain in section 4 gave the same counts and bytes |
| 4b. The parts' rows in the README tables | Applied | `e12b4c9` | README.md:62-109: 17 interaction rows and 20 law rows, each with the Files column of its part's docs/parts row and that row's notes as "How to see it". All 16 rows the final check's dry run (F4) found short now name every file; the 54 files named all exist. Fitts's law also names styles/effects.css for the gallery arrows, from docs/parts/effects.md. Interaction 6's note points to the PDF section instead of naming the PDF path, which does not exist until a PDF is supplied (D12) |
| 4b. Sections 3.1 in tasks.md | Applied | `e12b4c9` | tasks.md:150, :152 and :153 (proximity, common region, visual hierarchy) |
| 4c. Recruiter view 4.1 to 4.3 | Applied | `d223173` | README.md:55 (the Open Graph image), README.md:59 (the font bullet), README.md:115 (the `app/` row) |
| 4c. Recruiter view 4.5 | Applied | `9e86086` | design.md:29, the image routes row (the same change as 4e) |
| 4c. Recruiter view 4.7 | Nothing to apply | | No file change was asked |
| 4c. D entry for ruling 2c, with N3's five files | Applied | `2edd2d6` | D48, decisions.md:54. A scan of all 172 tracked files with the banned-topic rules (TTF bytes read as Latin-1 and UTF-16) matched exactly those five: the two steering files, scripts/banned-patterns.mjs, tests/unit/scan.test.ts and OFL.txt. The licence text is in no build folder |
| 4d. Interactions 5.2 | Applied | `cc1b811` | closeSearch and closeMenu are gone from content/site.ts, values and SelfWrittenText members; nothing outside the handovers names them |
| 4d. Interactions 5.4 | Applied | `4b9577f` | tasks.md:39-43, under "Markup other parts' tests rely on": skip goes on to Experience and makes later transitions instant (D24), a settled section has `data-phase="final"`, focus moves to the new section a frame after it shows |
| 4e. design.md | Applied | `9e86086` | Sections 3.2 at design.md:71 (the D39 hooks); Effects 4.3 at design.md:122-123 (form at the start of an intro build with the portrait placed, scatter on `clearing` or `exit`); Recruiter view 4.5 at design.md:29 |
| 4f. N5 | Applied | `67f14a4` | tasks.md:91 lists `tests/e2e/interactions-*.ts` (the specs and interactions-helpers.ts) |
| 4g. S8, the Lighthouse recipe | Applied | `a1447df` | tasks.md:233-259: build in the foreground, the server in the background on port 3500, a wait of up to 60 s for a 200, five Lighthouse runs per route written to `../lighthouse-reports/`, then the server stopped by its port. Checked with `bash -n` and `zsh -n` only; not run |
| 4h. D entries for 2f, 2g and M1 | Applied | `6e12ed1` | D49 (2f), D50 (2g; D31 now says "Amended by D50") and D51 (M1, with N7's scoping), decisions.md:55-57 |
| Added: F1, the gallery's role description | Applied | `5c90415` | `aria-roledescription` reads `strings.carousel` ("Carousel") from content/parts/effects.ts:8 (components/fx/SpiralGallery.tsx:301). tests/unit/content.test.ts covers it through its glob over content/parts/: with the value set back to lower case in a throwaway edit, its sentence-case test failed on `effects.ts:carousel`; the edit was undone |
| Added: F6, where "Skip the tour" lives | Recorded | `f9b2d98` | D52, decisions.md:58, the ruling as given: it stays on the intro only, visible at every width; no code change |
| Sections 3.4, the shared resize() helper | Parked | | As planned |
| Effects 4.2, About's portrait handles | Parked | | As planned |
| 2h (review N4), 2j, Tour engine 6.3 to 6.5, Effects section 5 | Nothing to apply | | 2j is in the code: components/interactions/header/SearchButton.tsx:91-96 rings the target only when `go()` resolves true |

Nothing was dropped.

## 4. The full chain on the last code commit

Run from 06:34:29 to 06:39:26 IST on `1b37aa3`, each npm script alone:

| Command | Result |
| --- | --- |
| `npm run lint` | 0 problems |
| `npm run typecheck` | 0 errors |
| `npm run test:unit` | 105 passed in 8 files: content 12, scan 19, storage 5, recruiter-progress 3, tour-motion 12, effects-particles 18, effects-spiral 13, search-match 23 |
| `npm run build` | 8 static routes: `/`, `/_not-found`, `/icon.svg`, `/opengraph-image`, `/resume`, `/resume/opengraph-image`, `/robots.txt`, `/sitemap.xml` |
| `npm run check:output` | passed: 136 files scanned (47 built, 89 source and docs), 2 binary .body files skipped, public file names checked, 48 distinct numbers on 2 pages all in 02-CONTENT.md, no test driver in the build |
| `npm run check:js` | passed, table below |
| `npm run test:e2e` | 163 passed, 0 skipped, 0 failed, in 3.8 min at 2 workers: 126 in chromium, 20 in tour, 17 in reduced-motion |
| `npm run build:driver` | passed |
| `npm run test:e2e:driver` | 14 passed |

**check:js**, gzip level 6, over the 136,735 B framework baseline:

| Route | Scripts | Gzipped total | Site's own share | Limit |
| --- | --- | --- | --- | --- |
| `/` | 9 | 169,769 B (165.8 KiB) | 33,034 B (32.3 KiB) | 150,000 B, within |
| `/resume` | 8 | 155,048 B (151.4 KiB) | 18,313 B (17.9 KiB) | 150,000 B, within |

Since the merge-5 chain (33,052 B and 18,329 B), `/` lost 18 B and `/resume` 16 B. The only first-load code that changed in between is content/site.ts, which lost the two unused strings; the carousel string loads with the gallery, after the dialog choice.

**No test.fixme is left in tests/e2e:**

```
$ grep -rn 'test\.fixme' tests/e2e
$ echo $?
1
```

## 5. What a visitor sees differently because of a fix

- **Ruling 2f (`91fac31`).** The intro button now comes back at once when the intro's build is completed or reset, as in the demo. Without the fix the merged site glided it back over 0.7 s, through the Sections rule. The drag away is unchanged: the tour engine's rule already won it. The return shows only when the intro clear is cut short, because a finished clear hides the intro.
- **F1 (`5c90415`).** Screen readers announce the gallery as a "Carousel"; it was "carousel". Nothing on screen changes.
- No other fix changes the site: 2g removes a rule that only repeated Effects' (styles/effects.css:244 already sets the bars' left origin), the two dropped strings were unused, and the other fixes change specs and docs.

## 6. For round 4

- Each worktree still holds its branch head. Main has the integrator's edits to these part files: styles/sections.css, components/sections/Intro.tsx, docs/parts/sections.md and tests/e2e/sections-reserve.driver.spec.ts (Sections); styles/tour-engine.css, docs/parts/tour-engine.md, tests/e2e/tour-interrupt.spec.ts and tests/e2e/tour-skip.spec.ts (Tour engine); content/parts/effects.ts and components/fx/SpiralGallery.tsx (Effects). A revived part chat first runs `git merge main` in its worktree, which fast-forwards, since each head is an ancestor of main.
- After a transition, a spec that uses the keyboard waits for focus on the new section first (tasks.md:43).

## 7. What I could not check

- What a screen reader says, the new "Carousel" included.
- Lighthouse: round 4, by the plan; the new recipe has only had a syntax check.
- The drag after ruling 2f by eye: the probe read computed styles per frame, not pixels.
- Real phones, touch input and browsers other than Chromium.
- Flakiness beyond these runs: each chain ran once per state, and only tour-skip was repeated (12 of 12).
- The five worktrees' working trees: I read only their branch heads, from this repo, and ran nothing there.
- The final-check tools in `../rohith-portfolio-review/final/`: read, not run.

## 8. How the work ran

- Kiro Crew's batch guard declined one read because it ran in the same step as a file write; the same command ran unchanged in the next step.
- The 2f commit was amended once, before any other commit sat on it: its first version (`60e176b`) was made in the same step as a comment rewrap and missed it. No other history was rewritten.
- Two probes ran outside the chain, alone on the Mac: the drag probe against `npm start` on port 3150, stopped afterwards, and a focus probe as a temporary spec that was deleted and never committed. Their scripts and logs are in the ignored `.logs/` folder.
- Ports 3100 and 3200 were free before each run, and no server is left running.
