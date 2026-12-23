/**
 * The spiral gallery's geometry and motion (brief 7.2): the helix, inertia, the rubber band past
 * either end (interaction 14), the velocity tilt (interaction 9b) and the snap to a tile.
 * Owned by the Effects part.
 */
import { describe, expect, it } from 'vitest';
import { TILE_TILT, velocityTilt } from '@/components/tour/tilt';
import {
  SPIRAL,
  advance,
  atTile,
  drag,
  fitSpiral,
  frontTile,
  push,
  reach,
  rest,
  scaleShape,
  sideTilesClear,
  spiralShape,
  step,
  tileLook,
  type Motion,
  type SpiralSize,
} from '@/components/fx/spiral';

const LAST = 6;

/** Runs the motion until it rests, and returns every position it passed. */
function settle(motion: Motion, last = LAST, limit = 600): number[] {
  const path = [motion.t];
  for (let frame = 0; frame < limit; frame++) {
    const moving = advance(motion, last);
    path.push(motion.t);
    if (!moving) return path;
  }
  throw new Error(`still moving after ${limit} frames at t = ${motion.t}`);
}

describe('helix (brief 7.2)', () => {
  it('has the brief shapes: R 300, Y 34 and 170 px tiles, and R 150, Y 26 and 120 px tiles under 600 px', () => {
    expect(spiralShape(1440)).toEqual({ radius: 300, rise: 34, tile: 170, perspective: 1100 });
    expect(spiralShape(600)).toEqual(spiralShape(1440));
    expect(spiralShape(599)).toEqual({ radius: 150, rise: 26, tile: 120, perspective: 1100 });
  });

  it('places tile i at i − t: translateY(pos × Y) rotateY(pos × 34°) translateZ(R)', () => {
    const desktop = spiralShape(1440);
    expect(tileLook(0, 0, 0, desktop).transform).toBe('translateY(0px) rotateY(0deg) translateZ(300px) rotateZ(0deg)');
    expect(tileLook(3, 1, 0, desktop).transform).toBe('translateY(68px) rotateY(68deg) translateZ(300px) rotateZ(0deg)');
    expect(tileLook(1, 0, 5, spiralShape(360)).transform).toBe('translateY(26px) rotateY(34deg) translateZ(150px) rotateZ(5deg)');
  });

  it('fades by 0.35 + 0.65 cos(angle) facing front, and to 0.18 and grey facing away', () => {
    const size = spiralShape(1440);
    const front = tileLook(2, 2, 0, size);
    expect([front.opacity, front.away, front.caption, front.tappable]).toEqual([1, false, true, true]);
    const side = tileLook(1, 0, 0, size);
    expect(side.opacity).toBeCloseTo(0.35 + 0.65 * Math.cos((34 * Math.PI) / 180), 3);
    expect(side.caption).toBe(true);
    const back = tileLook(3, 0, 0, size);
    expect([back.opacity, back.away, back.caption, back.tappable]).toEqual([0.18, true, false, false]);
    expect(tileLook(6, 0, 0, size).opacity).toBe(0);
  });

  it('names the tile facing front within the ends', () => {
    expect(frontTile(atTile(0), LAST)).toBe(0);
    expect(frontTile({ ...atTile(0), t: 2.4 }, LAST)).toBe(2);
    expect(frontTile({ ...atTile(0), t: -0.8 }, LAST)).toBe(0);
    expect(frontTile({ ...atTile(0), t: 7.2 }, LAST)).toBe(LAST);
  });
});

