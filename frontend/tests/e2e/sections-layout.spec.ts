/**
 * The section layouts of brief section 5 at the six widths: the intro's two columns or one, the
 * 420 px text beside each Experience figure, the 192 × 112 thumbnails, the line beside the Off the
 * clock heading, About's columns, the 110 px year column, the four columns that become two, the
 * portrait frames and the footer row. Also the headings' names: the hidden copies that keep a
 * heading's size (decision D39) add nothing a screen reader reads. "Skip the tour" first, so
 * every transition is instant. Owned by the Sections part.
 */
import type { Locator, Page } from '@playwright/test';
import { sectionProgress, site } from '@/content/site';
import { sectionById, visualForGroup, type SectionId } from '@/lib/sections';
import { expect, saveView, test, WIDTHS } from './fixtures';

const DESKTOP = { width: 1440, height: 900 } as const;
/** Half a pixel either way for rounding. */
const PX = 0.5;

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly right: number;
  readonly bottom: number;
}

async function box(locator: Locator): Promise<Box> {
  const found = await locator.boundingBox();
  if (!found) throw new Error(`no box for ${locator.toString()}`);
  return { ...found, right: found.x + found.width, bottom: found.y + found.height };
}

async function start(page: Page): Promise<void> {
  await saveView(page, 'tour');
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  await page.getByRole('button', { name: site.intro.skip }).click();
}

