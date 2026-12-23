/**
 * Shared Playwright pieces (decision D21). Every spec imports `test` and `expect` from here:
 * the console guard fails any test that logs a console error or warning, or throws on the page
 * (checklist item 9). Shared file: changes go through the integrator.
 */
import { test as base, expect, type Page } from '@playwright/test';

/** Widths the brief tests at (section 10). */
export const WIDTHS = [360, 390, 768, 1024, 1440, 1920] as const;

/** Widths checklist item 3 checks the recruiter switch at. */
export const SWITCH_WIDTHS = [360, 390, 768, 1024, 1440] as const;

/** Viewport for checklist item 4, where groups in view are counted (decision D4). */
export const TOUR_VIEWPORT = { width: 1440, height: 900 } as const;

export const test = base.extend<{ consoleGuard: void }>({
  consoleGuard: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') {
          problems.push(`${message.type()}: ${message.text()}`);
        }
      });
      page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
      await use();
      expect(problems, 'console errors or warnings on the page').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Saves a view choice before any page script runs, as a returning visitor would have it. */
export async function saveView(page: Page, view: 'resume' | 'tour'): Promise<void> {
  await page.addInitScript((value) => window.localStorage.setItem('rd-view', value), view);
}

/** Makes every localStorage access throw, as blocked storage does. */
export async function blockStorage(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Storage is blocked', 'SecurityError');
      },
    });
  });
}

export async function savedView(page: Page): Promise<string | null> {
  return page.evaluate(() => window.localStorage.getItem('rd-view'));
}
