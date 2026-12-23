# Handover 02: Sections

Written Tue 22 Dec 2026, about 04:33 IST, by the Sections part. Branch `sections`, in the worktree `../rohith-portfolio-sections`, end-to-end port 3101, driver port 3201. Nothing was pushed; there is no remote.

**Last code commit:** `df1a2e76a69683d904c22a8d623df88a5ce88608` ("Name the keyboard spec in the Sections README notes"), the parent of the commit that adds this file. The branch starts at `77f8ff1858ffcd8890d4f11bde638fff880efea6` (main) and carries 10 commits before this one, all as the repo-local identity "Portfolio build":

| Commit | What it does |
| --- | --- |
| `b520680` | The intro button's drag from the build state, the intro centred on wider screens and clipped sideways, the portrait frames |
| `213899e` | Each typed heading and both intro lines keep their final size (decision D39) |
| `69e6e6e` | Timeline dots and spacing, the rule under the last paper, About's footer strip on the right |
| `f73fb3f` | The four project thumbnails as SVG |
| `0a783dc` | tests/e2e/sections-overflow.spec.ts |
| `69795c5` | tests/e2e/sections-layout.spec.ts, and the intro and footer hooks in tests/e2e/contract.spec.ts |
| `df2a34f` | tests/e2e/sections-reserve.driver.spec.ts |
| `634438d` | The README rows in docs/parts/sections.md |
| `d7b60a9` | tests/e2e/sections-keyboard.spec.ts |
| `df1a2e7` | The keyboard spec named in the README notes |

**Files changed since 77f8ff1** (15, all owned by the Sections part): `components/sections/About.tsx`, `Experience.tsx`, `Intro.tsx`, `OffTheClock.tsx`, `ProjectThumb.tsx`, `Projects.tsx`, `SectionFooter.tsx`, `SectionHeading.tsx` (new); `styles/sections.css`; `docs/parts/sections.md`; `tests/e2e/contract.spec.ts`, `sections-keyboard.spec.ts` (new), `sections-layout.spec.ts` (new), `sections-overflow.spec.ts` (new), `sections-reserve.driver.spec.ts` (new). This handover adds `handover/02-sections.md`. No shared file and no other part's file was edited; `content/parts/sections.ts` stays empty, since the part needed no string of its own.

## 1. What was built, task by task

### S1. The five sections at 360 to 1920 px, with the heading heights reserved

- **Heights reserved (D39).** Each section heading is wrapped in `components/sections/SectionHeading.tsx`: a `.heading-slot` grid whose `::before` lays the whole heading out from `data-reserve` with `visibility: hidden`, in the same grid cell as the typed `BuildHeading`. The heading has `margin-right: -0.2em`, so the caret after the last letter never widens the slot (this matters beside the Off the clock line). Each intro line in `components/sections/Intro.tsx` does the same (`.intro__line` with `data-reserve`), and the intro caret sits in `.intro__caret`, a box of no width, so a full line with its caret cannot wrap. The hidden copies are CSS content, not page text, so `getByText` and the scans do not see them. Screen readers do not get them either: Chrome's own accessibility tree, read through the DevTools protocol at about 04:31 IST, names the intro `h1` "Hi, I'm Rohith. I build ML and LLM systems for HDFC Bank's WhatsApp banking, used by 10M+ people every month." and the Off the clock heading "Off the clock", each once, and Playwright's name computation skips CSS content with `visibility: hidden` (read in playwright-core).
- **Intro.** Two columns from 760 px (1.3fr text, 0.7fr portrait), centred on the screen there as in the demo; one column below, with the portrait at most 300 px wide under the skip link. Line 2's violet highlight now sits on the text itself, as in the demo. The button's outer wrapper follows `data-away` (the values are in request 3 of section 3), and `.intro` has `overflow-x: clip`, so the drag cannot scroll a phone sideways.
- **Experience.** The timeline line with a 12 px ink dot at each employer, 22 px more room above Trianz, no rule under the last item; each item's text (420 px) beside its figure from 900 px, above it below that.
- **Projects.** Four rows between hairlines: title and meta (280 px), description, stack and "How it works", then the thumbnail (192 × 112) from 900 px; stacked below that, with the thumbnail full width.
- **Off the clock.** The heading with its line beside it where both fit, under it where they do not; the gallery stays the Effects part's.
- **About.** Bio and education (1.25fr) beside the portrait (0.75fr) from 900 px; one column below, with the portrait at most 260 px wide under the education box. Papers with a 110 px year column from 760 px and a rule under the last paper; four columns that become two; Get in touch; the closing line last.
- **Portrait frames (N10).** Sections sizes them, Effects fills them (4:5 in `styles/effects.css`). On wider screens the intro frame stops at 68 % of the screen height and the About frame at 58 % (`max-width: calc(68dvh * 0.8)` and `calc(58dvh * 0.8)`), as the demo's max-height does, with the 4:5 ratio kept.
- Checked by tests/e2e/sections-layout.spec.ts (7 tests: each section's layout at the six widths, the footer rows, the headings' names), tests/e2e/sections-overflow.spec.ts (S5) and tests/e2e/sections-reserve.driver.spec.ts (D39, 5 tests, six widths each), and by eye on screenshots of every section at the six widths beside the demo's (not committed).

