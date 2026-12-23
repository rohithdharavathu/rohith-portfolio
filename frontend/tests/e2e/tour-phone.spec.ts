/**
 * The tour on a 360 px phone (brief section 10): the intro clears and Experience builds without
 * the page ever scrolling sideways, the status bubbles flip to the cursor's left near the right
 * edge (brief 6.1), and the build ends with nothing left behind. Owned by the Tour engine part.
 */
import { site } from '@/content/site';
import { expect, saveView, test } from './fixtures';

test.use({ viewport: { width: 360, height: 740 } });

declare global {
  interface Window {
    __widest?: number;
    __flipped?: boolean;
  }
}

/** Samples, every frame, how far the page reaches past the viewport and whether a bubble flipped. */
function sample() {
  window.__widest = 0;
  window.__flipped = false;
  const frame = () => {
    const root = document.documentElement;
    window.__widest = Math.max(window.__widest ?? 0, root.scrollWidth - window.innerWidth);
    if (document.querySelector('.agent[data-on][data-flip]')) window.__flipped = true;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

test('the tour builds on a 360 px phone without sideways scroll, with bubbles flipped at the edge', async ({ page }) => {
  await saveView(page, 'tour');
  await page.goto('/');
  await expect(page.locator('.agent-layer')).toHaveAttribute('data-engine', 'ready', { timeout: 15_000 });
  await expect(page.locator('[data-intro-legend]')).toHaveAttribute('data-shown', { timeout: 15_000 });
  await expect(page.locator('section[data-section="intro"]')).toHaveAttribute('data-phase', 'final', { timeout: 10_000 });
  await page.evaluate(sample);
  await page.getByRole('button', { name: site.intro.button }).click();
  const experience = page.locator('section[data-section="experience"]');
  await expect(experience).toBeVisible({ timeout: 10_000 });
  await expect(experience).toHaveAttribute('data-phase', 'final', { timeout: 25_000 });
  expect(await page.evaluate(() => window.__widest)).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => window.__flipped)).toBe(true);
  await expect(page.locator('.agent[data-on]')).toHaveCount(0);
  await expect(page.locator('[data-overlays] > *')).toHaveCount(0);
  await expect(page.locator('[data-state]')).toHaveCount(0);
});
