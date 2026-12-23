/**
 * Checklist item 4, at TOUR_VIEWPORT (1440 x 900, decision D4): the tour runs Intro, Experience,
 * Projects, Off the clock, About; each build goes layout (Codex), then visuals (Gemini), then the
 * heading and the copy (Claude); and a section with three or more groups in view at the start of
 * the copy step gets n = min(4, max(2, groups - 1)) Claude subagents (decision D39). The test
 * works n out from the groups it finds in view at that moment, so it holds whatever layout the
 * Sections part gives each section. A recorder in the page logs every change as it happens.
 * Owned by the Tour engine part.
 */
import { site, splittingStatus } from '@/content/site';
import { FOLD_MARGIN, subagentCount } from '@/components/tour/timing';
import { sectionById, type SectionId } from '@/lib/sections';
import { expect, saveView, test, TOUR_VIEWPORT } from './fixtures';
import type { Page } from '@playwright/test';

test.use({ viewport: TOUR_VIEWPORT });

interface Entry {
  readonly t: number;
  readonly kind: 'phase' | 'box' | 'placed' | 'filled' | 'typed' | 'say' | 'shown';
  readonly section: string;
  /** The section's phase when the entry was logged. */
  readonly phase: string;
  readonly value: string;
}

interface TourRecord {
  readonly log: Entry[];
  readonly groupsAtLayout: { [section: string]: string[] };
  readonly visualsAtLayout: { [section: string]: string[] };
  readonly groupsAtCopy: { [section: string]: string[] };
  readonly maxSubagents: { [section: string]: number };
}

declare global {
  interface Window {
    __tourRecord?: TourRecord;
  }
}

/** Runs in the page before any script: logs the build as the DOM changes. */
function recorder(foldMargin: number) {
  const start = performance.now();
  const record: TourRecord = { log: [], groupsAtLayout: {}, visualsAtLayout: {}, groupsAtCopy: {}, maxSubagents: {} };
  window.__tourRecord = record;
  const phases: { [section: string]: string } = {};
  const building = () => Object.keys(phases).find((s) => !['final', 'clearing', 'exit'].includes(phases[s] ?? 'final')) ?? '';
  const push = (kind: Entry['kind'], section: string, value: string) =>
    record.log.push({ t: Math.round(performance.now() - start), kind, section, phase: phases[section] ?? 'final', value });
  const inView = (element: Element) => {
    const r = element.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.top < window.innerHeight - foldMargin && r.bottom > 0;
  };
  const sectionOf = (element: Element) => element.closest('[data-section]')?.getAttribute('data-section') ?? '';

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      const target = mutation.target;
      if (mutation.type === 'attributes' && target instanceof Element) {
        const name = mutation.attributeName;
        if (name === 'data-phase' && target.hasAttribute('data-section')) {
          const section = target.getAttribute('data-section') ?? '';
          const phase = target.getAttribute('data-phase') ?? '';
          if (phases[section] === phase) continue;
          phases[section] = phase;
          push('phase', section, phase);
          if (phase === 'layout') {
            record.groupsAtLayout[section] = [...target.querySelectorAll('[data-box]')].filter(inView).map((b) => b.getAttribute('data-box') ?? '');
            record.visualsAtLayout[section] = [...target.querySelectorAll('[data-img][data-visual]')]
              .filter(inView)
              .map((v) => v.getAttribute('data-visual') ?? '');
          }
          if (phase === 'copy') {
            record.groupsAtCopy[section] = [...target.querySelectorAll('[data-box]')].filter(inView).map((b) => b.getAttribute('data-box') ?? '');
          }
        } else if (name === 'data-state') {
          const value = target.getAttribute('data-state');
          if (target.hasAttribute('data-box') && value === 'filled') push('filled', sectionOf(target), target.getAttribute('data-box') ?? '');
          if (target.hasAttribute('data-img') && value === 'placed') push('placed', sectionOf(target), target.getAttribute('data-visual') ?? '');
        } else if (name === 'data-on' && target.matches('.agent[data-subagent]')) {
          const section = building();
          const shown = document.querySelectorAll('.agent[data-subagent][data-on]').length;
          record.maxSubagents[section] = Math.max(record.maxSubagents[section] ?? 0, shown);
        } else if (name === 'data-shown' && target.hasAttribute('data-shown')) {
          push('shown', sectionOf(target), target.hasAttribute('data-intro-cta') ? 'cta' : 'legend');
        }
      }
      if (mutation.type === 'childList' && target instanceof Element && target.matches('[data-overlays]')) {
        for (const node of mutation.addedNodes) if (node instanceof Element && node.matches('.agent-box')) push('box', building(), '');
      }
      const element = target instanceof Element ? target : target.parentElement;
      const bubble = element?.closest('[data-bubble]');
      if (bubble && mutation.type !== 'attributes') {
        push('say', building(), `${bubble.closest('.agent')?.getAttribute('data-cursor') ?? ''}: ${bubble.textContent ?? ''}`);
      }
      const heading = element?.closest('[data-type], [data-intro-line]');
      if (heading && mutation.type !== 'attributes' && !element?.closest('[data-bubble]')) {
        const section = sectionOf(heading);
        const line = heading.getAttribute('data-intro-line');
        push('typed', section, `${line ?? 'h'}:${heading.textContent?.length ?? 0}`);
      }
    }
  });
  // The document exists before any page script runs, so nothing the tour does is missed.
  observer.observe(document, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['data-phase', 'data-state', 'data-on', 'data-shown'],
  });
}

