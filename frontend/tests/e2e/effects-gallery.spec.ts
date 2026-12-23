/**
 * The spiral gallery, its index of the seven pictures and its lightbox (brief 7.2, interactions
 * 9b, 12b and 14, decision D54), with the mouse, the wheel and the keyboard alone, under reduced
 * motion and at 360 px. The tour is skipped first, so every transition is instant with or without
 * the tour engine. A tile and its thumbnail share the picture's caption as their name, so lookups
 * by name are scoped to the stage or to the index. Owned by the Effects part.
 */
import type { Locator, Page } from '@playwright/test';
import { gallery, site } from '@/content/site';
import { expect, saveView, test } from './fixtures';

async function openGallery(page: Page): Promise<Locator> {
  await saveView(page, 'tour');
  await page.goto('/');
  await page.getByRole('button', { name: site.intro.skip }).click();
  await expect(page.locator('section[data-section="experience"]')).toBeVisible();
  await page.getByRole('navigation', { name: site.selfWritten.nav }).getByRole('link', { name: site.header.nav[2]! }).click();
  const stage = page.getByRole('region', { name: site.selfWritten.gallery });
  await expect(stage).toBeVisible();
  // The transition moves focus to the new section a frame or two after showing it; wait for that,
  // so it does not take focus from the gallery mid-test.
  await page
    .waitForFunction(() => document.activeElement?.closest('section[data-section="off-the-clock"]'), null, { timeout: 2000 })
    .catch(() => undefined);
  return stage;
}

const section = (page: Page) => page.locator('section[data-section="off-the-clock"]');
const caption = (page: Page) => section(page).locator('[aria-live="polite"]');
const tile = (page: Page, index: number) => page.locator('[data-tile]').nth(index);
/** The stage: the region with the helix. */
const stageOf = (page: Page) => page.getByRole('region', { name: site.selfWritten.gallery });
/** Tile `index`'s button on the helix, named by its picture's caption. */
const tileButton = (page: Page, index: number) => stageOf(page).getByRole('button', { name: gallery[index]!.caption, exact: true });
/** The index of thumbnails beside or under the stage. */
const indexOf = (page: Page) => section(page).locator('[data-visual="gallery-index"]');
/** Thumbnail `index`'s button in the index, named by its picture's caption. */
const thumb = (page: Page, index: number) => indexOf(page).getByRole('button', { name: gallery[index]!.caption, exact: true });

/** The captions of the thumbnails that carry aria-current, in order. */
async function current(page: Page): Promise<string[]> {
  return indexOf(page)
    .locator('button[aria-current]')
    .evaluateAll((buttons) => buttons.map((button) => button.querySelector('img')?.getAttribute('alt') ?? ''));
}

/** The tile resting square on the front, or -1 while the helix is between tiles. */
async function restingTile(page: Page): Promise<number> {
  return page
    .locator('[data-tile]')
    .evaluateAll((tiles) => tiles.findIndex((node) => /translateY\(0px\) rotateY\(0deg\)/.test(node.getAttribute('style') ?? '')));
}

/** The vertical offset of a tile on the helix, in px: pos × 34 on desktop. */
async function offset(target: Locator): Promise<number> {
  const style = (await target.getAttribute('style')) ?? '';
  return Number(/translateY\((-?[\d.]+)px\)/.exec(style)?.[1] ?? NaN);
}

