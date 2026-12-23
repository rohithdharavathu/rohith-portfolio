/**
 * Checklist item 3: the recruiter switch is visible in the header at 360, 390, 768, 1024 and
 * 1440 px in both views; no horizontal scroll at any tested width (brief section 10); and the
 * switch rewrites rd-view, so coming back to "/" plays the intro without the dialog
 * (decision D15). Owned by the Interactions part.
 */
import { site } from '@/content/site';
import { expect, saveView, savedView, SWITCH_WIDTHS, test, WIDTHS } from './fixtures';

const ROUTES = ['/', '/resume'] as const;

test.describe('recruiter switch', () => {
  for (const route of ROUTES) {
    for (const width of SWITCH_WIDTHS) {
      test(`is visible on ${route} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await saveView(page, 'tour');
        await page.goto(route);
        const toggle = page.getByRole('switch', { name: site.header.switchLabel });
        await expect(toggle).toBeVisible();
        const box = await toggle.boundingBox();
        expect(box, 'switch has a box').not.toBeNull();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width);
        expect(box!.y + box!.height).toBeLessThanOrEqual(120);
        const label = width < 600 ? site.header.switchLabelShort : site.header.switchLabel;
        await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
      });
    }

    test(`leaves no horizontal scroll on ${route}`, async ({ page }) => {
      await saveView(page, 'tour');
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(route);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `overflow at ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }

  test('toggling squashes the knob while it slides (interaction 1)', async ({ page }) => {
    await page.goto('/resume');
    const animations = await page.evaluate(() => {
      const track = document.querySelector<HTMLButtonElement>('[role="switch"]')!;
      track.click();
      const knob = track.querySelector<HTMLElement>('.recruiter-switch__knob')!;
      return knob.getAnimations().map((animation) => (animation as CSSAnimation).animationName);
    });
    expect(animations).toContain('rd-squash');
    await expect(page).toHaveURL(/\/$/);
  });

  test('its hit area is 44 px tall', async ({ page }) => {
    await saveView(page, 'tour');
    await page.goto('/');
    const toggle = page.getByRole('switch', { name: site.header.switchLabel });
    const box = (await toggle.boundingBox())!;
    expect(box.height).toBe(30);
    // 6 px above the visible track still hits the switch.
    await page.mouse.click(box.x + box.width / 2, box.y - 6);
    await expect(page).toHaveURL(/\/resume$/);
  });

  test('works from the keyboard', async ({ page }) => {
    await saveView(page, 'tour');
    await page.goto('/');
    const toggle = page.getByRole('switch', { name: site.header.switchLabel });
    await toggle.focus();
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(page).toHaveURL(/\/resume$/);
  });

  test('on / it saves resume and opens /resume', async ({ page }) => {
    await saveView(page, 'tour');
    await page.goto('/');
    await page.getByRole('switch', { name: site.header.switchLabel }).click();
    await expect(page).toHaveURL(/\/resume$/);
    expect(await savedView(page)).toBe('resume');
  });

  test('on /resume it saves tour and plays the intro without the dialog', async ({ page }) => {
    await page.goto('/resume');
    const toggle = page.getByRole('switch', { name: site.header.switchLabel });
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await toggle.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1, name: site.intro.line1 })).toBeVisible();
    await expect(page.getByRole('dialog', { name: site.welcome.heading })).toBeHidden();
    expect(await savedView(page)).toBe('tour');
  });
});
