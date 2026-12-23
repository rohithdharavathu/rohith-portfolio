// Sets a PDF's document information (Title, Author and the rest) by appending an incremental
// update: a new information dictionary, a cross-reference section for it and a trailer that
// points back to the old one. Chromium writes the title, but no author, into the PDFs it prints.
// Works on the classic cross-reference tables Chromium writes (PDF 1.4).

/** A PDF text string: a literal for printable ASCII, else UTF-16BE with its byte order mark. */
export function pdfString(value) {
  if (/^[\x20-\x7e]*$/.test(value)) return `(${value.replace(/([\\()])/g, '\\$1')})`;
  const units = [0xfeff, ...[...value].flatMap((ch) => {
    const code = ch.codePointAt(0);
    if (code < 0x10000) return [code];
    const v = code - 0x10000;
    return [0xd800 + (v >> 10), 0xdc00 + (v & 0x3ff)];
  })];
  return `<${units.map((u) => u.toString(16).toUpperCase().padStart(4, '0')).join('')}>`;
}

/** The names in a trailer dictionary's text: its keys, and any names inside its values. */
const namesIn = (dict) => [...dict.matchAll(/\/([^\s/<>[\]()%{}]+)/g)].map((m) => m[1]);

/** The keys setInfo writes into the update's trailer. */
const WRITTEN = ['Size', 'Root', 'Info', 'Prev'];

/**
 * The PDF with its information dictionary replaced by `entries` (key -> text). The update's trailer
 * holds only /Size, /Root, /Info and /Prev, so a trailer with any other key (an /ID, say) is
 * refused instead of losing that key without a word.
 */
export function setInfo(bytes, entries) {
  const text = bytes.toString('latin1');
  const end = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(text.slice(-1024));
  const trailer = /^trailer\s*<<([\s\S]*?)>>\s*startxref/.exec(text.slice(text.lastIndexOf('trailer')));
  if (!end || !trailer) throw new Error('setInfo: no classic trailer at the end of the PDF');
  const others = namesIn(trailer[1]).filter((name) => !WRITTEN.includes(name));
  if (others.length) throw new Error(`setInfo: the trailer also has /${others.join(', /')}, which the update would drop`);
  const size = Number(/\/Size\s+(\d+)/.exec(trailer[1])?.[1]);
  const root = /\/Root\s+(\d+\s+\d+\s+R)/.exec(trailer[1])?.[1];
  const info = /\/Info\s+(\d+)\s+0\s+R/.exec(trailer[1]);
  if (!size || !root) throw new Error('setInfo: the trailer has no /Size or /Root');
  const num = info ? Number(info[1]) : size;
  const object = `${num} 0 obj\n<<${Object.entries(entries)
    .map(([key, value]) => `/${key} ${pdfString(value)}`)
    .join('\n')}>>\nendobj\n`;
  const lead = text.endsWith('\n') ? '' : '\n';
  const objectAt = bytes.length + lead.length;
  const xrefAt = objectAt + Buffer.byteLength(object, 'latin1');
  const update =
    `${lead}${object}xref\n${num} 1\n${String(objectAt).padStart(10, '0')} 00000 n \n` +
    `trailer\n<</Size ${Math.max(size, num + 1)}\n/Root ${root}\n/Info ${num} 0 R\n/Prev ${end[1]}>>\n` +
    `startxref\n${xrefAt}\n%%EOF\n`;
  return Buffer.concat([bytes, Buffer.from(update, 'latin1')]);
}

/**
 * What is wrong with the update setInfo appended, as a list (empty when it checks out): the file
 * ends in exactly two sections, Chromium's and the update; the update's cross-reference section is
 * one 20-byte entry that points at the start of the new information object; its trailer keeps
 * Chromium's /Root and /Size (or one more when the object is new), names the object as /Info,
 * points back with /Prev to the start of Chromium's own cross-reference table, and drops no key of
 * Chromium's trailer.
 */
export function updateProblems(bytes) {
  const text = bytes.toString('latin1');
  const ends = [...text.matchAll(/startxref\s+(\d+)\s+%%EOF/g)].map((m) => Number(m[1]));
  if (ends.length !== 2) return [`${ends.length} sections end in %%EOF, not 2 (Chromium's file and one update)`];
  const [chromium, update] = ends;
  const section = /^xref\n(\d+) 1\n(\d{10}) 00000 n \ntrailer\n<<([\s\S]*?)>>\nstartxref\n(\d+)\n%%EOF\n$/.exec(text.slice(update));
  if (!section) return ['the last cross-reference section is not one 20-byte entry and its trailer, ending the file'];
  const [, num, offset, trailer, start] = section;
  const original = /^xref[\s\S]*?trailer\s*<<([\s\S]*?)>>\s*startxref/.exec(text.slice(chromium));
  if (!original) return [`byte ${chromium}, where /Prev points, does not start Chromium's cross-reference table`];
  const get = (dict, key) => new RegExp(`/${key}\\s+(\\d+(?:\\s+\\d+\\s+R)?)`).exec(dict)?.[1];
  const size = Number(get(original[1], 'Size'));
  const problems = [];
  if (Number(start) !== update) problems.push(`startxref says ${start}, the section starts at ${update}`);
  if (!text.startsWith(`${num} 0 obj`, Number(offset))) problems.push(`the entry for object ${num} points at byte ${Number(offset)}, which does not start "${num} 0 obj"`);
  if (Number(get(trailer, 'Prev')) !== chromium) problems.push(`/Prev is ${get(trailer, 'Prev')}, not ${chromium}`);
  if (get(trailer, 'Root') !== get(original[1], 'Root')) problems.push(`/Root is ${get(trailer, 'Root')}, not ${get(original[1], 'Root')}`);
  if (get(trailer, 'Info') !== `${num} 0 R`) problems.push(`/Info is ${get(trailer, 'Info')}, not ${num} 0 R`);
  if (Number(get(trailer, 'Size')) !== Math.max(size, Number(num) + 1)) problems.push(`/Size is ${get(trailer, 'Size')}, not ${Math.max(size, Number(num) + 1)}`);
  const dropped = namesIn(original[1]).filter((name) => name !== 'Prev' && !namesIn(trailer).includes(name));
  if (dropped.length) problems.push(`the update's trailer drops /${dropped.join(', /')} of Chromium's trailer`);
  return problems;
}

const DATES = /(\/(?:CreationDate|ModDate)\s*)\(D:[^)]*\)/g;

/** True when two PDFs differ only in their creation and modification dates. */
export function sameApartFromDates(a, b) {
  const plain = (bytes) => bytes.toString('latin1').replace(DATES, '$1(D:)');
  return a.length === b.length && plain(a) === plain(b);
}