describe('the helix scaled to its stage (decision D54)', () => {
  const desktop = spiralShape(1440);
  const phone = spiralShape(360);
  const k = (size: SpiralSize, shape: SpiralSize) => size.tile / shape.tile;

  it('scales every length of a shape together, so the helix keeps its shape', () => {
    const big = scaleShape(desktop, 255);
    expect(big).toEqual({ tile: 255, radius: 450, rise: 51, perspective: 1650 });
    expect(scaleShape(phone, 120)).toEqual(phone);
    expect(tileLook(1, 0, 0, big).transform).toBe('translateY(51px) rotateY(34deg) translateZ(450px) rotateZ(0deg)');
  });

  it('measures how far the tiles facing front reach, mid-glide and at full tilt, per px of tile', () => {
    const d = reach(desktop);
    expect([d.side, d.top, d.bottom].map((n) => Math.round(n * 1e4) / 1e4)).toEqual([1.5154, 1.0471, 1.0471]);
    const p = reach(phone);
    expect([p.side, p.top, p.bottom].map((n) => Math.round(n * 1e4) / 1e4)).toEqual([1.2481, 1.1989, 1.1989]);
    // The reach is a ratio: a scaled shape reaches the same share of its tile.
    const scaled = reach(scaleShape(desktop, 298));
    expect(scaled.side).toBeCloseTo(d.side, 10);
    expect(scaled.top).toBeCloseTo(d.top, 10);
  });

  it('fits the widest whole tile to the stage: 298 px on a 1728 x 1084 screen, 1.75 times the brief', () => {
    const size = fitSpiral(1140, 720, 1728);
    expect(size.tile).toBe(298);
    expect(size.radius).toBeCloseTo((300 * 298) / 170, 10);
    expect(size.rise).toBeCloseTo((34 * 298) / 170, 10);
    expect(size.perspective).toBeCloseTo((1100 * 298) / 170, 10);
    expect(size.tile / 170).toBeGreaterThanOrEqual(1.5);
  });

  it('fits the stages of the other tested screens', () => {
    // The stage each screen gives (styles/effects.css), then the tile it holds.
    const cases: readonly [number, number, number, number][] = [
      [1920, 1332, 720, 298],
      [1440, 936, 600, 248],
      [1280, 832, 500, 206],
      [1280, 832, 420, 172],
      [1024, 610.88, 468, 192],
      [768, 691.2, 560, 225],
      [390, 351, 390, 137],
      [360, 324, 380, 126],
    ];
    for (const [viewport, width, height, tile] of cases) expect(fitSpiral(width, height, viewport).tile, `${viewport} px`).toBe(tile);
  });

  it('keeps every tile facing front inside the stage, at its farthest, with the margin to spare', () => {
    for (const [width, height, viewport] of [
      [1140, 720, 1728],
      [832, 420, 1280],
      [610.88, 468, 1024],
      [324, 380, 360],
    ] as const) {
      const size = fitSpiral(width, height, viewport);
      const r = reach(size);
      expect(size.tile * r.side + SPIRAL.margin, `${viewport} px, sides`).toBeLessThanOrEqual(width / 2);
      expect(size.tile * r.top + SPIRAL.margin, `${viewport} px, above`).toBeLessThanOrEqual(height * SPIRAL.centreY);
      expect(size.tile * r.bottom + SPIRAL.margin, `${viewport} px, below`).toBeLessThanOrEqual(height * (1 - SPIRAL.centreY));
    }
  });

  it('never goes below the brief tile or above 340 px, and keeps the shape before the stage has a size', () => {
    expect(fitSpiral(300, 300, 1440).tile).toBe(170);
    expect(fitSpiral(200, 250, 360).tile).toBe(120);
    expect(fitSpiral(4000, 3000, 2560).tile).toBe(SPIRAL.maxTile);
    expect(fitSpiral(0, 0, 1440)).toEqual(desktop);
    expect(fitSpiral(0, 600, 360)).toEqual(phone);
    // The least stage heights in styles/effects.css hold the brief tiles: 416 px from 600 px wide, 380 under it.
    expect(170 * reach(desktop).top + SPIRAL.margin).toBeLessThanOrEqual(416 * SPIRAL.centreY);
    expect(120 * reach(phone).top + SPIRAL.margin).toBeLessThanOrEqual(380 * SPIRAL.centreY);
    expect(k(fitSpiral(523.2, 416, 1000), desktop)).toBe(1);
  });

  it('lets only tiles the front tile leaves uncovered take taps: side tiles on the desktop shape, none on the phone shape', () => {
    expect(sideTilesClear(desktop)).toBe(true);
    expect(sideTilesClear(scaleShape(desktop, 298))).toBe(true);
    expect(sideTilesClear(phone)).toBe(false);
    expect(sideTilesClear(scaleShape(phone, 126))).toBe(false);
    expect(tileLook(1, 0, 0, desktop).tappable).toBe(true);
    expect(tileLook(1, 0, 0, phone).tappable).toBe(false);
    expect(tileLook(0, 0, 0, phone).tappable).toBe(true);
    expect(tileLook(2, 2.3, 0, phone).tappable).toBe(true);
    expect(tileLook(2, 1.4, 0, phone).tappable).toBe(false);
  });
});

