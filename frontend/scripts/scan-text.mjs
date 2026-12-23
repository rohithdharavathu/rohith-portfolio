// Text helpers for scripts/check-built-output.mjs, shared with its unit test.

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');

// The image's address, secure address, type, width and height in the Open Graph and Twitter
// tags Next.js writes for an opengraph-image route: a cache hash, "image/png", 1200 and 630
// describe the file, not Rohith, so their numbers fall outside 02-CONTENT.md's number rule
// (decision D47). The og:image:alt and twitter:image:alt tags are kept, so their text is still
// scanned, and check-built-output.mjs still runs the banned-topic scan over the raw page.
const IMAGE_FILE_TAGS = /<meta\b[^>]*?\s(?:property|name)="(?:og|twitter):image(?::(?:secure_url|type|width|height))?"[^>]*>/gi;

/** Visible text of an HTML page plus the attribute values people or search engines read. */
export function pageText(html) {
  const page = html.replace(IMAGE_FILE_TAGS, ' ');
  const attributes = [...page.matchAll(/\s(?:alt|aria-label|title|placeholder|content|data-ghost)="([^"]*)"/g)].map(
    (m) => m[1],
  );
  const body = page
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decode(`${body} ${attributes.join(' ')}`).replace(/\s+/g, ' ');
}

/** Number tokens: 10, 3.5, 9.2, 2024. "10M+" gives 10. */
export function numberTokens(text) {
  return new Set(text.match(/\d+(?:[.,]\d+)*/g) ?? []);
}

/** Counts the site generates from the files and sections, allowed whatever their numbers. */
export const GENERATED = [/\b(?:Painting|Photograph) \d+ of \d+\b/g, /\bSection \d+ of 4\b/g];

/** Numbers in `text` that `allowed` (the tokens of 02-CONTENT.md) does not contain. */
export function unknownNumbers(text, allowed) {
  let rest = text;
  for (const pattern of GENERATED) rest = rest.replace(pattern, ' ');
  return [...numberTokens(rest)].filter((n) => !allowed.has(n));
}
