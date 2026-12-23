/**
 * The banned-topic and number scans (decision D19) catch real breaches and pass Content.md copy,
 * in pages and in PDFs (decision D55): check:output decodes the text of every PDF under public/
 * with scripts/pdf-text.mjs, runs the banned rules on its text and metadata and the number rule
 * on its text, and fails a PDF it cannot read in full.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium, type Browser } from '@playwright/test';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { findBanned } from '../../scripts/banned-patterns.mjs';
import { pdfScanText, readPdf } from '../../scripts/pdf-text.mjs';
import { numberTokens, pageText, unknownNumbers } from '../../scripts/scan-text.mjs';

const topics = (text: string, kind?: 'text' | 'chunk') => findBanned(text, kind).map((f: { topic: string }) => f.topic);

describe('banned topics', () => {
  it.each([
    ['Ask me about UDIR.', 'UDIR'],
    ['It uses uncertainty-driven iterative retrieval.', 'uncertainty-driven iterative retrieval'],
    ['A patent application is pending.', 'a patent or patent application'],
    ['I am open to new roles.', 'open to new roles or looking for a job'],
    ['I am looking for a new job.', 'open to new roles or looking for a job'],
    ['My notice period is short.', 'notice period'],
    ['Expected salary: on request.', 'salary or expected pay'],
    ['Call +91 98765 43210.', 'a phone number'],
    ['Call 9876543210.', 'a phone number'],
    ['A fine-tuned model.', 'a project called fine-tuned'],
    ['The NL-to-SQL agent is in production.', 'the NL-to-SQL agent in production'],
    ['The NL-to-SQL agent was deployed last month.', 'the NL-to-SQL agent in production'],
  ])('flags "%s"', (text, topic) => {
    expect(topics(text)).toContain(topic);
  });

  it('passes every line of the site copy in 02-CONTENT.md outside section 2', () => {
    const content = readFileSync('.kiro/steering/02-CONTENT.md', 'utf8');
    const start = content.indexOf('## 2.');
    const end = content.indexOf('## 3.');
    const siteCopy = content.slice(0, start) + content.slice(end);
    const hits = siteCopy
      .split('\n')
      .flatMap((line) => findBanned(line.replace(/\*\*/g, '')).map((f: { topic: string }) => `${f.topic}: ${line}`));
    expect(hits).toEqual([]);
  });

  it('skips the text-only rules on minified chunks', () => {
    expect(topics('var ctc=1,lpa=2', 'chunk')).toEqual([]);
    expect(topics('var ctc=1,lpa=2', 'text')).toContain('salary or expected pay');
  });
});

describe('numbers', () => {
  const allowed = numberTokens(readFileSync('.kiro/steering/02-CONTENT.md', 'utf8'));

  it('accepts the numbers 02-CONTENT.md holds', () => {
    expect(unknownNumbers('WhatsApp banking reaches 10M+ people a month. Qwen 3.5, 263 tools, 9.2M.', allowed)).toEqual([]);
  });

  it('flags a number 02-CONTENT.md does not hold', () => {
    expect(unknownNumbers('It made reviews 95% faster.', allowed)).toEqual(['95']);
  });

  it('allows the generated counts', () => {
    expect(unknownNumbers('Photograph 5 of 5. Painting 2 of 2. Section 3 of 4, one to go', allowed)).toEqual([]);
    expect(unknownNumbers('Photograph 87 of 99', allowed)).toEqual([]);
  });

  it('reads page text, attributes and the faint dialog copy, not scripts', () => {
    const text = pageText(
      '<p>Hi &amp; hello</p><img alt="Painting 1 of 2"><div data-ghost="Hi, I&#x27;m Rohith."></div><script>var a=777</script>',
    );
    expect(text).toContain('Hi & hello');
    expect(text).toContain("Hi, I'm Rohith.");
    expect(text).not.toContain('777');
  });

  it('leaves out the image address, type and size tags and still reads the image alt text', () => {
    // The tags Next.js writes for an opengraph-image route, plus og:image:secure_url (decision D47).
    const url = 'https://rohith-portfolio-seven.vercel.app/opengraph-image?e711e13530de3f89';
    const tags = (alt: string) =>
      [
        `<meta property="og:image" content="${url}"/>`,
        `<meta property="og:image:secure_url" content="${url}"/>`,
        '<meta property="og:image:type" content="image/png"/>',
        '<meta property="og:image:width" content="1200"/>',
        '<meta property="og:image:height" content="630"/>',
        `<meta property="og:image:alt" content="${alt}"/>`,
        `<meta name="twitter:image" content="${url}"/>`,
        `<meta name="twitter:image:alt" content="${alt}"/>`,
        '<meta name="twitter:image:type" content="image/png"/>',
        '<meta name="twitter:image:width" content="1200"/>',
        '<meta name="twitter:image:height" content="630"/>',
      ].join('');
    const alt = 'My name in large blue type beside a black-and-white photo of me';
    const text = pageText(tags(alt));
    expect(unknownNumbers(text, allowed)).toEqual([]);
    expect(text).toContain(alt);
    expect(unknownNumbers(pageText(tags('A photo from 95 shots')), allowed)).toEqual(['95']);
  });
});

