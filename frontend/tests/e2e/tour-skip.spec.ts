/**
 * "Skip the tour" and "Hold to replay" (brief sections 3 and 6.5, decision D24), and the tour by
 * keyboard alone: skip turns the agents off and goes on to Experience, every later transition is
 * instant, a held "Hold to replay" turns the agents back on and restarts from the intro at the
 * first-visit pace, and a short tap only shows its toast. Owned by the Tour engine part.
 */
import { site } from '@/content/site';
import type { SectionId } from '@/lib/sections';
import { expect, saveView, test, TOUR_VIEWPORT } from './fixtures';
import type { Locator, Page } from '@playwright/test';

test.use({ viewport: TOUR_VIEWPORT });

declare global {
  interface Window {
    __builds?: string[];
  }
}

function logBuilds() {
  window.__builds = [];
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      const target = mutation.target as Element;
      if (target.getAttribute('data-phase') === 'skeleton') window.__builds!.push(target.getAttribute('data-section') ?? '');
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-phase'] });
}

const sectionRoot = (page: Page, section: SectionId): Locator => page.locator(`section[data-section="${section}"]`);
const layer = (page: Page) => page.locator('.agent-layer');
const builds = (page: Page) => page.evaluate(() => window.__builds ?? []);
const navLink = (page: Page, label: string) =>
  page.getByRole('navigation', { name: site.selfWritten.nav }).getByRole('link', { name: label, exact: true });

async function introDone(page: Page): Promise<void> {
  await expect(layer(page)).toHaveAttribute('data-engine', 'ready', { timeout: 15_000 });
  await expect(page.locator('[data-intro-legend]')).toHaveAttribute('data-shown', { timeout: 15_000 });
  await expect(sectionRoot(page, 'intro')).toHaveAttribute('data-phase', 'final', { timeout: 15_000 });
}

/** Holds a "Hold to replay" button with Space for longer than its 900 ms. */
async function holdToReplay(page: Page, section: SectionId): Promise<void> {
  await sectionRoot(page, section).getByRole('button', { name: site.footer.hold }).focus();
  await page.keyboard.down(' ');
  await page.waitForTimeout(1100);
  await page.keyboard.up(' ');
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(logBuilds);
  await saveView(page, 'tour');
  await page.goto('/');
  await introDone(page);
});

test('skip turns the agents off until a held "Hold to replay" restarts the tour from the intro', async ({ page }) => {
  await page.getByRole('button', { name: site.intro.skip }).click();
  await expect(sectionRoot(page, 'experience')).toBeVisible();
  await expect(sectionRoot(page, 'experience')).toBeFocused();
  await expect(sectionRoot(page, 'experience')).toHaveAttribute('data-phase', 'final');
  await expect(page.getByText(site.messages.tourOff)).toBeVisible();
  await expect(layer(page)).toHaveAttribute('data-engine', 'off');

  // Every later transition is instant: the next button, the nav, the name link.
  await page.getByRole('button', { name: site.experience.next }).click();
  await expect(sectionRoot(page, 'projects')).toBeVisible();
  await navLink(page, site.header.nav[3]!).click();
  await expect(sectionRoot(page, 'about')).toBeVisible();
  await page.getByRole('link', { name: site.header.name }).click();
  await expect(sectionRoot(page, 'intro')).toBeVisible();
  await expect(page.locator('[data-intro-line="2"]')).toHaveText(site.intro.line2);
  await navLink(page, site.header.nav[2]!).click();
  await expect(sectionRoot(page, 'off-the-clock')).toBeVisible();
  await expect(page.locator('.agent[data-on]')).toHaveCount(0);
  expect(await builds(page)).toEqual(['intro']);
  // Focus moves to the new section a frame after it shows; holding before that would lose the
  // focused button, and "Hold to replay" lets go when it loses focus.
  await expect(sectionRoot(page, 'off-the-clock')).toBeFocused();

  // A held "Hold to replay" turns the agents back on and plays the intro again.
  await holdToReplay(page, 'off-the-clock');
  await expect(sectionRoot(page, 'intro')).toBeVisible();
  await introDone(page);
  expect(await builds(page)).toEqual(['intro', 'intro']);

  // The tour is on again, at the first-visit pace: the next transition builds.
  await page.getByRole('button', { name: site.intro.button }).click();
  await expect(sectionRoot(page, 'experience')).toHaveAttribute('data-phase', 'layout', { timeout: 10_000 });
  await expect(layer(page)).toHaveAttribute('data-pace', 'first');
  await expect(sectionRoot(page, 'experience')).toHaveAttribute('data-phase', 'final', { timeout: 20_000 });
  expect(await builds(page)).toEqual(['intro', 'intro', 'experience']);
});

test('replay with the tour on restarts from the intro and resets the pace of sections seen', async ({ page }) => {
  await page.getByRole('button', { name: site.intro.button }).click();
  await expect(sectionRoot(page, 'experience')).toHaveAttribute('data-phase', 'dock', { timeout: 20_000 });
  await expect(sectionRoot(page, 'experience')).toHaveAttribute('data-phase', 'final', { timeout: 5_000 });
  await holdToReplay(page, 'experience');
  await expect(sectionRoot(page, 'intro')).toBeVisible();
  await expect(layer(page)).toHaveAttribute('data-pace', 'first');
  await introDone(page);
  await navLink(page, site.header.nav[0]!).click();
  await expect(sectionRoot(page, 'experience')).toHaveAttribute('data-phase', 'layout', { timeout: 10_000 });
  await expect(layer(page)).toHaveAttribute('data-pace', 'first');
  expect(await builds(page)).toEqual(['intro', 'experience', 'intro', 'experience']);
});

test('a short tap on "Hold to replay" shows its toast and does not replay', async ({ page }) => {
  await navLink(page, site.header.nav[1]!).click();
  await expect(sectionRoot(page, 'projects')).toBeVisible({ timeout: 10_000 });
  await expect(sectionRoot(page, 'projects')).toHaveAttribute('data-phase', 'final', { timeout: 25_000 });
  await sectionRoot(page, 'projects').getByRole('button', { name: site.footer.hold }).click();
  await expect(page.getByText(site.footer.holdToast)).toBeVisible();
  await page.waitForTimeout(1200);
  await expect(sectionRoot(page, 'projects')).toBeVisible();
  expect(await builds(page)).toEqual(['intro', 'projects']);
});

test('the tour runs from the keyboard alone, and focus follows each new section', async ({ page }) => {
  await page.getByRole('button', { name: site.intro.button }).focus();
  await page.keyboard.press('Enter');
  await expect(sectionRoot(page, 'experience')).toBeFocused({ timeout: 10_000 });
  await expect(sectionRoot(page, 'experience')).toHaveAttribute('data-phase', 'final', { timeout: 20_000 });
  const next = page.getByRole('button', { name: site.experience.next });
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(sectionRoot(page, 'projects')).toBeFocused({ timeout: 10_000 });
  await page.keyboard.press('Tab');
  const inside = await page.evaluate(() => document.activeElement?.closest('[data-section]')?.getAttribute('data-section'));
  expect(inside).toBe('projects');
  await expect(sectionRoot(page, 'projects')).toHaveAttribute('data-phase', 'final', { timeout: 20_000 });
  expect(await builds(page)).toEqual(['intro', 'experience', 'projects']);
});
