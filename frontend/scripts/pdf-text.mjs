// Reads the text layer and the document facts of a PDF with no package: zlib for the streams,
// the fonts' ToUnicode maps for the characters, and the content operators for the positions.
// Used by scripts/check-built-output.mjs (the banned-topic and number scans of every PDF under
// public/), by scripts/resume-pdf/build.mjs (the résumé's own checks) and by the unit tests.
//
// It handles what Chromium's PDF writer (Skia) produces and the simpler cases around it: classic
// cross-reference tables, incremental updates, FlateDecode streams, Type0 (Identity-H), TrueType,
// Type1 and Type3 fonts, ToUnicode maps with bfchar and bfrange entries, marked-content spans with
// ActualText, and form XObjects. Beyond the pages' glyphs it reads every string and name of every
// object and trailer (outlines, annotations, form fields and structure-tree alternate text among
// them), the XMP metadata and every comment, and it accounts for every stream and for the bytes
// between the objects (accountFor). What it does not read throws an error instead of passing: a
// cross-reference or object stream, an encrypted or hybrid file, a stream it cannot place (an
// annotation's appearance, an embedded file, a JavaScript stream, a form no page draws), form
// XObjects nested too deep, stray bytes; and a glyph whose text it cannot read is counted as
// unmapped. So a scan can never pass on text it did not read. Images are pixels: it lists them
// and reads nothing in them.
import { inflateSync } from 'node:zlib';

const WHITE = new Set([0x00, 0x09, 0x0a, 0x0c, 0x0d, 0x20]);
const DELIM = new Set([0x28, 0x29, 0x3c, 0x3e, 0x5b, 0x5d, 0x7b, 0x7d, 0x2f, 0x25]);

class Ref {
  constructor(num, gen) {
    this.num = num;
    this.gen = gen;
  }
}

class Name {
  constructor(name) {
    this.name = name;
  }
}

class Op {
  constructor(op) {
    this.op = op;
  }
}

/**
 * A tokenizer over a byte buffer, for object syntax and for content streams alike. It keeps the
 * text of every comment it skips in `comments`, so a scan reads comments too.
 */
class Lexer {
  constructor(bytes, pos = 0) {
    this.bytes = bytes;
    this.pos = pos;
    this.comments = [];
  }

  skipSpace() {
    const b = this.bytes;
    while (this.pos < b.length) {
      const c = b[this.pos];
      if (WHITE.has(c)) this.pos += 1;
      else if (c === 0x25) {
        const start = this.pos + 1;
        while (this.pos < b.length && b[this.pos] !== 0x0a && b[this.pos] !== 0x0d) this.pos += 1;
        this.comments.push(b.toString('latin1', start, this.pos));
      } else break;
    }
  }

  word() {
    const b = this.bytes;
    const start = this.pos;
    while (this.pos < b.length && !WHITE.has(b[this.pos]) && !DELIM.has(b[this.pos])) this.pos += 1;
    return b.toString('latin1', start, this.pos);
  }

  literalString() {
    const b = this.bytes;
    const out = [];
    let depth = 1;
    this.pos += 1;
    while (this.pos < b.length) {
      const c = b[this.pos++];
      if (c === 0x5c) {
        const n = b[this.pos++];
        const simple = { 0x6e: 0x0a, 0x72: 0x0d, 0x74: 0x09, 0x62: 0x08, 0x66: 0x0c, 0x28: 0x28, 0x29: 0x29, 0x5c: 0x5c };
        if (n in simple) out.push(simple[n]);
        else if (n >= 0x30 && n <= 0x37) {
          let value = n - 0x30;
          for (let i = 0; i < 2 && b[this.pos] >= 0x30 && b[this.pos] <= 0x37; i += 1) value = value * 8 + (b[this.pos++] - 0x30);
          out.push(value & 0xff);
        } else if (n === 0x0d) {
          if (b[this.pos] === 0x0a) this.pos += 1;
        } else if (n !== 0x0a) out.push(n);
      } else if (c === 0x28) {
        depth += 1;
        out.push(c);
      } else if (c === 0x29) {
        depth -= 1;
        if (depth === 0) break;
        out.push(c);
      } else out.push(c);
    }
    return Buffer.from(out);
  }

  hexString() {
    const b = this.bytes;
    this.pos += 1;
    let hex = '';
    while (this.pos < b.length && b[this.pos] !== 0x3e) {
      const c = b[this.pos++];
      if (!WHITE.has(c)) hex += String.fromCharCode(c);
    }
    this.pos += 1;
    if (hex.length % 2) hex += '0';
    return Buffer.from(hex, 'hex');
  }

