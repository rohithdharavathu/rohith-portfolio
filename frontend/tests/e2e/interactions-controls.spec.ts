/**
 * The small controls (Interactions part, tasks I2 to I6): hold to confirm (interaction 2), the
 * magnet (3), pulse (10), expand rows and stage the focus (12a, 11), and Copy email with its icon
 * crossfade (13), by mouse and by keyboard, with and without reduced motion. The tour is turned
 * off first (./interactions-helpers.ts), so section changes are instant. Owned by the
 * Interactions part.
 */
import type { Page } from '@playwright/test';
import { site } from '@/content/site';
import { expect, test } from './fixtures';
import { openSection, openTourOff, section, settled } from './interactions-helpers';

const holdButton = (page: Page) => section(page, 'experience').getByRole('button', { name: site.footer.hold });
const fillScale = (page: Page) =>
  section(page, 'experience')
    .locator('.hold-button__fill')
    .evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).a);
const animationNames = (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => element.getAnimations().map((a) => (a as CSSAnimation).animationName));

async function pressAndHold(page: Page, ms: number) {
  await holdButton(page).scrollIntoViewIfNeeded();
  const box = (await holdButton(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
}

/** The intro, built in full, with the tour off. */
async function openIntro(page: Page) {
  await openTourOff(page);
  await page.getByRole('link', { name: site.header.name }).click();
  await settled(page, 'intro');
}

test.describe('hold to replay', () => {
  test.beforeEach(async ({ page }) => openTourOff(page));

  test('a short tap shows the toast and replays nothing', async ({ page }) => {
    await holdButton(page).click();
    await expect(page.getByText(site.footer.holdToast)).toBeVisible();
    await expect(section(page, 'experience')).toBeVisible();
  });

  test('the fill sweeps while held and drains when let go early', async ({ page }) => {
    await pressAndHold(page, 450);
    const mid = await fillScale(page);
    await expect(holdButton(page)).toHaveAttribute('data-holding');
    expect(mid).toBeGreaterThan(0.2);
    expect(mid).toBeLessThan(0.95);
    await page.mouse.up();
    await expect(holdButton(page)).not.toHaveAttribute('data-holding');
    await expect(page.getByText(site.footer.holdToast)).toBeVisible();
    await expect.poll(() => fillScale(page)).toBe(0);
    await expect(section(page, 'experience')).toBeVisible();
  });

  test('holding 900 ms replays the tour from the intro', async ({ page }) => {
    await pressAndHold(page, 1100);
    await page.mouse.up();
    await expect(section(page, 'intro')).toBeVisible();
    await expect(page.getByText(site.footer.holdToast)).toHaveCount(0);
  });

  test('a short key press shows the toast; Space held replays the tour', async ({ page }) => {
    await holdButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText(site.footer.holdToast)).toBeVisible();
    await page.keyboard.down('Space');
    await page.waitForTimeout(1100);
    await page.keyboard.up('Space');
    await expect(section(page, 'intro')).toBeVisible();
  });

  test('Enter held replays it too', async ({ page }) => {
    await holdButton(page).focus();
    await page.keyboard.down('Enter');
    await page.waitForTimeout(1100);
    await page.keyboard.up('Enter');
    await expect(section(page, 'intro')).toBeVisible();
  });
});

/** The magnet's pull on the intro button, in px, read from its translate. */
const pull = (page: Page) =>
  page.getByRole('button', { name: site.intro.button }).evaluate((element) => {
    const [x = '0', y = '0'] = element.style.translate.split(' ');
    return [Number.parseFloat(x) || 0, Number.parseFloat(y) || 0];
  });

test.describe('magnet and pulse', () => {
  test.beforeEach(async ({ page }) => openIntro(page));

  test('the dark button leans toward a mouse nearby and rests when it leaves', async ({ page }) => {
    const button = page.getByRole('button', { name: site.intro.button });
    await expect(button).toBeEnabled();
    const box = (await button.boundingBox())!;
    const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const reach = Math.max(box.width, box.height) * 0.9;

    // 30 px right pulls 0.22 × 30; 10 px down pulls 0.3 × 10.
    await page.mouse.move(centre.x + 30, centre.y + 10);
    await expect.poll(() => pull(page)).toEqual([expect.closeTo(6.6, 0), expect.closeTo(3, 0)]);
    // Further away but still within 0.9 × the button's size: capped at 12 px and 10 px.
    await page.mouse.move(centre.x + reach * 0.8, centre.y + 40);
    await expect.poll(() => pull(page)).toEqual([12, 10]);
    // Out of reach, it rests.
    await page.mouse.move(centre.x + reach + 40, centre.y + 200);
    await expect.poll(() => pull(page)).toEqual([0, 0]);
  });

  test('"Show my experience" pulses on click, and the pulse does not wait to replay', async ({ page }) => {
    const started = await page.evaluate(() => {
      const button = document.querySelector<HTMLButtonElement>('[data-intro-button] button')!;
      button.click();
      return button.hasAttribute('data-pulse');
    });
    expect(started).toBe(true);
    await expect(section(page, 'experience')).toBeVisible();
    // With the tour off the click hid the intro at once, so the ring could not run; the attribute
    // must not stay behind to replay when the intro shows again.
    await expect.poll(() => page.locator('[data-intro-button] button').getAttribute('data-pulse')).toBeNull();
  });
});

test.describe('Copy email', () => {
  test('copies, says Copied, swaps its icon and pulses', async ({ page, context, baseURL }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseURL });
    await openTourOff(page);
    await openSection(page, 'about');
    await page.getByRole('button', { name: site.about.contact.copy }).click();
    // The violet ring runs for 550 ms.
    await expect.poll(() => animationNames(page, '.copy-button'), { intervals: [20] }).toContain('rd-pulse');
    const copied = page.getByRole('button', { name: site.about.contact.copied });
    await expect(copied).toBeVisible();
    await expect(copied.locator('.crossfade')).toHaveAttribute('data-swapped');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(site.about.contact.email);
    // Back to "Copy email" after a moment, with its copy icon.
    await expect(page.getByRole('button', { name: site.about.contact.copy })).toBeVisible({ timeout: 4000 });
    await expect(page.locator('.copy-button .crossfade')).not.toHaveAttribute('data-swapped');
  });

  test('when the clipboard refuses, the toast says where the address is', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new DOMException('Write refused', 'NotAllowedError'));
    });
    await openTourOff(page);
    await openSection(page, 'about');
    await page.getByRole('button', { name: site.about.contact.copy }).click();
    await expect(page.getByText(site.messages.copyFailed)).toBeVisible();
    await expect(page.getByRole('button', { name: site.about.contact.copy })).toBeVisible();
  });
});

