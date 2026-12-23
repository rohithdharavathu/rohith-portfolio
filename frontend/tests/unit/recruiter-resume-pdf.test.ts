/**
 * public/assets/resume.pdf against its sources (02-CONTENT.md section 12, through content/site.ts
 * and content/parts/recruiter-view.ts): exactly the same text, every fact in reading order with
 * nothing between the facts but separators and the standard headings, and every check of
 * scripts/resume-pdf/checks.mjs (one A4 page, text and heading rules half an inch from every edge
 * and inside a US Letter page, type of 10 pt or more in near-black, the name alone on the first
 * line, embedded fonts, no ligatures or images, title, author and language, tagged, links in full,
 * the banned list and the numbers). Rendered again from site.ts, the page must give the committed
 * file and take one page on US Letter too; when site.ts or the page changes, those tests fail
 * until `npm run resume:pdf` rebuilds the PDF. The author update's trailer guard is tested on
 * hand-made files. Owned by the Recruiter view part.
 */
import { existsSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { strings } from '@/content/parts/recruiter-view';
import { site } from '@/content/site';
import { readPdf } from '../../scripts/pdf-text.mjs';
import { pdfkitRead, resumeChecks } from '../../scripts/resume-pdf/checks.mjs';
import { sameApartFromDates, setInfo, updateProblems } from '../../scripts/resume-pdf/pdf-info.mjs';
import { fontsPresent, readFonts, renderResume } from '../../scripts/resume-pdf/render.mjs';
import { modelLines, normalize, resumeHtml, resumeModel } from '../../scripts/resume-pdf/resume.mjs';
import { numberTokens } from '../../scripts/scan-text.mjs';

const PDF = 'public/assets/resume.pdf';
const bytes = readFileSync(PDF);
const model = resumeModel(site, strings);
const pdf = readPdf(bytes);
const text: string = normalize(pdf.text);
const allowed = numberTokens(readFileSync('.kiro/steering/02-CONTENT.md', 'utf8'));
const r = site.recruiter;

/** Every fact of 02-CONTENT.md section 12 the PDF carries, in the order the page shows them. */
const facts = [
  site.person.name,
  r.contact.email,
  r.contact.linkedin.href,
  r.contact.github.href,
  r.contact.location,
  r.about,
  ...r.experience.flatMap((role) => [role.title, role.meta, ...role.bullets]),
  ...r.projects.flatMap((project) => [project.title, project.meta, project.text]),
  site.about.education.degree,
  site.about.education.school,
  ...r.skills.map((skill) => `${skill.group}: ${skill.items}`),
  ...site.about.papers.items.flatMap((paper) => [paper.title, paper.venue]),
  r.offTheClock,
];

/** The standard headings, the only words the PDF adds, in page order (decision D55). */
const headings = [
  strings.pdfSummary,
  r.headings.experience,
  r.headings.projects,
  r.headings.education,
  r.headings.skills,
  strings.pdfPublications,
  strings.pdfInterests,
];

describe('the résumé PDF', () => {
  it('reads back exactly as content/site.ts makes it (rebuild with npm run resume:pdf if this fails)', () => {
    expect(text).toBe(normalize(modelLines(model).join('\n')));
  });

  it('holds every fact in reading order, with nothing between them but " | " and the standard headings', () => {
    let from = 0;
    const between: string[] = [];
    for (const fact of facts) {
      const at = text.indexOf(normalize(fact), from);
      expect(at, fact).toBeGreaterThanOrEqual(from);
      between.push(text.slice(from, at));
      from = at + normalize(fact).length;
    }
    between.push(text.slice(from));
    expect(between.join(' ').split(/[\s|]+/).filter(Boolean)).toEqual(headings);
  });

  it('starts with the name alone, without the period of the big name on /resume', () => {
    expect(pdf.pages[0].lines[0].text).toBe(site.person.name);
    expect(r.name).not.toBe(site.person.name);
  });

  it('sets its author with one update after the file Chromium printed', () => {
    expect(pdf.updates).toBe(2);
    expect(pdf.info.Author).toBe(site.person.name);
    expect(pdf.info.Title).toBe(site.meta.resumeTitle);
    expect(pdf.lang).toBe('en');
  });

  it('draws the seven heading rules and five list markers half an inch or more inside the A4 page', () => {
    const MM = 72 / 25.4;
    const { marks, mediaBox } = pdf.pages[0];
    // One rule under each heading, as wide as the text column; the rest are the list markers.
    const rules = marks.filter((m: { right: number; left: number }) => m.right - m.left > 100 * MM);
    expect(rules).toHaveLength(headings.length);
    expect(marks).toHaveLength(headings.length + r.experience.reduce((n, role) => n + role.bullets.length, 0));
    // The page Chromium writes is 594.96 pt wide, 209.889 mm; every mark ends 12.7 mm or more from its right edge.
    const widthMm = mediaBox[2] / MM;
    for (const m of marks) {
      expect(m.left / MM).toBeGreaterThanOrEqual(12.7 - 0.001);
      expect(widthMm - m.right / MM).toBeGreaterThanOrEqual(12.7 - 0.001);
    }
  });

  it('lays the page out without tables, grids, columns, floats, text-transform or images', () => {
    const html: string = resumeHtml(model, { regular: Buffer.alloc(0), bold: Buffer.alloc(0) });
    for (const construct of ['<table', 'grid', 'column', 'float', 'text-transform', 'position:', '<img', '<svg', '<header', '<footer']) {
      expect(html, construct).not.toContain(construct);
    }
  });

  it.each(resumeChecks(bytes, model, allowed).map((c) => [c.name, c] as const))('%s', (_, c) => {
    expect(c.ok, c.detail).toBe(true);
  });

  it.skipIf(!existsSync('/usr/bin/swift'))(
    'reads the same in Apple PDFKit: one page, the title, the author and the text in order',
    () => {
      const kit = pdfkitRead(PDF);
      expect(kit.pages).toBe(1);
      expect(kit.title).toBe(model.title);
      expect(kit.author).toBe(model.author);
      expect(normalize(kit.text)).toBe(text);
    },
    60_000,
  );
});

// shortcut: the render needs the Mac's Arial files (scripts/resume-pdf/build.mjs); elsewhere these skip.
describe.skipIf(!fontsPresent())('the résumé page rendered again from content/site.ts', () => {
  let rendered: { pdf: Buffer; letter: Buffer };

  beforeAll(async () => {
    rendered = await renderResume(model, readFonts());
  }, 60_000);

  it('gives the committed file, apart from its dates (rebuild with npm run resume:pdf if this fails)', () => {
    expect(sameApartFromDates(bytes, rendered.pdf)).toBe(true);
  });

  it('takes one page on US Letter too, with the same text', () => {
    const letter = readPdf(rendered.letter);
    expect(letter.pages).toHaveLength(1);
    expect(letter.pages[0].mediaBox).toEqual([0, 0, 612, 792]);
    expect(normalize(letter.text)).toBe(text);
  });
});

/** A page-less PDF with a classic table: catalog 1, pages 2, Info 3, and the trailer entries `extra`. */
function tinyPdf(extra = ''): Buffer {
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [] /Count 0 >>', '<< /Producer (probe) >>'];
  let file = '%PDF-1.4\n';
  const offsets = objects.map((object, i) => {
    const at = file.length;
    file += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return at;
  });
  const xref = file.length;
  file += `xref\n0 4\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, '0')} 00000 n \n`).join('')}`;
  file += `trailer\n<</Size 4\n/Root 1 0 R\n/Info 3 0 R${extra}>>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(file, 'latin1');
}

