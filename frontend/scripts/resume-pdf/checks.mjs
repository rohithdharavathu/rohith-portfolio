// What the résumé PDF must be, checked on the PDF's own bytes: the build script refuses to write
// a PDF that fails any check, and tests/unit/recruiter-resume-pdf.test.ts runs them on the file
// in public/assets. Each check returns { name, ok, detail }.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { findBanned } from '../banned-patterns.mjs';
import { pdfScanText, readPdf } from '../pdf-text.mjs';
import { unknownNumbers } from '../scan-text.mjs';
import { updateProblems } from './pdf-info.mjs';
import { LETTER_SAFE, modelLines, normalize } from './resume.mjs';

const MM = 72 / 25.4;
/** A4 in points; Chromium rounds it to 594.96 x 841.92. */
const A4 = { width: 210 * MM, height: 297 * MM };
/** The smallest type allowed, in points; Chromium's scaling reads 10 pt as 9.9975. */
const MIN_PT = 10;
const PT_SLACK = 0.01;
/** Points a mark may stray past a margin through the rounding in Chromium's matrices. */
const EDGE_SLACK = 0.01;
/**
 * Near-black: a contrast of at least 15:1 on white paper (black is 21:1). The brief's ink,
 * #16163f, is 17.2:1; its blue, #1a2db8 (the recruiter view's ink on screen), is 9.95:1 and fails.
 */
const MIN_CONTRAST = 15;

/** Contrast of an RGB colour (0 to 1 a channel) on white, by the WCAG relative luminance. */
function contrastOnWhite(rgb) {
  const linear = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  return 1.05 / (luminance + 0.05);
}
const MONTHS_FULL = /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/;
const MONTH_SHORT = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b(?! \d{4}\b)/;
const NUMERIC_DATE = /\b\d{1,2}[/.-]\d{2,4}\b|\b\d{4}-\d{2}\b/;
const PERSONAL = /\b(date of birth|birth ?date|born|DOB|age|gender|sex|marital|married|unmarried|single|nationality|citizenship|religion|caste|passport|photo|headshot|father|husband|wife)\b/i;

const check = (name, ok, detail = '') => ({ name, ok: Boolean(ok), detail: ok ? '' : detail });

const SWIFT = '/usr/bin/swift';
const PDFKIT_SCRIPT = fileURLToPath(new URL('./pdfkit-text.swift', import.meta.url));

/**
 * A second, independent reading of a PDF file by Apple's PDFKit: { pages, title, author, text },
 * or null on a system without the Swift interpreter macOS ships.
 */
export function pdfkitRead(path) {
  if (!existsSync(SWIFT)) return null;
  return JSON.parse(execFileSync(SWIFT, [PDFKIT_SCRIPT, path], { encoding: 'utf8' }));
}

