# Handover 09: round 5, the résumé PDF and the colour portrait, merged into main

Written Wed 23 Dec 2026, about 02:40 IST, on `main` in this repo. Paths are relative to the repo; `path:line` points at the line as committed.

**Base:** `d73830c` (`d73830cbbfd07960c2e7bdc5b60ce3a5c57bafd3`), main at 01:59 IST, with a clean tree; both branches start from it. **Merged, in this order:** `resume-pdf` at `b125e29`, after reading handover/07-resume-pdf.md (430 lines, sha256 `01cbb9930befd466ce9ebc1f79234e3fcd139b9d89fbf3e34c2e96b0ac71c6bc`) and handover/08-resume-fixes.md (340 lines, sha256 `0fd0d2e5e5f8e60cb2998f8736b42838dc1ba28f7ca9bacf75b42038da03872a`) in full, and review 06's S2, S3 and N4 (../rohith-portfolio-review/06-resume-pdf-review.md, 415 lines, sha256 `3181eb954a55d241e7ef4fd0d855d55158f8ee981e9aa9cd38f0e6012f9dffac`); then `portrait-colour` at `688db0e`, after reading its record in full, ../rohith-portfolio-review/design/05-portrait/00-preview.md (411 lines, sha256 `eed7ebf23bfeae069346842cf98edd0a2a1344c761e7660b812849e97e09eab0`), with Sheldon's pick at its top: "Take colour as my final selection, and continue". **Last commit before this file:** `a6cb716` (`a6cb7161952fe62a1f9e74ea355af5c3eb59627a`), the parent of the commit that adds this file (D32). All 15 commits from `d73830c` to `a6cb716`, the branches' 11 included, carry "Portfolio build <portfolio-build@localhost>" as author and committer. Nothing was pushed or fetched, the repo has no remote, and package-lock.json is unchanged.

## 1. The merges and the commits after them

| Commit | What it does | Files |
| --- | --- | --- |
| `25a9bcb` (`25a9bcb6364c6200b66227161a8ec24319cf8c52`), "Merge branch 'resume-pdf'" | `git merge --no-ff --no-edit resume-pdf` at 02:04:18 IST, parents `d73830c` and `b125e29`, no conflict. Its tree, `906517f8…`, is the branch tip's, since main had not moved since the branch left it | 16 files, 3,143 insertions, 64 deletions: the PDF reader and the scan (scripts/pdf-text.mjs, scripts/check-built-output.mjs), the generator (scripts/resume-pdf/, six files), public/assets/resume.pdf, package.json's `resume:pdf` line, content/parts/recruiter-view.ts, three test files, and handovers 07 and 08 |
| `8559e33` (`8559e33baf9478cabe4765b57254ad0954f055e9`), "Merge branch 'portrait-colour'" | `git merge --no-ff --no-edit portrait-colour` at 02:11:25 IST stopped on one conflict, in package.json (section 2); committed at 02:11:37 IST with the message git proposes. Parents `25a9bcb` and `688db0e` | 12 files against `25a9bcb`, 436 insertions, 143 deletions: the portrait's 11 files (components/fx/particles.ts, ParticlePortrait.tsx and photo.ts, app/page.tsx, content/site.ts, scripts/crop-portrait.mjs, public/assets/portrait-colour.webp and four test files) and package.json |
| `0670f75` (`0670f753c8838f747a87f80247a7bd5ba97a7b8e`), "Add D55 and D56, and bring the specs, README and part docs up to the résumé PDF and the colour portrait" | D55 and D56, and every section 7 row of both records (section 4) | .kiro/specs/portfolio/decisions.md, design.md, requirements.md and tasks.md; README.md; docs/parts/effects.md and docs/parts/recruiter-view.md: 7 files, 36 insertions, 31 deletions |
| `a6cb716` (`a6cb7161952fe62a1f9e74ea355af5c3eb59627a`), "Wait for Ready in the header menu's Download PDF test, now that the PDF is committed" | Review 06's N4 (section 5) | tests/e2e/interactions-header.spec.ts: 2 insertions, 3 deletions |
| The commit that adds this file | This handover | handover/09-round5-merge.md |

After the second merge I checked the tree against both branches: every file the résumé branch changed, package.json aside, equals that file on `resume-pdf`, and every file the portrait branch changed equals that file on `portrait-colour` (`git diff` on each list, empty). The 27 files that differ from `d73830c` are exactly those 15, those 11 and package.json, the one file both branches touch. The two public files came in as the branches made them: resume.pdf 74,770 bytes, sha256 `462ac48d3a26c9cc4134f0a63d30f71771fb4e599a6c01232d629938978d8167` (handover 07, section 2), and portrait-colour.webp 58,634 bytes, sha256 `af6af964973a8312f0b51512a7b987fae6e72abd53d45b034e066a07bf845c9e` (00-preview.md, section 3).