describe('motion', () => {
  it('drags one tile per tile width, and at 0.35 of that past either end (the rubber band)', () => {
    const motion = atTile(0);
    drag(motion, -170, 16, 170, LAST);
    expect(motion.t).toBeCloseTo(1, 10);
    drag(motion, 340, 16, 170, LAST);
    expect(motion.t).toBeCloseTo(-1, 10);
    drag(motion, 170, 16, 170, LAST);
    expect(motion.t).toBeCloseTo(-1 - SPIRAL.rubber, 10);
  });

  it('tilts the tiles by clamp(velocity × 60, −14°, 14°) while moving', () => {
    const motion = atTile(2);
    drag(motion, -30, 16, 170, LAST);
    expect(motion.v).toBeCloseTo(30 / 170, 10);
    expect(motion.tilt).toBeCloseTo((30 / 170) * 60, 10);
    drag(motion, -300, 16, 170, LAST);
    expect(motion.tilt).toBe(14);
    expect(velocityTilt(-1, TILE_TILT)).toBe(-14);
  });

  it('glides with inertia (× 0.92 a frame), then snaps to a tile and stops', () => {
    const motion: Motion = { t: 1, v: 0.2, tilt: 0, target: null };
    advance(motion, LAST);
    expect(motion.t).toBeCloseTo(1.2, 10);
    expect(motion.v).toBeCloseTo(0.2 * SPIRAL.friction, 10);
    const path = settle(motion);
    expect(Number.isInteger(motion.t)).toBe(true);
    expect(motion.t).toBeGreaterThan(1);
    expect(motion.t).toBeLessThanOrEqual(LAST);
    expect(motion.tilt).toBe(0);
    expect(path.every((t) => t >= 1 && t <= LAST + 1)).toBe(true);
  });

  it('springs back past the start and rests on the first tile', () => {
    const motion: Motion = { t: -0.6, v: 0, tilt: 0, target: null };
    const path = settle(motion);
    expect(motion.t).toBe(0);
    expect(Math.min(...path)).toBeGreaterThanOrEqual(-0.6);
    expect(path.length).toBeLessThan(200);
  });

  it('bounces off the last tile when it glides past it', () => {
    const motion: Motion = { t: 5.5, v: 0.5, tilt: 0, target: null };
    const path = settle(motion);
    expect(motion.t).toBe(LAST);
    expect(Math.max(...path)).toBeGreaterThan(LAST);
    expect(Math.max(...path)).toBeLessThan(LAST + 1);
  });

  it('steps to a tile, and bounces back from a step past either end', () => {
    const motion = atTile(3);
    step(motion, 4, LAST);
    expect(motion.target).toBe(4);
    settle(motion);
    expect(motion.t).toBe(4);

    const start = atTile(0);
    step(start, -1, LAST);
    const path = settle(start);
    expect(Math.min(...path)).toBeLessThan(-0.05);
    expect(start.t).toBe(0);

    const end = atTile(LAST);
    step(end, LAST + 1, LAST);
    const back = settle(end);
    expect(Math.max(...back)).toBeGreaterThan(LAST + 0.05);
    expect(end.t).toBe(LAST);
  });

  it('loses no step: a step past the end while still on the way goes on to the end', () => {
    const motion: Motion = { t: 3.5, v: 0, tilt: 0, target: LAST };
    step(motion, LAST + 1, LAST);
    expect(motion.target).toBe(LAST);
    expect(motion.v).toBe(0);
    settle(motion);
    expect(motion.t).toBe(LAST);
  });

  it('turns wheel deltas into speed', () => {
    const motion = atTile(0);
    push(motion, 1200);
    expect(motion.v).toBeCloseTo(1200 / SPIRAL.wheel, 10);
    settle(motion);
    expect(motion.t).toBeGreaterThan(0);
  });

  it('rests on the nearest tile at once for reduced motion', () => {
    const motion: Motion = { t: 2.7, v: 0.3, tilt: 9, target: null };
    rest(motion, LAST);
    expect(motion).toEqual(atTile(3));
    const past: Motion = { t: -0.4, v: -0.1, tilt: -3, target: null };
    rest(past, LAST);
    expect(past).toEqual(atTile(0));
  });
});
