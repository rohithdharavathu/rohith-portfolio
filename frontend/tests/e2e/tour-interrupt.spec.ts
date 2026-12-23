/**
 * Checklist item 5: the nav, next buttons, "Skip the tour", "Hold to replay", the "How it was
 * built" link, search results and the phone menu all work mid-animation, and leave no cursor,
 * box or half-typed text behind (brief 6.5, REQ-5). A newer transition replaces the running one.
 * The search and phone-menu cases use the fixed names of decision D33 for the Interactions part's
 * search and phone menu. Owned by the Tour engine part.
 */
import { site } from '@/content/site';
import { sectionById, type SectionId } from '@/lib/sections';
import { expect, saveView, test, TOUR_VIEWPORT } from './fixtures';
import type { Locator, Page } from '@playwright/test';

test.use({ viewport: TOUR_VIEWPORT });

declare global {
  interface Window {
    /** Sections in the order they started a build (entered "skeleton"). */
    __builds?: string[];
  }
}

/** Logs every section that starts a build, from before the first page script runs. */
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

async function builds(page: Page): Promise<string[]> {
  return page.evaluate(() => window.__builds ?? []);
}

/** Waits, frame by frame, for `section` to reach `phase`; short phases are not missed. */
async function phase(page: Page, section: SectionId, value: string, timeout = 15_000): Promise<void> {
  await page.waitForFunction(
    ([id, wanted]) => document.querySelector(`section[data-section="${id}"]`)?.getAttribute('data-phase') === wanted,
    [section, value] as const,
    { polling: 'raf', timeout },
  );
}

/** The intro has typed itself out and the engine is running. */
async function introDone(page: Page): Promise<void> {
  await expect(page.locator('.agent-layer')).toHaveAttribute('data-engine', 'ready', { timeout: 15_000 });
  await expect(page.locator('[data-intro-legend]')).toHaveAttribute('data-shown', { timeout: 15_000 });
  await phase(page, 'intro', 'final', 15_000);
}

/** Waits for `section` to be on screen and fully built. */
async function built(page: Page, section: SectionId): Promise<void> {
  const root = sectionRoot(page, section);
  await expect(root).toBeVisible({ timeout: 15_000 });
  await expect(root).toHaveAttribute('data-phase', 'final', { timeout: 25_000 });
}

/** Nothing of an earlier run is left: no cursor, box, marquee, caret, skeleton or half-typed text. */
async function expectClean(page: Page, section: SectionId): Promise<void> {
  await expect(page.locator('section[data-section]:visible')).toHaveCount(1);
  await expect(sectionRoot(page, section)).toBeVisible();
  await expect(page.locator('.agent[data-on]')).toHaveCount(0);
  await expect(page.locator('[data-overlays] > *')).toHaveCount(0);
  // Only the build hooks on and inside sections: a control elsewhere may use the same attribute
  // names, as ProgressButton's data-phase does on /resume.
  await expect(page.locator('[data-section][data-phase]:not([data-phase="final"])')).toHaveCount(0);
  await expect(page.locator('[data-section] [data-state]')).toHaveCount(0);
  await expect(page.locator('.build-caret')).toHaveCount(0);
  // Only the intro's build hooks: the gallery marks its back-facing tiles with data-away too.
  await expect(page.locator('[data-intro-line][data-highlight], [data-intro-button][data-away]')).toHaveCount(0);
  if (section === 'intro') {
    await expect(page.locator('[data-intro-line="1"]')).toHaveText(site.intro.line1);
    await expect(page.locator('[data-intro-line="2"]')).toHaveText(site.intro.line2);
  } else {
    await expect(sectionRoot(page, section).locator('[data-type]')).toHaveText(sectionById(section).label);
  }
  await expect(page.locator('.agent-layer')).not.toHaveAttribute('data-engine', 'waiting');
}

const navLink = (page: Page, label: string) =>
  page.getByRole('navigation', { name: site.selfWritten.nav }).getByRole('link', { name: label, exact: true });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(logBuilds);
  await saveView(page, 'tour');
  await page.goto('/');
  await expect(page.locator('.agent-layer')).toHaveAttribute('data-engine', 'ready', { timeout: 15_000 });
});

test('the nav replaces a running build, and the replaced section is left complete', async ({ page }) => {
  await introDone(page);
  await page.getByRole('button', { name: site.intro.button }).click();
  await phase(page, 'experience', 'layout', 10_000);
  await expect(page.locator('[data-overlays] .agent-box').first()).toBeAttached();
  await navLink(page, site.header.nav[1]!).click();
  await built(page, 'projects');
  await expectClean(page, 'projects');
  await expect(sectionRoot(page, 'experience')).toBeHidden();
  expect(await builds(page)).toEqual(['intro', 'experience', 'projects']);
});

