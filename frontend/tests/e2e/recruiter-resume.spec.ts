/**
 * The recruiter view at /resume (brief sections 3 and 4, 02-CONTENT.md section 12): every word of
 * the résumé, only the top bar in the header (decision D6), the two columns and where they
 * stack, the top bar's rows, keyboard order and focus, and the links back to the tour. Owned by
 * the Recruiter view part.
 */
import type { Page } from '@playwright/test';
import { site } from '@/content/site';
import { expect, savedView, test, WIDTHS } from './fixtures';

const resume = site.recruiter;

async function box(page: Page, selector: string) {
  const found = await page.locator(selector).boundingBox();
  expect(found, `${selector} has a box`).not.toBeNull();
  return found!;
}

test.describe('the recruiter view', () => {
  test('shows the résumé of Content.md section 12 with its title and photo', async ({ page }) => {
    await page.goto('/resume');
    await expect(page).toHaveTitle(site.meta.resumeTitle);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: resume.name })).toBeVisible();
    await expect(main.getByText(resume.tag, { exact: true })).toBeVisible();

    const headings = await main.getByRole('heading', { level: 2 }).allTextContents();
    expect(headings).toEqual(Object.values(resume.headings));

    for (const role of resume.experience) {
      await expect(main.getByRole('heading', { level: 3, name: role.title })).toBeVisible();
      await expect(main.getByText(role.meta, { exact: true })).toBeVisible();
      for (const bullet of role.bullets) await expect(main.getByRole('listitem').filter({ hasText: bullet })).toBeVisible();
    }
    for (const project of resume.projects) {
      await expect(main.getByRole('heading', { level: 3, name: project.title })).toBeVisible();
      await expect(main.getByText(project.text, { exact: true })).toBeVisible();
    }
    for (const paper of site.about.papers.items) {
      const item = main.getByRole('listitem').filter({ hasText: paper.title });
      await expect(item.locator('b')).toHaveText(paper.title);
      await expect(item).toContainText(paper.venue);
    }
    await expect(main.getByText(resume.about, { exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: resume.contact.email })).toHaveAttribute('href', `mailto:${resume.contact.email}`);
    await expect(main.getByRole('link', { name: resume.contact.linkedin.label })).toHaveAttribute('href', resume.contact.linkedin.href);
    await expect(main.getByRole('link', { name: resume.contact.github.label })).toHaveAttribute('href', resume.contact.github.href);
    await expect(main.getByText(resume.contact.location, { exact: true })).toBeVisible();
    for (const skill of resume.skills) {
      await expect(main.locator('dt', { hasText: skill.group })).toBeVisible();
      await expect(main.locator('dd', { hasText: skill.items })).toBeVisible();
    }
    await expect(main.getByText(site.about.education.degree, { exact: true })).toBeVisible();
    await expect(main.getByText(site.about.education.school, { exact: true })).toBeVisible();
    await expect(main.getByText(resume.offTheClock, { exact: true })).toBeVisible();
    await expect(page.getByRole('contentinfo')).toContainText(resume.footer.text);

    const photo = main.getByRole('img', { name: site.selfWritten.photo });
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  });

  test('has only its top bar as a header: the switch, the full-site link and Download PDF', async ({ page }) => {
    await page.goto('/resume');
    const bar = page.getByRole('banner');
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(bar.getByRole('switch', { name: site.header.switchLabel })).toHaveAttribute('aria-checked', 'true');
    await expect(bar.getByRole('link')).toHaveText([resume.topBar.fullSite]);
    await expect(bar.getByRole('button')).toHaveText([resume.topBar.download]);
    await expect(page.getByRole('navigation')).toHaveCount(0);
    await expect(page.getByRole('button', { name: site.header.search.ariaLabel })).toHaveCount(0);
    await expect(page.getByRole('button', { name: site.header.resumeMenu.label })).toHaveCount(0);
    await expect(page.getByRole('button', { name: site.selfWritten.menu })).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('sets the columns side by side from 900 px and stacks them below', async ({ page }) => {
    for (const width of [390, 768, 899, 900, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/resume');
      const main = await box(page, '.resume__main');
      const side = await box(page, '.resume__side');
      if (width >= 900) {
        expect(side.x, `side column right of the main one at ${width}px`).toBeGreaterThanOrEqual(main.x + main.width - 1);
        expect(Math.abs(side.y - main.y), `columns start level at ${width}px`).toBeLessThan(1);
      } else {
        expect(side.y, `side column under the main one at ${width}px`).toBeGreaterThanOrEqual(main.y + main.height - 1);
      }
    }
  });

  test('keeps every element inside the ruled frame at every tested width', async ({ page }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/resume');
      const outside = await page.evaluate(() => {
        const frame = document.querySelector('.resume__frame')!;
        const style = getComputedStyle(frame);
        const rect = frame.getBoundingClientRect();
        const left = rect.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
        const right = rect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
        return [...frame.querySelectorAll('*')]
          .filter((el) => el.getClientRects().length > 0)
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.left < left - 0.5 || r.right > right + 0.5;
          })
          .map((el) => el.outerHTML.slice(0, 80));
      });
      expect(outside, `elements outside the frame at ${width}px`).toEqual([]);
    }
  });

  test('gives Download PDF its own row on phones and one row to all three from 760 px', async ({ page }) => {
    for (const width of [360, 390, 600, 759, 760, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/resume');
      const toggle = await page.getByRole('switch', { name: site.header.switchLabel }).boundingBox();
      const link = await page.getByRole('banner').getByRole('link', { name: resume.topBar.fullSite }).boundingBox();
      const button = await page.getByRole('banner').getByRole('button').boundingBox();
      const middle = (b: { y: number; height: number }) => b.y + b.height / 2;
      expect(Math.abs(middle(link!) - middle(toggle!)), `switch and link share a row at ${width}px`).toBeLessThan(8);
      if (width < 760) {
        expect(button!.y, `Download PDF below the first row at ${width}px`).toBeGreaterThan(toggle!.y + toggle!.height);
      } else {
        expect(Math.abs(middle(button!) - middle(toggle!)), `one row at ${width}px`).toBeLessThan(8);
      }
      expect(link!.x + link!.width, `link inside ${width}px`).toBeLessThanOrEqual(width);
      expect(button!.x + button!.width, `button inside ${width}px`).toBeLessThanOrEqual(width);
    }
  });

  test('reaches every control with Tab in reading order, with the violet focus ring', async ({ page }) => {
    await page.goto('/resume');
    const expected = [
      site.header.switchLabel,
      resume.topBar.fullSite,
      resume.topBar.download,
      resume.contact.email,
      resume.contact.linkedin.label,
      resume.contact.github.label,
      resume.footer.link,
    ];
    const seen: string[] = [];
    for (let i = 0; i < expected.length; i += 1) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const style = getComputedStyle(el);
        return {
          name: el.getAttribute('aria-label') ?? el.textContent?.trim() ?? '',
          outline: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`,
        };
      });
      seen.push(focused.name);
      // The switch is the Interactions part's; the ring is checked on this part's own controls.
      if (i > 0) expect(focused.outline, `focus ring on ${focused.name}`).toBe('solid 3px rgb(91, 61, 245)');
    }
    expect(seen).toEqual(expected);
  });

  for (const [where, name] of [
    ['top bar', resume.topBar.fullSite],
    ['footer', resume.footer.link],
  ] as const) {
    test(`"${name}" in the ${where} saves the tour and plays the intro without the dialog`, async ({ page }) => {
      await page.goto('/resume');
      await page.getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByRole('heading', { level: 1, name: site.intro.line1 })).toBeVisible();
      await expect(page.getByRole('dialog', { name: site.welcome.heading })).toBeHidden();
      expect(await savedView(page)).toBe('tour');
    });
  }

  test('with reduced motion shows the same résumé and its controls', { tag: '@reduced-motion' }, async ({ page }) => {
    await page.goto('/resume');
    await expect(page.getByRole('heading', { level: 1, name: resume.name })).toBeVisible();
    await expect(page.getByRole('switch', { name: site.header.switchLabel })).toBeVisible();
    await expect(page.getByRole('button', { name: resume.topBar.download })).toBeVisible();
  });
});
