/**
 * The search matcher behind the header search (interaction 8; Postel's law, brief section 9).
 * It reads the index in content/site.ts (02-CONTENT.md section 14) and forgives what people type:
 * - case and accents are folded, so "resume" finds "résumé";
 * - the synonym groups in site.search match both ways ("rag" finds "retrieval" and back), the
 *   one-way pairs one way ("hire" finds "contact");
 * - a typed word of four letters or more may have one letter wrong, missing or extra;
 * - a word also matches the start of a longer one ("lang" finds "LangGraph").
 * A result needs one matching word; results are sorted by score, ties in index order. The entry
 * for "cv" and "résumé" leads to /resume (decision D13). Pure functions with no DOM, so
 * tests/unit/search-match.test.ts runs them in Node. Owned by the Interactions part.
 */
import { site, type SearchEntry } from '@/content/site';

export interface SearchItem {
  /** The result button's name (decision D33). */
  readonly title: string;
  /** The section label shown beside the title, as 02-CONTENT.md section 14 writes it. */
  readonly where: string;
  /** The place in the tour the result jumps to; null for the résumé entry, which opens /resume. */
  readonly entry: SearchEntry | null;
}

/** Most results shown at once, so the list stays short (Hick's law). */
export const RESULT_LIMIT = 6;

const { search } = site;

/** Lower case with accents removed: "Résumé" becomes "resume". */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** The folded words of a text; anything but letters and digits splits words ("text-to-sql"). */
export function toWords(text: string): string[] {
  return fold(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/** True when one letter inserted, removed or changed turns a into b. */
export function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (a.length > b.length) i += 1;
    else if (b.length > a.length) j += 1;
    else {
      i += 1;
      j += 1;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/** A typed word of four letters or more against a word of the index (02-CONTENT.md section 14). */
function isTypo(typed: string, word: string): boolean {
  return typed.length >= search.typo.minWordLength && word.length >= 3 && withinOneEdit(typed, word);
}

const groups = search.synonymGroups.map((group) => group.map(fold));
const oneWay = search.synonymOneWay.map(([from, to]) => [fold(from), fold(to)] as const);

/** The other words a typed word stands for, through the synonyms, with typos forgiven. */
export function synonymsOf(typed: string): string[] {
  const found = new Set<string>();
  const near = (word: string) => typed === word || isTypo(typed, word);
  for (const group of groups) if (group.some(near)) for (const word of group) found.add(word);
  for (const [from, to] of oneWay) if (near(from)) found.add(to);
  found.delete(typed);
  return [...found];
}

interface IndexedItem {
  readonly item: SearchItem;
  /** Words per field, with the weight of a match in that field. */
  readonly fields: readonly { readonly words: readonly string[]; readonly weight: number }[];
}

const TITLE_WEIGHT = 1.25;
const KEYWORD_WEIGHT = 1;
const WHERE_WEIGHT = 0.75;

function indexed(item: SearchItem, keywords: string): IndexedItem {
  const unique = (text: string) => [...new Set(toWords(text))];
  return {
    item,
    fields: [
      { words: unique(item.title), weight: TITLE_WEIGHT },
      { words: unique(keywords), weight: KEYWORD_WEIGHT },
      { words: unique(item.where), weight: WHERE_WEIGHT },
    ],
  };
}

/** The index in the order 02-CONTENT.md section 14 lists it, then the résumé entry. */
const INDEX: readonly IndexedItem[] = [
  ...search.entries.map((entry) => indexed({ title: entry.title, where: entry.where, entry }, entry.keywords)),
  indexed({ title: search.resume.title, where: search.resume.where, entry: null }, search.resume.keywords.join(' ')),
];

/** Every item search can return, in index order. */
export const SEARCH_ITEMS: readonly SearchItem[] = INDEX.map((entry) => entry.item);

interface TypedWord {
  readonly word: string;
  readonly synonyms: readonly string[];
  /** A short word ("to", "b") matches the start of a longer word only while it is still being typed. */
  readonly prefix: boolean;
}

/** How well one typed word matches one word of the index: 0 when it does not. */
function wordScore(typed: TypedWord, word: string): number {
  if (typed.word === word) return 3;
  if (typed.prefix && word.startsWith(typed.word)) return 2;
  if (isTypo(typed.word, word)) return 1.5;
  if (typed.word.length >= 3 && word.includes(typed.word)) return 1;
  return 0;
}

/** How well a synonym of a typed word matches one word of the index. */
function synonymScore(synonym: string, word: string): number {
  if (synonym === word) return 2.5;
  if (word.startsWith(synonym)) return 1.5;
  return 0;
}

function itemScore(entry: IndexedItem, typedWords: readonly TypedWord[]): number {
  let total = 0;
  for (const typed of typedWords) {
    let best = 0;
    for (const field of entry.fields) {
      for (const word of field.words) {
        let score = wordScore(typed, word);
        for (const synonym of typed.synonyms) score = Math.max(score, synonymScore(synonym, word));
        best = Math.max(best, score * field.weight);
      }
    }
    total += best;
  }
  return total;
}

/** The results for what was typed: best first, at most `limit`; none for an empty query. */
export function searchSite(query: string, limit = RESULT_LIMIT): readonly SearchItem[] {
  const words = [...new Set(toWords(query))];
  const typedWords = words.map(
    (word, n): TypedWord => ({ word, synonyms: synonymsOf(word), prefix: word.length >= 3 || n === words.length - 1 }),
  );
  if (typedWords.length === 0) return [];
  return INDEX.map((entry, order) => ({ entry, order, score: itemScore(entry, typedWords) }))
    .filter((scored) => scored.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((scored) => scored.entry.item);
}
