/**
 * content/site.ts against its sources (checklist item 1): transcribed strings word for word from
 * 02-CONTENT.md, brief strings from 01-PRODUCT-BRIEF.md, self-written strings by the writing
 * rules, nothing from the banned list, and the asset files as named. Shared file: changes go
 * through the integrator.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  gallery,
  galleryCaption,
  sectionProgress,
  site,
  splittingStatus,
  subagentStatus,
} from '@/content/site';
import { SECTIONS, sectionOfLanding } from '@/lib/sections';
import { findBanned } from '../../scripts/banned-patterns.mjs';

const contentMd = readFileSync('.kiro/steering/02-CONTENT.md', 'utf8').replace(/\*\*/g, '');
const briefMd = readFileSync('.kiro/steering/01-PRODUCT-BRIEF.md', 'utf8').replace(/\*\*/g, '');

/** Keys whose values are ids or kinds, not copy. */
const ID_KEYS = new Set(['id', 'agent', 'badge', 'kind', 'scale', 'metaLink', 'section', 'target']);

function* strings(value: unknown, path: string[] = []): Generator<[string, string]> {
  if (typeof value === 'string') yield [path.join('.'), value];
  else if (Array.isArray(value)) for (const [i, item] of value.entries()) yield* strings(item, [...path, String(i)]);
  else if (value && typeof value === 'object')
    for (const [key, item] of Object.entries(value)) if (!ID_KEYS.has(key)) yield* strings(item, [...path, key]);
}

const { brief, selfWritten, assets, ...transcribed } = site;

const partStrings = Object.entries(
  import.meta.glob<{ strings: Record<string, string> }>('../../content/parts/*.ts', { eager: true }),
).flatMap(([file, mod]) => Object.entries(mod.strings).map(([key, text]): [string, string] => [`${file}:${key}`, text]));

describe('content/site.ts', () => {
  it('copies every transcribed string word for word from 02-CONTENT.md', () => {
    const missing = [...strings(transcribed)].filter(([, text]) => !contentMd.includes(text));
    expect(missing).toEqual([]);
  });

  it('takes the brief strings from 01-PRODUCT-BRIEF.md', () => {
    const missing = [...strings(brief)].filter(([, text]) => !briefMd.includes(text));
    expect(missing).toEqual([]);
    expect(briefMd).toContain('Splitting the copy across n subagents');
    expect(splittingStatus(3)).toBe('Splitting the copy across 3 subagents');
    expect(briefMd).toContain('Subagent k: <group title>');
    expect(subagentStatus(2, 'QMon')).toBe('Subagent 2: QMon');
  });

  it('writes its own strings by the writing rules of 02-CONTENT.md', () => {
    for (const [path, text] of [...strings(selfWritten), ...partStrings]) {
      expect(text, path).not.toMatch(/[—!]/);
      expect(text.charAt(0), `${path} starts in sentence case`).toBe(text.charAt(0).toUpperCase());
      expect(text, `${path} uses no "not X but Y"`).not.toMatch(/\bnot\b[^.]*\bbut\b/i);
    }
  });

  it('holds nothing from the banned list', () => {
    const all = [...strings(site), ...partStrings];
    const hits = all.flatMap(([path, text]) => findBanned(text).map((finding) => `${path}: ${finding.topic}`));
    expect(hits).toEqual([]);
  });

  it('builds the progress text and gallery captions from 02-CONTENT.md words', () => {
    expect(contentMd).toContain('Section 1 of 4');
    expect(sectionProgress(1)).toBe('Section 1 of 4');
    expect(sectionProgress(3)).toBe('Section 3 of 4, one to go');
    expect(contentMd).toContain('"Painting 2 of 5" or "Photograph 3 of 4"');
    expect(galleryCaption('painting', 2, 5)).toBe('Painting 2 of 5');
    expect(galleryCaption('photograph', 3, 4)).toBe('Photograph 3 of 4');
  });
});

describe('assets', () => {
  const files = [assets.photo, assets.portraitColour, ...Object.values(assets.logos), ...assets.gallery];

  it('exist in public/ with the sizes content/site.ts states', async () => {
    for (const file of files) {
      const path = `public${file.src}`;
      expect(existsSync(path), path).toBe(true);
      const meta = await sharp(path).metadata();
      expect([meta.width, meta.height], path).toEqual([file.width, file.height]);
    }
    // The colour portrait's file, preloaded on "/", is no heavier than photo-bw.jpg (66,863 bytes).
    expect(statSync(`public${assets.portraitColour.src}`).size).toBeLessThanOrEqual(statSync(`public${assets.photo.src}`).size);
    expect(statSync(`public${assets.photo.src}`).size).toBe(66863);
  });

  it('keep the logos as the JPG files supplied', () => {
    for (const logo of Object.values(assets.logos)) expect(logo.src).toMatch(/^\/assets\/logos\/(claude|codex|gemini)\.jpg$/);
  });

  it('list paintings first, then photographs, with counted captions', () => {
    expect(gallery.map((image) => image.caption)).toEqual([
      'Painting 1 of 2',
      'Painting 2 of 2',
      'Photograph 1 of 5',
      'Photograph 2 of 5',
      'Photograph 3 of 5',
      'Photograph 4 of 5',
      'Photograph 5 of 5',
    ]);
  });
});

describe('section registry', () => {
  it('lists the five sections in tour order', () => {
    expect(SECTIONS.map((section) => section.id)).toEqual(['intro', 'experience', 'projects', 'off-the-clock', 'about']);
  });

  it('gives every group and visual a unique id', () => {
    const ids = SECTIONS.flatMap((section) => [...section.groups.map((g) => g.id), ...section.visuals.map((v) => v.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('lands every search result inside the section it names', () => {
    for (const entry of site.search.entries) expect(sectionOfLanding(entry.target)?.id, entry.title).toBe(entry.section);
  });

  it('titles every group with 02-CONTENT.md text', () => {
    for (const section of SECTIONS) for (const group of section.groups) expect(contentMd, group.id).toContain(group.title);
  });
});
