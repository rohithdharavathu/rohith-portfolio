/**
 * The spiral gallery's geometry and motion (brief 7.2), free of the DOM so
 * tests/unit/effects-spiral.test.ts can run them in Node. `t` is the position along the helix in
 * tiles: tile i sits at i − t, so the tile at t faces front. SpiralGallery.tsx applies the result
 * to its tiles. Owned by the Effects part.
 */
import { TILE_TILT, velocityTilt } from '@/components/tour/tilt';

export const SPIRAL = {
  /** Degrees between neighbouring tiles. */
  angle: 34,
  /**
   * The helix's two shapes at the sizes brief 7.2 gives them: tile width, radius, rise per tile
   * and the viewing distance, in px; tiles are 1.3 times as tall as wide. The gallery scales a
   * whole shape to the stage it has (fitSpiral), so the helix keeps its shape (decision D54).
   */
  desktop: { tile: 170, radius: 300, rise: 34, perspective: 1100 },
  phone: { tile: 120, radius: 150, rise: 26, perspective: 1100 },
  /** The phone shape under this viewport width. */
  phoneBelow: 600,
  /** The helix's centre: halfway across the stage and 44% down it, where the eye looks from. */
  centreY: 0.44,
  /** Room kept between a tile facing front, at its farthest, and the stage's edge, in px. */
  margin: 4,
  /** The widest tile, in px, twice the desktop shape's; the narrowest is the shape's own. */
  maxTile: 340,
  /** Tiles further than this from the front are not drawn. */
  reach: 6,
  /** Velocity kept per frame of the glide. */
  friction: 0.92,
  /** Past either end a drag moves at this share of its distance. */
  rubber: 0.35,
  /** Past either end: the share of the overshoot pulled back, and the velocity kept, per frame. */
  springBack: 0.18,
  bounce: 0.6,
  /** Under this speed (tiles per frame) the glide hands over to the snap. */
  stopSpeed: 0.004,
  /** Share of the way to the nearest tile per frame of the snap, and when it is there. */
  snap: 0.16,
  snapDone: 0.002,
  /** Tilt kept per frame of the snap. */
  settleTilt: 0.8,
  /** Px a press may move and still count as a tap. */
  tapSlop: 6,
  /** Wheel delta (px) that adds one tile per frame of speed. */
  wheel: 2400,
  /** Speed given to a step past either end, so it bounces back (tiles per frame). */
  nudge: 0.12,
} as const;

/** Tile width, radius, rise per tile and viewing distance, in px. */
export interface SpiralSize {
  readonly tile: number;
  readonly radius: number;
  readonly rise: number;
  readonly perspective: number;
}

/** The phone shape under 600 px, the desktop shape from there. */
export function spiralShape(viewportWidth: number): SpiralSize {
  return viewportWidth < SPIRAL.phoneBelow ? SPIRAL.phone : SPIRAL.desktop;
}

/** `shape` with its tile `tile` px wide: every length in proportion, so the helix looks the same. */
export function scaleShape(shape: SpiralSize, tile: number): SpiralSize {
  const k = tile / shape.tile;
  return { tile, radius: shape.radius * k, rise: shape.rise * k, perspective: shape.perspective * k };
}

/** A tile faces front while it is less than this many positions from the front (cos > 0). */
const FACING_FRONT = 90 / SPIRAL.angle;

/**
 * How far the tiles that face front can reach from the helix's centre once projected, in px per
 * px of tile width: to either side, above and below. Every tile facing front, at any point of a
 * glide (positions in steps of 0.05) and at the most velocity tilt (TILE_TILT), corners included,
 * seen from the shape's own distance with the eye at the helix's centre.
 */
