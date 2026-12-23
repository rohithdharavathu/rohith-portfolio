/**
 * The tour's timings and counts (brief section 6), kept as data and pure functions so the unit
 * tests can check them without a browser. Durations are first-visit milliseconds; a section
 * already seen runs at SEEN_PACE of them (brief 6.1). Owned by the Tour engine part.
 */

/** Brief 6.1: a section already seen builds again at 0.6 times the first-visit durations. */
export const SEEN_PACE = 0.6;

export function paceFor(seenBefore: boolean): number {
  return seenBefore ? SEEN_PACE : 1;
}

export const MS = {
  /** The agents appear at the centre of the control that started the transition. */
  appear: 40,

  /* Brief 6.2, clearing the intro (about 1.5 s). */
  introApproach: 380,
  introMarquee: 700,
  introDrag: 700,
  highlightPause: 260,
  deleteStep: 12,

  /* Brief 6.3, clearing any other section (about 1.2 s). */
  sectionApproach: 300,
  sectionMarquee: 450,

  /** Brief 6.2 step 6 and 6.3: the mask wipe. */
  exit: 450,

  /* Brief 6.4, building a section. */
  park: 420,
  boxApproach: 220,
  boxDraw: 300,
  visualApproach: 340,
  visualPause: 320,
  headingApproach: 300,
  spawnPause: 220,
  subagentFly: 340,
  subagentStagger: 40,
  subagentPause: 300,
  subagentReturn: 380,
  soloFly: 300,
  soloPause: 220,
  boxesFade: 300,
  dock: 520,
  dockStagger: 80,

  /* Brief 6.6, the intro. */
  portraitForm: 900,
  legendDelay: 180,
  /** One blink of the caret (styles/tour-engine.css, rd-blink). */
  caretBlink: 1000,
} as const;

/** Brief 6.6: the caret blinks three more times after the intro is typed, then stops. */
export const CARET_BLINKS = 3;

/** Brief 6.4 step 4 and 6.6: 34 ms per character. */
export const TYPE_MS = 34;
/** Brief 6.6: pauses after full stops and commas while the intro types. */
export const FULL_STOP_MS = 380;
export const COMMA_MS = 160;

/** The wait after typing `char`. Headings type evenly; the intro pauses at punctuation. */
export function typingDelay(char: string, pauses: boolean): number {
  if (pauses && char === '.') return FULL_STOP_MS;
  if (pauses && char === ',') return COMMA_MS;
  return TYPE_MS;
}

/** Brief 6.2 step 3: Claude deletes line 2 from the end, four characters per step. */
export const DELETE_CHARS = 4;

/** Characters left on screen after each deletion step, ending at 0. */
export function deletionSteps(length: number): number[] {
  const steps: number[] = [];
  for (let left = length - DELETE_CHARS; left > 0; left -= DELETE_CHARS) steps.push(left);
  steps.push(0);
  return steps;
}

/**
 * Brief 6.4 step 5: with three or more groups in view, n = min(4, max(2, groups - 1)) subagents;
 * with fewer, Claude fills the groups alone (0).
 */
export function subagentCount(groupsInView: number): number {
  return groupsInView >= 3 ? Math.min(4, Math.max(2, groupsInView - 1)) : 0;
}

/** Groups dealt round-robin to n lanes: lane k gets items k, k + n, k + 2n and so on. */
export function dealRoundRobin<T>(items: readonly T[], lanes: number): T[][] {
  const dealt: T[][] = Array.from({ length: lanes }, () => []);
  items.forEach((item, index) => dealt[index % lanes]?.push(item));
  return dealt;
}

/** Brief 6.1: a status bubble flips to the cursor's left within 230 px of the right edge. */
export const FLIP_EDGE = 230;

export function bubbleFlips(x: number, viewportWidth: number): boolean {
  return x > viewportWidth - FLIP_EDGE;
}

/** Margin above the bottom edge within which an element no longer counts as in view (px). */
export const FOLD_MARGIN = 40;

export interface Box {
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

/**
 * In view: the element has a size, its top sits above the bottom edge less FOLD_MARGIN, and it
 * has not scrolled out above the top. Groups and visuals that are not in view skip the animation
 * and appear filled at the end (brief 6.4).
 */
export function inView(box: Box, viewportHeight: number): boolean {
  return box.width > 0 && box.height > 0 && box.top < viewportHeight - FOLD_MARGIN && box.bottom > 0;
}
