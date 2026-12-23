/**
 * Per-section build state (decision D3). Section components render from it; the tour engine is
 * the only writer and only advances it. Nothing writes into section markup directly.
 *
 * A section with no entry is final: fully built, which is also what reduced motion, "Skip the
 * tour", a cancelled run and the server render show.
 */
import { useSyncExternalStore } from 'react';
import type { SectionId } from './sections';

export type BuildPhase =
  /** Fully built. */
  | 'final'
  /** The clear sequence is running: marquee, deleting, dragging (brief 6.2 and 6.3). */
  | 'clearing'
  /** The section wipes away upward with a mask and a blur. */
  | 'exit'
  /** Every group is a skeleton, visuals are hidden, the heading is empty (brief 6.4 step 1). */
  | 'skeleton'
  /** Codex draws a dashed layout box per group (step 2). */
  | 'layout'
  /** Gemini places the visuals (step 3). */
  | 'visuals'
  /** Claude types the heading (step 4), or the intro lines (brief 6.6). */
  | 'heading'
  /** Claude or its subagents fill the groups (step 5). */
  | 'copy'
  /** Layout boxes fade and the agents dock (step 6). */
  | 'dock';

export interface BuildState {
  readonly phase: BuildPhase;
  /** Characters shown per heading line (the intro has two lines); null shows the whole text. */
  readonly typed: readonly number[] | null;
  /** A blinking caret after the last typed character. */
  readonly caret: boolean;
  /** Group ids whose real text is shown; 'all' when every group is filled. */
  readonly filled: readonly string[] | 'all';
  /** Visual ids Gemini has placed; 'all' when every visual is placed. */
  readonly placed: readonly string[] | 'all';
  /** Intro: the button and caption are shown (brief 6.6). */
  readonly cta: boolean;
  /** Intro: the agent legend is shown, 180 ms after the button. */
  readonly legend: boolean;
  /** Intro clear: line 2 is highlighted in violet (brief 6.2 step 3). */
  readonly highlight: boolean;
  /** Intro clear: characters of line 2 still on screen while Claude deletes it; null when not deleting. */
  readonly remaining: number | null;
  /** Intro clear: Gemini has dragged the button away (brief 6.2 step 4). */
  readonly buttonAway: boolean;
}

export const FINAL: BuildState = {
  phase: 'final',
  typed: null,
  caret: false,
  filled: 'all',
  placed: 'all',
  cta: true,
  legend: true,
  highlight: false,
  remaining: null,
  buttonAway: false,
};

/** The start of a build: everything a skeleton, nothing placed, the heading empty. */
export function skeletonState(section: SectionId): BuildState {
  return {
    phase: 'skeleton',
    typed: section === 'intro' ? [0, 0] : [0],
    caret: false,
    filled: [],
    placed: [],
    cta: false,
    legend: false,
    highlight: false,
    remaining: null,
    buttonAway: false,
  };
}

type Listener = () => void;

const states = new Map<SectionId, BuildState>();
const listeners = new Set<Listener>();

function notify(): void {
  for (const listener of listeners) listener();
}

/** The store. Only the tour engine calls set, reset and completeAll. */
export const buildStore = {
  get(section: SectionId): BuildState {
    return states.get(section) ?? FINAL;
  },
  set(section: SectionId, next: BuildState | ((previous: BuildState) => BuildState)): void {
    const value = typeof next === 'function' ? next(buildStore.get(section)) : next;
    if (value.phase === 'final') states.delete(section);
    else states.set(section, value);
    notify();
  },
  /** Back to the start of a build, or to final. */
  reset(section: SectionId, to: 'skeleton' | 'final'): void {
    if (to === 'final') states.delete(section);
    else states.set(section, skeletonState(section));
    notify();
  },
  /** Every section final: used by skip, cancel and replay. */
  completeAll(): void {
    if (states.size === 0) return;
    states.clear();
    notify();
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

const serverSnapshot = (): BuildState => FINAL;

/** The build state of one section; final on the server. */
export function useBuild(section: SectionId): BuildState {
  return useSyncExternalStore(buildStore.subscribe, () => buildStore.get(section), serverSnapshot);
}

export function isFilled(state: BuildState, group: string): boolean {
  return state.filled === 'all' || state.filled.includes(group);
}

export function isPlaced(state: BuildState, visual: string): boolean {
  return state.placed === 'all' || state.placed.includes(visual);
}

/** The part of a heading line on screen. */
export function shownText(state: BuildState, text: string, line = 0): string {
  if (state.typed === null) return text;
  return text.slice(0, state.typed[line] ?? text.length);
}

/** What the test-only driver exposes: the store's own calls, plus the two start states. */
export interface BuildDriver {
  readonly get: typeof buildStore.get;
  readonly set: typeof buildStore.set;
  readonly reset: typeof buildStore.reset;
  readonly completeAll: typeof buildStore.completeAll;
  readonly skeleton: typeof skeletonState;
  readonly final: BuildState;
}

declare global {
  interface Window {
    __rdBuild?: BuildDriver;
  }
}

/*
 * Test-only driver (decision D28). Only a build made with NEXT_PUBLIC_E2E_DRIVER=1
 * (`npm run build:driver`, which writes to .next-e2e) puts window.__rdBuild on the page, so
 * end-to-end specs can move a section's build state the way the tour engine does. In a normal
 * build next.config.ts sets the flag to '0', this block is dropped as dead code, and
 * `npm run check:output` fails if the driver's name is found in the build.
 */
if (process.env.NEXT_PUBLIC_E2E_DRIVER === '1' && typeof window !== 'undefined') {
  window.__rdBuild = {
    get: buildStore.get,
    set: buildStore.set,
    reset: buildStore.reset,
    completeAll: buildStore.completeAll,
    skeleton: skeletonState,
    final: FINAL,
  };
}
