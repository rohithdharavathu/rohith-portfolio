/**
 * The spiral gallery's start handle, driven through the test-only build-state driver (decision
 * D28): while a build has not placed it the gallery is hidden and takes no input; once placed it
 * starts from the first painting. Runs only with `npm run build:driver && npm run test:e2e:driver`.
 * Owned by the Effects part.
 */
import type { Locator, Page } from '@playwright/test';
import { gallery, site } from '@/content/site';
import { expect, saveView, test } from './fixtures';

const LONG = { timeout: 30_000 };

/** A section shown and done building: final, and still final a moment later. */
async function settled(section: Locator): Promise<void> {
  await expect(section).toBeVisible(LONG);
  await expect(section).toHaveAttribute('data-phase', 'final', LONG);
  await section.page().waitForTimeout(300);
  await expect(section).toHaveAttribute('data-phase', 'final', LONG);
}

async function openGallery(page: Page): Promise<Locator> {
  await saveView(page, 'tour');
  await page.goto('/');
  await page.waitForFunction(() => window.__rdBuild !== undefined);
  await page.waitForTimeout(1000);
  await settled(page.locator('section[data-section="intro"]'));
  await page.getByRole('navigation', { name: site.selfWritten.nav }).getByRole('link', { name: site.header.nav[2]! }).click();
  await settled(page.locator('section[data-section="off-the-clock"]'));
  await expect(page.getByRole('region', { name: site.selfWritten.gallery })).toBeVisible();
  // Found by its markup, so it can still be reached while a build hides it.
  return page.locator('[data-visual="gallery-spiral"] [role="region"]');
}

/** Sends a key to the stage the way a keyboard would, even while the stage cannot take focus. */
async function sendKey(stage: Locator, key: string): Promise<void> {
  await stage.evaluate((node, name) => {
    node.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
  }, key);
}

test('start: the gallery waits, inert, until it is placed, then starts from the first painting', async ({ page }) => {
  const stage = await openGallery(page);
  const caption = page.locator('section[data-section="off-the-clock"] [aria-live="polite"]');
  const visual = page.locator('[data-visual="gallery-spiral"]');
  const firstTile = page.locator('[data-tile]').first();
  await expect(caption).toHaveText(gallery[0]!.caption);

  for (let i = 0; i < 3; i++) await sendKey(stage, 'ArrowRight');
  await expect(caption).toHaveText(gallery[3]!.caption);

  // A rebuild hides the gallery. It takes no keys and is not started again yet.
  await page.evaluate(() => window.__rdBuild!.reset('off-the-clock', 'skeleton'));
  await expect(visual).toHaveAttribute('data-state', 'hidden');
  await sendKey(stage, 'ArrowRight');
  await page.waitForTimeout(400);
  await expect(caption).toHaveText(gallery[3]!.caption);

  // Placed: it starts from the first painting, at rest on the front.
  await page.evaluate(() =>
    window.__rdBuild!.set('off-the-clock', (state) => ({ ...state, phase: 'visuals', placed: ['gallery-spiral'] })),
  );
  await expect(visual).toHaveAttribute('data-state', 'placed');
  await expect(caption).toHaveText(gallery[0]!.caption);
  await expect(firstTile).toHaveAttribute('style', /translateY\(0px\) rotateY\(0deg\)/);

  // It takes input again, through the rest of the build and after it.
  await sendKey(stage, 'ArrowRight');
  await expect(caption).toHaveText(gallery[1]!.caption);
  await page.evaluate(() => window.__rdBuild!.completeAll());
  await sendKey(stage, 'ArrowLeft');
  await expect(caption).toHaveText(gallery[0]!.caption);
});