/** Opens a section the way a visitor does: the nav, or the name at the top left for the intro. */
async function open(page: Page, id: SectionId): Promise<Locator> {
  const entry = sectionById(id);
  await atWidth(page, DESKTOP.width);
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

/**
 * After a resize, Chrome can keep vw-based sizes, and font sizes inherited from them, from the
 * old width for a few frames. Two frames, then a full style recalculation, give the layout a
 * visitor at that width sees.
 */
async function atWidth(page: Page, width: number): Promise<void> {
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

function expectRatio(frame: Box, label: string): void {
  expect(frame.width, `${label} has a width`).toBeGreaterThan(0);
  expect(frame.height / frame.width, `${label} is 4:5`).toBeCloseTo(5 / 4, 2);
}

test.describe('section layouts (brief section 5)', () => {
  test('intro: text beside the portrait from 760 px, the portrait under the text below that', async ({ page }) => {
    await start(page);
    const section = await open(page, 'intro');
    for (const width of WIDTHS) {
      await atWidth(page, width);
      const text = await box(section.locator('.intro__text'));
      const cta = await box(section.locator('[data-intro-cta]'));
      const legend = await box(section.locator('[data-intro-legend]'));
      const skip = await box(section.locator('[data-intro-skip]'));
      const portrait = await box(section.locator('[data-visual="intro-portrait"]'));
      expect(cta.bottom, `button and caption above the legend at ${width}px`).toBeLessThanOrEqual(legend.y + PX);
      expect(legend.bottom, `legend above "Skip the tour" at ${width}px`).toBeLessThanOrEqual(skip.y + PX);
      expectRatio(portrait, `the portrait at ${width}px`);
      if (width >= 760) {
        expect(portrait.x, `portrait right of the text at ${width}px`).toBeGreaterThanOrEqual(text.right - PX);
        expect(text.width, `text column wider than the portrait at ${width}px`).toBeGreaterThan(portrait.width);
      } else {
        expect(portrait.y, `portrait under the text at ${width}px`).toBeGreaterThanOrEqual(skip.bottom - PX);
        expect(portrait.width, `portrait at most 300 px wide at ${width}px`).toBeLessThanOrEqual(300 + PX);
      }
    }
  });

  test('experience: each item beside its figure from 900 px, above it below that, on a timeline', async ({ page }) => {
    await start(page);
    const section = await open(page, 'experience');
    const items = site.experience.roles.flatMap((role) => role.items);
    for (const width of WIDTHS) {
      await atWidth(page, width);
      expect(await section.locator('.timeline').evaluate((element) => getComputedStyle(element).borderLeftWidth)).toBe('2px');
      for (const item of items) {
        const text = await box(section.locator(`[id="${item.id}"] .timeline__text`));
        const figure = await box(section.locator(`[data-visual="${visualForGroup('experience', item.id).id}"]`));
        if (width >= 900) {
          expect(text.width, `${item.name} text at most 420 px at ${width}px`).toBeLessThanOrEqual(420 + PX);
          expect(figure.x, `${item.name} figure beside its text at ${width}px`).toBeGreaterThanOrEqual(text.right - PX);
        } else {
          expect(figure.y, `${item.name} figure under its text at ${width}px`).toBeGreaterThanOrEqual(text.bottom - PX);
        }
      }
    }
  });

  test('projects: title, text and a 192 × 112 thumbnail in a row from 900 px, stacked below that', async ({ page }) => {
    await start(page);
    const section = await open(page, 'projects');
    for (const width of WIDTHS) {
      await atWidth(page, width);
      for (const project of site.projects.items) {
        const row = section.locator(`[id="${project.id}"]`);
        const title = await box(row.locator('.project__title'));
        const body = await box(row.locator('.project__body'));
        const thumb = await box(row.locator(`[data-visual="${project.id}-thumb"]`));
        if (width >= 900) {
          expect(thumb.width, `${project.title} thumbnail width at ${width}px`).toBeCloseTo(192, 0);
          expect(thumb.height, `${project.title} thumbnail height at ${width}px`).toBeCloseTo(112, 0);
          expect(title.width, `${project.title} title column at most 280 px at ${width}px`).toBeLessThanOrEqual(280 + PX);
          expect(body.x, `${project.title} text right of the title at ${width}px`).toBeGreaterThanOrEqual(title.right - PX);
          expect(thumb.x, `${project.title} thumbnail right of the text at ${width}px`).toBeGreaterThanOrEqual(body.right - PX);
        } else {
          expect(thumb.width, `${project.title} thumbnail full width at ${width}px`).toBeCloseTo(body.width, 0);
          expect(thumb.height / thumb.width, `${project.title} thumbnail keeps 192:112 at ${width}px`).toBeCloseTo(112 / 192, 2);
          expect(thumb.y, `${project.title} thumbnail under the text at ${width}px`).toBeGreaterThanOrEqual(body.bottom - PX);
        }
      }
    }
  });

  test('off the clock: the line beside the heading where both fit, under it where they do not', async ({ page }) => {
    await start(page);
    const section = await open(page, 'off-the-clock');
    for (const width of WIDTHS) {
      await atWidth(page, width);
      const head = await box(section.locator('.off-the-clock__head'));
      const heading = await box(section.locator('.heading-slot'));
      const line = await box(section.locator('[data-box="off-the-clock-line"]'));
      if (heading.width + 24 + line.width <= head.width) {
        expect(line.x, `line beside the heading at ${width}px`).toBeGreaterThanOrEqual(heading.right - PX);
        expect(line.y, `line on the heading's row at ${width}px`).toBeLessThan(heading.bottom);
      } else {
        expect(line.y, `line under the heading at ${width}px`).toBeGreaterThanOrEqual(heading.bottom - PX);
      }
    }
  });

  test('about: bio and education beside the portrait from 900 px, then papers, how it was built and get in touch', async ({ page }) => {
    await start(page);
    const section = await open(page, 'about');
    for (const width of WIDTHS) {
      await atWidth(page, width);
      const bio = await box(section.locator('#bio'));
      const education = await box(section.locator('#education'));
      const portrait = await box(section.locator('[data-visual="about-portrait"]'));
      expectRatio(portrait, `the portrait at ${width}px`);
      expect(education.y, `education under the bio at ${width}px`).toBeGreaterThanOrEqual(bio.bottom - PX);
      if (width >= 900) {
        expect(portrait.x, `portrait right of the bio at ${width}px`).toBeGreaterThanOrEqual(Math.max(bio.right, education.right) - PX);
      } else {
        expect(portrait.y, `portrait under the education box at ${width}px`).toBeGreaterThanOrEqual(education.bottom - PX);
        expect(portrait.width, `portrait at most 260 px wide at ${width}px`).toBeLessThanOrEqual(260 + PX);
      }

      for (const paper of site.about.papers.items) {
        const item = await box(section.locator(`[id="${paper.id}"]`));
        const year = await box(section.locator(`[id="${paper.id}"] .papers__year`));
        const title = await box(section.locator(`[id="${paper.id}"] .papers__title`));
        if (width >= 760) expect(title.x - item.x, `${paper.year} paper: 110 px year column and the gap at ${width}px`).toBeCloseTo(130, 0);
        else expect(title.y, `${paper.year} paper: title under the year at ${width}px`).toBeGreaterThanOrEqual(year.bottom - PX);
      }

      for (const selector of ['.how-built__column', '.how-built__flow > li']) {
        const tops = await section.locator(selector).evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top));
        expect(tops, `four of ${selector}`).toHaveLength(4);
        if (width >= 900) expect(new Set(tops.map(Math.round)).size, `${selector}: one row of four at ${width}px`).toBe(1);
        else {
          expect(tops[1], `${selector}: two per row at ${width}px`).toBeCloseTo(tops[0], 0);
          expect(tops[2], `${selector}: a second row at ${width}px`).toBeGreaterThan(tops[0] + 1);
        }
      }

      const subheadings = await section.locator('.about__subheading').evaluateAll((elements) =>
        elements.map((element) => [element.textContent, getComputedStyle(element).marginTop]),
      );
      expect(subheadings).toEqual([
        [site.about.papers.heading, '64px'],
        [site.about.howBuilt.heading, '64px'],
        [site.about.contact.heading, '64px'],
      ]);
    }
  });

  test('every section after the intro ends with its footer row; About ends on the closing line with no next button', async ({ page }) => {
    await start(page);
    for (const id of ['experience', 'projects', 'off-the-clock', 'about'] as const) {
      const entry = sectionById(id);
      const section = await open(page, id);
      const footer = section.locator('.section-footer');
      const strip = footer.locator('.section-footer__built');
      await expect(strip).toContainText(site.footer.builtBy);
      await expect(strip).toContainText(sectionProgress(entry.index as 1 | 2 | 3 | 4));
      await expect(strip.getByRole('button', { name: site.footer.hold })).toBeVisible();
      const next = entry.nextLabel ? footer.getByRole('button', { name: entry.nextLabel, exact: true }) : null;
      for (const width of WIDTHS) {
        await atWidth(page, width);
        const row = await box(footer);
        const built = await box(strip);
        const button = next ? await box(next) : null;
        if (button) expect(button.x, `${id}: next button on the left at ${width}px`).toBeCloseTo(row.x, 0);
        // The row wraps when the button and the strip do not fit side by side (16 px gap).
        if ((button ? button.width + 16 : 0) + built.width <= row.width + PX) {
          expect(built.right, `${id}: strip on the right at ${width}px`).toBeCloseTo(row.right, 0);
        } else if (button) {
          expect(built.y, `${id}: strip under the button at ${width}px`).toBeGreaterThanOrEqual(button.bottom - PX);
        }
      }
      if (!entry.nextLabel) {
        await expect(footer.locator('.button-primary')).toHaveCount(0);
        const closing = await box(section.locator('[data-box="closing"]'));
        expect(closing.bottom, 'the closing line sits above the footer').toBeLessThanOrEqual((await box(footer)).y + PX);
        await expect(section.locator('[data-box="closing"]')).toHaveText(site.about.contact.closing);
      }
    }
  });

  test('headings are named by their text alone', async ({ page }) => {
    await start(page);
    await open(page, 'intro');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(`${site.intro.line1} ${site.intro.line2}`);
    for (const id of ['experience', 'projects', 'off-the-clock', 'about'] as const) {
      const section = await open(page, id);
      await expect(section.locator('[data-type]')).toHaveAccessibleName(sectionById(id).label);
      await expect(section.locator('[data-type]')).toHaveText(sectionById(id).label);
    }
  });
});
