// Builds the résumé PDF, public/assets/resume.pdf, from content/site.ts: the page from
// ./resume.mjs, rendered by ./render.mjs with Playwright's Chromium as a tagged A4 PDF whose
// author ./pdf-info.mjs sets. The same page is rendered once more on US Letter, where it must also
// take one page and read the same. Every check in ./checks.mjs must pass, and Apple's PDFKit must
// read the same text, before the file is written; a rebuild that changes nothing but the dates
// leaves the file alone.
// Run: npm run resume:pdf (then rebuild the site: next.config.ts serves the file at
// /rohith-dharavathu-resume.pdf, and every Download PDF button downloads it).
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { strings } from '../../content/parts/recruiter-view.ts';
import { site } from '../../content/site.ts';
import { readPdf } from '../pdf-text.mjs';
import { numberTokens } from '../scan-text.mjs';
import { pdfkitRead, resumeChecks } from './checks.mjs';
import { sameApartFromDates } from './pdf-info.mjs';
import { fontsPresent, readFonts, renderResume } from './render.mjs';
import { FONTS, modelLines, normalize, resumeModel } from './resume.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const out = `${root}public/assets/resume.pdf`;

// shortcut: the fonts are the Mac's system Arial files, which may not be copied into the repo;
// on another system, point FONTS in ./resume.mjs at that system's Arial before running this.
if (!fontsPresent()) {
  console.error(`resume:pdf needs Arial at ${Object.values(FONTS).join(' and ')}.`);
  process.exit(2);
}
const model = resumeModel(site, strings);
const { pdf, letter: letterBytes } = await renderResume(model, readFonts());

const allowed = numberTokens(readFileSync(`${root}.kiro/steering/02-CONTENT.md`, 'utf8'));
const checks = resumeChecks(pdf, model, allowed);
const failed = checks.filter((c) => !c.ok);
if (failed.length) {
  console.error(`resume:pdf: ${failed.length} check(s) failed, nothing written:`);
  for (const c of failed) console.error(`- ${c.name}: ${c.detail}`);
  process.exit(1);
}

// The same page on US Letter: counted and read, then dropped.
const letter = readPdf(letterBytes);
if (letter.pages.length !== 1 || normalize(letter.text) !== normalize(modelLines(model).join('\n'))) {
  console.error(`resume:pdf: on US Letter the page takes ${letter.pages.length} page(s) or reads differently, nothing written.`);
  process.exit(1);
}

// The same text, in the same order, in a second reader: Apple's PDFKit, where macOS has it.
const parsed = readPdf(pdf);
const scratch = mkdtempSync(join(tmpdir(), 'resume-pdf-'));
let kit;
try {
  writeFileSync(join(scratch, 'resume.pdf'), pdf);
  kit = pdfkitRead(join(scratch, 'resume.pdf'));
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
if (kit && (kit.pages !== 1 || kit.title !== model.title || kit.author !== model.author || normalize(kit.text) !== normalize(parsed.text))) {
  console.error('resume:pdf: PDFKit reads the PDF differently, nothing written:');
  console.error(JSON.stringify({ pages: kit.pages, title: kit.title, author: kit.author, text: kit.text.slice(0, 400) }));
  process.exit(1);
}
const pdfkitNote = kit ? 'PDFKit reads the same text, title and author' : 'PDFKit not on this system, its check skipped';

const [, , width, height] = parsed.pages[0].mediaBox;
const [, , letterWidth, letterHeight] = letter.pages[0].mediaBox;
const facts =
  `${pdf.length} bytes, A4 ${parsed.pages.length} page (${width} x ${height} pt), ` +
  `US Letter ${letter.pages.length} page (${letterWidth} x ${letterHeight} pt), ` +
  `${parsed.pages[0].lines.length} lines, fonts ${parsed.fonts.map((f) => f.name).join(' and ')}`;
if (existsSync(out) && sameApartFromDates(readFileSync(out), pdf)) {
  console.log(`resume:pdf: public/assets/resume.pdf is up to date (${facts}); ${checks.length} checks passed; ${pdfkitNote}.`);
} else {
  writeFileSync(out, pdf);
  console.log(`resume:pdf: wrote public/assets/resume.pdf (${facts}); ${checks.length} checks passed; ${pdfkitNote}.`);
}
