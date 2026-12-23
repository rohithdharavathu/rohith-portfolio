/**
 * The charts' grow handle, driven through the test-only build-state driver (decision D28): bars
 * sit at zero while their group is a skeleton, grow from the left when it is filled, and show their
 * final values at once when a build completes without filling them. Runs only with
 * `npm run build:driver && npm run test:e2e:driver`. Owned by the Effects part.
 */
import type { Locator, Page } from '@playwright/test';
import { site } from '@/content/site';
import { expect, saveView, test } from './fixtures';

const LONG = { timeout: 30_000 };
const CHARTS = ['qmon-chart', 'pace-chart', 'lms-chart'] as const;
type Chart = (typeof CHARTS)[number];

/** A section shown and done building: final, and still final a moment later. */
async function settled(section: Locator): Promise<void> {
  await expect(section).toBeVisible(LONG);
  await expect(section).toHaveAttribute('data-phase', 'final', LONG);
  await section.page().waitForTimeout(300);
  await expect(section).toHaveAttribute('data-phase', 'final', LONG);
}

async function openExperience(page: Page): Promise<void> {
  await saveView(page, 'tour');
  await page.goto('/');
  await page.waitForFunction(() => window.__rdBuild !== undefined);
  await page.waitForTimeout(1000);
  await settled(page.locator('section[data-section="intro"]'));
  await page.getByRole('navigation', { name: site.selfWritten.nav }).getByRole('link', { name: site.header.nav[0]! }).click();
  await settled(page.locator('section[data-section="experience"]'));
}

/** The drawn width of every bar of a chart, in px. */
async function widths(page: Page, chart: Chart): Promise<number[]> {
  return page
    .locator(`[data-visual="${chart}"] [data-bar]`)
    .evaluateAll((bars) => bars.map((bar) => bar.getBoundingClientRect().width));
}

const near = (a: readonly number[], b: readonly number[]) => a.every((value, i) => Math.abs(value - (b[i] ?? 0)) < 0.5);

test('grow: bars sit at zero in a skeleton group, grow from the left when it is filled, and complete at once', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openExperience(page);
  const final: Record<Chart, number[]> = {
    'qmon-chart': await widths(page, 'qmon-chart'),
    'pace-chart': await widths(page, 'pace-chart'),
    'lms-chart': await widths(page, 'lms-chart'),
  };
  for (const chart of CHARTS) expect(final[chart].every((width) => width > 0), chart).toBe(true);

  // Every chart placed while every group is a skeleton: the bars sit at zero.
  await page.evaluate(() => {
    const driver = window.__rdBuild!;
    driver.set('experience', { ...driver.skeleton('experience'), phase: 'visuals', placed: ['qmon-chart', 'pace-chart', 'lms-chart'] });
  });
  await expect(page.locator('[data-box="qmon"]')).toHaveAttribute('data-state', 'skeleton');
  for (const chart of CHARTS) {
    await expect(page.locator(`[data-visual="${chart}"]`)).toHaveAttribute('data-state', 'placed');
    expect((await widths(page, chart)).every((width) => width === 0), chart).toBe(true);
  }
  const transform = await page.locator('[data-visual="qmon-chart"] [data-bar]').first().evaluate((bar) => getComputedStyle(bar).transform);
  expect(transform).toBe('matrix(0, 0, 0, 1, 0, 0)');

  // QMon's group filled: its bars grow from the left over about 0.9 s; the others stay at zero.
  await page.evaluate(() => window.__rdBuild!.set('experience', (state) => ({ ...state, phase: 'copy', filled: ['hdfc', 'qmon'] })));
  await page.waitForTimeout(150);
  const growing = await widths(page, 'qmon-chart');
  expect(growing.some((width, i) => width > 0 && width < (final['qmon-chart'][i] ?? 0) - 1)).toBe(true);
  const left = await page
    .locator('[data-visual="qmon-chart"]')
    .evaluate((figure) => [...figure.querySelectorAll('[data-bar]')].map((bar) => [bar.getBoundingClientRect().left, bar.parentElement!.getBoundingClientRect().left]));
  for (const [bar, track] of left) expect(Math.abs((bar ?? 0) - (track ?? 0))).toBeLessThan(0.5);
  await expect.poll(async () => near(await widths(page, 'qmon-chart'), final['qmon-chart']), { timeout: 3000 }).toBe(true);
  expect((await widths(page, 'pace-chart')).every((width) => width === 0)).toBe(true);
  expect((await widths(page, 'lms-chart')).every((width) => width === 0)).toBe(true);

  // The build completes without filling PACE or Adaptive LMS (below the fold, or cancelled):
  // their bars show their final values at once, with no growth.
  await page.evaluate(() => window.__rdBuild!.completeAll());
  await page.waitForTimeout(50);
  expect(near(await widths(page, 'pace-chart'), final['pace-chart'])).toBe(true);
  expect(near(await widths(page, 'lms-chart'), final['lms-chart'])).toBe(true);
});