## 2. The conflict

package.json, one hunk: each branch adds one script line after `"assets:paintings"` (:14), `"resume:pdf"` on one side and `"assets:portrait"` on the other. I kept both, in this order:

```
    "assets:paintings": "node scripts/crop-paintings.mjs",
    "assets:portrait": "node scripts/crop-portrait.mjs",
    "resume:pdf": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/resume-pdf/build.mjs",
```

`assets:portrait` goes first, at :15, because D56 cites "package.json:15" for that line, and it sits beside the other assets script; `resume:pdf` is at :16, a line no decision cites. The file parsed as JSON with its 16 scripts, and no conflict marker was left.

## 3. The chains

Three chains, each in a fresh clone of main at the commit named, outside the repo and the worktrees, in the system temp folder, set up as the final-check runbook's steps 2 and 3 set up theirs (../rohith-portfolio-review/final/01-final-check-tools.md:61-62): `git clone --no-hardlinks --branch main`, the clone's HEAD checked against the commit, then `npm ci` and `npx playwright install chromium` with Node 24.16.0's bin folder first on PATH. The second did nothing each time: Chromium was already installed. Each npm script ran as its own command, one at a time, with no other build or browser run of mine. `E2E_PORT` was 3710, so the driver specs used 3810; lsof showed both ports free before each end-to-end run and after it. Each clone was deleted after its chain with `find -delete` and `rmdir`, since the host blocks `rm -rf`. The logs are in ../scratch-rohith-round5/chain-1/ to chain-3/, one per step, each starting with the clone's HEAD; each folder's steps.txt gives every step's exit code, start and end time, and the load averages at both ends.

| Chain | Commit | Clone | First step | Last step ended | Clone deleted |
| --- | --- | --- | --- | --- | --- |
| 1 | `25a9bcb`, the résumé merge | rp-r5-chain-1 | 02:04:50 | 02:10:55 | 02:11:08 |
| 2 | `8559e33`, the portrait merge | rp-r5-chain-2 | 02:11:58 | 02:17:53 | 02:17:56 |
| 3 | `a6cb716`, after the doc and N4 commits | rp-r5-chain-3 | 02:26:59 | 02:33:06 | 02:33:10 |

Every step exited 0 in all three chains:

| Step | Chain 1 | Chain 2 | Chain 3 |
| --- | --- | --- | --- |
| `npm ci` | 0 | 0 | 0 |
| `npm run lint` | 0, npm's header lines only: no problem | the same | the same |
| `npm run typecheck` | 0, the header only: no error | the same | the same |
| `npm run test:unit` | 212 passed in 9 files | 215 passed in 9 files | 215 passed in 9 files |
| `npm run build` | 8 static routes: /, /_not-found, /icon.svg, /opengraph-image, /resume, /resume/opengraph-image, /robots.txt, /sitemap.xml | the same 8 | the same 8 |
| `npm run check:output` | passed, the line below | the same line | the same line |
| `npm run check:js` | passed, the table below | passed | passed |
| `E2E_PORT=3710 npm run test:e2e` | 185 passed (4.5m): 147 chromium, 20 tour, 18 reduced-motion | 185 passed (4.5m), the same split | 185 passed (4.6m), the same split |
| `npm run build:driver` | 0 | 0 | 0 |
| `E2E_PORT=3710 npm run test:e2e:driver` | 14 passed (18.1s) | 14 passed (17.9s) | 14 passed (18.5s) |

The unit tests by file: scan 85, recruiter-resume-pdf 33, search-match 23, effects-spiral 20, effects-particles 19 in chain 1 and 22 in chains 2 and 3, tour-motion 12, content 12, storage 5, recruiter-progress 3. No unit, end-to-end or driver test was skipped, and none failed, so nothing was run again. In each chain the built /resume payload, .next/server/app/resume.rsc, carried `"available":true`.

check:output printed this line in all three chains; in chain 3 it scanned the edited README and docs/parts with the rest:

```
check:output passed on .next: 136 files scanned for banned topics (47 built, 89 source and docs), 2 binary .body file(s) skipped, public file names checked, 48 distinct numbers on 2 pages all found in 02-CONTENT.md, 1 PDF(s) under public/ decoded and scanned (1 page(s), 21 distinct numbers, all in 02-CONTENT.md; 0 image(s), whose pixels no scan reads), no test driver in the build.
```