test('the nav during the intro clear replaces it, and the first target is never built', async ({ page }) => {
  await introDone(page);
  await page.getByRole('button', { name: site.intro.button }).click();
  await phase(page, 'intro', 'clearing', 5_000);
  await navLink(page, site.header.nav[2]!).click();
  await built(page, 'off-the-clock');
  await expectClean(page, 'off-the-clock');
  expect(await builds(page)).toEqual(['intro', 'off-the-clock']);
});

test('a next button mid-build moves on to the next section', async ({ page }) => {
  await navLink(page, site.header.nav[1]!).click();
  await phase(page, 'projects', 'copy', 15_000);
  await page.getByRole('button', { name: site.projects.next }).click();
  await built(page, 'off-the-clock');
  await expectClean(page, 'off-the-clock');
  expect(await builds(page)).toEqual(['intro', 'projects', 'off-the-clock']);
});

test('"Skip the tour" mid-intro turns the agents off and goes on to Experience at once', async ({ page }) => {
  await phase(page, 'intro', 'heading');
  await page.getByRole('button', { name: site.intro.skip }).click();
  await expect(sectionRoot(page, 'experience')).toBeVisible();
  await expect(page.getByText(site.messages.tourOff)).toBeVisible();
  await expectClean(page, 'experience');
  await expect(page.locator('.agent-layer')).toHaveAttribute('data-engine', 'off');
  // Every later transition is instant: no build starts.
  const before = await builds(page);
  expect(before).toEqual(['intro']);
  await navLink(page, site.header.nav[3]!).click();
  await expect(sectionRoot(page, 'about')).toBeVisible();
  await expectClean(page, 'about');
  expect(await builds(page)).toEqual(before);
});

test('"Hold to replay" mid-build restarts the tour from the intro', async ({ page }) => {
  await navLink(page, site.header.nav[1]!).click();
  await phase(page, 'projects', 'layout', 10_000);
  const hold = sectionRoot(page, 'projects').getByRole('button', { name: site.footer.hold });
  await hold.focus();
  await page.keyboard.down(' ');
  await page.waitForTimeout(1100);
  await page.keyboard.up(' ');
  await expect(sectionRoot(page, 'intro')).toBeVisible();
  await expect(sectionRoot(page, 'projects')).toBeHidden();
  await expect(page.locator('.agent[data-on]')).toHaveCount(0);
  await expect(page.locator('[data-overlays] > *')).toHaveCount(0);
  await expect(sectionRoot(page, 'projects').locator('[data-state]')).toHaveCount(0);
  await introDone(page);
  await expectClean(page, 'intro');
  expect(await builds(page)).toEqual(['intro', 'projects', 'intro']);
});

test('"How it was built" builds About first, then scrolls to its part', async ({ page }) => {
  await navLink(page, site.header.nav[1]!).click();
  await built(page, 'projects');
  const project = site.projects.items.find((item) => item.metaLink);
  await page.getByRole('button', { name: project!.meta }).click();
  await built(page, 'about');
  await expectClean(page, 'about');
  const part = page.locator(`#${project!.metaLink}`);
  await expect(part).toBeInViewport();
  const top = await part.evaluate((element) => element.getBoundingClientRect().top);
  expect(top).toBeLessThan(200);
  expect(await builds(page)).toEqual(['intro', 'projects', 'about']);
});

test('going to the section on screen only scrolls, and completes a build still running in it', async ({ page }) => {
  await navLink(page, site.header.nav[3]!).click();
  await phase(page, 'about', 'layout', 10_000);
  await navLink(page, site.header.nav[3]!).click();
  await expectClean(page, 'about');
  await page.mouse.wheel(0, 900);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await navLink(page, site.header.nav[3]!).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expectClean(page, 'about');
  expect(await builds(page)).toEqual(['intro', 'about']);
});

test('a search result mid-build runs the same transition and lands on its item (decision D33)', async ({ page }) => {
  await navLink(page, site.header.nav[0]!).click();
  await phase(page, 'experience', 'layout', 10_000);
  await page.getByRole('button', { name: site.header.search.ariaLabel }).click();
  const entry = site.search.entries.find((item) => item.section === 'projects')!;
  await page.getByRole('searchbox', { name: site.header.search.ariaLabel }).fill(entry.title);
  await page.getByRole('button', { name: entry.title, exact: true }).click();
  await built(page, entry.section);
  await expectClean(page, entry.section);
  await expect(page.locator(`#${entry.target}`)).toBeInViewport();
  expect(await builds(page)).toEqual(['intro', 'experience', entry.section]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('a phone menu item mid-build runs the same transition (decisions D8 and D33)', async ({ page }) => {
    await introDone(page);
    await page.getByRole('button', { name: site.intro.button }).click();
    await phase(page, 'experience', 'layout', 10_000);
    await page.getByRole('button', { name: site.selfWritten.menu }).click();
    await page.getByRole('menuitem', { name: site.header.nav[3]!, exact: true }).click();
    await built(page, 'about');
    await expectClean(page, 'about');
    expect(await builds(page)).toEqual(['intro', 'experience', 'about']);
  });
});
