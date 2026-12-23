/**
 * The particle portrait's numbers and steps (brief 7.1 and 6.2, decision D7) and how it reads the
 * build state (the form, scatter and still handles). Owned by the Effects part.
 */
import { describe, expect, it } from 'vitest';
import {
  NO_POINTER,
  PORTRAIT,
  coverRect,
  darkness,
  gridSize,
  isBuilding,
  kick,
  makeParticles,
  palette,
  particleCap,
  portraitAction,
  sampleTargets,
  settle,
  spread,
  stepForm,
  stepScatter,
  type PortraitInput,
} from '@/components/fx/particles';

/** A repeatable stand-in for Math.random. */
function seeded(seed = 7): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** RGBA pixels of a grid where every cell has the grey `value` (0 black, 255 white). */
function grid(columns: number, rows: number, value: (column: number, row: number) => number): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(columns * rows * 4);
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const i = (row * columns + column) * 4;
      const v = value(column, row);
      pixels.set([v, v, v, 255], i);
    }
  }
  return pixels;
}

const meanDistance = (particles: ReturnType<typeof makeParticles>) =>
  particles.reduce((sum, p) => sum + Math.hypot(p.x - p.tx, p.y - p.ty), 0) / particles.length;

/** A target at (x, y) of darkness k in the colour (r, g, b), black unless given. */
const at = (x: number, y: number, k: number, [r, g, b] = [0, 0, 0]) => ({ x, y, k, r, g, b });