**check:js**, over the framework baseline of 136,735 bytes:

| Route | Scripts | Gzipped total, chains 2 and 3 | Site's own share, chains 2 and 3 | Chain 1 (the résumé alone) | Limit on the share |
| --- | --- | --- | --- | --- | --- |
| `/` | 9 | 169,881 B (165.9 KiB) | 33,146 B (32.4 KiB) | 169,845 B total, 33,110 B share | 150,000 B, within |
| `/resume` | 8 | 155,080 B (151.4 KiB) | 18,345 B (17.9 KiB) | 155,048 B total, 18,313 B share | 150,000 B, within |

Chain 1's numbers equal main's at `d73830c`, as 00-preview.md section 6 measured it and handover/05-redesign-merge.md section 3 gives it, so the résumé PDF adds no JavaScript. The 36 B more on `/` and 32 B more on `/resume` come with the portrait, and match its branch's own run (00-preview.md, section 6).

**Load.** The 1-minute load average, read at each step's start and end, ran from 8.17 to 10.14 in chain 1, 5.82 to 9.74 in chain 2 and 8.11 to 15.84 in chain 3, where it stayed between 15 and 16 from `npm ci` to the unit tests, on this Mac's 14 cores. Before each chain and before each end-to-end run, pgrep found no build, test runner or browser running; the load came from work it does not match.

## 4. The doc commit

**How the rows were applied.** A script, ../scratch-rohith-round5/doc-rows.mjs, read section 7 of both records and checked every Before block against its line at the merged main, `8559e33` (output doc-rows-before.txt, 02:20 IST): all 26 Before blocks equal their lines, and the anchors of the 5 new rows hold (decisions.md:60 is D54, design.md:152 the photo-bw.jpg row, design.md:157 the assets-originals/ row, tasks.md:219 RV6). The 7 files had not changed since `d73830c`, so each line is also the one the records name there. The 5 rows with no Before block (README.md:32, :34, :73 and :123, and docs/parts/recruiter-view.md:9) keep their base lines' cell count and first cell, and a word diff of each against its base line shows only the change its row describes (../scratch-rohith-round5/nobefore/). The script then wrote the 7 files as the 36 rows make them, into a folder of its own; I made the edits with the editor, and the script found each edited file equal to its expected file byte for byte, and each After line once in its file (doc-rows-after.txt, 02:25 IST; again at 02:35 IST, doc-rows-after-final.txt). It also stops if any block of either section is left unused: none was, besides 00-preview.md's README.md:39 After, which my own line replaces.

**Where both records reach the same line.**

- design.md:3, requirements.md:3 and tasks.md:3 now say "D1 to D56": handover 07's rows (:212-214) take them to "D1 to D55", and 00-preview.md's (:231, :245, :259) to "D1 to D56", from "D1 to D54", as 00-preview.md:388 foresees.
- The design.md Assets table takes both new rows: portrait-colour.webp after the photo-bw.jpg row, now :153 (00-preview.md:383), and resume.pdf before the assets-originals/ row, now :158 (handover 07:233), whose own text 00-preview.md changes, now :159.
- README.md:39, which handover 07 (:400) and 00-preview.md (:296, :390) both leave to the integrator, carries chain 2's run, on `8559e33`:

```
On 23 Dec 2026, from 02:12 to 02:17 IST, after the résumé PDF and the colour portrait were merged, every check passed: lint and typecheck with no problems, 215 unit tests, the build with 8 static routes, 185 end-to-end tests on full Chromium (147 in the chromium project, 20 in tour, 18 in reduced-motion, none skipped) and 14 driver specs against the driver build. `check:output` scanned 136 files (47 built, 89 source and docs), skipped the 2 binary Open Graph image bodies, checked 48 numbers, and decoded and scanned the résumé PDF (1 page, 21 distinct numbers, all in `02-CONTENT.md`). `check:js` measured 33,146 bytes (32.4 KiB) of the site's own JavaScript on `/` and 18,345 bytes (17.9 KiB) on `/resume`, over a framework baseline of 136,735 bytes (133.5 KiB) measured on an empty Next.js 16.5.3 page.
```

Chain 3, on `a6cb716`, gave the same counts, so the line holds for the head.

**Every row.** "07" is handover/07-resume-pdf.md and "00-preview" is ../rohith-portfolio-review/design/05-portrait/00-preview.md; each record line is the first line inside the block.

