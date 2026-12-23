# README rows: Recruiter view

Owned by the Recruiter view part. The integrator copies these rows into the README tables at merge. Keep one row per item; set Status to "done" once the item works in the running site, and say in Notes how to see it.

## Interactions (brief section 8)

| # | Interaction | File | Status | Notes |
| --- | --- | --- | --- | --- |
| 6 | Button to progress | components/recruiter-view/progress-sequence.ts (the phases and their times); styles/recruiter-view.css (the look of each phase) | done | On /resume, click Download PDF, or open /resume#download. The button widens into a rounded bar and fills over 1.1 s with "Preparing PDF", then shows "Ready", downloads public/assets/resume.pdf as rohith-dharavathu-resume.pdf and returns to "Download PDF". The "Download PDF" item of the header's résumé menu and of the phone menu opens /resume#download. A build without the PDF ends on "PDF coming soon". Tested in tests/e2e/recruiter-download.spec.ts and tests/unit/recruiter-progress.test.ts. |

## UX laws (brief section 9)

| Law | Where it shows (brief) | File | Status | Notes |
| --- | --- | --- | --- | --- |
| Occam's razor | No skill bars, no decoration that says nothing | app/resume/page.tsx | done | The résumé is text, 1 px blue rules and the photo. The five skill groups are plain lists, and the only ornaments are the oval "Résumé" tag and the cursor mark the brief asks for. |

## Other README notes

- **The recruiter view** (`/resume`, app/resume/page.tsx and styles/recruiter-view.css): the top bar is its only header (decision D6). On phones the switch and "Switch to the full site" share a row and Download PDF has the row below, so the button can widen without pushing anything; from 760 px all three share one row. The two columns sit side by side from 900 px.
- **Printing:** printing /resume gives one page on A4 or US Letter, with the top bar and the "Take the tour" footer hidden; tests/e2e/recruiter-print.spec.ts checks both paper sizes from a desktop and a phone-sized window.
- **Open Graph image:** app/opengraph-image.tsx (for "/") and app/resume/opengraph-image.tsx (for /resume) both render components/recruiter-view/open-graph/image.tsx at build time: a 1200 x 630 PNG with the name in Schibsted Grotesk 900 beside public/assets/photo-bw.jpg. Replace the photo and rebuild to update it. The font is the TTF next to that file, with its SIL Open Font License in OFL.txt; it is read from disk because next/og cannot read WOFF2 and bundles only Geist Regular.
- **Sitemap and robots:** app/sitemap.ts lists "/" and /resume on the live address in 02-CONTENT.md section 1; app/robots.ts lets every page be indexed and points to the sitemap.