describe('sampling (brief 7.1, decision D7)', () => {
  it('measures darkness as clamp((1 − luminance − 0.08) × 1.4, 0, 1)', () => {
    expect(darkness(255, 255, 255)).toBe(0);
    expect(darkness(0, 0, 0)).toBe(1);
    expect(darkness(128, 128, 128)).toBeCloseTo((1 - 128 / 255 - 0.08) * 1.4, 10);
    expect(darkness(0, 255, 255)).toBeGreaterThan(darkness(255, 255, 0));
  });

  it("caps at 40% of the grid's cells: 27,848 for the intro on a 1728 x 1084 screen, 16,434 for About, 7,200 on a phone", () => {
    expect(PORTRAIT.capShare).toBe(0.4);
    // The intro's 589.696 x 737.12 frame and About's 453 x 566.25 one on a 1728 x 1084 screen,
    // the intro's on the suite's 1280 x 720 page and on a phone.
    expect(particleCap(236, 295)).toBe(27848);
    expect(particleCap(181, 227)).toBe(16434);
    expect(particleCap(157, 196)).toBe(12308);
    expect(particleCap(120, 150)).toBe(7200);
  });

  it('keeps the same dots per area in every frame, so a bigger frame gets more particles (decision D54)', () => {
    const frames = [
      [589.696, 737.12],
      [453, 566.25],
      [391.671875, 489.578125],
      [300, 375],
    ] as const;
    for (const [width, height] of frames) {
      const { columns, rows } = gridSize(width, height);
      // At most 0.064 particles per px2 (40% of the 2.5 x 2.5 px cells), to within the grid's rounding.
      expect(Math.abs(particleCap(columns, rows) / (width * height) - 0.4 / 6.25), `${width} x ${height}`).toBeLessThan(0.001);
    }
  });

  it('samples about one cell per 2.5 CSS px, with a floor for small frames', () => {
    expect(PORTRAIT.cell).toBe(2.5);
    expect(gridSize(589.696, 737.12)).toEqual({ columns: 236, rows: 295 });
    expect(gridSize(453, 566.25)).toEqual({ columns: 181, rows: 227 });
    expect(gridSize(391.671875, 489.578125)).toEqual({ columns: 157, rows: 196 });
    expect(gridSize(300, 375)).toEqual({ columns: 120, rows: 150 });
    expect(gridSize(60, 60)).toEqual({ columns: 40, rows: 50 });
  });

  it('cover-fits the photo on the grid, centred', () => {
    const fit = coverRect(1082, 1324, 236, 295);
    expect(fit.width).toBeGreaterThanOrEqual(236);
    expect(fit.height).toBeGreaterThanOrEqual(295 - 1e-9);
    expect(fit.x).toBeCloseTo((236 - fit.width) / 2, 10);
    expect(fit.y).toBeCloseTo((295 - fit.height) / 2, 10);
  });

  it('keeps nothing from white paper and every cell of black ink', () => {
    expect(sampleTargets(grid(40, 50, () => 255), 40, 50, 160, 200, 5200, seeded())).toEqual([]);
    const all = sampleTargets(grid(40, 50, () => 0), 40, 50, 160, 200, 5200, seeded());
    expect(all).toHaveLength(2000);
    for (const t of all) {
      expect(t.x).toBeGreaterThanOrEqual(0);
      expect(t.x).toBeLessThan(160);
      expect(t.y).toBeGreaterThanOrEqual(0);
      expect(t.y).toBeLessThan(200);
      expect(t.k).toBe(1);
    }
  });

  it('drops cells at or under k = 0.05 and keeps the rest with probability 0.3 + 0.7k', () => {
    // A grey just light enough for k = 0.049 is dropped even when the draw would keep anything.
    const light = Math.ceil(255 * (1 - 0.08 - 0.049 / 1.4));
    expect(darkness(light, light, light)).toBeLessThanOrEqual(0.05);
    expect(sampleTargets(grid(40, 50, () => light), 40, 50, 160, 200, 5200, () => 0)).toEqual([]);

    // Mid grey, k = 0.5: kept when the draw is under 0.65, dropped above it.
    const mid = Math.round(255 * (1 - 0.08 - 0.5 / 1.4));
    const k = darkness(mid, mid, mid);
    const keep = 0.3 + 0.7 * k;
    expect(sampleTargets(grid(40, 50, () => mid), 40, 50, 160, 200, 5200, () => keep - 0.01)).toHaveLength(2000);
    expect(sampleTargets(grid(40, 50, () => mid), 40, 50, 160, 200, 5200, () => keep + 0.01)).toHaveLength(0);
  });

  it("gives no target for a cell less than half covered by the person, and keeps each cell's colour", () => {
    expect(PORTRAIT.cover).toBe(128);
    // Left half: the cut-out's black background, transparent or just under half covered.
    // Right half: the person in one colour, half covered or more.
    const pixels = new Uint8ClampedArray(40 * 50 * 4);
    for (let row = 0; row < 50; row++) {
      for (let column = 0; column < 40; column++) {
        const i = (row * 40 + column) * 4;
        if (column < 20) pixels.set([0, 0, 0, column < 10 ? 0 : 127], i);
        else pixels.set([120, 30, 50, column < 30 ? 128 : 255], i);
      }
    }
    const targets = sampleTargets(pixels, 40, 50, 160, 200, 5200, () => 0);
    expect(targets).toHaveLength(20 * 50);
    for (const t of targets) {
      expect(t.x).toBeGreaterThanOrEqual(80);
      expect([t.r, t.g, t.b]).toEqual([120, 30, 50]);
      expect(t.k).toBe(darkness(120, 30, 50));
    }
  });

  it('cuts the lightest targets first when over the cap', () => {
    // Left half black, right half mid grey; the cap is the number of black cells.
    const pixels = grid(40, 50, (column) => (column < 20 ? 0 : 110));
    const kept = sampleTargets(pixels, 40, 50, 160, 200, 1000, () => 0.1);
    expect(kept).toHaveLength(1000);
    expect(kept.every((t) => t.k === 1)).toBe(true);
  });
});

