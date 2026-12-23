/**
 * Helpers for the Interactions part's specs (not a spec itself). The animated tour engine builds
 * each section over several seconds once it is merged; these specs test the header and the
 * controls, so they turn the tour off first with "Skip the tour", after which every transition
 * is instant in the stub and in the engine alike (brief 6.5, decision D24). Owned by the
 * Interactions part.
 */
import type { Page } from '@playwright/test';
import { site } from '@/content/site';
import type { SectionId } from '@/lib/sections';
import { expect, saveView } from './fixtures';

export const section = (page: Page, id: SectionId) => page.locator(`section[data-section="${id}"]`);

export const navLink = (page: Page, label: string) =>
  page.getByRole('navigation', { name: site.selfWritten.nav }).getByRole('link', { name: label });

/** Waits until a section is on screen and the transition has settled, so key presses go where they are sent. */
export async function settled(page: Page, id: SectionId): Promise<void> {
  await expect(section(page, id)).toBeVisible();
  await expect(section(page, id)).toHaveAttribute('data-phase', 'final');
  // The tour moves focus to the section it opened; wait briefly for that before using the keyboard.
  await page.waitForFunction((target) => document.activeElement?.id === target, id, { timeout: 2000 }).catch(() => undefined);
}

/** A returning tour visitor at this size, with the tour turned off: lands on Experience. */
export async function openTourOff(page: Page, width = 1440, height = 900): Promise<void> {
  await page.setViewportSize({ width, height });
  await saveView(page, 'tour');
  await page.goto('/');
  await page.getByRole('button', { name: site.intro.skip }).click();
  await settled(page, 'experience');
}

/** With the tour off, opens a section from the nav (desktop) and waits for it to settle. */
export async function openSection(page: Page, id: SectionId): Promise<void> {
  const label = site.header.nav[['experience', 'projects', 'off-the-clock', 'about'].indexOf(id)];
  await navLink(page, label).click();
  await settled(page, id);
}