  /** The next token: a value, a delimiter string ('[', ']', '<<', '>>') or an Op. Null at the end. */
  token() {
    this.skipSpace();
    const b = this.bytes;
    if (this.pos >= b.length) return null;
    const c = b[this.pos];
    if (c === 0x28) return this.literalString();
    if (c === 0x3c) {
      if (b[this.pos + 1] === 0x3c) {
        this.pos += 2;
        return '<<';
      }
      return this.hexString();
    }
    if (c === 0x3e && b[this.pos + 1] === 0x3e) {
      this.pos += 2;
      return '>>';
    }
    if (c === 0x5b || c === 0x5d || c === 0x7b || c === 0x7d) {
      this.pos += 1;
      return String.fromCharCode(c);
    }
    if (c === 0x2f) {
      this.pos += 1;
      return new Name(this.word().replace(/#([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))));
    }
    const w = this.word();
    if (w === '') {
      this.pos += 1;
      return new Op(String.fromCharCode(c));
    }
    if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(w)) return Number(w);
    if (w === 'true') return true;
    if (w === 'false') return false;
    if (w === 'null') return null;
    return new Op(w);
  }

  /** A whole object: arrays, dictionaries and N G R references assembled. */
  value(first = this.token()) {
    if (first === '[') {
      const items = [];
      for (let t = this.token(); t !== ']' && t !== null; t = this.token()) items.push(this.value(t));
      return foldRefs(items);
    }
    if (first === '<<') {
      const items = [];
      for (let t = this.token(); t !== '>>' && t !== null; t = this.token()) items.push(this.value(t));
      const flat = foldRefs(items);
      const dict = new Map();
      for (let i = 0; i + 1 < flat.length; i += 2) if (flat[i] instanceof Name) dict.set(flat[i].name, flat[i + 1]);
      return dict;
    }
    return first;
  }
}

function foldRefs(items) {
  const out = [];
  for (let i = 0; i < items.length; i += 1) {
    const a = items[i];
    if (typeof a === 'number' && typeof items[i + 1] === 'number' && items[i + 2] instanceof Op && items[i + 2].op === 'R') {
      out.push(new Ref(a, items[i + 1]));
      i += 2;
    } else out.push(a);
  }
  return out;
}

/** A PDF text string (Info values): UTF-16BE with its byte order mark, else PDFDocEncoding read as Latin-1. */
export function textString(value) {
  if (!Buffer.isBuffer(value)) return value instanceof Name ? value.name : value == null ? '' : String(value);
  if (value[0] === 0xfe && value[1] === 0xff) {
    let out = '';
    for (let i = 2; i + 1 < value.length; i += 2) out += String.fromCharCode((value[i] << 8) | value[i + 1]);
    return out;
  }
  return value.toString('latin1');
}

// Windows-1252 for bytes 0x80 to 0x9F, used by simple fonts without a ToUnicode map.
const WIN_ANSI_HIGH = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
const GLYPH_NAMES = {
  space: ' ', exclam: '!', quotedbl: '"', numbersign: '#', dollar: '$', percent: '%', ampersand: '&', quotesingle: "'",
  parenleft: '(', parenright: ')', asterisk: '*', plus: '+', comma: ',', hyphen: '-', period: '.', slash: '/',
  colon: ':', semicolon: ';', less: '<', equal: '=', greater: '>', question: '?', at: '@', bracketleft: '[',
  backslash: '\\', bracketright: ']', underscore: '_', endash: '–', emdash: '—', quoteright: '’', quoteleft: '‘',
  bullet: '•', zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9',
};

function glyphNameToText(name) {
  if (name in GLYPH_NAMES) return GLYPH_NAMES[name];
  if (/^[A-Za-z]$/.test(name)) return name;
  const uni = /^uni([0-9A-F]{4})/.exec(name);
  return uni ? String.fromCharCode(parseInt(uni[1], 16)) : '';
}

/** A ToUnicode CMap: code byte lengths from its codespace ranges, and code -> text. */
function parseCMap(bytes) {
  const lexer = new Lexer(bytes);
  const map = new Map();
  const lengths = new Set();
  const stack = [];
  const utf16 = (buf) => {
    let out = '';
    for (let i = 0; i + 1 < buf.length; i += 2) out += String.fromCharCode((buf[i] << 8) | buf[i + 1]);
    return out;
  };
  for (let t = lexer.token(); t !== null; t = lexer.token()) {
    if (!(t instanceof Op)) {
      stack.push(t === '[' ? lexer.value(t) : t);
      continue;
    }
    if (t.op === 'endcodespacerange') {
      for (let i = 0; i + 1 < stack.length; i += 2) if (Buffer.isBuffer(stack[i])) lengths.add(stack[i].length);
    } else if (t.op === 'endbfchar') {
      for (let i = 0; i + 1 < stack.length; i += 2) {
        if (Buffer.isBuffer(stack[i]) && Buffer.isBuffer(stack[i + 1])) map.set(stack[i].toString('hex'), utf16(stack[i + 1]));
      }
    } else if (t.op === 'endbfrange') {
      for (let i = 0; i + 2 < stack.length; i += 3) {
        const [lo, hi, dst] = [stack[i], stack[i + 1], stack[i + 2]];
        if (!Buffer.isBuffer(lo) || !Buffer.isBuffer(hi)) continue;
        const from = parseInt(lo.toString('hex'), 16);
        const to = parseInt(hi.toString('hex'), 16);
        for (let code = from; code <= to; code += 1) {
          const key = code.toString(16).padStart(lo.length * 2, '0');
          if (Array.isArray(dst)) {
            if (Buffer.isBuffer(dst[code - from])) map.set(key, utf16(dst[code - from]));
          } else if (Buffer.isBuffer(dst)) {
            const base = Buffer.from(dst);
            base[base.length - 1] += code - from;
            map.set(key, utf16(base));
          }
        }
      }
    }
    stack.length = 0;
  }
  return { map, lengths: lengths.size ? [...lengths].sort((a, b) => a - b) : [2] };
}

function multiply(a, b) {
  return [
    a[0] * b[0] + a[1] * b[2],
    a[0] * b[1] + a[1] * b[3],
    a[2] * b[0] + a[3] * b[2],
    a[2] * b[1] + a[3] * b[3],
    a[4] * b[0] + a[5] * b[2] + b[4],
    a[4] * b[1] + a[5] * b[3] + b[5],
  ];
}

const IDENTITY = [1, 0, 0, 1, 0, 0];

/** A DeviceCMYK colour as RGB, each 0 to 1. */
const cmykToRgb = ([c, m, y, k]) => [(1 - c) * (1 - k), (1 - m) * (1 - k), (1 - y) * (1 - k)];

/**
 * The document behind a PDF buffer: objects resolved through the cross-reference tables. It also
 * keeps what a scan must account for: every object of every cross-reference section (`entries`,
 * the versions an update replaced included), where each section and its trailer sit (`sections`),
 * and which streams the reader decoded (`read`).
 */
class Document {
  constructor(bytes) {
    this.bytes = bytes;
    this.offsets = new Map();
    this.cache = new Map();
    this.entries = [];
    this.sections = [];
    this.read = new Set();
    const head = bytes.toString('latin1', 0, 16);
    if (!head.startsWith('%PDF-')) throw new Error('not a PDF: no %PDF- header');
    this.version = /%PDF-(\d\.\d)/.exec(head)?.[1] ?? '';
    const tail = bytes.toString('latin1', Math.max(0, bytes.length - 2048));
    const start = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(tail);
    if (!start) throw new Error('no startxref at the end of the file');
    this.trailer = new Map();
    this.updates = 0;
    const seen = new Set();
    for (let at = Number(start[1]); at != null && !seen.has(at); ) {
      seen.add(at);
      this.updates += 1;
      const section = this.readXref(at);
      // An encrypted file's strings and streams read as noise, and a hybrid file lists some
      // objects only in a cross-reference stream: either way part of the text would go unread.
      if (section.trailer.has('Encrypt')) throw new Error('the trailer has /Encrypt: the file is encrypted, and this reader does not decrypt');
      if (section.trailer.has('XRefStm')) throw new Error('the trailer has /XRefStm: some objects are listed only in a cross-reference stream, which this reader does not follow');
      this.sections.push(section);
      for (const [key, value] of section.trailer) if (!this.trailer.has(key)) this.trailer.set(key, value);
      at = typeof section.trailer.get('Prev') === 'number' ? section.trailer.get('Prev') : null;
    }
  }