test.describe('How it works rows', () => {
  test.beforeEach(async ({ page }) => {
    await openTourOff(page);
    await openSection(page, 'projects');
  });

  test('a row grows in place, the others fade to 40%, and it closes again', async ({ page }) => {
    const first = page.locator('#nl-to-sql');
    const toggle = first.getByRole('button', { name: site.projects.howItWorks });
    const steps = first.getByText(site.projects.items[0].steps[0], { exact: true });
    const opacity = (id: string) => page.locator(`#${id} [data-expand-item]`).evaluate((e) => getComputedStyle(e).opacity);
    await expect(steps).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(steps).toBeVisible();
    expect(await first.locator('.expand-panel').evaluate((element) => getComputedStyle(element).transition)).toContain(
      'grid-template-rows 0.45s',
    );
    await expect.poll(() => opacity('job-ops')).toBe('0.4');
    await expect.poll(() => opacity('nl-to-sql')).toBe('1');
    // Opening another row closes the first; closing that one brings every row back.
    const second = page.locator('#paperqa2').getByRole('button', { name: site.projects.howItWorks });
    await second.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await second.click();
    await expect(steps).toBeHidden();
    await expect.poll(() => opacity('job-ops')).toBe('1');
  });

  test('opens and closes from the keyboard', async ({ page }) => {
    const toggle = page.locator('#job-ops').getByRole('button', { name: site.projects.howItWorks });
    await toggle.focus();
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('reduced motion', { tag: '@reduced-motion' }, () => {
  test('the hold still takes 900 ms, and a short hold replays nothing', async ({ page }) => {
    await openTourOff(page);
    await pressAndHold(page, 300);
    await page.mouse.up();
    await expect(section(page, 'experience')).toBeVisible();
    await pressAndHold(page, 1100);
    await page.mouse.up();
    await expect(section(page, 'intro')).toBeVisible();
  });

  test('the magnet stays off', async ({ page }) => {
    await openIntro(page);
    const button = page.getByRole('button', { name: site.intro.button });
    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2 + 30, box.y + box.height / 2 + 10);
    await page.waitForTimeout(200);
    expect(await pull(page)).toEqual([0, 0]);
  });

  test('Copy email still says Copied', async ({ page, context, baseURL }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseURL });
    await openTourOff(page);
    await openSection(page, 'about');
    await page.getByRole('button', { name: site.about.contact.copy }).click();
    await expect(page.getByRole('button', { name: site.about.contact.copied })).toBeVisible();
  });
});
