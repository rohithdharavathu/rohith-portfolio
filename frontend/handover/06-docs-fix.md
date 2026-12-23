# Handover 06: the docs fix from final check run 1

Written Tue 22 Dec 2026, about 13:55 IST, on `main` in this repo. Paths are relative to the repo; `path:line` points at the line as committed.

**Base:** `dc84e0c` (`dc84e0c081d8fe82987858819c421b2b2050b4f2`), the redesign merge handover. At 13:40 IST main was there and the tree was clean. **The finding:** final check run 1, part 3, issue 1 (../rohith-portfolio-review/final/02-final-check-run-1.md:204-223). README.md:99, the recognition over recall row, named three files; the Effects part's bullet for that law, docs/parts/effects.md:41, names a fourth, styles/effects.css. D41 (.kiro/specs/portfolio/decisions.md:47) asks a law whose examples span parts to list every file where they live, in tasks.md and README.md. **Last commit before this file:** `b7d5362` (`b7d53625ea6a11913dd287a4b6a17fe569684442`), the parent of the commit that adds this file (D32). The two commits below, and the one that adds this file, carry "Portfolio build <portfolio-build@localhost>" as author and committer. Only .md files changed, and nothing was pushed or fetched.

## 1. The commits

| Commit | What it does | Files |
| --- | --- | --- |
| `a590357` (`a590357fdccfd9aaa282e351b13b9086591d22ea`) | "Name styles/effects.css, which rings the picture in front, in the recognition over recall rows" (section 2) | README.md, docs/parts/interactions.md, .kiro/specs/portfolio/tasks.md: 3 insertions, 3 deletions |
| `b7d5362` (`b7d53625ea6a11913dd287a4b6a17fe569684442`) | "Name components/tour/engine.ts in the Doherty threshold and Feedback rows of the tasks law table": the two tasks.md rows the comparison found short (section 3) | .kiro/specs/portfolio/tasks.md: 2 insertions, 2 deletions |
| The commit that adds this file | This handover | handover/06-docs-fix.md |

## 2. Each edited line, before and after

The three recognition over recall rows take the same words, `; styles/effects.css (the ring that marks the picture in front)`, after the components/fx/SpiralGallery.tsx entry and its bracket, separated from it as the cell's other entries are. The bracket says what the file holds for this law. styles/effects.css:183-186 gives the thumbnail of the picture in front, `.gallery__thumb[aria-current]`, full opacity, and :187-195 draws the ring on its `::after`: a 3 px border in the accent colour, `var(--color-claude)`, inside the thumbnail's edge. The words appear once in each row, and each row keeps its cells: 5 pipes in README.md:99, 6 in docs/parts/interactions.md:28 and 4 in tasks.md:155. tasks.md:149 and :163 keep their 4.

Under each heading, the first block is the line at `dc84e0c` and the second the line at `b7d5362`. A script checked each one equal to `git show` of that commit at that line.

### README.md:99, in `a590357`

Before:

```
| Recognition over recall | Interactions | components/interactions/header/SearchButton.tsx (search suggestions); components/sections/Intro.tsx (the agent legend); components/fx/SpiralGallery.tsx (gallery captions, and the index of the seven pictures with the one in front marked) | Each result shows its section beside its title. |
```

After:

```
| Recognition over recall | Interactions | components/interactions/header/SearchButton.tsx (search suggestions); components/sections/Intro.tsx (the agent legend); components/fx/SpiralGallery.tsx (gallery captions, and the index of the seven pictures with the one in front marked); styles/effects.css (the ring that marks the picture in front) | Each result shows its section beside its title. |
```

### docs/parts/interactions.md:28, in `a590357`

Before:

```
| Recognition over recall | Search suggestions, the agent legend, gallery captions | components/interactions/header/SearchButton.tsx (search suggestions); components/sections/Intro.tsx (the agent legend); components/fx/SpiralGallery.tsx (gallery captions, and the index of the seven pictures with the one in front marked) | done | Each result shows its section beside its title. |
```

