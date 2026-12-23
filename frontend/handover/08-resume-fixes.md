# Handover 08: the résumé fixes from review 06

Written Wed 23 Dec 2026, about 01:48 IST, on branch `resume-pdf` in its own worktree. Paths are relative to the repo; `path:line` points at the line as committed at `9437373`, whose code is that of `91f3168`. The head of the branch is the commit that adds this file, on `9437373`.

**Base:** `4867459` (`48674596c39ded6c024b731cae9d1d75130f329d`), the résumé handover. **The review:** ../rohith-portfolio-review/06-resume-pdf-review.md (415 lines, sha256 `3181eb954a55d241e7ef4fd0d855d55158f8ee981e9aa9cd38f0e6012f9dffac`, checked before reading), verdict GO WITH CHANGES, read in full; its raw reads in ../rohith-portfolio-review/raw/06-resume-pdf/ were read and never written. **The rulings:** 1 to 11 of the seed of 00:2x IST, the hold on heavy runs of 00:3x IST, the go rule of about 00:58 IST, the doc-text ruling of 01:1x IST and the preview answer of 01:4x IST. **Commits:** four below, then the one that adds this file, each with "Portfolio build <portfolio-build@localhost>" as author and committer. Nothing was pushed or fetched, no package was added, and content/site.ts, README.md, decisions.md, docs/ and .kiro/ are unchanged.

| Commit | What it does | Files (added and deleted lines, `git show --numstat`) |
| --- | --- | --- |
| `842c971` (`842c971e8fddbd413d128fce63ca3700f6b64a5a`) | "Read every place a PDF can hold text, or fail the scan" (ruling 1) | scripts/pdf-text.mjs +300 −44; scripts/check-built-output.mjs +13 −8; tests/unit/scan.test.ts +177 −10 |
| `2f5d14f` (`2f5d14fe5acefffad483a1d716f047e34c6c1b45`) | "Refuse a trailer key the author update would drop" (ruling 3) | scripts/resume-pdf/pdf-info.mjs +18 −3; tests/unit/recruiter-resume-pdf.test.ts +42 −1 |
| `91f3168` (`91f3168748d9048ccc7b2bd441af041d1c3ed7ef`) | "Keep the heading rules half an inch from the page edge" (ruling 2) | scripts/resume-pdf/resume.mjs +21 −7; scripts/resume-pdf/checks.mjs +14 −8; tests/unit/recruiter-resume-pdf.test.ts +22 −6; public/assets/resume.pdf (rebuilt) |
| `9437373` (`94373730b88c865fa2523c16e5aaae87a08dedd6`) | "Update the résumé handover for the fixes" (rulings 4 and 5, and the doc-text ruling) | handover/07-resume-pdf.md +63 −31 |
| The commit that adds this file | This handover | handover/08-resume-fixes.md |

## 1. What started the heavy runs

Rule (a) of the go rule. From 00:59:05 to 01:26:42 IST I read the portrait chat's log, ../rohith-portfolio-review/design/05-portrait/raw/pairs-quiet/pairs.log, about every 2 minutes (its time with `stat`, the clock with `date`, each call sleeping at most 90 seconds): its newest "counted" entry stayed at 3, 2 and 2 while it logged "wait: load" lines every 15 seconds or so. At 01:28:36 IST, with the file last changed at 01:27:39, its newest "counted" entry was:

```
01:27:34 pair 13 390x844 dpr3 cpu4: ink p95 2.3 max 16.8 load 5.81->5.84; colour p95 1.7 max 16.8 load 5.84->6.34 quiet pass; counted {"1728x1084 dpr2 cpu4":3,"1728x1084 dpr1 cpu4":3,"390x844 dpr3 cpu4":3}
```

followed by `01:27:39 end after 52 min: {"1728x1084 dpr2 cpu4":3,"1728x1084 dpr1 cpu4":3,"390x844 dpr3 cpu4":3}`. All three rows showed 3, so the heavy runs started at 01:28:5x IST. Before that only edits, `node --check` and light Node scripts with no browser ran. Nothing was written in that folder, and 127.0.0.1:3000, 4101 and 4102 were left alone.

## 2. Ruling 1 (S1): no text in a PDF under public/ passes check:output unseen

### What the reader does now

Besides each page's glyphs, scripts/pdf-text.mjs reads every other place text can sit, or throws, and check:output reports a PDF it throws on as one "whose text could not be read, so it was not scanned".