### S2. The four project thumbnails

`components/sections/ProjectThumb.tsx` draws each one as SVG (viewBox 192 × 112) from 02-CONTENT.md section 8, with the colours in `styles/sections.css`: soft ground, white blocks with ink outlines, the Gemini teal as the one accent.

| Project | Drawing |
| --- | --- |
| NL-to-SQL agent | A speech bubble, an arrow, three stacked blocks with teal check marks, an arrow, a small table with a teal header row |
| PaperQA2 eval harness | Six bars of falling length with dots at left; the third bar teal with a small teal cross beside it |
| Job Ops | Three kanban columns of cards; one teal card between the second and third columns, with a dashed teal trail from the second |
| This portfolio | A small white page with two text lines and a dark button, and three arrow pointers in violet, amber and teal |

No logo is drawn: the pointers are plain arrows. The drawings are decorative (`aria-hidden` on the visual), since each project's title and text sit beside them.

### S3. Registry hooks and ids

Every registry id and hook is kept. tests/e2e/contract.spec.ts passes 3 of 3; its new test checks the intro hooks (`[data-intro-line="1"]`, `"2"`, `[data-intro-cta]`, the button in `[data-intro-button]`, `[data-intro-legend]`, `[data-intro-skip]`) and the three `[data-dock]` badges in every footer strip. The intro `h1` is named by line 1 and line 2 ("Hi, I'm Rohith. I build ML and LLM systems …"), checked exactly in tests/e2e/sections-layout.spec.ts; gate.spec.ts and switch.spec.ts pass unchanged.

Two hooks changed their surroundings, for the Tour engine to know:

- `[data-intro-line]` now marks the inline span holding the typed text, so its rectangle is the text's; the reserved box of the line is its parent, `.intro__line`.
- `[data-type]` is still the section `h2`, now inside `.heading-slot`; the slot's rectangle stays the same while the heading is typed.

### S4. The footer row

`components/sections/SectionFooter.tsx`: the next button on the left, the "Built by" strip on the right (the three dock badges, "Section n of 4", "Hold to replay"). About has no next button and no empty placeholder any more: `.section-footer--end` keeps its strip on the right. About ends with the closing line, then the footer strip. Checked by the footer test in tests/e2e/sections-layout.spec.ts and by tests/e2e/sections-keyboard.spec.ts.

### S5. tests/e2e/sections-overflow.spec.ts