After:

```
| Recognition over recall | Search suggestions, the agent legend, gallery captions | components/interactions/header/SearchButton.tsx (search suggestions); components/sections/Intro.tsx (the agent legend); components/fx/SpiralGallery.tsx (gallery captions, and the index of the seven pictures with the one in front marked); styles/effects.css (the ring that marks the picture in front) | done | Each result shows its section beside its title. |
```

### .kiro/specs/portfolio/tasks.md:155, in `a590357`

Before:

```
| Recognition over recall | Interactions | components/interactions/header/SearchButton.tsx (search suggestions); components/sections/Intro.tsx (the agent legend); components/fx/SpiralGallery.tsx (gallery captions, the index with the picture in front marked, D54) |
```

After:

```
| Recognition over recall | Interactions | components/interactions/header/SearchButton.tsx (search suggestions); components/sections/Intro.tsx (the agent legend); components/fx/SpiralGallery.tsx (gallery captions, the index with the picture in front marked, D54); styles/effects.css (the ring that marks the picture in front) |
```

### .kiro/specs/portfolio/tasks.md:149, in `b7d5362`

Before:

```
| Doherty threshold | Tour engine | components/tour/TourProvider.tsx (every input answers within 100 ms); styles/tour-engine.css (skeletons appear immediately) |
```

After:

```
| Doherty threshold | Tour engine | components/tour/TourProvider.tsx and components/tour/engine.ts (every input answers within 100 ms); styles/tour-engine.css (skeletons appear immediately) |
```

### .kiro/specs/portfolio/tasks.md:163, in `b7d5362`

Before:

```
| Feedback | Tour engine | components/tour/AgentLayer.tsx (status bubbles); components/interactions/pulse.ts (pulses); components/ui/Toast.tsx (toasts); components/recruiter-view/progress-sequence.ts (progress states) |
```

After:

```
| Feedback | Tour engine | components/tour/AgentLayer.tsx (status bubbles, written by components/tour/engine.ts); components/interactions/pulse.ts (pulses); components/ui/Toast.tsx (toasts); components/recruiter-view/progress-sequence.ts (progress states) |
```

## 3. The comparison

**How it reads.** `.logs/r6/rows-vs-parts.mjs` (129 lines, git-ignored, written for this item) shares no code with the final check's tools and runs none of them. It takes the table under "Where each interaction and law lives" in README.md: 17 interaction rows (interactions 9 and 12 are split into 9a, 9b, 12a and 12b) and 20 law rows. For each row it builds the union of the files named by:

