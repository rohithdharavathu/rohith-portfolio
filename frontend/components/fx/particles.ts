/**
 * The particle portrait's numbers and steps (brief 7.1 and 6.2, decision D7), free of the DOM so
 * tests/unit/effects-particles.test.ts can run them in Node. ParticlePortrait.tsx samples the
 * photo, runs these steps and draws the result. Owned by the Effects part.
 */
import type { BuildPhase } from '@/lib/build-state';

export const PORTRAIT = {
  /**
   * About one sample cell per 2.5 CSS px, so the eyes, brows and beard read on a laptop screen;
   * with a floor so a small frame still has enough cells.
   */
  cell: 2.5,
  minColumns: 40,
  minRows: 50,
  /**
   * At most this share of the grid's cells become particles, the lightest cut first: the same
   * dots per area in every frame, the intro's and About's, on a phone or a wide screen. 0.4 keeps
   * the intro on a 1728 × 1084 screen under 8 ms of work a frame with the CPU slowed four times.
   */
  capShare: 0.4,
  /** A cell at least half covered by the person (alpha 128 of 255) is drawn; less is background. */
  cover: 128,
  /** Colours per portrait, each one fill style a frame (median cut of the cells' colours). */
  paletteSize: 64,
  /** Cells this light or lighter are dropped (decision D7, as the demo does). */
  minDarkness: 0.05,
  /** Spring to the target and damping, per frame. */
  stiffness: 0.05,
  damping: 0.84,
  /** Idle wobble around the target, in px. */
  wobble: 0.5,
  /** The pointer pushes particles away within this radius, in px. */
  pushRadius: 64,
  pushStrength: 5,
  /** Scatter (brief 6.2 step 5): gravity and fade per frame, and the alpha where it ends. */
  gravity: 0.25,
  fade: 0.94,
  fadeEnd: 0.03,
  /** Mean distance to the targets, in px, under which the portrait counts as formed. */
  formed: 1,
} as const;

export interface Target {
  readonly x: number;
  readonly y: number;
  /** Darkness of the cell, 0 to 1. */
  readonly k: number;
  /** The cell's colour, 8-bit RGB. */
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  /** Its palette colour, as CSS; particles are sorted by `shade`, so each colour is one batch. */
  readonly colour: string;
  readonly shade: number;
  /** Side of the square, 0.75 + 1.25k px. */
  readonly size: number;
  /** Phase of the idle wobble, with its sine and cosine, so a frame takes no sine per particle. */
  readonly phase: number;
  readonly sinPhase: number;
  readonly cosPhase: number;
}

export interface Pointer {
  x: number;
  y: number;
}

/** A pointer far outside any frame: no push. */
export const NO_POINTER: Readonly<Pointer> = { x: -9e3, y: -9e3 };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** k = clamp((1 − luminance − 0.08) × 1.4, 0, 1), luminance from 8-bit RGB (brief 7.1). */
export function darkness(r: number, g: number, b: number): number {
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return clamp((1 - luminance - 0.08) * 1.4, 0, 1);
}

/**
 * The particle cap for a `columns` × `rows` grid: 40% of its cells. A bigger frame has a bigger
 * grid, so it keeps its dots per area as it grows (decision D54): 27,848 for the intro on a
 * 1728 × 1084 screen, 16,434 for About there, 7,200 for the intro on a phone.
 */
export function particleCap(columns: number, rows: number): number {
  return Math.floor(columns * rows * PORTRAIT.capShare);
}

/** The sample grid for a frame of `width` × `height` CSS px: about one cell per 2.5 px. */
export function gridSize(width: number, height: number): { readonly columns: number; readonly rows: number } {
  return {
    columns: Math.max(PORTRAIT.minColumns, Math.round(width / PORTRAIT.cell)),
    rows: Math.max(PORTRAIT.minRows, Math.round(height / PORTRAIT.cell)),
  };
}

