/**
 * The sections with the keyboard alone and reduced motion on (brief section 10, checklist item
 * 7): Tab reaches each section's controls and Enter works them. "Show my experience" and the next
 * buttons walk the tour in order, "How it was built" opens About at its part, About ends with no
 * next button, and "Skip the tour" goes on to Experience. Owned by the Sections part.
 */
import type { Locator, Page } from '@playwright/test';
import { site } from '@/content/site';
import { sectionById, type SectionId } from '@/lib/sections';
import { expect, saveView, test } from './fixtures';

const section = (page: Page, id: SectionId) => page.locator(`section[data-section="${id}"]`);

/**
 * Waits for a section to be built and for focus to settle: TourProvider moves focus to the new
 * section a moment after it shows, so Tab is pressed only after that, as a person would.
 */
async function arrive(page: Page, id: SectionId): Promise<void> {
  await expect(section(page, id)).toBeVisible();
  await expect(section(page, id)).toHaveAttribute('data-phase', 'final');
  await page
    .waitForFunction((sectionId) => document.activeElement?.closest('section')?.getAttribute('data-section') === sectionId, id, {
      timeout: 2_000,
    })
    .catch(() => undefined);
}

/** Presses Tab until the target has focus, as a keyboard user would. */
async function tabTo(page: Page, target: Locator): Promise<void> {
  await expect(target, 'the control is on screen').toBeVisible();
  for (let presses = 0; presses < 60; presses += 1) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  await expect(target, 'reached with Tab').toBeFocused();
}

test.describe('the sections with the keyboard alone', { tag: '@reduced-motion' }, () => {
  test('"Show my experience" and the next buttons walk the tour in order; About has none', async ({ page }) => {
    await saveView(page, 'tour');
    await page.goto('/');
    await tabTo(page, page.getByRole('button', { name: site.intro.button }));
    await page.keyboard.press('Enter');
    await arrive(page, 'experience');

    for (const id of ['experience', 'projects', 'off-the-clock'] as const) {
      const entry = sectionById(id);
      await tabTo(page, section(page, id).getByRole('button', { name: entry.nextLabel ?? '', exact: true }));
      await page.keyboard.press('Enter');
      await arrive(page, entry.next ?? 'about');
      await expect(section(page, id)).toBeHidden();
    }

    const about = section(page, 'about');
    await expect(about.locator('.section-footer .button-primary')).toHaveCount(0);
    await expect(about.getByRole('button', { name: site.footer.hold })).toBeVisible();
    await expect(about.locator('[data-box="closing"]')).toHaveText(site.about.contact.closing);
  });

  test('"How it was built" opens About at How this site was built', async ({ page }) => {
    await saveView(page, 'tour');
    await page.goto('/');
    await tabTo(page, page.getByRole('navigation', { name: site.selfWritten.nav }).getByText(site.header.nav[1], { exact: true }));
    await page.keyboard.press('Enter');
    await arrive(page, 'projects');
    const link = site.projects.items.find((project) => project.metaLink)!;
    await tabTo(page, section(page, 'projects').getByRole('button', { name: link.meta, exact: true }));
    await page.keyboard.press('Enter');
    await arrive(page, 'about');
    await expect(page.locator(`[id="${link.metaLink}"]`)).toBeInViewport();
  });

  test('"Skip the tour" goes on to Experience', async ({ page }) => {
    await saveView(page, 'tour');
    await page.goto('/');
    await tabTo(page, page.getByRole('button', { name: site.intro.skip }));
    await page.keyboard.press('Enter');
    await arrive(page, 'experience');
    await expect(section(page, 'intro')).toBeHidden();
  });
});
