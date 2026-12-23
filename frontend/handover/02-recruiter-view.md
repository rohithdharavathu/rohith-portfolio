# Handover 02: Recruiter view

Written Tue 22 Dec 2026, about 04:25 IST, on branch `recruiter-view` in `../rohith-portfolio-recruiter-view` (end-to-end port 3104, driver port 3204). Paths are relative to the repo; `path:line` points at the line as committed.

**Last code commit:** `8df47f1` ("Mark interaction 6 and Occam's razor done in the recruiter view's README rows"), the parent of the commit that adds this file. The branch starts at `77f8ff1`. It merged main at `15face1` (main was at `b7d3c70`, the scanner change recorded as D47); the merge brought in only main's files and had no conflict. Every commit carries the repo-local identity "Portfolio build". Nothing was pushed; there is no remote.

## 1. Commits

| Commit | What it does | Files |
| --- | --- | --- |
| `85410f8` | Download PDF as a list of timed steps, the look of each phase, a unit test (RV2) | components/recruiter-view/progress-sequence.ts, styles/recruiter-view.css, tests/unit/recruiter-progress.test.ts |
| `340b627` | The /resume layout and top bar (RV1) | app/resume/page.tsx, components/recruiter-view/ResumeTopBar.tsx, styles/recruiter-view.css |
| `3efa3e7` | Print styles (RV4) | styles/recruiter-view.css |
| `7b34002` | The Open Graph image for both routes (RV5) | app/opengraph-image.tsx, app/resume/opengraph-image.tsx, components/recruiter-view/open-graph/image.tsx, SchibstedGrotesk-Black.ttf and OFL.txt next to it, content/parts/recruiter-view.ts |
| `15face1` | Merge of main (`b7d3c70`) | main's files only |
| `e188256` | Specs for /resume and the `?view=resume` redirect (RV3) | tests/e2e/recruiter-resume.spec.ts, tests/e2e/recruiter-redirect.spec.ts |
| `bbb3d9d` | Spec for Download PDF (RV2) | tests/e2e/recruiter-download.spec.ts |
| `d67b574` | Specs for printing, the Open Graph image, the sitemap and robots (RV4, RV5) | tests/e2e/recruiter-print.spec.ts, tests/e2e/recruiter-meta.spec.ts |
| `8df47f1` | README rows (RV6) | docs/parts/recruiter-view.md |

`git diff --stat main...HEAD` lists 17 files, all in this part's rows of the ownership map in .kiro/specs/portfolio/tasks.md; this handover is the 18th. No shared file and no other part's file was edited. Each of the four code commits was checked by itself in a scratch copy outside the repo: typecheck 0 errors, lint 0 problems, 38 unit tests passed (the 39th unit test came with the merge of main).

## 2. What was built, task by task

### RV1. /resume (brief section 4, 02-CONTENT.md section 12)

- **Page** (app/resume/page.tsx): server-rendered, blue on white, every string from `site.recruiter`, `site.about.papers` and `site.about.education`. The giant name keeps its period, the oval "Résumé" tag and the solid blue cursor mark sit beside it, and 1 px blue rules frame the page, close the top bar and the name block, split the roles and split the columns. Experience, Projects and Research on the left; photo, About, Contact, Skills, Education and Off the clock on the right (a plain `div`, app/resume/page.tsx:88, so the side column is no longer a complementary landmark inside main); the columns sit side by side from 900 px (styles/recruiter-view.css:119).
- **Only the top bar as header** (D6, components/recruiter-view/ResumeTopBar.tsx): RecruiterSwitch, ViewLink to the tour and ProgressButton, used through their props. The bar is a grid (styles/recruiter-view.css:29): on phones the switch and "Switch to the full site" share the first row and Download PDF has the row below, so the button can widen without pushing anything; from 760 px all three share one row (styles/recruiter-view.css:42). At 360 px the bar takes two rows instead of the three it took before. The h1 stays "Rohith Dharavathu." and the switch's bottom edge sits at 49 to 52 px at 360, 390, 768, 900, 1024, 1440 and 1920 px.
- **Fixes against the demo look:** Tailwind's reset had removed the experience bullets' markers; they are back (styles/recruiter-view.css:162). Each paper shows its title in bold with the venue on the line below, so no punctuation is added to Content.md's text. Links are underlined, as the demo's are, and the top-bar link, the contact links and "Take the tour" are 44 px tall targets (styles/recruiter-view.css:61). Side headings are 24 px as in the demo. The photo stays at most 360 px wide when the columns stack (styles/recruiter-view.css:190), with `sizes="360px"`; it stays lazy-loaded.
- **Metadata:** the page still sets its whole openGraph with `title: site.meta.ogTitle` (app/resume/page.tsx:22, D27); meta.spec.ts passes.

