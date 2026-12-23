/**
 * The search matcher (components/interactions/search-match.ts, Postel's law): accents folded,
 * "cv" and "résumé" lead to the recruiter view (decision D13), synonyms from site.search, and
 * one-letter typos in words of four letters or more (02-CONTENT.md section 14). Owned by the
 * Interactions part.
 */
import { describe, expect, it } from 'vitest';
import { fold, RESULT_LIMIT, SEARCH_ITEMS, searchSite, synonymsOf, toWords, withinOneEdit } from '@/components/interactions/search-match';
import { site } from '@/content/site';

const titles = (query: string) => searchSite(query).map((item) => item.title);
const resume = site.search.resume.title;

describe('folding and words', () => {
  it('folds case and accents', () => {
    expect(fold('Résumé')).toBe('resume');
    expect(fold('LangGraph')).toBe('langgraph');
  });

  it('splits on anything but letters and digits', () => {
    expect(toWords('NL-to-SQL agent')).toEqual(['nl', 'to', 'sql', 'agent']);
    expect(toWords('next.js, A/B')).toEqual(['next', 'js', 'a', 'b']);
  });

  it('counts one inserted, removed or changed letter as one edit', () => {
    expect(withinOneEdit('langgrph', 'langgraph')).toBe(true);
    expect(withinOneEdit('databricks', 'databrikcs')).toBe(false);
    expect(withinOneEdit('qmon', 'qmom')).toBe(true);
    expect(withinOneEdit('pace', 'paces')).toBe(true);
    expect(withinOneEdit('pace', 'place')).toBe(true);
    expect(withinOneEdit('pace', 'space1')).toBe(false);
  });
});

describe('the index', () => {
  it('holds every entry of 02-CONTENT.md section 14, then the résumé entry', () => {
    expect(SEARCH_ITEMS.map((item) => item.title)).toEqual([...site.search.entries.map((entry) => entry.title), resume]);
    expect(SEARCH_ITEMS.at(-1)?.entry).toBeNull();
  });

  it('finds every entry by its own title', () => {
    for (const item of SEARCH_ITEMS) expect(titles(item.title)[0], item.title).toBe(item.title);
  });

  it('returns nothing for an empty query or one of only spaces and marks', () => {
    expect(searchSite('')).toEqual([]);
    expect(searchSite('  ·  ')).toEqual([]);
  });

  it('shows at most six results', () => {
    expect(searchSite('a').length).toBeLessThanOrEqual(RESULT_LIMIT);
    expect(RESULT_LIMIT).toBe(6);
  });
});

describe('résumé and cv (decision D13)', () => {
  it('leads "cv" to the recruiter view', () => {
    expect(titles('cv')).toEqual([resume]);
    expect(titles('CV')).toEqual([resume]);
  });

  it('finds the recruiter view with or without accents', () => {
    expect(titles('résumé')).toEqual([resume]);
    expect(titles('resume')).toEqual([resume]);
    expect(titles('RÉSUMÉ')).toEqual([resume]);
  });

  it('forgives one letter in résumé', () => {
    expect(titles('resme')).toEqual([resume]);
    expect(titles('resumes')).toEqual([resume]);
  });
});

describe('synonyms from site.search', () => {
  it('matches the groups both ways', () => {
    expect(synonymsOf('rag')).toEqual(['retrieval']);
    expect(synonymsOf('retrieval')).toEqual(['rag']);
    expect(titles('retrieval')).toEqual(titles('rag'));
    expect(titles('rag')).toEqual(['PaperQA2 eval harness', 'Adaptive LMS']);
    expect(synonymsOf('agentic').sort()).toEqual(['agent', 'agents']);
    expect(titles('agentic')).toContain('Adaptive LMS');
    expect(titles('text2sql')[0]).toBe('NL-to-SQL agent');
    expect(titles('eval')).toEqual(expect.arrayContaining(['PaperQA2 eval harness', 'QMon']));
  });

  it('matches the one-way pairs one way only', () => {
    expect(titles('hire')).toEqual(['Contact']);
    expect(synonymsOf('contact')).toEqual([]);
    expect(titles('art')[0]).toBe('Paintings and photographs');
    expect(synonymsOf('painting')).toEqual([]);
    expect(synonymsOf('cv')).toEqual(['resume']);
  });

  it('answers every starter chip', () => {
    for (const chip of site.header.search.chips) expect(searchSite(chip).length, chip).toBeGreaterThan(0);
    expect(titles('LangGraph')).toEqual(['NL-to-SQL agent']);
    expect(titles('paintings')).toEqual(['Paintings and photographs']);
    expect(titles('agents')).toEqual(['NL-to-SQL agent', 'This portfolio', 'How this site was built', 'Adaptive LMS']);
  });
});

describe('one-letter typos (words of four letters or more)', () => {
  it('forgives a missing, extra or wrong letter', () => {
    expect(titles('langgrph')).toEqual(['NL-to-SQL agent']);
    expect(titles('databriks')).toEqual(['NL-to-SQL agent', 'PACE']);
    expect(titles('qmom')).toEqual(['QMon']);
    expect(titles('gemmini')).toEqual(['This portfolio', 'How this site was built']);
    expect(titles('evalution')[0]).toBe('PaperQA2 eval harness');
  });

  it('forgives a typo in a synonym too', () => {
    expect(titles('retrival')).toEqual(titles('rag'));
  });

  it('does not forgive typos in words under four letters', () => {
    expect(titles('qmn')).toEqual([]);
    expect(titles('rak')).toEqual([]);
  });

  it('does not accept two wrong letters', () => {
    expect(titles('lnaggraph')).toEqual([]);
  });

  it('shows the no-results case for unknown words', () => {
    expect(titles('zzzzzz')).toEqual([]);
  });
});

describe('ranking', () => {
  it('puts the entry that matches more of the words first', () => {
    expect(titles('how built')[0]).toBe('How this site was built');
    expect(titles('rag evaluation')[0]).toBe('PaperQA2 eval harness');
  });

  it('finds the start of a longer word', () => {
    expect(titles('lang')).toEqual(expect.arrayContaining(['NL-to-SQL agent', 'PaperQA2 eval harness', 'Adaptive LMS']));
  });

  it('lets a short word match the start of a longer one only while it is being typed', () => {
    expect(titles('nl to sql')).toEqual(['NL-to-SQL agent']);
    expect(titles('b.tech')).toEqual(['Education']);
    expect(titles('ag')).toEqual(expect.arrayContaining(['NL-to-SQL agent', 'This portfolio']));
  });

  it('finds entries by their section label', () => {
    expect(titles('projects')).toEqual(['NL-to-SQL agent', 'PaperQA2 eval harness', 'Job Ops', 'This portfolio']);
    expect(titles('papers')).toEqual(site.about.papers.items.map((paper) => paper.title));
  });

  it('points each tour result at its section and landing', () => {
    const [qmon] = searchSite('qmon');
    expect(qmon.entry).toMatchObject({ section: 'experience', target: 'qmon' });
    const [contact] = searchSite('email');
    expect(contact.entry).toMatchObject({ section: 'about', target: 'contact' });
  });
});
