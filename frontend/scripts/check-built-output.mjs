// Scans the production build and the site source (decisions D19 and D28, checklist item 1):
//   1. Banned topics (02-CONTENT.md section 2) in the built pages, RSC payloads, chunks and
//      metadata files; in the source of app/, components/, content/, lib/ and styles/, in
//      README.md and in docs/parts/ (comments included); in the names of files under public/;
//      and in the text and metadata of every PDF under public/ (the résumé), decoded by
//      ./pdf-text.mjs. tests/ stays out: the scanners' own tests plant banned strings on purpose.
//   2. Numbers: every number in the rendered text of each page, and in each PDF's page text,
//      appears in 02-CONTENT.md, apart from the generated gallery counts ("Painting 1 of 2") and
//      "Section n of 4".
//   3. The test-only build-state driver (window.__rdBuild) is not in the build.
// Run after `npm run build`: npm run check:output. Exits 1 on any finding.
// `--dist <folder>` scans another build folder, for example the driver build in .next-e2e.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname, basename } from 'node:path';
import { findBanned } from './banned-patterns.mjs';
import { pdfScanText } from './pdf-text.mjs';
import { numberTokens, pageText, unknownNumbers } from './scan-text.mjs';

const DRIVER_MARKER = '__rdBuild';

const root = process.cwd();
const args = process.argv.slice(2);
const dist = args.includes('--dist') ? args[args.indexOf('--dist') + 1] : '.next';
const next = join(root, dist);
if (!existsSync(join(next, 'server', 'app'))) {
  console.error(`No build found in ${dist}. Run \`npm run build\` first.`);
  process.exit(2);
}

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

const findings = [];
const report = (where, list) => {
  for (const f of list) findings.push({ where, ...f });
};