export function reach(shape: SpiralSize): { readonly side: number; readonly top: number; readonly bottom: number } {
  const w = shape.tile;
  const h = w * 1.3;
  const tilts = [-TILE_TILT.max, 0, TILE_TILT.max].map((deg) => (deg * Math.PI) / 180);
  let side = 0;
  let top = 0;
  let bottom = 0;
  const last = Math.floor(FACING_FRONT * 20);
  for (let step = -last; step <= last; step++) {
    const pos = step / 20;
    const angle = (pos * SPIRAL.angle * Math.PI) / 180;
    for (const tilt of tilts) {
      for (const px of [-w / 2, w / 2]) {
        for (const py of [-h / 2, h / 2]) {
          // The tilt turns the tile in its own plane, then it moves out by the radius and round.
          const cx = px * Math.cos(tilt) - py * Math.sin(tilt);
          const cy = px * Math.sin(tilt) + py * Math.cos(tilt);
          const x = shape.radius * Math.sin(angle) + cx * Math.cos(angle);
          const y = pos * shape.rise + cy;
          const z = shape.radius * Math.cos(angle) - shape.radius - cx * Math.sin(angle);
          const scale = shape.perspective / (shape.perspective - z);
          side = Math.max(side, Math.abs(x * scale));
          top = Math.max(top, -y * scale);
          bottom = Math.max(bottom, y * scale);
        }
      }
    }
  }
  return { side: side / w, top: top / w, bottom: bottom / w };
}

/**
 * The helix for a stage of `width` × `height` px: the viewport's shape, scaled to the widest whole
 * tile whose front-facing tiles all fit inside the stage with SPIRAL.margin to spare, never
 * narrower than the shape's own tile (170 px, or 120 px under 600 px) nor wider than
 * SPIRAL.maxTile (decision D54). The stage's least height in styles/effects.css leaves room for the
 * shape's own tile. A stage with no size yet gets the shape as is.
 */
export function fitSpiral(width: number, height: number, viewportWidth: number): SpiralSize {
  const shape = spiralShape(viewportWidth);
  if (width <= 0 || height <= 0) return shape;
  const { side, top, bottom } = reach(shape);
  const { margin, centreY } = SPIRAL;
  const fits = Math.min((width / 2 - margin) / side, (height * centreY - margin) / top, (height * (1 - centreY) - margin) / bottom);
  return scaleShape(shape, Math.min(SPIRAL.maxTile, Math.max(shape.tile, Math.floor(fits))));
}

export interface TileLook {
  readonly transform: string;
  readonly opacity: number;
  /** Facing away: drawn at 0.18 and turned grey. */
  readonly away: boolean;
  /** The caption on the tile shows only while it faces front. */
  readonly caption: boolean;
  /** Only tiles near the front take taps. */
  readonly tappable: boolean;
}

/**
 * True when the tiles beside the front one stay clear of it: the inner edge of the tile at
 * position 1, projected, lies outside the front tile. The desktop shape keeps them clear; the
 * phone shape's tighter radius tucks them behind the front tile's edges.
 */
export function sideTilesClear(size: SpiralSize): boolean {
  const angle = (SPIRAL.angle * Math.PI) / 180;
  const half = size.tile / 2;
  const x = size.radius * Math.sin(angle) - half * Math.cos(angle);
  const z = size.radius * Math.cos(angle) - size.radius + half * Math.sin(angle);
  return (x * size.perspective) / (size.perspective - z) > half;
}

/**
 * Tile `index` with the helix at `t`: translateY(pos × Y) rotateY(pos × 34°) translateZ(R), then
 * the velocity tilt around Z; opacity 0.35 + 0.65 × cos(angle) facing front, 0.18 facing away.
 * Tiles near the front take taps, but where the front tile covers part of the tiles beside it
 * (sideTilesClear false) only the front one does, so every tile that takes a tap is uncovered
 * across its 44 px target (decision D53); the arrows, the index and a drag still reach the rest.
 */