### RV2. Download PDF, interaction 6 (components/recruiter-view/progress-sequence.ts, styles/recruiter-view.css:232)

- `progressSteps(available)` (progress-sequence.ts:26) lists the phases with their times: with a PDF, "Preparing PDF" at 0, "Ready" and the download at 1,100 ms, "Download PDF" again at 2,750 ms; without one, "Preparing PDF" at 0 and "PDF coming soon" at 1,100 ms, which stays. The fill takes 1.1 s (brief section 8, `FILL_MS`, :13); "Ready" shows for 1.65 s (`READY_MS`, :15), as in the reference demo, whose code shows Ready 1,150 ms after the click and turns back at 2,800 ms.
- While a sequence runs a click changes nothing (:63); after it ends a click runs it again. `/resume#download` starts it one tick after mount, and a later change of the hash to `#download` starts it too (:89).
- The look: the button widens from 168 to 220 px, its corners round to 23 px (half its 46 px height, so the change of shape shows) and the fill sweeps across in 1.1 s; it stays a full bar for "Ready", then shrinks back. Curves follow the demo. With reduced motion the labels and their timing stay and the movement goes, through the global guard in app/globals.css.
- The path with a PDF cannot run in this branch, which has no PDF. It was checked once in a scratch copy of the branch outside the repo, with a test PDF at public/assets/resume.pdf (04:14 to 04:15 IST): the labels went Preparing PDF, Ready at about 1.18 s, Download PDF at about 2.84 s; a second click while it ran started no second download; exactly one file downloaded, named rohith-dharavathu-resume.pdf, 10,791 bytes, the size of the test file; `/rohith-dharavathu-resume.pdf` answered 200 `application/pdf`; the console stayed empty. The copy was then deleted.

### RV3. Tests for /resume and the `?view=resume` redirect

33 end-to-end tests in five specs, all passing (31 in the chromium project, 2 in reduced-motion), plus 3 unit tests:

| Spec | Tests | What they check |
| --- | --- | --- |
| tests/e2e/recruiter-resume.spec.ts | 9 | Every word of section 12 with the page title and the loaded photo; the top bar as the only banner, with no nav, search, résumé menu, phone menu or dialog (D6); columns side by side from 900 px and stacked at 390, 768 and 899 px; no element outside the ruled frame at 360, 390, 768, 1024, 1440 and 1920 px; the top bar's rows at seven widths; Tab order switch, full-site link, Download PDF, email, LinkedIn, GitHub, Take the tour, with the 3 px violet ring on this part's controls; both links back to the tour save "tour" and play the intro without the dialog; a reduced-motion run |
| tests/e2e/recruiter-redirect.spec.ts | 5 | /resume answers 200 with no redirect and names the live /resume canonical; `/?view=resume` answers 307 to /resume; it opens the résumé with no dialog on a first visit and with "tour" or "resume" saved |
| tests/e2e/recruiter-download.spec.ts | 9 | "Preparing PDF" within 100 ms of the click, the widening, the 23 px corners and the fill, "PDF coming soon" 1,050 to 1,800 ms after the click, the shape back, no download; runs again; Enter and Space; `/resume#download` on arrival; a hash change; the polite live region; the PDF route answers 404 (D12); a reduced-motion run with no fill transition |
| tests/e2e/recruiter-print.spec.ts | 5 | Print media hides the banner, switch, Download PDF and "Take the tour" and keeps the h1, photo and all eight headings; one page on A4 and on US Letter, printed from 1280 px and 390 px windows |
| tests/e2e/recruiter-meta.spec.ts | 5 | "/" and /resume each name their own 1200 × 630 PNG as og:image and twitter:image (summary_large_image, the alt from content/parts/recruiter-view.ts), and the file serves as `image/png` with that size; the sitemap lists "/" and /resume on the live address; robots allow everything and name the sitemap; /resume's title and meta description |
| tests/unit/recruiter-progress.test.ts | 3 | Both step lists, the 1.1 s fill, no download without a PDF, time order |