async function record(page: Page): Promise<TourRecord> {
  return page.evaluate(() => window.__tourRecord!);
}

/** Waits until the intro has typed itself out and shown its legend (brief 6.6). */
async function waitForIntro(page: Page): Promise<void> {
  await page.waitForFunction(
    () => window.__tourRecord?.log.some((e) => e.section === 'intro' && e.kind === 'shown' && e.value === 'legend') ?? false,
    null,
    { timeout: 20_000 },
  );
}

/** Waits until `section` has been built: its phases reached dock and then final. */
async function waitForBuild(page: Page, section: SectionId): Promise<void> {
  await page.waitForFunction(
    (id) => {
      const phases = window.__tourRecord?.log.filter((e) => e.kind === 'phase' && e.section === id).map((e) => e.value) ?? [];
      const dock = phases.indexOf('dock');
      return dock !== -1 && phases.indexOf('final', dock) !== -1;
    },
    section,
    { timeout: 30_000 },
  );
}

/** The entries of the first build of `section`: from its skeleton to the final after its dock. */
function buildOf(log: readonly Entry[], section: string): Entry[] {
  const mine = log.filter((e) => e.section === section);
  const start = mine.findIndex((e) => e.kind === 'phase' && e.value === 'skeleton');
  const dock = mine.findIndex((e, i) => i > start && e.kind === 'phase' && e.value === 'dock');
  const end = mine.findIndex((e, i) => i > dock && e.kind === 'phase' && e.value === 'final');
  return mine.slice(start, end + 1);
}

