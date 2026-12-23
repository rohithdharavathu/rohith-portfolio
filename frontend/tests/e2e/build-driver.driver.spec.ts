/**
 * The test-only build-state driver (decision D28): in a driver build, a spec can move a
 * section's build state the way the tour engine does, and the markup follows. Runs only with
 * `npm run build:driver && npm run test:e2e:driver`. Shared file: changes go through the integrator.
 */
import { expect, saveView, test } from './fixtures';

test('the driver puts a group in skeleton, places its chart, fills it and completes', async ({ page }) => {
  await saveView(page, 'tour');
  await page.goto('/');
  await page.waitForFunction(() => window.__rdBuild !== undefined);

  await page.evaluate(() => {
    const driver = window.__rdBuild!;
    driver.set('experience', { ...driver.skeleton('experience'), placed: ['qmon-chart'] });
  });
  const qmon = page.locator('[data-box="qmon"]');
  await expect(page.locator('section[data-section="experience"]')).toHaveAttribute('data-phase', 'skeleton');
  await expect(qmon).toHaveAttribute('data-state', 'skeleton');
  await expect(page.locator('[data-visual="qmon-chart"]')).toHaveAttribute('data-state', 'placed');
  await expect(page.locator('[data-visual="pace-chart"]')).toHaveAttribute('data-state', 'hidden');

  await page.evaluate(() => window.__rdBuild!.set('experience', (state) => ({ ...state, phase: 'copy', filled: ['qmon'] })));
  await expect(qmon).toHaveAttribute('data-state', 'filled');

  await page.evaluate(() => window.__rdBuild!.completeAll());
  await expect(qmon).not.toHaveAttribute('data-state');
  await expect(page.locator('section[data-section="experience"]')).toHaveAttribute('data-phase', 'final');
});