  readXref(at) {
    const lexer = new Lexer(this.bytes, at);
    const first = lexer.token();
    if (!(first instanceof Op) || first.op !== 'xref') {
      throw new Error('a cross-reference stream (PDF 1.5) is not supported; expected a classic xref table');
    }
    for (;;) {
      const t = lexer.token();
      if (t instanceof Op && t.op === 'trailer') break;
      const count = lexer.token();
      for (let i = 0; i < count; i += 1) {
        const offset = lexer.token();
        lexer.token();
        const kind = lexer.token();
        if (kind instanceof Op && kind.op === 'n') {
          this.entries.push({ num: t + i, offset });
          if (!this.offsets.has(t + i)) this.offsets.set(t + i, offset);
        }
      }
    }
    const trailer = lexer.value();
    return { start: at, end: lexer.pos, trailer, comments: lexer.comments };
  }

  /**
   * The object at `offset`: its value, its raw stream bytes when it has a stream, where it ends
   * (after `endobj`) and the comments inside it. A stream must end with `endstream` where its
   * /Length says, or a viewer that looks for `endstream` would read bytes this reader does not.
   */
  parseAt(offset, num) {
    const lexer = new Lexer(this.bytes, offset);
    const head = [lexer.token(), lexer.token(), lexer.token()];
    if (head[0] !== num || !(head[2] instanceof Op) || head[2].op !== 'obj') throw new Error(`object ${num} is not at its cross-reference offset`);
    const value = lexer.value();
    let stream = null;
    if (value instanceof Map) {
      const save = lexer.pos;
      const t = lexer.token();
      if (t instanceof Op && t.op === 'stream') {
        let pos = lexer.pos;
        if (this.bytes[pos] === 0x0d) pos += 1;
        if (this.bytes[pos] === 0x0a) pos += 1;
        const length = this.resolve(value.get('Length'));
        if (typeof length !== 'number' || pos + length > this.bytes.length) throw new Error(`object ${num}: its stream has no usable /Length`);
        stream = this.bytes.subarray(pos, pos + length);
        lexer.pos = pos + length;
        const end = lexer.token();
        if (!(end instanceof Op) || end.op !== 'endstream') throw new Error(`object ${num}: its stream does not end where its /Length says`);
      } else lexer.pos = save;
      if (value.get('Type') instanceof Name && value.get('Type').name === 'ObjStm') {
        throw new Error('an object stream (PDF 1.5) is not supported');
      }
    }
    const last = lexer.token();
    if (!(last instanceof Op) || last.op !== 'endobj') throw new Error(`object ${num} does not end with endobj`);
    return { value, stream, start: offset, end: lexer.pos, comments: lexer.comments };
  }

  /** The object a reference points to, with its stream bytes when it has one. */
  object(num) {
    if (this.cache.has(num)) return this.cache.get(num);
    const offset = this.offsets.get(num);
    if (offset == null) return null;
    const entry = this.parseAt(offset, num);
    this.cache.set(num, entry);
    return entry;
  }

  resolve(value) {
    return value instanceof Ref ? (this.object(value.num)?.value ?? null) : value;
  }

  /** The decoded bytes of a parsed object's stream. */
  decode(entry) {
    if (!entry?.stream) return Buffer.alloc(0);
    const filters = [this.resolve(entry.value.get('Filter'))].flat().filter(Boolean);
    let data = entry.stream;
    for (const filter of filters) {
      const name = filter instanceof Name ? filter.name : String(filter);
      if (name === 'FlateDecode') data = inflateSync(data);
      else throw new Error(`stream filter ${name} is not supported`);
    }
    return data;
  }

