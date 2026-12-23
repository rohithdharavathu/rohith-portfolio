/**
 * Interaction 9, velocity tilt: a rotation in degrees from horizontal speed, clamped. One helper
 * for the agent cursors (brief 6.1) and the gallery tiles (brief 7.2). Owned by the Tour engine
 * part; Effects import it.
 */
export interface TiltRule {
  readonly factor: number;
  readonly max: number;
}

/** clamp(dx × 1.6, −18°, 18°) per frame, from the cursor's horizontal movement in px. */
export const CURSOR_TILT: TiltRule = { factor: 1.6, max: 18 };

/** clamp(velocity × 60, −14°, 14°), from the gallery's velocity in tiles per frame. */
export const TILE_TILT: TiltRule = { factor: 60, max: 14 };

export function velocityTilt(speed: number, rule: TiltRule): number {
  return Math.max(-rule.max, Math.min(rule.max, speed * rule.factor));
}
