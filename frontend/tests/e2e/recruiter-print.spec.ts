/**
 * Printing /resume (decision D42): the résumé fits one page on A4 and on US Letter, from a
 * desktop and from a phone-sized window, with the top bar and the controls hidden. Owned by the
 * Recruiter view part.
 */
import { site } from '@/content/site';
import { ROUTES } from '@/lib/routes';
import { expect, test } from './fixtures';

/** Pages in a PDF from Chromium: one "/Type /Page" object per page. */
const pageCount = (pdf: Buffer) => (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;

test.describe('printing the recruiter view', () => {
  test('hides the top bar and the footer link and keeps the résumé', async ({ page }) => {
    await page.emulateMedia({ media: 'print' });
    await page.goto(ROUTES.resume);
    await expect(page.getByRole('banner')).toBeHidden();
    await expect(page.getByRole('switch', { name: site.header.switchLabel })).toBeHidden();
    await expect(page.getByRole('button', { name: site.recruiter.topBar.download })).toBeHidden();
    await expect(page.getByRole('link', { name: site.recruiter.footer.link })).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: site.recruiter.name })).toBeVisible();
    await expect(page.getByRole('img', { name: site.selfWritten.photo })).toBeVisible();
    for (const heading of Object.values(site.recruiter.headings)) {
      await expect(page.getByRole('heading', { level: 2, name: heading, exact: true })).toBeVisible();
    }
  });

  for (const width of [1280, 390]) {
    for (const format of ['A4', 'Letter'] as const) {
      test(`fits one ${format} page when printed from a ${width} px window`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(ROUTES.resume);
        await page.waitForLoadState('load');
        const pdf = await page.pdf({ format });
        expect(pageCount(pdf)).toBe(1);
      });
    }
  }
});