| Place | Now | Where |
| --- | --- | --- |
| Every string and name of every object any cross-reference section lists, versions an update replaced included: outline titles, annotation /Contents and /T, form-field /V and /TU, structure-tree /Alt, /ActualText, /E and /T, action strings (Launch /F, JavaScript /JS, GoToR /F, URI), page labels, optional-content names, the document information | Read and scanned | `accountFor`, scripts/pdf-text.mjs:850, through `textsOf`, :500 |
| The trailers' strings and names, the binary /ID aside | Read and scanned | `accountFor` |
| A trailer with /Encrypt or /XRefStm | Throws | the `Document` constructor, :303 and :304 |
| XMP metadata on any object, not only the catalog's | Read and scanned | `accountFor` |
| Comments: in objects, content streams and cross-reference sections, and between objects | Read and scanned | `Lexer.skipSpace` keeps each one (:61); `accountFor` reads the bytes between objects (:906) |
| Inline marked-content properties in a content stream (/Alt, /E and the rest) | Read and scanned | `interpret`, BDC and DP (:774, :779) |
| Glyphs drawn under an ActualText | Their text is scanned too, and their unmapped glyphs still count | `endMarked`, :570 |
| A glyph whose text reads as '' (an unknown glyph name in a simple font with no ToUnicode, or a ToUnicode entry that maps to nothing) | Counted as unmapped, which check:output reports | :602 |
| Form XObjects nested more than 8 deep | Throws | `interpret`, :524 |
| A stream it does not read: an annotation's appearance stream, a form XObject no page draws, a tiling pattern, an embedded file, a JavaScript or XFA stream, any other stream it cannot place | Throws, naming the object | `accountFor`, with `describe`, :829 |
| A Type3 glyph procedure that draws text or an XObject | Throws; one that draws only shapes is read | `accountFor` |
| Bytes between objects that are not white space, a comment or `startxref`, such as an object no cross-reference table lists | Throws | `accountFor`, :906 |
| A stream whose data does not end with `endstream` where its /Length says, or an object that does not end with `endobj` | Throws | `parseAt`, :340, :358, :365 |
| Images | Pixels, which no scan reads; check:output counts them in its pass line | scripts/check-built-output.mjs:149 and :155 |

check:output (scripts/check-built-output.mjs:89-109) runs the banned-topic rules on the page text and on all that other text, white space collapsed, and the number rule on the page text only, as before. Its finding for glyphs it cannot read now says "PDF glyphs whose text cannot be read (no Unicode mapping, or a glyph name the reader does not know)" (:102). The committed résumé reads without a throw: its 5 streams are its page content, 2 font programs and 2 ToUnicode maps, and its bytes between objects are white space, comments and `startxref`.

### The claims the ruling asked to be true

- scripts/pdf-text.mjs:6-17 now says what it reads, what makes it throw, and "So a scan can never pass on text it did not read. Images are pixels: it lists them and reads nothing in them." Each place in the table above is read or throws, and the images are the one exception the comment names.
- scripts/check-built-output.mjs:89-95 keeps "A PDF whose text cannot be read in full is a finding" and "So a scan never passes on text it did not see", and now says how: the reader throws on anything it does not read, and an unreadable glyph counts as unmapped; images are counted.
- D55 (handover/07-resume-pdf.md:181) keeps "a PDF it cannot read in full fails" and adds what that means: the banned rules run on the page text and on all other text (every string and name of the objects and trailers, the XMP metadata, the comments), the reader throws on anything it does not read, and images, which no scan reads, are counted.

### The reviewer's probe script, before and after

Run unchanged: `node ../rohith-portfolio-review/raw/06-resume-pdf/probe-checker.mjs <worktree> <output>` (sha256 of the script `0d149b6f1fa18a71ce30bdb317661f69eb391c46619c86fcc6a4adb7ca188ceb`). Before: at 00:3x IST on `4867459`, into /private/tmp/resume-fixes-probes-before.txt, byte for byte the reviewer's output of 23:26 IST (both sha256 `2e826adb62eeb75746e0eccdd5caa5a6642907cd4b302778fa5ca549913d9157`). After: at 01:41:43 IST on the committed code, into /private/tmp/resume-fixes-probes-after.txt (sha256 `492649e4ae0ad66ce6e50328ecda7feee7a50c50ad641f991f630e332ff1632b`): every case prints FAILS, the control as before. Each probe plants a sentence on the third topic of 02-CONTENT.md section 2; the doc-text ruling keeps that sentence and the rule's label out of this file, so the output is given here case by case, each rule named by its topic.

