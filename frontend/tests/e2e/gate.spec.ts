/**
 * Checklist item 2: the welcome dialog on a first visit to "/", both choices, the remembered
 * choice, and /resume and /?view=resume never showing it. Owned by the Interactions part.
 */
import { site } from '@/content/site';
import { blockStorage, expect, saveView, savedView, test } from './fixtures';

const dialogName = site.welcome.heading;

test.describe('welcome dialog', () => {
  test('a first visit to / shows the dialog with focus on the hire choice', async ({ page }) => {
    await page.goto('/');
    const dialog = page.getByRole('dialog', { name: dialogName });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('link', { name: site.welcome.hire.label })).toBeFocused();
    await expect(dialog.getByText(site.welcome.footer)).toBeVisible();
  });

  test('"Yes, I\'m hiring" opens /resume and is remembered', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: site.welcome.hire.label }).click();
    await expect(page).toHaveURL(/\/resume$/);
    expect(await savedView(page)).toBe('resume');
    await page.goto('/');
    await expect(page).toHaveURL(/\/resume$/);
    await expect(page.getByRole('heading', { level: 1, name: site.recruiter.name })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('"No, just looking around" shows the intro and is remembered', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: site.welcome.browse.label }).click();
    await expect(page.getByRole('dialog', { name: dialogName })).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: site.intro.line1 })).toBeVisible();
    expect(await savedView(page)).toBe('tour');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: site.intro.line1 })).toBeVisible();
    await expect(page.getByRole('dialog', { name: dialogName })).toBeHidden();
  });

  test('while the dialog asks, the header and main are hidden behind its faint copy', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('dialog', { name: dialogName })).toBeVisible();
    await expect(page.locator('header.site-header')).toBeHidden();
    await expect(page.locator('main#main')).toBeHidden();
    await expect(page.locator('.welcome__ghost')).toHaveAttribute('data-ghost', `${site.intro.line1} ${site.intro.line2}`);
    await page.getByRole('button', { name: site.welcome.browse.label }).click();
    await expect(page.locator('header.site-header')).toBeVisible();
    await expect(page.locator('main#main')).toBeVisible();
  });

  test('the dialog is reachable by keyboard and offers exactly two choices', async ({ page }) => {
    await page.goto('/');
    const dialog = page.getByRole('dialog', { name: dialogName });
    await expect(dialog.getByRole('link', { name: site.welcome.hire.label })).toBeFocused();
    await expect(dialog.getByRole('link')).toHaveCount(1);
    await expect(dialog.getByRole('button')).toHaveCount(1);
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: site.welcome.browse.label })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    expect(await savedView(page)).toBe('tour');
  });

  test('Esc picks the tour', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('dialog', { name: dialogName })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: dialogName })).toBeHidden();
    expect(await savedView(page)).toBe('tour');
  });

  test('with storage blocked the dialog asks on every visit', async ({ page }) => {
    await blockStorage(page);
    await page.goto('/');
    await page.getByRole('button', { name: site.welcome.browse.label }).click();
    await expect(page.getByRole('dialog', { name: dialogName })).toBeHidden();
    await page.reload();
    await expect(page.getByRole('dialog', { name: dialogName })).toBeVisible();
  });

  test('a saved tour choice skips the dialog', async ({ page }) => {
    await saveView(page, 'tour');
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: site.intro.line1 })).toBeVisible();
    await expect(page.getByRole('dialog', { name: dialogName })).toBeHidden();
  });

  test('/resume never shows the dialog', async ({ page }) => {
    await page.goto('/resume');
    await expect(page.getByRole('heading', { level: 1, name: site.recruiter.name })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('/?view=resume redirects to /resume without the dialog', async ({ page, request }) => {
    const response = await request.get('/?view=resume', { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toMatch(/^\/resume(\?|$)/);
    await page.goto('/?view=resume');
    await expect(page).toHaveURL(/\/resume(\?view=resume)?$/);
    await expect(page.getByRole('heading', { level: 1, name: site.recruiter.name })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('with reduced motion the tour choice shows the intro in full', { tag: '@reduced-motion' }, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: site.welcome.browse.label }).click();
    await expect(page.getByText(site.intro.line2)).toBeVisible();
    await expect(page.getByRole('button', { name: site.intro.button })).toBeEnabled();
  });
});