  /** The decoded bytes of a stream object, which then counts as read. */
  streamBytes(ref) {
    if (!(ref instanceof Ref)) return Buffer.alloc(0);
    this.read.add(ref.num);
    return this.decode(this.object(ref.num));
  }
}

function nameOf(value) {
  return value instanceof Name ? value.name : null;
}

/** A font as the text interpreter needs it: decode codes to text and give each code's advance. */
function loadFont(doc, ref) {
  const dict = doc.resolve(ref);
  const subtype = nameOf(dict?.get('Subtype'));
  const font = {
    baseFont: nameOf(dict?.get('BaseFont')) ?? '',
    subtype,
    embedded: false,
    multiChar: [],
    lengths: [1],
    toText: new Map(),
    width: () => 500,
    scale: 1 / 1000,
    ascent: 0.8,
    descent: -0.2,
  };
  const toUnicode = dict?.get('ToUnicode');
  if (toUnicode instanceof Ref) {
    const cmap = parseCMap(doc.streamBytes(toUnicode));
    font.toText = cmap.map;
    font.lengths = cmap.lengths;
    for (const [code, text] of cmap.map) if ([...text].length > 1) font.multiChar.push({ code, text });
  }
  let descriptor = doc.resolve(dict?.get('FontDescriptor'));
  if (subtype === 'Type0') {
    const descendant = doc.resolve([doc.resolve(dict.get('DescendantFonts'))].flat()[0]);
    descriptor = doc.resolve(descendant?.get('FontDescriptor'));
    font.descendant = nameOf(descendant?.get('Subtype'));
    const widths = new Map();
    const w = doc.resolve(descendant?.get('W')) ?? [];
    for (let i = 0; i < w.length; ) {
      const first = doc.resolve(w[i]);
      const next = doc.resolve(w[i + 1]);
      if (Array.isArray(next)) {
        next.forEach((value, k) => widths.set(first + k, doc.resolve(value)));
        i += 2;
      } else {
        for (let code = first; code <= next; code += 1) widths.set(code, doc.resolve(w[i + 2]));
        i += 3;
      }
    }
    const fallback = doc.resolve(descendant?.get('DW')) ?? 1000;
    font.width = (code) => widths.get(code) ?? fallback;
    if (!toUnicode) font.lengths = [2];
  } else {
    const first = doc.resolve(dict?.get('FirstChar')) ?? 0;
    const widths = (doc.resolve(dict?.get('Widths')) ?? []).map((v) => doc.resolve(v));
    font.width = (code) => widths[code - first] ?? 500;
    if (subtype === 'Type3') {
      const matrix = (doc.resolve(dict.get('FontMatrix')) ?? [0.001]).map((v) => doc.resolve(v));
      font.scale = matrix[0];
    }
    if (!toUnicode) {
      const encoding = doc.resolve(dict?.get('Encoding'));
      const differences = encoding instanceof Map ? (doc.resolve(encoding.get('Differences')) ?? []) : [];
      const names = new Map();
      let code = 0;
      for (const item of differences) {
        if (typeof item === 'number') code = item;
        else if (item instanceof Name) names.set(code++, glyphNameToText(item.name));
      }
      for (let c = 0; c < 256; c += 1) {
        const text = names.has(c) ? names.get(c) : c >= 0x80 && c <= 0x9f ? WIN_ANSI_HIGH[c - 0x80] : String.fromCharCode(c);
        font.toText.set(c.toString(16).padStart(2, '0'), text);
      }
    }
  }
  if (descriptor instanceof Map) {
    font.embedded = ['FontFile', 'FontFile2', 'FontFile3'].some((key) => descriptor.has(key));
    font.fontFile = ['FontFile', 'FontFile2', 'FontFile3'].find((key) => descriptor.has(key)) ?? null;
    const ascent = doc.resolve(descriptor.get('Ascent'));
    const descent = doc.resolve(descriptor.get('Descent'));
    if (typeof ascent === 'number' && ascent > 0) font.ascent = ascent / 1000;
    if (typeof descent === 'number' && descent < 0) font.descent = descent / 1000;
  } else if (subtype === 'Type3') font.embedded = true;
  return font;
}

/** Splits a string operand into codes, by the font's code lengths (Identity-H is 2 bytes a code). */
function codesOf(font, bytes) {
  const codes = [];
  const { lengths } = font;
  for (let i = 0; i < bytes.length; ) {
    let length = lengths.find((n) => font.toText.has(bytes.toString('hex', i, i + n))) ?? lengths[0];
    if (i + length > bytes.length) length = bytes.length - i;
    codes.push({ hex: bytes.toString('hex', i, i + length), value: parseInt(bytes.toString('hex', i, i + length), 16), single: length === 1 });
    i += length;
  }
  return codes;
}

/** Strings and names anywhere in a value, as text, into `out`. */
function textsOf(value, out, depth = 0) {
  if (depth > 64) throw new Error('a value nested more than 64 deep is not read');
  if (Buffer.isBuffer(value)) out.push(textString(value));
  else if (value instanceof Name) out.push(value.name);
  else if (Array.isArray(value)) for (const item of value) textsOf(item, out, depth + 1);
  else if (value instanceof Map) {
    for (const [key, item] of value) {
      out.push(key);
      textsOf(item, out, depth + 1);
    }
  }
  return out;
}

/** How many form XObjects deep the interpreter follows; a deeper one fails the read. */
const MAX_FORM_DEPTH = 8;

/**
 * Runs the content operators of one page (and its form XObjects) and collects into `found`: every
 * glyph, the images drawn, the bounds of every painted path (`marks`) and the text a viewer does
 * not draw as glyphs (`notes`: comments, marked-content properties, the drawn text an ActualText
 * replaces).
 */
function interpret(doc, contents, resources, ctm, found, depth = 0) {
  if (depth > MAX_FORM_DEPTH) throw new Error(`form XObjects nested more than ${MAX_FORM_DEPTH} deep are not read`);
  const { glyphs, images, marks, notes } = found;
  const fonts = new Map();
  const fontOf = (name) => {
    if (!fonts.has(name)) {
      const fontDict = doc.resolve(doc.resolve(resources)?.get('Font'));
      const ref = fontDict?.get(name);
      fonts.set(name, ref ? loadFont(doc, ref) : null);
    }
    return fonts.get(name);
  };
  const lexer = new Lexer(contents);
  const stack = [];
  // `fill` is the fill colour as RGB from 0 to 1, black at the start; null when it was set in a
  // colour space this reader does not convert, so a check on it can never pass by mistake.
  let state = { ctm, font: null, size: 0, tc: 0, tw: 0, th: 1, tl: 0, rise: 0, fill: [0, 0, 0], lineWidth: 1 };
  const saved = [];
  let tm = IDENTITY;
  let tlm = IDENTITY;
  // The path being built, as points on the page (the CTM cannot change inside a path), and on
  // each paint operator the bounds of its points, widened by half the line width for a stroke.
  // A curve's control points enclose it, so the bounds never come out too small.
  let path = [];
  const point = (x, y) => {
    const p = multiply([1, 0, 0, 1, x, y], state.ctm);
    path.push([p[4], p[5]]);
  };
  const paint = (stroke) => {
    if (path.length) {
      const [a, b, c, d] = state.ctm;
      const half = stroke ? (state.lineWidth * Math.sqrt(Math.abs(a * d - b * c))) / 2 : 0;
      const xs = path.map((p) => p[0]);
      const ys = path.map((p) => p[1]);
      marks.push({ left: Math.min(...xs) - half, right: Math.max(...xs) + half, low: Math.min(...ys) - half, high: Math.max(...ys) + half, fill: state.fill });
    }
    path = [];
  };
  // Marked content: a span with /ActualText gives the text of everything drawn inside it, which
  // replaces the glyphs' own text (Skia writes one where a glyph cannot map to its characters).
  // The glyphs' own text still goes into `notes`, and their unmapped glyphs still count, so text
  // drawn under an ActualText is scanned too.
  const marked = [];
  const endMarked = () => {
    const span = marked.pop();
    if (!span || span.actual == null) return;
    const inside = glyphs.splice(span.start);
    notes.push(inside.map((g) => g.text).join(''));
    const first = inside[0];
    const at = first ? null : multiply(tm, state.ctm);
    const size = first?.size ?? Math.hypot(at[2], at[3]) * state.size;
    glyphs.push({
      text: span.actual,
      unmapped: inside.reduce((n, g) => n + g.unmapped, 0),
      x: first?.x ?? at[4],
      y: first?.y ?? at[5],
      endX: inside.at(-1)?.endX ?? at[4],
      size,
      fill: first ? first.fill : state.fill,
      font: first?.font ?? state.font,
      ascent: first?.ascent ?? 0.8 * size,
      descent: first?.descent ?? -0.2 * size,
    });
  };

  const show = (bytes) => {
    const font = state.font;
    if (!font) return;
    for (const code of codesOf(font, bytes)) {
      const text = font.toText.get(code.hex) ?? '';
      const rise = [1, 0, 0, 1, 0, state.rise];
      const at = multiply(multiply(rise, tm), state.ctm);
      const advance = (font.width(code.value) * font.scale * state.size + state.tc + (code.single && code.value === 32 ? state.tw : 0)) * state.th;
      const end = multiply(multiply([1, 0, 0, 1, advance, state.rise], tm), state.ctm);
      const scale = Math.hypot(at[2], at[3]) * state.size;
      glyphs.push({
        text,
        // A glyph with no mapping, or one that maps to nothing (an unknown glyph name in a simple
        // font without ToUnicode), has text no scan can read: 1 for each.
        unmapped: !font.toText.has(code.hex) || text === '' ? 1 : 0,
        x: at[4],
        y: at[5],
        endX: end[4],
        size: scale,
        fill: state.fill,
        font,
        ascent: font.ascent * scale,
        descent: font.descent * scale,
      });
      tm = multiply([1, 0, 0, 1, advance, 0], tm);
    }
  };

  for (let t = lexer.token(); t !== null; t = lexer.token()) {
    if (!(t instanceof Op)) {
      stack.push(t === '[' || t === '<<' ? lexer.value(t) : t);
      continue;
    }
    const args = stack.splice(0);
    switch (t.op) {
      case 'q':
        saved.push({ ...state });
        break;
      case 'Q':
        if (saved.length) state = saved.pop();
        break;
      case 'cm':
        state.ctm = multiply(args.slice(0, 6), state.ctm);
        break;
      case 'w':
        state.lineWidth = args[0];
        break;
      case 'm':
      case 'l':
        point(args[0], args[1]);
        break;
      case 'c':
        point(args[0], args[1]);
        point(args[2], args[3]);
        point(args[4], args[5]);
        break;
      case 'v':
      case 'y':
        point(args[0], args[1]);
        point(args[2], args[3]);
        break;
      case 're':
        point(args[0], args[1]);
        point(args[0] + args[2], args[1]);
        point(args[0] + args[2], args[1] + args[3]);
        point(args[0], args[1] + args[3]);
        break;
      case 'f':
      case 'F':
      case 'f*':
        paint(false);
        break;
      case 'S':
      case 's':
      case 'B':
      case 'B*':
      case 'b':
      case 'b*':
        paint(true);
        break;
      case 'n':
        // Ends a path without painting it: after W or W*, the path is a clip, not a mark.
        path = [];
        break;
      case 'g':
        state.fill = [args[0], args[0], args[0]];
        break;
      case 'rg':
        state.fill = args.slice(0, 3);
        break;
      case 'k':
        state.fill = cmykToRgb(args.slice(0, 4));
        break;
      case 'cs':
      case 'sc':
      case 'scn':
        // shortcut: colours set in a named colour space (ICC, indexed, pattern) read as unknown;
        // Chromium writes rg. Convert them here if a PDF under public/ ever needs its colour read.
        state.fill = null;
        break;
      case 'BT':
        tm = IDENTITY;
        tlm = IDENTITY;
        break;
      case 'Tf':
        state.font = fontOf(args[0]?.name);
        state.size = args[1] ?? 0;
        break;
      case 'Tc':
        state.tc = args[0];
        break;
      case 'Tw':
        state.tw = args[0];
        break;
      case 'Tz':
        state.th = args[0] / 100;
        break;
      case 'TL':
        state.tl = args[0];
        break;
      case 'Ts':
        state.rise = args[0];
        break;
      case 'Tm':
        tm = args.slice(0, 6);
        tlm = tm;
        break;
      case 'Td':
        tlm = multiply([1, 0, 0, 1, args[0], args[1]], tlm);
        tm = tlm;
        break;
      case 'TD':
        state.tl = -args[1];
        tlm = multiply([1, 0, 0, 1, args[0], args[1]], tlm);
        tm = tlm;
        break;
      case 'T*':
        tlm = multiply([1, 0, 0, 1, 0, -state.tl], tlm);
        tm = tlm;
        break;
      case 'Tj':
        if (Buffer.isBuffer(args[0])) show(args[0]);
        break;
      case "'":
      case '"':
        tlm = multiply([1, 0, 0, 1, 0, -state.tl], tlm);
        tm = tlm;
        if (t.op === '"') {
          state.tw = args[0];
          state.tc = args[1];
        }
        if (Buffer.isBuffer(args.at(-1))) show(args.at(-1));
        break;
      case 'TJ':
        for (const item of args[0] ?? []) {
          if (Buffer.isBuffer(item)) show(item);
          else if (typeof item === 'number') tm = multiply([1, 0, 0, 1, (-item / 1000) * state.size * state.th, 0], tm);
        }
        break;
      case 'Do': {
        const xobjects = doc.resolve(doc.resolve(resources)?.get('XObject'));
        const ref = xobjects?.get(args[0]?.name);
        const xobject = ref instanceof Ref ? doc.object(ref.num)?.value : null;
        const subtype = nameOf(xobject?.get('Subtype'));
        if (subtype === 'Image') images.push(args[0].name);
        else if (subtype === 'Form') {
          const matrix = (doc.resolve(xobject.get('Matrix')) ?? IDENTITY).map((v) => doc.resolve(v));
          interpret(doc, doc.streamBytes(ref), xobject.get('Resources') ?? resources, multiply(matrix, state.ctm), found, depth + 1);
        }
        break;
      }
      case 'BI': {
        // An inline image: skip its data up to the EI that ends it.
        images.push('inline');
        const end = contents.indexOf('EI', lexer.pos, 'latin1');
        lexer.pos = end === -1 ? contents.length : end + 2;
        break;
      }
      case 'BMC':
        marked.push({ actual: null });
        break;
      case 'BDC': {
        const named = args[1] instanceof Name ? doc.resolve(doc.resolve(doc.resolve(resources)?.get('Properties'))?.get(args[1].name)) : null;
        const props = args[1] instanceof Map ? args[1] : named;
        // Inline properties (/Alt, /E, /Lang and the rest) are scanned; named ones are objects,
        // which readPdf scans with every other object.
        if (args[1] instanceof Map) textsOf(args[1], notes);
        const actual = props instanceof Map ? doc.resolve(props.get('ActualText')) : null;
        marked.push({ actual: actual == null ? null : textString(actual), start: glyphs.length });
        break;
      }
      case 'DP':
        if (args[1] instanceof Map) textsOf(args[1], notes);
        break;
      case 'EMC':
        endMarked();
        break;
      default:
        break;
    }
  }
  while (marked.length) endMarked();
  notes.push(...lexer.comments);
}

/** Groups glyphs into lines, top to bottom and left to right, with spaces where glyphs leave a gap. */
function linesOf(glyphs, pageHeight) {
  const sorted = [...glyphs].filter((g) => g.text !== '').sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];
  for (const glyph of sorted) {
    const line = lines.find((l) => Math.abs(l.y - glyph.y) <= Math.max(l.size, glyph.size) * 0.3);
    if (line) {
      line.glyphs.push(glyph);
      line.size = Math.max(line.size, glyph.size);
    } else lines.push({ y: glyph.y, size: glyph.size, glyphs: [glyph] });
  }
  lines.sort((a, b) => b.y - a.y);
  return lines.map((line) => {
    line.glyphs.sort((a, b) => a.x - b.x);
    let text = '';
    let last = null;
    for (const g of line.glyphs) {
      if (last && g.x - last.endX > 0.15 * Math.max(g.size, last.size) && !/\s$/.test(text) && !/^\s/.test(g.text)) text += ' ';
      text += g.text;
      last = g;
    }
    const top = Math.min(...line.glyphs.map((g) => pageHeight - (g.y + g.ascent)));
    const bottom = Math.max(...line.glyphs.map((g) => pageHeight - (g.y + g.descent)));
    const left = Math.min(...line.glyphs.map((g) => g.x));
    const right = Math.max(...line.glyphs.map((g) => g.endX));
    const minSize = Math.min(...line.glyphs.map((g) => g.size));
    return { text: text.replace(/\s+/g, ' ').trim(), y: line.y, size: line.size, minSize, top, bottom, left, right };
  });
}