| Probe | Before (`4867459`) | After (`842c971`) |
| --- | --- | --- |
| control: the phrase in the page text | FAILS: the rule for the third topic matches the page text | FAILS: the same |
| an outline (bookmark) title | PASSES: nothing found; page text "Hello" | FAILS: the rule for the third topic matches the other text |
| a text annotation (sticky note) /Contents | PASSES: nothing found | FAILS: the rule for the third topic matches the other text |
| a FreeText annotation drawn by its appearance stream | PASSES: nothing found | FAILS: the reader threw "object 8: an annotation's appearance stream, which this reader does not read" |
| a form field value (AcroForm /V) | PASSES: nothing found | FAILS: the rule for the third topic matches the other text |
| structure-tree alt text (/Alt on a Figure) | PASSES: nothing found | FAILS: the rule for the third topic matches the other text |
| a link whose address is a Launch action, not a URI | PASSES: nothing found | FAILS: the rule for the third topic matches the other text |
| a simple font with no ToUnicode and glyph names the reader does not know | PASSES: nothing found; page text "" | FAILS: 3 unmapped glyphs |
| a trailer naming a cross-reference stream (/XRefStm, a hybrid file) | PASSES: nothing found | FAILS: the reader threw "the trailer has /XRefStm: some objects are listed only in a cross-reference stream, which this reader does not follow" |
| a trailer naming an /Encrypt dictionary | PASSES: nothing found | FAILS: the reader threw "the trailer has /Encrypt: the file is encrypted, and this reader does not decrypt" |

Before: 1 FAILS, 9 PASSES. After: 10 FAILS, 0 PASSES.

### One hand-built PDF per case, scored by check:output

tests/unit/scan.test.ts, "PDFs under public/: every place text can sit": each case writes a hand-built PDF into a throwaway folder with a minimal build and runs scripts/check-built-output.mjs itself, as the bfchar and ActualText tests do. The 41 failing cases, each checking exit 1 and the finding:

1. The places review 06 named: an outline title; an outline title in UTF-16BE; a text annotation's /Contents; a FreeText annotation's appearance stream; a link's /Contents; a link's appearance stream; a form field value (/V); a form field tooltip (/TU); a form field's appearance stream; a structure element's /Alt, /ActualText, /E and /T (four cases); a Launch action's file; a JavaScript action run on opening; a JavaScript action in a stream; a GoToR action naming another file; a trailer naming /XRefStm; a trailer naming /Encrypt; glyph names the reader does not know, with no ToUnicode; a ToUnicode entry that maps a glyph to nothing; form XObjects nested 9 deep.
2. Nearby places: form XObjects nested 8 deep with the planted sentence in the last; a form XObject no page draws; marked-content /Alt and /E in the page (two cases); text drawn under an ActualText that says something else; text drawn under an empty ActualText; a comment in the page content, inside an object and between objects (three cases); an object no cross-reference table lists; a version of the Info dictionary that an update replaced; a stream longer than its /Length says; an embedded file; a page label; an optional content group name; a name that spells the planted sentence with #20; XMP metadata on the page; a Type3 glyph that draws text; a tiling pattern.