- every table row in docs/parts/*.md with the same interaction number or law name, from its File or Files cell;
- every "- <Law>: ..." bullet in docs/parts/*.md for a law of the brief's section 9 (.kiro/steering/01-PRODUCT-BRIEF.md). These bullets are docs/parts/effects.md:39-44, the Effects part's files for six laws that other parts own.

A short path such as `header/ResumeMenu.tsx` is resolved against the folders of the full paths in the same cell, and counts only when that file exists. A row passes when it names every file of its union. Files a row names beyond its union are listed, not failed. With `--tasks` the script reads the law table of .kiro/specs/portfolio/tasks.md (:144-163) the same way, because D41 binds tasks.md too. A separate read confirmed the inputs: every line of docs/parts/*.md that names one of the 20 laws is a table row (20 lines) or a bullet (6 lines) that the script reads, and none is skipped.

**What it found.** The output of `node .logs/r6/rows-vs-parts.mjs <out.json> --tasks` at `dc84e0c`, before any edit:

```
laws in brief section 9: 20; parts read: effects.md, interactions.md, recruiter-view.md, sections.md, tour-engine.md; keys in the parts: 37
README rows: 37 rows; 36 hold the whole union; 1 lack a file
  LACKS README.md:99 Recognition over recall: [styles/effects.css] named at docs/parts/effects.md:41, docs/parts/interactions.md:28
tasks.md law rows: 20 rows; 17 hold the whole union; 3 lack a file
  LACKS .kiro/specs/portfolio/tasks.md:149 Doherty threshold: [components/tour/engine.ts] named at docs/parts/tour-engine.md:17
  LACKS .kiro/specs/portfolio/tasks.md:155 Recognition over recall: [styles/effects.css] named at docs/parts/effects.md:41, docs/parts/interactions.md:28
  LACKS .kiro/specs/portfolio/tasks.md:163 Feedback: [components/tour/engine.ts] named at docs/parts/tour-engine.md:21
part keys with no README row: none
short paths that name no file: none
```

"named at" lists every part line read for that row. For recognition over recall, docs/parts/effects.md:41 was the one that named styles/effects.css at `dc84e0c`.

The same command at `b7d5362`:

```
laws in brief section 9: 20; parts read: effects.md, interactions.md, recruiter-view.md, sections.md, tour-engine.md; keys in the parts: 37
README rows: 37 rows; 37 hold the whole union; 0 lack a file
tasks.md law rows: 20 rows; 20 hold the whole union; 0 lack a file
part keys with no README row: none
short paths that name no file: none
```

| Table | Rows | Hold the whole union at `dc84e0c` | At `b7d5362` |
| --- | --- | --- | --- |
| README.md, interaction and law rows | 37 | 36; README.md:99 lacked styles/effects.css | 37 |
| tasks.md law rows | 20 | 17; :149 and :163 lacked components/tour/engine.ts, :155 lacked styles/effects.css | 20 |

No row names a file beyond its union, every part key has a README row, and every short path names a file. The unions hold 1 to 8 files. Six laws draw on two parts (Fitts's law, Jakob's law, visual hierarchy, recognition over recall, the peak-end rule and Postel's law), and those six are the bullets' laws.

**The four rows left as written at round 3** (handover/05-redesign-merge.md:38) each hold their union, so they stay as they are:

| Row | Line | Union, from | How it differs from its part's row |
| --- | --- | --- | --- |
| Interaction 6, button to progress | README.md:73 | 2 files, docs/parts/recruiter-view.md:9 | The note points to "Replacing images and adding the PDF" where the part names public/assets/resume.pdf, which does not exist yet |
| Interaction 7, origin-aware menu | README.md:74 | 3 files, docs/parts/interactions.md:13 | Full paths for ResumeMenu.tsx and PhoneMenu.tsx, which the part writes as header/ResumeMenu.tsx and header/PhoneMenu.tsx |
| Von Restorff effect | README.md:100 | 3 files, docs/parts/interactions.md:29 | The README has a note; the part's row has none |
| Serial position effect | README.md:103 | 2 files, docs/parts/interactions.md:31 | The same |

**The two tasks.md rows beyond the README.** README.md:93 (Doherty threshold) and :107 (Feedback) already name components/tour/engine.ts, as docs/parts/tour-engine.md:17 and :21 do, so the README comparison passed them. Only the `--tasks` run found that tasks.md:149 and :163 did not; their text dates from `7ad06ab` in round 2 (git blame at `dc84e0c`). D41 binds tasks.md, and tasks.md is one of the files this item may change, so `b7d5362` adds the file in the words README.md:93 and :107 use, and each row keeps its own brackets. This goes beyond the brief's README comparison. It is a separate commit, so it can be reverted alone.

**How the bullet was missed.** The merge's check (`.logs/r5/readme-vs-parts.mjs`, git-ignored; handover/05-redesign-merge.md:38) compared each README row with the row of the part that owns it, and nothing else. It never read another part's rows or the bullets at docs/parts/effects.md:39-44, so it found 33 of 37 rows equal and missed the fourth file. This item's script reads the rows and bullets of every part, as the final check's rows-match-parts does: "Each README row names every file that any `docs/parts/` row or law bullet names for it, taken together" (the runbook's words, as the run-1 record quotes them).

## 4. The checks

Each ran as its own command, one at a time, on `b7d5362`, logging to .logs/r6/ (git-ignored). None of them builds: `.next/BUILD_ID` read `ZXL7tTS_oVXOj7kcEKqrW`, last written at 12:01:41 IST, before and after them.

| Command | Exit | IST | Output |
| --- | --- | --- | --- |
| `npm run lint` | 0 | 13:49:37 to 13:49:39 | npm's two header lines (`> rohith-portfolio@0.1.0 lint`, `> eslint`) and nothing else: no problem |
| `npm run typecheck` | 0 | 13:49:39 to 13:49:41 | The header (`> tsc --noEmit`) and nothing else: no error |
| `npm run test:unit` | 0 | 13:49:41 to 13:49:42 | "Test Files 8 passed (8)", "Tests 113 passed (113)": scan 19, effects-spiral 20, tour-motion 12, effects-particles 19, search-match 23, storage 5, recruiter-progress 3, content 12. Vite also printed its configLoader warning about vitest.config.ts, as earlier unit runs did |
| `npm run check:output` | 0 | 13:49:42 | "check:output passed on .next: 136 files scanned for banned topics (47 built, 89 source and docs), 2 binary .body file(s) skipped, public file names checked, 48 distinct numbers on 2 pages all found in 02-CONTENT.md, no test driver in the build." |

These are the counts run B gave on `6df546c` (handover/05-redesign-merge.md, section 3), and check:output read the build run B made.

`git diff --stat dc84e0c`, after the checks and before this file:

```
 .kiro/specs/portfolio/tasks.md | 6 +++---
 README.md                      | 2 +-
 docs/parts/interactions.md     | 2 +-
 3 files changed, 5 insertions(+), 5 deletions(-)
```

The commit that adds this file adds only handover/06-docs-fix.md.

`node .logs/r3i-probe/readme-tables.mjs` (git-ignored) on `b7d5362`: 17 interaction rows and 20 law rows, 0 with a wrong cell count, 55 files named, none missing on disk.

## 5. The preview

- Left running throughout: npm as pid 72036, and node pid 72096, the only listener on 127.0.0.1:4100. Nothing stopped or restarted them, and nothing rebuilt .next.
- It serves the build made at 12:01 IST from `6df546c` (handover/05-redesign-merge.md, section 4). Nothing in app/, components/, lib/, content/, public/ or next.config.ts names README.md, docs/parts or tasks.md (git grep), so the built site does not depend on the edited files.
- At 13:51:35 IST: `/` answered 200, `/resume` 200, and `/?view=resume` 307 to `/resume?view=resume`, as at 12:07 IST. Its log is rp-preview-4100.log in the system temp folder.

## 6. Left alone

- README.md:39, the dated line.
- docs/parts/effects.md and docs/parts/tour-engine.md, whose lines (effects.md:41, tour-engine.md:17 and :21) the fixes follow.
- The four round-3 rows (section 3).
- design.md, requirements.md and decisions.md under .kiro/specs/portfolio/. No decision was added: D41 already asks for every file of a law that spans parts, and these commits apply it. The "D1 to D54" lines stay.
- All code, styles, tests, package.json and package-lock.json; the branches and their worktrees; the earlier handovers.
- The final check's tools and the review folder. The run-1 record was only read; its sha256 is still `327570ca26195c820afbb5dc9917b74efa43e9bf3cb0394e0e7edde72139ecdc`.

## 7. What I could not check

- No `npm run build`, `npm test`, check:js, e2e, build:driver or driver run, so the preview keeps its build. The final check's run 2 runs the whole runbook on the new head.
- The final check's own S5 tool, ../rohith-portfolio-review/final/tools/static/s5-readme.mjs, was not run. It reads a clone named by FINAL_CLONE and writes its results into the review folder, which this item leaves alone. My script follows its reading of rows and law bullets, but it is not that tool.