| Line now | Was | Change | From |
| --- | --- | --- | --- |
| .kiro/specs/portfolio/decisions.md:13 (D7) | :13 | Before replaced by After | 00-preview:203, :209 |
| .kiro/specs/portfolio/decisions.md:18 (D12) | :18 | Before replaced by After | 07:189, :195 |
| .kiro/specs/portfolio/decisions.md:25 (D19) | :25 | Before replaced by After | 07:203, :209 |
| .kiro/specs/portfolio/decisions.md:60 (D54, item 5 only) | :60 | Before replaced by After | 00-preview:217, :223 |
| .kiro/specs/portfolio/decisions.md:61 (D55) | new, after :60 | New row | 07:181 |
| .kiro/specs/portfolio/decisions.md:62 (D56) | new, after D55 | New row | 00-preview:195 |
| .kiro/specs/portfolio/design.md:3 | :3 | Before replaced by After, "D1 to D56" | 00-preview:231, :237 |
| .kiro/specs/portfolio/design.md:27 | :27 | Before replaced by After | 07:221, :227 |
| .kiro/specs/portfolio/design.md:153 | new, after :152 | New Assets row, portrait-colour.webp | 00-preview:383 |
| .kiro/specs/portfolio/design.md:158 | new, before :157 | New Assets row, resume.pdf | 07:233 |
| .kiro/specs/portfolio/design.md:159 | :157 | Before replaced by After | 00-preview:287, :293 |
| .kiro/specs/portfolio/design.md:165 | :163 | Before replaced by After | 07:241, :247 |
| .kiro/specs/portfolio/design.md:167 | :165 | Before replaced by After | 07:253, :259 |
| .kiro/specs/portfolio/requirements.md:3 | :3 | Before replaced by After, "D1 to D56" | 00-preview:245, :251 |
| .kiro/specs/portfolio/requirements.md:86 | :86 | Before replaced by After | 07:267, :273 |
| .kiro/specs/portfolio/tasks.md:3 | :3 | Before replaced by After, "D1 to D56" | 00-preview:259, :265 |
| .kiro/specs/portfolio/tasks.md:79 | :79 | Before replaced by After | 07:281, :287 |
| .kiro/specs/portfolio/tasks.md:80 | :80 | Before replaced by After | 07:293, :299 |
| .kiro/specs/portfolio/tasks.md:205 (E1) | :205 | Before replaced by After | 00-preview:273, :279 |
| .kiro/specs/portfolio/tasks.md:215 (RV2) | :215 | Before replaced by After | 07:305, :311 |
| .kiro/specs/portfolio/tasks.md:220 (RV7) | new, after :219 | New line | 07:317 |
| README.md:15 (S2) | :15 | Before replaced by After | 07:329, :335 |
| README.md:32 | :32 | After, no Before block | 07:367 |
| README.md:34 | :34 | After, no Before block | 07:373 |
| README.md:39 | :39 | Before checked, my line from chain 2 | 00-preview:301 |
| README.md:51 | :51 | Before replaced by After | 07:341, :347 |
| README.md:53 (S3) | :53 | Before replaced by After | 07:353, :359 |
| README.md:55 | :55 | Before replaced by After | 00-preview:315, :321 |
| README.md:60 | :60 | Before replaced by After | 07:379, :385 |
| README.md:73 (interaction 6) | :73 | After, no Before block | 07:391 |
| README.md:88 (aesthetic-usability effect) | :88 | Before replaced by After | 00-preview:329, :335 |
| README.md:123 | :123 | After, no Before block | 07:397 |
| docs/parts/recruiter-view.md:9 | :9 | After, no Before block | 07:407 |
| docs/parts/effects.md:17 | :17 | Before replaced by After | 00-preview:343, :349 |
| docs/parts/effects.md:54 | :54 | Before replaced by After | 00-preview:357, :363 |
| docs/parts/effects.md:55 | :55 | Before replaced by After | 00-preview:371, :377 |

**Checks on the edited docs, before the commit:**