/** Every check of the résumé PDF against its model, the content rules and the ATS rules. */
export function resumeChecks(bytes, model, allowedNumbers) {
  const pdf = readPdf(bytes);
  const page = pdf.pages[0];
  const [, , width, height] = page?.mediaBox ?? [0, 0, 0, 0];
  const expected = normalize(modelLines(model).join('\n'));
  const actual = normalize(pdf.text);
  // The banned-topic and personal-data rules read the page text and the metadata; the number
  // rule reads the page text alone, as in scripts/check-built-output.mjs.
  const scan = pdfScanText(bytes);
  const scanAll = `${scan.text} ${scan.meta}`;
  const lines = page?.lines ?? [];
  const smallest = Math.min(...lines.map((l) => l.minSize));
  const fills = pdf.pages.flatMap((p) => p.fills);
  const update = updateProblems(Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes));
  // Every line of text and every painted path (the heading rules, the list markers) must sit in
  // LETTER_SAFE, which keeps half an inch from every edge of the A4 page as Chromium writes it.
  // EDGE_SLACK only absorbs the rounding in Chromium's matrices.
  const marks = page?.marks ?? [];
  const outside = [...lines, ...marks.map((m) => ({ ...m, text: '(a drawn mark)' }))].filter(
    (l) =>
      l.top < LETTER_SAFE.topMm * MM - EDGE_SLACK ||
      l.bottom > LETTER_SAFE.bottomMm * MM + EDGE_SLACK ||
      l.left < LETTER_SAFE.leftMm * MM - EDGE_SLACK ||
      l.right > LETTER_SAFE.rightMm * MM + EDGE_SLACK,
  );
  const emailLine = lines.findIndex((l) => l.text.includes(model.links[0].replace(/^mailto:/, '')));
  const linkText = (link) => link.replace(/^mailto:/, '');
  const firstDiff = [...expected].findIndex((ch, i) => actual[i] !== ch);
  return [
    check('one page', pdf.pages.length === 1, `${pdf.pages.length} pages`),
    check('A4 page', Math.abs(width - A4.width) < 1.5 && Math.abs(height - A4.height) < 1.5, `${width} x ${height} pt`),
    check(
      'the text layer is exactly the résumé text, in order: nothing missing, nothing added',
      actual === expected,
      `differs at character ${firstDiff}: "${actual.slice(Math.max(0, firstDiff - 30), firstDiff + 30)}" against "${expected.slice(Math.max(0, firstDiff - 30), firstDiff + 30)}"`,
    ),
    check(
      'every font embedded as a TrueType subset',
      pdf.fonts.length > 0 && pdf.fonts.every((f) => f.embedded && f.fontFile === 'FontFile2' && f.subtype !== 'Type3'),
      JSON.stringify(pdf.fonts.map((f) => [f.name, f.subtype, f.fontFile])),
    ),
    check('no ligatures', pdf.fonts.every((f) => f.multiChar.length === 0), JSON.stringify(pdf.fonts.flatMap((f) => f.multiChar))),
    check('every glyph has its text', pdf.unmapped === 0, `${pdf.unmapped} glyphs with no Unicode mapping`),
    check('no images', pdf.pages.every((p) => p.images.length === 0), JSON.stringify(pdf.pages.map((p) => p.images))),
    check(
      'title, author and language set',
      pdf.info.Title === model.title && pdf.info.Author === model.author && pdf.lang === model.lang,
      JSON.stringify({ title: pdf.info.Title, author: pdf.info.Author, lang: pdf.lang }),
    ),
    check('the author set by one appended update, its cross-reference entry and trailer sound', update.length === 0, update.join('; ')),
    check('tagged, with its title shown', pdf.tagged && pdf.structTree && pdf.displayDocTitle, JSON.stringify({ tagged: pdf.tagged, structTree: pdf.structTree, displayDocTitle: pdf.displayDocTitle })),
    check('the name alone on the first line', lines[0]?.text === model.author, `first line "${lines[0]?.text}"`),
    check('contact details in the page body, under the name', emailLine >= 1 && emailLine <= 2, `email on line ${emailLine + 1}`),
    check(
      'links written out in full',
      JSON.stringify([...(page?.links ?? [])].sort()) === JSON.stringify([...model.links].sort()) &&
        (page?.links ?? []).every((link) => pdf.text.includes(linkText(link))),
      JSON.stringify(page?.links),
    ),
    check('no "·" separators in the page text', !pdf.text.includes('·'), lines.filter((l) => l.text.includes('·')).map((l) => l.text).join(' / ')),
    check(`no type under ${MIN_PT} pt`, lines.length > 0 && smallest >= MIN_PT - PT_SLACK, `smallest glyph ${smallest} pt`),
    check(
      'all text near-black',
      fills.length > 0 && fills.every((rgb) => rgb && contrastOnWhite(rgb) >= MIN_CONTRAST),
      JSON.stringify(fills.map((rgb) => (rgb ? [rgb, Number(contrastOnWhite(rgb).toFixed(2))] : 'unknown colour'))),
    ),
    check(
      'text and drawn marks at least half an inch from every edge, and inside a US Letter page too',
      lines.length > 0 && marks.length > 0 && outside.length === 0,
      JSON.stringify(outside.map((l) => [l.text.slice(0, 30), l.top / MM, l.bottom / MM, l.left / MM, l.right / MM])),
    ),
    check('no banned topic in the text or the metadata', findBanned(scanAll).length === 0, JSON.stringify(findBanned(scanAll))),
    check('no number outside 02-CONTENT.md', unknownNumbers(scan.text, allowedNumbers).length === 0, JSON.stringify(unknownNumbers(scan.text, allowedNumbers))),
    check(
      'dates in one form (Mon YYYY)',
      !MONTHS_FULL.test(actual) && !MONTH_SHORT.test(actual) && !NUMERIC_DATE.test(actual),
      [MONTHS_FULL.exec(actual), MONTH_SHORT.exec(actual), NUMERIC_DATE.exec(actual)].filter(Boolean).map((m) => m[0]).join(', '),
    ),
    check('no personal data beyond email, LinkedIn, GitHub and city', !PERSONAL.test(scanAll), PERSONAL.exec(scanAll)?.[0] ?? ''),
  ];
}
