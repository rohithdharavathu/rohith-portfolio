/**
 * The links Rohith sends in applications (brief sections 1 and 3): /resume opens straight away,
 * and /?view=resume redirects to it, whatever the browser saved before, without the welcome
 * dialog. Owned by the Recruiter view part.
 */
import { site } from '@/content/site';
import { ROUTES } from '@/lib/routes';
import { expect, saveView, test } from './fixtures';

const canonical = new URL(ROUTES.resume, site.person.liveUrl).toString();

test.describe('links to the recruiter view', () => {
  test('/resume answers 200 itself, with no redirect, and names itself canonical', async ({ page, request }) => {
    const response = await request.get(ROUTES.resume, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    await page.goto(ROUTES.resume);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
  });

  test('/?view=resume answers 307 to /resume', async ({ request }) => {
    const response = await request.get(ROUTES.viewResume, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toMatch(/^\/resume(\?|$)/);
  });

  for (const saved of [null, 'tour', 'resume'] as const) {
    test(`/?view=resume opens the résumé ${saved ? `with "${saved}" saved` : 'on a first visit'}`, async ({ page }) => {
      if (saved) await saveView(page, saved);
      await page.goto(ROUTES.viewResume);
      await expect(page).toHaveURL(/\/resume(\?view=resume)?$/);
      await expect(page.getByRole('heading', { level: 1, name: site.recruiter.name })).toBeVisible();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
    });
  }
});