### RV4. Print styles (D42, styles/recruiter-view.css:257)

The top bar and the "Take the tour" footer are hidden; nothing else is added. The same layout is set smaller (9.5 pt text, 34 pt name, 12 mm page margins), the two columns stay side by side (side column 212 px, :297) and the projects run in two columns. Measured with print media at 04:23 IST: the content is 911 px tall, against 1,032 px printable on A4 and 965 px on US Letter (54 px to spare). Chromium printed the lazy photo even from a 390 px window where it had not loaded yet (checked by eye on the A4 PDF). No `@page size` is set, so the reader's paper choice stands.

### RV5. Open Graph image, sitemap and robots

- components/recruiter-view/open-graph/image.tsx renders a 1200 × 630 PNG with next/og at build time: the name in Schibsted Grotesk 900 in the recruiter view's blue, the top-bar rule, the frame and column rules and the cursor mark, beside public/assets/photo-bw.jpg (read from disk, so replacing the photo and rebuilding updates it). The alt text is `strings.ogImageAlt` in content/parts/recruiter-view.ts, written under the writing rules.
- app/opengraph-image.tsx serves it for "/". /resume needs its own file, app/resume/opengraph-image.tsx, because its page sets the whole openGraph object (D27), and a built /resume carried no og:image tags at all with the root file alone. Both routes are static (○); their PNGs are 259,311 bytes each and identical.
- The font: next/og reads TTF, OTF and WOFF, not WOFF2, and bundles only Geist Regular. A fetch from Google Fonts during the build failed twice at 03:41 IST (connect ETIMEDOUT about 255 ms after each attempt; six tries from Node in the shell failed the same way), so the Google Fonts TTF of Schibsted Grotesk Black (94,592 bytes, unmodified; the licence has no Reserved Font Name) sits next to image.tsx with its SIL Open Font License in OFL.txt. It is read only at build time and never served.
- `openGraph.title` stays `site.meta.ogTitle` on /resume. The sitemap (app/sitemap.ts) and robots (app/robots.ts) are unchanged and now tested.

### RV6. README rows (docs/parts/recruiter-view.md)

Interaction 6 (Button to progress) and Occam's razor are marked done, each with how to see it. The interaction row names both files, progress-sequence.ts and styles/recruiter-view.css. The notes cover the top bar's rows, printing, the Open Graph image with its font, and the sitemap and robots.

## 3. Checks, all passing, in the worktree at `8df47f1`

| Command | Result (IST) |
| --- | --- |
| `npm run lint` | 0 problems (04:16) |
| `npm run typecheck` | 0 errors (04:16) |
| `npm run test:unit` | 39 passed in 4 files: content 12, scan 19, storage 5, recruiter-progress 3 (04:16) |
| `npm run build:driver` then `npm run test:e2e:driver` | build passed; 1 passed, the foundation's driver spec (this part has no driver specs) (04:16) |
| `npm run build` | passed; 8 static routes: `/`, `/_not-found`, `/icon.svg`, `/opengraph-image`, `/resume`, `/resume/opengraph-image`, `/robots.txt`, `/sitemap.xml` (04:16:51) |
| `npm run check:output` | passed: 123 files scanned for banned topics (46 built, 77 source and docs), 2 binary .body files skipped (the two PNGs), public file names checked, 48 distinct numbers on 2 pages all in 02-CONTENT.md, no test driver in the build |
| `npm run check:js` | passed (table below) |
| `npm run test:e2e`, full suite, 2 workers | 62 passed in 23.5 s: 59 in chromium, 3 in reduced-motion; the 29 foundation tests (console-settle 3, contract 2, gate 9, meta 1, switch 14) and this part's 33 (04:19:25 to 04:19:49) |

