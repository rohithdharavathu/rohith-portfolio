/**
 * The particle portrait's handles, driven through the test-only build-state driver (decision D28):
 * form when its visual is placed, scatter while the intro clears, still under reduced motion or
 * with the tour off. The canvas is read back through a copy, so the page logs no readback warning.
 * Runs only with `npm run build:driver && npm run test:e2e:driver`. Owned by the Effects part.
 */
import type { Locator, Page } from '@playwright/test';
import { site } from '@/content/site';
import { expect, saveView, test } from './fixtures';

const LONG = { timeout: 30_000 };

interface Ink {
  /** Pixels with any ink. */
  readonly pixels: number;
  /** The sum of their alpha. */
  readonly alpha: number;
  /** Alpha summed on a 32 × 40 grid over the canvas: the shape of the drawing. */
  readonly shape: number[];
}

async function ink(page: Page, visual: string): Promise<Ink> {
  return page.evaluate((id) => {
    const canvas = document.querySelector<HTMLCanvasElement>(`[data-visual="${id}"] canvas`);
    const empty = { pixels: 0, alpha: 0, shape: [] as number[] };
    if (!canvas || !canvas.width || !canvas.height) return empty;
    const copy = document.createElement('canvas');
    copy.width = canvas.width;
    copy.height = canvas.height;
    const pen = copy.getContext('2d', { willReadFrequently: true });
    if (!pen) return empty;
    pen.drawImage(canvas, 0, 0);
    const data = pen.getImageData(0, 0, copy.width, copy.height).data;
    const columns = 32;
    const rows = 40;
    const shape = new Array<number>(columns * rows).fill(0);
    let pixels = 0;
    let alpha = 0;
    for (let y = 0; y < copy.height; y++) {
      for (let x = 0; x < copy.width; x++) {
        const a = data[(y * copy.width + x) * 4 + 3] ?? 0;
        if (!a) continue;
        pixels += 1;
        alpha += a;
        const cell = Math.floor((y / copy.height) * rows) * columns + Math.floor((x / copy.width) * columns);
        shape[cell] = (shape[cell] ?? 0) + a;
      }
    }
    return { pixels, alpha, shape };
  }, visual);
}

/** Cosine similarity of two drawings' shapes: 1 for the same shape. */
function likeness(a: readonly number[], b: readonly number[]): number {
  let dot = 0;
  let aa = 0;
  let bb = 0;
  a.forEach((value, i) => {
    const other = b[i] ?? 0;
    dot += value * other;
    aa += value * value;
    bb += other * other;
  });
  return aa && bb ? dot / Math.sqrt(aa * bb) : 0;
}

/** A section shown and done building: final, and still final a moment later. */
async function settled(section: Locator): Promise<void> {
  await expect(section).toBeVisible(LONG);
  await expect(section).toHaveAttribute('data-phase', 'final', LONG);
  await section.page().waitForTimeout(300);
  await expect(section).toHaveAttribute('data-phase', 'final', LONG);
}

/** "/" as a returning tour visitor, with the intro done (a tour engine, once merged, plays it first). */
async function open(page: Page): Promise<void> {
  await saveView(page, 'tour');
  await page.goto('/');
  await page.waitForFunction(() => window.__rdBuild !== undefined);
  await page.waitForTimeout(1000);
  await settled(page.locator('section[data-section="intro"]'));
}

async function goTo(page: Page, label: string, section: string): Promise<void> {
  await page.getByRole('navigation', { name: site.selfWritten.nav }).getByRole('link', { name: label }).click();
  await settled(page.locator(`section[data-section="${section}"]`));
}

const introCanvas = (page: Page) => page.locator('[data-visual="intro-portrait"] canvas');

test('form: the intro portrait clears while hidden and converges on the photo when placed', async ({ page }) => {
  await open(page);
  const canvas = introCanvas(page);
  await expect(canvas).toHaveAttribute('data-formed', '', LONG);
  const formed = await ink(page, 'intro-portrait');
  expect(formed.pixels).toBeGreaterThan(5000);

  await page.evaluate(() => window.__rdBuild!.reset('intro', 'skeleton'));
  await expect(page.locator('[data-visual="intro-portrait"]')).toHaveAttribute('data-state', 'hidden');
  await expect(canvas).toHaveAttribute('data-particles', 'idle');
  expect((await ink(page, 'intro-portrait')).pixels).toBe(0);

  await page.evaluate(() => window.__rdBuild!.set('intro', (state) => ({ ...state, placed: ['intro-portrait'] })));
  await expect(canvas).toHaveAttribute('data-particles', 'form');
  await page.waitForTimeout(60);
  const early = await ink(page, 'intro-portrait');
  await expect(canvas).not.toHaveAttribute('data-formed');
  await expect(canvas).toHaveAttribute('data-formed', '', { timeout: 5000 });
  const late = await ink(page, 'intro-portrait');
  expect(likeness(early.shape, formed.shape)).toBeLessThan(0.9);
  expect(likeness(late.shape, formed.shape)).toBeGreaterThan(0.97);

  // The end of the build changes nothing: the portrait stays formed.
  await page.evaluate(() => window.__rdBuild!.completeAll());
  await page.waitForTimeout(200);
  await expect(canvas).toHaveAttribute('data-formed', '');
  await expect(canvas).toHaveAttribute('data-particles', 'form');
});