/** Streams that hold no text a viewer shows, by the key that reaches them. */
const NO_TEXT_ROLES = new Set(['FontFile', 'FontFile2', 'FontFile3', 'CIDSet', 'CIDToGIDMap', 'ToUnicode', 'ICCBased', 'Indexed', 'Thumb']);
/** Operators by which a Type3 glyph would draw text or an XObject, not just shapes. */
const DRAWS_TEXT = new Set(['Tj', 'TJ', "'", '"', 'Do']);

/** What a stream the reader does not read is, for the error that names it. */
function describe(dict, keys) {
  if (keys.has('AP')) return "an annotation's appearance stream";
  if (nameOf(dict.get('Subtype')) === 'Form') return 'a form XObject that no page draws';
  if (dict.has('PatternType')) return 'a tiling pattern';
  if (nameOf(dict.get('Type')) === 'EmbeddedFile') return 'an embedded file';
  if (keys.has('JS')) return 'a JavaScript stream';
  if (keys.has('XFA')) return 'an XFA form';
  const names = [dict.get('Type'), dict.get('Subtype')].map(nameOf).filter(Boolean);
  return `a stream${names.length ? ` (/${names.join(' /')})` : ''}${keys.size ? ` reached by /${[...keys].join(', /')}` : ' that no object refers to'}`;
}

