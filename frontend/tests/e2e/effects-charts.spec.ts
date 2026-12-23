/**
 * The Experience figures (brief 7.3, 02-CONTENT.md section 7): every bar carries its value as
 * text, each figure's bars run on tracks of one width, and each PACE row draws its before and after
 * bars on one scale. Owned by the Effects part.
 */
import type { Page } from '@playwright/test';
import { site, type LmsFigure, type PaceFigure, type QmonFigure } from '@/content/site';
import { expect, saveView, test } from './fixtures';

const [hdfc, trianz] = site.experience.roles;
const qmon = hdfc!.items[0]!.figure as QmonFigure;
const pace = hdfc!.items[1]!.figure as PaceFigure;
const lms = trianz!.items[0]!.figure as LmsFigure;

async function openExperience(page: Page): Promise<void> {
  await saveView(page, 'tour');
  await page.goto('/');
  // "Skip the tour" goes on to Experience, with every transition instant.
  await page.getByRole('button', { name: site.intro.skip }).click();
  await expect(page.locator('section[data-section="experience"]')).toBeVisible();
}

interface Geometry {
  readonly tracks: number[];
  /** Each bar's width over its track's width. */
  readonly shares: number[];
  readonly transforms: string[];
}

async function geometry(page: Page, visual: string): Promise<Geometry> {
  return page.locator(`[data-visual="${visual}"]`).evaluate((figure) => {
    const bars = [...figure.querySelectorAll<HTMLElement>('[data-bar]')];
    const tracks = [...figure.querySelectorAll<HTMLElement>('.chart__track')].map((track) => track.getBoundingClientRect().width);
    return {
      tracks,
      shares: bars.map((bar) => bar.getBoundingClientRect().width / bar.parentElement!.getBoundingClientRect().width),
      transforms: bars.map((bar) => getComputedStyle(bar).transform),
    };
  });
}

const spread = (values: readonly number[]) => Math.max(...values) - Math.min(...values);

test('every bar carries its value as text, and the QMon note reads as a sentence', async ({ page }) => {
  await openExperience(page);
  const figure = (visual: string) => page.locator(`[data-visual="${visual}"]`);
  await expect(figure('qmon-chart')).toContainText(qmon.caption);
  for (const row of qmon.rows) {
    await expect(figure('qmon-chart')).toContainText(row.label);
    await expect(figure('qmon-chart')).toContainText(row.value);
  }
  for (const row of pace.rows) {
    await expect(figure('pace-chart')).toContainText(row.label);
    await expect(figure('pace-chart')).toContainText(row.before.text);
    await expect(figure('pace-chart')).toContainText(row.after.text);
  }
  for (const bar of lms.bars) {
    await expect(figure('lms-chart')).toContainText(bar.label);
    if (bar.value) await expect(figure('lms-chart')).toContainText(bar.value);
  }
  const note = figure('qmon-chart').locator('.chart__note');
  await expect(note).toHaveText(qmon.rows[0]!.note!);
  expect(await note.evaluate((node) => getComputedStyle(node, '::first-letter').textTransform)).toBe('uppercase');
});

test('each figure runs its bars on one track width, and each PACE row on one scale', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openExperience(page);
  const close = (actual: readonly number[], expected: readonly number[]) => {
    expect(actual).toHaveLength(expected.length);
    actual.forEach((share, i) => expect(share, `bar ${i}`).toBeCloseTo(expected[i]!, 2));
  };

  const q = await geometry(page, 'qmon-chart');
  expect(spread(q.tracks)).toBeLessThan(0.5);
  close(q.shares, [0.4, 0.15, 0.02, 0.17]);

  // Before, then after, per row: 9.2M against 10M to 12M, 7% against 11%, 36% against 44%,
  // 10 of 40 against 22 of 50 as shares, and 24 h against 2 h on one time axis.
  const p = await geometry(page, 'pace-chart');
  expect(spread(p.tracks)).toBeLessThan(0.5);
  close(p.shares, [9.2 / 12, 12 / 12, 7 / 11, 1, 36 / 44, 1, 10 / 40, 22 / 50, 24 / 24, 2 / 24]);
  const range = await page.locator('[data-visual="pace-chart"] .chart__solid').evaluate((solid) => {
    const track = solid.closest('.chart__track')!.getBoundingClientRect();
    return solid.getBoundingClientRect().width / track.width;
  });
  expect(range).toBeCloseTo(10 / 12, 2);
  const axis = page.locator('[data-visual="pace-chart"] .chart__axis');
  await expect(axis).toHaveCount(1);
  expect((await axis.boundingBox())!.width).toBeCloseTo(p.tracks[0]!, 0);

  const l = await geometry(page, 'lms-chart');
  expect(spread(l.tracks)).toBeLessThan(0.5);
  close(l.shares, [1, 0.65]);
});

test('at 360 px every figure fits the page, with its tracks still of one width', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await openExperience(page);
  for (const visual of ['qmon-chart', 'pace-chart', 'lms-chart']) {
    const box = (await page.locator(`[data-visual="${visual}"]`).boundingBox())!;
    expect(box.x, visual).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, visual).toBeLessThanOrEqual(360);
    const { tracks } = await geometry(page, visual);
    expect(spread(tracks), visual).toBeLessThan(0.5);
    expect(Math.min(...tracks), visual).toBeGreaterThan(100);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test('with reduced motion every bar shows its final value at once', { tag: '@reduced-motion' }, async ({ page }) => {
  await openExperience(page);
  for (const visual of ['qmon-chart', 'pace-chart', 'lms-chart']) {
    const { shares, transforms } = await geometry(page, visual);
    expect(transforms.every((transform) => transform === 'none'), visual).toBe(true);
    expect(shares.every((share) => share > 0), visual).toBe(true);
  }
});
