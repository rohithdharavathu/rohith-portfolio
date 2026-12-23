/**
 * The animated tour engine (brief section 6). Loaded by TourProvider only after the dialog
 * choice and only when motion is allowed, so none of it is in the first load (decision D2).
 *
 * It advances lib/build-state.ts, which the sections render from, and draws its cursors,
 * bubbles, marquee and layout boxes in AgentLayer; it never writes into section markup
 * (decision D3). Section elements are only measured, through the hooks [data-section],
 * [data-type], [data-box], [data-img][data-visual], [data-intro-line], [data-intro-button] and
 * [data-dock].
 *
 * Every sequence carries the run id TourProvider gave it. A later go, skip or replay changes the
 * id; the old sequence then stops at its next step (brief 6.5). Flights and waits never reject;
 * after each one the sequence checks its id and unwinds with STOP. Owned by the Tour engine part.
 */
import { site, splittingStatus, subagentStatus } from '@/content/site';
import { buildStore, type BuildPhase, type BuildState } from '@/lib/build-state';
import { sectionById, type SectionId } from '@/lib/sections';
import type { GoOptions } from '@/lib/tour';
import { fly, Stage, type Cursor } from './agent';
import { layerStore } from './status';
import {
  CARET_BLINKS,
  dealRoundRobin,
  deletionSteps,
  inView,
  MS,
  paceFor,
  SEEN_PACE,
  subagentCount,
  typingDelay,
} from './timing';

/** What TourProvider gives the engine. */
export interface EngineHost {
  /** The id of the newest run; a sequence with another id stops. */
  run(): number;
  /** The section on screen. */
  current(): SectionId;
  /** Makes `section` the one on screen (scrolled to the top, focused); resolves once painted. */
  show(section: SectionId): Promise<void>;
}

export interface Engine {
  /** Clears the section on screen and builds `to` (not the section on screen). */
  go(to: SectionId, options: GoOptions, id: number): Promise<boolean>;
  /** Plays the intro on arrival (brief 6.6). */
  intro(id: number): Promise<boolean>;
  /** "Hold to replay": the tour restarts from the intro, as on a first visit. */
  replay(id: number): Promise<boolean>;
  /** Removes every cursor and overlay; the caller completes the build state. */
  cancel(): void;
  /** The engine is switched off (tour skipped, motion reduced, page left). */
  stop(): void;
}

const STATUS = site.brief.status;

/** Thrown inside a sequence whose run was replaced; caught where the sequence started. */
const STOP = Symbol('stop');

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

/** Resolves once the tab is visible, so the intro does not type itself out in a background tab. */
function whenVisible(): Promise<void> {
  if (document.visibilityState === 'visible') return Promise.resolve();
  return new Promise((resolve) => {
    const onChange = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', onChange);
      resolve();
    };
    document.addEventListener('visibilitychange', onChange);
  });
}

class Run {
  constructor(
    private readonly current: (id: number) => boolean,
    readonly id: number,
    readonly pace: number,
  ) {}

  /** False once a later run replaced this one, or the engine was stopped. */
  readonly live = (): boolean => this.current(this.id);

  check(): void {
    if (!this.live()) throw STOP;
  }

  async wait(ms: number): Promise<void> {
    await delay(ms * this.pace);
    this.check();
  }

  /** A flight at this run's pace; resolves early, without throwing, when the run is replaced. */
  flight(cursor: Cursor, x: number, y: number, ms: number, step?: (x: number, y: number) => void): Promise<void> {
    return fly(cursor, { x, y }, ms * this.pace, this.live, step && ((point) => step(point.x, point.y)));
  }

  async fly(cursor: Cursor, x: number, y: number, ms: number, step?: (x: number, y: number) => void): Promise<void> {
    await this.flight(cursor, x, y, ms, step);
    this.check();
  }
}

