/**
 * The header (Interactions part, tasks I1 and I8): the nav pill glide (interaction 4), the
 * progress bar, the search (interactions 8, 11 and 13, with the names fixed in decision D33), the
 * résumé menu and the phone menu (interaction 7), by mouse and by keyboard. Specs that move
 * between sections turn the tour off first (./interactions-helpers.ts). Owned by the
 * Interactions part.
 */
import type { Locator, Page } from '@playwright/test';
import { site } from '@/content/site';
import { recruiterLink } from '@/lib/routes';
import { expect, saveView, savedView, test } from './fixtures';
import { navLink, openSection, openTourOff, section, settled } from './interactions-helpers';

const { header } = site;
const navLabels = header.nav;
const resumeItems = [header.resumeMenu.open, header.resumeMenu.copyLink, header.resumeMenu.download];

const searchButton = (page: Page) => page.getByRole('button', { name: header.search.ariaLabel, exact: true });
const searchbox = (page: Page) => page.getByRole('searchbox', { name: header.search.ariaLabel });
const result = (page: Page, title: string) => page.getByRole('button', { name: title, exact: true });
const pill = (page: Page) => page.locator('[data-nav-pill]');

async function box(locator: Locator) {
  const found = await locator.boundingBox();
  expect(found, 'element has a box').not.toBeNull();
  return found!;
}

async function load(page: Page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await saveView(page, 'tour');
  await page.goto('/');
}

test.describe('nav and progress', () => {
  test('on the intro no item is current and the pill is hidden', async ({ page }) => {
    await load(page);
    await expect(pill(page)).not.toHaveAttribute('data-shown');
    await expect(page.locator('.site-progress')).toHaveAttribute('style', /--progress:\s*0%/);
    const transition = await pill(page).evaluate((element) => getComputedStyle(element).transition);
    // Interaction 4's spring: cubic-bezier(.3, 1.35, .5, 1) over 420 ms.
    expect(transition).toContain('left 0.42s cubic-bezier(0.3, 1.35, 0.5, 1)');
    expect(transition).toContain('width 0.42s cubic-bezier(0.3, 1.35, 0.5, 1)');
  });

  test('the pill glides to the current item and the progress bar fills', async ({ page }) => {
    await openTourOff(page);
    const progress = page.locator('.site-progress');
    for (const [n, label] of navLabels.entries()) {
      const link = navLink(page, label);
      if (n > 0) await link.click();
      await expect(link).toHaveAttribute('aria-current', 'page');
      await expect(pill(page)).toHaveAttribute('data-shown', '');
      // The glide takes 420 ms; then the pill sits exactly under the link.
      await expect
        .poll(async () => {
          const [a, b] = [await box(pill(page)), await box(link)];
          return Math.abs(a.x - b.x) + Math.abs(a.width - b.width);
        })
        .toBeLessThan(1);
      await expect(progress).toHaveAttribute('style', new RegExp(`--progress:\\s*${(n + 1) * 25}%`));
    }
  });

  test('the name at the top left goes back to the intro', async ({ page }) => {
    await openTourOff(page);
    await page.getByRole('link', { name: header.name }).click();
    await expect(section(page, 'intro')).toBeVisible();
    await expect(pill(page)).not.toHaveAttribute('data-shown');
  });
});

