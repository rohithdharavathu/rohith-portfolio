/**
 * Download PDF (interaction 6; brief sections 8 and 12; 02-CONTENT.md section 13; decision D55):
 * every button runs Download PDF, Preparing PDF, Ready, the download of
 * rohith-dharavathu-resume.pdf, then Download PDF again. Three buttons start it: the /resume top
 * bar, and the "Download PDF" item of the header's résumé menu and of the phone menu on "/", which
 * open /resume#download. Each is tested by mouse and by keyboard, and each must download exactly
 * one file, byte for byte public/assets/resume.pdf, which both PDF routes serve.
 *
 * The fallback for a build without the PDF, which ends on "PDF coming soon" with no download
 * (brief section 12), stays in the code; tests/unit/recruiter-progress.test.ts covers it.
 * Owned by the Recruiter view part.
 */
import { readFileSync } from 'node:fs';
import type { Download, Page } from '@playwright/test';
import { site } from '@/content/site';
import { DOWNLOAD_HASH, PDF_FILE_NAME, ROUTES } from '@/lib/routes';
import { expect, saveView, test } from './fixtures';

const idle = site.recruiter.topBar.download;
const preparing = site.messages.download.preparing;
const ready = site.messages.download.ready;
const SOURCE = 'public/assets/resume.pdf';
const committed = readFileSync(SOURCE);

/** Records each label the top bar's button shows, and each click on it, with page times in ms. */
async function recordLabels(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const log: { text: string; t: number }[] = [];
    (window as unknown as { __labels: typeof log }).__labels = log;
    const watch = () => {
      const button = document.querySelector('.resume-bar__download');
      if (!button) return void requestAnimationFrame(watch);
      log.push({ text: button.textContent ?? '', t: performance.now() });
      button.addEventListener('click', () => log.push({ text: 'click', t: performance.now() }), { capture: true });
      new MutationObserver(() => log.push({ text: button.textContent ?? '', t: performance.now() })).observe(button, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
    else watch();
  });
}

const labels = (page: Page) =>
  page.evaluate(() => (window as unknown as { __labels: { text: string; t: number }[] }).__labels);

function timeOf(log: { text: string; t: number }[], text: string, after = 0): number {
  const entry = log.find((e) => e.text === text && e.t >= after);
  expect(entry, `"${text}" was shown`).toBeDefined();
  return entry!.t;
}

/** Every download the page starts, from now on. */
function downloadsOf(page: Page): Download[] {
  const list: Download[] = [];
  page.on('download', (download) => list.push(download));
  return list;
}

/** The sequence has ended on Download PDF, and the page downloaded the committed PDF `count` times. */
async function expectDownloaded(page: Page, list: Download[], count = 1): Promise<void> {
  await expect(page.getByRole('banner').getByRole('button', { name: idle, exact: true })).toBeVisible();
  await page.waitForTimeout(500);
  expect(list, 'downloads').toHaveLength(count);
  for (const download of list) {
    expect(download.suggestedFilename()).toBe(PDF_FILE_NAME);
    expect(new URL(download.url()).pathname).toBe(ROUTES.pdf);
    expect(readFileSync(await download.path()).equals(committed), 'the downloaded file is public/assets/resume.pdf').toBe(true);
  }
}

const topBarButton = (page: Page) => page.getByRole('banner').getByRole('button');

