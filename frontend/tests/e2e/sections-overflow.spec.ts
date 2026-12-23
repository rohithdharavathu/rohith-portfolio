/**
 * No horizontal scroll in any section (brief section 10, REQ-3.3): open each section through the
 * nav, or the intro through the name at the top left, and check the page's scrollWidth at the
 * six widths. The intro clips sideways for the button drag, so the spec also checks that no box
 * in a section reaches past the screen. "Skip the tour" first, so every transition is instant.
 * Owned by the Sections part.
 */
import type { Page } from '@playwright/test';
import { site } from '@/content/site';
import { SECTIONS, type SectionEntry } from '@/lib/sections';
import { expect, saveView, test, WIDTHS } from './fixtures';

const DESKTOP = { width: 1440, height: 900 } as const;

/**
 * After a resize, Chrome can keep vw-based sizes, and font sizes inherited from them, from the
 * old width for a few frames. Two frames, then a full style recalculation, give the layout a
 * visitor at that width sees.
 */
async function resize(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 800 });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const root = document.documentElement;
            const display = root.style.display;
            root.style.display = 'none';
            void root.offsetHeight;
            root.style.display = display;
            void root.offsetHeight;
            resolve();
          }),
        ),
      ),
  );
}

async function openSection(page: Page, section: SectionEntry): Promise<void> {
  if (section.navLabel) {
    await page.getByRole('navigation', { name: site.selfWritten.nav }).getByText(section.navLabel, { exact: true }).click();
  } else {
    await page.locator('header').getByRole('link', { name: site.header.name }).click();
  }
  await expect(page.locator(`section[data-section="${section.id}"]`)).toBeVisible();
  await expect(page.locator(`section[data-section="${section.id}"]`)).toHaveAttribute('data-phase', 'final');
}

/** Boxes in the section that reach past the screen, skipping content an ancestor clips sideways. */
function boxesPastTheScreen(id: string): string[] {
  const section = document.querySelector(`section[data-section="${id}"]`);
  if (!section) return [`no section ${id}`];
  const width = document.documentElement.clientWidth;
  const found: string[] = [];
  const visit = (element: Element) => {
    const style = getComputedStyle(element);
    if (style.display === 'none') return;
    const box = element.getBoundingClientRect();
    if (box.width > 0 && box.height > 0 && (box.left < -0.5 || box.right > width + 0.5)) {
      found.push(`${element.tagName.toLowerCase()} "${element.getAttribute('class') ?? ''}" from ${Math.round(box.left)} to ${Math.round(box.right)}`);
    }
    if (style.overflowX === 'visible') for (const child of element.children) visit(child);
  };
  for (const child of section.children) visit(child);
  return found;
}

test.describe('no horizontal scroll in the sections', () => {
  for (const section of SECTIONS) {
    test(`${section.id} at ${WIDTHS.join(', ')} px`, async ({ page }) => {
      await saveView(page, 'tour');
      await page.setViewportSize(DESKTOP);
      await page.goto('/');
      await page.getByRole('button', { name: site.intro.skip }).click();
      await openSection(page, section);
      for (const width of WIDTHS) {
        await resize(page, width);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${section.id}: page wider than the screen at ${width}px`).toBeLessThanOrEqual(0);
        expect(await page.evaluate(boxesPastTheScreen, section.id), `${section.id}: boxes past the screen at ${width}px`).toEqual([]);
      }
    });
  }
});
