/**
 * Decision D39 with the test-only build-state driver (D28): a typed heading keeps its final size.
 * While a section heading is empty, half typed or typed with its caret, nothing below or beside it
 * moves; while the intro's two lines are typed, or line 2 is highlighted and deleted, the lines'
 * block, the button, the legend, the skip link and the portrait stay where they are. Checked at
 * the six widths, since the lines wrap differently at each. Runs only with
 * `npm run build:driver && npm run test:e2e:driver`. Owned by the Sections part.
 */
import type { Page } from '@playwright/test';
import { site } from '@/content/site';
import type { BuildState } from '@/lib/build-state';
import { sectionById, type SectionId } from '@/lib/sections';
import { expect, saveView, test, WIDTHS } from './fixtures';

// Under reduced motion the tour engine does not load, so only this spec moves the build state.
test.use({ reducedMotion: 'reduce' });

/** Fields of the build state a step changes; the rest stay as in the final state. */
type Change = { -readonly [K in keyof BuildState]?: BuildState[K] };
type Layout = Record<string, readonly number[]>;

const WATCHED = [
  '[data-box]',
  '[data-img]',
  '.heading-slot',
  '.section-footer',
  '.intro__lines',
  '[data-intro-cta]',
  '[data-intro-legend]',
  '[data-intro-skip]',
].join(', ');

/**
 * Left, top, width and height of the layout box of every watched element in the section, in
 * whole pixels. Transforms are left out on purpose: while hidden, the intro's button and legend
 * sit 8 px lower so they can rise as they fade in (styles/tour-engine.css, as in the demo), which
 * moves what is painted but not the layout.
 */
async function layout(page: Page, id: SectionId): Promise<Layout> {
  return page.evaluate(
    ([section, selector]) => {
      const root = document.querySelector(`section[data-section="${section}"]`);
      const found: Record<string, number[]> = {};
      root?.querySelectorAll<HTMLElement>(selector).forEach((element, n) => {
        let left = 0;
        let top = 0;
        for (let node: Element | null = element; node instanceof HTMLElement; node = node.offsetParent) {
          left += node.offsetLeft;
          top += node.offsetTop;
        }
        const name = element.getAttribute('data-box') ?? element.getAttribute('data-visual') ?? element.getAttribute('class');
        found[`${n} ${name}`] = [left, top, element.offsetWidth, element.offsetHeight];
      });
      return found;
    },
    [id, WATCHED] as const,
  );
}

function moved(before: Layout, after: Layout): string[] {
  return Object.entries(before).flatMap(([name, a]) => {
    const b = after[name];
    if (!b) return [`${name} is gone`];
    return a.some((value, i) => Math.abs(value - (b[i] ?? Number.NaN)) > 0.5) ? [`${name}: ${a.join(' ')} became ${b.join(' ')}`] : [];
  });
}

async function setState(page: Page, id: SectionId, change: Change): Promise<void> {
  await page.evaluate(([section, next]) => window.__rdBuild!.set(section, { ...window.__rdBuild!.final, ...next }), [id, change] as const);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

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

async function open(page: Page, id: SectionId): Promise<void> {
  await resize(page, 1440);
  const entry = sectionById(id);
  if (entry.navLabel) {
    await page.getByRole('navigation', { name: site.selfWritten.nav }).getByText(entry.navLabel, { exact: true }).click();
  } else {
    await page.locator('header').getByRole('link', { name: site.header.name }).click();
  }
  await expect(page.locator(`section[data-section="${id}"]`)).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await saveView(page, 'tour');
  await page.goto('/');
  await page.waitForFunction(() => window.__rdBuild !== undefined);
});

for (const id of ['experience', 'projects', 'off-the-clock', 'about'] as const) {
  test(`the ${id} heading keeps its size while it is typed`, async ({ page }) => {
    const text = sectionById(id).label;
    const heading = page.locator(`section[data-section="${id}"] [data-type]`);
    const steps: readonly [number, boolean][] = [
      [0, false],
      [0, true],
      [Math.ceil(text.length / 2), true],
      [text.length, true],
    ];
    await open(page, id);
    for (const width of WIDTHS) {
      await resize(page, width);
      const final = await layout(page, id);
      for (const [typed, caret] of steps) {
        await setState(page, id, { phase: 'heading', typed: [typed], caret });
        await expect(heading).toHaveText(text.slice(0, typed));
        await expect(heading.locator('.build-caret')).toHaveCount(caret ? 1 : 0);
        expect(moved(final, await layout(page, id)), `${typed} letters typed, caret ${caret}, at ${width}px`).toEqual([]);
      }
      await page.evaluate(() => window.__rdBuild!.completeAll());
      await expect(heading).toHaveText(text);
    }
  });
}

test('the intro keeps its layout while its lines are typed and line 2 is deleted', async ({ page }) => {
  const { line1, line2 } = site.intro;
  const half1 = Math.ceil(line1.length / 2);
  const half2 = Math.ceil(line2.length / 2);
  const hidden = { cta: false, legend: false };
  const steps: readonly [Change, string, string][] = [
    [{ phase: 'heading', typed: [0, 0], caret: false, ...hidden }, '', ''],
    [{ phase: 'heading', typed: [0, 0], caret: true, ...hidden }, '', ''],
    [{ phase: 'heading', typed: [half1, 0], caret: true, ...hidden }, line1.slice(0, half1), ''],
    [{ phase: 'heading', typed: [line1.length, 0], caret: true, ...hidden }, line1, ''],
    [{ phase: 'heading', typed: [line1.length, half2], caret: true, ...hidden }, line1, line2.slice(0, half2)],
    [{ phase: 'heading', typed: [line1.length, line2.length], caret: true, ...hidden }, line1, line2],
    [{ phase: 'heading', typed: [line1.length, line2.length], caret: true }, line1, line2],
    [{ phase: 'clearing', highlight: true, remaining: half2 }, line1, line2.slice(0, half2)],
    [{ phase: 'clearing', highlight: true, remaining: 0, buttonAway: true }, line1, ''],
  ];
  const first = page.locator('[data-intro-line="1"]');
  const second = page.locator('[data-intro-line="2"]');
  for (const width of WIDTHS) {
    await resize(page, width);
    const final = await layout(page, 'intro');
    for (const [change, shown1, shown2] of steps) {
      await setState(page, 'intro', change);
      await expect(first).toHaveText(shown1);
      await expect(second).toHaveText(shown2);
      expect(moved(final, await layout(page, 'intro')), `${JSON.stringify(change)} at ${width}px`).toEqual([]);
    }
    await page.evaluate(() => window.__rdBuild!.completeAll());
    await expect(second).toHaveText(line2);
  }
});
