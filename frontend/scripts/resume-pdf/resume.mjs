// The résumé PDF's content and page (02-CONTENT.md section 12, with 10.1 and 10.2 where it
// points to them), built from content/site.ts and content/parts/recruiter-view.ts. Pure: it
// takes `site` and `strings` and returns data and an HTML string, so the build script and the
// unit tests share one source of the text. The page is never served: scripts/resume-pdf/build.mjs
// renders it with Playwright's Chromium into public/assets/resume.pdf.
//
// Layout for applicant tracking systems: one column in reading order; the name alone on the
// first line and the contact details under it, in the page body; standard section headings;
// near-black text in Arial at 10 pt or more, ligatures off; no images, icons, tables, grids or
// columns, no page header, footer or page number; links written out as their full addresses.

/** Half an inch, the smallest margin, in mm. */
const HALF_INCH_MM = 12.7;
/** One CSS pixel in mm. */
const PX_MM = 25.4 / 96;
/**
 * The width of the A4 page Chromium writes: 594.96 pt, which is 209.889 mm, not 210. It lays the
 * page out 210 mm wide, so a right margin measured from 210 mm lands 0.111 mm nearer the paper's
 * edge than it says.
 */
export const A4_WIDTH_MM = (594.96 * 25.4) / 72;

/**
 * The page: the committed file is A4; the same page is also rendered once on US Letter, where it
 * must fit one page too. Every mark, text and heading rules alike, keeps at least half an inch
 * (12.7 mm) from every edge. The right margin is taken from the page's real width, plus one CSS
 * pixel: Chromium can round a rule's width up past its box by less than a pixel.
 */
export const PAGE = {
  size: 'A4',
  marginMm: { top: 15, right: HALF_INCH_MM + (210 - A4_WIDTH_MM) + PX_MM, bottom: HALF_INCH_MM, left: HALF_INCH_MM },
};

/**
 * Where text and drawn marks may sit, in mm from the A4 page's top left corner. US Letter is
 * 215.9 x 279.4 mm. Printed at full size on Letter, from the top edge, the A4 page loses its bottom
 * 17.6 mm; printed centred, 8.8 mm at the top and at the bottom. A block from 15 mm to 273 mm from
 * the top keeps at least 6 mm of paper around it either way, and the A4 width fits inside Letter's.
 * Left and right, it keeps half an inch from the edges of the A4 page as Chromium writes it.
 */
export const LETTER_SAFE = { topMm: 15, bottomMm: 273, leftMm: HALF_INCH_MM, rightMm: A4_WIDTH_MM - HALF_INCH_MM };

/** Arial, the font the guides name first, from the Mac's system fonts; embedded as subsets. */
export const FONTS = {
  regular: '/System/Library/Fonts/Supplemental/Arial.ttf',
  bold: '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
};

const SEPARATOR = ' | ';

/**
 * The résumé as blocks in reading order. Each block is one paragraph-level element with its
 * text in segments; `bold` and `href` style a segment, and `nowrap` keeps it on one line.
 */
export function resumeModel(site, strings) {
  const r = site.recruiter;
  // The email and the two profile addresses in full (Content.md section 1), then the city.
  const contact = [
    { text: r.contact.email, href: `mailto:${r.contact.email}` },
    { text: r.contact.linkedin.href, href: r.contact.linkedin.href },
    { text: r.contact.github.href, href: r.contact.github.href },
    { text: r.contact.location },
  ];
  // Two contact lines, two items each, so no line ends on a separator.
  const contactLine = (items) => ({
    kind: 'contact',
    segments: items.flatMap((item, i) => [...(i ? [{ text: SEPARATOR }] : []), { text: item.text, href: item.href, nowrap: true }]),
  });
  const blocks = [
    { kind: 'name', segments: [{ text: site.person.name }] },
    contactLine(contact.slice(0, 2)),
    contactLine(contact.slice(2)),
    { kind: 'heading', segments: [{ text: strings.pdfSummary }] },
    // One sentence a line. Wrapped at the page width, the summary's second line held only
    // "people a month.", and Apple's PDFKit then read that line before the first.
    {
      kind: 'paragraph',
      segments: r.about
        .split(/(?<=\.) (?=[A-Z])/)
        .flatMap((sentence, i) => [...(i ? [{ text: ' ', lineBreak: true }] : []), { text: sentence }]),
    },
    { kind: 'heading', segments: [{ text: r.headings.experience }] },
  ];
  for (const role of r.experience) {
    blocks.push({
      kind: 'role',
      segments: [{ text: role.title, bold: true }, { text: SEPARATOR }, { text: role.meta }],
    });
    blocks.push({ kind: 'bullets', items: role.bullets.map((bullet) => [{ text: bullet }]) });
  }
  blocks.push({ kind: 'heading', segments: [{ text: r.headings.projects }] });
  for (const project of r.projects) {
    blocks.push({
      kind: 'project',
      segments: [{ text: project.title, bold: true }, { text: SEPARATOR }, { text: project.meta }],
    });
    blocks.push({ kind: 'paragraph', segments: [{ text: project.text }] });
  }
  blocks.push({ kind: 'heading', segments: [{ text: r.headings.education }] });
  blocks.push({
    kind: 'line',
    segments: [{ text: site.about.education.degree, bold: true }, { text: SEPARATOR }, { text: site.about.education.school }],
  });
  blocks.push({ kind: 'heading', segments: [{ text: r.headings.skills }] });
  for (const skill of r.skills) {
    blocks.push({ kind: 'line', segments: [{ text: `${skill.group}: `, bold: true }, { text: skill.items }] });
  }
  blocks.push({ kind: 'heading', segments: [{ text: strings.pdfPublications }] });
  for (const paper of site.about.papers.items) {
    blocks.push({ kind: 'line', segments: [{ text: paper.title, bold: true }, { text: SEPARATOR }, { text: paper.venue }] });
  }
  blocks.push({ kind: 'heading', segments: [{ text: strings.pdfInterests }] });
  blocks.push({ kind: 'paragraph', segments: [{ text: r.offTheClock }] });

  return {
    lang: 'en',
    title: site.meta.resumeTitle,
    author: site.person.name,
    blocks,
    links: contact.filter((item) => item.href).map((item) => item.href),
  };
}

