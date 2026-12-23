/**
 * The Download PDF sequence (interaction 6, brief section 8 and section 12): its phases and their
 * times after a click, with a PDF and without one. Owned by the Recruiter view part.
 */
import { describe, expect, it } from 'vitest';
import { FILL_MS, progressSteps, READY_MS } from '@/components/recruiter-view/progress-sequence';

describe('the Download PDF sequence', () => {
  it('fills over 1.1 s, shows Ready and downloads, then returns to Download PDF', () => {
    expect(FILL_MS).toBe(1100);
    expect(progressSteps(true)).toEqual([
      { phase: 'preparing', at: 0 },
      { phase: 'ready', at: FILL_MS, download: true },
      { phase: 'idle', at: FILL_MS + READY_MS },
    ]);
  });

  it('ends on "PDF coming soon" with no download while no PDF exists', () => {
    const steps = progressSteps(false);
    expect(steps).toEqual([
      { phase: 'preparing', at: 0 },
      { phase: 'unavailable', at: FILL_MS },
    ]);
    expect(steps.some((step) => step.download)).toBe(false);
  });

  it('starts at once and runs its steps in time order', () => {
    for (const available of [true, false]) {
      const times = progressSteps(available).map((step) => step.at);
      expect(times[0]).toBe(0);
      expect([...times].sort((a, b) => a - b)).toEqual(times);
    }
  });
});