/** The update setInfo writes, by hand, for a file whose trailer the update copies only in part. */
function updateByHand(pdf: Buffer): Buffer {
  const prev = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(pdf.toString('latin1'))![1];
  const object = '3 0 obj\n<</Producer (probe)\n/Author (A)>>\nendobj\n';
  const xref = pdf.length + object.length;
  const update = `${object}xref\n3 1\n${String(pdf.length).padStart(10, '0')} 00000 n \ntrailer\n<</Size 4\n/Root 1 0 R\n/Info 3 0 R\n/Prev ${prev}>>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.concat([pdf, Buffer.from(update, 'latin1')]);
}

describe('the author update (scripts/resume-pdf/pdf-info.mjs)', () => {
  it('writes an update that checks out for a trailer of /Size, /Root and /Info, as Chromium writes', () => {
    const updated = setInfo(tinyPdf(), { Producer: 'probe', Author: 'Rohith Dharavathu' });
    expect(updateProblems(updated)).toEqual([]);
    expect(readPdf(updated).info.Author).toBe('Rohith Dharavathu');
  });

  it('refuses a trailer with any other key, which the update would drop', () => {
    expect(() => setInfo(tinyPdf('\n/ID [<00ff> <00ff>]'), { Author: 'A' })).toThrow('setInfo: the trailer also has /ID, which the update would drop');
  });

  it("reports an update whose trailer dropped a key of Chromium's trailer", () => {
    expect(updateProblems(updateByHand(tinyPdf()))).toEqual([]);
    expect(updateProblems(updateByHand(tinyPdf('\n/ID [<00ff> <00ff>]')))).toEqual(["the update's trailer drops /ID of Chromium's trailer"]);
  });
});
