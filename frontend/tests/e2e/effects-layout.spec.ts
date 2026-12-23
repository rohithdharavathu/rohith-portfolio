/**
 * The wide-screen layout of decision D54: the intro and Off the clock run out to the header's right
 * edge at 1440, 1728 and 1920 px while Experience, Projects and About keep their 1280 px content;
 * and at 1728 × 1084 the sizes the redesign was asked for: the front gallery tile, the intro
 * portrait and its particle cap, with About's portrait at its old size and the same dots per
 * area. Each size loads the page at that size, so no vw-based length is left over from another.
 * "Skip the tour" first, so every transition is instant. Owned by the Effects part.
 */
import type { Locator, Page } from '@playwright/test';
import { site } from '@/content/site';
import { gridSize, particleCap } from '@/components/fx/particles';
import { SPIRAL } from '@/components/fx/spiral';
import { sectionById, type SectionId } from '@/lib/sections';
import { expect, saveView, test } from './fixtures';

/** Half a pixel either way for rounding. */
const PX = 0.5;

async function start(page: Page, width: number, height: number): Promise<void> {
  await page.setViewportSize({ width, height });
  await saveView(page, 'tour');
  await page.goto('/');
  await page.getByRole('button', { name: site.intro.skip }).click();
  await expect(page.locator('section[data-section="experience"]')).toBeVisible();
}

/** Opens a section the way a visitor does: the nav, or the name at the top left for the intro. */
async function open(page: Page, id: SectionId): Promise<Locator> {
  const entry = sectionById(id);
  if (entry.navLabel) {
    await page.getByRole('navigation', { name: site.selfWritten.nav }).getByText(entry.navLabel, { exact: true }).click();
  } else {
    await page.locator('header').getByRole('link', { name: site.header.name }).click();
  }
  const section = page.locator(`section[data-section="${id}"]`);
  await expect(section).toBeVisible();
  await expect(section).toHaveAttribute('data-phase', 'final');
  return section;
}

/** The left and right edges of an element's content box, in px from the left of the screen. */
async function contentEdges(locator: Locator): Promise<{ left: number; right: number }> {
  return locator.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return { left: box.left + parseFloat(style.paddingLeft), right: box.right - parseFloat(style.paddingRight) };
  });
}

async function right(locator: Locator): Promise<number> {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`no box for ${locator.toString()}`);
  return box.x + box.width;
}

for (const [width, height] of [
  [1440, 900],
  [1728, 1084],
  [1920, 1080],
] as const) {
  test(`at ${width} × ${height} the intro and Off the clock end where the header ends, and the other sections stay 1280 px wide`, async ({
    page,
  }) => {
    await start(page, width, height);
    const header = await contentEdges(page.locator('.site-header__row'));
    // The header's padding is the section inset, 5vw up to 80 px.
    expect(header.right, 'the header content edge').toBeCloseTo(width - Math.min(80, width * 0.05), 1);

    const intro = await open(page, 'intro');
    expect((await contentEdges(intro)).right, 'the intro content edge').toBeCloseTo(header.right, 1);
    expect(await right(intro.locator('[data-visual="intro-portrait"]')), 'the intro portrait').toBeCloseTo(header.right, 1);

    const gallery = await open(page, 'off-the-clock');
    expect((await contentEdges(gallery)).right, 'the Off the clock content edge').toBeCloseTo(header.right, 1);
    expect(await right(gallery.locator('[data-visual="gallery-index"]')), 'the gallery index').toBeCloseTo(header.right, 1);

    for (const id of ['experience', 'projects', 'about'] as const) {
      const edges = await contentEdges(await open(page, id));
      expect(edges.right - edges.left, `${id} content width`).toBeCloseTo(1280, 1);
      expect(edges.right, `${id} ends inside the header's edge`).toBeLessThan(header.right - PX);
    }
  });
}

test.describe('at 1728 × 1084 (decision D54)', () => {
  test.beforeEach(async ({ page }) => start(page, 1728, 1084));

  test('the front gallery tile is 298 px wide, at least 1.5 times the 170 px of before', async ({ page }) => {
    await open(page, 'off-the-clock');
    const spiral = page.locator('.spiral');
    // The desktop shape (a 170 px tile, perspective 1100) scaled by 298 / 170.
    await expect(spiral).toHaveAttribute('style', `--spiral-tile: 298px; perspective: ${Math.round((SPIRAL.desktop.perspective * 298) / 170)}px;`);
    const front = page.locator('[data-tile]').first();
    const width = await front.evaluate((node) => getComputedStyle(node).width);
    expect(width).toBe('298px');
    expect(parseFloat(width)).toBeGreaterThanOrEqual(1.5 * SPIRAL.desktop.tile);
  });

  test("the intro portrait is 0.8 × 68% of the screen's height wide, 1.3 times its old 425.6 px, under a cap of 40% of its grid's cells", async ({
    page,
  }) => {
    await open(page, 'intro');
    const canvas = page.getByRole('img', { name: site.selfWritten.portrait });
    await expect(canvas).toHaveCount(1);
    await expect(canvas).toHaveAttribute('data-formed', '', { timeout: 15_000 });
    const frame = (await page.locator('[data-visual="intro-portrait"]').boundingBox())!;
    expect(frame.width).toBeCloseTo(0.8 * 0.68 * 1084, 1);
    expect(frame.width).toBeGreaterThanOrEqual(1.3 * 425.6);
    const { width, height } = await canvas.evaluate((node) => node.getBoundingClientRect());
    const { columns, rows } = gridSize(width, height);
    expect([columns, rows]).toEqual([236, 295]);
    expect(particleCap(columns, rows)).toBe(27848);
    // The background gives no particles, so the cap is not reached; the person fills most of it
    // (tests/e2e/effects-portrait.spec.ts checks the count against the rule cell by cell).
    const count = Number(await canvas.getAttribute('data-count'));
    expect(count).toBeLessThan(27848);
    expect(count).toBeGreaterThan(0.8 * 27848);
  });

  test("About's portrait keeps its 453 px frame, under a cap of 40% of its grid's cells", async ({ page }) => {
    const about = await open(page, 'about');
    const canvas = about.getByRole('img', { name: site.selfWritten.portrait });
    await expect.poll(async () => Number(await canvas.getAttribute('data-count')), { timeout: 15_000 }).toBeGreaterThan(0.8 * 16434);
    expect(particleCap(181, 227)).toBe(16434);
    expect(Number(await canvas.getAttribute('data-count'))).toBeLessThan(16434);
    const frame = (await about.locator('[data-visual="about-portrait"]').boundingBox())!;
    expect([frame.width, frame.height]).toEqual([453, 566.25]);
    expect(gridSize(frame.width, frame.height)).toEqual({ columns: 181, rows: 227 });
  });
});
