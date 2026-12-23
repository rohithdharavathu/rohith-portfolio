// First-load JavaScript per built route (decision D2). For each prerendered page it sums the
// gzipped size (zlib level 6) of every script the page references (noModule polyfills excluded,
// since modern browsers skip them), subtracts the framework baseline measured on an empty page
// with the same Next.js version and bundler (scripts/js-baseline.json), and checks the site's
// own share against the brief's 150 KB line (150,000 bytes). Run after `npm run build`:
//   npm run check:js
// To measure the baseline again, build the empty scaffold and run, from this repo:
//   node scripts/js-budget.mjs --dir <path to the built scaffold> --write-baseline
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const LIMIT = 150_000;
const args = process.argv.slice(2);
const dir = args.includes('--dir') ? args[args.indexOf('--dir') + 1] : process.cwd();
const writeBaseline = args.includes('--write-baseline');
const baselineFile = join(process.cwd(), 'scripts', 'js-baseline.json');
const app = join(dir, '.next', 'server', 'app');

if (!existsSync(app)) {
  console.error(`No build in ${dir}. Run \`npm run build\` there first.`);
  process.exit(2);
}

function measure(page) {
  const html = readFileSync(join(app, page), 'utf8');
  const srcs = new Set(
    [...html.matchAll(/<script\b([^>]*)>/g)]
      .filter((m) => !/\bnoModule\b/i.test(m[1]))
      .map((m) => /\bsrc="([^"]+)"/.exec(m[1])?.[1])
      .filter((src) => src?.startsWith('/_next/static/')),
  );
  let raw = 0;
  let gzip = 0;
  for (const src of srcs) {
    const body = readFileSync(join(dir, '.next', src.replace('/_next/', '')));
    raw += body.length;
    gzip += gzipSync(body, { level: 6 }).length;
  }
  return { scripts: srcs.size, raw, gzip };
}

const routeOf = (page) => (page === 'index.html' ? '/' : `/${page.replace(/\.html$/, '')}`);
const pages = readdirSync(app).filter((f) => f.endsWith('.html') && !f.startsWith('_not-found') && !f.startsWith('_global-error'));
const kib = (n) => `${(n / 1024).toFixed(1)} KiB`;

if (writeBaseline) {
  const home = measure('index.html');
  const nextVersion = JSON.parse(readFileSync(join(dir, 'node_modules', 'next', 'package.json'), 'utf8')).version;
  const baseline = {
    what: 'First-load JS of "/" on an empty page: create-next-app --empty, no site code',
    next: nextVersion,
    bundler: 'Turbopack (next build default)',
    gzipLevel: 6,
    measuredAt: new Date().toISOString(),
    ...home,
  };
  writeFileSync(baselineFile, `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(`Baseline written: ${home.scripts} scripts, ${home.raw} bytes raw, ${home.gzip} bytes gzipped (${kib(home.gzip)}).`);
  process.exit(0);
}

const baseline = JSON.parse(readFileSync(baselineFile, 'utf8'));
let over = false;
console.log(`Framework baseline (empty page, Next.js ${baseline.next}): ${baseline.gzip} bytes gzipped (${kib(baseline.gzip)})`);
console.log('route      scripts  gzipped total        site own share       limit 150,000 B');
for (const page of pages) {
  const m = measure(page);
  const own = m.gzip - baseline.gzip;
  const ok = own <= LIMIT;
  over ||= !ok;
  console.log(
    `${routeOf(page).padEnd(10)} ${String(m.scripts).padStart(7)}  ${`${m.gzip} B (${kib(m.gzip)})`.padEnd(20)} ${`${own} B (${kib(own)})`.padEnd(20)} ${ok ? 'within' : 'OVER'}`,
  );
}
process.exit(over ? 1 : 0);
