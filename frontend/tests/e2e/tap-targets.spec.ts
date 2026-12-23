/**
 * Fitts's law, "44px minimum targets" (brief section 9, decision D53): every visible control on
 * "/" and /resume at 360, 390, 768, 1024 and 1440 px has a hit area at least 44 px across in
 * every direction that nothing else covers. Each control is scrolled to the middle of the window,
 * and 8 points 21.5 px from its centre, at 0, 45 ... 315 degrees (0 points right, 90 down), must
 * each hit the control or something inside it (elementFromPoint). A link inside running text,
 * and a control that takes no pointer events, are not judged. On "/": the welcome dialog, the
 * intro and the four sections with the tour off, the open search with its chips and with
 * results, and the open résumé or phone menu. Shared file: changes go through the integrator.
 */
import type { Page } from '@playwright/test';
import { site } from '@/content/site';
import type { SectionId } from '@/lib/sections';
import { expect, SWITCH_WIDTHS, test } from './fixtures';

const HEIGHTS: Record<(typeof SWITCH_WIDTHS)[number], number> = { 360: 740, 390: 844, 768: 1024, 1024: 768, 1440: 900 };

interface Probe {
  readonly control: string;
  readonly box: string;
  readonly verdict: 'pass' | 'fail' | 'not judged';
  readonly misses: readonly string[];
}

/** Runs in the page: probes every visible control under `scope` (the whole page when null). */
function probeControls(scope: string | null): Promise<Probe[]> {
  return (async () => {
    const root = scope ? document.querySelector(scope) : document;
    if (!root) throw new Error(`nothing matches ${scope}`);
    // Let opening transitions end first: a control still fading in fails the opacity test below.
    const running = (scope ? root : document.documentElement) as Element;
    const ending = running
      .getAnimations({ subtree: true })
      .filter((a) => a.playState === 'running' && Number.isFinite(Number(a.effect?.getComputedTiming().endTime)))
      .map((a) => a.finished.catch(() => undefined));
    await Promise.race([Promise.all(ending), new Promise((resolve) => setTimeout(resolve, 3000))]);
    const controls = [...root.querySelectorAll<HTMLElement>('a[href], button, [role="switch"], input, select, textarea, [tabindex="0"]')].filter(
      (el) => !el.closest('[inert], [aria-hidden="true"], [hidden]') && el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
    );
    const describe = (el: Element | null): string => {
      if (!el) return 'nothing';
      const classes = (el.getAttribute('class') ?? '').trim();
      const label = (el.getAttribute('aria-label') ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
      return `${el.tagName.toLowerCase()}${classes ? `.${classes.split(/\s+/).join('.')}` : ''} "${label}"`;
    };
    const out: Probe[] = [];
    for (const el of controls) {
      el.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const b = el.getBoundingClientRect();
      const record = { control: describe(el), box: `${Math.round(b.width)} × ${Math.round(b.height)}` };
      const parentText = el.parentElement?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      const inRunningText = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && parentText.length > (el.textContent?.trim().length ?? 0) + 1;
      if (getComputedStyle(el).pointerEvents === 'none' || inRunningText) {
        out.push({ ...record, verdict: 'not judged', misses: [] });
        continue;
      }
      const cx = b.left + b.width / 2;
      const cy = b.top + b.height / 2;
      const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max - 1);
      const misses: string[] = [];
      for (let deg = 0; deg < 360; deg += 45) {
        const x = clamp(cx + 21.5 * Math.cos((deg * Math.PI) / 180), innerWidth);
        const y = clamp(cy + 21.5 * Math.sin((deg * Math.PI) / 180), innerHeight);
        const hit = document.elementFromPoint(x, y);
        if (!hit || (hit !== el && !el.contains(hit))) misses.push(`${deg}° hits ${describe(hit)}`);
      }
      out.push({ ...record, verdict: misses.length ? 'fail' : 'pass', misses });
    }
    return out;
  })();
}

/** Waits until a section is on screen, settled, and has focus, as after every transition. */
async function settled(page: Page, id: SectionId): Promise<void> {
  const section = page.locator(`section[data-section="${id}"]`);
  await expect(section).toBeVisible();
  await expect(section).toHaveAttribute('data-phase', 'final');
  await expect(section).toBeFocused();
}

for (const width of SWITCH_WIDTHS) {
  test(`every control has a 44 px hit area at ${width} px, on "/" and /resume`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: HEIGHTS[width] });
    const found: Record<string, Probe[]> = {};
    const probe = async (where: string, scope: string | null = null) => {
      found[where] = await page.evaluate(probeControls, scope);
      expect(found[where]!.length, `controls found in ${where}`).toBeGreaterThan(0);
    };

    // A first visit: the welcome dialog, then the tour turned off, so every transition is instant.
    await page.goto('/');
    await expect(page.locator('dialog.welcome')).toHaveAttribute('open', '');
    await probe('the welcome dialog', 'dialog.welcome');
    await page.getByRole('button', { name: site.welcome.browse.label }).click();
    await page.getByRole('button', { name: site.intro.skip }).click();
    await settled(page, 'experience');
    await probe('Experience');
    const next: readonly [SectionId, string, string][] = [
      ['projects', 'Projects', site.experience.next],
      ['off-the-clock', 'Off the clock', site.projects.next],
      ['about', 'About', site.offTheClock.next],
    ];
    for (const [id, name, label] of next) {
      await page.locator('section[data-section]:not([hidden])').getByRole('button', { name: label, exact: true }).click();
      await settled(page, id);
      await probe(name);
    }
    await page.locator('a.site-header__name').click();
    await settled(page, 'intro');
    await probe('the intro');

    await page.getByRole('button', { name: site.header.search.ariaLabel }).click();
    await expect(page.locator('.search__chip').first()).toBeVisible();
    await probe('the open search', '.search');
    await page.getByRole('searchbox', { name: site.header.search.ariaLabel }).fill('agent');
    await expect(page.locator('.search__result').first()).toBeVisible();
    await probe('the search results', '.search');
    await page.keyboard.press('Escape');

    const menu = width >= 1000 ? site.header.resumeMenu.label : site.selfWritten.menu;
    await page.getByRole('button', { name: menu, exact: true }).click();
    await expect(page.getByRole('menu')).toBeVisible();
    await probe(`the open ${width >= 1000 ? 'résumé' : 'phone'} menu`, '[role="menu"]');
    await page.keyboard.press('Escape');

    await page.goto('/resume');
    await expect(page.getByRole('switch')).toBeVisible();
    await probe('/resume');

    const all = Object.values(found).flat();
    const count = (verdict: Probe['verdict']) => all.filter((p) => p.verdict === verdict).length;
    console.log(
      `tap targets at ${width} px: ${all.length} controls in ${Object.keys(found).length} views, ${count('pass')} pass, ` +
        `${count('fail')} fail, ${count('not judged')} not judged`,
    );
    const failing = Object.entries(found).flatMap(([where, probes]) =>
      probes.filter((p) => p.verdict === 'fail').map((p) => `${where}: ${p.control}, ${p.box} px: ${p.misses.join('; ')}`),
    );
    expect(failing, `controls with a hit area under 44 px at ${width} px`).toEqual([]);
  });
}