const CHECKER = resolve('scripts/check-built-output.mjs');

/** Runs check:output in a throwaway folder: a minimal build, 02-CONTENT.md, a README and the PDF. */
function checkOutput(pdf: Buffer): { status: number; output: string } {
  const root = mkdtempSync(join(tmpdir(), 'resume-pdf-check-'));
  try {
    mkdirSync(join(root, '.next', 'server', 'app'), { recursive: true });
    writeFileSync(join(root, '.next', 'server', 'app', 'index.html'), '<html><body><p>Hello</p></body></html>');
    cpSync('.kiro/steering/02-CONTENT.md', join(root, '.kiro', 'steering', '02-CONTENT.md'));
    writeFileSync(join(root, 'README.md'), '');
    mkdirSync(join(root, 'public', 'assets'), { recursive: true });
    writeFileSync(join(root, 'public', 'assets', 'probe.pdf'), pdf);
    try {
      const output = execFileSync(process.execPath, [CHECKER], { cwd: root, encoding: 'utf8', stdio: 'pipe' });
      return { status: 0, output };
    } catch (error) {
      const failed = error as { status: number; stdout: string; stderr: string };
      return { status: failed.status, output: `${failed.stdout}${failed.stderr}` };
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/**
 * Codes of the hand-built font F2 (see handPdf): its ToUnicode map gives the space by bfchar,
 * a to z by a bfrange of the offset form and 9 and 5 by a bfrange of the array form.
 */
const f2 = (text: string) =>
  `<${[...text].map((ch) => (ch === ' ' ? '001b' : ch === '9' ? '001c' : ch === '5' ? '001d' : (ch.charCodeAt(0) - 0x60).toString(16).padStart(4, '0'))).join('')}>`;

/** A stream object with its /Length, and any other dictionary entries. */
const stream = (body: string, entries = '') => `<< ${entries} /Length ${body.length} >>\nstream\n${body}\nendstream`;

/** What handPdf adds to its objects: entries for the catalog, page, F1 font or trailer, and more. */
type Hand = {
  /** Objects 10 and on. */
  extra?: string[];
  catalog?: string;
  page?: string;
  resources?: string;
  /** Replaces the F1 font dictionary (Helvetica). */
  font?: string;
  info?: string;
  trailer?: string;
  /** Bytes written after object 1. */
  after1?: string;
};

/**
 * A one-page PDF written by hand around one content stream, with fonts F1 (Helvetica) and F2, and
 * an information dictionary (object 9).
 */
function handPdf(content: string, hand: Hand = {}): Buffer {
  const cmap = [
    '/CIDInit /ProcSet findresource begin 12 dict begin begincmap',
    '1 begincodespacerange <0000> <ffff> endcodespacerange',
    '1 beginbfchar <001b> <0020> endbfchar',
    '2 beginbfrange <0001> <001a> <0061> <001c> <001d> [<0039> <0035>] endbfrange',
    'endcmap CMapName currentdict /CMap defineresource pop end end',
  ].join('\n');
  const objects = [
    `<< /Type /Catalog /Pages 2 0 R ${hand.catalog ?? ''}>>`,
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> ${hand.resources ?? ''}>> /Contents 8 0 R ${hand.page ?? ''}>>`,
    hand.font ?? '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type0 /BaseFont /Probe /Encoding /Identity-H /DescendantFonts [6 0 R] /ToUnicode 7 0 R >>',
    '<< /Type /Font /Subtype /CIDFontType2 /BaseFont /Probe /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /DW 500 >>',
    stream(cmap),
    stream(content),
    hand.info ?? '<< /Producer (probe) >>',
    ...(hand.extra ?? []),
  ];
  let file = '%PDF-1.4\n';
  const offsets = objects.map((object, i) => {
    const at = file.length;
    file += `${i + 1} 0 obj\n${object}\nendobj\n${i === 0 ? (hand.after1 ?? '') : ''}`;
    return at;
  });
  const xref = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, '0')} 00000 n \n`).join('')}`;
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 9 0 R ${hand.trailer ?? ''}>>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(file, 'latin1');
}

/** The PDF with an incremental update that writes object `num` again as `object`. */
function withUpdate(pdf: Buffer, num: number, object: string): Buffer {
  const text = pdf.toString('latin1');
  const prev = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(text)![1];
  const size = /\/Size (\d+)/.exec(text)![1];
  const body = `${num} 0 obj\n${object}\nendobj\n`;
  const xref = pdf.length + body.length;
  const update = `${body}xref\n${num} 1\n${String(pdf.length).padStart(10, '0')} 00000 n \ntrailer\n<< /Size ${size} /Root 1 0 R /Info 9 0 R /Prev ${prev} >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.concat([pdf, Buffer.from(update, 'latin1')]);
}

/** A PDF string as UTF-16BE hex with its byte order mark, as a writer may store a title. */
const utf16 = (text: string) => `<FEFF${Buffer.from(text, 'utf16le').swap16().toString('hex')}>`;

/** A form XObject that shows `body`, with F1 in its resources and any `resources` more. */
const form = (body: string, resources = '') =>
  stream(body, `/Type /XObject /Subtype /Form /BBox [0 0 100 100] /Resources << /Font << /F1 4 0 R >> ${resources}>>`);

/** Forms 10 to 9 + `depth`, each drawing the next, the page drawing the first; the last shows `text`. */
function nestedForms(depth: number, text: string): Buffer {
  const extra = Array.from({ length: depth }, (_, i) =>
    i === depth - 1 ? form(`BT /F1 12 Tf 10 10 Td (${text}) Tj ET`) : form('/X0 Do', `/XObject << /X0 ${11 + i} 0 R >>`),
  );
  return handPdf('/X0 Do', { resources: '/XObject << /X0 10 0 R >>', extra });
}

const PHRASE = 'I am open to new roles.';
const OPEN = 'open to new roles or looking for a job';
const UNREAD = 'a PDF whose text could not be read, so it was not scanned';
/** A Type3 font F1 with one glyph, "a", drawn by object 10. */
const TYPE3 =
  '<< /Type /Font /Subtype /Type3 /FontBBox [0 0 1000 1000] /FontMatrix [0.001 0 0 0.001 0 0] /CharProcs << /a 10 0 R >> /Encoding << /Type /Encoding /Differences [97 /a] >> /FirstChar 97 /LastChar 97 /Widths [1000] >>';

describe('PDFs under public/', () => {
  let browser: Browser;

  /** A page printed by Playwright's Chromium, the writer of the résumé PDF. */
  async function printPdf(body: string, title = 'Probe'): Promise<Buffer> {
    const page = await browser.newPage();
    await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title></head><body>${body}</body></html>`);
    const pdf = await page.pdf({ format: 'A4', tagged: true });
    await page.close();
    return pdf;
  }

  beforeAll(async () => {
    browser = await chromium.launch({ channel: 'chromium' });
  }, 60_000);

  afterAll(async () => {
    await browser?.close();
  });

  describe('reading', () => {
    it('reads back the text Chromium printed, accents, dashes and slashes included', async () => {
      const pdf = await printPdf('<p>Rohith Dharavathu · Résumé</p><p>10M–12M, rule-based checks, A/B tests and CI/CD.</p>');
      const { text, pages, unmapped } = pdfScanText(pdf);
      expect(pages).toBe(1);
      expect(unmapped).toBe(0);
      expect(text).toBe('Rohith Dharavathu · Résumé 10M–12M, rule-based checks, A/B tests and CI/CD.');
    }, 30_000);

    it('keeps the page text and the metadata apart', async () => {
      const { text, meta } = pdfScanText(await printPdf('<p>Hello</p>', 'Rohith Dharavathu · Résumé'));
      expect(text).toBe('Hello');
      expect(meta).toContain('Rohith Dharavathu · Résumé');
    }, 30_000);

    it.each([
      ['a bfchar and an offset bfrange', `BT /F2 12 Tf 72 700 Td ${f2('a patent')} Tj ET`, 'a patent'],
      ['an array bfrange', `BT /F2 12 Tf 72 700 Td ${f2('95')} Tj ET`, '95'],
      ['an ActualText span over a glyph', '/Span << /ActualText (A patent application is pending.) >> BDC BT /F1 12 Tf 72 700 Td (x) Tj ET EMC', 'A patent application is pending.'],
      ['an ActualText span with nothing drawn', '/Span << /ActualText (I am open to new roles.) >> BDC EMC', 'I am open to new roles.'],
    ])('reads the text of %s', (_, content, expected) => {
      const { text, unmapped } = pdfScanText(handPdf(content));
      expect(text).toBe(expected);
      expect(unmapped).toBe(0);
    });

    it('throws on a file it cannot read, instead of returning no text', () => {
      expect(() => readPdf(Buffer.from('%PDF-1.4\nnot a real file\n'))).toThrow();
    });
  });

  describe('check:output', () => {
    it('passes a clean PDF and counts it', async () => {
      const result = checkOutput(await printPdf('<p>I build ML and LLM systems that run in production.</p>'));
      expect(result.output).toContain('1 PDF(s) under public/ decoded and scanned (1 page(s)');
      expect(result.status).toBe(0);
    }, 60_000);

    it('fails a banned phrase planted in the text', async () => {
      const result = checkOutput(await printPdf('<p>A patent application is pending.</p>'));
      expect(result.status).toBe(1);
      expect(result.output).toContain('public/assets/probe.pdf: a patent or patent application');
    }, 60_000);

    it('fails a number planted in the text that 02-CONTENT.md does not hold', async () => {
      const result = checkOutput(await printPdf('<p>It made reviews 95% faster.</p>'));
      expect(result.status).toBe(1);
      expect(result.output).toContain('public/assets/probe.pdf: a number not in 02-CONTENT.md: "95"');
    }, 60_000);

    it('fails a banned phrase planted in the metadata', async () => {
      const result = checkOutput(await printPdf('<p>Hello</p>', 'Open to new roles'));
      expect(result.status).toBe(1);
      expect(result.output).toContain('public/assets/probe.pdf: open to new roles or looking for a job');
    }, 60_000);

    it('runs the number rule on the page text only, so the writer version in the metadata passes', async () => {
      const pdf = await printPdf('<p>Hello</p>', 'Probe 95');
      expect(pdfScanText(pdf).meta).toMatch(/Skia\/PDF m\d+/);
      expect(checkOutput(pdf).status).toBe(0);
    }, 60_000);

    it('collapses white space first, so an allowed sentence that wraps still passes', async () => {
      const result = checkOutput(await printPdf('<p>My job-search<br>pipeline.</p>'));
      expect(result.output).toContain('1 PDF(s) under public/ decoded and scanned');
      expect(result.status).toBe(0);
    }, 60_000);

    it.each([
      ['a bfchar and an offset bfrange', `BT /F2 12 Tf 72 700 Td ${f2('a patent')} Tj ET`, 'a patent or patent application'],
      ['an array bfrange', `BT /F2 12 Tf 72 700 Td ${f2('95')} Tj ET`, 'a number not in 02-CONTENT.md: "95"'],
      ['an ActualText span over a glyph', '/Span << /ActualText (A patent application is pending.) >> BDC BT /F1 12 Tf 72 700 Td (x) Tj ET EMC', 'a patent or patent application'],
      ['an ActualText span with nothing drawn', '/Span << /ActualText (I am open to new roles.) >> BDC EMC', 'open to new roles or looking for a job'],
    ])('fails what %s carries', (_, content, finding) => {
      const result = checkOutput(handPdf(content));
      expect(result.status).toBe(1);
      expect(result.output).toContain(`public/assets/probe.pdf: ${finding}`);
    });

    it('fails a PDF with glyphs it cannot map to text', () => {
      const result = checkOutput(handPdf('BT /F2 12 Tf 72 700 Td <0030> Tj ET'));
      expect(result.status).toBe(1);
      expect(result.output).toContain(
        'public/assets/probe.pdf: PDF glyphs whose text cannot be read (no Unicode mapping, or a glyph name the reader does not know): "1 glyphs"',
      );
    });

    it('fails a PDF whose text it cannot read', () => {
      const result = checkOutput(Buffer.from('%PDF-1.4\nnot a real file\n'));
      expect(result.status).toBe(1);
      expect(result.output).toContain('public/assets/probe.pdf: a PDF whose text could not be read, so it was not scanned');
    });
  });
});

/**
 * Text outside the pages' glyphs, place by place: each is read and scanned, so a banned phrase
 * there fails, or the reader cannot read the place and the PDF fails as unreadable. Hand-built
 * PDFs, scored by check:output itself.
 */
describe('PDFs under public/: every place text can sit', () => {
  const annot = (entries: string) => ({ page: '/Annots [10 0 R]', extra: [`<< /Type /Annot ${entries} >>`] });
  const outline = (title: string) => ({
    catalog: '/Outlines 10 0 R',
    extra: ['<< /Type /Outlines /First 11 0 R /Last 11 0 R /Count 1 >>', `<< /Title ${title} /Parent 10 0 R /Dest [3 0 R /Fit] >>`],
  });
  const structure = (entry: string) => ({
    catalog: '/MarkInfo << /Marked true >> /StructTreeRoot 10 0 R',
    extra: ['<< /Type /StructTreeRoot /K [11 0 R] >>', `<< /Type /StructElem /S /Figure /P 10 0 R ${entry} >>`],
  });
  const hello = 'BT /F1 12 Tf 72 700 Td (Hello) Tj ET';

  it.each<[string, Buffer, string]>([
    // The places review 06 found the reader skipped.
    ['an outline title', handPdf(hello, outline(`(${PHRASE})`)), OPEN],
    ['an outline title in UTF-16BE', handPdf(hello, outline(utf16(PHRASE))), OPEN],
    ["a text annotation's /Contents", handPdf(hello, annot(`/Subtype /Text /Rect [72 600 92 620] /Contents (${PHRASE})`)), OPEN],
    [
      "a FreeText annotation's appearance stream",
      handPdf(hello, { page: '/Annots [10 0 R]', extra: ['<< /Type /Annot /Subtype /FreeText /Rect [72 600 400 620] /Contents (Hello) /AP << /N 11 0 R >> >>', form(`BT /F1 12 Tf 2 5 Td (${PHRASE}) Tj ET`)] }),
      `${UNREAD}: "object 11: an annotation's appearance stream, which this reader does not read"`,
    ],
    ["a link's /Contents", handPdf(hello, annot(`/Subtype /Link /Rect [72 600 400 620] /Contents (${PHRASE}) /A << /S /URI /URI (https://example.com) >>`)), OPEN],
    [
      "a link's appearance stream",
      handPdf(hello, { page: '/Annots [10 0 R]', extra: ['<< /Type /Annot /Subtype /Link /Rect [72 600 400 620] /A << /S /URI /URI (https://example.com) >> /AP << /N 11 0 R >> >>', form('BT /F1 12 Tf 2 5 Td (Hi) Tj ET')] }),
      `${UNREAD}: "object 11: an annotation's appearance stream`,
    ],
    ['a form field value (/V)', handPdf(hello, { catalog: '/AcroForm << /Fields [10 0 R] >>', ...annot(`/Subtype /Widget /FT /Tx /T (role) /V (${PHRASE}) /Rect [72 600 400 620] /P 3 0 R`) }), OPEN],
    ['a form field tooltip (/TU)', handPdf(hello, { catalog: '/AcroForm << /Fields [10 0 R] >>', ...annot(`/Subtype /Widget /FT /Tx /T (role) /TU (${PHRASE}) /Rect [72 600 400 620]`) }), OPEN],
    [
      "a form field's appearance stream",
      handPdf(hello, { catalog: '/AcroForm << /Fields [10 0 R] >>', page: '/Annots [10 0 R]', extra: ['<< /Type /Annot /Subtype /Widget /FT /Tx /T (role) /Rect [72 600 400 620] /AP << /N << /On 11 0 R >> >> >>', form('BT /F1 12 Tf 2 5 Td (Hi) Tj ET')] }),
      `${UNREAD}: "object 11: a form XObject that no page draws`,
    ],
    ['a structure element /Alt', handPdf(hello, structure(`/Alt (${PHRASE})`)), OPEN],
    ['a structure element /ActualText', handPdf(hello, structure(`/ActualText (${PHRASE})`)), OPEN],
    ['a structure element /E', handPdf(hello, structure(`/E (${PHRASE})`)), OPEN],
    ['a structure element /T', handPdf(hello, structure(`/T (${PHRASE})`)), OPEN],
    ["a Launch action's file", handPdf(hello, annot(`/Subtype /Link /Rect [72 600 400 620] /A << /S /Launch /F (${PHRASE}) >>`)), OPEN],
    ['a JavaScript action run on opening', handPdf(hello, { catalog: `/OpenAction << /S /JavaScript /JS (app.alert\\("${PHRASE}"\\)) >>` }), OPEN],
    ['a JavaScript action in a stream', handPdf(hello, { catalog: '/OpenAction << /S /JavaScript /JS 10 0 R >>', extra: [stream('app.alert()')] }), `${UNREAD}: "object 10: a JavaScript stream`],
    ['a GoToR action naming another file', handPdf(hello, annot(`/Subtype /Link /Rect [0 0 9 9] /A << /S /GoToR /F (${PHRASE}.pdf) /D [0 /Fit] >>`)), OPEN],
    ['a trailer naming /XRefStm', handPdf(hello, { trailer: '/XRefStm 99999' }), `${UNREAD}: "the trailer has /XRefStm`],
    ['a trailer naming /Encrypt', handPdf(hello, { trailer: '/Encrypt << /Filter /Standard /V 1 /R 2 /O <00> /U <00> /P -4 >>' }), `${UNREAD}: "the trailer has /Encrypt`],
    [
      'glyph names the reader does not know, with no ToUnicode',
      handPdf('BT /F1 12 Tf 72 700 Td (abc) Tj ET', { font: '<< /Type /Font /Subtype /Type1 /BaseFont /Probe /Encoding << /Type /Encoding /Differences [97 /g1 /g2 /g3] >> >>' }),
      'PDF glyphs whose text cannot be read (no Unicode mapping, or a glyph name the reader does not know): "3 glyphs"',
    ],
    [
      'a ToUnicode entry that maps a glyph to nothing',
      handPdf('BT /F1 12 Tf 72 700 Td (a) Tj ET', { font: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /ToUnicode 10 0 R >>', extra: [stream('begincmap 1 begincodespacerange <00> <ff> endcodespacerange 1 beginbfchar <61> <> endbfchar endcmap')] }),
      'PDF glyphs whose text cannot be read (no Unicode mapping, or a glyph name the reader does not know): "1 glyphs"',
    ],
    ['form XObjects nested 9 deep', nestedForms(9, 'Hello'), `${UNREAD}: "form XObjects nested more than 8 deep are not read"`],
    // Nearby places.
    ['form XObjects nested 8 deep, the phrase in the last', nestedForms(8, PHRASE), OPEN],
    ['a form XObject no page draws', handPdf(hello, { resources: '/XObject << /X0 10 0 R >>', extra: [form('BT /F1 12 Tf 2 5 Td (Hi) Tj ET')] }), `${UNREAD}: "object 10: a form XObject that no page draws`],
    ['marked-content /Alt in the page', handPdf(`/Span << /Alt (${PHRASE}) >> BDC ${hello} EMC`), OPEN],
    ['marked-content /E in the page', handPdf(`/Span << /E (${PHRASE}) >> BDC ${hello} EMC`), OPEN],
    ['text drawn under an ActualText that says something else', handPdf(`/Span << /ActualText (Hello) >> BDC BT /F1 12 Tf 72 700 Td (${PHRASE}) Tj ET EMC`), OPEN],
    ['text drawn under an empty ActualText', handPdf(`/Span << /ActualText () >> BDC BT /F1 12 Tf 72 700 Td (${PHRASE}) Tj ET EMC`), OPEN],
    ['a comment in the page content', handPdf(`% ${PHRASE}\n${hello}`), OPEN],
    ['a comment inside an object', handPdf(hello, { catalog: `% ${PHRASE}\n` }), OPEN],
    ['a comment between objects', handPdf(hello, { after1: `% ${PHRASE}\n` }), OPEN],
    ['an object no cross-reference table lists', handPdf(hello, { after1: `99 0 obj\n(${PHRASE})\nendobj\n` }), `${UNREAD}: "the file has bytes outside its objects`],
    ['a version of the Info dictionary that an update replaced', withUpdate(handPdf(hello, { info: `<< /Producer (probe) /Subject (${PHRASE}) >>` }), 9, '<< /Producer (probe) >>'), OPEN],
    ['a stream longer than its /Length says', Buffer.from(handPdf(hello).toString('latin1').replace(`/Length ${hello.length} >>`, `/Length ${hello.length - 5} >>`), 'latin1'), `${UNREAD}: "object 8: its stream does not end where its /Length says"`],
    [
      'an embedded file',
      handPdf(hello, { catalog: '/Names << /EmbeddedFiles << /Names [(notes.txt) 10 0 R] >> >>', extra: ['<< /Type /Filespec /F (notes.txt) /EF << /F 11 0 R >> >>', stream('hello', '/Type /EmbeddedFile')] }),
      `${UNREAD}: "object 11: an embedded file`,
    ],
    ['a page label', handPdf(hello, { catalog: `/PageLabels << /Nums [0 << /P (${PHRASE}) >>] >>` }), OPEN],
    ['an optional content group name', handPdf(hello, { catalog: '/OCProperties << /OCGs [10 0 R] /D << /Order [10 0 R] >> >>', extra: [`<< /Type /OCG /Name (${PHRASE}) >>`] }), OPEN],
    ['a name that spells the phrase with #20', handPdf(hello, { catalog: '/Dests << /I#20am#20open#20to#20new#20roles [3 0 R /Fit] >>' }), OPEN],
    ['XMP metadata on the page', handPdf(hello, { page: '/Metadata 10 0 R', extra: [stream(`<x:xmpmeta>${PHRASE}</x:xmpmeta>`, '/Type /Metadata /Subtype /XML')] }), OPEN],
    ['a Type3 glyph that draws text', handPdf('BT /F1 12 Tf 72 700 Td (a) Tj ET', { font: TYPE3, extra: [stream(`1000 0 d0 BT /F2 1 Tf (${PHRASE}) Tj ET`)] }), `${UNREAD}: "object 10: a Type3 glyph that draws text or an XObject`],
    [
      'a tiling pattern',
      handPdf(hello, { resources: '/Pattern << /P0 10 0 R >>', extra: [stream('0 0 5 5 re f', '/Type /Pattern /PatternType 1 /PaintType 1 /TilingType 1 /BBox [0 0 10 10] /XStep 10 /YStep 10 /Resources << >>')] }),
      `${UNREAD}: "object 10: a tiling pattern`,
    ],
  ])('fails text in %s', (_, pdf, finding) => {
    const result = checkOutput(pdf);
    expect(result.output).toContain(`public/assets/probe.pdf: ${finding}`);
    expect(result.status).toBe(1);
  });

  it.each<[string, Buffer]>([
    ['a link with a URI action, as the résumé has', handPdf(hello, annot('/Subtype /Link /Rect [72 600 400 620] /A << /S /URI /URI (https://github.com/rohithdharavathu) >>'))],
    ['an outline with a harmless title', handPdf(hello, outline('(Experience)'))],
    ['a structure element with harmless alternate text', handPdf(hello, structure('/Alt (A black-and-white photo)'))],
    ['a trailer with an /ID', handPdf(hello, { trailer: '/ID [<0123456789abcdef0123456789abcdef> <0123456789abcdef0123456789abcdef>]' })],
    ['a Type3 glyph that draws only shapes', handPdf('BT /F1 12 Tf 72 700 Td (a) Tj ET', { font: TYPE3, extra: [stream('1000 0 d0 0 0 500 500 re f')] })],
    ['an update that replaced a harmless Info dictionary', withUpdate(handPdf(hello), 9, '<< /Producer (probe) /Author (Rohith Dharavathu) >>')],
  ])('passes %s, read in full', (_, pdf) => {
    const result = checkOutput(pdf);
    expect(result.output).toContain('1 PDF(s) under public/ decoded and scanned (1 page(s)');
    expect(result.status).toBe(0);
  });
});