/**
 * Accounts for the whole file once the pages are read, so a scan never passes on text it did not
 * see. Into `notes` go every string and name of every object the cross-reference sections list
 * (versions an update replaced included), of the trailers (the binary /ID aside), the text of
 * every XMP metadata stream and every comment. Every stream must be read already (page content,
 * the form XObjects it draws, ToUnicode maps), hold no text (an image, a font program, a colour
 * profile, a function, a shading, a CMap), be XMP, or be a Type3 glyph that draws only shapes;
 * the bytes between the objects and the cross-reference sections must be white space, comments
 * or `startxref`. Anything else throws, naming what it is. Returns the number of image streams.
 */
function accountFor(doc, notes) {
  let imageStreams = 0;
  const parsed = [];
  const offsets = new Set();
  for (const { num, offset } of doc.entries) {
    if (offsets.has(offset)) continue;
    offsets.add(offset);
    const current = doc.offsets.get(num) === offset;
    parsed.push({ num, current, entry: current ? doc.object(num) : doc.parseAt(offset, num) });
  }
  // The key each object is reached by, and the key of the dictionary that holds it (CharProcs, AP).
  const roles = new Map();
  const walk = (value, key, outer, depth) => {
    if (depth > 64) throw new Error('a value nested more than 64 deep is not read');
    if (value instanceof Ref) {
      if (!roles.has(value.num)) roles.set(value.num, new Set());
      for (const k of [key, outer]) if (k) roles.get(value.num).add(k);
    } else if (value instanceof Map) for (const [k, item] of value) walk(item, k, key, depth + 1);
    else if (Array.isArray(value)) {
      const tag = nameOf(value[0]);
      for (const item of value) walk(item, tag === 'ICCBased' || tag === 'Indexed' ? tag : key, outer, depth + 1);
    }
  };
  for (const { entry } of parsed) {
    textsOf(entry.value, notes);
    notes.push(...entry.comments);
    walk(entry.value, null, null, 0);
  }
  for (const section of doc.sections) {
    for (const [key, value] of section.trailer) {
      if (key === 'ID') continue;
      notes.push(key);
      textsOf(value, notes);
    }
    notes.push(...section.comments);
  }
  for (const { num, current, entry } of parsed) {
    if (!entry.stream) continue;
    const dict = entry.value;
    const keys = roles.get(num) ?? new Set();
    if (nameOf(dict.get('Type')) === 'Metadata') notes.push(doc.decode(entry).toString('utf8'));
    else if (current && doc.read.has(num)) continue;
    else if (nameOf(dict.get('Subtype')) === 'Image') imageStreams += 1;
    else if (dict.has('FunctionType') || dict.has('ShadingType') || nameOf(dict.get('Type')) === 'CMap') continue;
    else if ([...keys].some((k) => NO_TEXT_ROLES.has(k))) continue;
    else if (keys.has('CharProcs')) {
      const lexer = new Lexer(doc.decode(entry));
      for (let t = lexer.token(); t !== null; t = lexer.token()) {
        if (t === '[' || t === '<<') lexer.value(t);
        else if (t instanceof Op && DRAWS_TEXT.has(t.op)) throw new Error(`object ${num}: a Type3 glyph that draws text or an XObject, which this reader does not read`);
      }
      notes.push(...lexer.comments);
    } else throw new Error(`object ${num}${current ? '' : ', in a version an update replaced'}: ${describe(dict, keys)}, which this reader does not read`);
  }
  // The bytes between objects and cross-reference sections: white space, comments and startxref.
  const spans = [...parsed.map(({ entry }) => [entry.start, entry.end]), ...doc.sections.map((s) => [s.start, s.end])].sort((a, b) => a[0] - b[0]);
  const between = /[\0\t\n\f\r ]+|%[^\r\n]*|startxref[\0\t\n\f\r ]+\d+/y;
  let at = 0;
  for (const [start, end] of [...spans, [doc.bytes.length, doc.bytes.length]]) {
    const gap = doc.bytes.toString('latin1', at, Math.max(at, start));
    for (let pos = 0; pos < gap.length; ) {
      between.lastIndex = pos;
      const match = between.exec(gap);
      if (!match) throw new Error(`the file has bytes outside its objects at byte ${at + pos}, which this reader does not read`);
      if (match[0][0] === '%') notes.push(match[0].slice(1));
      pos += match[0].length;
    }
    at = Math.max(at, end);
  }
  return imageStreams;
}