test('the keyboard alone moves the gallery, and the caption is announced', async ({ page }) => {
  const stage = await openGallery(page);
  await expect(caption(page)).toHaveText(gallery[0]!.caption);
  await stage.focus();
  await page.keyboard.press('ArrowRight');
  await expect(caption(page)).toHaveText(gallery[1]!.caption);
  await page.keyboard.press('ArrowDown');
  await expect(caption(page)).toHaveText(gallery[2]!.caption);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowUp');
  await expect(caption(page)).toHaveText(gallery[0]!.caption);
  await expect.poll(() => restingTile(page)).toBe(0);

  // The front tile is the one tile in the tab order, then come the seven thumbnails in order
  // (decision D54), then the two arrows.
  await page.keyboard.press('Tab');
  await expect(tileButton(page, 0)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(tileButton(page, 1)).toBeFocused();
  for (let k = 0; k < gallery.length; k++) {
    await page.keyboard.press('Tab');
    await expect(thumb(page, k), `thumbnail ${k + 1}`).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(section(page).getByRole('button', { name: site.selfWritten.previous })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(section(page).getByRole('button', { name: site.selfWritten.next })).toBeFocused();
});

test('the 52 px arrows step one tile, and a step past either end bounces back', async ({ page }) => {
  await openGallery(page);
  const previous = section(page).getByRole('button', { name: site.selfWritten.previous });
  const next = section(page).getByRole('button', { name: site.selfWritten.next });
  for (const arrow of [previous, next]) {
    const box = await arrow.boundingBox();
    expect([box?.width, box?.height]).toEqual([52, 52]);
  }

  await previous.click();
  await page.waitForTimeout(120);
  expect(await offset(tile(page, 0))).toBeGreaterThan(1);
  await expect.poll(() => restingTile(page)).toBe(0);

  await next.click();
  await expect(caption(page)).toHaveText(gallery[1]!.caption);
  await expect.poll(() => restingTile(page)).toBe(1);
  for (let i = 1; i < gallery.length; i++) await next.click();
  await expect(caption(page)).toHaveText(gallery[gallery.length - 1]!.caption);
  await expect.poll(() => restingTile(page), { timeout: 5000 }).toBe(gallery.length - 1);
});

test('Enter opens the front tile in a lightbox that grows from the tile, and Esc closes it', async ({ page }) => {
  const stage = await openGallery(page);
  await stage.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: gallery[0]!.caption });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: site.selfWritten.close })).toBeFocused();

  const frame = page.locator('.lightbox__frame');
  const start = await frame.boundingBox();
  await expect.poll(() => frame.evaluate((node) => getComputedStyle(node).transform)).toBe('none');
  const end = await frame.boundingBox();
  const viewport = page.viewportSize()!;
  expect(start!.width).toBeLessThan(end!.width);
  expect(end!.height / end!.width).toBeCloseTo(5.2 / 4, 2);
  expect(Math.abs(end!.x + end!.width / 2 - viewport.width / 2)).toBeLessThan(1);
  expect(Math.abs(end!.y + end!.height / 2 - (viewport.height / 2 - 10))).toBeLessThan(1);

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(stage).toBeFocused();

  // Esc twice in a row closes it as cleanly, and it opens again.
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(stage).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
});

test('a tap on the front tile opens it; the close button and a tap on the backdrop close it', async ({ page }) => {
  await openGallery(page);
  const front = tileButton(page, 0);
  const dialog = page.getByRole('dialog', { name: gallery[0]!.caption });
  await front.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: site.selfWritten.close }).click();
  await expect(dialog).toHaveCount(0);
  await expect(front).toBeFocused();

  await front.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(20, 400);
  await expect(dialog).toHaveCount(0);
});