/** Where to draw a `sourceWidth` × `sourceHeight` image so it covers the grid, centred. */
export function coverRect(sourceWidth: number, sourceHeight: number, columns: number, rows: number) {
  const scale = Math.max(columns / sourceWidth, rows / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  return { x: (columns - width) / 2, y: (rows - height) / 2, width, height };
}

/**
 * Targets from the RGBA pixels of a `columns` × `rows` grid (the colour cut-out cover-fitted on a
 * transparent grid), placed in a `width` × `height` frame, each with its cell's colour. A cell
 * less than half covered by the person (alpha under PORTRAIT.cover) is background and gives none.
 * A cell darker than minDarkness is kept with probability 0.3 + 0.7k (brief 7.1). Over `cap`, the
 * lightest targets go first (decision D7).
 */
export function sampleTargets(
  pixels: ArrayLike<number>,
  columns: number,
  rows: number,
  width: number,
  height: number,
  cap: number,
  random: () => number = Math.random,
): Target[] {
  const cellWidth = width / columns;
  const cellHeight = height / rows;
  const targets: Target[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const i = (row * columns + column) * 4;
      if ((pixels[i + 3] ?? 255) < PORTRAIT.cover) continue;
      const r = pixels[i] ?? 255;
      const g = pixels[i + 1] ?? 255;
      const b = pixels[i + 2] ?? 255;
      const k = darkness(r, g, b);
      if (k > PORTRAIT.minDarkness && random() < 0.3 + 0.7 * k) {
        targets.push({ x: (column + random() * 0.7) * cellWidth, y: (row + random() * 0.7) * cellHeight, k, r, g, b });
      }
    }
  }
  if (targets.length > cap) {
    targets.sort((a, b) => b.k - a.k);
    targets.length = cap;
  }
  return targets;
}

/**
 * Up to `size` colours for `colours`, by median cut: the group with the widest range in one
 * channel is split at its median in that channel until there are `size` groups, or no group has
 * two colours left to split; each group's colour is its mean. `shade` is each colour's group.
 */
export function palette(
  colours: readonly (readonly [number, number, number])[],
  size: number,
): { readonly colours: readonly string[]; readonly shade: readonly number[] } {
  const groups: number[][] = colours.length ? [colours.map((_, i) => i)] : [];
  const value = (i: number, channel: number) => colours[i]?.[channel] ?? 0;
  while (groups.length < size) {
    let widest = -1;
    let range = 0;
    let channel = 0;
    groups.forEach((group, g) => {
      for (let c = 0; c < 3; c++) {
        let low = 255;
        let high = 0;
        for (const i of group) {
          low = Math.min(low, value(i, c));
          high = Math.max(high, value(i, c));
        }
        if (high - low > range) {
          range = high - low;
          widest = g;
          channel = c;
        }
      }
    });
    const group = groups[widest];
    if (!group) break;
    group.sort((a, b) => value(a, channel) - value(b, channel));
    groups.splice(widest, 1, group.slice(0, group.length >> 1), group.slice(group.length >> 1));
  }
  const shade = new Array<number>(colours.length).fill(0);
  const means = groups.map((group, g) => {
    const sum = [0, 0, 0];
    for (const i of group) {
      shade[i] = g;
      for (let c = 0; c < 3; c++) sum[c] = (sum[c] ?? 0) + value(i, c);
    }
    const [r, gr, b] = sum.map((total) => Math.round(total / group.length));
    return `rgb(${r}, ${gr}, ${b})`;
  });
  return { colours: means, shade };
}

/**
 * Particles for new targets, each in its colour's palette entry and sorted by it. With
 * `previous`, particle i keeps the position and speed of the old particle i, so a resample flows
 * instead of jumping.
 */
export function makeParticles(
  targets: readonly Target[],
  previous: readonly Particle[],
  width: number,
  height: number,
  random: () => number = Math.random,
): Particle[] {
  const colours = palette(
    targets.map((target) => [target.r, target.g, target.b] as const),
    PORTRAIT.paletteSize,
  );
  const particles = targets.map((target, i): Particle => {
    const old = previous[i];
    const x = old?.x ?? random() * width;
    const y = old?.y ?? random() * height;
    const phase = random() * Math.PI * 2;
    const shade = colours.shade[i] ?? 0;
    return {
      x,
      y,
      vx: old?.vx ?? 0,
      vy: old?.vy ?? 0,
      tx: target.x,
      ty: target.y,
      colour: colours.colours[shade] ?? 'rgb(0, 0, 0)',
      shade,
      size: 0.75 + 1.25 * target.k,
      phase,
      sinPhase: Math.sin(phase),
      cosPhase: Math.cos(phase),
    };
  });
  return particles.sort((a, b) => a.shade - b.shade);
}

/** Every particle on its target, at rest: the still portrait. */
export function settle(particles: Particle[]): void {
  for (const p of particles) {
    p.x = p.tx;
    p.y = p.ty;
    p.vx = 0;
    p.vy = 0;
  }
}

