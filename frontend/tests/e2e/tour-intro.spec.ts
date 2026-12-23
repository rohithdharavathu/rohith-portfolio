/**
 * The intro (brief 6.6) and how it waits for the engine (task T2). While the gate is "tour" and
 * motion is allowed, the intro's lines, button, legend and portrait stay hidden until the engine
 * is ready, so the intro never shows in full and then vanishes; "Skip the tour" stays. If the
 * engine chunk never arrives, nothing stays hidden and transitions are instant. The engine
 * chunk is found in the build by a string only engine.ts holds, and is delayed or emptied with
 * page.route. Owned by the Tour engine part.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '@/content/site';
import { expect, saveView, test, TOUR_VIEWPORT } from './fixtures';
import type { Page } from '@playwright/test';

test.use({ viewport: TOUR_VIEWPORT });

/** A string only components/tour/engine.ts holds, so its chunk can be told apart. */
const ENGINE_MARKER = 'No AgentLayer on the page';

function engineChunk(): string {
  const dir = join('.next', 'static', 'chunks');
  const file = readdirSync(dir).find((name) => name.endsWith('.js') && readFileSync(join(dir, name), 'utf8').includes(ENGINE_MARKER));
  if (!file) throw new Error('No engine chunk in .next/static/chunks; run npm run build first.');
  return `/_next/static/chunks/${file}`;
}

const HIDDEN_UNTIL_READY = ['[data-intro-line="1"]', '[data-intro-line="2"]', '[data-intro-cta]', '[data-intro-legend]', '[data-visual="intro-portrait"]'];

async function visibility(page: Page, selector: string): Promise<string> {
  return page.locator(selector).evaluate((element) => getComputedStyle(element).visibility);
}

test('the engine loads in its own chunk, outside the first load of "/"', async ({ page }) => {
  const chunk = engineChunk();
  const html = readFileSync(join('.next', 'server', 'app', 'index.html'), 'utf8');
  expect(html).not.toContain(chunk);
  const requested: string[] = [];
  page.on('request', (request) => requested.push(new URL(request.url()).pathname));
  // A first visit: the dialog asks, and the engine is not fetched before the choice.
  await page.goto('/');
  await expect(page.getByRole('dialog', { name: site.welcome.heading })).toBeVisible();
  await page.waitForTimeout(1000);
  expect(requested).not.toContain(chunk);
  await page.getByRole('button', { name: site.welcome.browse.label }).click();
  await expect(page.locator('.agent-layer')).toHaveAttribute('data-engine', 'ready', { timeout: 15_000 });
  expect(requested).toContain(chunk);
});

test('while the engine loads, the intro stays hidden and "Skip the tour" shows; then it types itself out', async ({ page }) => {
  const chunk = engineChunk();
  let release: () => void = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(`**${chunk}`, async (route) => {
    const response = await route.fetch();
    await held;
    await route.fulfill({ response });
  });
  await saveView(page, 'tour');
  await page.goto('/');
  await expect(page.locator('.agent-layer')).toHaveAttribute('data-engine', 'waiting');
  await page.waitForTimeout(600);
  for (const selector of HIDDEN_UNTIL_READY) expect(await visibility(page, selector), selector).toBe('hidden');
  await expect(page.getByRole('button', { name: site.intro.skip })).toBeVisible();
  release();
  await expect(page.locator('.agent-layer')).toHaveAttribute('data-engine', 'ready', { timeout: 10_000 });
  // The intro starts from empty: the portrait forms first, then the lines type.
  await page.waitForFunction(() => document.querySelector('section[data-section="intro"]')?.getAttribute('data-phase') === 'heading', null, {
    polling: 'raf',
  });
  const line1 = await page.locator('[data-intro-line="1"]').textContent();
  expect(line1!.length).toBeLessThan(site.intro.line1.length);
  for (const selector of HIDDEN_UNTIL_READY) expect(await visibility(page, selector), selector).toBe('visible');
  await expect(page.locator('[data-intro-line="2"]')).toHaveText(site.intro.line2, { timeout: 15_000 });
});

test('if the engine chunk never arrives, nothing stays hidden and transitions are instant', async ({ page }) => {
  const chunk = engineChunk();
  await page.route(`**${chunk}`, (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await saveView(page, 'tour');
  await page.goto('/');
  await expect(page.locator('.agent-layer')).toHaveAttribute('data-engine', 'off', { timeout: 10_000 });
  for (const selector of HIDDEN_UNTIL_READY) expect(await visibility(page, selector), selector).toBe('visible');
  await expect(page.locator('[data-intro-line="2"]')).toHaveText(site.intro.line2);
  await page.getByRole('button', { name: site.intro.button }).click();
  await expect(page.locator('section[data-section="experience"]')).toBeVisible();
  await expect(page.locator('[data-state]')).toHaveCount(0);
  await expect(page.locator('.agent[data-on]')).toHaveCount(0);
});

test('the button cannot be used until it shows, and the caret stops after three blinks', async ({ page }) => {
  await saveView(page, 'tour');
  await page.goto('/');
  await page.waitForFunction(() => document.querySelector('section[data-section="intro"]')?.getAttribute('data-phase') === 'heading', null, {
    polling: 'raf',
  });
  const button = page.getByRole('button', { name: site.intro.button });
  await expect(button).toBeDisabled();
  await expect(page.locator('[data-intro-cta]')).not.toHaveAttribute('data-shown');
  await expect(page.locator('.build-caret')).toHaveCount(1);
  await expect(page.locator('[data-intro-cta]')).toHaveAttribute('data-shown', { timeout: 15_000 });
  await expect(button).toBeEnabled();
  const shownAt = Date.now();
  await expect(page.locator('.build-caret')).toHaveCount(1);
  await expect(page.locator('.build-caret')).toHaveCount(0, { timeout: 6_000 });
  const blinking = Date.now() - shownAt;
  expect(blinking).toBeGreaterThan(2_000);
  await expect(page.locator('section[data-section="intro"]')).toHaveAttribute('data-phase', 'final');
});
