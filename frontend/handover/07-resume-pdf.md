# Handover 07: the résumé PDF

Written Tue 22 Dec 2026, about 22:40 IST, on branch `resume-pdf` in its own worktree; updated Wed 23 Dec 2026 after review 06 (../rohith-portfolio-review/06-resume-pdf-review.md), with the fixes and their checks in handover/08-resume-fixes.md. Paths are relative to the repo; `path:line` points at the line as committed at the base.

**Base:** `d73830c` (`d73830cbbfd07960c2e7bdc5b60ce3a5c57bafd3`), main's head, "Add the docs fix handover". **The ask:** Sheldon, 20:12 IST: "Now create a resume and add the resume to the button of download resume button ... the resume that should be formatted, ATS friendly, and ... all the current regulation should be there in it". The round 5 contract of 20:41 IST and the rulings of 21:5x IST after the plan review (../rohith-portfolio-review/05-round5-plan-review.md, S1 to S7) set what that means here. **Commits:** three below, then the one that adds this file, each with "Portfolio build <portfolio-build@localhost>" as author and committer. Nothing was pushed or fetched, no package was added (package-lock.json is unchanged), and no site route was added.

## 1. What was built

- **public/assets/resume.pdf**, one A4 page, the résumé of 02-CONTENT.md section 12 word for word, with the degree and school of 10.1 and the papers of 10.2. It is served at `/rohith-dharavathu-resume.pdf` (02-CONTENT.md:257, through next.config.ts's existing rewrite) and at `/assets/resume.pdf`, and every Download PDF button now ends on "Ready" with a real download, then "Download PDF" again (02-CONTENT.md:233).
- **`npm run resume:pdf`** (package.json, one line) runs scripts/resume-pdf/build.mjs. It builds the page from content/site.ts and content/parts/recruiter-view.ts (resume.mjs), prints it with Playwright's Chromium as a tagged A4 PDF and sets its author (render.mjs, pdf-info.mjs), prints the same page once on US Letter and counts its pages, runs 21 checks on the PDF's own bytes (checks.mjs), and has Apple's PDFKit read it again (pdfkit-text.swift, through the /usr/bin/swift macOS ships). It writes nothing if any of that fails, and leaves the file alone when only its dates would change.
- **scripts/pdf-text.mjs** reads a PDF's text layer with no package: zlib for the streams, the fonts' ToUnicode maps (bfchar and both bfrange forms), simple-font encodings, ActualText spans, form XObjects, classic cross-reference tables and incremental updates. Beyond the pages' glyphs it reads every string and name of every object and trailer, the XMP metadata and every comment, and it accounts for every stream and for the bytes between the objects. It throws on anything it does not read (a cross-reference or object stream, an encrypted or hybrid file, an annotation's appearance stream, an embedded file, a JavaScript stream, a form XObject no page draws, forms nested more than 8 deep, stray bytes between the objects), and counts a glyph whose text it cannot read as unmapped, so a scan never passes on text it did not read. Images are pixels, which it does not read. PDFKit, the second reader, gives the same 2,999 characters for the résumé.
- **`npm run check:output`** now decodes every PDF under public/ with it. The banned-topic rules run on the page text and on all the other text in the file (document information, link addresses, outlines, annotations, form fields, structure-tree alternate text, XMP metadata, comments), white space collapsed first; the number rule runs on the page text only. A PDF the reader throws on, or a glyph whose text it cannot read, is a finding; images are counted in the pass line.
- **Tests:** tests/unit/recruiter-resume-pdf.test.ts (33 tests) holds the PDF to site.ts; tests/unit/scan.test.ts gains 66 PDF tests; tests/e2e/recruiter-download.spec.ts waits for the real download wherever it waited for "PDF coming soon" (section 4).

## 2. The PDF