Before the scanner change on main, check:output failed with 9 findings, all numbers from the new og:image and twitter:image tags (the URL hash digits, 1200 and 630). That was reported as a question; main now has the change (D47) and it is merged.

**check:js**, gzip level 6, over the 136,735 B baseline:

| Route | Scripts | Gzipped total | Site's own share | At `77f8ff1` | Limit |
| --- | --- | --- | --- | --- | --- |
| `/` | 9 | 164,157 B (160.3 KiB) | 27,422 B (26.8 KiB) | 26,765 B, 8 scripts | 150,000 B, within |
| `/resume` | 8 | 154,716 B (151.1 KiB) | 17,981 B (17.6 KiB) | 17,226 B, 7 scripts | 150,000 B, within |

Where the growth comes from, measured chunk by chunk (gzip level 6, as check:js counts) by building `77f8ff1`, and this branch without the two image route files, in scratch copies: without them "/" is byte for byte as at `77f8ff1`, and /resume is 98 B larger (its own chunk, 4,275 to 4,373 B, the step list). The two image routes add 657 B and one script to each page. The root layout's shared chunk splits in two: its ToastProvider now loads as a 511 B chunk of its own and the rest is 3,515 B, against 3,815 B for the whole chunk before (211 B more). The Turbopack runtime chunk grows from 4,165 to 4,611 B (446 B more). The image routes ship no client code of their own.

## 4. Requests to the integrator (none blocks; apply at merge)

1. README.md:55: replace "the Open Graph image (still to be built) use it." with "the Open Graph image (app/opengraph-image.tsx and app/resume/opengraph-image.tsx, drawn at build time by components/recruiter-view/open-graph/image.tsx) use it; rebuild after replacing it."
2. README.md, the list under "Replacing images and adding the PDF": add "**Open Graph font:** components/recruiter-view/open-graph/SchibstedGrotesk-Black.ttf, with its licence in OFL.txt next to it, is read only at build time to draw the name in the Open Graph image."
3. README.md:114, the `app/` row: after "the sitemap and robots" add "and the Open Graph image of each route".
4. README.md, the two tables: take the interaction 6 and Occam's razor rows from docs/parts/recruiter-view.md; the interaction 6 row now names styles/recruiter-view.css as well.
5. .kiro/specs/portfolio/design.md, the Routes table after line 28: add the row "| `/opengraph-image`, `/resume/opengraph-image` | Static | The 1200 × 630 PNG of each route, from the photo and the name; /resume has its own file because its page sets the whole openGraph object (D27) |".
6. For the integrator's knowledge, no change asked: OFL.txt, which the font's licence requires to travel with the font, holds in its standard warranty disclaimer ("NONINFRINGEMENT OF COPYRIGHT, …, TRADEMARK, OR OTHER RIGHT") the word of the third topic in 02-CONTENT.md section 2. It is third-party licence text, about the font and not about Rohith; it is never served, and check:output does not read `.txt` files. The same word already sits in files that are not site content either: .kiro/steering/02-CONTENT.md, scripts/banned-patterns.mjs and tests/unit/scan.test.ts. If it may not sit in this part's files, the fallback is the bundled Geist Regular: drop the two files, the font read and the `fonts` option in image.tsx, at the cost of the site's typeface in link previews.
7. For the Interactions part's knowledge: styles/recruiter-view.css styles `.progress-button[data-phase=…]` everywhere (interaction 6 is this part's, RV2), and, as the foundation already did, colours the switch label on /resume through `.resume-bar .recruiter-switch`. No change to their files was needed.

## 5. Could not check

- Lighthouse, left for round 4 as instructed.
- Printing in Firefox and Safari; only Chromium's PDF output was checked, on A4 and US Letter.
- Real link previews on LinkedIn, X or Slack: the og:image URLs point at the live address, which is not deployed (D23).
- A screen reader reading the label changes; only the polite live region's markup is tested.
- The "Ready" path with Rohith's own PDF: none was supplied, so only the scratch check with a test PDF in section 2 ran.

What I skipped and the risk: the Letter print has 54 px to spare, so a longer résumé text would need the print sizes in styles/recruiter-view.css:257 set smaller again; tests/e2e/recruiter-print.spec.ts would catch it.
