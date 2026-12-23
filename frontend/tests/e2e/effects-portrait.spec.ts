/**
 * The particle portrait on "/" (brief 7.1, decision D7): one image named in plain words, drawn
 * from the colour cut-out app/page.tsx preloads (fetched once, and photo-bw.jpg not at all), with
 * one particle per kept cell of the person and none for the background, under the cap of 40% of
 * the grid's cells, and drawn still under reduced motion at the same density. Owned by the
 * Effects part.
 */
import type { Locator, Page } from '@playwright/test';
import { PORTRAIT, coverRect, darkness, gridSize, particleCap } from '@/components/fx/particles';
import { site } from '@/content/site';
import { expect, saveView, test } from './fixtures';

async function openIntro(page: Page, photoRequests: string[] = []) {
  page.on('request', (request) => {
    if (/photo-bw|portrait-colour/.test(request.url())) photoRequests.push(new URL(request.url()).pathname + new URL(request.url()).search);
  });
  await saveView(page, 'tour');
  await page.goto('/');
  const portrait = page.getByRole('img', { name: site.selfWritten.portrait });
  await expect(portrait).toHaveCount(1);
  return portrait;
}

/**
 * What the rule gives for the canvas's own frame: its cap, and the mean and spread of the
 * number of particles, from the served file sampled on the same grid in the page. Each cell at
 * least half covered by the person and darker than minDarkness is kept with probability 0.3 + 0.7k.
 */
async function expected(page: Page, portrait: Locator) {
  const { width, height } = await portrait.evaluate((node) => node.getBoundingClientRect());
  const { columns, rows } = gridSize(width, height);
  const { src, width: imageWidth, height: imageHeight } = site.assets.portraitColour;
  const fit = coverRect(imageWidth, imageHeight, columns, rows);
  const pixels = await page.evaluate(
    async ({ src, columns, rows, fit }) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      const grid = document.createElement('canvas');
      grid.width = columns;
      grid.height = rows;
      const pen = grid.getContext('2d', { willReadFrequently: true })!;
      pen.imageSmoothingQuality = 'high';
      pen.drawImage(image, fit.x, fit.y, fit.width, fit.height);
      return Array.from(pen.getImageData(0, 0, columns, rows).data);
    },
    { src, columns, rows, fit },
  );
  let mean = 0;
  let variance = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if ((pixels[i + 3] ?? 0) < PORTRAIT.cover) continue;
    const k = darkness(pixels[i] ?? 0, pixels[i + 1] ?? 0, pixels[i + 2] ?? 0);
    if (k <= PORTRAIT.minDarkness) continue;
    const keep = 0.3 + 0.7 * k;
    mean += keep;
    variance += keep * (1 - keep);
  }
  return { cap: particleCap(columns, rows), mean, spread: Math.sqrt(variance) };
}

async function expectRule(page: Page, portrait: Locator, cap: number) {
  const count = Number(await portrait.getAttribute('data-count'));
  const rule = await expected(page, portrait);
  expect(rule.cap).toBe(cap);
  // The person never fills 40% of the grid, so nothing is cut, and the count is the rule's
  // random draw: within six standard deviations of its mean.
  expect(rule.mean).toBeLessThan(cap);
  expect(count).toBeLessThan(cap);
  expect(Math.abs(count - rule.mean)).toBeLessThan(6 * rule.spread);
}

test('the portrait is one image named in plain words, drawn from the preloaded colour cut-out', async ({ page }) => {
  const photoRequests: string[] = [];
  const portrait = await openIntro(page, photoRequests);
  await expect(portrait).toHaveAttribute('data-formed', '', { timeout: 15_000 });
  // Read before the check below loads the file once more.
  expect(photoRequests).toEqual([site.assets.portraitColour.src]);
  // The suite's 1280 x 720 page: a 391.67 x 489.58 frame, a 157 x 196 grid, a cap of 12,308.
  await expectRule(page, portrait, 12308);
});

test('on a phone the portrait keeps the same rule: a 300 px frame and a cap of 7,200', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const portrait = await openIntro(page);
  await expect(portrait).toHaveAttribute('data-formed', '', { timeout: 15_000 });
  await expectRule(page, portrait, 7200);
});

test('with reduced motion the portrait is drawn still at once, at the same density', { tag: '@reduced-motion' }, async ({ page }) => {
  const portrait = await openIntro(page);
  await expect(portrait).toHaveAttribute('data-particles', 'still');
  await expect(portrait).toHaveAttribute('data-formed', '');
  await expectRule(page, portrait, 12308);
});