test('form: a new intro build with the portrait already placed forms it again', async ({ page }) => {
  await open(page);
  const canvas = introCanvas(page);
  await expect(canvas).toHaveAttribute('data-formed', '', LONG);
  await page.evaluate(() => {
    const driver = window.__rdBuild!;
    driver.set('intro', { ...driver.skeleton('intro'), phase: 'heading', placed: ['intro-portrait'] });
  });
  await expect(canvas).not.toHaveAttribute('data-formed');
  await expect(canvas).toHaveAttribute('data-formed', '', { timeout: 5000 });
  await page.evaluate(() => window.__rdBuild!.completeAll());
});

test('scatter: the intro portrait flies apart and fades while the intro clears', async ({ page }) => {
  await open(page);
  const canvas = introCanvas(page);
  await expect(canvas).toHaveAttribute('data-formed', '', LONG);
  const before = await ink(page, 'intro-portrait');

  await page.evaluate(() => {
    const driver = window.__rdBuild!;
    driver.set('intro', { ...driver.final, phase: 'clearing' });
  });
  await expect(canvas).toHaveAttribute('data-particles', 'scatter');
  await page.waitForTimeout(100);
  const fading: number[] = [];
  for (let i = 0; i < 4; i++) {
    fading.push((await ink(page, 'intro-portrait')).alpha);
    await page.waitForTimeout(120);
  }
  expect(fading[0]).toBeLessThan(before.alpha);
  for (let i = 1; i < fading.length; i++) expect(fading[i]).toBeLessThan(fading[i - 1]!);
  await expect(canvas).toHaveAttribute('data-particles', 'idle', { timeout: 5000 });
  expect((await ink(page, 'intro-portrait')).pixels).toBe(0);

  // The exit wipe that follows keeps it empty.
  await page.evaluate(() => {
    const driver = window.__rdBuild!;
    driver.set('intro', { ...driver.final, phase: 'exit' });
  });
  await page.waitForTimeout(200);
  expect((await ink(page, 'intro-portrait')).pixels).toBe(0);

  // A cancelled clear leaves the intro final and on screen: the portrait forms again.
  await page.evaluate(() => window.__rdBuild!.completeAll());
  await expect(canvas).toHaveAttribute('data-particles', 'form');
  await expect(canvas).toHaveAttribute('data-formed', '', { timeout: 5000 });
});

test('form: the About portrait forms when Gemini places it, and does not scatter when About clears', async ({ page }) => {
  await open(page);
  await goTo(page, site.header.nav[3]!, 'about');
  const canvas = page.locator('[data-visual="about-portrait"] canvas');
  await expect(canvas).toHaveAttribute('data-formed', '', LONG);

  await page.evaluate(() => window.__rdBuild!.reset('about', 'skeleton'));
  await expect(page.locator('[data-visual="about-portrait"]')).toHaveAttribute('data-state', 'hidden');
  await expect(canvas).toHaveAttribute('data-particles', 'idle');

  await page.evaluate(() =>
    window.__rdBuild!.set('about', (state) => ({ ...state, phase: 'visuals', placed: ['about-portrait'] })),
  );
  await expect(page.locator('[data-visual="about-portrait"]')).toHaveAttribute('data-state', 'placed');
  await expect(canvas).toHaveAttribute('data-particles', 'form');
  await expect(canvas).toHaveAttribute('data-formed', '', { timeout: 5000 });
  const formed = await ink(page, 'about-portrait');
  expect(formed.pixels).toBeGreaterThan(5000);

  await page.evaluate(() => {
    const driver = window.__rdBuild!;
    driver.set('about', { ...driver.final, phase: 'clearing' });
  });
  await page.waitForTimeout(400);
  await expect(canvas).toHaveAttribute('data-particles', 'form');
  expect((await ink(page, 'about-portrait')).pixels).toBeGreaterThan(5000);
  await page.evaluate(() => window.__rdBuild!.completeAll());
});

test('still: with the tour off the portrait is drawn once and holds', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: site.intro.skip }).click();
  await expect(page.locator('section[data-section="experience"]')).toBeVisible(LONG);
  await goTo(page, site.header.nav[3]!, 'about');
  const canvas = page.locator('[data-visual="about-portrait"] canvas');
  await expect(canvas).toHaveAttribute('data-particles', 'still', LONG);
  const first = await ink(page, 'about-portrait');
  const box = await canvas.boundingBox();
  if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3, { steps: 8 });
  await page.waitForTimeout(400);
  const second = await ink(page, 'about-portrait');
  expect(first.pixels).toBeGreaterThan(5000);
  expect(second).toEqual(first);
});

test.describe('under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('still: the portrait is drawn once, at once, and the pointer does not move it', async ({ page }) => {
    await saveView(page, 'tour');
    await page.goto('/');
    await page.waitForFunction(() => window.__rdBuild !== undefined);
    const canvas = introCanvas(page);
    await expect(canvas).toHaveAttribute('data-particles', 'still', LONG);
    await expect(canvas).toHaveAttribute('data-formed', '');
    const first = await ink(page, 'intro-portrait');
    const box = await canvas.boundingBox();
    if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3, { steps: 8 });
    await page.waitForTimeout(400);
    const second = await ink(page, 'intro-portrait');
    expect(first.pixels).toBeGreaterThan(5000);
    expect(second).toEqual(first);
  });
});