And 6 that must pass, read in full: a link with a URI action, as the résumé has; an outline with a harmless title; a structure element with harmless alternate text; a trailer with an /ID; a Type3 glyph that draws only shapes; an update that replaced a harmless Info dictionary. All 47 passed at 01:30:43 IST in the full unit run, and again alone at 01:41:15 IST (`npx vitest run tests/unit/scan.test.ts -t "every place text can sit"`: 47 passed, the file's other 38 skipped).

### The nearby inputs I tried beyond the probes

Before writing the tests I ran 39 inputs through `pdfScanText` and `findBanned` with a scratch script (/tmp/resume-fixes-work/try-inputs.mjs, removed with that folder), scored as the probe script scores. Most became the tests above. The results on the committed code:

| # | Input | Result |
| --- | --- | --- |
| 1 | control: the page text | FAILS: the rule for the third topic matches |
| 2 | clean file | PASSES: read in full, page text "Hello" |
| 3 | outline with a harmless title | PASSES: read in full, page text "Hello" |
| 4 | outline title with a third-topic sentence as UTF-16BE hex | FAILS: the rule for the third topic matches |
| 5 | link with a URI action (like the résumé) | PASSES: read in full, page text "Hello" |
| 6 | link with a third-topic sentence in /Contents | FAILS: the rule for the third topic matches |
| 7 | link with an appearance stream | FAILS: the reader threw "object 8: an annotation's appearance stream, which this reader does not read" |
| 8 | appearance with on and off states | FAILS: the reader threw "object 8: a form XObject that no page draws, which this reader does not read" |
| 9 | JavaScript action as a string, opened with the file | FAILS: the rule for the third topic matches |
| 10 | JavaScript action as a stream | FAILS: the reader threw "object 7: a JavaScript stream, which this reader does not read" |
| 11 | GoToR action to another file named with a third-topic sentence | FAILS: the rule for the third topic matches |
| 12 | embedded file | FAILS: the reader threw "object 8: an embedded file, which this reader does not read" |
| 13 | page labels with a third-topic sentence | FAILS: the rule for the third topic matches |
| 14 | optional content group named with a third-topic sentence | FAILS: the rule for the third topic matches |
| 15 | marked content with /Alt in the page | FAILS: the rule for the third topic matches |
| 16 | marked content with /E in the page | FAILS: the rule for the third topic matches |
| 17 | an ActualText that hides drawn text | FAILS: the rule for the third topic matches |
| 18 | an empty ActualText over drawn text | FAILS: the rule for the third topic matches |
| 19 | a comment in the page content | FAILS: the rule for the third topic matches |
| 20 | a comment inside an object | FAILS: the rule for the third topic matches |
| 21 | a comment between objects | FAILS: the rule for the third topic matches |
| 22 | a comment after %%EOF | FAILS: the reader threw "no startxref at the end of the file" |
| 23 | text after %%EOF that is not a comment | FAILS: the reader threw "no startxref at the end of the file" |
| 24 | an object no cross-reference table lists | FAILS: the reader threw "the file has bytes outside its objects at byte 58, which this reader does not read" |
| 25 | an old Info, replaced by an update, holding a third-topic sentence | FAILS: the rule for the third topic matches |
| 26 | a stream shorter than its /Length says | FAILS: the reader threw "object 5: its stream does not end where its /Length says" |
| 27 | a stream longer than its /Length says | FAILS: the reader threw "object 5: its stream does not end where its /Length says" |
| 28 | a Type3 font whose glyphs only draw shapes | PASSES: read in full, page text "a" |
| 29 | a Type3 glyph that draws text | FAILS: the reader threw "object 7: a Type3 glyph that draws text or an XObject, which this reader does not read" |
| 30 | a tiling pattern | FAILS: the reader threw "object 7: a tiling pattern, which this reader does not read" |
| 31 | XMP metadata on the page, with a third-topic sentence | FAILS: the rule for the third topic matches |
| 32 | a name spelling a third-topic sentence with #20 | FAILS: the rule for the third topic matches |
| 33 | a form XObject in the resources that no page draws | FAILS: the reader threw "object 7: a form XObject that no page draws, which this reader does not read" |
| 34 | forms nested 8 deep, a third-topic sentence at the bottom | FAILS: the rule for the third topic matches |
| 35 | forms nested 9 deep | FAILS: the reader threw "form XObjects nested more than 8 deep are not read" |
| 36 | a ToUnicode that maps a glyph to nothing | FAILS: 1 glyph(s) unmapped |
| 37 | the same update with the old Info harmless | PASSES: read in full, page text "Hello" |
| 38 | a ToUnicode that maps every glyph | PASSES: read in full, page text "a" |
| 39 | a trailer with a harmless /ID | PASSES: read in full, page text "Hello" |

Two of these fail in a way worth knowing: anything after the last %%EOF, even a comment, makes the file unreadable (rows 22 and 23), because the reader wants `startxref` and %%EOF at the very end. That is stricter than viewers, and safe.

## 3. Ruling 2 (N1): every mark half an inch from every edge

- scripts/resume-pdf/resume.mjs:21: `A4_WIDTH_MM = (594.96 * 25.4) / 72`, the 209.889 mm Chromium writes for an A4 page that it lays out 210 mm wide.
- resume.mjs:31: the right margin is `HALF_INCH_MM + (210 - A4_WIDTH_MM) + PX_MM` (13.076 mm): the half inch, the 0.111 mm the page is narrower than 210 mm, and one CSS pixel (0.265 mm). Chromium drew each rule a whole number of pixels wide and wider than its box: 698 px for a box of 697.70 px in the old file, 697 px for a box of 696.28 px in the new one, so it rounds up. With the width correction alone (12.811 mm) the box would be 697.28 px and the rule, rounded the same way (inferred from those two cases), 698 px, ending 12.51 mm from the edge again.
- resume.mjs:41: `LETTER_SAFE.rightMm = A4_WIDTH_MM - HALF_INCH_MM`, 197.189 mm.
- scripts/pdf-text.mjs: the interpreter keeps the bounds of every painted path (`m`, `l`, `c`, `v`, `y` and `re`, painted by `f`, `F`, `f*`, `S`, `s`, `B`, `B*`, `b` or `b*`; a path ended by `n` is a clip, not a mark), returned per page as `marks` (:551, :649).
- scripts/resume-pdf/checks.mjs:70 and :120: the margin check now covers the text lines and the drawn marks, with 0.01 pt of slack for Chromium's matrices (:20) instead of 0.5 pt. Run on the old file at 00:4x IST it failed on the seven rules alone (ending at 197.379 mm) and passed the other 20 checks.

The old and the new file:

| | Before (22 Dec) | After (23 Dec, `91f3168`) |
| --- | --- | --- |
| Bytes, sha256 | 74,769, `3afaec2f67ebc717d8fee665016698c4cb17b7fc5162acfc25ac29ad78d2d693` | 74,770, `462ac48d3a26c9cc4134f0a63d30f71771fb4e599a6c01232d629938978d8167` |
| Pages | 1 A4 page (594.96 × 841.92 pt); the Letter render 1 page | the same |
| Lines | 47 | 47, the same words and the same breaks |
| Clip of the content box, from the content stream | 12.700 to 197.301 mm across | 12.700 to 196.929 mm across |
| The seven heading rules, from the content stream | 698 px wide, 12.700 to 197.379 mm, 12.509 mm from the right edge (cut at the clip, 12.588 mm) | 697 px wide, 12.700 to 197.115 mm, 12.774 mm from the right edge |
| Margins of everything drawn, text and rules (scripts/pdf-text.mjs) | left 12.700, right 12.509, top 15.154, bottom 34.061 mm | left 12.700, right 12.774, top 15.154, bottom 34.061 mm |
| Widest text line | ends at 196.486 mm (13.403 mm from the edge) | the same |
| Update offsets | Chromium's table at 71210, new Info at 74251, update at 74658 | 71211, 74252, 74659 |

The proof the ruling asked for, read at 01:30:22 IST by a one-off script (written in the worktree as a dot-file, run once, removed):

- The 47 lines are identical in order, old against new, read with scripts/pdf-text.mjs, and identical again read with Apple's PDFKit (scripts/resume-pdf/pdfkit-text.swift); PDFKit's 47 lines of the new file equal the reader's.
- The content stream, inflated with zlib in that script, not through scripts/pdf-text.mjs: the seven filled rectangles under the headings end at 197.115 mm, at or left of 197.19 mm.
- The A4 file is one page (the build's check, and PDFKit). The build's US Letter render is one page of 47 lines; its last line, "Painting and photography.", ends 262.95 mm from the top, 3.75 mm above Letter's bottom margin at 266.70 mm.

The margin check reads the paths, so the build now refuses a rule that strays past a margin.

## 4. Ruling 3 (N2): the update's trailer drops no key silently

- scripts/resume-pdf/pdf-info.mjs:34: `setInfo` refuses a trailer with any key other than /Size, /Root, /Info and /Prev, naming it: "setInfo: the trailer also has /ID, which the update would drop". It writes those four keys only (`WRITTEN`, :22); `namesIn` (:19) finds the trailer's names. I chose the refusal over carrying keys: a carried /Encrypt or /XRefStm would be wrong in the update, and the refusal names what to handle.
- pdf-info.mjs:81: `updateProblems`, which the build runs on the written file, also reports a key of Chromium's trailer that the update's trailer lacks.
- Tests on hand-made trailers, in tests/unit/recruiter-resume-pdf.test.ts: a trailer of /Size, /Root and /Info gives an update with no problems and a readable author; a trailer with an /ID makes `setInfo` throw with that message; an update written by hand without the /ID of the trailer before it is reported as "the update's trailer drops /ID of Chromium's trailer", and the same update over a trailer without /ID reports nothing.
- Chromium's trailer today holds /Size 148, /Root 139 0 R and /Info 1 0 R only, so the rebuilt file's update is as before, one byte later.

## 5. Ruling 4: handover 07's text

Line numbers in handover/07-resume-pdf.md at `9437373`:

- :23 (N9): "role lines 10.5 pt" became "job titles 10.5 pt".
- :181, D55 (N10): "and, on a Mac with /usr/bin/swift, Apple's PDFKit reads the same text". D55 also now says that the text and the heading rules keep half an inch from every edge of the page Chromium writes, that the author update refuses a trailer key it would drop, and what check:output reads and throws on (section 2).
- :428 (N6): the Letter line says it measures the build's own US Letter render, 262.95 mm against 266.70 mm, 3.75 mm, less than one body line, and that a reader printing the A4 file never meets it.
- The numbers N1 changed: the size and sha256 (:19, with the old file's beside them); the drawn marks, rules included (:25); the update's offsets 74,252, 71211 and 74659 (:81); the margins row of section 5 (:142).
- Also: the header (:3) says the file was updated on 23 Dec; the reader and check:output paragraphs of section 1 (:11, :12) and the test counts (:13); a pointer to these commits (:92); a note that section 4's runs are those of 22 Dec (:96); and section 8 (:413), which says 4103 was stopped for the rebuild.

## 6. Ruling 5: the README rows, and every section 7 row checked again

New in handover 07 section 7, under "README.md:15, :51 and :53" (:322):

- README.md:15 (S2): "# once, for the end-to-end tests" becomes "# once, for the unit and end-to-end tests".
- README.md:51: "## Replacing images and adding the PDF" becomes "## Replacing images and rebuilding the PDF". The final check's static tool matches only `^## Replacing images` (final/tools/static/s5-readme.mjs:48), and no other line names the old heading: the only one at `d73830c`, README.md:73, is rewritten by its own row.
- README.md:53 (S3): S3's After, word for word.

The Afters that said more than the code did now say what it does: D55 (:181), D19 (:209), design.md:165 (:259) and README.md:34 (:373). A script read every Before block against `git show d73830c:<file>` at its line, and counted the cells of every After against its base line (outside backticks). Its output, at 01:40:27 IST:

```
Before .kiro/specs/portfolio/decisions.md:18 MATCHES the line at d73830c
After  .kiro/specs/portfolio/decisions.md:18 cells 5 vs base 5 OK
Before .kiro/specs/portfolio/decisions.md:25 MATCHES the line at d73830c
After  .kiro/specs/portfolio/decisions.md:25 cells 5 vs base 5 OK
Before .kiro/specs/portfolio/design.md:27 MATCHES the line at d73830c
After  .kiro/specs/portfolio/design.md:27 cells 4 vs base 4 OK
Before .kiro/specs/portfolio/design.md:163 MATCHES the line at d73830c
After  .kiro/specs/portfolio/design.md:163 cells 3 vs base 3 OK
Before .kiro/specs/portfolio/design.md:165 MATCHES the line at d73830c
After  .kiro/specs/portfolio/design.md:165 cells 3 vs base 3 OK
Before .kiro/specs/portfolio/requirements.md:86 MATCHES the line at d73830c
After  .kiro/specs/portfolio/requirements.md:86 cells 0 vs base 0 OK
Before .kiro/specs/portfolio/tasks.md:79 MATCHES the line at d73830c
After  .kiro/specs/portfolio/tasks.md:79 cells 3 vs base 3 OK
Before .kiro/specs/portfolio/tasks.md:80 MATCHES the line at d73830c
After  .kiro/specs/portfolio/tasks.md:80 cells 3 vs base 3 OK
Before .kiro/specs/portfolio/tasks.md:215 MATCHES the line at d73830c
After  .kiro/specs/portfolio/tasks.md:215 cells 0 vs base 0 OK
Before README.md:15 MATCHES the line at d73830c
After  README.md:15 cells 0 vs base 0 OK
Before README.md:51 MATCHES the line at d73830c
After  README.md:51 cells 0 vs base 0 OK
Before README.md:53 MATCHES the line at d73830c
After  README.md:53 cells 0 vs base 0 OK
After  README.md:32 cells 3 vs base 3 OK
After  README.md:34 cells 3 vs base 3 OK
Before README.md:60 MATCHES the line at d73830c
After  README.md:60 cells 0 vs base 0 OK
After  README.md:73 cells 6 vs base 6 OK
After  README.md:123 cells 3 vs base 3 OK
13 Before blocks; 17 After blocks checked
```

Run again at 01:47:37 IST on handover 07 as committed in `9437373`: the same output, byte for byte. docs/parts/recruiter-view.md:9, whose heading the script does not parse, has 6 cells in its After as in its base line.

The rows with no Before (the new D55 row, the new Assets row of design.md, RV7, the three "D1 to D55" lines and docs/parts/recruiter-view.md:9) were read against the code by hand. Each holds for the code at `91f3168`: D12's After (the route answers 200 and the fallback stays), design.md:27, :163 and the Assets row, requirements.md:86 (tests/e2e/recruiter-download.spec.ts checks 200, application/pdf and the bytes on both routes), tasks.md:79, :80, :215 and RV7, README.md:32, :60, :73 and :123, and docs/parts/recruiter-view.md:9.

## 7. The doc-text ruling: no banned-topic match outside the five files

At `4867459` handover 07 matched the rules of scripts/banned-patterns.mjs at :116 (the third topic), :118 and :126-127 (the second topic) and :160 (the third topic). They now name each topic by its number in 02-CONTENT.md section 2, as D48 does: :116 says "a planted line on the third topic", :118 "two planted sentences: one on the second topic ..., and one with a number 02-CONTENT.md does not hold, 95", :120-121 give the checker's output in words with its exit codes, counts and file name, and :153 says the third topic rules the objective out. "No phone number" stays, as the ruling allows. This file follows the same rule: the probe output and the nearby inputs above name the rule by its topic.

The scan, read-only, every rule of scripts/banned-patterns.mjs at every occurrence over every tracked, changed and new file except the five D48 lists (decisions.md:54), after the allowed sentences are cut as `findBanned` cuts them. A binary file (a NUL byte, or an image or font extension) is checked by its name only, as the final check's S1 tool does; the PDF is checked by its decoded text. The script is in the appendix. The command, run at 01:46:11 IST with this file written and not yet committed, and again at 01:48:56 IST on its final text with the same output byte for byte:

```
cd /Users/balakrts/.kiro/crew/workspace/rohith-portfolio-resume-pdf && mise exec -- node /tmp/resume-fixes-work/scan-tree.mjs /Users/balakrts/.kiro/crew/workspace/rohith-portfolio-resume-pdf; echo "exit $?"
190 tracked, changed and new files (189 tracked, 1 new), the five D48 allows left out; 169 scanned as text, 1 PDF(s) by their decoded text, 15 binary file(s) by name only.
No match.
exit 0
```

## 8. The chain

Each step ran alone, in the worktree, on the tree committed as `91f3168` (the commits were made after the runs and changed no file; `git diff 91f3168 -- . ':!handover'` is empty). The time is when each step finished.

| Step | Exit | IST | Result |
| --- | --- | --- | --- |
| `npm run lint` | 0 | 01:29:12 | npm's header lines only: no problem |
| `npm run typecheck` | 0 | 01:29:14 | the header only: no error |
| `npm run test:unit`, before the rebuild | 1 | 01:29:31 | 3 failed, 209 passed (212), all 3 in tests/unit/recruiter-resume-pdf.test.ts and all from the stale file: "draws the seven heading rules and five list markers half an inch or more inside the A4 page", "text and drawn marks at least half an inch from every edge, and inside a US Letter page too", "gives the committed file, apart from its dates (rebuild with npm run resume:pdf if this fails)" |
| `npm run resume:pdf` | 0 | 01:29:47 | "wrote public/assets/resume.pdf (74770 bytes, A4 1 page (594.95996 x 841.91998 pt), US Letter 1 page (612 x 792 pt), 47 lines, fonts AAAAAA+Arial-BoldMT and BAAAAA+ArialMT); 21 checks passed; PDFKit reads the same text, title and author." |
| The comparison of section 3 | 0 | 01:30:22 | 47 lines identical with both readers; rules end at 197.115 mm; Letter 1 page, 3.75 mm to spare |
| `npm run test:unit` | 0 | 01:30:43 | "Test Files 9 passed (9)", "Tests 212 passed (212)", none skipped: scan 85 (38 before), recruiter-resume-pdf 33 (29 before), search-match 23, effects-spiral 20, effects-particles 19, tour-motion 12, content 12, storage 5, recruiter-progress 3 |
| `npm run check:output` | 0 | 01:30:54 | On the .next build of 22 Dec 22:21 (no code these fixes change goes into it): "check:output passed on .next: 136 files scanned for banned topics (47 built, 89 source and docs), 2 binary .body file(s) skipped, public file names checked, 48 distinct numbers on 2 pages all found in 02-CONTENT.md, 1 PDF(s) under public/ decoded and scanned (1 page(s), 21 distinct numbers, all in 02-CONTENT.md; 0 image(s), whose pixels no scan reads), no test driver in the build." |
| `npx playwright test tests/e2e/recruiter-download.spec.ts` | 0 | 01:31:35 | "16 passed (33.1s)" on port 4104, on the tree of `91f3168` with public/assets/resume.pdf sha256 `462ac48d3a26c9cc4134f0a63d30f71771fb4e599a6c01232d629938978d8167`; the spec compares every download and both routes' bodies with that file |
| `npm run test:e2e` | 0 | 01:36:24 | "185 passed (4.6m)": 147 in chromium, 20 in tour, 18 in reduced-motion, none skipped |
| `npm run build` | 0 | 01:37:34 | 8 static routes; the built /resume page carries `"available":true`; .next/BUILD_ID 01:37:34 |
| `npm run check:output` | 0 | 01:37:42 | On the new build: the same line as at 01:30:54 |
| `npm run check:js` | 0 | 01:37:42 | baseline 136,735 bytes; the site's own share 33,110 bytes on / and 18,313 bytes on /resume, both within 150,000 |

Not run: `npm run build:driver` and the driver specs. Ruling 7 does not list them, and no file the driver build reads changed (the fixes touch scripts/, tests/ and public/assets/resume.pdf only).

## 9. The preview on 127.0.0.1:4103

127.0.0.1:4103 has been down since about 01:37 IST, when I stopped my own preview, node pid 83665 (started at about 22:28 IST on 22 Dec), so that `npm run build` could replace the .next it served. The restart was refused: the bash tool answered that the command "appears to be a development server command" and named `control_bash_process`, which this chat does not have; started with `run_in_background`, it was refused the same way. I did not start it by any other route, as ruled. For anyone who wants the preview, in a terminal:

```
cd /Users/balakrts/.kiro/crew/workspace/rohith-portfolio-resume-pdf && mise exec -- npm run start -- --port 4103
```

It serves the build of 01:37:34 IST, made from the tree of `91f3168`, on 127.0.0.1 only. The new bytes were checked instead by the download spec at 01:31:35 IST (section 8), which ran on that tree and that PDF. Sheldon's server on 127.0.0.1:3000 (pid 60228) and the portrait chat's 4101, 4102 and 4111 were not touched; the e2e runs used 4104 and stopped their own server.

## 10. Not done, and what I could not check

- 4103 is down (section 9).
- The chain ran on the final tree only. The two commits before `91f3168` were not built or tested on their own. `842c971` changes the reader and the checker only, and the 22 Dec PDF passed its 21 checks with the new reader, so it should pass; `2f5d14f` adds the guard and its tests and leaves the PDF as it was.
- The rule that an update's trailer carries the earlier trailer's keys (PDF 1.7, section 7.5.6, cited by review 06 from memory) was not read; the guard refuses such a key instead of carrying it, so the build does not depend on it.
- That Chromium rounds a rule's width up is inferred from two measurements (section 3).
- Images in a PDF under public/ are pixels, which no scan reads; check:output counts them, and the résumé has none.
- scripts/check-built-output.mjs ends with `process.exit(1)` straight after its findings. My own scan script lost lines that way on a pipe on this Mac until it set `process.exitCode` instead; check:output's short findings arrived whole in every run here. It is unchanged, as it was on main.
- As before: no real applicant tracking system parsed the file, no viewer but PDFKit opened it, and the build needs the Mac's Arial.

Scratch: /tmp/resume-fixes-work (the plan, the logs, the drafts and the scratch scripts) was removed after this file was written. The two probe outputs stay at the paths in section 2.

## Appendix: the scan script of section 7

```
// Read-only: every rule of scripts/banned-patterns.mjs, at every occurrence, over every tracked,
// changed and new file of the worktree except the five D48 allows (decisions.md:54), after the
// allowed sentences are cut, as findBanned cuts them. Text files are read as UTF-8; a binary file
// (a NUL byte, or an image, font or PDF extension) is not scanned as text, as the final check's
// S1 tool does, but a PDF's decoded text is (scripts/pdf-text.mjs). File names are scanned too.
// Usage: node scan-tree.mjs <worktree> [extra files...]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , root, ...extra] = process.argv;
const { RULES, ALLOWED } = await import(pathToFileURL(join(root, 'scripts', 'banned-patterns.mjs')).href);
const { pdfScanText } = await import(pathToFileURL(join(root, 'scripts', 'pdf-text.mjs')).href);
const FIVE = ['.kiro/steering/01-PRODUCT-BRIEF.md', '.kiro/steering/02-CONTENT.md', 'scripts/banned-patterns.mjs', 'tests/unit/scan.test.ts', 'components/recruiter-view/open-graph/OFL.txt'];
const git = (args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
const tracked = git(['ls-files', '-z']).split('\0').filter(Boolean);
const untracked = git(['ls-files', '-z', '--others', '--exclude-standard']).split('\0').filter(Boolean);
const files = [...new Set([...tracked, ...untracked])].filter((f) => existsSync(join(root, f)));

/** Every match of every rule in `text`, with its line. */
function matches(text) {
  let rest = text;
  for (const sentence of ALLOWED) rest = rest.split(sentence).join(' ');
  const out = [];
  for (const [i, rule] of RULES.entries()) {
    const pattern = new RegExp(rule.pattern.source, rule.pattern.flags.includes('g') ? rule.pattern.flags : `${rule.pattern.flags}g`);
    for (const m of rest.matchAll(pattern)) out.push({ rule: i + 1, line: rest.slice(0, m.index).split('\n').length, match: m[0] });
  }
  return out;
}

const hits = [];
let text = 0;
let binary = 0;
let pdfs = 0;
for (const file of [...files.filter((f) => !FIVE.includes(f)), ...extra]) {
  const path = file.startsWith('/') ? file : join(root, file);
  for (const m of matches(basename(file))) hits.push({ file, where: 'file name', ...m });
  const bytes = readFileSync(path);
  if (/\.pdf$/i.test(file)) {
    pdfs += 1;
    const { text: pageText, meta } = pdfScanText(bytes);
    for (const m of matches(`${pageText}\n${meta}`)) hits.push({ file, where: 'decoded PDF text', ...m });
  } else if (bytes.includes(0) || /\.(jpe?g|png|gif|webp|ico|ttf|otf|woff2?)$/i.test(file)) binary += 1;
  else {
    text += 1;
    for (const m of matches(bytes.toString('utf8'))) hits.push({ file, ...m });
  }
}
console.log(`${files.length} tracked, changed and new files (${tracked.length} tracked, ${untracked.length} new), the five D48 allows left out; ${text} scanned as text, ${pdfs} PDF(s) by their decoded text, ${binary} binary file(s) by name only${extra.length ? `; plus ${extra.length} file(s) named on the command line` : ''}.`);
for (const h of hits) console.log(`MATCH ${h.file}:${h.line}${h.where ? ` (${h.where})` : ''} rule ${h.rule} (02-CONTENT.md section 2, topic list): "${h.match}"`);
console.log(hits.length ? `${hits.length} match(es).` : 'No match.');
// exitCode, not exit(): exit() can cut off output still being written to a pipe.
process.exitCode = hits.length ? 1 : 0;
```