| Fact | Value |
| --- | --- |
| Path, size, sha256 | public/assets/resume.pdf, 74,770 bytes, `462ac48d3a26c9cc4134f0a63d30f71771fb4e599a6c01232d629938978d8167` (rebuilt on 23 Dec 2026 at 01:29 IST; the file of 22 Dec was 74,769 bytes, `3afaec2f67ebc717d8fee665016698c4cb17b7fc5162acfc25ac29ad78d2d693`) |
| Pages | 1 on A4 (594.96 × 841.92 pt). Printed again on US Letter (612 × 792 pt): 1 page, the same text, nothing written |
| Text | 47 lines, 2,999 characters with white space collapsed; the list markers are drawn shapes, so the text layer holds only the words |
| Fonts | AAAAAA+Arial-BoldMT and BAAAAA+ArialMT, Type0 with CIDFontType2 descendants, embedded as TrueType subsets (FontFile2), ligatures off, every glyph mapped to text |
| Type | The name 18 pt, headings 12 pt, job titles 10.5 pt, everything else 10 pt (Chromium's scaling reads 10 pt as 9.9975; the check allows 0.01 pt) |
| Colour | One fill for all text, 0.0863 0.0863 0.2471, the brief's ink #16163F (01-PRODUCT-BRIEF.md:79), 17.2:1 on white |
| Drawn marks | The text from 15.2 to 262.9 mm from the top and 12.7 to 196.5 mm from the left; the seven heading rules from 12.7 to 197.1 mm. On the page Chromium writes, 209.889 × 297.011 mm, every mark is at least half an inch from every edge (12.77 mm on the right), and inside a US Letter page whether printed from the top or centred |
| Links | mailto:rohith.dharavathu.112@gmail.com, https://www.linkedin.com/in/rohithdharavathu, https://github.com/rohithdharavathu, each also written out in the text |
| Metadata | Title "Rohith Dharavathu · Résumé" (02-CONTENT.md:34), Author "Rohith Dharavathu", Lang en; tagged (MarkInfo Marked, StructTreeRoot), DisplayDocTitle on; PDF 1.4; Creator and Producer as Chromium writes them (its user agent with HeadlessChrome/161.0.0.0, and "Skia/PDF m161"); no XMP |

The text layer, line by line, as scripts/pdf-text.mjs reads it (PDFKit reads the same words in the same order):

```
Rohith Dharavathu
rohith.dharavathu.112@gmail.com | https://www.linkedin.com/in/rohithdharavathu
https://github.com/rohithdharavathu | Bengaluru, India
Summary
I build ML and LLM systems that run in production.
At HDFC Bank I work on WhatsApp banking, which reaches 10M+ people a month.
Experience
Data Scientist, HDFC Bank | Digital Journeys & WhatsApp Banking. Jan 2026 to present, Bengaluru
Built QMon, an LLM judge on Qwen 3.5 that labels complaint, query and request closures as adequate, inadequate
or inconclusive. It flags the roughly 40% of closures that were inadequate under the old rule-based checks and
sends the 15% it can't call to manual review; resolution turnaround fell 2% and CQS closures rose 17%.
Built PACE, a Python and PySpark platform that picks WhatsApp cohorts, applies the filters, builds the API payload
for Axiom and Sprinklr, and schedules each segment by its past interaction rate, with no manual steps. Monthly
active users went from 9.2M to 10M–12M, interaction rate from 7% to 11% and retention from 36% to 44%;
targeting now goes out 2 hours after the data refresh instead of the next day.
Software Product Engineer, AI/ML, Trianz | Sep 2024 to Dec 2025, Bengaluru
Architected Adaptive LMS, a closed-loop multi-agent system (planner, retriever, assessor) on LangChain, deployed
on AWS ECS with Azure DevOps CI/CD.
Built agentic RAG over learner proficiency data: it updates a knowledge graph and routes each learner to the next
piece of content, which cut course-completion cycles by 35%.
Recognised as the top internal AI innovation across the engineering org.
Projects
NL-to-SQL agent | HDFC Bank, proof of concept
Plain-English questions to SQL on Databricks. LangGraph, verified SQL blocks in ChromaDB, Claude Haiku and
Sonnet, an MCP gateway with 263 tools, and human checkpoints.
PaperQA2 eval harness | In progress
Tests PaperQA2 on 10 papers with 30 hand-labelled questions, traces six stages in Langfuse to find where each
wrong answer lost its evidence, and A/B tests retrieval depth.
Job Ops | Personal tool
A daily GitHub Actions pipeline that searches job sources, filters and scores roles against my profile, and shows the
best matches first on a Next.js site.
This portfolio | Live
Built with Claude subagents, Codex and Gemini; the tour on the full site replays how.
Education
B.Tech, Computer Science and Engineering (AI) | Amrita Vishwa Vidyapeetham, 2024
Skills
Agents: LangGraph, LangChain, MCP, Claude API, Qwen
Retrieval: pgvector, ChromaDB, BM25, knowledge graphs
Evaluation: LLM-as-judge, golden sets, Langfuse, A/B tests
Data: Python, PySpark, SQL, Databricks
Shipping: AWS ECS, Azure DevOps, FastAPI, GitHub Actions, Vercel, Railway
Publications
Detection of Mental Illness from Social Media Text | IEEE ICCCNT 2024, IIT Mandi
An Empirical Comparative Study of ML Algorithms for Telugu News Classification | Springer, ICACECS 2023
Comparative Analysis of Speech Synthesis Models | Springer, SSCI 2023
Interests
Painting and photography.
```

**The author and its update.** Chromium writes the title, the creator, the producer and the dates but no author, so scripts/resume-pdf/pdf-info.mjs appends one incremental update: object 1, Chromium's own information object, written again at byte 74,252 with the same values plus Author; a cross-reference section of one 20-byte entry (`1 1`, `0000074252 00000 n `); and a trailer with `/Size 148`, `/Root 139 0 R` and `/Info 1 0 R` as in Chromium's trailer, `/Prev 71211`, the start of Chromium's own table, then `startxref 74659`. Chromium's trailer has no other key; setInfo refuses one it would drop. The check "the author set by one appended update" (`updateProblems`) tests each of those against the file, and fails on a single stray byte after %%EOF. scripts/pdf-text.mjs follows both sections, and PDFKit reads the author. The title and language come from the page's `<title>` and `<html lang>`.

## 3. The commits

| Commit | What it does | Files |
| --- | --- | --- |
| `9fa90b6` (`9fa90b6493465ee676e76015436ac4608aa75809`) | "Decode PDF text in check:output and scan it like page text" | scripts/pdf-text.mjs (new), scripts/check-built-output.mjs, tests/unit/scan.test.ts: 1,001 insertions, 8 deletions |
| `2c6995a` (`2c6995ad6134c5a84f775498b4b987ee0f06fdf9`) | "Add the résumé PDF generator: npm run resume:pdf" | scripts/resume-pdf/build.mjs, checks.mjs, pdf-info.mjs, pdfkit-text.swift, render.mjs, resume.mjs (all new), package.json (the `resume:pdf` line), content/parts/recruiter-view.ts (the three added headings): 556 insertions |
| `cdd3d65` (`cdd3d65c2ba554eb4b7cdeb778541f56095afb2f`) | "Add the résumé PDF and test every Download PDF button against it" | public/assets/resume.pdf (new, 74,769 bytes), tests/unit/recruiter-resume-pdf.test.ts (new), tests/e2e/recruiter-download.spec.ts: 296 insertions, 56 deletions |
| The commit that adds this file | This handover | handover/07-resume-pdf.md |

The PDF, its unit test and the e2e changes share a commit, so no commit has the PDF without the tests that expect it, or the other way round. content/site.ts, README.md, .kiro/, docs/, app/, components/, lib/ and next.config.ts are unchanged from the base. The fixes of 23 Dec after review 06 added `842c971`, `2f5d14f` and `91f3168`, and an update of this file; handover/08-resume-fixes.md lists them.

## 4. The checks

Each ran as its own command, one at a time, in the worktree on the tree committed as `cdd3d65` (the commits only staged files that were already in place). The time is when each finished. These are the runs of 22 Dec, before the fixes of 23 Dec rebuilt the PDF; the 74,769 bytes below are that file. handover/08-resume-fixes.md has the runs on the rebuilt file.

| Command | Exit | IST | Output |
| --- | --- | --- | --- |
| `npm run resume:pdf` | 0 | 22:14:56 | "wrote public/assets/resume.pdf (74769 bytes, A4 1 page (594.95996 x 841.91998 pt), US Letter 1 page (612 x 792 pt), 47 lines, fonts AAAAAA+Arial-BoldMT and BAAAAA+ArialMT); 21 checks passed; PDFKit reads the same text." |
| `npm run resume:pdf` | 0 | 22:16:48 | After the render moved into render.mjs: "public/assets/resume.pdf is up to date (...); 21 checks passed; PDFKit reads the same text, title and author." The same bytes again, so the output is stable |
| `npm run lint` | 0 | 22:19:19 | npm's two header lines and nothing else |
| `npm run typecheck` | 0 | 22:19:23 | The header and nothing else |
| `npm run test:unit` | 0 | 22:19:34 | "Test Files 9 passed (9)", "Tests 161 passed (161)": scan 38 (19 before), recruiter-resume-pdf 29 (new), search-match 23, effects-spiral 20, effects-particles 19, tour-motion 12, content 12, storage 5, recruiter-progress 3; none skipped |
| `npm run build:driver` | 0 | 22:20:47 | The driver build in .next-e2e |
| `E2E_PORT=4005 npm run test:e2e:driver` | 0 | 22:21:13 | "14 passed (19.2s)", served on 4105 (the port + 100) |
| `npm run build` | 0 | 22:21:24 | 8 static routes: /, /_not-found, /icon.svg, /opengraph-image, /resume, /resume/opengraph-image, /robots.txt, /sitemap.xml; the built /resume page carries `"available":true` |
| `npm run check:output` | 0 | 22:21:38 | "check:output passed on .next: 136 files scanned for banned topics (47 built, 89 source and docs), 2 binary .body file(s) skipped, public file names checked, 48 distinct numbers on 2 pages all found in 02-CONTENT.md, 1 PDF(s) under public/ decoded and scanned (1 page(s), 21 distinct numbers, all in 02-CONTENT.md), no test driver in the build." |
| `npm run check:js` | 0 | 22:21:39 | Baseline 136,735 bytes; the site's own share 33,110 bytes on / and 18,313 bytes on /resume, both within 150,000, as at the base |
| `npm run test:e2e` | 0 | 22:26:29 | "185 passed (4.7m)": 147 in chromium, 20 in tour, 18 in reduced-motion, none skipped. The base had 178 (140, 20, 18); recruiter-download.spec.ts went from 9 tests to 16 |

**The download tests** (tests/e2e/recruiter-download.spec.ts, all 16 ran and passed). Every test that waited for "PDF coming soon" now waits for "Ready", a download named rohith-dharavathu-resume.pdf from /rohith-dharavathu-resume.pdf whose bytes equal public/assets/resume.pdf, and "Download PDF" again, with exactly one file per run: from a click (with the timings kept: "Preparing PDF" within 100 ms, the fill 1,050 to 1,800 ms, "Ready" for at least 1,550 ms), a second click while it runs, a click after it ends, Enter, Space, arrival at /resume#download, /resume#download then Enter, a hash change, the polite live region, reduced motion, and the "Download PDF" item of the header's résumé menu (1440 × 900) and of the phone menu (390 × 844), each by mouse and by keyboard. The 404 test is now two tests: 200, application/pdf and the committed bytes on /rohith-dharavathu-resume.pdf and on /assets/resume.pdf. No `test.skip` is left. The fallback stays in the code (progress-sequence.ts, ProgressButton.tsx, `RESUME_PDF_AVAILABLE` in lib/routes.ts), covered by tests/unit/recruiter-progress.test.ts.

**The unit tests of the PDF** (tests/unit/recruiter-resume-pdf.test.ts): the text equals what content/site.ts makes; every fact in reading order with nothing between the facts but the vertical bar and the seven headings, in page order (both directions); the first line is `site.person.name`; one appended update with author, title and language; no `<table`, `grid`, `column`, `float`, `text-transform`, `position:`, `<img`, `<svg`, `<header` or `<footer` in the page's HTML; the 21 checks of scripts/resume-pdf/checks.mjs, one test each; PDFKit's reading; and a fresh render that must equal the committed file apart from its dates and take one page on US Letter. The fresh-render tests skip only where the Mac's Arial files are missing.

**Each new check fails on a planted breach** (a throwaway script at 22:20 IST, rendering variants and running checks.mjs): text in the blue #1A2DB8 failed "all text near-black" only; body type at 9.5 pt failed "no type under 10 pt" only; a "·" between contact items failed the "·" check and the exact-text check; the name with its period failed the exact-text check and "the name alone on the first line"; margins of 10 mm failed the margin check only; a planted line on the third topic of 02-CONTENT.md section 2 failed the exact-text and banned-topic checks; Chromium's own header and page number failed the exact-text, first-line, "·" and margin checks; a banned phrase in the author failed "title, author and language set" and the banned-topic check; the unchanged page failed none. At 22:20:19 a layout-only change (line height 1.2 to 1.21 in resume.mjs, then restored and compared byte for byte) failed "gives the committed file, apart from its dates" while the other 28 tests passed, so the staleness test catches a page change as well as a text change.

**The checker before and after**, on the same throwaway folder (a minimal build, 02-CONTENT.md, an empty README and public/assets/planted.pdf, printed by Chromium from two planted sentences: one on the second topic of 02-CONTENT.md section 2, and one with a number 02-CONTENT.md does not hold, 95), run again at 22:3x IST. The output, with each rule named by its topic:

- main `d73830c` (scripts/check-built-output.mjs at the base): exit 0, "check:output passed on .next": 2 files scanned for banned topics (1 built, 1 source and docs), 0 binary .body files skipped, public file names checked, 0 distinct numbers on 1 page, no test driver. It never opened the PDF.
- resume-pdf (this branch): exit 1, "check:output found 2 problem(s) in .next", both in public/assets/planted.pdf: the rule for the second topic, matched in the PDF's text, and "a number not in 02-CONTENT.md: 95".

tests/unit/scan.test.ts keeps both cases, and adds a banned phrase in the title (fails), a number in the metadata only (passes: the number rule reads page text), an allowed sentence broken across lines (passes: white space is collapsed first), text behind a bfchar and an offset bfrange, an array bfrange, an ActualText span over a glyph and an ActualText span with nothing drawn (each read, each failing the checker), a glyph with no Unicode mapping (fails) and a file it cannot read (fails).

## 5. Today's résumé rules: what the PDF meets, and where it departs on purpose

The guides, each first read between 21:00 and 21:10 IST and read again at 22:30 IST:

1. Jobscan, "The Anatomy of an ATS Friendly Resume Format (Checklist for 2026)": https://www.jobscan.co/blog/20-ats-friendly-resume-templates/
2. ResumeAdapter, "ATS Resume Formatting Rules 2026": https://www.resumeadapter.com/blog/ats-resume-formatting-rules-2026
3. National Careers Service (GOV.UK), "How to write a CV": https://nationalcareers.service.gov.uk/careers-advice/cv-sections

Also read at 21:0x IST, for what personal details to leave out, and not relied on for any rule below: the University of Denver's international student résumé guide (https://career.du.edu/resources/international-student-resume-guide/), James Madison University's résumé content page (https://www.jmu.edu/career/students/career-prep/resumes/content.shtml) and resumeguru.ai on personal details on an Indian résumé (https://www.resumeguru.ai/blog/personal-details-on-an-indian-resume). Indeed and jobsolv refused the fetch (403). The UVA and Buffalo pages named in review 05 were not read by me.

| Rule | Guide | The PDF | Checked by |
| --- | --- | --- | --- |
| A text-based PDF, not an image | 1, 2 | Selectable text, every glyph mapped, no images | checks "every glyph has its text", "no images"; PDFKit |
| One column, no tables, text boxes, grids or columns | 1, 2, 3 | One column in reading order; the HTML has none of them | the exact-text check; the HTML test |
| Nothing important in a header or footer | 1 | No header, footer or page number; name and contact are the first three lines of the page body | `displayHeaderFooter: false`; exact text; first-line and contact-line checks |
| Standard section headings | 1, 2, 3 | Summary, Experience, Projects, Education, Skills, Publications, Interests | the facts-and-headings test |
| A web-safe font, embedded | 1, 2, 3 | Arial, embedded as subsets, ligatures off | the font and ligature checks |
| Margins from 1 in down to 0.5 in | 1 | At least 12.7 mm (0.5 in) from every edge, for the text and the heading rules (12.77 mm on the right); 15 mm at the top | the margin check |
| Links written out in full | 2 | The email and the full LinkedIn and GitHub addresses (02-CONTENT.md:16-18) | the links check |
| Standard bullets, no icons or skill bars | 1, 2 | Round list markers drawn as shapes; no icons, no bars | the exact-text check (no stray characters) |
| A professional file name of letters and hyphens | 1, 3 | rohith-dharavathu-resume.pdf | the e2e download tests |
| Most recent experience first; two pages or fewer | 3, 1 | HDFC Bank, then Trianz; one page on A4 and on US Letter | the page-count checks |
| No age, date of birth, marital status or nationality | 3 | Only name, email, LinkedIn, GitHub and city | the personal-data check, on text and metadata |
| Dates in one form | 2 | Every date is "Mon YYYY" | the date check |

Where it departs on purpose:

- **No phone number.** Guide 3 lists one under contact details; 02-CONTENT.md:26 bans it.
- **No objective, and no "what you hope to do".** Guide 3's introduction asks for it; 02-CONTENT.md:25, the third topic of section 2, rules that out, and guide 2 calls "Objective" outdated. The Summary is the two sentences of section 12's About.
- **Dates and the degree as 02-CONTENT.md writes them.** "Jan 2026 to present" and "Sep 2024 to Dec 2025" sit in the line after the title, with "to" and a lowercase "present"; guide 2 prefers "Mar 2023 – Present" on the right. "B.Tech, Computer Science and Engineering (AI)" stays as written.
- **Body type 10 pt, headings 12 pt.** Guide 3 asks for 11 pt or bigger; guides 1 and 2 give 10 to 12 pt for the body and 14 to 16 or 14 to 18 pt for headings. Measured at 22:3x IST: body 10.5 pt makes the US Letter print two pages, 11 pt makes both A4 and Letter two pages, and 14 pt headings make Letter two pages. The ruling allows 10 pt and asks for one page, so it stays 10 and 12.
- **No "Email:" or "LinkedIn:" labels.** Guide 2 suggests text labels in place of icons; ruling 3 asks for the full addresses, which name themselves, and every added word has to be listed.
- **No portfolio URL and no legal or consent line**, by ruling. The "This portfolio" project and "the tour on the full site replays how" stay, as section 12 has them.
- **Ink, not the recruiter view's blue.** On screen /resume is blue on white (01-PRODUCT-BRIEF.md:87); the PDF is all #16163F, by ruling 3.

## 6. Words the PDF adds, and odd lines kept word for word

**Added words:** the headings Summary, Publications and Interests, in content/parts/recruiter-view.ts as `pdfSummary`, `pdfPublications` and `pdfInterests`. Section 12 calls those parts About, Research and Off the clock; Experience, Projects, Education and Skills are site.ts's own headings (`site.recruiter.headings`). Beside them, a vertical bar with a space on each side stands where 02-CONTENT.md has "·" or a list: between a title and its line, between the contact items, between degree and school, between a paper and its venue. The colons after the skill groups are 02-CONTENT.md's. Nothing else is added; the unit test fails on any other word.

**Odd lines, kept as section 12 writes them:**

- "This portfolio | Live" (the meta "Live").
- "Built with Claude subagents, Codex and Gemini; the tour on the full site replays how." The PDF names no site address.
- "Digital Journeys & WhatsApp Banking. Jan 2026 to present, Bengaluru": a full stop inside the line.
- "PaperQA2 eval harness | In progress".
- "Recognised" and "hand-labelled", in British spelling.
- The papers drop the year in front ("2024 · ") because section 12 asks for the title, then the venue (02-CONTENT.md:217); each venue carries its year.
- The name is "Rohith Dharavathu", without the period of the big name on /resume (`site.recruiter.name`, content/site.ts:762).

## 7. For the integrator: D55 and the lines it changes

I did not edit these files (ruling 1). Each "Before" is the line at `d73830c`; each "After" is the proposed line.

### .kiro/specs/portfolio/decisions.md: a new row after :60 (D54)

```
| D55 | The résumé PDF (brief section 12; 02-CONTENT.md sections 12 and 15). Asked by Sheldon on 22 Dec 2026 at 20:12 IST: a formatted, ATS-friendly résumé behind every Download PDF button that meets today's résumé rules. `npm run resume:pdf` (scripts/resume-pdf/build.mjs) prints public/assets/resume.pdf from content/site.ts with Playwright's Chromium: 02-CONTENT.md section 12 word for word, with the degree and school of 10.1 and the papers of 10.2, title then venue; one column in reading order; the name alone on the first line (person.name, without the period of the big name on /resume); the email, the full LinkedIn and GitHub addresses (02-CONTENT.md:16-18) and "Bengaluru, India" under it, in the page body; the headings Summary, Experience, Projects, Education, Skills, Publications and Interests, of which Summary, Publications and Interests are the only words added (content/parts/recruiter-view.ts); a vertical bar where 02-CONTENT.md has "·"; Arial at 10 pt or more (headings 12 pt, the name 18 pt), all in the ink #16163F; text and heading rules at least half an inch from every edge of the page Chromium writes (594.96 × 841.92 pt); no tables, grids, columns, images, header, footer or page number; one A4 page that also prints on one US Letter page; title "Rohith Dharavathu · Résumé" (02-CONTENT.md:34), language en, author Rohith Dharavathu (one incremental update, which refuses a trailer key it would drop), tagged. No phone number (02-CONTENT.md:26), no objective (02-CONTENT.md:25), no portfolio URL, no legal line; dates and the degree as 02-CONTENT.md writes them. The build writes nothing unless the checks in scripts/resume-pdf/checks.mjs pass and, on a Mac with /usr/bin/swift, Apple's PDFKit reads the same text; tests/unit/recruiter-resume-pdf.test.ts fails until it is rerun after a change to site.ts or the page. check:output decodes every PDF under public/ with scripts/pdf-text.mjs, with no package added: the banned rules run on its page text and on all its other text (every string and name of its objects and trailers, its XMP metadata, its comments), the number rule on its page text, and a PDF it cannot read in full fails: the reader throws on anything it does not read (an annotation's appearance stream, an embedded file or an encrypted file, for example), and a glyph whose text it cannot read is a finding. Images are pixels, which no scan reads; check:output counts them. Amends D12: /rohith-dharavathu-resume.pdf and /assets/resume.pdf answer 200 application/pdf and are inside checklist item 9, and every Download PDF button ends on "Ready" with the download; the "PDF coming soon" fallback stays in the code, covered by tests/unit/recruiter-progress.test.ts. Amends D19: PDFs under public/ are scanned. | Sheldon's request of 22 Dec 2026, 20:12 IST; the round 5 contract of 20:41 IST and its rulings of 21:5x IST after the plan review (review 05, S1 to S7) | scripts/resume-pdf/; scripts/pdf-text.mjs; scripts/check-built-output.mjs; public/assets/resume.pdf; content/parts/recruiter-view.ts; tests/unit/recruiter-resume-pdf.test.ts; tests/unit/scan.test.ts; tests/e2e/recruiter-download.spec.ts |
```

### .kiro/specs/portfolio/decisions.md:18 (D12)

Before:

```
| D12 | PDF and gallery. "PDF coming soon" is in content/site.ts as a brief section 12 string. The serving path is ready: dropping public/assets/resume.pdf in and rebuilding is the only change (next.config.ts rewrites /rohith-dharavathu-resume.pdf to it and sets NEXT_PUBLIC_HAS_RESUME_PDF). Until the file exists the PDF route returns 404 and is outside checklist item 9. Paintings are cropped to the painted canvas; painting-01 to 02 and photo-01 to 05 follow the upload file numbers; the originals and the colour portrait live in assets-originals/, outside public/. | Ruling 8, P12, P13 | next.config.ts; lib/routes.ts; scripts/crop-paintings.mjs; content/site.ts assets |
```

After:

```
| D12 | PDF and gallery. "PDF coming soon" is in content/site.ts as a brief section 12 string. The serving path is ready: dropping public/assets/resume.pdf in and rebuilding is the only change (next.config.ts rewrites /rohith-dharavathu-resume.pdf to it and sets NEXT_PUBLIC_HAS_RESUME_PDF). Until the file exists the PDF route returns 404 and is outside checklist item 9. Paintings are cropped to the painted canvas; painting-01 to 02 and photo-01 to 05 follow the upload file numbers; the originals and the colour portrait live in assets-originals/, outside public/. Amended by D55: the file is in the repo, made by `npm run resume:pdf`, so the PDF route answers 200 and is inside checklist item 9; the fallback stays in the code. | Ruling 8, P12, P13 | next.config.ts; lib/routes.ts; scripts/crop-paintings.mjs; content/site.ts assets |
```

### .kiro/specs/portfolio/decisions.md:25 (D19)

Before:

```
| D19 | Scans. `npm run check:output` scans the built pages, RSC payloads, chunks and metadata files, the site source (comments included) and the names of served files for the banned topics, with phrase rules and an allowlist of exact Content.md sentences; .kiro/ is not scanned and the demo is never added. It also checks that every number in the rendered text appears in Content.md, apart from the generated gallery counts and "Section n of 4". Amended by D47: the Open Graph and Twitter image tags' address, type and size stay out of the number scan, and a `.body` file holding a NUL byte is skipped. | P5 | scripts/check-built-output.mjs, scripts/banned-patterns.mjs, scripts/scan-text.mjs, tests/unit/scan.test.ts |
```

After:

```
| D19 | Scans. `npm run check:output` scans the built pages, RSC payloads, chunks and metadata files, the site source (comments included) and the names of served files for the banned topics, with phrase rules and an allowlist of exact Content.md sentences; .kiro/ is not scanned and the demo is never added. It also checks that every number in the rendered text appears in Content.md, apart from the generated gallery counts and "Section n of 4". Amended by D47: the Open Graph and Twitter image tags' address, type and size stay out of the number scan, and a `.body` file holding a NUL byte is skipped. Amended by D55: the page text and all the other text of every PDF under public/ (every string and name of its objects, XMP metadata, comments) are decoded and scanned, a PDF with anything the reader does not read fails, and the number rule reads each PDF's page text. | P5 | scripts/check-built-output.mjs, scripts/banned-patterns.mjs, scripts/scan-text.mjs, scripts/pdf-text.mjs, tests/unit/scan.test.ts |
```

### The decision count: design.md:3, requirements.md:3, tasks.md:3

Each of the three lines, under .kiro/specs/portfolio/, says "D1 to D54"; each becomes "D1 to D55". Nothing else in them changes.

### .kiro/specs/portfolio/design.md:27

Before:

```
| `/rohith-dharavathu-resume.pdf` | Rewrite to /assets/resume.pdf | 404 until public/assets/resume.pdf exists (D12) |
```

After:

```
| `/rohith-dharavathu-resume.pdf` | Rewrite to /assets/resume.pdf | The one-page résumé PDF, public/assets/resume.pdf, made by `npm run resume:pdf`; every Download PDF button downloads it (D12, D55) |
```

### .kiro/specs/portfolio/design.md: a new Assets row before :157 (assets-originals/)

```
| public/assets/resume.pdf | `npm run resume:pdf` (scripts/resume-pdf/), from content/site.ts | One A4 page, tagged, Arial subsets; committed, and rebuilt when the résumé's text in site.ts changes, which tests/unit/recruiter-resume-pdf.test.ts enforces (D55) |
```

### .kiro/specs/portfolio/design.md:163 and :165

Before (:163):

```
| `npm run test:unit` | content transcription, writing rules, banned list on all strings, asset files, registry, storage, the scanners themselves |
```

After (:163):

```
| `npm run test:unit` | content transcription, writing rules, banned list on all strings, asset files, registry, storage, the scanners themselves, the résumé PDF against content/site.ts (D55) |
```

Before (:165):

```
| `npm run check:output` | banned topics and unknown numbers in the build, the source, README.md and docs/parts/ (D19, D44); the number scan leaves out the Open Graph and Twitter image tags' address, type and size and keeps their alt text, and a `.body` file holding a NUL byte (a prerendered image) is skipped and counted (D47); fails if the test-only driver is in the build (D28) |
```

After (:165):

```
| `npm run check:output` | banned topics and unknown numbers in the build, the source, README.md and docs/parts/ (D19, D44); the number scan leaves out the Open Graph and Twitter image tags' address, type and size and keeps their alt text, and a `.body` file holding a NUL byte (a prerendered image) is skipped and counted (D47); every PDF under public/ is decoded, its page text and all its other text (every string and name of its objects, XMP metadata, comments) scanned for banned topics and its page text for numbers, and a PDF with anything the reader does not read fails; its images are counted (D55); fails if the test-only driver is in the build (D28) |
```

### .kiro/specs/portfolio/requirements.md:86

Before:

```
2. /rohith-dharavathu-resume.pdf is outside this item until the PDF exists (D12).
```

After:

```
2. /rohith-dharavathu-resume.pdf and /assets/resume.pdf SHALL answer 200 with application/pdf and the bytes of public/assets/resume.pdf (D55, amending D12; tests/e2e/recruiter-download.spec.ts).
```

### .kiro/specs/portfolio/tasks.md:79, :80, :215, and a line after :219

Before (:79):

```
| `scripts/*` | Scans, JS budget and baseline, painting crop |
```

After (:79):

```
| `scripts/*` | Scans and the PDF text reader, JS budget and baseline, painting crop, the résumé PDF build (`scripts/resume-pdf/`, D55) |
```

Before (:80):

```
| `public/assets/**`, `assets-originals/**` | Images |
```

After (:80):

```
| `public/assets/**`, `assets-originals/**` | Images, and the résumé PDF that `npm run resume:pdf` writes (D55) |
```

Before (:215):

```
- [ ] RV2. Download PDF (6) in progress-sequence.ts and styles/recruiter-view.css: widen, fill over 1.1 s, "Ready", download, back; ends on "PDF coming soon" while no PDF exists; `/resume#download` starts it.
```

After (:215):

```
- [ ] RV2. Download PDF (6) in progress-sequence.ts and styles/recruiter-view.css: widen, fill over 1.1 s, "Ready", download, back; a build without the PDF ends on "PDF coming soon"; `/resume#download` starts it.
```

New line after :219 (RV6):

```
- [ ] RV7. The résumé PDF (D55): `npm run resume:pdf` writes public/assets/resume.pdf from content/site.ts; tests/unit/recruiter-resume-pdf.test.ts holds it to site.ts, tests/e2e/recruiter-download.spec.ts downloads it from every Download PDF button.
```

tests/unit/recruiter-resume-pdf.test.ts already falls under the Recruiter view's `tests/unit/recruiter-*.test.ts` (tasks.md:90), and tests/unit/scan.test.ts under the integrator's row at :78.

### README.md:15, :51 and :53

Added after review 06 (S2, S3): `npm run test:unit` now starts Chromium (tests/unit/scan.test.ts prints PDFs with it, and tests/unit/recruiter-resume-pdf.test.ts renders the page again), and the PDF is not one of the images `content/site.ts` lists.

Before (:15):

```
npx playwright install chromium   # once, for the end-to-end tests
```

After (:15):

```
npx playwright install chromium   # once, for the unit and end-to-end tests
```

Before (:51):

```
## Replacing images and adding the PDF
```

After (:51):

```
## Replacing images and rebuilding the PDF
```

Before (:53):

```
All files are listed in `content/site.ts` under `assets`, with their pixel sizes; `npm run test:unit` checks each file against its size.
```

After (:53):

```
The images in `public/assets/` are listed in `content/site.ts` under `assets`, with their pixel sizes; `npm run test:unit` checks each file against its size. The résumé PDF, `public/assets/resume.pdf`, is not listed there: `npm run resume:pdf` makes it (see below).
```

### README.md:32, :34, :60, :73 and :123

After (:32), the `npm run test:unit` row:

```
| `npm run test:unit` | Content copied word for word from `02-CONTENT.md`, the writing rules for self-written text, the banned list on every string, the image files, the section registry, saved-choice storage and the scanners, and the résumé PDF against `content/site.ts` (rerun `npm run resume:pdf` when that fails) |
```

After (:34), the `npm run check:output` row:

```
| `npm run check:output` | Scans the build, the source, this README and `docs/parts/` for the topics `02-CONTENT.md` section 2 bans, skipping only route bodies that hold binary data, such as the two Open Graph images, and saying how many it skipped; checks every number on the pages appears in `02-CONTENT.md`, apart from the image address, type and size in the Open Graph and Twitter image tags, whose alt text is still checked (decision D47); decodes every PDF under `public/` and scans its page text and all its other text (document information, link addresses, outlines, annotations, form fields, alternate text, XMP metadata, comments) for those topics and its page text for numbers, failing a PDF with anything it cannot read and counting its images, whose pixels it does not read (decision D55); and fails if the test-only driver is in the build |
```

Before (:60):

```
- **Résumé PDF:** put the file at `public/assets/resume.pdf` and rebuild. It is then served at `/rohith-dharavathu-resume.pdf` and every Download PDF button downloads it; until then the button ends on "PDF coming soon".
```

After (:60):

```
- **Résumé PDF:** `public/assets/resume.pdf` is made from `content/site.ts` by `npm run resume:pdf` (scripts/resume-pdf/; it needs a Mac, for the system's Arial). It writes nothing unless the PDF passes its checks: one A4 page that also prints on one US Letter page, exactly the résumé's text, type of 10 pt or more, and the banned-topic and number rules. Run it after changing the résumé's text in `content/site.ts`, then rebuild; `npm run test:unit` fails until you do. The file is served at `/rohith-dharavathu-resume.pdf` and every Download PDF button downloads it; a build without it ends the button on "PDF coming soon".
```

After (:73), the interaction 6 row:

```
| 6 | Button to progress | Recruiter view | components/recruiter-view/progress-sequence.ts (the phases and their times); styles/recruiter-view.css (the look of each phase) | On /resume, click Download PDF, or open /resume#download. The button widens into a rounded bar and fills over 1.1 s with "Preparing PDF", then shows "Ready", downloads public/assets/resume.pdf as rohith-dharavathu-resume.pdf and returns to "Download PDF". The "Download PDF" item of the header's résumé menu and of the phone menu opens /resume#download. A build without the PDF ends on "PDF coming soon". Tested in tests/e2e/recruiter-download.spec.ts and tests/unit/recruiter-progress.test.ts. |
```

After (:123), the `scripts/` row:

```
| `scripts/` | The output scan and the PDF text reader it uses, the JavaScript budget and its baseline, the painting crop, the résumé PDF build (`scripts/resume-pdf/`) |
```

README.md:39, the dated line, is the integrator's to rewrite from its own run; this branch's counts are in section 4.

### docs/parts/recruiter-view.md:9

Not on my file list, so here as text. After:

```
| 6 | Button to progress | components/recruiter-view/progress-sequence.ts (the phases and their times); styles/recruiter-view.css (the look of each phase) | done | On /resume, click Download PDF, or open /resume#download. The button widens into a rounded bar and fills over 1.1 s with "Preparing PDF", then shows "Ready", downloads public/assets/resume.pdf as rohith-dharavathu-resume.pdf and returns to "Download PDF". The "Download PDF" item of the header's résumé menu and of the phone menu opens /resume#download. A build without the PDF ends on "PDF coming soon". Tested in tests/e2e/recruiter-download.spec.ts and tests/unit/recruiter-progress.test.ts. |
```

## 8. The preview

- From about 22:28 IST on 22 Dec, `npm run start -- --port 4103` from the worktree (node pid 83665) served the .next build of 22:21 IST, made from the tree committed as `cdd3d65`. At 22:29 IST: `/` answered 200 (55,070 bytes), `/resume` 200, `/rohith-dharavathu-resume.pdf` and `/assets/resume.pdf` 200 application/pdf, 74,769 bytes, sha256 `3afaec2f...` as committed then.
- On 23 Dec at about 01:37 IST it was stopped before the build of the fixes, and it is down now; handover/08-resume-fixes.md says why and gives the command that starts it again.
- Sheldon's server on 127.0.0.1:3000 (pid 60228) was not touched. The e2e runs used 4104 and 4105, and stopped their own servers.

## 9. Left alone

- content/site.ts, README.md, docs/parts/recruiter-view.md, everything in .kiro/, the other handovers and package-lock.json (ruling 1; section 7 has the text for the docs).
- tests/e2e/interactions-header.spec.ts:276-277 picks its last label by whether public/assets/resume.pdf exists. With the PDF committed it waits for "Ready" and passed; it is not on my file list, so the branch stays for the Interactions owner to drop.
- The fallback code: components/recruiter-view/progress-sequence.ts, components/ui/ProgressButton.tsx, `RESUME_PDF_AVAILABLE` in lib/routes.ts and next.config.ts.
- The Creator and Producer values Chromium writes.

## 10. What I could not check

- No real applicant tracking system parsed the file. Two independent readers did: scripts/pdf-text.mjs and Apple's PDFKit, which agree on every word and its order.
- No other viewer opened it (Acrobat, Chrome's PDF viewer, pdf.js); only PDFKit, and a PNG render of the page by sips that I looked at.
- The build on a machine without the Mac's Arial: build.mjs then exits 2 (a `shortcut:` comment says so) and the two fresh-render unit tests skip.
- Printing on paper. The 3.75 mm is the headroom of the build's own US Letter render, not of a print: laid out on a Letter page, the résumé's last line ends 262.95 mm from the top, and Letter's bottom margin starts at 266.70 mm. That is less than one more body line (12 pt, 4.2 mm), so a longer text in site.ts can push the Letter render to two pages; the build then refuses to write and says so. Someone printing the A4 file on Letter paper never meets this number: with fit to page it scales by 0.94, and at actual size only blank margin falls off (review 06, N6).
- A new Playwright or Chromium version changes the bytes: the fresh-render test then fails until `npm run resume:pdf` is run again.
- Lighthouse was not run.
