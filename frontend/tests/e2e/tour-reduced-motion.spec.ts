/**
 * Reduced motion (brief 6.5, REQ-7.1): no cursors, no typing, no masks; sections switch at once,
 * charts show their final values, and the engine chunk is never fetched. Every test here is
 * tagged @reduced-motion, so it runs in the reduced-motion project with
 * prefers-reduced-motion: reduce. Owned by the Tour engine part.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '@/content/site';
import type { SectionId } from '@/lib/sections';
import { expect, saveView, test } from './fixtures';
import type { Page } from '@playwright/test';

declare global {
  interface Window {
    __phases?: string[];
  }
}

/** Logs every build phase any section enters, from before the first page script runs. */
function logPhases() {
  window.__phases = [];
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      const target = mutation.target as Element;
      window.__phases!.push(`${target.getAttribute('data-section')}=${target.getAttribute('data-phase')}`);
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-phase'] });
}

function engineChunk(): string {
  const dir = join('.next', 'static', 'chunks');
  const file = readdirSync(dir).find(
    (name) => name.endsWith('.js') && readFileSync(join(dir, name), 'utf8').includes('No AgentLayer on the page'),
  );
  if (!file) throw new Error('No engine chunk in .next/static/chunks; run npm run build first.');
  return `/_next/static/chunks/${file}`;
}

const sectionRoot = (page: Page, section: SectionId) => page.locator(`section[data-section="${section}"]`);

async function expectStill(page: Page, section: SectionId): Promise<void> {
  await expect(sectionRoot(page, section)).toBeVisible();
  await expect(page.locator('[data-phase]:not([data-phase="final"])')).toHaveCount(0);
  await expect(page.locator('[data-state]')).toHaveCount(0);
  await expect(page.locator('.build-caret')).toHaveCount(0);
  await expect(page.locator('.agent[data-on]')).toHaveCount(0);
  await expect(page.locator('[data-overlays] > *')).toHaveCount(0);
}

test.describe('with reduced motion', () => {
  test('the intro shows in full at once and the engine is never fetched', { tag: '@reduced-motion' }, async ({ page }) => {
    const chunk = engineChunk();
    const requested: string[] = [];
    page.on('request', (request) => requested.push(new URL(request.url()).pathname));
    await page.addInitScript(logPhases);
    await saveView(page, 'tour');
    await page.goto('/');
    await expect(page.locator('[data-intro-line="1"]')).toHaveText(site.intro.line1);
    await expect(page.locator('[data-intro-line="2"]')).toHaveText(site.intro.line2);
    await expect(page.getByRole('button', { name: site.intro.button })).toBeEnabled();
    await expect(page.locator('[data-intro-legend]')).toHaveAttribute('data-shown');
    await expect(page.locator('.agent-layer')).toHaveAttribute('data-engine', 'off');
    for (const selector of ['[data-intro-line="1"]', '[data-intro-cta]', '[data-intro-legend]', '[data-visual="intro-portrait"]']) {
      expect(await page.locator(selector).evaluate((element) => getComputedStyle(element).visibility), selector).toBe('visible');
    }
    await expectStill(page, 'intro');
    await page.waitForTimeout(1000);
    expect(requested).not.toContain(chunk);
    expect(await page.evaluate(() => window.__phases)).toEqual([]);
  });

  test('every transition is instant, with charts at their final values', { tag: '@reduced-motion' }, async ({ page }) => {
    await page.addInitScript(logPhases);
    await saveView(page, 'tour');
    await page.goto('/');
    await page.getByRole('button', { name: site.intro.button }).click();
    await expectStill(page, 'experience');
    await expect(page.locator('[data-visual="qmon-chart"]')).toBeVisible();
    await page.getByRole('button', { name: site.experience.next }).click();
    await expectStill(page, 'projects');
    const project = site.projects.items.find((item) => item.metaLink)!;
    await page.getByRole('button', { name: project.meta }).click();
    await expectStill(page, 'about');
    await expect(page.locator(`#${project.metaLink}`)).toBeInViewport();
    await page.getByRole('link', { name: site.header.name }).click();
    await expectStill(page, 'intro');
    expect(await page.evaluate(() => window.__phases)).toEqual([]);
  });

  test('skip and hold to replay switch at once', { tag: '@reduced-motion' }, async ({ page }) => {
    await page.addInitScript(logPhases);
    await saveView(page, 'tour');
    await page.goto('/');
    await page.getByRole('button', { name: site.intro.skip }).click();
    await expectStill(page, 'experience');
    await expect(page.getByText(site.messages.tourOff)).toBeVisible();
    await sectionRoot(page, 'experience').getByRole('button', { name: site.footer.hold }).focus();
    await page.keyboard.down(' ');
    await page.waitForTimeout(1100);
    await page.keyboard.up(' ');
    await expectStill(page, 'intro');
    await expect(page.locator('[data-intro-line="2"]')).toHaveText(site.intro.line2);
    expect(await page.evaluate(() => window.__phases)).toEqual([]);
  });
});