function checkBuild(rec: TourRecord, section: Exclude<SectionId, 'intro'>): void {
  const entries = buildOf(rec.log, section);
  const phases = entries.filter((e) => e.kind === 'phase').map((e) => e.value);
  expect(phases, `${section}: phases in order`).toEqual(['skeleton', 'layout', 'visuals', 'heading', 'copy', 'dock', 'final']);

  // Layout first: one dashed box per group in view, all drawn while Codex lays out.
  const boxes = entries.filter((e) => e.kind === 'box');
  const groupsAtLayout = rec.groupsAtLayout[section] ?? [];
  expect(groupsAtLayout.length, `${section}: groups in view`).toBeGreaterThan(0);
  expect(boxes.length, `${section}: one layout box per group in view`).toBe(groupsAtLayout.length);
  for (const box of boxes) expect(box.phase, `${section}: boxes drawn during layout`).toBe('layout');

  // Then the visuals: each one in view placed by Gemini while every group is still a skeleton.
  const placed = entries.filter((e) => e.kind === 'placed' && e.phase === 'visuals').map((e) => e.value);
  expect(placed, `${section}: visuals placed in view`).toEqual(rec.visualsAtLayout[section] ?? []);
  const firstFilled = entries.find((e) => e.kind === 'filled');
  const lastPlaced = entries.filter((e) => e.kind === 'placed' && e.phase === 'visuals').at(-1);
  if (lastPlaced && firstFilled) expect(lastPlaced.t, `${section}: visuals before words`).toBeLessThan(firstFilled.t);

  // Then the words: the heading typed, then the groups filled.
  const typed = entries.filter((e) => e.kind === 'typed' && e.phase === 'heading');
  expect(typed.length, `${section}: heading typed`).toBeGreaterThan(0);
  if (boxes.length && placed.length) expect(boxes.at(-1)!.t).toBeLessThan(entries.find((e) => e.kind === 'placed')!.t);
  if (firstFilled) expect(typed.at(-1)!.t, `${section}: heading before copy`).toBeLessThanOrEqual(firstFilled.t);

  // The copy step: n subagents from the groups in view at its start (decision D39).
  const groupsAtCopy = rec.groupsAtCopy[section] ?? [];
  const n = subagentCount(groupsAtCopy.length);
  expect(rec.maxSubagents[section] ?? 0, `${section}: ${groupsAtCopy.length} groups in view, ${n} subagents`).toBe(n);
  const says = entries.filter((e) => e.kind === 'say' && e.phase === 'copy').map((e) => e.value);
  const entry = sectionById(section);
  if (n > 0) {
    expect(says, `${section}: Claude splits the copy`).toContain(`claude: ${splittingStatus(n)}`);
    const titles = groupsAtCopy.map((id) => entry.groups.find((g) => g.id === id)?.title);
    const subagentSays = says.filter((s) => s.startsWith('subagent-') && !s.endsWith(': '));
    expect(subagentSays.length, `${section}: every group in view gets a subagent`).toBe(groupsAtCopy.length);
    for (const say of subagentSays) {
      const match = /^subagent-(\d): Subagent (\d): (.+)$/.exec(say);
      expect(match, say).not.toBeNull();
      expect(match![1]).toBe(match![2]);
      expect(Number(match![2])).toBeLessThanOrEqual(n);
      expect(titles).toContain(match![3]);
    }
  } else {
    expect(says.filter((s) => s.startsWith('subagent-'))).toEqual([]);
  }
  const filledInCopy = entries.filter((e) => e.kind === 'filled' && e.phase === 'copy').map((e) => e.value);
  for (const id of groupsAtCopy) expect(filledInCopy, `${section}: ${id} filled`).toContain(id);
}

async function expectBuilt(page: Page, section: Exclude<SectionId, 'intro'>): Promise<void> {
  const root = page.locator(`section[data-section="${section}"]`);
  await expect(root).toBeVisible();
  await expect(root).toHaveAttribute('data-phase', 'final');
  await expect(root.locator('[data-state]')).toHaveCount(0);
  await expect(root.locator('[data-type]')).toHaveText(sectionById(section).label);
  await expect(page.locator('.agent[data-on]')).toHaveCount(0);
  await expect(page.locator('[data-overlays] > *')).toHaveCount(0);
}