One test per section (5). Each loads "/" at 1440 px, clicks "Skip the tour" so every transition is instant, opens the section through the nav (the intro through the name at the top left), then at 360, 390, 768, 1024, 1440 and 1920 px checks that `document.documentElement.scrollWidth` is not wider than the screen. Since the intro clips sideways, it also checks that no box in the section reaches past the screen, skipping content an ancestor clips (the gallery's tiles).

### S6. README rows

`docs/parts/sections.md`, all four marked done:

| Law | Where it shows (brief) | Files |
| --- | --- | --- |
| Miller's law | Four nav items, four projects, five skill groups | components/sections/Projects.tsx (four projects); components/interactions/header/Nav.tsx (four nav items); app/resume/page.tsx (five skill groups) |
| Law of proximity | Year beside paper, meta under title, stack under description | components/sections/about/Papers.tsx and styles/sections.css (year beside paper, a 110 px column from 760 px); components/sections/Projects.tsx (meta under title, stack under description) |
| Law of common region | Project rows, résumé columns, dialog box | components/sections/Projects.tsx and styles/sections.css (project rows between hairlines); app/resume/page.tsx and styles/recruiter-view.css (résumé columns); components/interactions/gate/WelcomeDialog.tsx and styles/interactions.css (dialog box) |
| Visual hierarchy | One large heading per screen, then items, then numbers | components/sections/SectionHeading.tsx and components/sections/Intro.tsx (one large heading per screen); components/sections/Experience.tsx and styles/sections.css (then items); components/fx/charts.tsx (then numbers) |

The file's notes also cover the heading reserve, the button drag, the thumbnails, the portrait frames, the tests and one known limit.

## 2. Commands and results

Run in this worktree on `df1a2e7`, one heavy command at a time, Playwright at 2 workers; every server started was stopped (ports 3101 and 3201 free afterwards).

| Command | Result | IST |
| --- | --- | --- |
| `npm run lint` | 0 problems | 04:26:46 |
| `npm run typecheck` | 0 errors | 04:26:49 |
| `npm run test:unit` | 35 passed in 3 files | 04:26:50 |
| `npm run build` | passed; 6 static routes: `/`, `/_not-found`, `/icon.svg`, `/resume`, `/robots.txt`, `/sitemap.xml` | 04:26:53 |
| `npm run check:output` | passed: 119 files scanned (44 built, 75 source and docs), public file names checked, 48 distinct numbers on 2 pages all in 02-CONTENT.md, no test driver in the build | 04:26:56 |
| `npm run check:js` | passed (table below) | 04:26:56 |
| `npm run test:e2e` | 45 passed in 21.2 s: 41 in chromium, 4 in reduced-motion, every spec | 04:27:24 |
| `npm run build:driver` | passed | 04:28:01 |
| `npm run test:e2e:driver` | 6 passed: tests/e2e/build-driver.driver.spec.ts and the 5 tests of tests/e2e/sections-reserve.driver.spec.ts | 04:28:04 |
| `npm run build`, then `npm run check:output` and `npm run check:js` again | passed, with the same counts and sizes | 04:28:12 |

The 45 end-to-end tests are the foundation's 29 plus this part's 16: contract.spec.ts 1 more, sections-layout.spec.ts 7, sections-overflow.spec.ts 5 and sections-keyboard.spec.ts 3 (tagged @reduced-motion, so they run in the reduced-motion project).

**check:js**, gzip level 6, the noModule polyfill left out:

| Route | Scripts | Gzipped total | Site's own share over the 136,735 B baseline | Limit |
| --- | --- | --- | --- | --- |
| `/` | 8 | 164,399 B (160.5 KiB) | 27,664 B (27.0 KiB) | 150,000 B, within |
| `/resume` | 7 | 153,961 B (150.4 KiB) | 17,226 B (16.8 KiB) | 150,000 B, within |

On main (handover/01b-foundation-fixes.md, section 7) the shares were 26,765 B and 17,226 B, so this part adds 899 B gzipped to "/" and nothing to /resume.

**Each spec was seen to fail on a planted fault**, in throwaway copies that were deleted afterwards and never committed: with the hidden heading copies turned off, all 5 driver tests failed (an empty heading lifted everything below it by 34.5 px at 360 px); a 600 px wide project text and a 520 px wide intro caption failed the overflow spec for Projects and for the intro, the second inside the intro's sideways clip; a one-column project row and four How-it-was-built columns on phones failed the Projects and About layout tests; hidden next buttons failed the keyboard walk.

**A test-only finding:** right after `page.setViewportSize`, Chrome keeps vw-based sizes, and font sizes inherited from them, from the old width for a few frames (going from 1024 to 1440 px, two frames after the resize the intro `h1` was at 68 px while its lines were still at 50.176 px; 300 ms later both were at 68 px). The three specs that resize after load wait two frames and then force a full style recalculation before they measure; with that, 18 of 18 probe readings matched the readings taken 300 ms later.

## 3. Requests to the integrator

None of them blocks this part's checks.

1. **README.md laws table** (and the same rows in the laws table of `.kiro/specs/portfolio/tasks.md`): take the Files column from section 1, S6 above. Miller's law stays as it is; the other three rows become:
   - Law of proximity: `components/sections/about/Papers.tsx and styles/sections.css; components/sections/Projects.tsx`
   - Law of common region: `components/sections/Projects.tsx and styles/sections.css; app/resume/page.tsx and styles/recruiter-view.css; components/interactions/gate/WelcomeDialog.tsx and styles/interactions.css`
   - Visual hierarchy: `components/sections/SectionHeading.tsx and components/sections/Intro.tsx; components/sections/Experience.tsx and styles/sections.css; components/fx/charts.tsx`
2. **design.md, "Hooks in the markup"**: after the table, add: "Each section heading sits in a `.heading-slot` (components/sections/SectionHeading.tsx) whose `data-reserve` lays the whole heading out invisibly in the same grid cell, and each intro line does the same; `[data-intro-line]` is the inline span that holds the typed text, so its rectangle is the text's (decision D39)."
3. **One owner for the button drag at merge.** `[data-intro-button][data-away]` is styled in `styles/sections.css`, as the foundation's calls table says the caller animates the outer wrapper: 240 px right, 90 px down, -7 degrees, opacity 0.4, over 700 ms (brief 6.2 step 4). If the Tour engine part styles the same selector in `styles/tour-engine.css`, which loads last and would win, keep one of the two.
4. **Optional:** move the `resize()` helper (two frames, then a forced style recalculation) into `tests/e2e/fixtures.ts`, so specs that resize after load share it. It is copied in tests/e2e/sections-layout.spec.ts, sections-overflow.spec.ts and sections-reserve.driver.spec.ts today, and those keep working either way.

## 4. Choices made where the brief is silent

- The intro sits in the middle of the screen from 760 px, as the demo does; on phones it starts at the top.
- The portrait frames stop at 68 % (intro) and 58 % (About) of the screen height on wider screens, the demo's max-heights, with the 4:5 ratio kept.
- The dock badges in the footer stay at LogoBadge's default 28 px, the size of the cursor badge that docks into them; the demo's footer uses 24 px.
- The thumbnails go full width under 900 px, the breakpoint the other section layouts use; the demo uses 860 px.

## 5. What I could not check

- **The other parts' real code.** The tour engine, the effects and the interactions are still the foundation's stubs in this worktree. The heading reserve was checked through the driver's states, not under the real engine's typing; the skeleton CSS with D31 and the drag in motion were not seen.
- **The phone menu.** The specs open sections through the desktop nav and then resize, since the phone menu is a stub here.
- **Lighthouse** (round 4), browsers other than Chromium, real phones and a real screen reader: the headings' names were read from Playwright's and Chrome's accessibility trees only.
- **The look against the demo** was compared by eye on screenshots at the six widths; there is no pixel comparison.