/** Start of a form: particles spread around the centre, up to 0.8 of the frame each way. */
export function spread(particles: Particle[], width: number, height: number, random: () => number = Math.random): void {
  for (const p of particles) {
    p.x = width / 2 + (random() - 0.5) * width * 1.6;
    p.y = height / 2 + (random() - 0.5) * height * 1.6;
    p.vx = 0;
    p.vy = 0;
  }
}

/**
 * One frame of the live portrait: each particle springs to its target plus a ±0.5 px wobble,
 * the pointer pushes it away within 64 px, then damping. Returns the mean distance to the
 * targets, in px. The wobble, sin(1.3t + phase) and cos(t + phase), comes by angle addition
 * from four sines a frame and each particle's own, so no sine runs per particle.
 */
export function stepForm(particles: Particle[], time: number, pointer: Readonly<Pointer>): number {
  const { stiffness, damping, wobble, pushRadius, pushStrength } = PORTRAIT;
  const sinX = Math.sin(time * 1.3);
  const cosX = Math.cos(time * 1.3);
  const sinY = Math.sin(time);
  const cosY = Math.cos(time);
  let distance = 0;
  for (const p of particles) {
    const tx = p.tx + (sinX * p.cosPhase + cosX * p.sinPhase) * wobble;
    const ty = p.ty + (cosY * p.cosPhase - sinY * p.sinPhase) * wobble;
    p.vx += (tx - p.x) * stiffness;
    p.vy += (ty - p.y) * stiffness;
    const dx = p.x - pointer.x;
    const dy = p.y - pointer.y;
    const squared = dx * dx + dy * dy;
    if (squared < pushRadius * pushRadius) {
      const away = Math.sqrt(squared) || 1;
      const force = ((pushRadius - away) / pushRadius) * pushStrength;
      p.vx += (dx / away) * force;
      p.vy += (dy / away) * force;
    }
    p.vx *= damping;
    p.vy *= damping;
    p.x += p.vx;
    p.y += p.vy;
    const ex = p.x - p.tx;
    const ey = p.y - p.ty;
    distance += Math.sqrt(ex * ex + ey * ey);
  }
  return particles.length ? distance / particles.length : 0;
}

/** Start of a scatter: each particle flies off in a random direction, kicked upward a little. */
export function kick(particles: Particle[], random: () => number = Math.random): void {
  for (const p of particles) {
    const angle = random() * Math.PI * 2;
    const speed = 4 + random() * 10;
    p.vx = Math.cos(angle) * speed;
    p.vy = Math.sin(angle) * speed - 3;
  }
}

/** One frame of the scatter: the particles fly on and fall under gravity. */
export function stepScatter(particles: Particle[]): void {
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += PORTRAIT.gravity;
  }
}

/** What the portrait is doing: nothing drawn, forming and live, scattering, or drawn still. */
export type PortraitMode = 'idle' | 'form' | 'scatter' | 'still';

/** What the build state and the tour say, as the portrait reads them. */
export interface PortraitInput {
  /** Reduced motion or the tour off: drawn once, final (the still handle). */
  readonly still: boolean;
  /** The visual is placed; always true once its section is final. */
  readonly placed: boolean;
  /** The intro is clearing (the scatter handle): its phase is clearing or exit. */
  readonly clearing: boolean;
  /** A build of the section is running (skeleton to dock). */
  readonly building: boolean;
}

export type PortraitAction = 'still' | 'scatter' | 'clear' | 'form' | 'none';

const BUILD_PHASES: ReadonlySet<BuildPhase> = new Set(['skeleton', 'layout', 'visuals', 'heading', 'copy', 'dock']);

/** True while a build of the section runs, from its skeleton to the dock. */
export function isBuilding(phase: BuildPhase): boolean {
  return BUILD_PHASES.has(phase);
}

/**
 * What the portrait does when its input changes from `before` (null the first time) to `now`
 * while it is in `mode`. It forms when it is placed (and when a new build starts with it
 * already placed, the start of the intro), scatters only from a drawn state, and clears while
 * its visual is hidden.
 */
export function portraitAction(before: PortraitInput | null, now: PortraitInput, mode: PortraitMode): PortraitAction {
  if (now.still) return mode === 'still' ? 'none' : 'still';
  if (now.clearing) return mode === 'form' || mode === 'still' ? 'scatter' : 'none';
  if (!now.placed) return mode === 'idle' ? 'none' : 'clear';
  if (mode !== 'form') return 'form';
  if (before && !before.building && now.building) return 'form';
  return 'none';
}