test.describe('Download PDF on /resume', () => {
  test('answers at once, widens and fills, shows Ready as the PDF downloads, then returns', async ({ page }) => {
    await recordLabels(page);
    const list = downloadsOf(page);
    await page.goto(ROUTES.resume);
    const button = topBarButton(page);
    await expect(button).toHaveText(idle);
    const rest = (await button.boundingBox())!;

    const download = page.waitForEvent('download');
    await button.click();
    await expect(button).toHaveText(preparing);
    await expect(button).toHaveAttribute('data-phase', 'preparing');
    await expect.poll(async () => (await button.boundingBox())!.width).toBeGreaterThan(rest.width + 40);
    await expect.poll(() => button.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('23px');
    expect((await button.boundingBox())!.y, 'the button stays on its row').toBe(rest.y);
    await expect
      .poll(() => button.locator('.progress-button__fill').evaluate((el) => el.getBoundingClientRect().width))
      .toBeGreaterThan(rest.width);

    await expect(button).toHaveText(ready);
    await expect(button).toHaveAttribute('data-phase', 'ready');
    await download;
    await expectDownloaded(page, list);
    await expect.poll(() => button.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('8px');
    await expect.poll(async () => (await button.boundingBox())!.width).toBeLessThan(rest.width + 1);

    const log = await labels(page);
    const click = timeOf(log, 'click');
    expect(timeOf(log, preparing, click) - click, '"Preparing PDF" within 100 ms of the click').toBeLessThan(100);
    expect(timeOf(log, ready, click) - click, 'the fill takes about 1.1 s').toBeGreaterThanOrEqual(1050);
    expect(timeOf(log, ready, click) - click).toBeLessThan(1800);
    const back = timeOf(log, idle, click + 1);
    expect(back - timeOf(log, ready, click), '"Ready" shows for about 1.65 s').toBeGreaterThanOrEqual(1550);
    expect(back - click).toBeLessThan(3600);
  });

  test('a second click while it runs starts no second download', async ({ page }) => {
    const list = downloadsOf(page);
    await page.goto(ROUTES.resume);
    const button = topBarButton(page);
    await button.click();
    await expect(button).toHaveText(preparing);
    await button.click();
    await expect(button).toHaveText(ready);
    await button.click();
    await expectDownloaded(page, list, 1);
  });

  test('runs again, with a second download, once it has ended', async ({ page }) => {
    const list = downloadsOf(page);
    await page.goto(ROUTES.resume);
    const button = topBarButton(page);
    await button.click();
    await expectDownloaded(page, list, 1);
    await button.click();
    await expect(button).toHaveText(preparing);
    await expect(button).toHaveText(ready);
    await expectDownloaded(page, list, 2);
  });

  for (const key of ['Enter', 'Space']) {
    test(`runs from the keyboard with ${key}`, async ({ page }) => {
      const list = downloadsOf(page);
      await page.goto(ROUTES.resume);
      const button = topBarButton(page);
      await button.focus();
      await page.keyboard.press(key);
      await expect(button).toHaveText(preparing);
      await expect(button).toHaveText(ready);
      await expectDownloaded(page, list);
      await expect(button).toBeFocused();
    });
  }

  test('runs on arrival at /resume#download, without a click', async ({ page }) => {
    await recordLabels(page);
    const list = downloadsOf(page);
    await page.goto(ROUTES.resumeDownload);
    await expect(topBarButton(page)).toHaveText(ready);
    await expectDownloaded(page, list);
    const log = await labels(page);
    expect(log.some((e) => e.text === 'click')).toBe(false);
    expect(log.map((e) => e.text)).toContain(preparing);
  });

  test('runs from /resume#download, then again from the keyboard, with a download each time', async ({ page }) => {
    const list = downloadsOf(page);
    await page.goto(ROUTES.resumeDownload);
    await expect(topBarButton(page)).toHaveText(ready);
    await expectDownloaded(page, list, 1);
    await topBarButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(topBarButton(page)).toHaveText(preparing);
    await expect(topBarButton(page)).toHaveText(ready);
    await expectDownloaded(page, list, 2);
  });

  test('runs when the hash changes to #download on the page', async ({ page }) => {
    const list = downloadsOf(page);
    await page.goto(ROUTES.resume);
    await expect(topBarButton(page)).toHaveText(idle);
    await page.evaluate((hash) => {
      window.location.hash = hash;
    }, DOWNLOAD_HASH);
    await expect(topBarButton(page)).toHaveText(preparing);
    await expectDownloaded(page, list);
  });

  test('announces each label in a polite live region', async ({ page }) => {
    await page.goto(ROUTES.resume);
    await expect(topBarButton(page).locator('[aria-live="polite"]')).toHaveText(idle);
  });

  for (const route of [ROUTES.pdf, '/assets/resume.pdf']) {
    test(`serves public/assets/resume.pdf at ${route}: 200, application/pdf, the same bytes`, async ({ request }) => {
      const response = await request.get(route);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('application/pdf');
      expect((await response.body()).equals(committed)).toBe(true);
    });
  }

  test('with reduced motion keeps the labels and the download, and drops the movement', { tag: '@reduced-motion' }, async ({ page }) => {
    const list = downloadsOf(page);
    await page.goto(ROUTES.resume);
    const button = topBarButton(page);
    await button.click();
    await expect(button).toHaveText(preparing);
    const fill = await button.locator('.progress-button__fill').evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(fill).toBeLessThan(0.01);
    await expect(button).toHaveText(ready);
    await expectDownloaded(page, list);
  });
});

/** "/" for a returning tour visitor, with the tour turned off so the header answers at once. */
async function openHome(page: Page, width: number, height: number): Promise<void> {
  await page.setViewportSize({ width, height });
  await saveView(page, 'tour');
  await page.goto(ROUTES.home);
  await page.getByRole('button', { name: site.intro.skip }).click();
  await expect(page.locator('section[data-section="experience"]')).toHaveAttribute('data-phase', 'final');
}

const MENUS = [
  { name: 'the header résumé menu', width: 1440, height: 900, trigger: site.header.resumeMenu.label },
  { name: 'the phone menu', width: 390, height: 844, trigger: site.selfWritten.menu },
] as const;

test.describe('Download PDF in the menus on "/"', () => {
  for (const menu of MENUS) {
    test(`${menu.name}: the item opens /resume#download, which downloads one PDF`, async ({ page }) => {
      await openHome(page, menu.width, menu.height);
      const list = downloadsOf(page);
      await page.getByRole('button', { name: menu.trigger, exact: true }).click();
      await page.getByRole('menuitem', { name: site.header.resumeMenu.download }).click();
      await expect(page).toHaveURL(/\/resume#download$/);
      await expect(topBarButton(page)).toHaveText(preparing);
      await expect(topBarButton(page)).toHaveText(ready);
      await expectDownloaded(page, list);
    });

    test(`${menu.name}: the same by keyboard`, async ({ page }) => {
      await openHome(page, menu.width, menu.height);
      const list = downloadsOf(page);
      await page.getByRole('button', { name: menu.trigger, exact: true }).focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menu')).toBeVisible();
      await page.keyboard.press('End');
      await expect(page.getByRole('menuitem', { name: site.header.resumeMenu.download })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/\/resume#download$/);
      await expect(topBarButton(page)).toHaveText(ready);
      await expectDownloaded(page, list);
    });
  }
});