/** The text the page shows, one line per paragraph or bullet, in reading order. */
export function modelLines(model) {
  return model.blocks.flatMap((block) =>
    block.kind === 'bullets'
      ? block.items.map((segments) => segments.map((s) => s.text).join(''))
      : [block.segments.map((s) => s.text).join('')],
  );
}

/** Whitespace folded to single spaces, the way text extracted from a PDF is compared. */
export function normalize(text) {
  return text.replace(/\s+/g, ' ').trim();
}

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Words that hold a hyphen, a dash or a slash ("rule-based", "10M–12M", "CI/CD") never break
 * across lines, so every line break falls on a space and the text reads back exactly.
 */
function words(text) {
  return text
    .split(/(\s+)/)
    .map((part) => (/[-–/]/.test(part) && !/\s/.test(part) ? `<span class="nw">${escape(part)}</span>` : escape(part)))
    .join('');
}

function segmentHtml(segment) {
  if (segment.lineBreak) return '<br>';
  const inner = segment.nowrap ? `<span class="nw">${escape(segment.text)}</span>` : words(segment.text);
  const styled = segment.bold ? `<b>${inner}</b>` : inner;
  return segment.href ? `<a href="${escape(segment.href)}">${styled}</a>` : styled;
}

const segmentsHtml = (segments) => segments.map(segmentHtml).join('');

const TAGS = { name: 'h1', heading: 'h2', role: 'h3', paragraph: 'p', project: 'p', line: 'p', contact: 'p' };

/**
 * The page as HTML, with both Arial files inlined as data: URLs so nothing is fetched. `size` is
 * the CSS page size: 'A4' for the file, 'Letter' for the one-page check on US Letter.
 */
export function resumeHtml(model, fonts, size = PAGE.size) {
  const { top, right, bottom, left } = PAGE.marginMm;
  const body = model.blocks
    .map((block) => {
      if (block.kind === 'bullets') return `<ul>${block.items.map((segments) => `<li>${segmentsHtml(segments)}</li>`).join('')}</ul>`;
      const tag = TAGS[block.kind];
      return `<${tag} class="${block.kind}">${segmentsHtml(block.segments)}</${tag}>`;
    })
    .join('\n');
  return `<!doctype html>
<html lang="${model.lang}">
<head>
<meta charset="utf-8">
<title>${escape(model.title)}</title>
<style>
@font-face { font-family: 'Resume Arial'; font-weight: 400; src: url(data:font/ttf;base64,${fonts.regular.toString('base64')}) format('truetype'); }
@font-face { font-family: 'Resume Arial'; font-weight: 700; src: url(data:font/ttf;base64,${fonts.bold.toString('base64')}) format('truetype'); }
@page { size: ${size}; margin: ${top}mm ${right}mm ${bottom}mm ${left}mm; }
* { box-sizing: border-box; }
html { color: #16163f; }
body { margin: 0; font-family: 'Resume Arial'; font-size: 10pt; line-height: 1.2; font-variant-ligatures: none; font-feature-settings: 'liga' 0, 'clig' 0, 'dlig' 0; }
h1, h2, h3, p, ul { margin: 0; }
h1 { font-size: 18pt; font-weight: 700; line-height: 1.15; }
h1 + .contact { margin-top: 3pt; }
h2 { margin: 7pt 0 2.5pt; padding-bottom: 1.5pt; border-bottom: 0.75pt solid #16163f; font-size: 12pt; font-weight: 700; }
h3 { margin-top: 4pt; font-size: 10pt; font-weight: 400; }
h3 b { font-size: 10.5pt; }
h2 + h3 { margin-top: 0; }
ul { margin: 1.5pt 0 0; padding-left: 13pt; }
li + li { margin-top: 1pt; }
.project { margin-top: 3pt; }
h2 + .project { margin-top: 0; }
.line + .line { margin-top: 1.5pt; }
a { color: inherit; text-decoration: none; }
.nw { white-space: nowrap; }
</style>
</head>
<body>
${body}
</body>
</html>
`;
}
