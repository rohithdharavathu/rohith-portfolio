# Handover 05: the Off the clock and intro redesign, merged into main

Written Tue 22 Dec 2026, about 12:10 IST, on `main` in this repo. Paths are relative to the repo; `path:line` points at the line as committed.

**Base:** `3b823fe` (the site fixes). **Merged:** the branch `off-the-clock-layout` at `772fa1f`, with its handover, handover/04-off-the-clock-layout.md (197 lines, sha256 `2d123d2114b11537404e531cd7396671a8221f93b2a8903fcd03f667a184669e`, read in full first). At 11:46 IST both heads were where the item said, and the repo and the branch's worktree were clean. **Last code commit:** `6df546c` (`6df546c58f08ea2b68e346fd14448e5b2837c67f`), the parent of the commit that adds this file (D32). All 26 commits since `3b823fe`, the branch's 17 included, carry "Portfolio build <portfolio-build@localhost>" as author and committer. Nothing was pushed or fetched, and `package.json` and `package-lock.json` are unchanged.

## 1. The merge and each commit after it

| Commit | What it does | Files |
| --- | --- | --- |
| `b715168` | `git merge --no-ff --no-edit off-the-clock-layout`, parents `3b823fe` and `772fa1f`, no conflict. Its tree, `c9ab3979…`, is the branch tip's, since the branch had already merged `3b823fe` (at `d833668`) | The redesign's 14 files (its handover's section 3, plus that handover) |
| `30d545b` | D54 added and D53's last sentence changed | .kiro/specs/portfolio/decisions.md |
| `e2833ff` | The gallery's index listed in the registry, after the gallery | lib/sections.ts |
| `8db11c7` | The index, its registry order and the wider sections in the design | .kiro/specs/portfolio/design.md |
| `e1b4a11` | The redesign's files in the task rows and the two tables | .kiro/specs/portfolio/tasks.md |
| `b2166d8` | The README's gallery and portrait rows | README.md |
| `47520c2` | The same three law rows in the Interactions part's rows (section 2) | docs/parts/interactions.md |
| `f435ceb` | "D1 to D53" brought up to D54 (section 2) | design.md, tasks.md, requirements.md under .kiro/specs/portfolio/ |
| `6df546c` | The README's dated check results, from run A (section 3) | README.md |

lib/sections.ts is the only code file changed after the merge; the rest are docs.

## 2. The redesign handover's section 8, point by point

| Point | Commit | Where, and how it was checked |
| --- | --- | --- |
| D54, the row as written | `30d545b` | decisions.md:60. A script copied it from handover/04-off-the-clock-layout.md:146 and checked it equal byte for byte; both lines hash to `3ac0e5230d6afdba…`. Its 4 cells hold 5 pipes, as every row does |
| D53's last sentence | `30d545b` | decisions.md:59 now ends "The spiral gallery's tiles are judged too: under 600 px a side tile partly covered by the tile in front of it takes no pointer events, so it is not judged (D54)." The old sentence is gone |
| `gallery-index` in lib/sections.ts | `e2833ff` | lib/sections.ts:132-136, `{ id: 'gallery-index', kind: 'gallery', handles: ['scan'], group: 'gallery' }`, after `gallery-spiral`, with a one-line comment that the gallery stays first. `'gallery'` and `'scan'` are members of VisualKind and VisualHandle (lib/sections.ts:14, :28), and typecheck passes. `visualForGroup('off-the-clock', 'gallery')` still returns `gallery-spiral`, which components/fx/GallerySlot.tsx:16 takes as the gallery. tests/e2e/contract.spec.ts:19-21 now also asks for one `[data-visual="gallery-index"][data-img="gallery"]` and passes, and the unique-id test in tests/unit/content.test.ts passes. The handle note at lib/sections.ts:24-26 now names the index beside the thumbnails. The tour engine finds the visuals on the page (components/tour/engine.ts:307), so the entry changes no build |
| design.md | `8db11c7` | :40 "with the lightbox and the index of thumbnails"; :90 Off the clock's visuals "gallery-spiral, gallery-index (in that order, D54)"; :144 "(the intro and Off the clock may be 1760 px wide, styles/sections.css, D54)" after "the 1280 px content width" |
| tasks.md | `e1b4a11` | :131 (9b), :135 (12b, after the cell's own brackets), :137 (14), :144 (aesthetic-usability), :146 (Fitts's law), :155 (recognition over recall), :161 (Postel's law), :205 (E1), :206 (E2), each with the words section 8 gives |
| README rows 9b, 12b, 14 and the aesthetic-usability effect | `b2166d8` | README.md:77, :81 and :88 copied by a script from docs/parts/effects.md:9, :10 and :17: Files from the part's File cell, "How to see it" from its Notes, each checked equal after. :83 (14) was already equal |
| README Fitts's law, recognition over recall, Postel's law | `b2166d8` | README.md:90 (the index's thumbnails in the files; "The gallery's tiles are judged too; a side tile the front one covers takes no taps (decision D54)." at the end of the note), :99 and :105, with section 8's words |
| README's dated paragraph | `6df546c` | README.md:39 (section 8 said :40), with run A's counts, not the branch's |
| The table of the brief's numbers "the run record should list" | Not applied | It is for the final check's run record, which lives in the review folder this item leaves alone. D54 (decisions.md:60) states the same six deviations |

Two more doc commits, beyond section 8:
- `47520c2`: docs/parts/interactions.md:25, :28 and :32 take the same words as the README's Fitts's law, recognition over recall and Postel's law rows, because README.md says each of its rows comes from the owning part's docs/parts row. A script compared all 37 README rows with their parts' rows afterwards: 33 are equal. The 4 that differ were written that way at round 3 and are left as they are: interaction 6 (the README points to the PDF section instead of the PDF's path, which does not exist yet), interaction 7 (full paths for the two menus), and the Von Restorff and serial position effects (the part rows have no note; the README has one each).
- `f435ceb`: design.md:3, tasks.md:3 and requirements.md:3 read "D1 to D54".

## 3. The chain

Each npm script ran as its own command, one at a time, with nothing else running on the Mac and the preview stopped. It ran twice: run A on `f435ceb`, everything but the dated paragraph, which takes run A's counts; run B, the final run, on `6df546c`, after the last change. The two gave the same results.

| Run | Commit | From | To |
| --- | --- | --- | --- |
| A | `f435ceb` | 11:55:11 | 12:00:35 |
| B (final) | `6df546c` | 12:01:21 | 12:06:30 |

| Command | Result in run B |
| --- | --- |
| `npm run lint` | 0 problems |
| `npm run typecheck` | 0 errors |
| `npm test` | exit 0, 12:01:37 to 12:05:54: unit 113 passed in 8 files (content 12, scan 19, storage 5, recruiter-progress 3, tour-motion 12, effects-particles 19, effects-spiral 20, search-match 23); build, 8 static routes (`/`, `/_not-found`, `/icon.svg`, `/opengraph-image`, `/resume`, `/resume/opengraph-image`, `/robots.txt`, `/sitemap.xml`); check:output passed, 136 files (47 built, 89 source and docs), 2 binary .body files skipped, 48 distinct numbers on 2 pages all in 02-CONTENT.md, no test driver; check:js passed (below); test:e2e 178 passed, 0 failed, 0 skipped, in 4.2 min at 2 workers: 140 chromium, 20 tour, 18 reduced-motion |
| `npm run build:driver` | passed |
| `npm run test:e2e:driver` | 14 passed |

The hit-area spec printed, in both runs: 360 and 390 px, 84 controls in 10 views, 79 pass, 0 fail, 5 not judged; 768 px, 84 controls, 80 pass, 0 fail, 4 not judged; 1024 and 1440 px, 100 controls, 96 pass, 0 fail, 4 not judged. These are the branch's numbers (its handover, section 4). No test failed in either run, so nothing was run again.

**check:js** (gzip level 6, over the 136,735 B framework baseline):

| Route | Scripts | Gzipped total | Site's own share | On the branch (`b221c01`, its handover's section 5) | Limit |
| --- | --- | --- | --- | --- | --- |
| `/` | 9 | 169,845 B (165.9 KiB) | 33,110 B (32.3 KiB) | 33,096 B | 150,000 B, within |
| `/resume` | 8 | 155,048 B (151.4 KiB) | 18,313 B (17.9 KiB) | 18,313 B | 150,000 B, within |

The 14 B more on `/` come from the registry entry: lib/sections.ts is the one code file changed after the merge, and it is in that page's first load. Before the redesign, at `5479a48`, the shares were 33,034 B and 18,313 B (handover/04-site-fixes.md, section 4).

## 4. The preview

- Stopped at 11:55:31 IST with `kill 4279 4340` (exit 0, port 4100 closed), before run A's `npm test` rebuilt `.next`.
- Started again at 12:06:43 IST, after run B, from the repo with `nohup npm run start -- --port 4100`, logging to rp-preview-4100.log in the system temp folder as before. The start script binds 127.0.0.1.
- npm runs as pid 72036. The listener on 127.0.0.1:4100, the only one on that port, is node pid 72096. It serves the build run B's `npm test` made from `6df546c`; the commit that adds this file changes nothing that is built.
- Checks at about 12:07 IST: `/` answered 200, `/resume` 200, and `/?view=resume` 307 with `location: /resume?view=resume`. Next.js carries the query string to the redirect's destination; the redirect in next.config.ts is unchanged by this merge, `/resume?view=resume` answers 200, and tests/e2e/recruiter-redirect.spec.ts:20-23 accepts `/resume` with or without a query.

## 5. Left alone

- The redesign's own files, the branches and their worktrees, the final check's tools and the review folder. `off-the-clock-layout` still points at `772fa1f` and `effects` at `f74ab80`.
- The 4 README rows that differ from their parts' rows since round 3 (section 2).
- The redesign handover's section 9 notes: under 600 px a section's right edge sits 2 to 3 px inside the header's; at 320 px a front-facing tile can reach about 10 px past the stage at the end of a glide; review 04's S2 and S3 and the note at b6-interactions.mjs:354 belong to the final check's tools; tests/e2e/effects-portrait.spec.ts:25-27 still checks "at most 5,200" at 1280 × 720.
- README.md:39 gives run A's times (11:55 to 12:00 IST); run B, on the commit that holds that line, gave the same counts.
- handover/04-site-fixes.md still says the gallery's tiles were left out of the hit-area spec. It is the record of that round, left as written; D53 and D54 say what holds now.

## 6. How the work ran

- My progress report of about 12:00 IST named the dated-paragraph commit `4dbd2ab` before that commit existed; it is `6df546c`. I sent a correction at about 12:01.
- No host rule refused a command, and no call was declined.

## 7. What I could not check

- The merged site by eye: no screenshots were taken in this item. The redesign's own shots are in ../rohith-portfolio-review/design/04-off-the-clock/.
- Lighthouse, browsers other than Chromium, real touch and screen readers.