// 1a. Built output that is served: pages, payloads, metadata routes and static chunks.
//  3. In the same pass, the test-only driver.
const builtFiles = [
  ...walk(join(next, 'server', 'app')).filter((f) => /\.(html|rsc|meta|body|txt|xml)$/.test(f) || /\.segments\//.test(f)),
  ...walk(join(next, 'static')).filter((f) => /\.(js|css|json|txt)$/.test(f)),
];
let driverFiles = 0;
let binaryBodies = 0;
for (const file of builtFiles) {
  const bytes = readFileSync(file);
  // A prerendered opengraph-image route body is a PNG: read as text, its compressed bytes can
  // spell a short banned token by chance. So a .body file that holds a NUL byte is skipped and
  // counted (decision D47); the text bodies (sitemap.xml, robots.txt, icon.svg) and every other
  // built file keep both the banned-topic scan and the driver check.
  if (file.endsWith('.body') && bytes.includes(0)) {
    binaryBodies += 1;
    continue;
  }
  const raw = bytes.toString('utf8');
  const kind = /\.(js|css)$/.test(file) ? 'chunk' : 'text';
  const text = extname(file) === '.html' ? `${pageText(raw)} ${raw}` : raw;
  report(relative(root, file), findBanned(text, kind));
  const at = raw.indexOf(DRIVER_MARKER);
  if (at !== -1) {
    driverFiles += 1;
    findings.push({
      where: relative(root, file),
      topic: 'the test-only build-state driver (build with `npm run build`, not build:driver)',
      match: DRIVER_MARKER,
      context: raw.slice(Math.max(0, at - 40), at + 60).replace(/\s+/g, ' '),
    });
  }
}

// 1b. Site source and docs, comments included.
const sourceFiles = [
  ...['app', 'components', 'content', 'lib', 'styles', join('docs', 'parts')].flatMap((dir) => walk(join(root, dir))),
  join(root, 'README.md'),
].filter((f) => /\.(tsx?|css|mjs|js|json|md|svg)$/.test(f));
for (const file of sourceFiles) report(relative(root, file), findBanned(readFileSync(file, 'utf8'), 'text'));

// 1c. Names of served files.
for (const file of walk(join(root, 'public'))) report(relative(root, file), findBanned(basename(file), 'text'));

// 1d. Served PDFs: the text of every page, decoded from the compressed streams, and all the other
//     text in the file (every string and name of its objects: document information, link
//     addresses, outlines, annotations, form fields, structure-tree alternate text; XMP metadata;
//     comments), white space collapsed, scanned as page text. A PDF whose text cannot be read in
//     full is a finding: the reader throws on anything it does not read, and a glyph whose text
//     it cannot read counts as unmapped. So a scan never passes on text it did not see. Images
//     are pixels, which no scan reads: they are counted. The number rule (2) reads page text only.
const pdfs = [];
for (const file of walk(join(root, 'public')).filter((f) => extname(f).toLowerCase() === '.pdf')) {
  const where = relative(root, file);
  try {
    const { text, meta, pages, images, unmapped } = pdfScanText(readFileSync(file));
    if (unmapped) {
      findings.push({ where, topic: 'PDF glyphs whose text cannot be read (no Unicode mapping, or a glyph name the reader does not know)', match: `${unmapped} glyphs`, context: '' });
    }
    report(where, findBanned(`${text} ${meta}`, 'text'));
    pdfs.push({ where, text, pages, images });
  } catch (error) {
    findings.push({ where, topic: 'a PDF whose text could not be read, so it was not scanned', match: error.message, context: '' });
  }
}

// 2. Numbers in rendered text against 02-CONTENT.md.
const allowedNumbers = numberTokens(readFileSync(join(root, '.kiro', 'steering', '02-CONTENT.md'), 'utf8'));
const pages = readdirSync(join(next, 'server', 'app')).filter(
  // Next.js's own 404 and error pages carry its text, not the site's.
  (f) => f.endsWith('.html') && !f.startsWith('_not-found') && !f.startsWith('_global-error'),
);
let numbersChecked = 0;
for (const page of pages) {
  const text = pageText(readFileSync(join(next, 'server', 'app', page), 'utf8'));
  numbersChecked += numberTokens(text).size;
  for (const number of unknownNumbers(text, allowedNumbers)) {
    const at = text.indexOf(number);
    findings.push({
      where: `${dist}/server/app/${page}`,
      topic: 'a number not in 02-CONTENT.md',
      match: number,
      context: text.slice(Math.max(0, at - 50), at + 50),
    });
  }
}
let pdfNumbers = 0;
for (const { where, text } of pdfs) {
  pdfNumbers += numberTokens(text).size;
  for (const number of unknownNumbers(text, allowedNumbers)) {
    const at = text.indexOf(number);
    findings.push({ where, topic: 'a number not in 02-CONTENT.md', match: number, context: text.slice(Math.max(0, at - 50), at + 50) });
  }
}

const builtScanned = builtFiles.length - binaryBodies;
const scanned = builtScanned + sourceFiles.length;
if (findings.length) {
  console.error(`check:output found ${findings.length} problem(s) in ${dist}:`);
  for (const f of findings) console.error(`- ${f.where}: ${f.topic}: "${f.match}" in "...${f.context}..."`);
  if (driverFiles) console.error(`The test-only driver is in ${driverFiles} built file(s).`);
  process.exit(1);
}
const pdfPages = pdfs.reduce((sum, pdf) => sum + pdf.pages, 0);
const pdfImages = pdfs.reduce((sum, pdf) => sum + pdf.images, 0);
console.log(
  `check:output passed on ${dist}: ${scanned} files scanned for banned topics (${builtScanned} built, ${sourceFiles.length} source and docs), ` +
    `${binaryBodies} binary .body file(s) skipped, ` +
    `public file names checked, ${numbersChecked} distinct numbers on ${pages.length} pages all found in 02-CONTENT.md, ` +
    `${pdfs.length} PDF(s) under public/ decoded and scanned (${pdfPages} page(s), ${pdfNumbers} distinct numbers, all in 02-CONTENT.md; ` +
    `${pdfImages} image(s), whose pixels no scan reads), no test driver in the build.`,
);
