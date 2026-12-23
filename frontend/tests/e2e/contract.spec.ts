/**
 * The build contract (brief 6.4, decision D3): every section exposes the hooks the registry
 * names, so one engine can build any of them. Owned by the Sections part.
 */
import { site } from '@/content/site';
import { SECTIONS } from '@/lib/sections';
import { expect, saveView, test } from './fixtures';

test('every section exposes the hooks the registry lists', async ({ page }) => {
  await saveView(page, 'tour');
  await page.goto('/');
  for (const section of SECTIONS) {
    const root = page.locator(`section[data-section="${section.id}"]`);
    await expect(root, section.id).toHaveCount(1);
    await expect(root).toHaveAttribute('aria-label', section.label);
    await expect(root).toHaveAttribute('id', section.id);
    if (section.id !== 'intro') await expect(root.locator('[data-type]'), `${section.id} heading`).toHaveCount(1);
    for (const group of section.groups) await expect(root.locator(`[data-box="${group.id}"]`), group.id).toHaveCount(1);
    for (const visual of section.visuals) {
      await expect(root.locator(`[data-visual="${visual.id}"][data-img="${visual.kind}"]`), visual.id).toHaveCount(1);
    }
    for (const landing of section.landings) await expect(root.locator(`[id="${landing}"]`), landing).toHaveCount(1);
  }
});

test('the intro and every footer strip expose the hooks the tour engine measures', async ({ page }) => {
  await saveView(page, 'tour');
  await page.goto('/');
  const intro = page.locator('section[data-section="intro"]');
  await expect(intro.locator('[data-intro-line="1"]')).toHaveCount(1);
  await expect(intro.locator('[data-intro-line="2"]')).toHaveCount(1);
  await expect(intro.locator('[data-intro-cta]')).toHaveCount(1);
  await expect(intro.locator('[data-intro-button] button')).toHaveText(site.intro.button);
  await expect(intro.locator('[data-intro-legend]')).toHaveCount(1);
  await expect(intro.locator('[data-intro-skip]')).toHaveText(site.intro.skip);
  for (const section of SECTIONS.filter((entry) => entry.id !== 'intro')) {
    for (const agent of ['claude', 'codex', 'gemini']) {
      await expect(page.locator(`section[data-section="${section.id}"] [data-dock="${agent}"]`), `${section.id} ${agent}`).toHaveCount(1);
    }
  }
});

test('only the intro shows on arrival, and a next button builds the next section', async ({ page }) => {
  await saveView(page, 'tour');
  await page.goto('/');
  await expect(page.locator('section[data-section]:visible')).toHaveCount(1);
  await expect(page.locator('section[data-section="intro"]')).toBeVisible();
  await page.locator('[data-intro-button] button').click();
  await expect(page.locator('section[data-section="experience"]')).toBeVisible();
  await expect(page.locator('section[data-section="intro"]')).toBeHidden();
});