function patch(section: SectionId, change: Partial<BuildState>): void {
  buildStore.set(section, (state) => ({ ...state, ...change }));
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

/**
 * Moves a section to its next phase and waits one frame, so the page shows the phase before the
 * agents act in it: a layout box never appears while the section still says "skeleton".
 */
async function enter(run: Run, section: SectionId, phase: BuildPhase, change: Partial<BuildState> = {}): Promise<void> {
  patch(section, { ...change, phase });
  await nextFrame();
  run.check();
}

function sectionElement(section: SectionId): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-section="${section}"]`);
  if (!element) throw new Error(`No section ${section} on the page`);
  return element;
}

function isInView(element: Element): boolean {
  return inView(element.getBoundingClientRect(), window.innerHeight);
}

/** The smallest rectangle around every element; null when none has a size. */
function unionRect(elements: readonly Element[]): DOMRect | null {
  const rects = elements.map((element) => element.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
  if (!rects.length) return null;
  const left = Math.min(...rects.map((r) => r.left));
  const top = Math.min(...rects.map((r) => r.top));
  const right = Math.max(...rects.map((r) => r.right));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  return new DOMRect(left, top, right - left, bottom - top);
}

/**
 * The top of the part of a section the visitor can see. When the page is scrolled, whatever
 * covers the top of the viewport (the sticky header) is found by hit-testing down the section's
 * middle, so no other part's markup is assumed.
 */
function visibleTop(section: HTMLElement, rect: DOMRect): number {
  const start = Math.max(rect.top, 0);
  const x = rect.left + rect.width / 2;
  const limit = Math.min(rect.bottom, window.innerHeight / 2);
  for (let y = start; y < limit; y += 4) {
    const hit = document.elementFromPoint(x, y);
    if (hit && section.contains(hit)) return y;
  }
  return start;
}

function land(landing: string | undefined): void {
  if (!landing) return;
  document.getElementById(landing)?.scrollIntoView({ block: 'start' });
}

export function startEngine(host: EngineHost): Engine {
  const layer = document.querySelector<HTMLElement>('[data-agent-layer]');
  if (!layer) throw new Error('No AgentLayer on the page');
  const stage = new Stage(layer);
  /** Sections built since the last replay; they build again at 0.6 times (brief 6.1). */
  const built = new Set<SectionId>();
  /** Set by stop(): every run of this engine ends, without changing TourProvider's run id. */
  let stopped = false;
  const isCurrent = (id: number) => !stopped && host.run() === id;

  function begin(id: number, to: SectionId): Run {
    const pace = paceFor(built.has(to));
    layerStore.set({ pace: pace === SEEN_PACE ? 'seen' : 'first' });
    return new Run(isCurrent, id, pace);
  }

  async function settle(sequence: () => Promise<void>): Promise<boolean> {
    try {
      await sequence();
      return true;
    } catch (error) {
      if (error === STOP) return false;
      throw error;
    }
  }

  /** Brief 6.2 step 1: the agents appear at the centre of the control that was used. */
  async function appear(run: Run, from: Element | null | undefined): Promise<void> {
    if (stage.anyShown()) return;
    // A control that closed with its menu has no box any more: the agents start mid-screen.
    const box = from?.getBoundingClientRect();
    const rect = box && box.width > 0 && box.height > 0 ? box : null;
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    for (const cursor of stage.main) {
      cursor.place(x, y);
      cursor.say('');
      cursor.show(true);
    }
    await run.wait(MS.appear);
  }

  /** Brief 6.2: marquee, deleting line 2, dragging the button away, scatter, wipe. */
  async function clearIntro(run: Run): Promise<void> {
    const section = sectionElement('intro');
    const text = unionRect([...section.querySelectorAll('[data-intro-line]')]) ?? section.getBoundingClientRect();
    const button = section.querySelector('[data-intro-button]')?.getBoundingClientRect() ?? text;
    const { claude, codex, gemini } = stage;
    codex.say(STATUS.selectingOldPage);
    claude.say(STATUS.deletingIntro);
    gemini.say(STATUS.draggingButton);
    const box = {
      left: text.left - 16,
      top: text.top - 14,
      width: Math.min(text.width + 32, window.innerWidth - text.left),
      height: text.height + 28,
    };
    const marquee = stage.marquee(box.left, box.top);
    await Promise.all([
      run.flight(codex, box.left, box.top, MS.introApproach),
      run.flight(claude, text.left + text.width * 0.6, text.bottom - 10, MS.introApproach),
      run.flight(gemini, button.right - 8, button.bottom - 8, MS.introApproach),
    ]);
    run.check();
    // The portrait scatters while the intro is clearing (Effects' scatter handle).
    await enter(run, 'intro', 'clearing', { caret: false, highlight: true, buttonAway: true });
    const drag = Promise.all([
      run.flight(codex, box.left + box.width, box.top + box.height, MS.introMarquee, (x, y) =>
        marquee.resize(x - box.left, y - box.top),
      ),
      run.flight(gemini, button.right + 232, button.bottom + 82, MS.introDrag),
    ]);
    await run.wait(MS.highlightPause);
    for (const remaining of deletionSteps(site.intro.line2.length)) {
      patch('intro', { remaining });
      await run.wait(MS.deleteStep);
    }
    await drag;
    run.check();
    await enter(run, 'intro', 'exit');
    await run.wait(MS.exit);
    marquee.remove();
  }

  /** Brief 6.3: marquee over the visible part, "Deleting it", "Tidying the images", wipe. */
  async function clearSection(run: Run, id: SectionId): Promise<void> {
    const section = sectionElement(id);
    const rect = section.getBoundingClientRect();
    const top = visibleTop(section, rect);
    const bottom = Math.min(rect.bottom, window.innerHeight);
    const box = {
      left: rect.left + 8,
      top: top + 8,
      width: Math.max(0, Math.min(rect.width - 16, window.innerWidth - rect.left - 16)),
      height: Math.max(0, bottom - top - 24),
    };
    const { claude, codex, gemini } = stage;
    codex.say(STATUS.selectingOldPage);
    claude.say(STATUS.deletingIt);
    gemini.say(STATUS.tidyingImages);
    const marquee = stage.marquee(box.left, box.top);
    await Promise.all([
      run.flight(codex, box.left, box.top, MS.sectionApproach),
      run.flight(claude, box.left + box.width * 0.45, box.top + box.height * 0.35, MS.sectionApproach),
      run.flight(gemini, box.left + box.width * 0.7, box.top + box.height * 0.6, MS.sectionApproach),
    ]);
    run.check();
    await enter(run, id, 'clearing', { caret: false });
    await run.fly(codex, box.left + box.width, box.top + box.height, MS.sectionMarquee, (x, y) =>
      marquee.resize(x - box.left, y - box.top),
    );
    await enter(run, id, 'exit');
    await run.wait(MS.exit);
    marquee.remove();
  }

  function fill(id: SectionId, group: string | undefined): void {
    if (!group) return;
    buildStore.set(id, (state) => ({
      ...state,
      filled: state.filled === 'all' || state.filled.includes(group) ? state.filled : [...state.filled, group],
    }));
  }

  function place(id: SectionId, visual: string | undefined): void {
    if (!visual) return;
    buildStore.set(id, (state) => ({
      ...state,
      placed: state.placed === 'all' || state.placed.includes(visual) ? state.placed : [...state.placed, visual],
    }));
  }

  /** Brief 6.4: layout (Codex), then visuals (Gemini), then the heading and the copy (Claude). */
  async function build(run: Run, id: SectionId): Promise<void> {
    const section = sectionElement(id);
    const entry = sectionById(id);
    const { claude, codex, gemini } = stage;
    const heading = section.querySelector<HTMLElement>('[data-type]');
    const groups = [...section.querySelectorAll<HTMLElement>('[data-box]')];
    const visuals = [...section.querySelectorAll<HTMLElement>('[data-img][data-visual]')];
    const headingRect = (heading ?? section).getBoundingClientRect();

    // Step 2: Codex draws a dashed box round each group in view; Claude and Gemini wait.
    await enter(run, id, 'layout');
    codex.say('');
    claude.say(STATUS.waitingForVisuals);
    gemini.say(STATUS.waitingForLayout);
    const park = Promise.all([
      run.flight(claude, headingRect.left + 30, headingRect.top - 4, MS.park),
      run.flight(gemini, Math.min(headingRect.left + 220, window.innerWidth - 260), headingRect.top + 26, MS.park),
    ]);
    for (const group of groups.filter(isInView)) {
      const rect = group.getBoundingClientRect();
      const box = stage.box(rect, 6);
      await run.fly(codex, rect.left - 6, rect.top - 6, MS.boxApproach);
      box.draw();
      await run.fly(codex, rect.right + 6, rect.bottom + 6, MS.boxDraw);
    }
    await park;
    run.check();

    // Step 3: Gemini places each visual in view; the scan mask reveals it (styles/tour-engine.css).
    await enter(run, id, 'visuals');
    const visualsInView = visuals.filter(isInView);
    if (visualsInView.length) {
      gemini.say(STATUS.placingVisuals);
      for (const visual of visualsInView) {
        const rect = visual.getBoundingClientRect();
        await run.fly(gemini, rect.left + rect.width * 0.5, rect.top + rect.height * 0.55, MS.visualApproach);
        place(id, visual.dataset.visual);
        await run.wait(MS.visualPause);
      }
      gemini.say(STATUS.visualsPlaced);
    } else {
      gemini.say('');
    }

    // Step 4: Claude types the heading, the cursor following the caret.
    claude.say('');
    if (heading) {
      const text = heading.getAttribute('aria-label') ?? entry.label;
      await run.fly(claude, headingRect.left, headingRect.top + 10, MS.headingApproach);
      await enter(run, id, 'heading', { caret: true });
      for (let n = 1; n <= text.length; n += 1) {
        patch(id, { typed: [n] });
        await run.wait(typingDelay(text.charAt(n - 1), false));
        const caret = heading.querySelector('.build-caret')?.getBoundingClientRect();
        if (caret) claude.place(caret.right + 4, caret.bottom - 6);
      }
      patch(id, { typed: null, caret: false });
    }

    // Step 5: the copy. The groups in view are counted once, now (decision D39).
    await enter(run, id, 'copy');
    const toFill = groups.filter(isInView);
    const n = subagentCount(toFill.length);
    const titleOf = (group: HTMLElement) => entry.groups.find((g) => g.id === group.dataset.box)?.title ?? entry.label;
    if (n > 0) {
      claude.say(splittingStatus(n));
      const subagents = stage.subagents.slice(0, n);
      for (const subagent of subagents) {
        subagent.place(claude.x, claude.y);
        subagent.say('');
        subagent.show(true);
      }
      await run.wait(MS.spawnPause);
      const lanes = dealRoundRobin(toFill, n);
      await Promise.all(
        subagents.map(async (subagent, k) => {
          for (const group of lanes[k] ?? []) {
            const rect = group.getBoundingClientRect();
            subagent.say(subagentStatus(k + 1, titleOf(group)));
            await run.fly(
              subagent,
              rect.left + Math.min(rect.width * 0.4, 220) + k * 14,
              rect.top + rect.height * 0.45,
              MS.subagentFly + k * MS.subagentStagger,
            );
            fill(id, group.dataset.box);
            await run.wait(MS.subagentPause);
          }
          subagent.say('');
          await run.fly(subagent, claude.x + 6, claude.y + 6, MS.subagentReturn);
          subagent.show(false);
        }),
      );
      run.check();
      claude.say('');
    } else {
      for (const group of toFill) {
        const rect = group.getBoundingClientRect();
        await run.fly(claude, rect.left + Math.min(rect.width * 0.45, 240), rect.top + rect.height * 0.5, MS.soloFly);
        fill(id, group.dataset.box);
        await run.wait(MS.soloPause);
      }
    }

    // Groups and visuals below the fold appear filled now; the layout boxes fade.
    patch(id, { filled: 'all', placed: 'all' });
    stage.fadeOutlines();
    await run.wait(MS.boxesFade);
    stage.clearOverlays();

    // Step 6: the agents fly into their badges in the "Built by" strip and fade away.
    await enter(run, id, 'dock');
    for (const cursor of stage.main) cursor.say('');
    await Promise.all(
      stage.main.map((cursor, k) => {
        const badge = section.querySelector(`[data-dock="${['claude', 'codex', 'gemini'][k]}"]`);
        if (!badge) return Promise.resolve();
        const rect = badge.getBoundingClientRect();
        return run.flight(cursor, rect.left + 6, rect.top + 4, MS.dock + k * MS.dockStagger);
      }),
    );
    run.check();
    stage.fadeOut();
  }

  /** Brief 6.6: the portrait forms, the two lines type, the button and the legend fade in. */
  async function playIntro(run: Run): Promise<void> {
    stage.fadeOut();
    layerStore.set({ engine: 'ready' });
    await whenVisible();
    run.check();
    await enter(run, 'intro', 'visuals', { placed: ['intro-portrait'] });
    await run.wait(MS.portraitForm);
    await enter(run, 'intro', 'heading', { caret: true });
    const { line1, line2 } = site.intro;
    for (let n = 1; n <= line1.length; n += 1) {
      patch('intro', { typed: [n, 0] });
      await run.wait(typingDelay(line1.charAt(n - 1), true));
    }
    for (let n = 1; n <= line2.length; n += 1) {
      patch('intro', { typed: [line1.length, n] });
      await run.wait(typingDelay(line2.charAt(n - 1), true));
    }
    patch('intro', { cta: true });
    await run.wait(MS.legendDelay);
    patch('intro', { legend: true });
    await run.wait(CARET_BLINKS * MS.caretBlink - MS.legendDelay);
    buildStore.reset('intro', 'final');
  }

  function finish(id: SectionId): void {
    buildStore.reset(id, 'final');
    stage.clearOverlays();
  }

  return {
    go(to, options, id) {
      const run = begin(id, to);
      stage.clearOverlays();
      buildStore.completeAll();
      const from = host.current();
      return settle(async () => {
        await appear(run, options.from);
        if (from === 'intro') await clearIntro(run);
        else await clearSection(run, from);
        built.add(to);
        buildStore.reset(to, 'skeleton');
        await host.show(to);
        run.check();
        buildStore.reset(from, 'final');
        if (to === 'intro') {
          await playIntro(run);
        } else {
          await build(run, to);
          finish(to);
        }
        land(options.land);
      });
    },

    intro(id) {
      const run = begin(id, 'intro');
      stage.clear();
      built.add('intro');
      buildStore.reset('intro', 'skeleton');
      return settle(() => playIntro(run));
    },

    replay(id) {
      built.clear();
      const run = begin(id, 'intro');
      stage.clear();
      buildStore.completeAll();
      built.add('intro');
      buildStore.reset('intro', 'skeleton');
      return settle(async () => {
        await host.show('intro');
        run.check();
        await playIntro(run);
      });
    },

    cancel() {
      stage.clear();
    },

    stop() {
      stopped = true;
      stage.clear();
      layerStore.set({ pace: 'first' });
    },
  };
}