test.describe('search', () => {
  test.beforeEach(async ({ page }) => openTourOff(page));

  test('the button opens a searchbox with five starter chips and closes with Esc', async ({ page }) => {
    await expect(searchbox(page)).toBeHidden();
    await searchButton(page).click();
    await expect(searchButton(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(searchbox(page)).toBeFocused();
    await expect(page.getByText(header.search.emptyLabel)).toBeVisible();
    const chips = page.getByRole('group', { name: header.search.emptyLabel }).getByRole('button');
    await expect(chips).toHaveText([...header.search.chips]);
    // The button grows into a 280 px field; its icon crossfades to a close icon.
    await expect.poll(async () => Math.round((await box(page.locator('.search__bar'))).width)).toBe(280);
    await expect(page.locator('.search__button .crossfade')).toHaveAttribute('data-swapped');
    await page.keyboard.press('Escape');
    await expect(searchbox(page)).toBeHidden();
    await expect(searchButton(page)).toBeFocused();
    await expect(searchButton(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.search__button .crossfade')).not.toHaveAttribute('data-swapped');
  });

  test('a chip searches, and a click outside closes the search', async ({ page }) => {
    await searchButton(page).click();
    await page.getByRole('button', { name: header.search.chips[0], exact: true }).click();
    await expect(searchbox(page)).toHaveValue(header.search.chips[0]);
    await expect(searchbox(page)).toBeFocused();
    await expect(result(page, 'PaperQA2 eval harness')).toBeVisible();
    await expect(result(page, 'Adaptive LMS')).toBeVisible();
    await page.mouse.click(700, 600);
    await expect(searchbox(page)).toBeHidden();
  });

  test('a result names its entry and shows its section beside it', async ({ page }) => {
    await searchButton(page).click();
    await searchbox(page).fill('qmon');
    const qmon = result(page, 'QMon');
    await expect(qmon).toBeVisible();
    await expect(qmon).toHaveAccessibleDescription('Experience');
  });

  test('a typo finds the project, which opens with the ring on it', async ({ page }) => {
    await searchButton(page).click();
    await searchbox(page).fill('langgrph');
    await result(page, 'NL-to-SQL agent').click();
    await expect(section(page, 'projects')).toBeVisible();
    await expect(searchbox(page)).toBeHidden();
    const row = page.locator('#nl-to-sql');
    await expect(row.getByRole('button', { name: site.projects.howItWorks })).toHaveAttribute('aria-expanded', 'true');
    // Stage the focus: the other projects fade to 40%.
    await expect.poll(() => page.locator('#paperqa2 [data-expand-item]').evaluate((e) => getComputedStyle(e).opacity)).toBe('0.4');
    const ring = page.locator('[data-jump-ring]');
    await expect(ring).toBeVisible();
    await expect
      .poll(async () => {
        const [r, t] = [await box(ring), await box(row)];
        return Math.abs(r.x + 6 - t.x) + Math.abs(r.y + 6 - t.y) + Math.abs(r.width - 12 - t.width);
      })
      .toBeLessThan(1.5);
    expect(await ring.evaluate((e) => getComputedStyle(e).boxShadow)).toContain('0px 0px 0px 3px');
    // It lasts 1.6 s.
    await expect(ring).toHaveCount(0, { timeout: 2500 });
  });

  test('a result in the section on screen only scrolls there and rings it (decision D29)', async ({ page }) => {
    await openSection(page, 'about');
    await searchButton(page).click();
    await searchbox(page).fill('email');
    await result(page, 'Contact').click();
    await expect(section(page, 'about')).toBeVisible();
    await expect(page.locator('[data-jump-ring]')).toBeVisible();
    const contact = await box(page.locator('#contact'));
    // The landing stops below the sticky header.
    expect(contact.y).toBeGreaterThanOrEqual(73);
    expect(contact.y).toBeLessThan(900);
  });

  test('"cv" and "résumé" lead to the recruiter view (decision D13)', async ({ page }) => {
    await searchButton(page).click();
    await searchbox(page).fill('cv');
    await expect(result(page, site.search.resume.title)).toHaveAccessibleDescription(site.search.resume.where);
    await searchbox(page).fill('résumé');
    await expect(result(page, site.search.resume.title)).toBeVisible();
    await searchbox(page).fill('resume');
    await result(page, site.search.resume.title).click();
    await expect(page).toHaveURL(/\/resume$/);
    expect(await savedView(page)).toBe('resume');
  });

  test('nothing matching shows the no-results line', async ({ page }) => {
    await searchButton(page).click();
    await searchbox(page).fill('zzzz');
    await expect(page.getByRole('status').filter({ hasText: header.search.noResults })).toBeVisible();
    await searchbox(page).fill('rag');
    await expect(page.getByText(header.search.noResults)).toHaveCount(0);
  });

  test('works by keyboard: arrows through the results, Enter picks', async ({ page }) => {
    await searchButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(searchbox(page)).toBeFocused();
    await page.keyboard.type('paper');
    await page.keyboard.press('ArrowDown');
    await expect(result(page, site.about.papers.items[0].title)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(result(page, site.about.papers.items[1].title)).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await expect(searchbox(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(section(page, 'about')).toBeVisible();
    await expect(page.locator('[data-jump-ring]')).toBeVisible();
    await expect(searchbox(page)).toBeHidden();
  });

  test('Tab out of the search closes it', async ({ page }) => {
    await searchButton(page).click();
    await searchbox(page).fill('qmon');
    await page.keyboard.press('Tab');
    await expect(result(page, 'QMon')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(searchbox(page)).toBeHidden();
  });
});

test.describe('résumé menu', () => {
  test.beforeEach(async ({ page }) => load(page));

  const trigger = (page: Page) => page.getByRole('button', { name: header.resumeMenu.label, exact: true });

  test('opens from its button, origin on the button, and moves by keyboard', async ({ page }) => {
    await trigger(page).focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('menu', { name: header.resumeMenu.label });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('menuitem')).toHaveText(resumeItems);
    await expect(menu.getByRole('menuitem', { name: resumeItems[0] })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(menu.getByRole('menuitem', { name: resumeItems[1] })).toBeFocused();
    await page.keyboard.press('End');
    await expect(menu.getByRole('menuitem', { name: resumeItems[2] })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(menu.getByRole('menuitem', { name: resumeItems[0] })).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(menu.getByRole('menuitem', { name: resumeItems[2] })).toBeFocused();
    await page.keyboard.press('Home');
    await expect(menu.getByRole('menuitem', { name: resumeItems[0] })).toBeFocused();

    // Interaction 7: it scales from 0.82 around the button's centre.
    expect(await menu.evaluate((element) => getComputedStyle(element).animationName)).toBe('rd-menu-in');
    await menu.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
    const [b, m] = [await box(trigger(page)), await box(menu)];
    const origin = await menu.evaluate((element) => getComputedStyle(element).transformOrigin.split(' ').map(Number.parseFloat));
    expect(Math.abs(m.x + origin[0] - (b.x + b.width / 2))).toBeLessThan(1);
    expect(Math.abs(m.y + origin[1] - (b.y + b.height / 2))).toBeLessThan(1);

    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger(page)).toBeFocused();
    await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('the up arrow opens it on the last item, and Tab closes it', async ({ page }) => {
    await trigger(page).focus();
    await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('menuitem', { name: resumeItems[2] })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('menu')).toBeHidden();
  });

  test('"Copy link to the recruiter view" copies /resume on this origin', async ({ page, context, baseURL }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseURL });
    await trigger(page).click();
    await page.getByRole('menuitem', { name: resumeItems[1] }).click();
    await expect(page.getByRole('menu')).toBeHidden();
    await expect(trigger(page)).toBeFocused();
    await expect(page.getByText(site.messages.linkCopied)).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(recruiterLink(baseURL!));
  });

  test('a refused clipboard says how to get the link instead', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new DOMException('Write refused', 'NotAllowedError'));
    });
    await page.reload();
    await trigger(page).click();
    await page.getByRole('menuitem', { name: resumeItems[1] }).click();
    await expect(page.getByText(site.selfWritten.copyLinkFailed)).toBeVisible();
  });

  test('"Open the recruiter view" opens /resume and saves the choice', async ({ page }) => {
    await trigger(page).click();
    await page.getByRole('menuitem', { name: resumeItems[0] }).click();
    await expect(page).toHaveURL(/\/resume$/);
    expect(await savedView(page)).toBe('resume');
  });

  test('"Download PDF" opens /resume#download, where the download starts', async ({ page }) => {
    await trigger(page).click();
    await page.getByRole('menuitem', { name: resumeItems[2] }).click();
    await expect(page).toHaveURL(/\/resume#download$/);
    expect(await savedView(page)).toBe('resume');
    await expect(page.getByRole('button', { name: site.messages.download.preparing })).toBeVisible();
    // The sequence ends on "Ready": the PDF is committed (D55).
    const end = site.messages.download.ready;
    await expect(page.getByRole('button', { name: end })).toBeVisible();
  });

  test('a click outside closes it', async ({ page }) => {
    await trigger(page).click();
    await expect(page.getByRole('menu')).toBeVisible();
    await page.mouse.click(300, 600);
    await expect(page.getByRole('menu')).toBeHidden();
  });
});

test.describe('phone menu and phone search', () => {
  const menuButton = (page: Page) => page.getByRole('button', { name: site.selfWritten.menu, exact: true });

  test('the Menu button lists the sections, then the résumé items (decision D33)', async ({ page }) => {
    await openTourOff(page, 390, 800);
    await expect(page.getByRole('button', { name: header.resumeMenu.label, exact: true })).toBeHidden();
    await menuButton(page).click();
    await expect(page.getByRole('menuitem')).toHaveText([...navLabels, ...resumeItems]);
    await expect(page.locator('.site-header__phone-menu .crossfade')).toHaveAttribute('data-swapped');
    await page.getByRole('menuitem', { name: navLabels[2] }).click();
    await expect(section(page, 'off-the-clock')).toBeVisible();
    await expect(page.getByRole('menu')).toBeHidden();
    await expect(page.locator('.site-header__phone-menu .crossfade')).not.toHaveAttribute('data-swapped');
  });

  test('works by keyboard and runs the section transition', async ({ page }) => {
    await openTourOff(page, 390, 800);
    await menuButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: navLabels[0] })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: navLabels[1] })).toBeFocused();
    await page.keyboard.press('Enter');
    await settled(page, 'projects');
    await expect(page.getByRole('menu')).toBeHidden();
  });

  test('stays inside the window at 360 px', async ({ page }) => {
    await load(page, 360, 800);
    await menuButton(page).click();
    const menu = await box(page.getByRole('menu'));
    expect(menu.x).toBeGreaterThanOrEqual(8);
    expect(menu.x + menu.width).toBeLessThanOrEqual(352);
  });

  for (const width of [360, 390, 600]) {
    test(`search at ${width} px drops below the header and keeps the switch in view`, async ({ page }) => {
      await load(page, width, 800);
      await searchButton(page).click();
      await searchbox(page).fill('rag');
      await expect(result(page, 'PaperQA2 eval harness')).toBeVisible();
      const field = await box(searchbox(page));
      expect(field.y).toBeGreaterThanOrEqual(73);
      expect(field.x).toBeGreaterThanOrEqual(16);
      expect(field.x + field.width).toBeLessThanOrEqual(width - 16);
      const toggle = page.getByRole('switch', { name: header.switchLabel });
      await expect(toggle).toBeVisible();
      const switchBox = await box(toggle);
      expect(switchBox.x + switchBox.width).toBeLessThanOrEqual(width);
      expect(switchBox.y + switchBox.height).toBeLessThanOrEqual(120);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('reduced motion', { tag: '@reduced-motion' }, () => {
  test('search jumps and the ring stays solid for its 1.6 s', async ({ page }) => {
    await load(page);
    await searchButton(page).click();
    await searchbox(page).fill('pace');
    await result(page, 'PACE').click();
    await expect(section(page, 'experience')).toBeVisible();
    const ring = page.locator('[data-jump-ring]');
    await expect(ring).toBeVisible();
    await page.waitForTimeout(1200);
    expect(await ring.evaluate((element) => getComputedStyle(element).opacity)).toBe('1');
    await expect(ring).toHaveCount(0, { timeout: 2500 });
  });

  test('menus open by keyboard', async ({ page }) => {
    await load(page, 390, 800);
    await page.getByRole('button', { name: site.selfWritten.menu, exact: true }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: navLabels[0] })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(section(page, 'experience')).toBeVisible();
  });
});