describe('particles', () => {
  it("draws squares of 0.75 + 1.25k px in their cells' colours, one batch per palette colour", () => {
    const colours = [
      [120, 30, 50],
      [230, 180, 150],
      [20, 15, 15],
      [230, 180, 150],
    ] as const;
    const targets = [0.9, 0.1, 0.6, 0.3].map((k, i) => at(i, i, k, [...colours[i]!]));
    const particles = makeParticles(targets, [], 100, 100, seeded());
    // Three colours, three palette entries; the two particles of one colour sit side by side.
    expect(new Set(particles.map((p) => p.colour))).toEqual(new Set(['rgb(120, 30, 50)', 'rgb(230, 180, 150)', 'rgb(20, 15, 15)']));
    expect(particles.map((p) => p.shade)).toEqual([...particles.map((p) => p.shade)].sort((a, b) => a - b));
    expect(particles.filter((p) => p.colour === 'rgb(230, 180, 150)').map((p) => p.size)).toEqual([0.75 + 1.25 * 0.1, 0.75 + 1.25 * 0.3]);
    // From 0.75 px for white to 2 px for black, inside its 2.5 px cell.
    expect(makeParticles([at(0, 0, 1)], [], 10, 10, seeded())[0]!.size).toBe(2);
  });

  it('makes a palette of at most 64 colours by median cut, each the mean of its group', () => {
    expect(PORTRAIT.paletteSize).toBe(64);
    // Two clear groups of two: split once, on red, at the median.
    const two = palette(
      [
        [10, 0, 0],
        [200, 0, 0],
        [20, 0, 0],
        [210, 0, 0],
      ],
      2,
    );
    expect(two.colours).toEqual(['rgb(15, 0, 0)', 'rgb(205, 0, 0)']);
    expect(two.shade).toEqual([0, 1, 0, 1]);
    // No more colours than there are distinct ones, and none for no cells.
    expect(palette([[5, 5, 5], [5, 5, 5]], 64).colours).toEqual(['rgb(5, 5, 5)']);
    expect(palette([], 64).colours).toEqual([]);
    // 1,000 different colours make exactly 64.
    const many = Array.from({ length: 1000 }, (_, i) => [i % 256, (i * 7) % 256, (i * 13) % 256] as const);
    expect(palette(many, 64).colours).toHaveLength(64);
  });

  it('wobbles by sin(1.3t + phase) and cos(t + phase) x 0.5 px, the same to rounding as computing each sine', () => {
    const [p] = makeParticles([at(50, 60, 1)], [], 100, 100, seeded(11));
    settle([p!]);
    expect([p!.sinPhase, p!.cosPhase]).toEqual([Math.sin(p!.phase), Math.cos(p!.phase)]);
    // The spring and damping of brief 7.1 with each sine computed directly, as before.
    const twin = { x: p!.x, y: p!.y, vx: 0, vy: 0 };
    let time = 0;
    for (let frame = 0; frame < 300; frame++) {
      time += 0.016;
      stepForm([p!], time, NO_POINTER);
      twin.vx = (twin.vx + (50 + Math.sin(time * 1.3 + p!.phase) * 0.5 - twin.x) * 0.05) * 0.84;
      twin.vy = (twin.vy + (60 + Math.cos(time + p!.phase) * 0.5 - twin.y) * 0.05) * 0.84;
      twin.x += twin.vx;
      twin.y += twin.vy;
      expect(Math.abs(p!.x - twin.x)).toBeLessThan(1e-9);
      expect(Math.abs(p!.y - twin.y)).toBeLessThan(1e-9);
    }
  });

  it('keeps the old positions on a resample, so it flows to the new targets', () => {
    const first = makeParticles([at(10, 10, 1)], [], 100, 100, seeded());
    first[0]!.x = 42;
    first[0]!.y = 24;
    const next = makeParticles([at(80, 80, 1)], first, 100, 100, seeded());
    expect([next[0]!.x, next[0]!.y, next[0]!.tx, next[0]!.ty]).toEqual([42, 24, 80, 80]);
  });

  it('forms: springs from scattered positions to the targets in about a second, with a small wobble', () => {
    const random = seeded(3);
    const targets = Array.from({ length: 400 }, () => at(random() * 400, random() * 500, 0.8));
    const particles = makeParticles(targets, [], 400, 500, random);
    spread(particles, 400, 500, random);
    expect(meanDistance(particles)).toBeGreaterThan(100);
    let time = 0;
    const distances: number[] = [];
    for (let frame = 0; frame < 120; frame++) {
      time += 0.016;
      distances.push(stepForm(particles, time, NO_POINTER));
    }
    // Still on its way after a third of a second, formed within two seconds at 60 frames a second.
    expect(distances[19]).toBeGreaterThan(PORTRAIT.formed);
    expect(distances[119]).toBeLessThan(PORTRAIT.formed);
    expect(distances[119]).toBeGreaterThan(0);
  });

  it('pushes particles away from the pointer within 64 px', () => {
    const near = makeParticles([at(100, 100, 1)], [], 200, 200, seeded());
    const far = makeParticles([at(100, 100, 1)], [], 200, 200, seeded());
    settle(near);
    settle(far);
    stepForm(near, 0, { x: 90, y: 100 });
    stepForm(far, 0, { x: 30, y: 100 });
    expect(near[0]!.x).toBeGreaterThan(101);
    expect(Math.abs(far[0]!.x - 100)).toBeLessThan(1);
  });

  it('scatters: each particle flies off and falls under gravity', () => {
    const particles = makeParticles([at(50, 50, 1)], [], 100, 100, seeded());
    settle(particles);
    kick(particles, seeded(5));
    const { vx, vy } = particles[0]!;
    expect(Math.hypot(vx, vy + 3)).toBeGreaterThanOrEqual(4);
    expect(Math.hypot(vx, vy + 3)).toBeLessThanOrEqual(14);
    stepScatter(particles);
    stepScatter(particles);
    expect(particles[0]!.vy).toBeCloseTo(vy + 2 * PORTRAIT.gravity, 10);
    expect(particles[0]!.x).toBeCloseTo(50 + 2 * vx, 10);
  });

  it('fades the scatter out in about a second', () => {
    const frames = Math.ceil(Math.log(PORTRAIT.fadeEnd) / Math.log(PORTRAIT.fade));
    expect(frames).toBeGreaterThan(45);
    expect(frames).toBeLessThan(70);
  });
});

