/**
 * The tour's numbers (brief section 6): the flight curve, the ease, velocity tilt, the bubble
 * flip, typing and deletion, the subagent count and how groups are dealt. Owned by the Tour
 * engine part.
 */
import { describe, expect, it } from 'vitest';
import { controlPoint, CURVE, curvePoint, easeInOutCubic } from '@/components/tour/agent';
import { CURSOR_TILT, TILE_TILT, velocityTilt } from '@/components/tour/tilt';
import {
  bubbleFlips,
  dealRoundRobin,
  deletionSteps,
  inView,
  MS,
  paceFor,
  subagentCount,
  typingDelay,
} from '@/components/tour/timing';

describe('flights (brief 6.1)', () => {
  it('bends the path by 0.28 times the distance, perpendicular to the straight line', () => {
    const from = { x: 0, y: 0 };
    const to = { x: 200, y: 0 };
    const control = controlPoint(from, to);
    expect(CURVE).toBe(0.28);
    expect(control.x).toBeCloseTo(100);
    expect(Math.abs(control.y)).toBeCloseTo(0.28 * 200);
    const diagonal = controlPoint({ x: 10, y: 20 }, { x: 130, y: 180 });
    const offset = Math.hypot(diagonal.x - 70, diagonal.y - 100);
    expect(offset).toBeCloseTo(0.28 * Math.hypot(120, 160));
  });

  it('starts and ends the curve at its end points', () => {
    const from = { x: 5, y: 7 };
    const to = { x: 300, y: -40 };
    const control = controlPoint(from, to);
    expect(curvePoint(from, control, to, 0)).toEqual(from);
    const end = curvePoint(from, control, to, 1);
    expect(end.x).toBeCloseTo(to.x);
    expect(end.y).toBeCloseTo(to.y);
  });

  it('eases in and out on a cubic', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeInOutCubic(0.25)).toBeCloseTo(4 * 0.25 ** 3);
    expect(easeInOutCubic(0.75)).toBeCloseTo(1 - 0.5 ** 3 / 2);
  });

  it('tilts the cursor by dx times 1.6, within 18 degrees either way, and the tiles within 14', () => {
    expect(velocityTilt(5, CURSOR_TILT)).toBeCloseTo(8);
    expect(velocityTilt(-5, CURSOR_TILT)).toBeCloseTo(-8);
    expect(velocityTilt(40, CURSOR_TILT)).toBe(18);
    expect(velocityTilt(-40, CURSOR_TILT)).toBe(-18);
    expect(velocityTilt(0, CURSOR_TILT)).toBe(0);
    expect(velocityTilt(1, TILE_TILT)).toBe(14);
    expect(velocityTilt(0.1, TILE_TILT)).toBeCloseTo(6);
  });

  it('flips the bubble to the left within 230 px of the right edge', () => {
    expect(bubbleFlips(1440 - 231, 1440)).toBe(false);
    expect(bubbleFlips(1440 - 229, 1440)).toBe(true);
    expect(bubbleFlips(200, 360)).toBe(true);
  });

  it('runs a section already seen at 0.6 times', () => {
    expect(paceFor(false)).toBe(1);
    expect(paceFor(true)).toBe(0.6);
  });
});

describe('typing and deleting (brief 6.2, 6.4, 6.6)', () => {
  it('types 34 ms a character, pausing 380 ms after full stops and 160 ms after commas in the intro', () => {
    expect(typingDelay('a', true)).toBe(34);
    expect(typingDelay('.', true)).toBe(380);
    expect(typingDelay(',', true)).toBe(160);
    expect(typingDelay('.', false)).toBe(34);
    expect(typingDelay(',', false)).toBe(34);
  });

  it('deletes line 2 from the end four characters at a time, down to nothing', () => {
    expect(deletionSteps(10)).toEqual([6, 2, 0]);
    expect(deletionSteps(8)).toEqual([4, 0]);
    expect(deletionSteps(3)).toEqual([0]);
    expect(MS.deleteStep).toBe(12);
  });

  it('keeps the brief durations of the intro clear and the build', () => {
    expect(MS.introMarquee).toBe(700);
    expect(MS.introDrag).toBe(700);
    expect(MS.exit).toBe(450);
    expect(MS.portraitForm).toBe(900);
    expect(MS.legendDelay).toBe(180);
  });
});

describe('subagents (brief 6.4 step 5)', () => {
  it('spawns min(4, max(2, groups - 1)) with three or more groups in view, none below three', () => {
    expect([0, 1, 2].map(subagentCount)).toEqual([0, 0, 0]);
    expect(subagentCount(3)).toBe(2);
    expect(subagentCount(4)).toBe(3);
    expect(subagentCount(5)).toBe(4);
    expect(subagentCount(14)).toBe(4);
  });

  it('deals the groups round-robin', () => {
    expect(dealRoundRobin(['a', 'b', 'c', 'd', 'e'], 2)).toEqual([
      ['a', 'c', 'e'],
      ['b', 'd'],
    ]);
    expect(dealRoundRobin(['a', 'b'], 3)).toEqual([['a'], ['b'], []]);
  });

  it('counts a group in view when it has a size, starts above the fold less 40 px and is not scrolled past', () => {
    const box = (top: number, height: number, width = 100) => ({ top, bottom: top + height, width, height });
    expect(inView(box(100, 50), 900)).toBe(true);
    expect(inView(box(859, 50), 900)).toBe(true);
    expect(inView(box(860, 50), 900)).toBe(false);
    expect(inView(box(-60, 50), 900)).toBe(false);
    expect(inView(box(100, 0), 900)).toBe(false);
    expect(inView(box(100, 50, 0), 900)).toBe(false);
  });
});