function pageList(doc, node, inherited = {}, out = []) {
  const dict = doc.resolve(node);
  if (!(dict instanceof Map)) return out;
  const next = {
    resources: dict.get('Resources') ?? inherited.resources,
    mediaBox: dict.get('MediaBox') ?? inherited.mediaBox,
  };
  if (nameOf(dict.get('Type')) === 'Pages') for (const kid of doc.resolve(dict.get('Kids')) ?? []) pageList(doc, kid, next, out);
  else out.push({ dict, ...next });
  return out;
}

/**
 * Everything the scans and the résumé's checks need from a PDF: its version, Info and catalog
 * facts, its XMP metadata, and per page the media box, the lines of text in reading order (each
 * with its largest and smallest glyph size), the bounds of every painted path (`marks`), the link
 * addresses, the images and the fill colours the text is drawn in; plus every font used, whether
 * it is embedded and which codes map to more than one character (ligature glyphs). `text` joins
 * all pages' lines with newlines; `otherText` is the text outside the pages' glyphs (see
 * accountFor). It throws on anything in the file it does not read.
 */
export function readPdf(bytes) {
  const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  const doc = new Document(buffer);
  const notes = [];
  const info = new Map();
  const infoDict = doc.resolve(doc.trailer.get('Info'));
  if (infoDict instanceof Map) for (const [key, value] of infoDict) info.set(key, textString(doc.resolve(value)));
  const catalog = doc.resolve(doc.trailer.get('Root'));
  if (!(catalog instanceof Map)) throw new Error('no document catalog');
  const markInfo = doc.resolve(catalog.get('MarkInfo'));
  const viewer = doc.resolve(catalog.get('ViewerPreferences'));
  const fonts = new Map();
  const pages = pageList(doc, catalog.get('Pages')).map((page) => {
    const mediaBox = (doc.resolve(page.mediaBox) ?? [0, 0, 612, 792]).map((v) => doc.resolve(v));
    const found = { glyphs: [], images: [], marks: [], notes };
    const { glyphs, images } = found;
    const contents = [doc.resolve(page.dict.get('Contents')) instanceof Map ? page.dict.get('Contents') : doc.resolve(page.dict.get('Contents'))]
      .flat()
      .filter(Boolean);
    for (const ref of contents) interpret(doc, doc.streamBytes(ref), page.resources, IDENTITY, found);
    for (const glyph of glyphs) {
      // An ActualText span drawn before any font is set has no font of its own.
      if (!glyph.font) continue;
      const key = `${glyph.font.baseFont}|${glyph.font.subtype}`;
      if (!fonts.has(key)) fonts.set(key, glyph.font);
    }
    const fills = [...new Map(glyphs.filter((g) => g.text.trim()).map((g) => [JSON.stringify(g.fill), g.fill])).values()];
    const annotations = (doc.resolve(page.dict.get('Annots')) ?? [])
      .map((ref) => doc.resolve(ref))
      .map((annot) => doc.resolve(annot?.get('A')))
      .filter((action) => action instanceof Map && nameOf(action.get('S')) === 'URI')
      .map((action) => textString(doc.resolve(action.get('URI'))));
    const height = mediaBox[3] - mediaBox[1];
    const lines = linesOf(glyphs, height);
    // Painted paths in points from the page's top left corner, as the lines are.
    const marks = found.marks.map((m) => ({ left: m.left, right: m.right, top: height - m.high, bottom: height - m.low, fill: m.fill }));
    const unmapped = glyphs.reduce((n, g) => n + g.unmapped, 0);
    return { mediaBox, lines, marks, text: lines.map((l) => l.text).join('\n'), links: annotations, images, fills, glyphs: glyphs.length, unmapped };
  });
  const metadata = catalog.get('Metadata');
  const xmp = metadata instanceof Ref ? doc.streamBytes(metadata).toString('utf8') : '';
  const imageStreams = accountFor(doc, notes);
  return {
    version: doc.version,
    updates: doc.updates,
    info: Object.fromEntries(info),
    lang: textString(doc.resolve(catalog.get('Lang'))),
    tagged: markInfo instanceof Map && markInfo.get('Marked') === true,
    structTree: catalog.has('StructTreeRoot'),
    displayDocTitle: viewer instanceof Map && viewer.get('DisplayDocTitle') === true,
    xmp,
    pages,
    fonts: [...fonts.values()].map((f) => ({
      name: f.baseFont,
      subtype: f.subtype,
      descendant: f.descendant ?? null,
      embedded: f.embedded,
      fontFile: f.fontFile ?? null,
      multiChar: f.multiChar,
    })),
    text: pages.map((p) => p.text).join('\n'),
    otherText: notes,
    imageStreams,
    unmapped: pages.reduce((sum, p) => sum + p.unmapped, 0),
  };
}

/** White space folded to single spaces, so a phrase or an allowed sentence that wraps still matches. */
const collapse = (text) => text.replace(/\s+/g, ' ').trim();

/**
 * What a scan reads from a PDF, white space collapsed. `text` is the text of every page; `meta`
 * is all the other text in the file: every string and name of every object and trailer (the
 * document information, link addresses, outlines, annotations, form fields and structure-tree
 * alternate text among them), the XMP metadata, comments, marked-content properties and the drawn
 * text an ActualText replaces. The banned-topic rules run on both; the number rule runs on `text`
 * alone, since the rest holds the writer's version, dates and offsets. `unmapped` counts glyphs
 * whose text no scan can read; `images` counts the image streams and inline images, whose pixels
 * it does not read. Like readPdf, it throws on anything in the file it does not read.
 */
export function pdfScanText(bytes) {
  const pdf = readPdf(bytes);
  return {
    text: collapse(pdf.text),
    meta: collapse(pdf.otherText.join(' ')),
    pages: pdf.pages.length,
    images: pdf.imageStreams + pdf.pages.reduce((n, page) => n + page.images.filter((name) => name === 'inline').length, 0),
    unmapped: pdf.unmapped,
  };
}