test('a tap on a side tile brings it to the front without opening it', async ({ page }) => {
  await openGallery(page);
  await tileButton(page, 1).click();
  await expect(caption(page)).toHaveText(gallery[1]!.caption);
  await expect.poll(() => restingTile(page)).toBe(1);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('a drag moves the helix, resisted past the first tile, and a fling glides on to rest on a tile', async ({ page }) => {
  const stage = await openGallery(page);
  const box = (await stage.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height * 0.85;

  // Dragged 340 px past the first tile: two tiles' worth, held to well under one by the rubber band.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 340, y, { steps: 10 });
  const held = await offset(tile(page, 0));
  expect(held).toBeGreaterThan(5);
  expect(held).toBeLessThan(45);
  await page.mouse.up();
  await expect.poll(() => restingTile(page)).toBe(0);
  await expect(caption(page)).toHaveText(gallery[0]!.caption);

  // A fling to the left: it keeps going after the release and rests square on a later tile.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 360, y, { steps: 6 });
  await page.mouse.up();
  await expect.poll(() => restingTile(page), { timeout: 5000 }).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('the wheel turns the gallery and leaves the page where it is', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  const stage = await openGallery(page);
  await stage.scrollIntoViewIfNeeded();
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => restingTile(page), { timeout: 5000 }).toBeGreaterThanOrEqual(1);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test('at 360 px the phone helix is scaled to its 324 × 380 stage: 126 px tiles, and nothing scrolls sideways', async ({ page }) => {
  // Decision D54: the phone shape (R 150, Y 26, a 120 px tile, perspective 1100) scaled by 126 / 120.
  await openGallery(page);
  await page.setViewportSize({ width: 360, height: 780 });
  const spiral = page.locator('.spiral');
  await expect.poll(() => spiral.evaluate((node) => [node.clientWidth, node.clientHeight])).toEqual([324, 380]);
  await expect(spiral).toHaveAttribute('style', '--spiral-tile: 126px; perspective: 1155px;');
  // 126 × 1.3 = 163.8 px, which Chromium lays out on its 1/64 px grid as 163.797 px.
  await expect
    .poll(() => tile(page, 0).evaluate((node) => [getComputedStyle(node).width, getComputedStyle(node).height]))
    .toEqual(['126px', '163.797px']);
  await expect(tile(page, 1)).toHaveAttribute('style', /^transform: translateY\(27\.3px\) rotateY\(34deg\) translateZ\(157\.5px\) rotateZ\(0deg\);/);
  await expect(page.locator('[data-helix]')).toHaveAttribute('style', 'transform: translateZ(-157.5px);');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  const next = section(page).getByRole('button', { name: site.selfWritten.next });
  expect((await next.boundingBox())?.width).toBe(52);
});

test('the index brings its picture to the front and marks it; the arrows move the mark', async ({ page }) => {
  await openGallery(page);
  await expect(indexOf(page).getByRole('button')).toHaveCount(gallery.length);
  await expect.poll(() => current(page)).toEqual([gallery[0]!.caption]);
  for (let k = 0; k < gallery.length; k++) await expect(thumb(page, k)).toHaveAccessibleName(gallery[k]!.caption);

  // A click on the fifth picture: the caption and the mark go to it at once, the helix glides there.
  await thumb(page, 4).click();
  await expect(caption(page)).toHaveText(gallery[4]!.caption);
  await expect.poll(() => current(page)).toEqual([gallery[4]!.caption]);
  await expect.poll(() => restingTile(page), { timeout: 5000 }).toBe(4);
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // The thumbnail of the picture in front changes nothing, and the arrows carry the mark along.
  await thumb(page, 4).click();
  await page.waitForTimeout(300);
  expect(await restingTile(page)).toBe(4);
  await section(page).getByRole('button', { name: site.selfWritten.next }).click();
  await expect.poll(() => current(page)).toEqual([gallery[5]!.caption]);
  await expect.poll(() => restingTile(page)).toBe(5);
  await thumb(page, 0).click();
  await expect(caption(page)).toHaveText(gallery[0]!.caption);
  await expect.poll(() => restingTile(page), { timeout: 5000 }).toBe(0);
  await expect.poll(() => current(page)).toEqual([gallery[0]!.caption]);
});

test('Tab reaches each thumbnail, and Enter or Space brings its picture to the front', async ({ page }) => {
  await openGallery(page);
  await thumb(page, 2).focus();
  await page.keyboard.press('Enter');
  await expect(caption(page)).toHaveText(gallery[2]!.caption);
  await expect.poll(() => current(page)).toEqual([gallery[2]!.caption]);
  await expect.poll(() => restingTile(page), { timeout: 5000 }).toBe(2);
  // Focus stays on the thumbnail; the next one is one Tab away.
  await expect(thumb(page, 2)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(thumb(page, 3)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(thumb(page, 4)).toBeFocused();
  await page.keyboard.press('Space');
  await expect(caption(page)).toHaveText(gallery[4]!.caption);
  await expect.poll(() => current(page)).toEqual([gallery[4]!.caption]);
  await expect.poll(() => restingTile(page), { timeout: 5000 }).toBe(4);
  // The front tile still opens the lightbox, and Esc closes it.
  await tileButton(page, 4).click();
  const dialog = page.getByRole('dialog', { name: gallery[4]!.caption });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('at 360 px the index is one row of seven 44 px thumbnails that fits the screen and takes taps', async ({ page }) => {
  await openGallery(page);
  await page.setViewportSize({ width: 360, height: 780 });
  const buttons = indexOf(page).getByRole('button');
  await expect(buttons).toHaveCount(gallery.length);
  const boxes = await buttons.evaluateAll((nodes) =>
    nodes.map((node) => {
      const box = node.getBoundingClientRect();
      return [box.left, box.top, box.width, box.height];
    }),
  );
  for (const [left, top, width, height] of boxes) {
    expect(width, 'thumbnail width').toBeCloseTo(44, 1);
    expect(height, 'thumbnail height').toBeCloseTo(44, 1);
    expect(top, 'one row').toBeCloseTo(boxes[0]![1]!, 1);
    expect(left).toBeGreaterThanOrEqual(18 - 0.5);
    expect(left + width).toBeLessThanOrEqual(342 + 0.5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await thumb(page, 6).click();
  await expect(caption(page)).toHaveText(gallery[6]!.caption);
  await expect.poll(() => restingTile(page), { timeout: 5000 }).toBe(6);
});

test('with reduced motion the index jumps at once', { tag: '@reduced-motion' }, async ({ page }) => {
  await openGallery(page);
  await thumb(page, 5).click();
  expect(await restingTile(page)).toBe(5);
  await expect(caption(page)).toHaveText(gallery[5]!.caption);
  await expect.poll(() => current(page)).toEqual([gallery[5]!.caption]);
  await thumb(page, 1).focus();
  await page.keyboard.press('Enter');
  expect(await restingTile(page)).toBe(1);
  await expect(caption(page)).toHaveText(gallery[1]!.caption);
});

test('with reduced motion the gallery and the lightbox move at once', { tag: '@reduced-motion' }, async ({ page }) => {
  const stage = await openGallery(page);
  await stage.focus();
  await page.keyboard.press('ArrowRight');
  expect(await restingTile(page)).toBe(1);
  await expect(caption(page)).toHaveText(gallery[1]!.caption);

  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: gallery[1]!.caption });
  await expect(dialog).toBeVisible();
  expect(await page.locator('.lightbox__frame').evaluate((node) => getComputedStyle(node).transform)).toBe('none');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0, { timeout: 300 });
  await expect(stage).toBeFocused();
});