export function tileLook(index: number, t: number, tilt: number, size: SpiralSize): TileLook {
  const pos = index - t;
  const angle = pos * SPIRAL.angle;
  const facing = Math.cos((angle * Math.PI) / 180);
  const near = Math.abs(pos) < SPIRAL.reach;
  const round = (value: number) => Math.round(value * 1000) / 1000;
  return {
    transform: `translateY(${round(pos * size.rise)}px) rotateY(${round(angle)}deg) translateZ(${round(size.radius)}px) rotateZ(${round(tilt)}deg)`,
    opacity: near ? (facing > 0 ? round(0.35 + 0.65 * facing) : 0.18) : 0,
    away: facing <= 0,
    caption: facing > 0.5,
    tappable: near && facing > 0.4 && (Math.abs(pos) < 0.5 || sideTilesClear(size)),
  };
}

/** Where the helix is, how fast it moves, its tilt, and the tile it is snapping to. */
export interface Motion {
  t: number;
  v: number;
  tilt: number;
  target: number | null;
}

export const atTile = (k: number): Motion => ({ t: k, v: 0, tilt: 0, target: null });

/** The tile facing front, within the ends. */
export function frontTile(motion: Readonly<Motion>, last: number): number {
  return Math.min(last, Math.max(0, Math.round(motion.t)));
}

/**
 * A drag by `dx` px over `ms` milliseconds. Past either end it moves at 0.35 of the distance
 * (the rubber band). Speed is kept in tiles per 16 ms frame, for the glide after release.
 */
export function drag(motion: Motion, dx: number, ms: number, tileWidth: number, last: number): void {
  const past = motion.t < 0 || motion.t > last;
  const step = (-dx / tileWidth) * (past ? SPIRAL.rubber : 1);
  motion.t += step;
  motion.v = (step * 16) / Math.max(8, ms);
  motion.tilt = velocityTilt(motion.v, TILE_TILT);
  motion.target = null;
}

/** Wheel or trackpad: adds speed and lets the glide run. */
export function push(motion: Motion, delta: number): void {
  motion.target = null;
  motion.v += delta / SPIRAL.wheel;
}

/**
 * Arrow keys and buttons: snap to tile `k`. A step past either end bounces back off it when the
 * helix rests there, and goes on to the end when it is still on its way, so no step is lost.
 */
export function step(motion: Motion, k: number, last: number): void {
  if (k >= 0 && k <= last) {
    motion.v = 0;
    motion.target = k;
    return;
  }
  const end = k < 0 ? 0 : last;
  if (motion.target === null && motion.t === end) {
    motion.v = k < 0 ? -SPIRAL.nudge : SPIRAL.nudge;
    return;
  }
  motion.v = 0;
  motion.target = end;
}

/**
 * One frame of motion: inertia (velocity × 0.92), the rubber band pulling back past either end,
 * then a snap to the nearest tile, with the tilt from the velocity settling to 0. Returns false
 * once the helix rests on a tile.
 */
export function advance(motion: Motion, last: number): boolean {
  if (motion.target !== null) {
    motion.t += (motion.target - motion.t) * SPIRAL.snap;
    motion.tilt *= SPIRAL.settleTilt;
    if (Math.abs(motion.target - motion.t) < SPIRAL.snapDone) {
      motion.t = motion.target;
      motion.target = null;
      motion.tilt = 0;
      motion.v = 0;
      return false;
    }
    return true;
  }
  motion.t += motion.v;
  motion.v *= SPIRAL.friction;
  motion.tilt = velocityTilt(motion.v, TILE_TILT);
  if (motion.t < 0 || motion.t > last) {
    const end = motion.t < 0 ? 0 : last;
    motion.t += (end - motion.t) * SPIRAL.springBack;
    motion.v *= SPIRAL.bounce;
    if (Math.abs(motion.v) < SPIRAL.stopSpeed) motion.target = end;
  } else if (Math.abs(motion.v) < SPIRAL.stopSpeed) {
    motion.target = Math.round(motion.t);
  }
  return true;
}

/** Without motion (reduced motion): straight to the nearest tile within the ends. */
export function rest(motion: Motion, last: number): void {
  Object.assign(motion, atTile(frontTile(motion, last)));
}