describe('handles read from the build state', () => {
  const input = (over: Partial<PortraitInput>): PortraitInput => ({
    still: false,
    placed: true,
    clearing: false,
    building: false,
    ...over,
  });

  it('forms on mount with the tour on, and is drawn still under reduced motion or with the tour off', () => {
    expect(portraitAction(null, input({}), 'idle')).toBe('form');
    expect(portraitAction(null, input({ still: true }), 'idle')).toBe('still');
    expect(portraitAction(input({}), input({ still: true }), 'form')).toBe('still');
    expect(portraitAction(input({ still: true }), input({ still: true }), 'still')).toBe('none');
  });

  it('clears while its visual is hidden and forms when Gemini places it', () => {
    const hidden = input({ placed: false, building: true });
    expect(portraitAction(input({}), hidden, 'form')).toBe('clear');
    expect(portraitAction(hidden, hidden, 'idle')).toBe('none');
    expect(portraitAction(hidden, input({ building: true }), 'idle')).toBe('form');
    expect(portraitAction(input({ building: true }), input({}), 'form')).toBe('none');
  });

  it('forms again when a new build starts with it already placed: the start of the intro', () => {
    expect(portraitAction(input({}), input({ building: true }), 'form')).toBe('form');
  });

  it('scatters while the intro clears, only from a drawn portrait', () => {
    expect(portraitAction(input({}), input({ clearing: true }), 'form')).toBe('scatter');
    expect(portraitAction(input({ clearing: true }), input({ clearing: true }), 'scatter')).toBe('none');
    expect(portraitAction(input({ clearing: true }), input({ clearing: true }), 'idle')).toBe('none');
    // A cancelled clear leaves the intro final: it forms again.
    expect(portraitAction(input({ clearing: true }), input({}), 'idle')).toBe('form');
  });

  it('counts skeleton to dock as a build, and final, clearing and exit as not', () => {
    expect(['skeleton', 'layout', 'visuals', 'heading', 'copy', 'dock'].every((phase) => isBuilding(phase as never))).toBe(true);
    expect(['final', 'clearing', 'exit'].some((phase) => isBuilding(phase as never))).toBe(false);
  });
});