- The docs fix's comparison, `node .logs/r6/rows-vs-parts.mjs <out> --tasks` (git-ignored): 37 README rows, 37 hold the union of the files their parts' rows and law bullets name; 20 tasks.md law rows, 20 hold; no part key without a README row.
- `node .logs/r3i-probe/readme-tables.mjs`: 17 interaction rows and 20 law rows, none with a wrong cell count; 56 files named, none missing.
- In the README every `npm run x` is a script (13 names, `assets:portrait` and `resume:pdf` among them), every backticked path exists (23), and it names resume.pdf, `npm run resume:pdf`, photo-bw.jpg and a "## Replacing images" heading, which the final check's S5 looks for (../rohith-portfolio-review/final/tools/static/s5-readme.mjs:48-55, read, not run).
- The code lines that D54's new item (5) and D56 cite hold at `a6cb716`: components/fx/particles.ts:94-96 (`particleCap`), components/fx/ParticlePortrait.tsx:141, components/fx/photo.ts:15, app/page.tsx:30, content/site.ts:381, :972 and :987, and package.json:15.

## 5. N4

Review 06 :149, in tests/e2e/interactions-header.spec.ts: the two lines that picked the test's last label by whether public/assets/resume.pdf exists (:276-277) are now, at :275-276:

```
    // The sequence ends on "Ready": the PDF is committed (D55).
    const end = site.messages.download.ready;
```

and `import { existsSync } from 'node:fs';` (:8), which only that line used, is gone. In chain 3 lint and typecheck passed, and the test, "résumé menu › "Download PDF" opens /resume#download, where the download starts" (:269), passed in the chromium project.

## 6. The colour preview and the portrait chat's scratch folder

- 02:33:27 IST: lsof showed node pid 13428, alone, listening on 127.0.0.1:4102, with the portrait-colour worktree as its working folder. Its parent, pid 13373, was `npm start -p 4102`, from the same folder.
- 02:33:38 IST: `kill 13428`, exit 0. At 02:33:41 IST nothing listened on 4102, a request to it got no answer, and 13428 and 13373 were both gone: npm ended with its child. No other process was signalled.
- 02:33:48 IST: the portrait chat's scratch folder, portrait-lab in the system temp folder, held one folder, logs/, with one file, server-colour-final.log (246 bytes, sha256 `73b138a35dfded9a0039eefdbc03a04df31d2917ba94b948d67fd1d8cc1e1bc9`: the 4102 server's start lines), and nothing had it open. The listing and the file's text are in ../scratch-rohith-round5/portrait-lab-listing.txt. I removed it at 02:33:56 IST with `find -delete` and `rmdir`; it is gone.

## 7. Left alone

- Sheldon's server on 127.0.0.1:3000, node pid 60228, working folder the main checkout: not touched, and still the only listener there at 02:36 IST. In the main checkout only git ran (the two merges and four commits, this file's included) and the editor made the doc edits; nothing built, installed or tested there, so its .next and node_modules are as they were. The merges put public/assets/resume.pdf and public/assets/portrait-colour.webp there, as the branches add them.
- The branches `resume-pdf` (`b125e29`), `portrait-colour` (`688db0e`) and `portrait-ink` (`5ecaa34`), and their worktrees, clean at those heads; the other part branches.
- The review folder and the final check's tools: only read. The four records named above and the runbook have the same sha256 as when I first read them.
- Review 06's other findings: M1 belongs to the final check before run 3; S1, N1, N2, N6, N9 and N10 were the résumé chat's, handled in handover/08-resume-fixes.md; N3, N5, N7, N8 and N11 name other owners (the résumé chat later, the final check, or Sheldon).
- tasks.md:144, the aesthetic-usability law row, still says particles.ts holds the portrait "its cap growing with the intro's frame, D54". Neither record changes it, and it still holds: D56's cap of 40% of the cells grows with every frame, the intro's included.
- requirements.md:78, which 00-preview.md:393 says still holds, and the brief and 02-CONTENT.md, whose departures D56 names.

## 8. How the work ran

- At about 02:12 IST one check command wrote a list of file names into the system temp folder and deleted it in the same command. Scratch belongs in ../scratch-rohith-round5/, where everything else went; the three clones are the only other things placed in the temp folder, as the runbook places its clone, and each was deleted.
- No host rule refused a command, and no call was declined.

## 9. What I could not check

- The merged site by eye: no screenshots were taken. No server runs the merged build now: 4102 is stopped, and the server on 3000 serves the main checkout's .next, which nothing in this round rebuilt.
- The final check's own tools: not run. Review 06's M1 says b1, b6 and s4 fail with the PDF in place, and that s5 and b9 no longer test what D55 needs.
- The portrait's frame times (D56) were not measured again, and the chains ran with the load at 5.8 to 15.8.
- `npm run resume:pdf` was not run. The unit test that renders the page afresh and compares it with the committed PDF passed in all three chains.
- Lighthouse, browsers other than Chromium, real phones and screen readers.