test('the tour builds every section in order: layout, visuals, then words, with subagents by the groups in view', async ({ page }) => {
  await page.addInitScript(recorder, FOLD_MARGIN);
  await saveView(page, 'tour');
  await page.goto('/');

  // The intro (brief 6.6): the portrait forms first, line 1 then line 2 type, then the button,
  // then the legend.
  await waitForIntro(page);
  const button = page.getByRole('button', { name: site.intro.button });
  await expect(button).toBeEnabled();
  let rec = await record(page);
  const intro = rec.log.filter((e) => e.section === 'intro');
  const introPhases = intro.filter((e) => e.kind === 'phase').map((e) => e.value);
  expect(introPhases.slice(0, 3)).toEqual(['skeleton', 'visuals', 'heading']);
  const portrait = intro.find((e) => e.kind === 'placed' && e.value === 'intro-portrait');
  const lines = intro.filter((e) => e.kind === 'typed' && e.phase === 'heading');
  const firstLine2 = lines.find((e) => e.value.startsWith('2:') && e.value !== '2:0');
  const lastLine1 = lines.filter((e) => e.value.startsWith('1:')).at(-1);
  expect(portrait, 'portrait placed').toBeDefined();
  expect(lines.length).toBeGreaterThan(site.intro.line1.length);
  expect(portrait!.t).toBeLessThan(lines[0]!.t);
  expect(lastLine1!.t).toBeLessThanOrEqual(firstLine2!.t);
  const cta = intro.find((e) => e.kind === 'shown' && e.value === 'cta');
  const legend = intro.find((e) => e.kind === 'shown' && e.value === 'legend');
  expect(cta!.t).toBeGreaterThanOrEqual(lines.at(-1)!.t);
  expect(legend!.t - cta!.t).toBeGreaterThanOrEqual(150);
  await expect(page.locator('[data-intro-line="2"]')).toHaveText(site.intro.line2);

  // Then the four builds, each started from its section's next button once the last one ends.
  await button.click();
  await waitForBuild(page, 'experience');
  await expectBuilt(page, 'experience');
  await page.getByRole('button', { name: site.experience.next }).click();
  await waitForBuild(page, 'projects');
  await expectBuilt(page, 'projects');
  await page.getByRole('button', { name: site.projects.next }).click();
  await waitForBuild(page, 'off-the-clock');
  await expectBuilt(page, 'off-the-clock');
  await page.getByRole('button', { name: site.offTheClock.next }).click();
  await waitForBuild(page, 'about');
  await expectBuilt(page, 'about');

  rec = await record(page);
  const order = rec.log.filter((e) => e.kind === 'phase' && e.value === 'skeleton').map((e) => e.section);
  expect(order).toEqual(['intro', 'experience', 'projects', 'off-the-clock', 'about']);
  for (const section of ['experience', 'projects', 'off-the-clock', 'about'] as const) checkBuild(rec, section);
  const counts = (['experience', 'projects', 'off-the-clock', 'about'] as const).map(
    (id) => `${id}: ${rec.groupsAtCopy[id]?.length ?? 0} groups in view, ${rec.maxSubagents[id] ?? 0} subagents`,
  );
  test.info().annotations.push({ type: 'groups at the copy step', description: counts.join('; ') });
  if (process.env.TOUR_COUNTS) console.log(counts.join('\n'));
  // The intro cleared before Experience was shown (brief 6.2).
  const introClear = rec.log.filter((e) => e.section === 'intro' && e.kind === 'phase').map((e) => e.value);
  expect(introClear).toEqual(expect.arrayContaining(['clearing', 'exit']));
  await expect(page.locator('section[data-section]:visible')).toHaveCount(1);
});

test('a section already seen builds again at 0.6 times the first-visit durations', async ({ page }) => {
  await page.addInitScript(recorder, FOLD_MARGIN);
  await saveView(page, 'tour');
  await page.goto('/');
  await waitForIntro(page);
  const nav = page.getByRole('navigation', { name: site.selfWritten.nav });
  await nav.getByRole('link', { name: site.header.nav[1]! }).click();
  await waitForBuild(page, 'projects');
  await nav.getByRole('link', { name: site.header.nav[0]! }).click();
  await waitForBuild(page, 'experience');
  await expect(page.locator('.agent-layer')).toHaveAttribute('data-pace', 'first');
  const firstBuild = async () => {
    const rec = await record(page);
    const entries = rec.log.filter((e) => e.section === 'projects' && e.kind === 'phase');
    const builds: number[] = [];
    let start = 0;
    for (const e of entries) {
      if (e.value === 'skeleton') start = e.t;
      if (e.value === 'dock') builds.push(e.t - start);
    }
    return builds;
  };
  await nav.getByRole('link', { name: site.header.nav[1]! }).click();
  await expect(page.locator('.agent-layer')).toHaveAttribute('data-pace', 'seen');
  await page.waitForFunction(() => (window.__tourRecord?.log.filter((e) => e.section === 'projects' && e.value === 'dock').length ?? 0) >= 2, null, {
    timeout: 30_000,
  });
  const [first, again] = await firstBuild();
  expect(again!, `second build ${again} ms against ${first} ms`).toBeLessThan(first! * 0.8);
  expect(again!).toBeGreaterThan(first! * 0.45);
});
