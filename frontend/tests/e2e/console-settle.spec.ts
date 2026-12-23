/**
 * Checklist item 9 in a real browser (decision D26): load each route, wait about 5 s so Chrome
 * can report late messages (an unused preload is reported a few seconds after load), and fail
 * on any console message at all. The auto guard in fixtures.ts also fails the test on any error
 * or warning. Shared file: changes go through the integrator.
 */
import { expect, saveView, test } from './fixtures';

const SETTLE_MS = 5_000;

const VISITS = [
  { name: '/ on a first visit, with the dialog', route: '/', saved: null },
  { name: '/ for a returning tour visitor', route: '/', saved: 'tour' },
  { name: '/resume', route: '/resume', saved: null },
] as const;

for (const visit of VISITS) {
  test(`${visit.name} logs nothing to the console in the first ${SETTLE_MS / 1000} s`, async ({ page }) => {
    const messages: string[] = [];
    page.on('console', (message) => messages.push(`${message.type()}: ${message.text()}`));
    if (visit.saved) await saveView(page, visit.saved);
    await page.goto(visit.route);
    await page.waitForLoadState('load');
    await page.waitForTimeout(SETTLE_MS);
    expect(messages, `console messages on ${visit.route}`).toEqual([]);
  });
}
